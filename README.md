# Mass Peaks

Spot short-lived particles in 100,000 CERN collisions. Explore the J/ψ, Upsilon and Z peaks by comparing the masses of muon pairs. [Open Mass Peaks](https://coolcode.ca/masspeaks/).

<!-- coolcode:guide -->
Open the J/ψ peak and tap a neighbouring bar. From 2.90 to under 3.00 GeV/c² there are 1,081 opposite-charge pairs. The next interval jumps to 4,512 while same-charge pairs fall from 594 to 558. Try Upsilon or the Z boson to see subtler peaks. The chart link preserves the selected interval and scale.
<!-- /coolcode:guide -->

Explore [J/ψ](https://coolcode.ca/masspeaks/?view=psi), [Upsilon](https://coolcode.ca/masspeaks/?view=ups), [the Z boson](https://coolcode.ca/masspeaks/?view=z) or [two peaks together](https://coolcode.ca/masspeaks/?view=low).

## Reading the chart

Each event contributes one pair. Its horizontal position is the invariant mass reconstructed from the two muons’ energy and momentum. If both came from a single particle decaying into just those muons, this estimates the original mass. The vertical axis counts pairs per interval or shows their share of all pairs in the corresponding charge group. The two denominators are 62,214 opposite-charge pairs and 37,786 same-charge pairs. Same-charge pairs help show which features depend on charge. Subtracting them would not identify individual decays.

The four presets use different widths to make each shape legible. The low and high views stop at the release boundaries of 2 and 110 GeV/c². An interval at the right edge can be narrower than the requested width. Compare counts across equal widths. Use the interval selector, arrow buttons or data table for dense views. Share links encode the view, width, charge, scale and lower edge in hundredths of a GeV/c². Opening a shared URL sends these public display settings to the web host.

## Data and interpretation

The [CMS outreach release by Thomas McCauley](https://opendata.cern.ch/record/303) contains 100,000 two-muon events selected from CMS 2010 data and released under CC0. The collector reads the original CSV, retains the two recorded charges and reconstructed M column, and counts integer hundredths of a GeV/c² using decimal arithmetic. Each displayed bin includes its lower edge and excludes its upper edge. Every zoom and width reaggregates those fine bins. Normalization uses the entire sample of the same charge. Signal and background would require a model for a quantitative particle measurement. The source paper links, raw CSV and release checksum are available from the tool.

## Reproducing the edition

Run `python3 scripts/refresh.py` from the repository. The monthly GitHub Action checks the sources, validates the offline build and publishes changes. A failed retrieval leaves the previous release available. The retrieval date is separate from the observation period. Results are calculated locally in the browser from the bundled edition. Changing settings requires no server request.

Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests` and `python3 scripts/build.py`. Serve `dist/` to preview the standalone site. The Pages workflow also exercises the main interaction and responsive layout in Chromium.

<!-- schedule-reliability -->
## Schedule reliability

Public GitHub repositories can have scheduled workflows disabled after 60 days of inactivity. A separate weekly [schedule guard](.github/workflows/schedule-guard.yml) calls GitHub's enable-workflow API for an explicit list of refresh workflows and itself. It can restore workflows disabled for inactivity, preserves manually disabled workflows, and runs independently of collection failures.

This is an interim mitigation, not a scheduling guarantee: GitHub does not document active-workflow renewal as a permanent exemption, and scheduled runs can be delayed or dropped. A scheduler on our own Linux server is the planned independent trigger. The guard does not collect data, create dummy commits, or change source/check timestamps; successful collection and published data freshness still need monitoring.
<!-- /schedule-reliability -->
