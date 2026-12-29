/**
 * @file scripts/export/lib/fluid-ports.mjs
 * Pure-data `fluidContainer`, `fluidSource`, and `hydroRotor` DTO builders
 * and topology validators enforcing `closedShell: true` and `initialMass: 0`
 * (Blueprint §3.5 Seat 402B).
 */

export const VALID_PORT_KINDS = Object.freeze(
  new Set([
    'inlet',
    'outlet',
    'drain_valve',
    'overflow',
    'culvert',
    'rim',
    'sluice_gate',
    'pump_drain',
    'spout',
  ])
);

export const VALID_LIQUID_KINDS = Object.freeze(
  new Set([
    'water',
    'oil',
    'brine',
    'lava',
    'slurry',
    'liquid',
    'viscous',
    'molten',
    'granular',
    'soil',
    'ember',
    'beverage',
    'elixir',
    'ink',
    'dye',
    'wax',
  ])
);

export const VALID_CAVITY_SHAPES = Object.freeze(
  new Set(['cylinder', 'rect', 'frustum'])
);

export const VALID_MATTER_FILL_ROLES = Object.freeze(
  new Set([
    'beverage',
    'food',
    'alchemy',
    'ink_dye',
    'civic_water',
    'forge_molten',
    'granular_bulk',
    'botanical_planter',
    'lighting_fuel',
  ])
);

/**
 * Normalizes a fluid opening/port descriptor into canonical pure data.
 */
export function normalizePort(port) {
  if (typeof port === 'string') {
    const id = port.trim();
    const lc = id.toLowerCase();
    const kind = lc.includes('drain') || lc.includes('plug')
      ? 'drain_valve'
      : lc.includes('overflow')
        ? 'overflow'
        : lc.includes('culvert')
          ? 'culvert'
          : lc.includes('gate')
            ? 'sluice_gate'
            : lc.includes('inlet')
              ? 'inlet'
              : lc.includes('spout') || lc.includes('out')
                ? 'outlet'
                : 'rim';
    return {
      id,
      kind,
      closeable: kind === 'drain_valve' || kind === 'sluice_gate' || kind === 'pump_drain',
      defaultClosed: kind === 'drain_valve' || kind === 'sluice_gate',
      position: null,
      normal: [0, 1, 0],
      areaM2: 0.04,
    };
  }

  const id = String(port?.id || '').trim();
  const kind = VALID_PORT_KINDS.has(port?.kind) ? port.kind : 'rim';
  return {
    id,
    kind,
    closeable: Boolean(port?.closeable ?? (kind === 'drain_valve' || kind === 'sluice_gate')),
    defaultClosed: Boolean(port?.defaultClosed ?? (kind === 'drain_valve' || kind === 'sluice_gate')),
    position: Array.isArray(port?.position) ? port.position.slice(0, 3) : null,
    normal: Array.isArray(port?.normal) ? port.normal.slice(0, 3) : [0, 1, 0],
    areaM2: Number.isFinite(port?.areaM2) && port.areaM2 > 0 ? port.areaM2 : 0.04,
  };
}

/**
 * Constructs a pure-data `fluidContainer` record matching Blueprint §3.5:
 * `{ id, part, interiorSeed, closedShell, volumeCurve, ports, rim, initialMass, allowedKinds }`
 * plus optional WP-MATTER pass-through fields (`defaultRecipe`, `matterFillRole`, `cavityShape`)
 * omitted when absent for 100% backward compatibility.
 */
export function createFluidContainer(spec = {}) {
  const ports = Array.isArray(spec.ports) ? spec.ports.map(normalizePort) : [];
  const allowedKinds = Array.isArray(spec.allowedKinds) && spec.allowedKinds.length > 0
    ? spec.allowedKinds.map((k) => String(k).trim().toLowerCase())
    : ['water'];

  const initialMass = Number.isFinite(spec.initialMass) ? spec.initialMass : 0;

  const record = {
    id: String(spec.id || '').trim(),
    part: String(spec.part || spec.id || '').trim(),
    interiorSeed: Array.isArray(spec.interiorSeed) ? spec.interiorSeed.slice(0, 3) : null,
    closedShell: spec.closedShell === true,
    volumeCurve: Array.isArray(spec.volumeCurve) ? spec.volumeCurve : [],
    ports,
    rim: spec.rim ?? null,
    initialMass,
    allowedKinds,
  };

  if (typeof spec.defaultRecipe === 'string' && spec.defaultRecipe.trim().length > 0) {
    record.defaultRecipe = spec.defaultRecipe.trim();
  }
  if (typeof spec.matterFillRole === 'string' && spec.matterFillRole.trim().length > 0) {
    record.matterFillRole = spec.matterFillRole.trim();
  }
  if (typeof spec.cavityShape === 'string' && spec.cavityShape.trim().length > 0) {
    record.cavityShape = spec.cavityShape.trim().toLowerCase();
  }

  return record;
}

/**
 * Constructs a pure-data `fluidSource` record:
 * `{ id, upstream, rateLaw, gate, energy }`.
 */
export function createFluidSource(spec = {}) {
  return {
    id: String(spec.id || '').trim(),
    upstream: String(spec.upstream || '').trim(),
    rateLaw: String(spec.rateLaw || 'gravity_weir').trim(),
    gate: spec.gate ?? null,
    energy: spec.energy ?? null,
  };
}

/**
 * Constructs a pure-data `hydroRotor` record:
 * `{ id, axis, pivot, bladeShapes, inertia, load }`.
 */
export function createHydroRotor(spec = {}) {
  return {
    id: String(spec.id || '').trim(),
    axis: Array.isArray(spec.axis) ? spec.axis.slice(0, 3) : [0, 0, 1],
    pivot: Array.isArray(spec.pivot) ? spec.pivot.slice(0, 3) : [0, 0, 0],
    bladeShapes: Array.isArray(spec.bladeShapes) ? spec.bladeShapes : [],
    inertia: Number.isFinite(spec.inertia) ? spec.inertia : 0,
    load: spec.load ?? null,
  };
}

/**
 * Validates `fluidContainers`, `fluidSources`, and `hydroRotors` topology and
 * enforces strict `closedShell === true` and `initialMass === 0` activation rules.
 */
export function validateFluidTopology({
  fluidContainers = [],
  fluidSources = [],
  hydroRotors = [],
} = {}) {
  const errors = [];
  const seenContainerIds = new Set();

  for (const raw of fluidContainers) {
    const fc = createFluidContainer(raw);
    if (!fc.id) {
      errors.push({ code: 'EMPTY_CONTAINER_ID', reason: 'fluidContainer id is empty' });
      continue;
    }
    if (seenContainerIds.has(fc.id)) {
      errors.push({
        code: 'DUPLICATE_CONTAINER_ID',
        id: fc.id,
        reason: `duplicate fluidContainer id '${fc.id}'`,
      });
    }
    seenContainerIds.add(fc.id);

    if (fc.initialMass !== 0) {
      errors.push({
        code: 'NON_ZERO_INITIAL_MASS',
        id: fc.id,
        reason: `fluidContainer '${fc.id}' must have initialMass === 0 (got ${fc.initialMass}); static baked water is forbidden`,
      });
    }

    if (fc.closedShell !== true) {
      errors.push({
        code: 'UNCLOSED_SHELL_ACTIVATION_FORBIDDEN',
        id: fc.id,
        reason: `fluidContainer '${fc.id}' cannot be activated because closedShell is false`,
      });
    }

    const seenPortIds = new Set();
    for (const p of fc.ports) {
      if (!p.id) {
        errors.push({
          code: 'EMPTY_PORT_ID',
          id: fc.id,
          reason: `fluidContainer '${fc.id}' contains a port with empty id`,
        });
        continue;
      }
      if (seenPortIds.has(p.id)) {
        errors.push({
          code: 'DUPLICATE_PORT_ID',
          id: fc.id,
          portId: p.id,
          reason: `fluidContainer '${fc.id}' has duplicate port '${p.id}'`,
        });
      }
      seenPortIds.add(p.id);
    }

    for (const kind of fc.allowedKinds) {
      if (!VALID_LIQUID_KINDS.has(kind)) {
        errors.push({
          code: 'UNKNOWN_LIQUID_KIND',
          id: fc.id,
          kind,
          reason: `fluidContainer '${fc.id}' declares unsupported liquid kind '${kind}'`,
        });
      }
    }

    if (fc.cavityShape !== undefined && !VALID_CAVITY_SHAPES.has(fc.cavityShape)) {
      errors.push({
        code: 'INVALID_CAVITY_SHAPE',
        id: fc.id,
        cavityShape: fc.cavityShape,
        reason: `fluidContainer '${fc.id}' declares unsupported cavityShape '${fc.cavityShape}'`,
      });
    }
  }

  const seenSourceIds = new Set();
  for (const raw of fluidSources) {
    const fs = createFluidSource(raw);
    if (!fs.id) {
      errors.push({ code: 'EMPTY_SOURCE_ID', reason: 'fluidSource id is empty' });
      continue;
    }
    if (seenSourceIds.has(fs.id)) {
      errors.push({
        code: 'DUPLICATE_SOURCE_ID',
        id: fs.id,
        reason: `duplicate fluidSource id '${fs.id}'`,
      });
    }
    seenSourceIds.add(fs.id);
    if (!fs.upstream) {
      errors.push({
        code: 'MISSING_SOURCE_UPSTREAM',
        id: fs.id,
        reason: `fluidSource '${fs.id}' must declare upstream boundary`,
      });
    }
  }

  const seenRotorIds = new Set();
  for (const raw of hydroRotors) {
    const hr = createHydroRotor(raw);
    if (!hr.id) {
      errors.push({ code: 'EMPTY_ROTOR_ID', reason: 'hydroRotor id is empty' });
      continue;
    }
    if (seenRotorIds.has(hr.id)) {
      errors.push({
        code: 'DUPLICATE_ROTOR_ID',
        id: hr.id,
        reason: `duplicate hydroRotor id '${hr.id}'`,
      });
    }
    seenRotorIds.add(hr.id);

    const axisLenSq = hr.axis[0] ** 2 + hr.axis[1] ** 2 + hr.axis[2] ** 2;
    if (!Number.isFinite(axisLenSq) || axisLenSq <= 1e-9) {
      errors.push({
        code: 'ZERO_ROTOR_AXIS',
        id: hr.id,
        reason: `hydroRotor '${hr.id}' has zero rotation axis`,
      });
    }
    if (!(hr.inertia > 0)) {
      errors.push({
        code: 'INVALID_ROTOR_INERTIA',
        id: hr.id,
        reason: `hydroRotor '${hr.id}' inertia must be > 0`,
      });
    }
  }

  return { ok: errors.length === 0, errors };
}
