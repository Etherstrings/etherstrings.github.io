function flatten(row){
 if(!row||Array.isArray(row)||typeof row!=='object')throw Error('Expected a JSON object');
 const map=new Map();
 function walk(o,p,depth){
  if(depth>40)throw Error('Maximum nesting exceeded');
  for(const [key,v] of Object.entries(o)){
   const child=p+'/'+key.replaceAll('~','~0').replaceAll('/','~1');
   const type=v===null?'null':Array.isArray(v)?'array':typeof v;
   map.set(child,{type,value:v});
   if(type==='object')walk(v,child,depth+1);
  }
 }
 walk(row,'',0);return map;
}
export function infer(baseline,unitPaths=[]){
 if(!Array.isArray(baseline)||!baseline.length||baseline.length>2000||!Array.isArray(unitPaths))throw Error('Supply a baseline and unitPaths');
 const fields=new Map(),units=new Set(unitPaths);
 for(const b of baseline)for(const [path,item] of flatten(b)){
  if(!fields.has(path))fields.set(path,{path,types:[],units:[],hits:0});
  const f=fields.get(path);f.hits++;
  if(!f.types.includes(item.type))f.types.push(item.type);
  if(units.has(path)){
   if(item.type!=='string')throw Error('Unit values must be strings');
   if(!f.units.includes(item.value))f.units.push(item.value)
  }
 }
 if(!fields.size||[...units].some(u=>!fields.has(u)))throw Error('Empty fields or unknown unit path');
 return [...fields.values()].map(({hits,...f})=>({...f,required:hits===baseline.length}));
}
export function verify(contract,observed){
 if(!Array.isArray(observed)||!observed.length||observed.length>2000||!Array.isArray(contract)||!contract.length||contract.length*observed.length>2000000)throw Error('Invalid contract or observed set');
 const names=new Set(),alerts=[],added=[];
 for(const c of contract){
  if(typeof c?.path!=='string'||!c.path.startsWith('/')||names.has(c.path)||typeof c.required!=='boolean'||!Array.isArray(c.types)||!c.types.length||!c.types.every(t=>['number','string','boolean','object','array','null'].includes(t))||!Array.isArray(c.units)||!c.units.every(u=>typeof u==='string'))throw Error('Malformed rule');
  names.add(c.path);
 }
 observed.forEach((row,i)=>{
  const map=flatten(row);
  for(const rule of contract){
   const x=map.get(rule.path);
   const flag=(reason,expected,actual)=>alerts.push({row:i+1,path:rule.path,reason,expected,actual});
   if(!x){if(rule.required)flag('missing',rule.types.join('|'),'absent');continue}
   if(!rule.types.includes(x.type))flag('type',rule.types.join('|'),x.type);
   else if(rule.units.length&&!rule.units.includes(x.value))flag('unit',rule.units.join('|'),String(x.value));
  }
  for(const path of map.keys())if(!names.has(path))added.push({row:i+1,path});
 });
 return {review:alerts.length>0,alerts,added};
}
export function analyze(d){
 const contract=infer(d?.baseline,d?.unitPaths);
 return {contract,...verify(contract,d.observed)};
}
