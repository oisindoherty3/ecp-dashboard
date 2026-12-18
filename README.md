# ECP-GSS-2 Constraint Map

An interactive map of EirGrid's **ECP-GSS-2 constraint analysis**. It shows where wind and solar in Ireland gets dispatched down, why (surplus, curtailment or network constraint), and which transmission circuits cause it, for every year and scenario in the report.

**[Open the live dashboard](https://oisindoherty3.github.io/ecp-dashboard/)**

[![Deploy site to GitHub Pages](https://github.com/oisindoherty3/ecp-dashboard/actions/workflows/pages.yml/badge.svg)](https://github.com/oisindoherty3/ecp-dashboard/actions/workflows/pages.yml)
[![Update ECP report](https://github.com/oisindoherty3/ecp-dashboard/actions/workflows/update-report.yml/badge.svg)](https://github.com/oisindoherty3/ecp-dashboard/actions/workflows/update-report.yml)

![Dashboard screenshot](docs/screenshot.png)

## What you can do with it

| Tab | What it shows |
|:---|:---|
| **Overview** | Headline dispatch down for the chosen year and scenario, capacity and energy split, comparison across all scenarios |
| **Nodes** | Every modelled node: MW, dispatch down, surplus, curtailment and constraint; click a node for its detail across all scenarios |
| **Projects** | The ECP portfolio (wind, solar, battery, offshore) with node, area, batch and MW |
| **Binding lines** | Circuits that overload under contingency, % of time overloaded, and the contingencies that cause it |
| **Reinforcements** | Grid reinforcements assumed in the study, by area and year, matched to TDP circuits on the map |
| **Outages** | Planned outages used in the maintenance scenarios |
| **Portfolio** | Generation capacity by technology and area, per scenario |
| **Assumptions** | Interconnector flows and study assumptions (RES-E, scenario definitions) |
| **Report & sources** | Where the data comes from; drop a newer report here to rebuild the dashboard in the browser |

Filter by **year**, **scenario**, **area**, **technology** (Wind PD, Wind NPD, Solar NPD) and **method** (Grandfathering or Pro-rata). Click a constraint area, node or line on the map to drill in. Clicking empty map resets the view. The **Grid augmentations** button shows planned works and new circuits as dashed lines.

## Summary

<!-- SUMMARY:START -->
_Source: ECP-GSS-2 Constraint Analysis (EirGrid), data freeze 02/10/2026. Figures use the Grandfathering method for wind and solar. Updated automatically when EirGrid publishes a new report._

### At a glance: 2031, Initial 1

| Metric | Value |
|:---|---:|
| Wind and solar modelled | 8,497 MW |
| Available energy | 20,268 GWh |
| Dispatched down | 2,790 GWh (**13.8%**) |
| Surplus / curtailment / constraint | 4.1% / 2.3% / 7.3% |
| Nodes modelled | 128 |
| Projects in the ECP portfolio | 842 (33,622 MW) |

### Dispatch down by scenario

| Year | Scenario | Modelled MW | Dispatch down | Surplus | Curtailment | Constraint |
|:---|:---|---:|---:|---:|---:|---:|
| 2029 | Initial 1 | 8,497 | **21.9%** | 5.3% | 3.6% | 13.0% |
| 2029 | Initial 1 - Maintenance | 8,497 | **19.7%** | 5.3% | 3.6% | 10.9% |
| 2031 | Initial 1 | 8,497 | **13.8%** | 4.1% | 2.3% | 7.3% |
| 2031 | Initial 2 | 10,420 | **15.6%** | 5.9% | 2.4% | 7.3% |
| 2031 | Initial 2 + 1.3GW Offshore | 11,720 | **19.2%** | 9.3% | 2.7% | 7.3% |
| 2031 | 10% ECP + 1.3GW Offshore | 12,908 | **20.2%** | 10.5% | 2.9% | 6.8% |
| 2031 | 10% ECP + 1.3GW Offshore - Battery | 12,908 | **21.8%** | 11.8% | 3.1% | 6.9% |
| 2031 | 100% ECP | 22,301 | **30.8%** | 19.6% | 4.7% | 6.5% |
| 2031 | 100% ECP - Maintenance | 22,301 | **29.8%** | 19.6% | 4.7% | 5.5% |
| 2035 | 20% ECP + 1.3GW Offshore | 14,096 | **17.5%** | 9.7% | 1.2% | 6.6% |
| 2035 | 20% ECP + 2.6GW Offshore | 15,371 | **18.6%** | 11.8% | 1.3% | 5.4% |
| 2035 | 100% ECP | 22,301 | **27.2%** | 14.0% | 2.2% | 11.0% |
| 2035 | 100% ECP - Maintenance | 22,301 | **25.5%** | 14.0% | 2.2% | 9.2% |
| 2035 | 100% ECP + 4.7GW Offshore | 27,000 | **32.3%** | 24.7% | 2.8% | 4.8% |
| 2035 | 100% ECP + 4.7GW Offshore - Less Interconnectors | 27,000 | **33.3%** | 28.4% | 1.5% | 3.3% |

### By constraint area (2031, Initial 1)

| Area | Modelled MW | Dispatch down | Constraint |
|:---|---:|---:|---:|
| A | 762 | **20.1%** | 14.2% |
| B | 965 | **20.6%** | 14.2% |
| C | 410 | **8.5%** | 0.4% |
| D | 389 | **7.8%** | 0.2% |
| E | 1,649 | **12.0%** | 7.4% |
| F | 181 | **18.6%** | 13.4% |
| G | 502 | **8.3%** | 1.2% |
| H1 | 909 | **10.2%** | 5.0% |
| H2 | 1,194 | **9.8%** | 2.4% |
| I | 205 | **18.3%** | 8.5% |
| J | 1,211 | **16.2%** | 6.5% |
| K | 119 | **10.7%** | 2.8% |

### Most dispatched-down nodes (2031, Initial 1, 20 MW or more)

| Node | Area | MW | Dispatch down | Constraint |
|:---|:---|---:|---:|---:|
| Coomataggart | E | 157 | **48.0%** | 38.2% |
| Ballyvouskil | E | 55 | **44.8%** | 35.0% |
| Bellacorick | B | 255 | **42.6%** | 32.3% |
| Croaghonagh | A | 138 | **42.0%** | 32.3% |
| Lenalea | A | 102 | **42.0%** | 32.3% |
| Dunmanway | F | 91 | **32.4%** | 25.3% |
| Knockranny | B | 143 | **26.1%** | 19.3% |
| Glenree | B | 77 | **25.0%** | 18.1% |
| Cushaling | J | 75 | **23.3%** | 12.4% |
| Mulgeeth | J | 60 | **23.3%** | 12.4% |

### Most overloaded circuits (2031, Initial 1)

76 circuits overload under at least one contingency. Hours are EirGrid's banded figures.

| Circuit | % Time Overloaded | Hours | Worst contingency |
|:---|---:|---:|:---|
| Finglas - Mooretown_220_1 | **40%–43%** | 3500-3750 | Loss of Corduff Mooretown 220 1 |
| Knockraha - Barrymore-T_110_1 | **34%–37%** | 3000-3250 | Loss of Killonan Knockraha 220 |
| Maynooth - Timahoe_110_1 | **20%–23%** | 1750-2000 | Loss of Cushaling Newbridge |
| Carrick on Shannon - Arigna-T_110_1 | **17%–20%** | 1500-1750 | Loss of Flagford-Srananagh 220 circuit 1 |
| Charleville - Glenlara_110_1 | **17%–20%** | 1500-1750 | Loss of Ballynahulla Knockanure 220 |
| Galway - Knockranny A1_110_1 | **17%–20%** | 1500-1750 | Base |
| Knockanure - Trien_110_2 | **17%–20%** | 1500-1750 | Loss of Knockanure Trien wind 1 |
| Mount Lucas - Thornsberry_110_1 | **11%–14%** | 1000-1250 | Loss of Cushaling Newbridge |
| Arklow T2101 | **8.6%–11%** | 750-1000 | Loss of Arklow 220-110 2 |
| Bellacorick - Moy_110_1 | **8.6%–11%** | 750-1000 | Loss of Bellacorick-Castlebar - no SPS |

### ECP portfolio by technology

| Technology | Projects | MW |
|:---|---:|---:|
| Solar | 321 | 12,759 |
| Wind | 408 | 10,041 |
| Battery | 100 | 6,123 |
| Offshore Wind | 13 | 4,699 |

### Reinforcements in the study

| Year assumed | Reinforcements |
|:---|---:|
| 2029 | 48 |
| 2031 | 26 |
| 2035 | 38 |
<!-- SUMMARY:END -->

## Glossary

| Term | Meaning |
|:---|:---|
| **Dispatch down** | Energy that was available but not used: surplus + curtailment + constraint |
| **Surplus** | Dispatch down because supply exceeds demand plus exports |
| **Curtailment** | Dispatch down for system-wide limits (SNSP, inertia, minimum units) |
| **Constraint** | Dispatch down because of local network limits |
| **PD / NPD** | Priority dispatch / non-priority dispatch |
| **Grandfathering / Pro-rata** | The two ways the report shares constraint between generators |
| **% Time Overloaded** | Share of the 8,760 hours in the year that a circuit is overloaded after a contingency |

## How it stays up to date

```mermaid
flowchart LR
  A[EirGrid ECP constraint reports page] -->|Mondays 06:00 UTC| B[update-report workflow]
  B --> C[site/ecp.json + README summary]
  C -->|push to main| D[pages workflow]
  D --> E[GitHub Pages site]
```

- `.github/workflows/update-report.yml` runs every Monday (and on demand). It finds the newest ECP-GSS constraint analysis Excel on eirgrid.ie, rebuilds `site/ecp.json`, regenerates the summary above, and commits only if something changed.
- `.github/workflows/pages.yml` deploys `site/` to GitHub Pages on every push to `main`.

## Phone and tablet

The dashboard works on iPhone, iPad, Android and desktop browsers. On narrow screens the map sits above the panel and the filters wrap.

It can also be installed as an app (it opens full screen with its own icon, and works offline once loaded):

| Device | How to install |
|:---|:---|
| iPhone / iPad | Open the [live site](https://oisindoherty3.github.io/ecp-dashboard/) in Safari, tap Share, then **Add to Home Screen** |
| Android | Open it in Chrome, tap ⋮, then **Install app** (or **Add to Home screen**) |
| Mac / Windows | In Chrome or Edge, click the install icon in the address bar; in Safari on Mac, File → **Add to Dock** |

## Repository layout

| Path | Contents |
|:---|:---|
| `site/index.html` | The dashboard: map (Leaflet) plus tabbed panel, one static page |
| `site/parser.js` | Reads an EirGrid constraint analysis Excel (SheetJS), in the browser or in Node |
| `site/ecp.json` | The parsed report |
| `site/tdp.json` | EirGrid TDP 2024 transmission lines and stations, calibrated against the 2026 Transmission System Map |
| `site/nodes.json` | Node coordinates (TDP stations, OpenStreetMap, ESBN data, project sites, townlands) |
| `site/areas.json` | Constraint areas A to K |
| `site/manifest.webmanifest`, `site/sw.js`, `site/icons/` | Installable app support: manifest, offline service worker, app icons |
| `build/fetch_report.js` | Downloads the newest report from eirgrid.ie and rebuilds `ecp.json` |
| `build/build.js` | Parses a local report: `node build/build.js report.xlsx site/ecp.json` |
| `build/readme.js` | Regenerates the summary tables in this README |
| `build/nodes.py`, `build/areas.py`, `build/calibrate_tsm.py` | Node placement, area polygons and map calibration |

## Run it locally

```bash
npm install
npm run fetch-report     # optional: pull the latest report from EirGrid
node build/readme.js     # optional: refresh the README summary
npx serve site           # or any static web server
```

## Notes

- Interconnector flows: positive is import, negative is export.
- Binding lines keep their kV colour; line width is % of time overloaded. Circuits not on the TDP map are drawn straight between their stations.
- TDP "committed" circuits that are uprates or refurbishments are drawn as existing lines; only new circuits appear with Grid augmentations on.
- Data is EirGrid's published report. This is an independent visualisation, not an EirGrid product.
