import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {analyze} from './analyze.mjs';
const sample=(i=1)=>JSON.parse(fs.readFileSync(new URL('./examples/'+i+'.json',import.meta.url)));
import {execFileSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
test('only matches count',()=>assert.equal(analyze(sample()).verifiedBytes,320));
test('interrupted files remain',()=>assert.equal(analyze(sample()).remaining.length,3));
test('new pass',()=>assert.equal(analyze(sample(2)).counts.unknown,0));
test('all verified',()=>assert.equal(analyze(sample(3)).review,false));
test('reject empty',()=>assert.throws(()=>analyze({files:[]})));
test('partial, resume, changed bytes, missing and links',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'verify-'));
 try{
  const a=tmp+'/a',b=tmp+'/b';
  for(const p of [a,b]){fs.mkdirSync(p);fs.writeFileSync(p+'/1','abc');fs.writeFileSync(p+'/2','def')}
  fs.writeFileSync(a+'/3','extra');
  if(process.platform!=='win32')fs.symlinkSync(a+'/3',b+'/3');
  const read=(...args)=>JSON.parse(execFileSync(process.execPath,['verify.mjs',a,b,...args]));
  const limited=read('--limit','1');assert.equal(analyze(limited).counts.match,1);
  const cache=tmp+'/first.json';fs.writeFileSync(cache,JSON.stringify(limited));
  const second=analyze(read('--resume',cache));assert.equal(second.reused,1);assert.equal(second.counts.match,2);assert.equal(second.remaining.length,1);
  fs.writeFileSync(b+'/1','xyz');fs.unlinkSync(b+'/2');
  const third=analyze(read('--resume',cache));assert.equal(third.reused,0);assert.equal(third.counts.mismatch,1);assert.ok(third.counts.missing>=1);
  assert.equal(fs.readFileSync(a+'/1','utf8'),'abc');assert.equal(fs.readFileSync(b+'/1','utf8'),'xyz');
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});
