const XLSX=require('xlsx');const fs=require('fs');
const P=require('/mnt/project-files/ecp-dashboard/site/parser.js');
const wb0=XLSX.readFile(process.argv[2],{bookSheets:true});
const keep=wb0.SheetNames.filter(n=>!/figures|helper/i.test(n));
const wb=XLSX.readFile(process.argv[2],{sheets:keep});
const d=P.parse(XLSX,wb,'ECP-GSS-2-Constraint-Analysis-Excel-Report.xlsx');
fs.writeFileSync(process.argv[3],JSON.stringify(d));
console.log(d.meta,d.warn,d.r.length,d.p.length,d.rf.length,d.out.length,d.ct.rows.length,d.ct.cols,d.rese,d.gt.cols,d.gt.rows.length,d.dict.scen,d.dict.meth,d.dict.type);
