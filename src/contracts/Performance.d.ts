/**
 * @file src/contracts/Performance.d.ts
 * Unified frame telemetry, quality budget profiles, and reproducible benchmark
 * metadata contracts.
 *
 * Measurement rules:
 * - rawFrameMs MUST record the real unclamped wall-clock frame interval, separate
 *   from clamped physics/simulation dt.
 * - Unavailable GPU timer or JS heap metrics MUST be explicitly recorded as null,
 *   never fabricated as 0.
 * - FrameProbe CPU overhead target <= 0.3ms/frame.
 */

export type QualityTier = 'low' | 'standard' | 'high';

export type BenchmarkScenarioId =
  | 'title'
  | 'town'
  | 'waterfall'
  | 'combat'
  | 'wardrobe'
  | 'maritime'
  | 'dungeon'
  | 'custom';

export type RuntimeEngineKind =
  | 'webkit_tauri'
  | 'chromium'
  | 'safari'
  | 'node_headless'
  | 'other';

export interface FrameSpanTimings {
  rafMs: number;
  simulationMs: number;
  worldMs: number;
  npcMs: number;
  animationMs: number;
  raycastMs: number;
  physicsMs: number;
  uiMs: number;
  renderMs: number;
  [customSpan: string]: number;
}

/**
 * Single captured frame sample emitted by FrameProbe.
 */
export interface FrameSample {
  frameIndex: number;
  timestampMs: number;
  rawFrameMs: number;
  simStepMs: number;
  spans: FrameSpanTimings;
  calls: number;
  shadowCalls: number | null;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number | null;
  usedJsHeapBytes: number | null;
  gpuTimeMs: number | null;
  longTask: boolean;
}

export interface PercentileStats {
  count: number;
  fps: number | null;
  p50Ms: number | null;
  p95Ms: number | null;
  p99Ms: number | null;
  maxMs: number | null;
  longFrames: number;
}

/**
 * Frozen acceptance budget profile per quality tier (1440x900 CSS, Retina DPR 2 reference).
 */
export interface BudgetProfile {
  tier: QualityTier;
  coldBootTitleMaxMs: number;
  worldReadyMaxMs: number;
  minSteadyFps: number;
  p95FrameMaxMs: number;
  p99FrameMaxMs: number;
  worldCpuMaxMs: number;
  physicsMaxMs: number;
  uiUpdateP95MaxMs: number;
  gpuFrameMaxMs: number;
  maxDrawCalls: number;
  maxVisibleTriangles: number;
  maxShadowCalls: number;
  maxEstimatedGpuMib: number;
  maxSteadyJsHeapMib: number;
  maxLongTaskMs: number;
  titleWorldTicksAllowed: 0;
  bootIconRasterizationsAllowed: 0;
}

/**
 * Reproducible environment and run metadata required on every benchmark report.
 */
export interface BenchmarkMeta {
  contractVersion: 1;
  machineModel: string;
  osVersion: string;
  runtimeEngine: RuntimeEngineKind;
  runtimeVersion: string;
  cssWidth: number;
  cssHeight: number;
  dpr: number;
  qualityTier: QualityTier;
  worldSeed: string;
  spawnCoords: { x: number; y: number; z: number };
  cameraPose: {
    position: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
  };
  replayId: string | null;
  cacheState: 'cold' | 'warm';
  scenarioId: BenchmarkScenarioId;
  warmupFrames: number;
  measuredFrames: number;
  capturedAtUtc: string;
}

export interface FrameProbeSnapshot {
  meta?: BenchmarkMeta;
  percentiles: PercentileStats;
  spanAveragesMs: Record<string, number>;
  spanP95Ms: Record<string, number>;
  calls: number;
  shadowCalls: number | null;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number | null;
  usedJsHeapBytes: number | null;
  gpuTimeMs: number | null;
}

export interface FrameProbeContract {
  readonly capacity: number;
  begin(nowMs: number): void;
  start(): number;
  end(spanName: string, startMs: number): void;
  finish(renderer: { info: unknown }, simStepMs?: number): FrameSample | null;
  snapshot(): FrameProbeSnapshot;
  reset(): void;
}
