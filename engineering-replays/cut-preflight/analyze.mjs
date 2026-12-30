function parseTime(s){
 const m=s.match(/^(\d{2,3}):([0-5]\d):([0-5]\d)[,.](\d{3})$/);
 if(!m)throw Error('Malformed SRT timestamp');
 return ((+m[1]*60+Number(m[2]))*60+Number(m[3]))*1000+Number(m[4]);
}
export function analyze(d){
 if(!Number.isSafeInteger(d?.durationMs)||d.durationMs<1||typeof d.srt!=='string'||!d.srt.trim()||!Array.isArray(d.posts))throw Error('Expected durationMs, SRT and posts');
 const issues=[],cues=d.srt.trim().replaceAll('\r','').split(/\n[ \t]*\n+/).map((b,i)=>{
  const [id,time,...rest]=b.split('\n'),pair=time?.trim().split(/\s+-->\s+/);
  if(!/^\d+$/.test(id)||pair?.length!==2||!rest.join('').trim())throw Error('Malformed cue '+(i+1));
  // Cutting an SRT can leave gaps. Preserve the source ID, including any padding.
  const number=Number(id);
  const cue=Number.isSafeInteger(number)&&String(number)===id?number:id;
  const start=parseTime(pair[0]),end=parseTime(pair[1]);
  if(end<=start)throw Error('Nonpositive duration at cue '+cue);
  return {cue,start,end,text:rest.join(' ')};
 });
 let last=0;
 for(const c of [...cues].sort((a,b)=>a.start-b.start)){
  if(c.start<last)issues.push({kind:'overlap',cue:c.cue,at:c.start,ms:Math.min(c.end,last)-c.start});
  if(c.end>d.durationMs)issues.push({kind:'overrun',cue:c.cue,at:Math.min(c.start,d.durationMs-1),ms:c.end-d.durationMs});
  last=Math.max(last,c.end)
 }
 const groups=new Map();
 for(const p of d.posts){
  if(!p||![p.channel,p.asset,p.receipt].every(x=>typeof x==='string'&&x.trim()))throw Error('Invalid post');
  const k=JSON.stringify([p.channel,p.asset]);
  if(!groups.has(k))groups.set(k,new Set());
  groups.get(k).add(p.receipt);
 }
 for(const [k,v] of groups)if(v.size>1){const [channel,asset]=JSON.parse(k);issues.push({kind:'repost',channel,asset,receipts:[...v]})}
 return {review:issues.length>0,durationMs:d.durationMs,cues,issues};
}
