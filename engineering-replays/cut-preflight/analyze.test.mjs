import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {analyze} from './analyze.mjs';
const sample=(i=1)=>JSON.parse(fs.readFileSync(new URL('./examples/'+i+'.json',import.meta.url)));
test('three issues',()=>assert.deepEqual(analyze(sample()).issues.map(i=>i.kind),['overlap','overrun','repost']));
test('amounts',()=>assert.deepEqual(analyze(sample()).issues.slice(0,2).map(i=>i.ms),[600,1200]));
test('corrected',()=>assert(!analyze(sample(2)).review));
test('same receipt',()=>assert(!analyze(sample(3)).review));
test('accept CRLF',()=>assert.equal(analyze({...sample(),srt:sample().srt.replaceAll('\n','\r\n')}).cues.length,4));
test('bad timestamp',()=>assert.throws(()=>analyze({...sample(),srt:'1\n42 --> 45\nX'})));
test('bad order',()=>assert.throws(()=>analyze({...sample(),srt:sample().srt.replace('00:00:02,500','00:00:00,000')})));

const opening = '7\n00:00:00,000 --> 00:00:01,000\nOpen';
const closing = '31\n00:00:00,900 --> 00:00:04,250\nClose';
const report = srt => analyze({durationMs:4000, srt, posts:[]});

test('nonsequential SRT numbers survive sorting, overlap and overrun checks',()=>{
 const r=report([closing,opening].join('\n\n').replaceAll('\n','\r\n'));
 assert.deepEqual(r.cues.map(c=>c.cue),[31,7]);
 assert.deepEqual(r.issues,[
  {kind:'overlap',cue:31,at:900,ms:100},
  {kind:'overrun',cue:31,at:900,ms:250}
 ]);
});

test('touching cues and a cue ending exactly at the cut are clear',()=>{
 const next=closing.replace('00,900','01,000').replace('04,250','04,000');
 assert.deepEqual(report([opening,next].join('\n\n')).issues,[]);
});

test('export preserves zero, leading zeros and IDs beyond the safe integer range',()=>{
 for(const [id,expected] of [['0',0],['0031','0031'],['9007199254740993','9007199254740993']]){
  const r=JSON.parse(JSON.stringify(report(closing.replace(/^31/,id))));
  assert.equal(r.cues[0].cue,expected);
  assert.equal(r.issues[0].cue,expected);
 }
});

test('invalid duration identifies the source cue',()=>{
 assert.throws(()=>report(closing.replace('04,250','00,900')),/Nonpositive duration at cue 31/);
});

test('an unreadable ID still reports its block position',()=>{
 assert.throws(()=>report(opening+'\n\n'+closing.replace(/^31/,'3X')),/Malformed cue 2/);
});
