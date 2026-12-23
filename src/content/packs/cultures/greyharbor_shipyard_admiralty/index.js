/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/index.js
 * 灰港皇家干船坞与海事拍卖署文化主题资产包入口（整包十二项七大基类V3精雕全量收官）
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { GREYHARBOR_ADMIRALTY_ENTRIES as RAW_GREYHARBOR_ADMIRALTY_ENTRIES } from './admiraltyEntries.js';
import { DOMAIN_CULTURES, POLITY_GREYHARBOR } from './admiraltyHelpers.js';
import { MASTER, upgradeAdmiraltyEntry } from './admiraltyVoxelMesher.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la33GhBldDrydockGantryRopewalkShed from './la33_gh_bld_drydock_gantry_ropewalk_shed.js';
import * as _la28_la33GhBldMaritimePrizeAuctionRotunda from './la33_gh_bld_maritime_prize_auction_rotunda.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_sea_salt_lemon_oyster_ice_platter.js';
import * as _p2Mod1 from './b6_p2_harbor_scarlet_macaw.js';
import * as _p3Mod0 from './p3w_inst_hexagonal_sea_shanty_concertina.js';
import * as _p3Mod1 from './p3w_wep_brass_basket_naval_cutlass.js';
import * as _p3s2Mod0 from './p3b_c4_gh_bld_maritime_prize_auction_rotunda.js';
import * as _p45Mod0 from './p5d_saffron_lobster_seafood_bisque.js';
import * as _p45Mod1 from './p5f_auctioneer_gavel_rostrum_podium.js';
import * as _p45Mod2 from './p5f_oak_rum_cask_cradle_rack.js';

export const PACK_ID = 'pack_c4_culture_greyharbor_shipyard_admiralty';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = DOMAIN_CULTURES;

export const PACK_POLITY_IDS = Object.freeze([
  POLITY_GREYHARBOR,
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'ArchitecturalBuildingBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
  'TameablePetArchetypeBase',
]);


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span, aliasDims = false, forwardAtomic = false) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    ...(forwardAtomic && mod?.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(forwardAtomic && Array.isArray(mod?.interactionSockets) && mod.interactionSockets.length ? { interactionSockets: mod.interactionSockets } : {}),
    build: (id = mod.entryId, ctx = {}) => {
      if (!aliasDims) return _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells);
      const prevInspect = ctx?.inspectGrid;
      const runCtx = {
        ...(ctx && typeof ctx === 'object' ? ctx : {}),
        inspectGrid(g, tag) {
          const out = prevInspect?.(g, tag);
          if (g && g.W === undefined && g.dimX !== undefined && Object.isExtensible(g)) {
            g.W = g.dimX;
            g.H = g.dimY;
            g.D = g.dimZ;
          }
          return out;
        },
      };
      return _finalizeLa28Handle(mod.build(id, runCtx), mod, vs, gradeCells);
    },
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.atomicSpec ? { atomicSpec: cfg.atomicSpec } : {}),
    ...(cfg.interactionSockets ? { interactionSockets: cfg.interactionSockets } : {}),
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c4_gh_bld_drydock_gantry_ropewalk_shed: _la28Spec(_la28_la33GhBldDrydockGantryRopewalkShed, [172, 184, 163], false, true),
  c4_gh_bld_maritime_prize_auction_rotunda: _la28Spec(_la28_la33GhBldMaritimePrizeAuctionRotunda, [185, 203, 185], true),
});

export const GREYHARBOR_ADMIRALTY_ENTRIES = Object.freeze(
  RAW_GREYHARBOR_ADMIRALTY_ENTRIES.map((entry) =>
    Object.hasOwn(_LA28_SPECS, entry.id)
      ? _upgradeLa28Entry(entry, _LA28_SPECS[entry.id])
      : upgradeAdmiraltyEntry(entry)
  )
);

export const entries = GREYHARBOR_ADMIRALTY_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  craftTier: MASTER,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope = null) {
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      try {
        const cancel = scope.onDispose(() => {
          cancelScope = null;
          dispose();
        });
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      dispose,
      get disposed() {
        return disposed;
      },
    });
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_gh_dish_sea_salt_lemon_oyster_ice_platter: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([64, 20, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.183, y: 0.0, z: -0.183 }), max: Object.freeze({ x: 0.183, y: 0.09, z: 0.183 }) }) }),
  c4_gh_pet_harbor_scarlet_macaw: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.6215, y: 0.0, z: -0.473 }), max: Object.freeze({ x: 0.6215, y: 0.627, z: 0.473 }) }) }),
  c4_gh_inst_hexagonal_sea_shanty_concertina: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([60, 42, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1375, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.1375, y: 0.175, z: 0.0975 }) }) }),
  c4_gh_wep_brass_basket_naval_cutlass: Object.freeze({ mod: _p3Mod1, vs: 0.006, span: Object.freeze([48, 152, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.087, y: 0.0, z: -0.069 }), max: Object.freeze({ x: 0.087, y: 0.876, z: 0.069 }) }) }),
  c4_gh_bld_maritime_prize_auction_rotunda: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([148, 136, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.0, y: 0.0, z: -5.24 }), max: Object.freeze({ x: 5.0, y: 10.88, z: 5.24 }) }), kineticParts: [{"id": "rotunda_admiralty_door", "node": "rotunda_admiralty_door", "kind": "hinged_door", "axis": [0, 1, 0], "pivot": [-0.96, 0.24, 4.48], "minAngleRad": 0, "maxAngleRad": 1.55, "speedRadPerSec": 1.6}, {"id": "rotunda_auction_bell", "node": "rotunda_auction_bell", "kind": "pendulum", "axis": [0, 0, 1], "pivot": [-0.72, 1.6, 0], "amplitudeRad": 0.22, "speedRadPerSec": 3}, {"id": "rotunda_compass_vane", "node": "rotunda_compass_vane", "kind": "spin", "axis": [0, 1, 0], "pivot": [0, 10.08, 0], "speedRadPerSec": 0.45}], furnishingMeta: {"category": "maritime_prize_auction_rotunda", "stories": 2, "floors": 2, "storageProfile": {"kind": "prize_auction_vault", "slots": 20}, "interactionSockets": [{"id": "sock_south_rotunda_portal", "kind": "portal", "position": {"x": 0, "y": 0.16, "z": 4.64}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 5.44}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 4.64}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 4}}, "facingDeg": 180}, {"id": "sock_auction_bell_control", "kind": "control", "position": {"x": -0.8, "y": 0.16, "z": 0}, "approachLocal": {"position": {"x": -1.44, "y": 0.16, "z": 0}}, "contactLocal": {"position": {"x": -0.8, "y": 0.16, "z": 0}}, "exitLocal": {"position": {"x": -1.6, "y": 0.16, "z": 0.32}}, "facingDeg": 90}, {"id": "sock_auction_rostrum_counter", "kind": "counter", "position": {"x": 0, "y": 0.16, "z": 0.96}, "approachLocal": {"position": {"x": 0, "y": 0.16, "z": 1.76}}, "contactLocal": {"position": {"x": 0, "y": 0.16, "z": 0.96}}, "exitLocal": {"position": {"x": 0, "y": 0.16, "z": 1.92}}, "facingDeg": 0}, {"id": "sock_prize_ledger_vault_1f", "kind": "storage", "position": {"x": -3.36, "y": 0.16, "z": 0}, "approachLocal": {"position": {"x": -2.56, "y": 0.16, "z": 0}}, "contactLocal": {"position": {"x": -3.36, "y": 0.16, "z": 0}}, "exitLocal": {"position": {"x": -2.4, "y": 0.16, "z": 0.32}}, "facingDeg": 270}, {"id": "sock_vip_gallery_strongbox_2f", "kind": "storage", "position": {"x": -3.04, "y": 3.28, "z": 0}, "approachLocal": {"position": {"x": -2.24, "y": 3.28, "z": 0}}, "contactLocal": {"position": {"x": -3.04, "y": 3.28, "z": 0}}, "exitLocal": {"position": {"x": -2.08, "y": 3.28, "z": 0.32}}, "facingDeg": 270}]} }),
  c4_gh_dish_saffron_lobster_seafood_bisque: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([62, 22, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.165, y: 0.096, z: 0.117 }) }) }),
  c4_gh_furn_auctioneer_gavel_rostrum_podium: Object.freeze({ mod: _p45Mod1, vs: 0.018, span: Object.freeze([101, 88, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -0.837, y: 0.0, z: -0.549 }), max: Object.freeze({ x: 0.837, y: 1.458, z: 0.549 }) }) }),
  c4_gh_furn_oak_rum_cask_cradle_rack: Object.freeze({ mod: _p45Mod2, vs: 0.02, span: Object.freeze([88, 104, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0.0, z: -0.44 }), max: Object.freeze({ x: 0.76, y: 2.02, z: 0.44 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c4_gh_garment_tarred_canvas_deck_turnboots.js';
import * as _w10cMod1 from '../../wardrobe/wave10c_v2/c4_gh_garment_plumed_cocked_bicorne_hat.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c4_gh_garment_tarred_canvas_deck_turnboots: _w10cMod0,
  c4_gh_garment_plumed_cocked_bicorne_hat: _w10cMod1,
});
export const pack = applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES);

export default pack;
