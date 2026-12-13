// Bundle static modules for Apps Script HTML service; no network or dependencies.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),docs=path.join(root,'docs'),out=path.join(root,'dist','apps-script');
fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(path.join(docs,'index.html'),'utf8').replace('<html lang="en">','<html lang="en" data-runtime="private">');
html=html.replace(/<link rel="stylesheet" href="(assets\/[^"]+\.css)">/g,(_,p)=>'<style>\n'+fs.readFileSync(path.join(docs,p),'utf8')+'\n</style>');
html=html.replace(/<script defer src="(assets\/[^"]+\.js)"><\/script>/g,(_,p)=>'<script>\n'+fs.readFileSync(path.join(docs,p),'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>');
fs.writeFileSync(path.join(out,'Index.html'),html);
const checked=path.join(root,'deployment','Index.html');
if(process.argv.includes('--refresh-html')){fs.mkdirSync(path.dirname(checked),{recursive:true});fs.writeFileSync(checked,html);}
if(!fs.existsSync(checked)||fs.readFileSync(checked,'utf8')!==html){throw Error('Copy-ready HTML is stale: run node scripts/build-private.cjs --refresh-html and review the generated file.');}
for(const n of fs.readdirSync(path.join(root,'apps-script'))){fs.copyFileSync(path.join(root,'apps-script',n),path.join(out,n));}
console.log('Built '+out);
