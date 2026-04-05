/**
 * mechanical-architecture.js
 *
 * MECHANICAL ARCHITECTURE / DATA FLOW KERNEL
 *
 * Purpose:
 * - define the canonical system contracts
 * - normalize all agent outputs into one mechanical schema
 * - provide a deterministic event bus
 * - provide response ladder logic
 * - provide data-flow helpers for JARVIS PRIME / NEXUS-4 / Neural Twin
 *
 * This is the system glue layer.
 * It is not a UI file.
 * It is not a detector.
 * It is the structural backbone that keeps the architecture disciplined.
 *
 * Exposes:
 * - window.JARVIS_ARCH
 */

(function () {
  'use strict';

  const SCHEMA_VERSION = '1.0.0';

  const AGENTS = {
    JARVIS_PRIME: 'JARVIS-PRIME',
    ARGUS_1: 'ARGUS-1',
    HELIOS_2: 'HELIOS-2',
    ARES_3: 'ARES-3',
    NEXUS_4: 'NEXUS-4',
    ATHENA_7: 'ATHENA-7',
    HERMES_6: 'HERMES-6',
    ORACLE_5: 'ORACLE-5',
  };

  const RISK_CLASSES = ['NORMAL', 'WARN', 'URGENT', 'CRITICAL'];
  const RESPONSE_STAGES = ['INFO', 'WARN', 'URGENT', 'CRITICAL'];

  const DEFAULT_THRESHOLDS = {
    warn: 0.45,
    urgent: 0.68,
    critical: 0.85,
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function nowMs() {
    return Date.now();
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeNumber(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function inferRiskClass(risk, thresholds = DEFAULT_THRESHOLDS) {
    const x = clamp(normalizeNumber(risk, 0), 0, 1);
    if (x >= thresholds.critical) return 'CRITICAL';
    if (x >= thresholds.urgent) return 'URGENT';
    if (x >= thresholds.warn) return 'WARN';
    return 'NORMAL';
  }

  function inferSeverity(riskClass) {
    switch (riskClass) {
      case 'CRITICAL':
        return 3;
      case 'URGENT':
        return 2;
      case 'WARN':
        return 1;
      default:
        return 0;
    }
  }

  function makeAgentContract(input = {}) {
    const risk = clamp(normalizeNumber(input.risk, 0), 0, 1);
    const riskClass = input.stateClass || input.riskClass || inferRiskClass(risk);
    const severity =
      input.severity !== undefined ? normalizeNumber(input.severity, 0) : inferSeverity(riskClass);

    return {
      schemaVersion: SCHEMA_VERSION,
      timestampMs: normalizeNumber(input.timestampMs, nowMs()),
      agentId: String(input.agentId || 'UNKNOWN-AGENT'),
      module: String(input.module || 'unknown-module'),
      stateClass: String(riskClass),
      severity: severity,
      confidence: clamp(normalizeNumber(input.confidence, 0.5), 0, 1),
      risk: risk,
      evidence: input.evidence && typeof input.evidence === 'object' ? deepClone(input.evidence) : {},
      metrics: input.metrics && typeof input.metrics === 'object' ? deepClone(input.metrics) : {},
      meta: input.meta && typeof input.meta === 'object' ? deepClone(input.meta) : {},
    };
  }

  function makeFusionContract(input = {}) {
    const risk = clamp(normalizeNumber(input.risk, 0), 0, 1);
    const riskClass = String(input.riskClass || inferRiskClass(risk));
    const severity =
      input.severity !== undefined ? normalizeNumber(input.severity, 0) : inferSeverity(riskClass);

    return {
      schemaVersion: SCHEMA_VERSION,
      timestampMs: normalizeNumber(input.timestampMs, nowMs()),
      agentId: AGENTS.NEXUS_4,
      module: 'fusion-engine',
      risk: risk,
      riskClass,
      severity,
      stage: String(input.stage || riskClass),
      confidence: clamp(normalizeNumber(input.confidence, 0.5), 0, 1),
      evidence: input.evidence && typeof input.evidence === 'object' ? deepClone(input.evidence) : {},
      channelStates:
        input.channelStates && typeof input.channelStates === 'object'
          ? deepClone(input.channelStates)
          : {},
      meta: input.meta && typeof input.meta === 'object' ? deepClone(input.meta) : {},
    };
  }

  function makeResponseContract(input = {}) {
    return {
      schemaVersion: SCHEMA_VERSION,
      timestampMs: normalizeNumber(input.timestampMs, nowMs()),
      stage: String(input.stage || 'INFO'),
      title: String(input.title || 'System update'),
      message: String(input.message || ''),
      actions: Array.isArray(input.actions) ? [...input.actions] : [],
      priority: normalizeNumber(input.priority, 0),
      ui: input.ui && typeof input.ui === 'object' ? deepClone(input.ui) : {},
      voice: input.voice && typeof input.voice === 'object' ? deepClone(input.voice) : {},
      meta: input.meta && typeof input.meta === 'object' ? deepClone(input.meta) : {},
    };
  }

  function buildUnifiedSnapshot(input = {}) {
    return {
      schemaVersion: SCHEMA_VERSION,
      timestampMs: normalizeNumber(input.timestampMs, nowMs()),
      driver: input.driver ? makeAgentContract(input.driver) : null,
      vehicle: input.vehicle ? makeAgentContract(input.vehicle) : null,
      environment: input.environment ? makeAgentContract(input.environment) : null,
      biometrics: input.biometrics ? makeAgentContract(input.biometrics) : null,
      fused: input.fused ? makeFusionContract(input.fused) : null,
      response: input.response ? makeResponseContract(input.response) : null,
      explanation: input.explanation && typeof input.explanation === 'object'
        ? deepClone(input.explanation)
        : null,
      forecast: input.forecast && typeof input.forecast === 'object'
        ? deepClone(input.forecast)
        : null,
    };
  }

  function createEventBus() {
    const listeners = new Map();

    function on(eventName, handler) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(handler);
      return () => off(eventName, handler);
    }

    function off(eventName, handler) {
      if (!listeners.has(eventName)) return;
      listeners.get(eventName).delete(handler);
    }

    function emit(eventName, payload) {
      const handlers = listeners.get(eventName);
      if (!handlers) return;
      handlers.forEach((handler) => {
        try {
          handler(payload);
        } catch (err) {
          console.error(`[JARVIS_ARCH] event handler failed for ${eventName}`, err);
        }
      });
    }

    return { on, off, emit };
  }

  function createResponseLadder(config = {}) {
    const thresholds = {
      warn: normalizeNumber(config.warn, DEFAULT_THRESHOLDS.warn),
      urgent: normalizeNumber(config.urgent, DEFAULT_THRESHOLDS.urgent),
      critical: normalizeNumber(config.critical, DEFAULT_THRESHOLDS.critical),
    };

    function decide(snapshot) {
      const fused = snapshot?.fused || {};
      const risk = clamp(normalizeNumber(fused.risk, 0), 0, 1);
      const riskClass = String(fused.riskClass || inferRiskClass(risk, thresholds));

      if (riskClass === 'CRITICAL') {
        return makeResponseContract({
          stage: 'CRITICAL',
          title: 'Critical fused risk',
          message:
            'Immediate intervention is recommended. Driver, vehicle, and environment state have entered a critical combined condition.',
          actions: [
            'intensify_alerting',
            'surface_takeover_guidance',
            'highlight_neural_twin_critical',
          ],
          priority: 3,
          ui: { theme: 'critical', pulse: true },
          voice: { enabled: true, priority: 'critical' },
        });
      }

      if (riskClass === 'URGENT') {
        return makeResponseContract({
          stage: 'URGENT',
          title: 'Urgent fused risk',
          message:
            'System risk is escalating. Strong driver guidance and adaptive response should be applied.',
          actions: [
            'raise_urgent_alert',
            'tighten_monitoring',
            'prepare_intervention',
          ],
          priority: 2,
          ui: { theme: 'urgent', pulse: true },
          voice: { enabled: true, priority: 'urgent' },
        });
      }

      if (riskClass === 'WARN') {
        return makeResponseContract({
          stage: 'WARN',
          title: 'Elevated risk',
          message:
            'Risk is above nominal bounds. Continue monitoring and prepare adaptive escalation.',
          actions: [
            'raise_warn_alert',
            'annotate_neural_twin',
          ],
          priority: 1,
          ui: { theme: 'warn', pulse: false },
          voice: { enabled: true, priority: 'normal' },
        });
      }

      return makeResponseContract({
        stage: 'INFO',
        title: 'System nominal',
        message: 'All channels remain within acceptable bounds.',
        actions: ['continue_monitoring'],
        priority: 0,
        ui: { theme: 'normal', pulse: false },
        voice: { enabled: false, priority: 'normal' },
      });
    }

    return { decide, thresholds };
  }

  function buildNeuralTwinState(snapshot) {
    const driver = snapshot?.driver || {};
    const vehicle = snapshot?.vehicle || {};
    const environment = snapshot?.environment || {};
    const fused = snapshot?.fused || {};
    const forecast = snapshot?.forecast || null;

    return {
      schemaVersion: SCHEMA_VERSION,
      timestampMs: nowMs(),
      regions: {
        driverCognitiveBubble: {
          state: driver.stateClass || 'UNKNOWN',
          risk: clamp(normalizeNumber(driver.risk, 0), 0, 1),
          confidence: clamp(normalizeNumber(driver.confidence, 0), 0, 1),
          metrics: deepClone(driver.metrics || {}),
        },
        vehicleIntegrityShell: {
          state: vehicle.stateClass || 'UNKNOWN',
          risk: clamp(normalizeNumber(vehicle.risk, 0), 0, 1),
          confidence: clamp(normalizeNumber(vehicle.confidence, 0), 0, 1),
          metrics: deepClone(vehicle.metrics || {}),
        },
        environmentalHazardField: {
          state: environment.stateClass || 'UNKNOWN',
          risk: clamp(normalizeNumber(environment.risk, 0), 0, 1),
          confidence: clamp(normalizeNumber(environment.confidence, 0), 0, 1),
          metrics: deepClone(environment.metrics || {}),
        },
        fusionCore: {
          riskClass: fused.riskClass || 'UNKNOWN',
          risk: clamp(normalizeNumber(fused.risk, 0), 0, 1),
          severity: normalizeNumber(fused.severity, 0),
          confidence: clamp(normalizeNumber(fused.confidence, 0), 0, 1),
          stage: fused.stage || 'INFO',
          evidence: deepClone(fused.evidence || {}),
        },
        futureStateBranch: forecast ? deepClone(forecast) : null,
      },
    };
  }

  function mechanicalFlow(input = {}) {
    const snapshot = buildUnifiedSnapshot(input);
    const ladder = createResponseLadder();
    const response = ladder.decide(snapshot);

    snapshot.response = response;

    return {
      snapshot,
      neuralTwinState: buildNeuralTwinState(snapshot),
      response,
    };
  }

  window.JARVIS_ARCH = {
    version: SCHEMA_VERSION,
    AGENTS,
    RISK_CLASSES,
    RESPONSE_STAGES,
    DEFAULT_THRESHOLDS,
    makeAgentContract,
    makeFusionContract,
    makeResponseContract,
    buildUnifiedSnapshot,
    createEventBus,
    createResponseLadder,
    buildNeuralTwinState,
    mechanicalFlow,
  };
})();