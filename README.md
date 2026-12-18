# ECP constraint explorer

Takes EirGrid's ECP-GSS constraint analysis and puts it on a map, so you can actually see where curtailment and constraints hit and which lines are causing it.

## What's here

- `site/` – the dashboard, a static page (open `index.html` through any web server).
  - `index.html` – map + tabbed panel (Leaflet from cdnjs).
  - `parser.js` – reads an EirGrid ECP constraint analysis Excel in the browser (SheetJS). Drop a newer report on the **Report & sources** tab to rebuild everything.
  - `ecp.json` – the parsed ECP-GSS-2 report (data freeze 02/10/2026).
  - `tdp.json` – EirGrid TDP 2024 transmission lines and stations (public ArcGIS map), simplified to ~300 m.
  - `nodes.json` – node coordinates (TDP stations, then OpenStreetMap, ESBN data, project sites, townlands).
  - `areas.json` – constraint areas A–K, built from node locations and the report's area letters.
  - `ireland.json` – county outlines.
  - `fonts/geist.woff2` – Geist variable font (SIL OFL).
- `build/` – scripts and raw extracts used to make the JSON files.
  - `build.js <report.xlsx> <out.json>` – runs `parser.js` in Node (`npm i xlsx`).
  - `nodes.py`, `areas.py` – node locations and area polygons (Python, shapely + scipy).
  - `tdp_lines.txt`, `tdp_stations.txt`, `osm_nodes.txt` – raw network and substation extracts.

## Notes

- Positive interconnector flows are imports, negative are exports.
- TDP "committed" circuits that are uprates or refurbishments are drawn as existing lines with a planned-works overlay; only new circuits are dashed.
- PD = priority dispatch, NPD = non-priority dispatch.
