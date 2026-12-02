# Open Motion Protocol 0.1 — experimental implementation subset

This companion to the December 1 working draft describes the implemented subset, not a replacement for the full draft. OMP is hardware- and transport-independent; cycling is the first profile. JSON over WebSocket is the first mapping.

## Wire format
Each UTF-8 text message contains one JSON object with `omp` ("0.1"), `type`, `source`, `session` (null before negotiation), `seq` (nonnegative integer), `t_ms` (sender monotonic milliseconds), and `payload` (object). Sequence numbers start at zero per sender/session. Clocks are not directly comparable. Unknown optional fields may be ignored. See schemas/envelope.json.

## Session
Consumer opens `/omp` with subprotocol `omp.v0.1`, sends hello with `supported_versions:["0.1"]`, and receives capabilities with a new session ID. Subsequent messages carry that ID. Producer sends telemetry, status and motion events. Consumer may send configure with request_id and settings; producer replies ack or error. Ping carries request_id and client_send_ms; pong echoes these and adds producer_receive_ms and producer_send_ms. Heartbeat every 2 seconds; timeout 6 seconds. Telemetry stale after 500 ms; never treat stale cadence as current.

## Cycling
Telemetry payload: profile `cycling`, metrics containing required nonnegative cadence_rpm and boolean active. Optional direction (forward/reverse/stationary/unknown), cumulative revolutions, signed angular_velocity_dps and confidence (0–1). Missing measurements are not zero. Simulator integrates absolute angular travel and floors the result; reversal semantics need refinement before hardware conformance. Events motion_started, motion_stopped and direction_changed are implemented. Default telemetry 10 Hz; supported rates 1, 5, 10, 20 Hz. Status at 1 Hz. Raw IMU, calibration, battery and revolution events are not implemented in this subset.

## Transport and security
Local loopback HTTP and WebSocket only; no cloud, authentication or production pairing. Origin checks are included but not authentication. The minimal server supports unfragmented masked client text frames up to 4096 bytes; it is not a complete RFC 6455 implementation. Replace with a mature WebSocket library before deployment. Internet transport requires WSS and authentication. HTTPS pages may block insecure local WebSockets. Do not expose this server to a network.

## References
RFC 2119, RFC 8174, RFC 8259, RFC 6455; Bluetooth SIG Cycling Speed and Cadence and Fitness Machine Service. Full working draft remains subject to review and interoperability tests.
