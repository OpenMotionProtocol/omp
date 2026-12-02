# Open Motion Protocol (OMP)

**Human motion. Open possibilities.**

An open, hardware-independent, browser-first protocol connecting physical motion to interactive digital experiences.

**Release:** `v0.1.0-alpha.1` — Software Proof of Concept (2026-12-02). Experimental; not a stable standard or production server.

OMP separates motion measurement from applications. This release demonstrates the cycling profile using a virtual sensor, JSON over WebSocket, a browser SDK and Motion Lab. No hardware, cloud service or npm dependencies are required.

## Quick start

1. Install [Node.js](https://nodejs.org/) 22 or later.
2. Clone this repository or extract the release ZIP and open a terminal in the folder containing `package.json`.
3. Run `npm test` and then `npm start`.
4. Open http://localhost:8080 and click **Connect**.
5. Adjust cadence and direction, stop pedalling, and export CSV. Press Ctrl+C in the terminal to stop the server.

```sh
 git clone https://github.com/OpenMotionProtocol/omp.git
 cd omp
 npm test
 npm start
```

If port 8080 is occupied, use `set PORT=8081` in Windows Command Prompt, `$env:PORT=8081` in PowerShell, or `export PORT=8081` in a POSIX shell before starting. Open http://localhost:8081 instead.

## Architecture

Virtual sensor → OMP JSON / WebSocket → JavaScript SDK → Motion Lab

The local endpoint is `ws://localhost:8080/omp`, subprotocol `omp.v0.1`. A future physical producer should use the same message semantics.

## Repository guide

| Path | Purpose |
| --- | --- |
| [specification/OMP-v0.1.md](specification/OMP-v0.1.md) | Implemented protocol subset; not the full working draft |
| `specification/schemas/` | Initial envelope and cycling schemas |
| `sdk/javascript/` | Browser SDK |
| `simulator/` | Virtual producer and local HTTP/WebSocket server |
| `examples/motion-lab/` | Browser dashboard |
| `tests/` | Automated unit tests |
| [docs/acceptance-test-report.md](docs/acceptance-test-report.md) | Founder-reported acceptance results |
| [docs/release-notes.md](docs/release-notes.md) | First release notes |
| [CHANGELOG.md](CHANGELOG.md) | Development history |

## Validation and limitations

All eight acceptance checks were reported passed on the founder's Windows PC on December 2, 2026. Two automated unit tests also pass in the packaging environment. This is not full protocol conformance or independent hardware validation.

Loopback only; no physical sensor, firmware, authentication, TLS, raw IMU, automatic reconnect or production-grade WebSocket implementation. Schemas cover envelope and cycling telemetry only; runtime validation is partial. Do not deploy this server publicly. Simulator controls use separate HTTP requests, not OMP commands. CSV uses browser receipt time, not synchronized sensor time. Mobile browser compatibility, physical accuracy, battery life and latency remain unvalidated.

## Next milestone

M5Stack StickS3 reference firmware: raw IMU readings, cadence and direction, then OMP interoperability with Motion Lab. Hardware is not required for this release.

## Project and licence

- [GitHub](https://github.com/OpenMotionProtocol/omp)
- Project domains: openmotionprotocol.org and openmotionprotocol.com (website publication not required for this release).
- [Apache License 2.0](LICENSE).

Feedback and reproducible bug reports are welcome through GitHub Issues.
