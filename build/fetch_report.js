// Finds the newest ECP-GSS constraint analysis Excel report on EirGrid's page,
// downloads it and rebuilds site/ecp.json. Usage: node build/fetch_report.js
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const PAGE='https://www.eirgrid.ie/industry/customer-information/ecp-constraint-forecast-reports';
const FALLBACK='https://cms.eirgrid.ie/sites/default/files/publications/ECP-GSS-2-Constraint-Analysis-Excel-Report.xlsx';
const UA={'user-agent':'Mozilla/5.0 (ecp-dashboard report fetcher)'};
(async()=>{
  let url=FALLBACK;
  try{const html=await (await fetch(PAGE,{headers:UA})).text();
    const links=[...html.matchAll(/href="([^"]*ECP-GSS-(\d+)[^"]*Constraint-Analysis[^"]*\.xlsx)"/gi)].map(m=>({u:new URL(m[1],PAGE).href,n:+m[2]}));
    if(links.length){links.sort((a,b)=>b.n-a.n);url=links[0].u}else console.warn('No report link found on the page, using',FALLBACK)}
  catch(e){console.warn('Could not read the EirGrid page:',e.message)}
  console.log('Report:',url);
  const r=await fetch(url,{headers:UA});if(!r.ok)throw new Error('Download failed: HTTP '+r.status);
  const tmp=path.join(require('os').tmpdir(),'ecp-report.xlsx');fs.writeFileSync(tmp,Buffer.from(await r.arrayBuffer()));
  execFileSync(process.execPath,[path.join(__dirname,'build.js'),tmp,path.join(__dirname,'..','site','ecp.json'),url],{stdio:'inherit'});
})().catch(e=>{console.error(e);process.exit(1)});
