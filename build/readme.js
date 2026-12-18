// Regenerates the summary tables in README.md from site/ecp.json.
// Usage: node build/readme.js   (rewrites the block between the SUMMARY markers)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(root, 'site/ecp.json'), 'utf8'));
const d = D.dict;
const SC = s => String(s).toLowerCase().replace(/\b([a-z])/g, c => c.toUpperCase());
const f0 = v => Math.round(v).toLocaleString('en-GB');
const pc = v => (v * 100).toFixed(1) + '%';
const G = d.meth.indexOf('Grandfathering');
const rank = n => /^initial 1$/i.test(n) ? 0 : /^initial 2$/i.test(n) ? 1 : /^initial/i.test(n) ? 2 : /^10%/.test(n) ? 3 : /^20%/.test(n) ? 4 : 5;

function sum(rows) {
  const a = { inst: 0, avail: 0, sur: 0, cur: 0, con: 0 };
  for (const r of rows) { a.inst += r[7] || 0; a.avail += r[8] || 0; a.sur += r[10] || 0; a.cur += r[11] || 0; a.con += r[12] || 0 }
  a.dd = a.sur + a.cur + a.con; return a;
}
const rowsFor = (y, s) => D.r.filter(r => r[3] === y && r[4] === s && r[5] === G);
const combos = [...new Set(D.r.map(r => r[3] + '|' + r[4]))].map(k => { const [y, i] = k.split('|').map(Number); return { y, i, name: d.scen[i] } })
  .sort((a, b) => a.y - b.y || rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
const table = (head, rows, right) => `| ${head.join(' | ')} |\n|${head.map((_, i) => right.includes(i) ? '---:' : ':---').join('|')}|\n` + rows.map(r => `| ${r.join(' | ')} |`).join('\n');

// default view used by the dashboard
const def = combos.find(c => c.y === 2031 && /^initial 1$/i.test(c.name)) || combos[0];
const defRows = rowsFor(def.y, def.i);
const tot = sum(defRows);

const out = [];
out.push(`_Source: ${D.meta.study} Constraint Analysis (EirGrid), data freeze ${D.meta.freeze}. Figures use the Grandfathering method for wind and solar. Updated automatically when EirGrid publishes a new report._`);

out.push(`\n### At a glance: ${def.y}, ${def.name}\n`);
out.push(table(['Metric', 'Value'], [
  ['Wind and solar modelled', f0(tot.inst) + ' MW'],
  ['Available energy', f0(tot.avail) + ' GWh'],
  ['Dispatched down', `${f0(tot.dd)} GWh (**${pc(tot.dd / tot.avail)}**)`],
  ['Surplus / curtailment / constraint', `${pc(tot.sur / tot.avail)} / ${pc(tot.cur / tot.avail)} / ${pc(tot.con / tot.avail)}`],
  ['Nodes modelled', String(new Set(defRows.map(r => r[2])).size)],
  ['Projects in the ECP portfolio', `${D.p.length} (${f0(D.p.reduce((s, p) => s + (+p[7] || 0), 0))} MW)`],
], [1]));

out.push(`\n### Dispatch down by scenario\n`);
out.push(table(['Year', 'Scenario', 'Modelled MW', 'Dispatch down', 'Surplus', 'Curtailment', 'Constraint'],
  combos.map(c => { const a = sum(rowsFor(c.y, c.i)); return a.avail ? [c.y, c.name, f0(a.inst), `**${pc(a.dd / a.avail)}**`, pc(a.sur / a.avail), pc(a.cur / a.avail), pc(a.con / a.avail)] : null }).filter(Boolean),
  [2, 3, 4, 5, 6]));

out.push(`\n### By constraint area (${def.y}, ${def.name})\n`);
const areas = [...new Set(d.area)].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
out.push(table(['Area', 'Modelled MW', 'Dispatch down', 'Constraint'],
  areas.map(a => { const s = sum(defRows.filter(r => d.area[r[0]] === a)); return s.avail ? [a, f0(s.inst), `**${pc(s.dd / s.avail)}**`, pc(s.con / s.avail)] : null }).filter(Boolean), [1, 2, 3]));

out.push(`\n### Most dispatched-down nodes (${def.y}, ${def.name}, 20 MW or more)\n`);
const byNode = new Map(); for (const r of defRows) (byNode.get(r[2]) || byNode.set(r[2], []).get(r[2])).push(r);
const nodes = [...byNode].map(([n, rr]) => ({ n, area: d.area[rr[0][0]], ...sum(rr) })).filter(x => x.inst >= 20 && x.avail)
  .sort((a, b) => b.dd / b.avail - a.dd / a.avail).slice(0, 10);
out.push(table(['Node', 'Area', 'MW', 'Dispatch down', 'Constraint'], nodes.map(x => [SC(d.nodeName[x.n]), x.area, f0(x.inst), `**${pc(x.dd / x.avail)}**`, pc(x.con / x.avail)]), [2, 3, 4]));

const ci = D.ct.cols.findIndex(c => c[0] === def.y && /^initial 1$/i.test(c[1]));
if (ci >= 0) {
  const hr = v => { if (!v || v === '0') return 0; const s = String(v), m = s.match(/(\d+)/); return m ? (+m[1]) + (s.startsWith('>') ? 1 : s.startsWith('<') ? -1 : 0) : 0 };
  const best = new Map(); for (const r of D.ct.rows) { const h = hr(r[2][ci]); if (h > 0 && h > ((best.get(r[0]) || {}).h || 0)) best.set(r[0], { h, v: r[2][ci], cont: r[1] }) }
  const top = [...best].sort((a, b) => b[1].h - a[1].h).slice(0, 10);
  out.push(`\n### Most overloaded circuits (${def.y}, ${def.name})\n`);
  out.push(`${best.size} circuits overload under at least one contingency. Hours are EirGrid's banded figures.\n`);
  const pr = v => { const s = String(v).trim(), f = h => { const p = h / 8760 * 100; return (p < 10 ? p.toFixed(1) : Math.round(p)) + '%' }; let m; if ((m = s.match(/^<\s*(\d+)/))) return '&lt;' + f(+m[1]); if ((m = s.match(/^>\s*(\d+)/))) return '&gt;' + f(+m[1]); if ((m = s.match(/^(\d+)\s*-\s*(\d+)/))) return f(+m[1]) + '–' + f(+m[2]); return s };
  out.push(table(['Circuit', '% Time Overloaded', 'Hours', 'Worst contingency'], top.map(([l, x]) => [l, `**${pr(x.v)}**`, String(x.v).replace(/</g, '&lt;').replace(/>/g, '&gt;'), x.cont]), [1, 2]));
}

out.push(`\n### ECP portfolio by technology\n`);
const tech = new Map(); for (const p of D.p) { const t = SC(p[3]); const a = tech.get(t) || { n: 0, mw: 0 }; a.n++; a.mw += +p[7] || 0; tech.set(t, a) }
out.push(table(['Technology', 'Projects', 'MW'], [...tech].sort((a, b) => b[1].mw - a[1].mw).map(([t, a]) => [t, a.n, f0(a.mw)]), [1, 2]));

out.push(`\n### Reinforcements in the study\n`);
const rf = new Map(); for (const r of D.rf) { const k = r[3]; rf.set(k, (rf.get(k) || 0) + 1) }
out.push(table(['Year assumed', 'Reinforcements'], [...rf].sort((a, b) => a[0] - b[0]).map(([y, n]) => [y, n]), [1]));

const file = path.join(root, 'README.md');
const md = fs.readFileSync(file, 'utf8');
const A = '<!-- SUMMARY:START -->', B = '<!-- SUMMARY:END -->';
if (!md.includes(A)) throw new Error('README.md has no summary markers');
const next = md.slice(0, md.indexOf(A) + A.length) + '\n' + out.join('\n') + '\n' + md.slice(md.indexOf(B));
if (next !== md) { fs.writeFileSync(file, next); console.log('README.md summary updated') } else console.log('README.md summary unchanged');
