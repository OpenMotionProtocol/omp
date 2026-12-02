# Acceptance test report — v0.1.0-alpha.1

**Date:** December 2, 2026  
**Environment:** Founder’s Windows PC, Node.js (latest installed; exact version not recorded), browser (exact version not recorded), local endpoint `ws://localhost:8080/omp`.  
**Evidence:** Founder-reported manual acceptance results in project conversation. No screenshots, raw CSV, exact timings or terminal logs were supplied. This report records those results, not independently witnessed tests.

| ID | Check | Acceptance criterion | Reported result |
| --- | --- | --- | --- |
| A01 | Automated tests | `npm test` succeeds | PASS |
| A02 | Cadence | Slider changes reflected in readings and graph | PASS |
| A03 | Direction | Forward/reverse changes angular velocity sign | PASS |
| A04 | Revolution counter | At 60 RPM approximately 60 revolutions per minute | PASS |
| A05 | Stop detection | Zero cadence stops motion and counter | PASS (confirmed on follow-up) |
| A06 | CSV export | Recording exports and opens in Excel | PASS |
| A07 | Connection loss | Stopping server is detected by Motion Lab | PASS |
| A08 | Reconnection | Restart server and reconnect | PASS |

**Summary:** 8/8 reported passed. A05 was initially unconfirmed and subsequently confirmed by the founder; individual diagnostic sub-results were not supplied.

## Reproduction

Run `npm test`, then `npm start`; open http://localhost:8080 and connect. Test cadence at 20, 80 and 150 RPM; reverse direction; check the counter at 60 RPM; set zero and wait ten seconds; export CSV; stop server with Ctrl+C; restart and reconnect. Record browser and Node versions, observed results and any failures for subsequent runs.

## Scope and release decision

Suitable for an experimental local software pre-release. These checks do not establish full protocol conformance, physical sensor accuracy, security, latency, battery life or mobile compatibility. The tested runtime code is unchanged in this package. The packaging environment separately reran the two unit tests; no independent browser acceptance run is claimed.
