export function analyze(d){
 if(!Array.isArray(d?.files)||!d.files.length)throw Error('Expected a nonempty files array');
 const counts={match:0,missing:0,mismatch:0,unknown:0,error:0,skipped:0},seen=new Set(),remaining=[];
 let bytes=0,verifiedBytes=0,reused=0;
 for(const f of d.files){
  if(typeof f?.path!=='string'||!f.path||seen.has(f.path)||typeof f.readback!=='string'||!Object.hasOwn(counts,f.readback)||!Number.isSafeInteger(f.bytes)||f.bytes<0)throw Error('Invalid file record');
  seen.add(f.path);counts[f.readback]++;bytes+=f.bytes;
  if(!Number.isSafeInteger(bytes))throw Error('Size exceeds exact range');
  if(f.readback==='match'){verifiedBytes+=f.bytes;if(f.reused)reused++}
  else remaining.push({path:f.path,bytes:f.bytes,status:f.readback});
 }
 return {review:!!remaining.length,total:seen.size,counts,bytes,verifiedBytes,reused,remaining};
}
