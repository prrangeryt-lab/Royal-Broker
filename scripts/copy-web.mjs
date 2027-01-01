import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
const out=path.join(root,'www');
const excluded=new Set(['www','android','node_modules','.git','.github','scripts','security-backend']);
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(out,{recursive:true});
for(const entry of await fs.readdir(root,{withFileTypes:true})){
 if(excluded.has(entry.name)||entry.name.startsWith('.')) continue;
 await fs.cp(path.join(root,entry.name),path.join(out,entry.name),{recursive:true,filter:source=>!source.includes(path.sep+'node_modules'+path.sep)});
}
console.log('Royal Broker web files copied to www');
