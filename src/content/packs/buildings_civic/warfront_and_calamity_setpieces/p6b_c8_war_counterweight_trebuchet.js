/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_counterweight_trebuchet.js
 * Phase 6B standalone hard-voxel prop module for `pack_c8_warfront_and_calamity_setpieces`:
 * `c8_war_counterweight_trebuchet` (配重投石车 / Counterweight Timber Trebuchet).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `timber`       : oak longitudinal ground skids, weathered elm A-frame trestles, launch trough & throwing beam
 * - `iron`         : forged-iron skid shoes, A-frame gusset plates, main trunnion axle & hopper straps
 * - `brass`        : chased brass trunnion bushings, hanger pin caps & winch ratchet wheel
 * - `stone`        : dressed granite siege projectiles & counterweight ballast boulders
 * - `fabric`       : burlap outrigger ballast sandbags, taut hemp haul-down ropes & leather sling pouch
 * - `crystal`      : warm oil lantern hanging on rear winch frame (`emissive_rune`)
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_counterweight_trebuchet';

const VS = 0.032; // 0.032m per voxel (~2.69m x 3.65m x 3.90m)
const GRID_W = 84;
const GRID_H = 114;
const GRID_D = 122;
const CX = 42;
const CZ = 61;

const r4 = (n) => Number(n.toFixed(4));
const toLocal = (vx, vy, vz) => Object.freeze({
  x: r4((vx - CX) * VS),
  y: r4(vy * VS),
  z: r4((vz - CZ) * VS),
});
const toVec3 = (vx, vy, vz) => Object.freeze([
  r4((vx - CX) * VS),
  r4(vy * VS),
  r4((vz - CZ) * VS),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '配重投石车',
  nameEn: 'Counterweight Timber Trebuchet',
  category: 'prop',
  subCategory: 'warfront_siege_engine',
  polityId: 'faction_warfront_siege_corps',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'timber',
    'iron',
    'brass',
    'stone',
    'fabric',
    'crystal',
  ]),
  warfrontMeta: Object.freeze({
    eventTrack: 'realm_war',
    escalationPhase: 3,
    civilianAidActionTag: 'grease_winch_timber_axle',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_trebuchet_winch',
    role: 'control',
    label: '检修后部绞盘木轴与释放销钉',
    approachLocal: Object.freeze({ position: toLocal(42, 0, 118) }),
    contactLocal: Object.freeze({ position: toLocal(42, 20, 108) }),
    exitLocal: Object.freeze({ position: toLocal(42, 0, 121) }),
  }),
  Object.freeze({
    id: 'sock_trebuchet_ammo_rack',
    role: 'storage',
    label: '搬取侧架石弹与牛油滑槽润滑桶',
    approachLocal: Object.freeze({ position: toLocal(6, 0, 98) }),
    contactLocal: Object.freeze({ position: toLocal(21, 16, 98) }),
    exitLocal: Object.freeze({ position: toLocal(4, 0, 104) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'warfront_siege_engines',
  variantId: 'p6b_counterweight_trebuchet',
  eventTrack: 'realm_war',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'siege_trebuchet_setpiece',
  familyId: 'warfront_siege_engines',
  variantId: 'p6b_counterweight_trebuchet',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_trebuchet_winch_control',
      kind: 'control',
      socket: 'sock_trebuchet_winch',
      at: toVec3(42, 20, 108),
    }),
    Object.freeze({
      id: 'port_trebuchet_ammo_storage',
      kind: 'storage',
      socket: 'sock_trebuchet_ammo_rack',
      slots: 6,
      accepts: Object.freeze(['siege_boulder', 'tallow_grease', 'hemp_rope']),
      at: toVec3(21, 16, 98),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(g, x, y, z) {
  return x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        if (!inBounds(g, x, y, z)) continue;
        const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, mat = 1) {
  const sx = Math.ceil(rx);
  const sy = Math.ceil(ry);
  const sz = Math.ceil(rz);
  for (let dy = -sy; dy <= sy; dy += 1) {
    for (let dz = -sz; dz <= sz; dz += 1) {
      for (let dx = -sx; dx <= sx; dx += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (!inBounds(g, x, y, z)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function __w23cOrigBuild(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    darkOak: paint('timber', 0x4f3622),
    weatheredElm: paint('timber', 0x6b4d32),
    warmFir: paint('timber', 0x87623d),
    pinePlank: paint('timber', 0xa17a4d),
    forgedIron: paint('metal', 0x313740),
    steelPin: paint('metal', 0x7d8a99),
    chasedBrass: paint('metal', 0xc29844),
    graniteAshlar: paint('ashlar', 0x6c7075),
    warmLimestone: paint('ashlar', 0x99907d),
    burlapSack: paint('silk', 0xa8926a),
    leatherSling: paint('silk', 0x5c3621),
    hempRope: paint('silk', 0xb89f6b),
    bannerCrimson: paint('silk', 0x9f2b2b),
    lanternGlow: paint('plaster', 0xffc65c),
  };

  // 1. Heavy oak longitudinal ground skids, transverse sleepers & iron corner shoes (y = 0..8)
  for (const sx of [12, 70]) {
    fillBox(g, sx - 3, 0, 4, sx + 3, 7, 117, pal.darkOak, 1);
    for (const sz of [6, 56, 114]) {
      fillBox(g, sx - 4, 0, sz - 2, sx + 4, 8, sz + 2, pal.forgedIron, 'metallic_forged');
    }
  }
  for (const tz of [8, 36, 58, 86, 112]) {
    fillBox(g, 8, 2, tz - 3, 76, 8, tz + 3, pal.weatheredElm, 1);
  }
  // Outrigger ballast cross-beam & burlap sandbags at main pivot station
  fillBox(g, 3, 0, 52, 81, 6, 62, pal.darkOak, 1);
  for (const bx of [5, 73]) {
    fillBox(g, bx - 2, 6, 50, bx + 4, 13, 64, pal.burlapSack, 1);
    fillBox(g, bx - 1, 13, 52, bx + 3, 15, 62, pal.burlapSack, 1);
  }

  // 2. Greased central oak launch trough & leather sling pouch holding dressed stone projectile
  fillBox(g, CX - 7, 7, 14, CX + 7, 11, 108, pal.pinePlank, 1);
  fillBox(g, CX - 8, 11, 14, CX - 6, 15, 108, pal.warmFir, 1);
  fillBox(g, CX + 6, 11, 14, CX + 8, 15, 108, pal.warmFir, 1);
  fillBox(g, CX - 5, 11, 86, CX + 5, 14, 100, pal.leatherSling, 1);
  fillEllipsoid(g, CX, 16, 93, 5, 5, 5, pal.graniteAshlar, 1);

  // Side timber ammunition rack with 3 dressed stone shots & tallow grease bucket
  fillBox(g, 16, 7, 86, 26, 13, 110, pal.warmFir, 1);
  for (const sz of [91, 99, 107]) {
    fillEllipsoid(g, 21, 16, sz, 4, 4, 4, pal.warmLimestone, 1);
  }
  lathe(g, 63, 96, [[7, 4], [14, 5], [16, 5]], pal.warmFir);
  lathe(g, 63, 96, [[11, 5.4], [12, 5.4]], pal.forgedIron, 'metallic_forged');

  // 3. Twin towering triangular A-frame oak trestles with diagonal braces & iron gussets
  for (const tx of [22, 62]) {
    fillBox(g, tx - 3, 7, 54, tx + 3, 78, 60, pal.darkOak, 1);
    strand(g, [[tx, 7, 16], [tx, 75, 56]], pal.weatheredElm, 3);
    strand(g, [[tx, 7, 102], [tx, 75, 58]], pal.weatheredElm, 3);
    // Mid-height horizontal tie-beam & diagonal knee braces
    fillBox(g, tx - 2, 38, 34, tx + 2, 43, 82, pal.warmFir, 1);
    strand(g, [[tx, 24, 57], [tx, 40, 40]], pal.darkOak, 2);
    strand(g, [[tx, 24, 57], [tx, 40, 74]], pal.darkOak, 2);
    // Forged-iron gusset plates & top brass-bushed trunnion bearing block
    fillBox(g, tx - 4, 72, 52, tx + 4, 80, 62, pal.forgedIron, 'metallic_forged');
    fillBox(g, tx - 5, 74, 55, tx + 5, 78, 59, pal.chasedBrass, 'metallic_forged');
    // Warfront crimson pennant band strapped onto outer A-frame kingpost
    fillBox(g, tx - 4, 54, 54, tx + 4, 62, 60, pal.bannerCrimson, 1);
  }

  // Main forged-iron trunnion cross-axle at y = 76, z = 57
  fillBox(g, 16, 74, 55, 68, 78, 59, pal.forgedIron, 'metallic_forged');

  // 4. Massive riveted-iron & oak stone-filled counterweight hopper suspended on front short arm
  strand(g, [[CX, 76, 57], [CX, 89, 38]], pal.darkOak, 4);
  for (const hx of [CX - 10, CX + 10]) {
    fillBox(g, hx - 1, 40, 38, hx + 1, 89, 42, pal.forgedIron, 'metallic_forged');
  }
  fillBox(g, CX - 13, 86, 38, CX + 13, 90, 42, pal.chasedBrass, 'metallic_forged');
  // Hopper body & riveted iron straps
  fillBox(g, CX - 13, 22, 30, CX + 13, 46, 50, pal.darkOak, 1);
  fillBox(g, CX - 10, 17, 33, CX + 10, 22, 47, pal.darkOak, 1);
  for (const hy of [23, 34, 44]) {
    fillBox(g, CX - 14, hy, 29, CX + 14, hy + 2, 51, pal.forgedIron, 'metallic_forged');
  }
  // Heaped ballast boulders visible inside open top of counterweight box
  for (const [ox, oz] of [[-6, 36], [5, 37], [-4, 44], [6, 44], [0, 40]]) {
    fillEllipsoid(g, CX + ox, 47, oz, 5, 4, 5, pal.graniteAshlar, 1);
  }

  // 5. Long tapered oak throwing arm angled upward-rearward from (CX, 76, 57) to (CX, 108, 114)
  for (let s = 0; s <= 60; s += 1) {
    const t = s / 60;
    const ay = Math.round(76 + t * 32);
    const az = Math.round(57 + t * 57);
    const r = t < 0.35 ? 3 : (t < 0.75 ? 2 : 1);
    const isBand = s % 12 === 0;
    fillBox(
      g,
      CX - r,
      ay - r,
      az - 1,
      CX + r,
      ay + r,
      az + 1,
      isBand ? pal.forgedIron : pal.warmFir,
      isBand ? 'metallic_forged' : 1
    );
  }
  // Forged-steel release finger pin at throwing arm tip
  fillBox(g, CX - 1, 108, 114, CX + 1, 111, 118, pal.steelPin, 'metallic_forged');

  // 6. Rear haul-down windlass winch, spoked crank wheels, taut hemp cables & camp lantern
  for (const wx of [24, 60]) {
    fillBox(g, wx - 2, 7, 102, wx + 2, 26, 108, pal.darkOak, 1);
    fillBox(g, wx - 3, 21, 103, wx + 3, 25, 107, pal.forgedIron, 'metallic_forged');
  }
  // Horizontal timber winch drum & brass ratchet wheel
  fillBox(g, 20, 20, 103, 64, 24, 107, pal.weatheredElm, 1);
  fillBox(g, 34, 19, 102, 50, 25, 108, pal.hempRope, 1);
  fillBox(g, 56, 18, 102, 58, 26, 108, pal.chasedBrass, 'metallic_forged');
  // Spoked crank handles on outer winch sides
  if (!isLod1) {
    for (const cxW of [18, 66]) {
      fillBox(g, cxW - 1, 14, 104, cxW + 1, 30, 106, pal.warmFir, 1);
      fillBox(g, cxW - 1, 21, 97, cxW + 1, 23, 113, pal.warmFir, 1);
    }
  }
  // Taut hemp haul-down cable & sling ropes linking arm tip to rear windlass and stone pouch
  strand(g, [[CX, 108, 114], [CX, 24, 105]], pal.hempRope, 1.3);
  strand(g, [[CX - 1, 107, 113], [CX - 4, 16, 93]], pal.hempRope, 1.0);
  strand(g, [[CX + 1, 107, 113], [CX + 4, 16, 93]], pal.hempRope, 1.0);

  // Warm iron siege-crew work lantern mounted on rear-right winch post
  fillBox(g, 60, 26, 104, 62, 31, 106, pal.forgedIron, 'metallic_forged');
  fillBox(g, 60, 31, 104, 62, 34, 106, pal.lanternGlow, 'emissive_rune');
  fillBox(g, 59, 35, 103, 63, 36, 107, pal.forgedIron, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.80,
      metalness: 0.28,
      groundOffsetY: 0,
      spec,
      propMeta,
      furnishingMeta,
      atomicSpec,
      kineticParts,
    }
  );
}

export const buildVisual = build;
export default build;


function __w23cRemapMatte(res, semanticKey) {
  if (!res || typeof res !== 'object' || !semanticKey) return res;
  const rk = (k) => (k === 'matte_voxel' || k === '' ? semanticKey : k);
  if (Array.isArray(res.materialKeys)) res.materialKeys = res.materialKeys.map(rk);
  if (res.meta && Array.isArray(res.meta.materialKeys)) res.meta.materialKeys = res.meta.materialKeys.map(rk);
  for (const buf of (res.object3D?.buffers || res.buffers || [])) {
    if (buf && (buf.materialKey === 'matte_voxel' || buf.materialKey === '')) buf.materialKey = semanticKey;
    if (buf && (buf.material === 'matte_voxel' || buf.material === '')) buf.material = semanticKey;
  }
  const visit = (n) => {
    if (!n) return;
    if (n.isMesh && n.material) {
      const pm = (m) => {
        if (!m) return;
        if (m.userData && (m.userData.materialKey === 'matte_voxel' || !m.userData.materialKey)) m.userData.materialKey = semanticKey;
        if (m.name === 'matte_voxel' || m.name === '') m.name = semanticKey;
      };
      if (Array.isArray(n.material)) n.material.forEach(pm); else pm(n.material);
    }
    if (Array.isArray(n.children)) n.children.forEach(visit);
  };
  visit(res.object3D || res.mesh || res.group);
  return res;
}

export function build(...args) { return __w23cRemapMatte(__w23cOrigBuild(...args), 'wood_timber'); }
