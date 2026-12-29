import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const {meta,labels}=JSON.parse(read('config.json'));
const samples=labels.map((label,i)=>[...label,JSON.parse(read('examples/'+(i+1)+'.json'))]);
const data=JSON.stringify({meta,samples}).replaceAll('<','\\u003c');
const code=read('analyze.mjs').replace(/^export /gm,'')+'\n'+read('view.js');
if(/<\/script/i.test(code))throw Error('Invalid source');
const bundle='const {meta,samples}='+data+';\n'+code;
fs.writeFileSync(new URL('index.html',import.meta.url),read('template.html').replace('/* BUNDLE */',()=>bundle));
