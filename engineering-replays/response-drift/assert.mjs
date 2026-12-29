import fs from 'node:fs';
import {verify} from './analyze.mjs';
try{
 const load=p=>JSON.parse(fs.readFileSync(p,'utf8'));
 const r=verify(load(process.argv[2]),load(process.argv[3]));
 console.log(JSON.stringify(r,null,2));
 if(r.review)process.exitCode=1;
}catch{console.error('Check the contract and observed array.');process.exitCode=2}
