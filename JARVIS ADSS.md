# JARVIS ADSS

**Adaptive Driver Safety System — Neural Twin Architecture**

---

JARVIS is not a dashboard. It is not a detector pipeline. It is a system that maintains a live internal model of reality — driver, vehicle, road, risk, and time — and acts from that model as a coherent intelligence.

Most safety systems sense and react. JARVIS perceives, fuses, predicts, and explains. The difference is not cosmetic. It is architectural.

---

## The Core Idea

At the center of JARVIS is the **Neural Twin** — a continuously updated cognitive space that reconstructs five domains in real time:

- What the driver is doing and how they are deteriorating
- What the vehicle's physical systems are reporting and where anomalies are forming
- What the road environment looks like and where hazards are emerging
- What the fused risk state is across all domains simultaneously
- What the next 3 to 10 seconds most likely hold

Everything else in the system — perception, fusion, response, prediction, explanation — feeds into or out of that twin. It is the identity of JARVIS.

---

## System Files

| File | What it does |
|------|--------------|
| `README.md` | This file |
| `index.html` | Live Neural Twin dashboard — the operational visual interface |
| `neural_twin.js` | The world-model engine that maintains the live cognitive space |
| `fusion_engine.js` | NEXUS-4 — evidence fusion across all subagents |
| `perception_core.js` | ARGUS-1, HELIOS-2, ARES-3 — the three perception cores |
| `response_ladder.js` | Adaptive escalation engine — alerts, intervention, de-escalation |
| `subagents.js` | All named subagent state machines |
| `rppg_module.js` | HERMES-6 — rPPG biometric estimation from cabin camera |
| `mirofish_oracle.js` | ORACLE-5 — MiroFish predictive simulation, 3–10 second horizon |
| `jarvis_prime.js` | JARVIS PRIME — executive orchestrator, voice, and control layer |

---

## Architecture

Seven layers. Each one has a single responsibility. Nothing bleeds into anything else.

```
Layer 7   ATHENA-7          Explainability — reasoning, audit, confidence map
Layer 6   ORACLE-5          Predictive simulation — MiroFish future-state engine
Layer 5   JARVIS PRIME      Executive control — orchestration, voice, state machine
Layer 4   Response Ladder   Escalation engine — alert generation and intervention
Layer 3   Neural Twin       Live world-model — the cognitive operating space
Layer 2   NEXUS-4           Fusion engine — unified risk synthesis
Layer 1   Perception        ARGUS-1 · HELIOS-2 · ARES-3 · HERMES-6
```

---

## Subagents

| Name | Domain | Core Technology |
|------|--------|-----------------|
| ARGUS-1 | Driver cognitive state | MediaPipe Iris, Face Mesh, EAR, PERCLOS, LightGBM, TCN |
| HELIOS-2 | Vehicle physical integrity | OBD/CAN telemetry, z-score, CUSUM, rule engine |
| ARES-3 | Environment risk | YOLOP, UFLD-v2, TTC computation, visibility scoring |
| NEXUS-4 | Fusion | Evidence-level fusion, confidence weighting, co-occurrence amplification |
| ORACLE-5 | Prediction | MiroFish async forecasting, scenario branching, risk trajectory |
| HERMES-6 | Biometrics | rPPG heart rate and HRV estimation, stress modifier |
| ATHENA-7 | Explainability | Natural language reasoning, audit trail, confidence topology |
| JARVIS PRIME | Orchestration | State machine, voice synthesis, UI command, escalation control |

---

## Perception Stack

**Driver — ARGUS-1**

MediaPipe Face Mesh provides 468 facial landmarks as the backbone. MediaPipe Iris adds eye landmark tracking and gaze vector estimation with metric depth from a single RGB camera. From these, ARGUS-1 computes EAR, PERCLOS, blink velocity, blink rate, head pose in three axes, mouth aperture for yawn detection, and a gaze direction vector. A LightGBM classifier runs inference in under 5 milliseconds. A TCN layer processes the last 30 frames for temporal pattern detection. Output classes are NOMINAL, FATIGUED, DISTRACTED, MICROSLEEP\_ONSET, and ALERT.

**Vehicle — HELIOS-2**

HELIOS-2 consumes a telemetry stream — OBD-II, CAN-like, or IMU — and monitors steering angle, steering rate, lateral acceleration, braking pressure, throttle position, engine RPM, speed delta, and sensor health flags. Anomaly detection runs on a z-score over a rolling 60-sample window. CUSUM change detection catches sustained drift that z-score misses. A rule engine handles hard-threshold fault conditions. An optional Isolation Forest provides a learned anomaly score as a secondary signal.

**Environment — ARES-3**

YOLOP handles object detection, drivable area segmentation, and lane detection jointly in a single forward pass — the first model to achieve real-time performance on embedded hardware across all three tasks simultaneously. UFLD-v2 provides a dedicated lane detection branch for higher lane departure accuracy. ARES-3 computes TTC per detected obstacle, lane departure severity, drivable corridor confidence, and a visibility degradation score from image-level cues. An RT-DETR branch is available for elevated object classification precision.

---

## The Neural Twin

The Neural Twin is Layer 3. It is the live internal world-model of JARVIS — not a visualization layer built on top of the system, but the operational core that drives fusion, response, prediction, and explanation.

Five zones update continuously:

**Driver Bubble** — attention direction, fatigue level, distraction severity, cognitive load proxy, biometric modifier from HERMES-6, current ARGUS-1 classification.

**Vehicle Shell** — steering stability, braking integrity, telemetry health score, active anomaly score, degraded subsystem flags from HELIOS-2.

**Hazard Field** — drivable corridor geometry, lane confidence, obstacle vectors, TTC cones per obstacle, visibility degradation index from ARES-3.

**Fusion Nucleus** — overall risk class, severity score, confidence score, cross-agent agreement metric, active escalation stage from NEXUS-4.

**Future Branch** — projected state at +3s, +5s, and +10s. Risk trajectory curve. Intervention effect options. MiroFish scenario probabilities when ORACLE-5 is active.

---

## Advanced Modules

**HERMES-6 — rPPG Biometrics**

Estimates heart rate, HR trend, and HRV proxy from the existing cabin RGB camera using remote photoplethysmography over a rolling 10 to 30 second window. No additional hardware. Output feeds ARGUS-1 as a cognitive load and stress modifier, elevating driver state sensitivity during physiological overload conditions.

**ORACLE-5 — MiroFish Prediction**

Triggered only on compound-risk events where multiple subagents are simultaneously elevated. Runs asynchronously — never on the critical fusion path. Produces 5 to 10 second scenario branches with probability weights and feeds the Neural Twin's Future Branch with concrete forecast data.

**Event-Vision Branch**

Simulated event streams via v2e convert standard video frames into neuromorphic-style event data. Used for sudden motion characterization, blink onset detection, and hazard spike experiments. Provides sub-millisecond temporal resolution on critical transitions as a research-grade extension branch.

---

## Response Ladder

```
Stage 0   NOMINAL      Monitoring active. No intervention.
Stage 1   ADVISORY     Ambient cue. Event logged.
Stage 2   WARNING      Auditory tone and HUD highlight.
Stage 3   ALERT        Voice warning, strong visual, haptic if available.
Stage 4   CRITICAL     Urgent multi-channel intervention and automated assist.
Stage 5   EMERGENCY    Maximum escalation and external notification.
```

Escalation is driven by NEXUS-4 risk class, severity, and confidence jointly. De-escalation requires sustained recovery across two consecutive fusion cycles to prevent oscillation.

---

## Performance Targets

| Metric | Target |
|--------|--------|
| Active modalities | 5 nominal, 2 minimum |
| Fusion cycle | 100 ms — 10 Hz |
| End-to-end critical event latency | ≤ 200 ms |
| Driver state classification | ≤ 100 ms |
| Alert generation post-fusion | ≤ 50 ms |
| Driver core monitoring | 30 Hz |
| rPPG estimation window | 10–30 s rolling |
| MiroFish prediction horizon | 3–10 s |

---

## Design Principles

Every architectural decision in JARVIS follows six rules.

**Determinism first.** Every decision path is traceable. Every output is reproducible given the same inputs. There are no black-box escalations.

**No silent fallback.** When a subagent degrades or drops, the system declares it explicitly and adjusts confidence weights accordingly. Nothing fails invisibly.

**Confidence is first-class.** Every output from every subagent carries a confidence score. NEXUS-4 uses these scores structurally, not as metadata.

**Explainability is not optional.** ATHENA-7 produces a human-readable reasoning trace for every risk event above Stage 1. Anyone can always ask why.

**The Twin drives everything.** No module acts outside the world-model. Every subagent writes to the Twin and reads from it. The Twin is the single source of system truth.

**Latency is a hard constraint.** 200 milliseconds is a ceiling, not a target. Architecture decisions are made with latency impact as a primary variable.

---

## Running the System

Open `index.html` in any modern browser. No build step. No dependencies to install.

All subagents initialize in simulation mode using realistic signal generators that reproduce genuine fatigue progression, telemetry anomaly patterns, and environmental hazard sequences. The Neural Twin begins updating immediately. The full response ladder is live.

To connect real sensor streams, replace the simulation emitters in `perception_core.js` with your hardware input adapters. The rest of the system is hardware-agnostic.

---

*JARVIS Neural Twin is the live internal world-model of the system — continuously reconstructing driver, vehicle, environment, risk, and predicted future state into one visible cognitive operating space.*