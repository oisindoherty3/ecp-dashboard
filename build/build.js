// Usage: node build/build.js <report.xlsx> [out.json] [source-url]
const XLSX=require('xlsx');const fs=require('fs');const path=require('path');
const P=require(path.join(__dirname,'..','site','parser.js'));
const src=process.argv[2],out=process.argv[3]||path.join(__dirname,'..','site','ecp.json');
const wb0=XLSX.readFile(src,{bookSheets:true});
const keep=wb0.SheetNames.filter(n=>!/figures|helper/i.test(n));
const wb=XLSX.readFile(src,{sheets:keep});
const d=P.parse(XLSX,wb,path.basename(process.argv[4]||src));
if(process.argv[4])d.meta.url=process.argv[4];
let same=false;try{const o=JSON.parse(fs.readFileSync(out,'utf8'));same=JSON.stringify({...o,meta:{...o.meta,parsed:0}})===JSON.stringify({...d,meta:{...d.meta,parsed:0}})}catch(e){}
if(same)console.log('Report unchanged, kept',out);else fs.writeFileSync(out,JSON.stringify(d));
console.log(d.meta,'warnings:',d.warn.length,'rows:',d.r.length,'projects:',d.p.length);
