// Reads an EirGrid ECP constraint analysis Excel report (SheetJS workbook) into the dashboard's data shape.
// Shared by the page (to load a newer report) and by the build script (to make the default data.json).
(function (root) {
  const S = v => (v == null ? '' : String(v).replace(/\s+/g, ' ').trim());
  const N = v => { const x = typeof v === 'number' ? v : parseFloat(S(v).replace(/,/g, '')); return isFinite(x) ? x : null; };
  const R = (x, d = 3) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);
  const low = s => S(s).toLowerCase();

  // A key that lets scenario names from different tabs find each other.
  function scenKey(label) {
    let k = low(label).replace(/\(mw\)/g, '');
    k = k.replace(/reduced\s*bess/g, 'battery').replace(/without\s*mares\s*&?\s*liric|reduced\s*interconnectors|less\s*interconnectors/g, 'lessic');
    k = k.replace(/ecp/g, '').replace(/[^a-z0-9.%]/g, '');
    return k;
  }

  function rows(XLSX, ws) { return XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true, blankrows: true }); }
  function findSheet(wb, re, not) { return wb.SheetNames.find(n => re.test(n) && !(not && not.test(n))); }

  function parse(XLSX, wb, fileName) {
    const out = { meta: { file: fileName || '', parsed: new Date().toISOString().slice(0, 10) }, warn: [] };

    // Title and freeze date from the information note / generation table text
    for (const n of wb.SheetNames.slice(0, 3)) {
      const txt = rows(XLSX, wb.Sheets[n]).slice(0, 12).flat().filter(Boolean).map(S).join(' ');
      const t = txt.match(/(ECP-[A-Z0-9-]+)\s+IE\s+Final/i) || txt.match(/(ECP-GSS-\d+)/i);
      if (t && !out.meta.study) out.meta.study = t[1].toUpperCase();
      const f = txt.match(/freeze date[^0-9]*(\d{1,2}\/\d{1,2}\/\d{4})/i);
      if (f && !out.meta.freeze) out.meta.freeze = f[1];
    }

    // ---- Modelling results (the dispatch-down table)
    const mr = findSheet(wb, /modell?ing results/i);
    if (!mr) throw new Error('No "Modelling Results" tab found. Is this an EirGrid ECP constraint analysis report?');
    const M = rows(XLSX, wb.Sheets[mr]);
    const hi = M.findIndex(r => r && r.some(c => low(c) === 'node') && r.some(c => /generation scenario/i.test(S(c))));
    if (hi < 0) throw new Error('Could not find the header row in Modelling Results.');
    const H = M[hi].map(low);
    const col = (re) => H.findIndex(h => re.test(h));
    const c = {
      area: col(/^area$/), sub: col(/^subgroup/), node: col(/^node$/), year: col(/^year$/), scen: col(/generation scenario/),
      meth: col(/grandfather|pro-?rata/), type: col(/generation type/), inst: col(/^installed/), avail: col(/^available energy/),
      gen: col(/^generation \(gwh/), sur: col(/^surplus \(gwh/), cur: col(/^curtailment \(gwh/), con: col(/^constraint \(gwh/)
    };
    for (const [k, v] of Object.entries(c)) if (v < 0) throw new Error('Modelling Results is missing the "' + k + '" column.');
    const dict = { area: [], sub: [], node: [], nodeName: [], scen: [], type: [], meth: [] };
    const idx = {};
    const ix = (k, v) => { const m = idx[k] || (idx[k] = new Map()); if (!m.has(v)) { m.set(v, dict[k].length); dict[k].push(v); } return m.get(v); };
    const r = [];
    for (let i = hi + 1; i < M.length; i++) {
      const x = M[i]; if (!x || !S(x[c.node]) || N(x[c.year]) == null) continue;
      const nodeName = S(x[c.node]);
      const nk = nodeName.toLowerCase();
      const ni = ix('node', nk); if (dict.nodeName.length <= ni) dict.nodeName.push(nodeName.replace(/\b\w/g, m => m.toUpperCase()));
      r.push([ix('area', S(x[c.area])), ix('sub', S(x[c.sub])), ni, N(x[c.year]), ix('scen', S(x[c.scen])), ix('meth', S(x[c.meth])), ix('type', S(x[c.type])),
        R(N(x[c.inst])), R(N(x[c.avail])), R(N(x[c.gen])), R(N(x[c.sur])), R(N(x[c.cur])), R(N(x[c.con]))]);
    }
    out.dict = dict; out.r = r;

    // ---- Project list (RES & battery generation table)
    const pg = findSheet(wb, /RES.*generation|generation.*table/i, /^generation tables$/i);
    out.p = [];
    if (pg) {
      const P = rows(XLSX, wb.Sheets[pg]);
      const ph = P.findIndex(x => x && low(x[0]) === 'name' && x.some(v => low(v) === 'node'));
      if (ph >= 0) {
        const h = P[ph].map((v, j) => low(v) + ' ' + low(P[ph + 1] && P[ph + 1][j]));
        const f = re => h.findIndex(v => re.test(v));
        const pc = { name: 0, area: f(/^area/), node: f(/^node/), tech: f(/^generation/), sys: f(/^system/), st: f(/^connection/), proc: f(/^processing/), mec: f(/maximum export/), ctrl: f(/controllab/), prio: f(/priority/), mwh: f(/mwh/) };
        for (let i = ph + 1; i < P.length; i++) {
          const x = P[i]; if (!x || !S(x[0]) || !S(x[pc.node]) || /^type$/i.test(S(x[0]))) continue;
          out.p.push([S(x[0]), S(x[pc.area]), S(x[pc.node]), low(x[pc.tech]), S(x[pc.sys]), /^connected/i.test(S(x[pc.st])) ? 1 : 0, S(x[pc.proc]), R(N(x[pc.mec]), 2), S(x[pc.ctrl]), low(x[pc.prio]), pc.mwh >= 0 ? (N(x[pc.mwh]) ?? (S(x[pc.mwh]) === '*' ? '*' : null)) : null]);
        }
      }
    } else out.warn.push('No generation project tab found.');

    // ---- Network reinforcements
    const rs = findSheet(wb, /reinforcement/i);
    out.rf = [];
    if (rs) {
      const X = rows(XLSX, wb.Sheets[rs]);
      const h = X.findIndex(x => x && low(x[0]) === 'area');
      if (h >= 0) for (let i = h + 1; i < X.length; i++) { const x = X[i]; if (x && S(x[0]) && S(x[2])) out.rf.push([S(x[0]), S(x[1]), S(x[2]), N(x[3]), S(x[4])]); }
    }

    // ---- Network outages
    const os = findSheet(wb, /outage/i);
    out.out = [];
    if (os) {
      const X = rows(XLSX, wb.Sheets[os]);
      const h = X.findIndex(x => x && /transmission unit/i.test(S(x[0])));
      if (h >= 0) for (let i = h + 1; i < X.length; i++) { const x = X[i]; if (x && S(x[0])) out.out.push([S(x[0]), S(x[1]), S(x[2]), S(x[3])]); }
    }

    // ---- Contingencies and lines (binding hours by scenario)
    const cs = findSheet(wb, /contingenc/i);
    out.ct = { cols: [], rows: [] };
    if (cs) {
      const X = rows(XLSX, wb.Sheets[cs]);
      const h = X.findIndex(x => x && low(x[0]) === 'line');
      if (h >= 0) {
        const lab = X[h + 1] || [];
        let first = lab.findIndex(v => S(v));
        out.ct.cols = lab.slice(first).map(v => { const s = S(v); const y = s.match(/^(\d{4})/); const sc = (s.match(/\((.*)\)/) || [, s])[1]; return [y ? +y[1] : null, sc]; }).filter(v => v[1]);
        for (let i = h + 2; i < X.length; i++) {
          const x = X[i]; if (!x || !S(x[0])) continue;
          out.ct.rows.push([S(x[0]), S(x[1]), out.ct.cols.map((_, j) => { const v = x[first + j]; return v === 0 || v === '0' ? 0 : S(v); })]);
        }
      }
    }

    // ---- RES-E %
    const es = findSheet(wb, /RES-?E/i);
    out.rese = { cols: [], rows: [] };
    if (es) {
      const X = rows(XLSX, wb.Sheets[es]);
      const h = X.findIndex(x => x && /study year/i.test(S(x[0])));
      if (h >= 0) {
        out.rese.cols = X[h].slice(1).map(S).filter(Boolean);
        for (let i = h + 1; i < X.length; i++) { const x = X[i]; if (x && N(x[0])) out.rese.rows.push([N(x[0]), out.rese.cols.map((_, j) => R(N(x[j + 1]), 4))]); }
      }
    }

    // ---- Interconnector flows: hourly rows per scenario -> average flow by hour of day (+ = import, - = export)
    const icsN = findSheet(wb, /interconnector flows/i);
    out.ic = { ics: [], sc: [] };
    if (icsN) {
      const X = rows(XLSX, wb.Sheets[icsN]);
      const h = X.findIndex(x => x && /date/i.test(S(x[0])) && /scenario/i.test(S(x[1])));
      if (h >= 0) {
        const hdr = X[h]; const cols = []; let ddc = -1;
        hdr.forEach((v, j) => { const t = S(v); if (j > 1 && /\(mw\)/i.test(t)) { cols.push(j); out.ic.ics.push(t.replace(/\s*flow\s*/i, ' ').replace(/\s*\(mw\)\s*/i, '').trim()); } else if (/surplus/i.test(t)) ddc = j; });
        const acc = new Map();
        for (let i = h + 1; i < X.length; i++) {
          const x = X[i]; if (!x || typeof x[0] !== 'number' || !S(x[1])) continue;
          const hr = Math.round((x[0] % 1) * 24) % 24; const k = S(x[1]);
          let a = acc.get(k); if (!a) { a = { n: Array(24).fill(0), v: cols.map(() => Array(24).fill(0)), dd: 0, rows: 0 }; acc.set(k, a); }
          a.n[hr]++; a.rows++; if (ddc >= 0 && /^y/i.test(S(x[ddc]))) a.dd++;
          cols.forEach((j, c) => { a.v[c][hr] += N(x[j]) || 0; });
        }
        for (const [k, a] of acc) { const m = k.match(/^(\d{4})\s+(.*)$/); out.ic.sc.push([m ? +m[1] : null, m ? m[2] : k, a.v.map(v => v.map((t, hr) => R(a.n[hr] ? t / a.n[hr] : 0, 1))), a.dd, a.rows]); }
      }
    }

    // ---- Generation tables (MW by technology, area and scenario)
    const gs = wb.SheetNames.find(n => /^generation tables?$/i.test(n.trim()));
    out.gt = { cols: [], rows: [] };
    if (gs) {
      const X = rows(XLSX, wb.Sheets[gs]);
      const h = X.findIndex(x => x && low(x[0]) === 'type' && low(x[1]) === 'area');
      if (h >= 0) {
        const hdr = X[h]; const idxs = [];
        hdr.forEach((v, j) => { if (j > 1 && S(v)) { idxs.push(j); out.gt.cols.push(S(v).replace(/\s*\(mw\)\s*$/i, '')); } });
        for (let i = h + 1; i < X.length; i++) {
          const x = X[i]; if (!x || !S(x[0]) || !S(x[1])) continue;
          out.gt.rows.push([S(x[0]).replace(/^ofshore/i, 'Offshore'), S(x[1]), idxs.map(j => R(N(x[j]), 1))]);
        }
      }
    }
    if (!out.meta.study) out.meta.study = 'ECP constraint report';
    return out;
  }

  const api = { parse, scenKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ECPParser = api;
})(this);
