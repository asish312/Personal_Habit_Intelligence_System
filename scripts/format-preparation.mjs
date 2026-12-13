import { readdirSync,readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { format } from 'prettier';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
const paths=[...walk('src'),...walk('apps-script'),...walk('scripts'),...walk('tests')].filter(p=>/\.(mjs|cjs|gs|css|ts)$/.test(p)&&p!=='apps-script/Gateway.gs');
for(const p of paths){
 const old=readFileSync(p,'utf8');
 let source=old;
 if(p==='scripts/module-bundle.mjs')source=source.replace('(\\{[^\\n]+\\})','(\\{[^}]+\\})').replaceAll('scripts/build-next.mjs','scripts/build.mjs');
 if(p==='scripts/check-boundaries.mjs')source=source.replace('[^;\\n]*?','[^;]*?');
 const result=await format(source,{filepath:p,parser:p.endsWith('.gs')?'babel':undefined,printWidth:100,singleQuote:true,trailingComma:'none'});
 if(result!==old)writeFileSync(p,result);
 const encoded=Buffer.from(result).toString('base64');
 for(let i=0;i<encoded.length;i+=2400)console.log('YUTORI_FMT '+p+' '+(i/2400)+' '+encoded.slice(i,i+2400));
}
console.log('YUTORI_FMT_DONE '+paths.length);
