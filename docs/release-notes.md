# Software Proof of Concept — v0.1.0-alpha.1

First experimental release of Open Motion Protocol. A virtual cycling sensor communicates with a browser over a real local WebSocket connection, using standardized OMP JSON messages. Motion Lab displays cadence, direction and revolutions and exports CSV recordings.

## Getting started

Extract the release archive, install Node.js 22+, run `npm test` and `npm start`, then open http://localhost:8080 and connect. No npm install or physical hardware required.

## Validation

Eight of eight founder-reported acceptance checks passed on Windows on December 2, 2026. See the acceptance test report for scope and evidence. Two automated unit tests pass separately in the packaging environment.

## Known limitations

Experimental loopback-only server; partial protocol and schema coverage; no physical firmware, raw IMU, production authentication or TLS. Do not expose publicly. No claim of full conformance or mobile compatibility.

## Next milestone

Physical motion proof of concept with M5Stack StickS3, retaining the OMP message interface and browser SDK where possible.

Licence: Apache 2.0. Mark this GitHub release as a pre-release.
