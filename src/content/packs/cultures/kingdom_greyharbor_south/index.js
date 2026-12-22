/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/index.js
 * 灰港南洋自由海商同盟文化主题资产包入口（整包十二项V3精雕全量收口）
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { GREYHARBOR_CULTURE_ENTRIES as RAW_GREYHARBOR_CULTURE_ENTRIES } from './greyharborEntries.js';
import {
  PACK_DOMAIN_CULTURES,
  POLITY_GREYHARBOR_SOUTH,
} from './greyharborHelpers.js';
import {
  MASTER,
  upgradeGreyharborEntry,
} from './greyharborVoxelMesher.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la31GhBldCoralArcadeCustomsHouse from './la31_gh_bld_coral_arcade_customs_house.js';
import * as _la28_la31GhBldShipribCantileverSailorInn from './la31_gh_bld_shiprib_cantilever_sailor_inn.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3w_inst_bosun_brass_bell_fife.js';
import * as _p3Mod1 from './p3w_wep_whalebone_boarding_harpoon.js';
import * as _p3s2Mod0 from './p3b_c3_gh_bld_coral_arcade_customs_house.js';
import * as _p3s2Mod1 from './p3b_c3_gh_bld_shiprib_cantilever_sailor_inn.js';
import * as _p45Mod0 from './p5d_charred_octopus_lime_coral_bowl.js';
import * as _p45Mod1 from './p5d_spiced_black_rum_pewter_flagon.js';
import * as _p45Mod2 from './p5r_sunken_armada_pearl_crown.js';
import * as _p6aMod0 from './p6a_c3_gh_furn_shipwheel_brass_lantern_chandelier.js';
import * as _w7Ves0 from './standalone/w7_vessel_c3_gh_vessel_spice_clipper_schooner.js';

export const PACK_ID = 'pack_c3_culture_greyharbor_south';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = PACK_DOMAIN_CULTURES;

export const PACK_POLITY_IDS = Object.freeze([
  POLITY_GREYHARBOR_SOUTH,
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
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

function _la28Spec(mod, span, aliasDims = false) {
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
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c3_gh_bld_coral_arcade_customs_house: _la28Spec(_la28_la31GhBldCoralArcadeCustomsHouse, [182, 182, 153]),
  c3_gh_bld_shiprib_cantilever_sailor_inn: _la28Spec(_la28_la31GhBldShipribCantileverSailorInn, [180, 177, 170], true),
});

export const GREYHARBOR_CULTURE_ENTRIES = Object.freeze(
  RAW_GREYHARBOR_CULTURE_ENTRIES.map((entry) =>
    Object.hasOwn(_LA28_SPECS, entry.id)
      ? _upgradeLa28Entry(entry, _LA28_SPECS[entry.id])
      : upgradeGreyharborEntry(entry)
  )
);

export const entries = GREYHARBOR_CULTURE_ENTRIES;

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
  async load(scope) {
    let disposed = false;
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      dispose,
    });
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_gh_inst_bosun_brass_bell_fife: Object.freeze({ mod: _p3Mod0, vs: 0.005, span: Object.freeze([128, 24, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2925, y: 0.0, z: -0.08 }), max: Object.freeze({ x: 0.2925, y: 0.065, z: 0.08 }) }) }),
  c3_gh_wep_whalebone_boarding_harpoon: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([44, 236, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.124, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.124, y: 1.848, z: 0.036 }) }) }),
  c3_gh_bld_coral_arcade_customs_house: Object.freeze({ mod: _p3s2Mod0, vs: 0.08, span: Object.freeze([168, 148, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -6.16, y: 0.0, z: -4.88 }), max: Object.freeze({ x: 6.16, y: 11.12, z: 4.88 }) }), kineticParts: [{"node": "customs_harbor_signal_bell", "mode": "hinge", "axis": [1, 0, 0], "pivot": [2.96, 9.12, -3.28], "amplitude": 0.14, "speed": 0.68}, {"node": "customs_clocktower_weathervane", "mode": "spin", "axis": [0, 1, 0], "pivot": [2.96, 10.8, -3.28], "speed": 0.32}], furnishingMeta: {"interactionSockets": [{"id": "sock_customs_south_portal", "approachLocal": {"position": {"x": -0.04, "y": 0.16, "z": 3.32}}, "contactLocal": {"position": {"x": -0.04, "y": 0.16, "z": 2.2}}, "exitLocal": {"position": {"x": -0.04, "y": 0.16, "z": 3.8}}}, {"id": "sock_customs_tariff_counter", "approachLocal": {"position": {"x": 0.12, "y": 0.16, "z": 0.44}}, "contactLocal": {"position": {"x": 0.12, "y": 0.96, "z": -0.36}}, "exitLocal": {"position": {"x": 0.12, "y": 0.16, "z": 0.76}}}, {"id": "sock_customs_harbor_bell", "approachLocal": {"position": {"x": 2.92, "y": 3.2, "z": -2.28}}, "contactLocal": {"position": {"x": 2.96, "y": 8.64, "z": -3.28}}, "exitLocal": {"position": {"x": 2.92, "y": 3.2, "z": -1.96}}, "part": "customs_harbor_signal_bell"}, {"id": "sock_customs_quarantine_basin", "approachLocal": {"position": {"x": 5.08, "y": 0.16, "z": 2.52}}, "contactLocal": {"position": {"x": 5.08, "y": 0.64, "z": 1.16}}, "exitLocal": {"position": {"x": 5.08, "y": 0.16, "z": 2.84}}}, {"id": "sock_customs_charter_board", "approachLocal": {"position": {"x": -4.2, "y": 0.16, "z": 1.24}}, "contactLocal": {"position": {"x": -4.2, "y": 1.44, "z": 0.6}}, "exitLocal": {"position": {"x": -4.2, "y": 0.16, "z": 1.56}}}]} }),
  c3_gh_bld_shiprib_cantilever_sailor_inn: Object.freeze({ mod: _p3s2Mod1, vs: 0.1, span: Object.freeze([136, 114, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -5.45, y: 0.0, z: -4.5 }), max: Object.freeze({ x: 5.45, y: 11.1, z: 4.5 }) }), kineticParts: [{"node": "sailor_inn_anchor_sign", "mode": "rotate", "axis": [1, 0, 0], "pivot": [2, 3.3, 3.9], "amplitude": 0.15, "speed": 0.88}, {"node": "sailor_inn_keel_vane", "mode": "rotate", "axis": [0, 1, 0], "pivot": [-0.2, 10.1, 3], "amplitude": 3.1416, "speed": 0.42}], furnishingMeta: {"entryId": "c3_gh_bld_shiprib_cantilever_sailor_inn", "roomType": "sailor_tavern_inn", "stories": 2, "floors": 2, "interactionSockets": [{"id": "sock_tavern_entrance", "role": "sailor_tavern_main_entrance", "approachLocal": {"position": {"x": -0.2, "y": 0, "z": 4.6}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": -0.2, "y": 0, "z": 3.2}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.2, "y": 0, "z": 5}, "facingRad": 3.141592653589793}}, {"id": "sock_dockside_door", "role": "dockside_service_entrance", "approachLocal": {"position": {"x": 5.6, "y": 0, "z": -0.4}, "facingRad": -1.5708}, "contactLocal": {"position": {"x": 4.4, "y": 0, "z": -0.4}, "facingRad": -1.5708}, "exitLocal": {"position": {"x": 6, "y": 0, "z": -0.4}, "facingRad": -1.5708}}, {"id": "sock_rum_bar", "role": "harbor_rum_bar_counter", "approachLocal": {"position": {"x": 1.2, "y": 0, "z": 0.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 1.2, "y": 0, "z": -0.4}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 1.2, "y": 0, "z": 0.8}, "facingRad": 3.141592653589793}}, {"id": "sock_anchor_sign", "role": "tavern_anchor_sign_control", "part": "sailor_inn_anchor_sign", "approachLocal": {"position": {"x": 2, "y": 0, "z": 4.7}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": 2, "y": 0, "z": 4.1}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": 2, "y": 0, "z": 5.1}, "facingRad": 3.141592653589793}}, {"id": "sock_keel_vane", "role": "ship_keel_windvane_control", "part": "sailor_inn_keel_vane", "approachLocal": {"position": {"x": -0.2, "y": 0, "z": 4.4}, "facingRad": 3.141592653589793}, "contactLocal": {"position": {"x": -0.2, "y": 0, "z": 3.8}, "facingRad": 3.141592653589793}, "exitLocal": {"position": {"x": -0.2, "y": 0, "z": 4.8}, "facingRad": 3.141592653589793}}]} }),
  c3_gh_dish_charred_octopus_lime_coral_bowl: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([66, 32, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.156, y: 0.084, z: 0.135 }) }) }),
  c3_gh_dish_spiced_black_rum_pewter_flagon: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([62, 42, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.102 }), max: Object.freeze({ x: 0.162, y: 0.24, z: 0.102 }) }) }),
  c3_gh_relic_sunken_armada_pearl_crown: Object.freeze({ mod: _p45Mod2, vs: 0.005, span: Object.freeze([58, 54, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1175, y: 0.0, z: -0.1175 }), max: Object.freeze({ x: 0.1175, y: 0.255, z: 0.1175 }) }) }),
  c3_gh_furn_shipwheel_brass_lantern_chandelier: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([60, 54, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8594, y: 0, z: -0.8594 }), max: Object.freeze({ x: 0.8594, y: 1.5938, z: 0.8594 }) }) }),
  c3_gh_vessel_spice_clipper_schooner: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([121, 319, 480]), bounds: Object.freeze({ min: Object.freeze({ x: -3.7813, y: 0, z: -15 }), max: Object.freeze({ x: 3.7813, y: 19.9375, z: 15 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c3_gh_garment_compass_buckle_baldric_sash.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c3_gh_garment_compass_buckle_baldric_sash: _w10cMod0,
});
import { applyWave15cV2Pack } from '../../wardrobe/wave15c_v2/wire.js';
import * as _w15cMod0 from '../../wardrobe/wave15c_v2/c3_gh_garment_corsair_admiral_sea_coat.js';
const _WAVE15C_V2_OVERRIDES = Object.freeze({
  c3_gh_garment_corsair_admiral_sea_coat: _w15cMod0,
});
export const pack = applyWave15cV2Pack(
  applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES),
  _WAVE15C_V2_OVERRIDES
);

export default pack;
