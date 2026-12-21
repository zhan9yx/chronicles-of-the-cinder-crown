/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p5f_heraldic_lance_armor_rack.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c4_culture_morningstar_harvest_tourney`:
 * `c4_ms_furn_heraldic_lance_armor_rack` (狮鹫纹章骑枪板甲陈列架 / Griffin Heraldic Lance & Plate Armor Rack).
 *
 * Pure deterministic hard-voxel knightly panoply display (zero fluid, fabric, or flora channels;
 * cloak, heraldic pennons, and helmet plume are all sculpted in solid hard micro-voxels):
 * - Grounded stepped dressed-limestone plinth (`groundOffsetY = 0`) topped with a royal-azure
 *   and gilt-brass trimmed oak dais and recessed tack storage drawer.
 * - Central rosewood cross-shaped armor mannequin bearing polished mithril-steel plate armor
 *   (ridged cuirass with gold filigree, layered faulds/tassets, fluted winged pauldrons, solid
 *   pleated azure-and-gold knight cloak, and a winged great helm with sculpted crimson plume).
 * - Flanking royal-blue and gold barber-pole spiral jousting lances with flared brass vamplates,
 *   coronet tips, and sculpted swallowtail pennons, paired with a raised-relief griffin heraldic
 *   greatshield and knightly broadsword plaque.
 * - Twin corner brass morningstar torch-lanterns (`glassPanes`, `emissive_glow` flame cores, and
 *   `emissive_rune` crystal finials) plus rear dais rune sconces for vivid front, rear, and side
 *   night illumination.
 * - Separable pivot-centered kinetic sub-mesh (`winged_helm_visor`, `mode: 'actuator'`,
 *   `travel: 'rotate'`, `axis: [1, 0, 0]`, `position: {x, y, z}`, zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ms_furn_heraldic_lance_armor_rack';

const VS = 0.02; // 50 voxels/m (~1.72m wide x 2.10m tall x 0.72m deep)
const W = 92; // 1.84m
const H = 108; // 2.16m
const D = 44; // 0.88m

// Nominal occupied center: x in [4, 87] -> 46.0; z in [4, 39] -> 22.0
const CX = 46;
const CZ = 22;
const DAIS_TOP_Y = 13;

const VISOR_NODE = 'winged_helm_visor';
const VISOR_PIVOT = Object.freeze([45.5, 84, 27]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_armor_rack_front',
    role: 'display',
    label: '检视中央秘银钢板甲、狮鹫纹章大盾与双侧螺旋比武骑枪',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(46, 56, 36) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_helm_visor_control',
    role: 'control',
    label: '开合翼盔秘银钢面甲检视头盔内衬与符文眼缝',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(46, 84, 34) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_dais_tack_storage',
    role: 'storage',
    label: '打开橡木阶梯底座暗屉存取护甲油蜡与比武马具配件',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(46, 10, 38) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_morningstar_torches',
    role: 'light',
    label: '点燃座角双枝黄铜晨星炬灯照亮纹章板甲陈列台',
    approachLocal: Object.freeze({ position: staticPos(10, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(10, 58, 32) }),
    exitLocal: Object.freeze({ position: staticPos(6, 0, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'morningstar_harvest_tourney',
  variantId: 'p5f_heraldic_lance_armor_rack',
  functionalSlotType: 'display_shelf',
  surfaceTopY: r4(DAIS_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'tourney_tack_accessory_chest',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: VISOR_NODE,
    node: VISOR_NODE,
    label: '翼盔可开合秘银钢尖嘴面甲',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    angle: -0.78,
    speed: 1.2,
    phase: 0.0,
    pivot: staticVec3(VISOR_PIVOT[0], VISOR_PIVOT[1], VISOR_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_plate_armor_display',
      kind: 'display',
      socket: 'sock_armor_rack_front',
      clearanceM: Object.freeze([0.82, 1.56, 0.44]),
      accepts: Object.freeze(['plate_armor', 'tourney_lance', 'heraldic_shield', 'great_helm', 'shield', 'greatshield', 'longsword', 'broadsword', 'morningstar_weapon', 'weapon']),
      at: staticVec3(46, 56, 23),
    }),
    Object.freeze({
      id: 'port_dais_presentation_surface',
      kind: 'surface',
      socket: 'sock_armor_rack_front',
      at: staticVec3(46, DAIS_TOP_Y, 30),
      clearanceM: Object.freeze([0.72, 0.28, 0.24]),
      accepts: Object.freeze(['tourney_trophy', 'gauntlet_pair', 'oil_flask', 'heraldic_scroll', 'trophy', 'flask', 'scroll', 'iron_medal', 'pouch']),
    }),
    Object.freeze({
      id: 'port_tack_drawer_storage',
      kind: 'storage',
      socket: 'sock_dais_tack_storage',
      slots: 8,
      accepts: Object.freeze(['armor_polish', 'gauntlet_pair', 'lance_tip', 'heraldic_ribbon']),
      at: staticVec3(46, 10, 35),
    }),
    Object.freeze({
      id: 'port_helm_visor_control',
      kind: 'control',
      socket: 'sock_helm_visor_control',
      node: VISOR_NODE,
      at: staticVec3(VISOR_PIVOT[0], VISOR_PIVOT[1], VISOR_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_morningstar_torch_light',
      kind: 'light',
      socket: 'sock_morningstar_torches',
      at: staticVec3(10, 58, 32),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '狮鹫纹章骑枪板甲陈列架',
  nameEn: 'Griffin Heraldic Lance and Plate Armor Rack',
  category: 'furnishing',
  familyId: 'morningstar_harvest_tourney',
  variantId: 'p5f_heraldic_lance_armor_rack',
  functionalSlotType: 'display_shelf',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  limestoneDark: paint('ashlar', 0xa89f8e),
  limestoneMid: paint('ashlar', 0xc8bfac),
  limestoneLight: paint('ashlar', 0xdfd7c5),
  oakDark: paint('timber', 0x452b1a),
  oakMid: paint('timber', 0x6b452a),
  oakWarm: paint('timber', 0x8a5b38),
  rosewoodDark: paint('timber', 0x4d1d1a),
  rosewoodMid: paint('timber', 0x702a24),
  royalBlueDark: paint('silk', 0x162f6b),
  royalBlueMid: paint('silk', 0x224b9e),
  royalBlueBright: paint('silk', 0x3467c7),
  crimsonDark: paint('silk', 0x731822),
  crimsonBright: paint('silk', 0xa82433),
  mithrilShadow: paint('metal', 0x8998a8),
  mithrilMid: paint('metal', 0xb8c8d8),
  mithrilMirror: paint('metal', 0xe2edf5),
  brassDark: paint('metal', 0x8f6b24),
  brassMid: paint('metal', 0xc99c38),
  goldBright: paint('metal', 0xf2cb5c),
  goldHighlight: paint('metal', 0xffe694),
  ironDark: paint('metal', 0x2c313a),
  torchWarm: paint('glaze', 0xffae3d),
  torchCore: paint('glaze', 0xffe89e),
  runeCyan: paint('glaze', 0x57ebff),
  runeGold: paint('glaze', 0xffd75e),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'standard') {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildStaticRack(g, isLod1) {
  // 1. Dressed Limestone & Blue-Gold Trimmed Oak Stepped Dais (y = 0..13)
  fillBox(g, 4, 0, 4, 87, 3, 39, P.limestoneDark, 'standard');
  fillBox(g, 5, 4, 5, 86, 5, 38, P.limestoneMid, 'standard');
  fillBox(g, 6, 5, 6, 85, 5, 37, P.limestoneLight, 'standard');
  // Four gilt-brass lion-paw corner brackets anchoring the limestone plinth
  for (const [bx, bz] of [
    [4, 4],
    [84, 4],
    [4, 36],
    [84, 36],
  ]) {
    fillBox(g, bx, 0, bz, bx + 3, 4, bz + 3, P.brassMid, 'metal');
    fillBox(g, bx + 1, 4, bz + 1, bx + 2, 5, bz + 2, P.goldBright, 'metal');
  }

  // Tier 2 Royal-Azure & Gold-Trimmed Oak Pedestal Deck (y = 6..13, x = 8..83, z = 8..35)
  fillBox(g, 8, 6, 8, 83, 12, 35, P.oakDark, 'standard');
  fillBox(g, 9, 13, 9, 82, 13, 34, P.oakMid, 'standard');
  // Gold perimeter trim molding around oak dais top & bottom
  fillBox(g, 8, 12, 8, 83, 13, 9, P.goldBright, 'metal');
  fillBox(g, 8, 12, 34, 83, 13, 35, P.goldBright, 'metal');
  fillBox(g, 8, 12, 8, 9, 13, 35, P.goldBright, 'metal');
  fillBox(g, 82, 12, 8, 83, 13, 35, P.goldBright, 'metal');
  // Royal-azure enameled side frieze panels on front & rear faces + center tack drawer pull
  fillBox(g, 13, 7, 35, 34, 11, 35, P.royalBlueMid, 'standard');
  fillBox(g, 57, 7, 35, 78, 11, 35, P.royalBlueMid, 'standard');
  fillBox(g, 13, 7, 8, 78, 11, 8, P.royalBlueMid, 'standard');
  fillBox(g, 37, 7, 35, 54, 11, 35, P.oakWarm, 'standard');
  fillBox(g, 43, 9, 36, 48, 10, 36, P.goldBright, 'metal'); // Tack drawer handle

  // Rear dais twin rune accent sconces (z = 6..8, y = 6..16) for luminous rear night view
  for (const sx of [22, 68]) {
    fillBox(g, sx, 6, 6, sx + 3, 8, 8, P.brassDark, 'metal');
    fillBox(g, sx + 1, 9, 6, sx + 2, 13, 7, P.runeCyan, 'emissive_rune');
    fillBox(g, sx, 14, 6, sx + 3, 15, 8, P.goldBright, 'metal');
  }

  // 2. Central Rosewood Cross-Shaped Armor Stand & Sculpted Solid Knight Cloak (y = 14..78)
  // Turned rosewood pedestal base & central mast (x = 43..48, z = 19..24)
  fillBox(g, 39, 14, 16, 52, 17, 27, P.rosewoodDark, 'standard');
  fillBox(g, 41, 18, 18, 50, 20, 25, P.brassMid, 'metal');
  fillBox(g, 44, 21, 20, 47, 76, 23, P.rosewoodMid, 'standard');
  // Horizontal rosewood shoulder crossbar & lance-rest outrigger beam (y = 52..54 and y = 66..68)
  fillBox(g, 15, 52, 18, 76, 54, 20, P.rosewoodDark, 'standard');
  fillBox(g, 14, 52, 17, 17, 55, 21, P.brassMid, 'metal'); // Left lance clamp bracket
  fillBox(g, 74, 52, 17, 77, 55, 21, P.brassMid, 'metal'); // Right lance clamp bracket
  fillBox(g, 28, 66, 20, 63, 68, 23, P.rosewoodMid, 'standard');

  // Sculpted Solid Royal-Azure & Gold-Trimmed Knight's Cloak behind armor (x = 33..58, y = 18..69, z = 13..17)
  for (let y = 18; y <= 69; y++) {
    const t = (y - 18) / 51;
    const halfW = Math.round(13 - t * 3); // Wider flared hem at bottom, narrower at shoulders
    for (let dx = -halfW; dx <= halfW; dx++) {
      const gx = 45 + dx;
      const pleat = Math.round(Math.sin(dx * 0.65) * 1.1);
      const gz = 15 + pleat;
      const isGoldEdge = Math.abs(dx) >= halfW - 1 || y <= 20;
      const col = isGoldEdge ? P.goldBright : (Math.abs(dx) % 4 === 0 ? P.royalBlueDark : P.royalBlueMid);
      fillBox(g, gx, y, gz, gx, y, gz + 1, col, isGoldEdge ? 'metal' : 'standard');
    }
  }
  // Connect cloak shoulders cleanly into the rosewood crossbar & breastplate back
  fillBox(g, 35, 65, 16, 56, 69, 20, P.royalBlueBright, 'standard');

  // 3. Polished Mithril-Steel Full Plate Panoply (Cuirass, Tassets, Winged Pauldrons, Winged Great Helm)
  // Crimson under-doublet core connecting to central rosewood mast
  fillBox(g, 37, 36, 19, 54, 68, 26, P.crimsonDark, 'standard');
  // Contoured Mithril-Steel Cuirass (Breastplate & Backplate, y = 44..69)
  for (let y = 44; y <= 69; y++) {
    const t = (y - 44) / 25; // 0 = waist, 1 = upper chest
    const halfW = Math.round(7 + Math.sin(t * Math.PI * 0.8) * 3.2);
    const zFront = Math.round(27 + Math.sin(t * Math.PI * 0.85) * 2.5);
    fillBox(g, 45 - halfW, y, 18, 46 + halfW, y, zFront, P.mithrilMid, 'metal');
    // Raised central mirror-steel medial ridge & gold sun-griffin filigree chevron
    fillBox(g, 45, y, zFront, 46, y, zFront + 1, P.mithrilMirror, 'metal');
    if (y >= 54 && y <= 64) {
      const chev = Math.abs(y - 59);
      fillBox(g, 45 - chev - 1, y, zFront + 1, 45 - chev, y, zFront + 1, P.goldBright, 'metal');
      fillBox(g, 46 + chev, y, zFront + 1, 46 + chev + 1, y, zFront + 1, P.goldBright, 'metal');
    }
  }
  // Gold gorget neck collar (y = 69..71)
  fillBox(g, 39, 69, 19, 52, 71, 27, P.goldBright, 'metal');
  // Layered waist fauld lames (y = 36..43) & twin articulated tassets (y = 26..35)
  for (let fy = 36; fy <= 43; fy += 2) {
    fillBox(g, 37, fy, 18, 54, fy + 1, 27, fy % 4 === 0 ? P.mithrilShadow : P.mithrilMid, 'metal');
  }
  fillBox(g, 36, 42, 18, 55, 43, 28, P.goldBright, 'metal'); // Knight's gilt belt
  fillBox(g, 44, 41, 28, 47, 44, 29, P.goldHighlight, 'metal'); // Belt buckle
  // Left & right tasset thigh-plates
  fillBox(g, 36, 26, 21, 43, 35, 27, P.mithrilMid, 'metal');
  fillBox(g, 48, 26, 21, 55, 35, 27, P.mithrilMid, 'metal');
  fillBox(g, 36, 26, 21, 43, 27, 27, P.goldBright, 'metal');
  fillBox(g, 48, 26, 21, 55, 27, 27, P.goldBright, 'metal');

  // Fluted Winged Pauldrons (Left x = 26..36, Right x = 55..65, y = 58..72)
  for (const [px0, px1, dir] of [
    [26, 36, -1],
    [55, 65, 1],
  ]) {
    fillBox(g, px0, 62, 18, px1, 71, 27, P.mithrilMid, 'metal');
    fillBox(g, px0 + 1, 69, 19, px1 - 1, 72, 26, P.mithrilMirror, 'metal');
    fillBox(g, px0, 62, 18, px1, 63, 27, P.goldBright, 'metal');
    // Swept vertical gold wing-fin on outer pauldron crest
    const finX = dir < 0 ? px0 : px1 - 1;
    fillBox(g, finX, 72, 20, finX + 1, 76, 24, P.goldBright, 'metal');
    fillBox(g, finX + dir, 75, 21, finX + dir, 78, 23, P.goldHighlight, 'metal');
  }

  // Winged Great Helm (x = 40..51, y = 72..90, z = 18..27) — front face cavity houses kinetic visor
  fillBox(g, 41, 72, 19, 50, 76, 26, P.mithrilShadow, 'metal'); // Neck guard
  fillBox(g, 40, 77, 18, 51, 89, 26, P.mithrilMid, 'metal');
  fillBox(g, 42, 89, 19, 49, 91, 25, P.mithrilMirror, 'metal'); // Crown dome
  // Subtle mystical cyan rune glint inside helm eye-cavity (visible behind/around visor)
  fillBox(g, 42, 81, 26, 49, 82, 26, P.runeCyan, 'emissive_rune');
  // Golden coronet circlet around helm brow
  fillBox(g, 39, 86, 17, 52, 87, 27, P.goldBright, 'metal');
  // Swept gilded Griffin Wing-Crests flaring left and right from helm temples (y = 83..95)
  for (const dir of [-1, 1]) {
    const baseX = dir < 0 ? 39 : 52;
    fillBox(g, baseX, 83, 21, baseX + dir * 2, 88, 23, P.goldBright, 'metal');
    fillBox(g, baseX + dir * 3, 86, 20, baseX + dir * 5, 92, 23, P.goldHighlight, 'metal');
    fillBox(g, baseX + dir * 6, 90, 20, baseX + dir * 7, 95, 22, P.goldBright, 'metal');
  }
  // Sculpted Solid Crimson & Gold Helmet Plume arcing down the back (y = 74..95, z = 12..19)
  fillBox(g, 44, 91, 19, 47, 95, 23, P.crimsonBright, 'standard');
  fillBox(g, 44, 92, 15, 47, 95, 19, P.crimsonBright, 'standard');
  fillBox(g, 44, 83, 13, 47, 92, 16, P.crimsonDark, 'standard');
  fillBox(g, 45, 76, 12, 46, 84, 15, P.goldBright, 'metal');

  // 4. Flanking Blue-Gold Spiral Painted Knight's Jousting Lances (y = 14..104)
  for (const [baseX, topX, dir] of [
    [16, 13, -1],
    [75, 78, 1],
  ]) {
    // Brass butt-cup socket on oak dais
    fillBox(g, baseX - 2, 14, 17, baseX + 2, 18, 21, P.brassDark, 'metal');
    // Continuous lance shaft from y = 18..94
    for (let y = 18; y <= 94; y++) {
      const t = (y - 18) / 76;
      const lx = Math.round(baseX + (topX - baseX) * t);
      const isVamplate = y >= 32 && y <= 37;
      if (isVamplate) {
        // Flared conical brass vamplate hand-guard
        const r = y <= 34 ? 3 : 2;
        fillBox(g, lx - r, y, 19 - r, lx + r, y, 19 + r, y === 34 ? P.goldBright : P.brassMid, 'metal');
      } else {
        // Barber-pole royal-blue & gold spiral painted shaft
        const spiralBand = Math.floor((y + (dir > 0 ? 3 : 0)) / 3) % 2 === 0;
        const col = spiralBand ? P.royalBlueBright : P.goldBright;
        fillBox(g, lx - 1, y, 18, lx + 1, y, 20, col, spiralBand ? 'standard' : 'metal');
      }
    }
    // Blunted 3-prong steel coronet tourney lance tip (y = 95..104)
    fillBox(g, topX - 1, 95, 18, topX + 1, 101, 20, P.mithrilMirror, 'metal');
    fillBox(g, topX - 2, 102, 19, topX + 2, 104, 19, P.goldBright, 'metal');
    // Sculpted solid swallowtail crimson-and-gold heraldic pennon fluttering outward (y = 80..91)
    if (!isLod1) {
      for (let py = 80; py <= 91; py++) {
        const len = py >= 84 && py <= 87 ? 5 : 8; // Swallowtail notch in center
        for (let d = 1; d <= len; d++) {
          const px = topX + dir * (1 + d);
          const pz = 19 + Math.round(Math.sin(d * 0.7) * 0.8);
          const isTrim = py === 80 || py === 91 || d === 1;
          fillBox(g, px, py, pz, px, py, pz, isTrim ? P.goldBright : P.crimsonBright, isTrim ? 'metal' : 'standard');
        }
      }
    }
  }

  // 5. Right-Front Griffin Heraldic Greatshield (x = 60..76, y = 14..46, z = 25..31)
  // Oak easel brace behind shield
  fillBox(g, 66, 14, 21, 70, 34, 25, P.oakDark, 'standard');
  for (let y = 14; y <= 46; y++) {
    const t = (y - 14) / 32; // 0 = pointed bottom, 1 = broad flat top
    const halfW = Math.max(1, Math.round(t < 0.45 ? 1 + (t / 0.45) * 7 : 8));
    const sx0 = 68 - halfW;
    const sx1 = 68 + halfW;
    fillBox(g, sx0, y, 26, sx1, y, 28, P.royalBlueMid, 'standard');
    // Gilded shield border
    fillBox(g, sx0, y, 27, sx0 + 1, y, 29, P.goldBright, 'metal');
    fillBox(g, sx1 - 1, y, 27, sx1, y, 29, P.goldBright, 'metal');
    if (y >= 44) {
      fillBox(g, sx0, y, 27, sx1, y, 29, P.goldBright, 'metal');
    }
  }
  // Raised gilded Griffin Heraldic Relief Emblem on shield face (z = 29..30, y = 24..41)
  fillBox(g, 66, 25, 29, 70, 34, 30, P.goldBright, 'metal'); // Griffin torso
  fillBox(g, 63, 33, 29, 73, 39, 30, P.goldHighlight, 'metal'); // Outspread wings
  fillBox(g, 67, 39, 29, 71, 42, 30, P.goldBright, 'metal'); // Eagle head & beak

  // Left-Front Knight's Broadsword & Heraldic Crest Plaque (x = 18..30, y = 14..45, z = 25..30)
  fillBox(g, 22, 14, 24, 26, 17, 29, P.oakDark, 'standard');
  fillBox(g, 23, 18, 26, 25, 39, 27, P.mithrilMirror, 'metal'); // Vertical broadsword blade
  fillBox(g, 19, 38, 25, 29, 40, 28, P.goldBright, 'metal'); // Gilded crossguard
  fillBox(g, 23, 41, 26, 25, 45, 27, P.crimsonBright, 'standard'); // Grip
  fillBox(g, 23, 46, 25, 25, 48, 28, P.goldHighlight, 'metal'); // Morningstar pommel

  // 6. Twin Corner Brass Morningstar Torch-Lanterns (Left x = 8..13, Right x = 78..83, y = 14..66, z = 28..35)
  for (const cx of [10, 81]) {
    // Grounded stepped brass torch standard rising from dais corners
    fillBox(g, cx - 2, 14, 29, cx + 2, 17, 33, P.brassDark, 'metal');
    fillBox(g, cx - 1, 18, 30, cx + 1, 51, 32, P.brassMid, 'metal');
    // Flared morningstar-spiked lantern collar (y = 51..53)
    fillBox(g, cx - 3, 51, 28, cx + 3, 53, 34, P.goldBright, 'metal');
    // Four corner brass lantern cage bars (y = 54..61)
    for (const [dx, dz] of [
      [-2, -2],
      [2, -2],
      [-2, 2],
      [2, 2],
    ]) {
      fillBox(g, cx + dx, 54, 31 + dz, cx + dx, 61, 31 + dz, P.brassMid, 'metal');
    }
    // Bright warm-orange torch flame core (3x5x3 emissive_glow) visible from all 4 sides
    fillBox(g, cx - 1, 54, 30, cx + 1, 59, 32, P.torchWarm, 'emissive_glow');
    fillBox(g, cx, 55, 31, cx, 58, 31, P.torchCore, 'emissive_glow');
    // Stepped brass morningstar crown hood + glowing rune crystal finial (y = 61..67)
    fillBox(g, cx - 3, 61, 28, cx + 3, 62, 34, P.brassDark, 'metal');
    fillBox(g, cx - 2, 63, 29, cx + 2, 64, 33, P.goldBright, 'metal');
    fillBox(g, cx - 1, 65, 30, cx + 1, 67, 32, P.runeGold, 'emissive_rune');
  }
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.36,
    metalness: 0.84,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildHelmVisorGrid() {
  // Hinged pointed mithril-steel houndskull visor (12x8x5), top-back pivot at brow
  const sg = new VoxelCraftGrid(12, 8, 5, { voxelSizeMeters: VS });
  // Upper brow hinge bar
  fillBox(sg, 0, 6, 0, 11, 7, 1, P.goldBright, 'metal');
  // Main pointed visor face with breathing slits
  fillBox(sg, 1, 1, 1, 10, 6, 2, P.mithrilMid, 'metal');
  fillBox(sg, 3, 2, 2, 8, 5, 3, P.mithrilMirror, 'metal');
  fillBox(sg, 5, 2, 3, 6, 4, 4, P.mithrilMirror, 'metal'); // Pointed beak ridge
  // Eye-slit cutout
  clearBox(sg, 2, 5, 1, 4, 5, 3);
  clearBox(sg, 7, 5, 1, 9, 5, 3);
  // Gold lower chin trim
  fillBox(sg, 2, 0, 1, 9, 0, 2, P.goldBright, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticRack(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 beveled lantern glass panes across the twin corner morningstar torches
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'torch_left_glass_front',
      position: Object.freeze([toX(10), toY(57.5), toZ(33.2)]),
      size: Object.freeze([0.08, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'torch_left_glass_back',
      position: Object.freeze([toX(10), toY(57.5), toZ(28.8)]),
      size: Object.freeze([0.08, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'torch_right_glass_front',
      position: Object.freeze([toX(81), toY(57.5), toZ(33.2)]),
      size: Object.freeze([0.08, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'torch_right_glass_back',
      position: Object.freeze([toX(81), toY(57.5), toZ(28.8)]),
      size: Object.freeze([0.08, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const visorPivotObj = { x: toX(VISOR_PIVOT[0]), y: toY(VISOR_PIVOT[1]), z: toZ(VISOR_PIVOT[2]) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([visorPivotObj.x, visorPivotObj.y, visorPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.46,
    metalness: 0.68,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const visorNode = buildKineticSubNode(VISOR_NODE, buildHelmVisorGrid(), visorPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'back',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    visorNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === VISOR_NODE) return visorNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
