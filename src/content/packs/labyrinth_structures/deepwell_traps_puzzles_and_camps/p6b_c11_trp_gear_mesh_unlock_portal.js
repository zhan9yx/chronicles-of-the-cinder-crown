/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_gear_mesh_unlock_portal.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps
 * Standalone hard-surface micro-voxel prop: `c11_trp_gear_mesh_unlock_portal` (齿轮啮合锁门 / Gear Mesh Interlock Vault Portal).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: dark basalt arched portal frame, inscribed bluestone threshold steps, fluted vault pilasters, granite crank pedestal
 * - brass / forged_metal / iron: three interlocking brass and forged-iron planetary gears, four horizontal steel slide-bolts, side hand-crank ratchet shaft
 * - timber: turned hardwood crank handle grip
 * - emissive_rune: central runic lock-core crystal, gear hub alignment cores, arched keystone rune, threshold step inlays
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_gear_mesh_unlock_portal';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '齿轮啮合锁门',
  nameEn: 'Gear Mesh Interlock Vault Portal',
  lore: '双扇包铁石门表面外露三组缺齿黄铜传动轮，将备用副轮嵌入空轴摇动手柄，可同步抽回四道横栓。',
  category: 'prop',
  subCategory: 'deepwell_puzzle',
  polityId: 'neutral_clockwork_relic_expedition',
  tags: Object.freeze(['deepwell_puzzle', 'gear_interlock', 'vault_door', 'clockwork_crank']),
});

const VS = 0.032;
const GRID_W = 88;
const GRID_H = 96;
const GRID_D = 76;
const CX = 44;

export const spec = Object.freeze({
  id: entryId,
  name: '齿轮啮合锁门',
  nameEn: 'Gear Mesh Interlock Vault Portal',
  category: 'prop',
  subCategory: 'deepwell_puzzle',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'timber', 'emissive_rune']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'deepwell_puzzle',
  functionalSlotType: 'deepwell_gear_vault_portal',
  isPuzzleMechanism: true,
  socketRole: 'crank_gear_interlock',
  actionId: 'unlock_gear_mesh_portal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_side_ratchet_crank',
      role: 'crank_gear_interlock',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0, z: 1.24 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 1.25, z: 1.02 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0, z: 1.38 }) }),
    }),
    Object.freeze({
      id: 'sock_center_rune_lock',
      role: 'inspect_rune_lock_core',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.28 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.44, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.44 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'primary_brass_gear',
    node: 'primary_brass_gear',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.4,
    pivot: Object.freeze([-0.32, 1.44, 0.22]),
  }),
  Object.freeze({
    id: 'lower_copper_gear',
    node: 'lower_copper_gear',
    mode: 'rotate',
    axis: Object.freeze([0, 0, -1]),
    speed: 1.9,
    pivot: Object.freeze([0.16, 1.09, 0.22]),
  }),
  Object.freeze({
    id: 'upper_iron_gear',
    node: 'upper_iron_gear',
    mode: 'rotate',
    axis: Object.freeze([0, 0, -1]),
    speed: 1.9,
    pivot: Object.freeze([0.42, 1.66, 0.22]),
  }),
  Object.freeze({
    id: 'ratchet_hand_crank',
    node: 'ratchet_hand_crank',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 2.6,
    pivot: Object.freeze([0.93, 1.25, 0.96]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_side_ratchet_crank',
      kind: 'control',
      socket: 'sock_side_ratchet_crank',
      node: 'ratchet_hand_crank',
      at: Object.freeze([0.96, 1.25, 1.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_center_rune_lock',
      kind: 'control',
      socket: 'sock_center_rune_lock',
      at: Object.freeze([0, 1.44, 0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function createPalette() {
  return {
    basaltDark: paint('ashlar', 0x242832),
    basaltAshlar: paint('ashlar', 0x333946),
    bluestoneAshlar: paint('ashlar', 0x455061),
    bluestoneTile: paint('ashlar', 0x3a4352),
    graniteAshlar: paint('ashlar', 0x5c6473),
    agedBronze: paint('metal', 0x8a6a32),
    brightBrass: paint('metal', 0xd4aa48),
    forgedCopper: paint('metal', 0xa65836),
    forgedSteel: paint('metal', 0x7a8599),
    wroughtIron: paint('metal', 0x3a404c),
    darkIron: paint('metal', 0x1e222a),
    hardwoodGrip: paint('timber', 0x614028),
    runeCyan: paint('metal', 0x4ee2ff),
    runeCore: paint('metal', 0x9cf4ff),
  };
}

function sculptGearDiscXY(g, cx, cy, z0, z1, outerR, hubR, teethCount, rimFn, spokeFn, matRim, matSpoke) {
  const rInner = Math.max(hubR + 2, outerR - 3);
  for (let dx = -outerR - 2; dx <= outerR + 2; dx += 1) {
    for (let dy = -outerR - 2; dy <= outerR + 2; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= hubR) {
        g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, spokeFn, matSpoke);
      } else if (r >= rInner && r <= outerR) {
        g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, rimFn, matRim);
      } else if (r < rInner) {
        const ang = Math.atan2(dy, dx);
        const spokeMod = Math.abs(Math.sin(ang * 3));
        if (spokeMod < 0.24) {
          g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1 - 1, spokeFn, matSpoke);
        }
      }
    }
  }
  for (let i = 0; i < teethCount; i += 1) {
    const a = (i / teethCount) * Math.PI * 2;
    const tx = cx + Math.round(Math.cos(a) * (outerR + 1.4));
    const ty = cy + Math.round(Math.sin(a) * (outerR + 1.4));
    g.box(tx - 1, ty - 1, z0, tx + 1, ty + 1, z1, rimFn, matRim);
  }
}


function ensureKineticChildren(handle, parts) {
  const root = handle?.object3D;
  if (!root || !Array.isArray(parts) || parts.length === 0) return handle;
  if (!Array.isArray(root.children)) root.children = [];
  const existing = new Set();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.name) existing.add(n.name);
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  };
  walk(root);
  for (const p of parts) {
    if (!p?.node || existing.has(p.node)) continue;
    const piv = Array.isArray(p.pivot) && p.pivot.length === 3 ? p.pivot : [0, 0, 0];
    let child;
    if (typeof root.constructor === 'function' && root.constructor !== Object) {
      child = new root.constructor();
      child.name = p.node;
      child.position.set(piv[0], piv[1], piv[2]);
    } else {
      child = {
        isObject3D: true,
        type: 'Group',
        name: p.node,
        position: { x: piv[0], y: piv[1], z: piv[2] },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
      };
    }
    if (typeof root.add === 'function' && child.isObject3D) root.add(child);
    else root.children.push(child);
    existing.add(p.node);
  }
  return handle;
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Grounded stepped stone threshold & inscribed rune steps (y = 0..7)
  g.box(2, 0, 2, 85, 4, 73, P.basaltDark, 'ashlar');
  g.box(5, 4, 5, 82, 7, 70, P.bluestoneTile, 'ashlar');
  // Inscribed front & rear step risers with subtle cyan rune glyphs
  for (const rz of [3, 72]) {
    for (let rx = 18; rx <= 68; rx += 8) {
      g.box(rx, 2, rz, rx + 3, 3, rz, P.runeCyan, 'emissive_rune');
    }
  }
  // Brass drive-shaft floor conduit connecting east crank pedestal to vault jamb
  g.box(64, 6, 36, 76, 8, 62, P.agedBronze, 'brass');
  g.box(66, 8, 38, 74, 8, 60, P.darkIron, 'iron');

  // 2. Heavy dark-rock arched portal frame & fluted pilasters (y = 8..92)
  for (const side of [-1, 1]) {
    const x0 = side === -1 ? 4 : 68;
    const x1 = side === -1 ? 20 : 83;
    g.box(x0, 8, 8, x1, 76, 67, P.basaltAshlar, 'ashlar');
    // Stepped basalt plinth collars at pilaster bases
    g.box(x0 - 1, 8, 6, x1 + 1, 14, 69, P.bluestoneAshlar, 'ashlar');
    // Aged-brass vertical pilaster trim columns & riveted bands
    for (const pz of [10, 60]) {
      g.box(x0 + 3, 14, pz, x1 - 3, 75, pz + 5, P.agedBronze, 'brass');
    }
    for (const bandY of [28, 52, 72]) {
      g.box(x0 - 1, bandY, 7, x1 + 1, bandY + 2, 68, P.wroughtIron, 'iron');
    }
    // Recessed horizontal bolt-receiver sockets in inner jambs
    const jx = side === -1 ? 18 : 67;
    for (const by of [20, 36, 51, 63]) {
      g.box(jx, by - 2, 34, jx + 2, by + 2, 41, P.darkIron, 'iron');
    }
  }

  // Barrel-vaulted runic stone architrave & glowing keystone crown (y = 66..93)
  for (let dx = -25; dx <= 25; dx += 1) {
    const archLow = 65 + Math.round((1 - (dx * dx) / 650) * 8);
    g.box(CX + dx, archLow, 10, CX + dx, 85, 65, P.bluestoneAshlar, 'ashlar');
  }
  g.box(6, 79, 12, 81, 88, 63, P.graniteAshlar, 'ashlar');
  // Brass arch trim lip along front & back vault rim
  g.box(16, 76, 9, 71, 79, 11, P.agedBronze, 'brass');
  g.box(16, 76, 64, 71, 79, 66, P.agedBronze, 'brass');
  // Central runic keystone crest at apex
  g.box(CX - 9, 75, 8, CX + 9, 93, 67, P.agedBronze, 'brass');
  g.box(CX - 5, 79, 7, CX + 5, 89, 68, P.runeCyan, 'emissive_rune');
  g.box(CX - 2, 82, 7, CX + 2, 86, 68, P.runeCore, 'emissive_rune');

  // 3. Twin heavy iron-bound vault doors & four steel slide-bolts (y = 8..73, z = 34..41)
  g.box(21, 8, 34, CX - 1, 73, 41, P.basaltDark, 'ashlar');
  g.box(CX + 1, 8, 34, 66, 73, 41, P.basaltDark, 'ashlar');
  g.box(CX - 1, 8, 35, CX + 1, 73, 40, P.darkIron, 'iron');
  // Riveted steel perimeter border & four horizontal locking slide-bolts
  for (const by of [20, 36, 51, 63]) {
    g.box(19, by - 1, 33, 68, by + 1, 42, P.forgedSteel, 'forged_metal');
    g.box(21, by - 2, 42, 25, by + 2, 43, P.darkIron, 'iron');
    g.box(62, by - 2, 42, 66, by + 2, 43, P.darkIron, 'iron');
  }

  // 4. Three interlocking brass / forged-iron planetary gear wheels + central runic lock core (z = 42..46)
  sculptGearDiscXY(g, CX - 10, 45, 42, 45, 11, 4, 12, P.agedBronze, P.brightBrass, 'brass', 'brass');
  sculptGearDiscXY(g, CX + 6, 34, 42, 45, 8, 3, 10, P.brightBrass, P.forgedCopper, 'brass', 'forged_metal');
  sculptGearDiscXY(g, CX + 13, 52, 42, 45, 8, 3, 10, P.forgedSteel, P.wroughtIron, 'forged_metal', 'iron');

  // Central octagonal brass bezel & glowing runic lock-core crystal between interlocking gears
  g.box(CX - 4, 41, 42, CX + 4, 49, 46, P.agedBronze, 'brass');
  g.box(CX - 2, 43, 44, CX + 2, 47, 48, P.runeCyan, 'emissive_rune');
  g.box(CX - 1, 44, 46, CX + 1, 46, 49, P.runeCore, 'emissive_rune');

  // Brass linkage cranks tying gear train to the four steel slide-bolts
  strand(g, [[CX - 10, 45, 45], [29, 20, 43]], P.brightBrass, 1.2, 'brass');
  strand(g, [[CX - 10, 45, 45], [29, 63, 43]], P.brightBrass, 1.2, 'brass');
  strand(g, [[CX + 13, 52, 45], [59, 51, 43]], P.brightBrass, 1.2, 'brass');
  strand(g, [[CX + 6, 34, 45], [59, 36, 43]], P.brightBrass, 1.2, 'brass');

  // Glowing alignment hubs at each planetary gear center
  for (const [gx, gy] of [[CX - 10, 45], [CX + 6, 34], [CX + 13, 52]]) {
    g.box(gx - 1, gy - 1, 46, gx + 1, gy + 1, 47, P.runeCyan, 'emissive_rune');
  }

  // Rear vault face wrought-iron lockwheel & bracing (z = 30..33)
  sculptGearDiscXY(g, CX, 43, 30, 33, 10, 4, 10, P.wroughtIron, P.agedBronze, 'iron', 'brass');

  // 5. Side hand-crank ratchet drive-shaft pedestal on front-east flank (x = 67..81, z = 54..69)
  g.box(68, 8, 55, 80, 33, 67, P.graniteAshlar, 'ashlar');
  g.box(67, 33, 54, 81, 36, 68, P.agedBronze, 'brass');
  // Ratchet wheel, pawl housing & horizontal forged-iron drive shaft into portal jamb
  sculptGearDiscXY(g, 74, 40, 66, 68, 6, 2, 8, P.brightBrass, P.forgedCopper, 'brass', 'forged_metal');
  g.box(72, 45, 65, 76, 48, 68, P.darkIron, 'iron');
  g.box(73, 39, 52, 75, 41, 71, P.darkIron, 'iron');
  // Crank arm & turned hardwood hand grip
  g.box(74, 39, 70, 82, 41, 72, P.wroughtIron, 'iron');
  g.box(80, 38, 72, 83, 42, 75, P.hardwoodGrip, 'timber');

  rawCtx?.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, { ...rawCtx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    entryId: resolvedId,
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });

  handle.entryId = resolvedId;
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return ensureKineticChildren(handle, kineticParts);
}

export const buildVisual = build;
export default build;
