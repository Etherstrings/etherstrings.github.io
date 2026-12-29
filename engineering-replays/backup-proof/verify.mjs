import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const stat=p=>fs.lstatSync(p,{bigint:true});
const hash=async p=>{const h=createHash('sha256');for await(const chunk of fs.createReadStream(p))h.update(chunk);return h.digest('hex')};
function fingerprint(p,s){return createHash('sha256').update(JSON.stringify([p,...[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].map(String)])).digest('hex')}
async function main(){
 const [src,dst,...args]=process.argv.slice(2);
 if(!src||!dst||args.length%2)throw Error();
 const a=fs.realpathSync(src),b=fs.realpathSync(dst);
 if(!stat(a).isDirectory()||!stat(b).isDirectory()||a===b||a.startsWith(b+path.sep)||b.startsWith(a+path.sep)||a===path.parse(a).root||b===path.parse(b).root)throw Error();
 let limit=Infinity;const cache=new Map(),files=[];
 for(let i=0;i<args.length;i+=2){
  if(args[i]==='--limit'){limit=Number(args[i+1]);if(!Number.isSafeInteger(limit)||limit<0)throw Error()}
  else if(args[i]==='--resume'){for(const f of JSON.parse(fs.readFileSync(args[i+1],'utf8')).files)if(f.readback==='match')cache.set(f.path,f)}
  else throw Error();
 }
 async function walk(rel){
  for(const leaf of fs.readdirSync(path.join(a,rel)).sort()){
   const key=path.join(rel,leaf),left=path.join(a,key),right=path.join(b,key),s=stat(left);
   if(s.isDirectory()){await walk(key);continue}
   const row={path:key,bytes:Number(s.size),readback:'unknown'};files.push(row);
   if(!s.isFile()){row.readback='skipped';continue}
   try{
    let p=b;
    for(const part of key.split(path.sep)){p=path.join(p,part);if(stat(p).isSymbolicLink()){row.readback='skipped';break}}
    if(row.readback==='skipped')continue;
    const dest=stat(right);
    if(!dest.isFile()){row.readback='skipped';continue}
    if(s.size!==dest.size){row.readback='mismatch';continue}
    row.stamp=fingerprint(left,s)+fingerprint(right,dest);
    if(cache.get(key)?.stamp===row.stamp){row.readback='match';row.reused=true;continue}
    if(limit===0)continue;
    limit--;
    const same=(await hash(left))===(await hash(right));
    row.readback=row.stamp!==fingerprint(left,stat(left))+fingerprint(right,stat(right))?'error':same?'match':'mismatch';
   }catch(e){row.readback=e.code==='ENOENT'?'missing':'error'}
  }
 }
 await walk('');if(!files.length)throw Error();console.log(JSON.stringify({files},null,2))
}
main().catch(()=>{console.error('Choose two accessible, disjoint non-root folders. Check the resume report and flags.');process.exitCode=2});
