/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/p6b_c6_enc_collapsed_mine.js
 * Pack: pack_c6_random_encounters_and_copy_audit
 * Standalone hard-surface micro-voxel encounter prop:
 * `c6_enc_collapsed_mine` (塌方矿洞 / Collapsed Adit Shoring).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: rocky mountain-foot gravel apron, collapsed cave-in boulders, scree and copper-veined ore chunks
 *  - timber: heavy pine adit shoring posts, tilted cracked top lintel beam, rail sleepers, minecart body and pickaxe handle
 *  - forged_metal: narrow-gauge iron rails, iron shoring tie plates, minecart wheels/chassis and pickaxe head
 *  - brass: copper-ore glint veins and the still-lit miner's brass safety lantern nestled under the tilted beam
 *  - emissive_glow: warm golden flame inside the sheltered brass miner's safety lantern
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_collapsed_mine';

const VS = 0.024; // 2.4cm micro-voxel -> ~2.90m W x 2.04m H x 1.94m D
const GRID_W = 124;
const GRID_H = 88;
const GRID_D = 84;
const CX = 62;

export const spec = Object.freeze({
  id: entryId,
  name: '塌方矿洞',
  nameEn: 'Collapsed Adit Shoring',
  lore: '山脚废矿坑口被落石堵死，歪斜松木顶梁下露出一盏尚亮的黄铜矿灯，石缝内隐约传来敲击求救声。',
  category: 'prop',
  subCategory: 'encounter_mine_cavein',
  regionId: 'copperanvil_outer_seams',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'timber',
    'forged_metal',
    'brass',
    'emissive_rune',
  ]),
  tags: Object.freeze(['random_encounter', 'mine_rescue', 'cave_in', 'roadside_prop']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'encounter_mine_cavein',
  functionalSlotType: 'encounter_mine_rescue',
  socketRole: 'clear_mine_cavein_rubble',
  actionId: 'clear_mine_cavein_rubble',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_collapsed_mine_crevice',
      role: 'clear_mine_cavein_rubble',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.22 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clear_mine_cavein_rubble',
      kind: 'control',
      socket: 'sock_collapsed_mine_crevice',
      at: Object.freeze([0, 0.72, 0.42]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'miners_brass_lantern_clue',
      kind: 'clue',
      socket: 'sock_collapsed_mine_crevice',
      at: Object.freeze([-0.08, 0.78, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function drawBoulder(g, cx, cy, cz, rx, ry, rz, shade, oreShade = null) {
  for (let x = cx - rx; x <= cx + rx; x++) {
    for (let y = Math.max(0, cy - ry); y <= cy + ry; y++) {
      for (let z = cz - rz; z <= cz + rz; z++) {
        const nx = (x - cx) / (rx + 0.3);
        const ny = (y - cy) / (ry + 0.3);
        const nz = (z - cz) / (rz + 0.3);
        const facet = Math.sin(x * 0.45 + z * 0.38) * 0.12 + Math.cos(y * 0.5) * 0.08;
        if (nx * nx + ny * ny + nz * nz <= 1.0 + facet) {
          const isOre = oreShade && ((x * 7 + y * 13 + z * 11) % 29 === 0);
          g.set(x, y, z, (isOre ? oreShade : shade)(x, y, z), isOre ? 'brass' : 'ashlar');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const rockDark = paint('ashlar', 0x3b3835);
  const rockMid = paint('ashlar', 0x57524c);
  const rockLight = paint('ashlar', 0x726b62);
  const copperOre = paint('metal', 0xb56835);
  const pineDark = paint('timber', 0x543820);
  const pineMid = paint('timber', 0x734e2e);
  const pineLight = paint('timber', 0x8f643c);
  const ironDark = paint('metal', 0x323942);
  const ironMid = paint('metal', 0x535e6b);
  const brassGold = paint('metal', 0xdca742);

  // =========================================================================
  // 1. GROUNDED MOUNTAIN-FOOT GRAVEL APRON & MINE RAILS (y = 0..7)
  // =========================================================================
  g.box(6, 0, 6, 117, 3, 78, rockDark, 'ashlar');
  g.box(10, 3, 10, 113, 4, 75, rockMid, 'ashlar');

  // Wooden railway sleepers & twin iron minecart rails entering the adit (z = 26..76)
  for (let sz = 28; sz <= 74; sz += 6) {
    g.box(44, 4, sz, 80, 5, sz + 2, pineDark, 'timber');
  }
  g.box(50, 5, 26, 52, 7, 76, ironMid, 'forged_metal');
  g.box(72, 5, 26, 74, 7, 76, ironMid, 'forged_metal');

  // =========================================================================
  // 2. ROCKY HILLSIDE PORTAL WALL & COLLAPSED CAVE-IN BOULDER MOUND
  // =========================================================================
  // Steep mountain rock face backing the mine adit (z = 6..38, y = 4..82)
  const cliffBoulders = [
    [22, 24, 20, 16, 22, 14, rockDark],
    [102, 24, 20, 16, 22, 14, rockDark],
    [32, 54, 18, 22, 22, 13, rockMid],
    [92, 54, 18, 22, 22, 13, rockMid],
    [62, 66, 18, 28, 18, 13, rockLight],
    [16, 44, 28, 12, 18, 10, rockMid],
    [108, 42, 28, 12, 18, 10, rockMid],
  ];
  for (const [bx, by, bz, rx, ry, rz, sh] of cliffBoulders) {
    drawBoulder(g, bx, by, bz, rx, ry, rz, sh, copperOre);
  }

  // Collapsed rubble & boulder pile choking the adit opening (z = 22..52)
  const caveInPile = [
    [46, 18, 34, 15, 16, 13, rockMid],
    [76, 20, 32, 16, 18, 13, rockDark],
    [62, 34, 30, 18, 16, 12, rockMid],
    [36, 11, 44, 11, 9, 10, rockLight],
    [52, 10, 46, 10, 8, 9, rockMid],
    [78, 12, 42, 12, 10, 10, rockLight],
    [64, 15, 40, 11, 10, 9, rockDark],
  ];
  for (const [bx, by, bz, rx, ry, rz, sh] of caveInPile) {
    drawBoulder(g, bx, by, bz, rx, ry, rz, sh, copperOre);
  }

  // Sheltered rescue crevice pocket beneath the sagging pine beam (for the brass lantern)
  g.clearBox(53, 21, 44, 65, 36, 56);
  g.box(52, 19, 43, 66, 21, 55, rockMid, 'ashlar');

  // =========================================================================
  // 3. HEAVY PINE ADIT SHORING FRAME WITH TILTED TOP LINTEL BEAM
  // =========================================================================
  // Left upright shoring post (intact, vertical)
  g.box(26, 4, 34, 33, 64, 41, pineMid, 'timber');
  g.box(25, 16, 33, 34, 20, 42, ironDark, 'forged_metal');
  g.box(25, 48, 33, 34, 52, 42, ironDark, 'forged_metal');

  // Right upright shoring post (buckled slightly outward under the rockslide)
  for (let y = 4; y <= 58; y++) {
    const lean = Math.round((y - 4) * 0.08);
    g.box(90 + lean, y, 34, 97 + lean, y, 41, pineDark, 'timber');
  }
  g.box(91, 20, 33, 100, 24, 42, ironDark, 'forged_metal');

  // Heavy pine top lintel beam tilted & cracked downward on the right under boulder weight
  for (let x = 22; x <= 104; x++) {
    const t = (x - 22) / 82;
    const beamY = Math.round(62 - t * 14);
    const sh = x > 58 && x < 64 ? pineDark : pineMid;
    g.box(x, beamY, 33, x, beamY + 7, 42, sh, 'timber');
  }
  // Diagonal timber knee braces under the lintel
  strand(g, [[32, 46, 37], [46, 58, 37]], pineLight, 2, 'timber');
  strand(g, [[93, 38, 37], [80, 50, 37]], pineLight, 2, 'timber');
  // Iron reinforcement bracket at lintel fracture point
  g.box(58, 53, 32, 65, 62, 43, ironDark, 'forged_metal');
  for (let i = 0; i < 2; i++) {
    strand(g, [
      [59 + i, 55 + i, 43 + i],
      [59 + 5 - i, 55 + i, 43 + i],
      [59 + 5 - i, 55 + 2 - i, 43 + i],
      [59 + i, 55 + 2 - i, 43 + i],
      [59 + i, 55 + i, 43 + i],
    ], brassGold, 0, 'brass');
  }

  // =========================================================================
  // 4. STILL-LIT BRASS MINER'S SAFETY LANTERN UNDER THE TILTED BEAM
  // =========================================================================
  const lx = 59;
  const ly = 22;
  const lz = 49;
  // Brass lantern base & top cap
  lathe(g, lx, lz, [
    [ly, 4.2],
    [ly + 2, 3.8],
  ], brassGold, 'brass');
  lathe(g, lx, lz, [
    [ly + 10, 4.0],
    [ly + 12, 3.2],
    [ly + 14, 1.5],
  ], brassGold, 'brass');
  // Brass cage rods
  for (const [dx, dz] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) {
    g.box(lx + dx, ly + 2, lz + dz, lx + dx, ly + 10, lz + dz, brassGold, 'brass');
  }
  // Glowing golden flame core
  g.box(lx - 2, ly + 2, lz - 2, lx + 2, ly + 10, lz + 2, 0xff9f1c, 'emissive_rune');
  g.box(lx - 1, ly + 4, lz - 1, lx + 1, ly + 8, lz + 1, 0xffe680, 'emissive_rune');

  // =========================================================================
  // 5. DERAILED ORE MINECART & MINER'S PICKAXE AT FOREGROUND
  // =========================================================================
  // Iron-framed wooden minecart skewed off the right-front rail (x = 76..106, z = 52..72)
  g.box(78, 9, 54, 104, 11, 70, ironDark, 'forged_metal');
  // 4 flanged iron wheels grounded on the gravel/rail
  for (const [wx, wz] of [[82, 54], [100, 54], [82, 70], [100, 70]]) {
    g.box(wx - 2, 4, wz - 1, wx + 2, 9, wz + 1, ironMid, 'forged_metal');
    g.set(wx, 6, wz + 1, brassGold(wx, 6, wz + 1), 'brass');
  }
  // Flared timber minecart tub with iron corner bands
  g.box(76, 11, 52, 106, 25, 72, pineMid, 'timber');
  g.clearBox(79, 14, 55, 103, 26, 69);
  g.box(75, 23, 51, 107, 25, 73, ironDark, 'forged_metal');
  g.clearBox(78, 22, 54, 104, 26, 70);
  // Heaped copper-veined ore chunks inside the minecart
  drawBoulder(g, 87, 22, 62, 8, 6, 7, rockDark, copperOre);
  drawBoulder(g, 96, 23, 61, 7, 6, 6, rockMid, copperOre);

  // Miner's iron pickaxe leaning against the left shoring post
  strand(g, [[22, 5, 52], [25, 22, 46], [28, 39, 41]], pineLight, 1, 'timber');
  strand(g, [[20, 35, 42], [28, 39, 41], [35, 36, 43]], ironMid, 1, 'forged_metal');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
