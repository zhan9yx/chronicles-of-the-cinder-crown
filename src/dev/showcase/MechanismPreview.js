/**
 * @file src/dev/showcase/MechanismPreview.js
 * Isolated mechanism & articulated fixture preview adapter for `asset-viewer.html`.
 * Uses `FixtureBindings.compileFixtureBindings` and `ArticulatedFurnitureController`
 * so only verified split child nodes (never deferred metadata or blocked sweeps)
 * expose interactive controls, and keeps `assetViewerApp.js` free of direct
 * `src/world/**` imports.
 */

import { compileFixtureBindings } from '../../world/architecture/FixtureBindings.js';
import { ArticulatedFurnitureController } from '../../world/interior/ArticulatedFurnitureController.js';

const WIND_PRESETS = Object.freeze([
  Object.freeze({ label: '无风', speed: 0 }),
  Object.freeze({ label: '微风', speed: 4 }),
  Object.freeze({ label: '强风', speed: 10 }),
]);

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function hasFixtureDeclaration(entry, handle) {
  if (!entry || typeof entry !== 'object') return false;
  if (hasOwn(entry, 'roomKit')) return true;
  if (Array.isArray(entry.kineticParts) && entry.kineticParts.length > 0) return true;
  if (Array.isArray(handle?.kineticParts) && handle.kineticParts.length > 0) return true;
  if (Array.isArray(entry.furnishingMeta?.articulations) && entry.furnishingMeta.articulations.length > 0) return true;
  if (entry.atomicSpec != null || handle?.atomicSpec != null) return true;
  if (Array.isArray(entry.articulationMetadata) && entry.articulationMetadata.length > 0) return true;
  if (
    Array.isArray(entry.furnishingMeta?.articulationMetadata) &&
    entry.furnishingMeta.articulationMetadata.length > 0
  ) {
    return true;
  }
  if (entry.kineticMetadata != null || entry.atomicMetadata != null) return true;
  return false;
}

/**
 * Lazy bridge for `roomKit` building inspection samples so `assetViewerApp.js`
 * never imports `src/world/**` directly.
 */
export async function buildRoomKitPreview(entry, ctx = {}) {
  const { buildInspectionVisual } = await import('../../world/architecture/BuildingVisual.js');
  return {
    handle: buildInspectionVisual(entry, ctx),
    note: '固定布局样本，通达与替换按建筑审查结果验收。',
  };
}

// The gallery controls its own clone, never a world port or saved clock.
// Leave the lighting preset unchanged while inspecting the dial across noon.
export function attachMechanismPreview(converted, options = {}) {
  if (!converted || converted.stage || converted.isDataOnly) return;

  const { binding, updateSurfaces } = converted;
  const entry = options?.entry && typeof options.entry === 'object' ? options.entry : null;
  const handle = options?.handle && typeof options.handle === 'object' ? options.handle : null;
  const root = options?.root ?? converted.group ?? null;
  const layout = options?.layout;
  const blocked = options?.blocked;
  const boundsFor = options?.boundsFor;

  let compiled = null;
  let fixtureGaps = [];
  if (entry && hasFixtureDeclaration(entry, handle)) {
    const compileInput = { entry };
    if (root) compileInput.root = root;
    if (handle) compileInput.handle = handle;
    if (layout !== undefined) compileInput.layout = layout;
    if (blocked !== undefined) compileInput.blocked = blocked;
    if (boundsFor !== undefined) compileInput.boundsFor = boundsFor;
    const res = compileFixtureBindings(compileInput);
    if (res && res.ok !== false) {
      compiled = res.bindings;
      fixtureGaps = [...res.gaps];
      converted.fixtureBindings = compiled;
      converted.fixtureGaps = res.gaps;
    } else if (res?.ok === false) {
      fixtureGaps = [
        Object.freeze({
          scope: 'fixture',
          target: typeof entry.id === 'string' ? entry.id : null,
          reason: res.reason || 'compile_failed',
          detail: 'fixture binding compilation rejected',
        }),
      ];
      converted.fixtureGaps = Object.freeze(fixtureGaps);
    }
  }

  const verifiedActuators = compiled
    ? new Set(compiled.actuators.map((a) => a.node))
    : null;
  const verifiedKinetics = compiled
    ? new Set(compiled.kinetics.map((k) => k.node))
    : null;
  const doorNodes = compiled
    ? new Set(compiled.ports.filter((p) => p.kind === 'door' && p.node).map((p) => p.node))
    : new Set();

  const rawParts = binding?.nodes?.size ? [...binding.nodes] : [];
  const clockParts = rawParts.filter(
    ([node, p]) => p.mode === 'clock' && (!verifiedKinetics || verifiedKinetics.has(node))
  );
  const windParts = rawParts.filter(
    ([node, p]) => p.windDriven === true && (!verifiedKinetics || verifiedKinetics.has(node))
  );
  const switches = rawParts.filter(
    ([node, p]) => p.mode === 'actuator' && (!verifiedActuators || verifiedActuators.has(node))
  );
  const hasClock = clockParts.length > 0;
  const hasWind = windParts.length > 0;

  // Bind verified `furnishingMeta.articulations` (e.g., hinged windows/doors) via
  // the real ArticulatedFurnitureController when not already driven by KineticAndWaterDriver.
  let artController = null;
  let artBindingId = null;
  let artNodes = [];
  if (compiled && compiled.articulations.length > 0 && root && entry) {
    const candidateNodes = compiled.articulations
      .map((a) => a.node)
      .filter((node) => !binding?.nodes?.has(node));
    if (candidateNodes.length > 0) {
      try {
        const ctrl = new ArticulatedFurnitureController();
        const id = `preview_${String(entry.id || 'fixture').trim()}`;
        const bindOpts = { entry };
        if (handle) bindOpts.handle = handle;
        if (layout !== undefined) bindOpts.layout = layout;
        if (blocked !== undefined) bindOpts.blocked = blocked;
        if (boundsFor !== undefined) bindOpts.boundsFor = boundsFor;
        const bound = ctrl.bind(id, root, entry.furnishingMeta || {}, null, bindOpts);
        if (bound?.ok) {
          artController = ctrl;
          artBindingId = id;
          artNodes = candidateNodes.filter((n) => ctrl.bindings.get(id)?.parts?.has(n));
        } else if (Array.isArray(bound?.gaps)) {
          fixtureGaps = [...bound.gaps];
          converted.fixtureGaps = bound.gaps;
        }
      } catch (err) {
        fixtureGaps = [
          ...fixtureGaps,
          Object.freeze({
            scope: 'articulation',
            target: typeof entry.id === 'string' ? entry.id : null,
            reason: 'invalid_articulation_bind',
            detail: err instanceof Error ? err.message : String(err),
          }),
        ];
        converted.fixtureGaps = Object.freeze(fixtureGaps);
      }
    }
  }

  const totalInteractive = (hasClock ? 1 : 0) + (hasWind ? 1 : 0) + switches.length + artNodes.length;
  if (totalInteractive === 0) {
    if (fixtureGaps.length > 0) {
      const hasDeferred = fixtureGaps.some((g) => g.reason === 'unsplit_articulation_metadata' || g.reason.startsWith('deferred_'));
      const hasSweepBlock = fixtureGaps.some((g) => g.scope === 'sweep' || g.reason.startsWith('sweep_'));
      const reasonText = hasSweepBlock
        ? '活动件扫掠受阻，暂不展示虚假开合控制'
        : hasDeferred
          ? '仅含待拆件标注，暂无可独立活动子件'
          : '未检出已验证的可动子件';
      converted.previewNote = [
        converted.previewNote,
        `${reasonText}（已记录 ${fixtureGaps.length} 项缺口）。`,
      ]
        .filter(Boolean)
        .join(' ');
    }
    return;
  }

  let running = false;
  let paused = false;
  let offset = 0;
  let windSpeedMps = 0;
  const switchMap = new Map(switches);
  const artNodeSet = new Set(artNodes);

  function resolveDefaultWindDir() {
    const first = windParts[0]?.[1];
    const ax = Number(first?.localAxis?.x) || 0;
    const az = Number(first?.localAxis?.z) || 0;
    const len = Math.hypot(ax, az);
    if (len > 1e-6) return { x: ax / len, z: az / len };
    return { x: Math.SQRT1_2, z: Math.SQRT1_2 };
  }

  function setWind(speedOrVec) {
    if (speedOrVec && typeof speedOrVec === 'object') {
      const x = Number.isFinite(speedOrVec.x) ? speedOrVec.x : 0;
      const z = Number.isFinite(speedOrVec.z) ? speedOrVec.z : 0;
      windSpeedMps = Math.hypot(x, z);
      binding?.setWind?.({ x, z });
      return;
    }
    const next = Number.isFinite(speedOrVec) ? Math.max(0, speedOrVec) : 0;
    windSpeedMps = next;
    const dir = resolveDefaultWindDir();
    binding?.setWind?.({ x: dir.x * next, z: dir.z * next });
  }

  function setOpen(node, open, opts) {
    const targetOpen = Boolean(open);
    if (switchMap.has(node)) {
      binding.setOpen(node, targetOpen);
      return Object.freeze({ ok: true, node, open: targetOpen });
    }
    if (artController && artBindingId && artNodeSet.has(node)) {
      const moved = artController.setOpen(artBindingId, targetOpen, node, opts);
      if (!moved) {
        return Object.freeze({ ok: false, reason: 'blocked_or_unavailable', node });
      }
      return Object.freeze({ ok: true, node, open: targetOpen });
    }
    const gap = fixtureGaps.find((g) => g.target === node);
    return Object.freeze({
      ok: false,
      reason: gap?.reason || 'unverified_node',
      node,
    });
  }

  function hasMovingActuator() {
    for (const [, p] of switches) {
      if (Math.abs((p.progress ?? 0) - (p.target ?? 0)) > 1e-4) return true;
    }
    if (artController && artController.moving.size > 0) return true;
    return false;
  }

  const choices = [];
  if (hasWind) {
    for (const preset of WIND_PRESETS) {
      choices.push([preset.label, () => setWind(preset.speed)]);
    }
  }

  const commands = [];
  if (hasClock) {
    commands.push(
      ['快进时钟', () => { running = true; }],
      ['还原时刻', () => { running = false; offset = 0; }]
    );
  }
  const totalToggleCount = switches.length + artNodes.length;
  for (const [node, p] of switches) {
    const verb = doorNodes.has(node) ? '开合' : p.motion?.cycleSeconds ? '试摆' : '试动';
    const label = verb + (totalToggleCount > 1 ? ` ${node}` : '');
    commands.push([label, () => setOpen(node, !p.target)]);
  }
  for (const node of artNodes) {
    const verb = doorNodes.has(node) ? '开合' : '试动';
    const label = verb + (totalToggleCount > 1 ? ` ${node}` : '');
    commands.push([
      label,
      () => {
        const part = artController?.bindings.get(artBindingId)?.parts.get(node);
        return setOpen(node, !part?.open);
      },
    ]);
  }

  if (typeof updateSurfaces === 'function') {
    converted.updateSurfaces = (seconds, hour) => updateSurfaces(seconds, hour, hour + offset);
  }

  function buildInspection() {
    return Object.freeze({
      kind: 'mechanism',
      hasClock,
      hasWind,
      clockOffsetHours: offset,
      windSpeedMps,
      actuators: Object.freeze(
        switches.map(([node, p]) =>
          Object.freeze({ node, open: Boolean(p.target), progress: p.progress ?? 0 })
        )
      ),
      articulations: Object.freeze(
        artNodes.map((node) => {
          const part = artController?.bindings.get(artBindingId)?.parts.get(node);
          return Object.freeze({ node, open: Boolean(part?.open), value: part?.value ?? 0 });
        })
      ),
      kinetics: Object.freeze(compiled ? compiled.kinetics.map((k) => k.node) : rawParts.map(([n]) => n)),
      ports: Object.freeze(compiled ? compiled.ports.map((p) => ({ id: p.id, kind: p.kind, node: p.node })) : []),
      gaps: Object.freeze(fixtureGaps.slice()),
      paused,
    });
  }

  converted.stage = {
    choices,
    commands,
    setOpen,
    setWind,
    get inspection() {
      return buildInspection();
    },
    get active() {
      if (paused) return false;
      return Boolean(running || (hasWind && windSpeedMps > 0) || hasMovingActuator());
    },
    get status() {
      if (running) return '展台走时，每秒推进一分钟';
      if (hasWind && windSpeedMps > 0) return `风力驱动预览，当前风速 ${windSpeedMps} m/s`;
      if (fixtureGaps.length > 0) return `仅预览已验证机构，另记 ${fixtureGaps.length} 项缺口`;
      return '仅预览机构，世界交互另验';
    },
    setSuspended(value) {
      paused = Boolean(value);
    },
    advance(dt) {
      if (paused || !(dt > 0) || !Number.isFinite(dt)) return;
      if (running) offset = (offset + dt / 60) % 24;
      if (artController && artController.moving.size > 0) {
        artController.update(dt);
      }
    },
    reset() {
      running = false;
      paused = false;
      offset = 0;
      if (hasWind) setWind(0);
      for (const [node, p] of switches) {
        binding.setOpen(node, false);
        p.progress = 0;
        p.apply(p.phase);
      }
      if (artController && artBindingId) {
        const rec = artController.bindings.get(artBindingId);
        if (rec) {
          for (const part of rec.parts.values()) {
            part.open = false;
            part.value = 0;
            artController.moving.delete(part);
            part.apply(0);
          }
        }
      }
    },
  };

  if (artController && typeof converted.dispose === 'function') {
    const origDispose = converted.dispose;
    converted.dispose = () => {
      if (artBindingId) {
        artController.unbind(artBindingId);
        artBindingId = null;
      }
      origDispose();
    };
  }
}
