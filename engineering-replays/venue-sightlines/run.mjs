import {readFileSync} from 'node:fs';
import {analyze} from './analyze.mjs';
try {
  const [file,...options]=process.argv.slice(2);
  if (!file || options.some(x=>x!=='--strict')) throw Error('Usage: node run.mjs file.json [--strict]');
  const raw=readFileSync(file);
  if(raw.length>8000000) throw Error('Input exceeds 8 MB.');
  let input;
  try {input=JSON.parse(raw.toString('utf8'));} catch {throw Error('Invalid JSON.');}
  const result=analyze(input);
  console.log(JSON.stringify(result,null,2));
  if (options.includes('--strict') && result.review) process.exitCode=1;
} catch (e) {
  console.error(e.code ? 'Cannot read the input file.' : e.message);
  process.exitCode=2;
}
