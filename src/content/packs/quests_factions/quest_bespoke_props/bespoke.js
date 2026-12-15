/**
 * @file src/content/packs/quests_factions/quest_bespoke_props/bespoke.js
 * Session 2 V3.2 Wave W01 Carbon-01 (`L001`): `pack_c12_quest_bespoke_props`
 *
 * Two bespoke quest-commissioned V3.2 assets fulfilling `QUEST_CUSTOM_ASSET_REQUESTS.json`:
 *   1. `qst_splitjaw_overturned_cart` (南沟翻倒的牧车, 2.60m x 1.90m x 4.00m, vs = 0.025m):
 *      - Grey-oak herdsman cart overturned onto its left (-X) side along a wet gully slope,
 *        shattered spoked wheel rim & snapped spokes embedded in dark mud and shale stones,
 *        spilled bound wool bale & twisted draft shafts, clear 1-person hiding cavity carved
 *        beneath the tilted grey-oak plank bed, and nailed upper felt remnant on the rear rail
 *        paired with dynamic `clothParts` for the torn wind-blown lower flap.
 *   2. `qst_white_falcon_dry_hold` (白隼号底舱盖, 2.205m x 1.200m x 2.400m, vs = 0.015m):
 *      - Quay-side dry-hold hatch coaming of the White Falcon with salt-corroded iron bands
 *        recessed into damp dark ship timber, wisps of dry golden wheat straw wedged into the
 *        hatch seams, dark smuggled loam clods with fresh pale rootlets inside the hold well,
 *        a near-side (+Z) timber stepping ledge, and a heavy brass lifting loop & cambered
 *        timber hatch cover co-axially hinged (`hatch_lid`) around the far transverse axle.
 */

import { buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_SOLID = 1;
const MAT_METAL = 'forged_hardware';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function weatheredTimber(baseHex) {
  const grainA = paint('timber', baseHex);
  const grainB = paint('timber', shadeColorHex(baseHex, 0.86));
  return (x, y, z) => ((((x >> 4) + (y >> 3) + (z >> 5)) & 1) === 0 ? grainA(x, y, z) : grainB(x, y, z));
}

function corrodedIron(baseHex, saltHex) {
  const iron = paint('metal', baseHex);
  const crust = paint('plaster', saltHex);
  const pit = paint('metal', shadeColorHex(baseHex, 0.76));
  return (x, y, z) => {
    const patch = (((x >> 3) * 5 + (y >> 2) * 3 + (z >> 3) * 7) & 7);
    if (patch === 0) return crust(x, y, z);
    if (patch === 3) return pit(x, y, z);
    return iron(x, y, z);
  };
}

function measureOccupiedVoxelBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.isSolid(x, y, z)) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

function mergeShiftedBuffers(buffers, dx, dy, dz) {
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of buffers) {
    totalVerts += (b.positions.length / 3) | 0;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIdx);

  let vCursor = 0;
  let iCursor = 0;
  for (const b of buffers) {
    const vCount = (b.positions.length / 3) | 0;
    for (let i = 0; i < vCount; i += 1) {
      const src = i * 3;
      const dst = (vCursor + i) * 3;
      positions[dst] = b.positions[src] + dx;
      positions[dst + 1] = b.positions[src + 1] + dy;
      positions[dst + 2] = b.positions[src + 2] + dz;
      normals[dst] = b.normals[src];
      normals[dst + 1] = b.normals[src + 1];
      normals[dst + 2] = b.normals[src + 2];
      colors[dst] = b.colors[src];
      colors[dst + 1] = b.colors[src + 1];
      colors[dst + 2] = b.colors[src + 2];
    }
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iCursor + j] = b.indices[j] + vCursor;
    }
    vCursor += vCount;
    iCursor += b.indices.length;
  }

  return { positions, normals, colors, indices };
}

// ============================================================================
// 1. qst_splitjaw_overturned_cart (南沟翻倒的牧车, 2.60m x 1.90m x 4.00m)
// ============================================================================

export const SPLITJAW_CART_VS = 0.025;
export const SPLITJAW_CART_SPAN = Object.freeze([104, 76, 160]);

export const SPLITJAW_CART_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([0.14, 0.78, -1.26]),
    size: Object.freeze([1.06, 0.62]),
    rotation: Object.freeze([0.08, 3.1416, -0.22]),
    tint: 0x6b6155,
    pin: 'top',
    amplitude: 0.12,
    phase: 0.35,
  }),
]);

/**
 * Stamps a damaged spoked wood-and-iron wheel tilted in 3D space.
 * Uses pure stepped voxel math with broken/missing spoke indices.
 */
function stampDamagedWheel(g, cx, cy, cz, radius, normalVec, brokenMask, rimIronFn, felloeOakFn, spokeOakFn, hubIronFn) {
  const [nx, ny, nz] = normalVec;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  const ux0 = nx / nLen;
  const uy0 = ny / nLen;
  const uz0 = nz / nLen;

  let ax = 0;
  let ay = 0;
  let az = 1;
  if (Math.abs(uz0) > 0.85) {
    ax = 1;
    ay = 0;
    az = 0;
  }
  let vx = uy0 * az - uz0 * ay;
  let vy = uz0 * ax - ux0 * az;
  let vz = ux0 * ay - uy0 * ax;
  const vLen = Math.hypot(vx, vy, vz) || 1;
  vx /= vLen;
  vy /= vLen;
  vz /= vLen;
  const wx = uy0 * vz - uz0 * vy;
  const wy = uz0 * vx - ux0 * vz;
  const wz = ux0 * vy - uy0 * vx;

  g.ellipsoid(cx, cy, cz, 3.0, 3.0, 3.0, hubIronFn, MAT_METAL);

  const spokeCount = 8;
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i * Math.PI * 2) / spokeCount;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const dirX = vx * ca + wx * sa;
    const dirY = vy * ca + wy * sa;
    const dirZ = vz * ca + wz * sa;
    const isSnapped = ((brokenMask >> i) & 1) === 1;
    const reach = isSnapped ? radius * (0.46 + (i % 3) * 0.1) : radius - 1.5;
    strand(
      g,
      [
        [cx, cy, cz],
        [
          clampInt(cx + dirX * reach, 0, g.dimX - 1),
          clampInt(cy + dirY * reach, 0, g.dimY - 1),
          clampInt(cz + dirZ * reach, 0, g.dimZ - 1),
        ],
      ],
      spokeOakFn,
      1.0,
      MAT_SOLID
    );
  }

  const samples = 72;
  for (let s = 0; s < samples; s += 1) {
    const ang = (s / samples) * Math.PI * 2;
    const sector = Math.floor((s / samples) * spokeCount);
    if (((brokenMask >> sector) & 1) === 1 && (s % 12 >= 4)) continue;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let dr = -2; dr <= 0; dr += 1) {
      const rr = radius + dr * 0.9;
      for (let dt = -1; dt <= 1; dt += 1) {
        const px = clampInt(cx + (vx * ca + wx * sa) * rr + ux0 * dt, 0, g.dimX - 1);
        const py = clampInt(cy + (vy * ca + wy * sa) * rr + uy0 * dt, 0, g.dimY - 1);
        const pz = clampInt(cz + (vz * ca + wz * sa) * rr + uz0 * dt, 0, g.dimZ - 1);
        const isTyre = dr === 0;
        const fn = isTyre ? rimIronFn : felloeOakFn;
        g.set(px, py, pz, fn(px, py, pz), isTyre ? MAT_METAL : MAT_SOLID);
      }
    }
  }
}

export function buildSplitjawOverturnedCartV3(id, ctx = {}) {
  const vs = SPLITJAW_CART_VS;
  const g = grid(104, 76, 160, vs);

  const wetMudDark = paint('plaster', 0x2c221b);
  const gullyLoam = paint('plaster', 0x423327);
  const rutSilt = paint('ashlar', 0x544436);
  const gullySlate = paint('ashlar', 0x5f666e);
  const mossStone = paint('thatch', 0x4f5d43);

  const greyOak = weatheredTimber(0x767067);
  const darkGreyOak = weatheredTimber(0x555049);
  const paleSplinter = paint('timber', 0x9b9283);
  const mudSoakedOak = paint('timber', 0x3f362d);

  const oldFelt = paint('silk', 0x6b6155);
  const patchedFelt = paint('silk', 0x524940);
  const woolFleece = paint('fur', 0xd8cfb8);
  const hempCord = paint('thatch', 0xa68b5b);

  const rustedIron = corrodedIron(0x463a35, 0x7d6b5d);
  const darkForged = paint('metal', 0x2c3036);
  const harnessBrass = paint('metal', 0xb88b3c);

  // 1. Cohesive gully slope mud banks, skid ruts & wedged scree stones (y = 0..11)
  for (let z = 0; z < 160; z += 1) {
    const zWave = Math.sin(z * 0.06) * 4;
    for (let x = 0; x < 104; x += 1) {
      const inLeftBank = x <= 42 + Math.round(zWave);
      const inFrontFurrow = z >= 122 && x >= 14 && x <= 82;
      const inRearScree = z <= 26 && x >= 12 && x <= 94;
      const inRightAnchor = (z >= 24 && z <= 36 && x >= 80) || (z >= 114 && z <= 128 && x >= 78);
      if (!inLeftBank && !inFrontFurrow && !inRearScree && !inRightAnchor) continue;

      let h = 2;
      if (inLeftBank) {
        const ridge = Math.max(0, 1 - Math.abs(x - 18) / 22);
        h = Math.max(h, 2 + Math.round(ridge * 7));
      }
      if (inRearScree) {
        h = Math.max(h, 2 + Math.round((1 - z / 26) * 5));
      }
      if (inFrontFurrow) {
        h = Math.max(h, 2 + Math.round(((z - 122) / 37) * 3));
      }
      h = clampInt(h, 1, 10);
      const patchId = (((x >> 4) + (z >> 4)) % 3);
      const fn = x < 24 ? wetMudDark : patchId === 0 ? rutSilt : gullyLoam;
      for (let y = 0; y < h; y += 1) {
        g.set(x, y, z, fn(x, y, z), MAT_SOLID);
      }
    }
  }

  // Exact span boundary contacts [104, 76, 160] (x = 0..103, y = 0..75, z = 0..159)
  g.ellipsoid(5, 4, 44, 5.2, 4.2, 7.0, gullySlate, MAT_SOLID);
  g.box(0, 0, 40, 8, 5, 48, wetMudDark, MAT_SOLID);
  g.ellipsoid(97, 4, 31, 6.2, 4.0, 5.0, gullySlate, MAT_SOLID);
  g.box(82, 0, 27, 103, 4, 35, gullySlate, MAT_SOLID);
  g.box(90, 4, 29, 98, 6, 33, mossStone, MAT_SOLID);
  g.box(16, 0, 0, 38, 4, 9, wetMudDark, MAT_SOLID);
  g.box(22, 0, 150, 42, 3, 159, wetMudDark, MAT_SOLID);

  g.box(36, 0, 24, 92, 2, 35, gullyLoam, MAT_SOLID);
  g.box(36, 0, 115, 88, 2, 126, gullyLoam, MAT_SOLID);

  // 2. Crushed left wheels & snapped spokes embedded in dark wet mud (-X side, z = 44 & z = 104)
  stampDamagedWheel(g, 16, 10, 44, 16, [0.86, 0.48, 0.08], 0b01011010, rustedIron, mudSoakedOak, paleSplinter, darkForged);
  stampDamagedWheel(g, 17, 10, 104, 16, [0.88, 0.45, -0.06], 0b10100101, rustedIron, mudSoakedOak, greyOak, darkForged);
  strand(g, [[8, 2, 40], [2, 14, 35]], paleSplinter, 1.0);
  strand(g, [[10, 3, 49], [3, 16, 54]], paleSplinter, 1.0);
  strand(g, [[9, 2, 108], [3, 13, 115]], paleSplinter, 1.0);

  // 3. Overturned grey-oak cart bed tilted onto its left side (z = 22..126)
  for (let t = 0; t <= 60; t += 1) {
    const px = 24 + t;
    const py = 10 + Math.round(t * 0.83);
    const plankCol = (Math.floor(t / 8) & 1) === 0 ? greyOak : darkGreyOak;
    g.box(px, py, 22, px, py + 2, 126, plankCol, MAT_SOLID);
  }
  for (let bz = 24; bz <= 124; bz += 25) {
    for (let t = 2; t <= 58; t += 1) {
      const px = 24 + t;
      const py = 10 + Math.round(t * 0.83);
      g.box(px - 1, py + 2, bz, px, py + 3, bz + 2, darkGreyOak, MAT_SOLID);
    }
  }
  g.clearBox(56, 36, 62, 57, 40, 92);

  for (let z = 24; z <= 122; z += 24) {
    g.box(23, 9, z, 26, 13, z + 2, rustedIron, MAT_METAL);
    g.box(82, 59, z, 85, 63, z + 2, rustedIron, MAT_METAL);
  }

  // 4. Crushed lower-left pastoral stake rail buried into left mud bank
  for (let z = 26; z <= 122; z += 16) {
    strand(g, [[24, 11, z], [9, 19, z]], mudSoakedOak, 1.2);
  }
  g.box(15, 14, 22, 17, 16, 126, mudSoakedOak, MAT_SOLID);
  g.box(9, 18, 22, 11, 20, 126, mudSoakedOak, MAT_SOLID);

  // 5. High cantilevered right pastoral side-rail peaking cleanly at y = 75 (76 cells = 1.90m!)
  for (let z = 26; z <= 122; z += 16) {
    const brokenTop = z >= 58 && z <= 88;
    strand(g, [[84, 61, z], [brokenTop ? 74 : 69, brokenTop ? 68 : 74, z]], greyOak, 1.2);
  }
  g.box(75, 66, 22, 78, 69, 126, greyOak, MAT_SOLID);
  g.box(68, 72, 22, 71, 75, 62, darkGreyOak, MAT_SOLID);
  g.box(68, 72, 88, 71, 75, 126, darkGreyOak, MAT_SOLID);
  strand(g, [[70, 74, 62], [73, 71, 70]], paleSplinter, 1.0);

  // 6. Front & rear bolsters, forged iron axles (z = 30 & z = 118), and upper cantilevered damaged wheels
  strand(g, [[25, 10, 29], [88, 4, 30]], darkGreyOak, 2.0);
  strand(g, [[82, 58, 29], [91, 4, 31]], darkGreyOak, 1.9);
  strand(g, [[25, 10, 119], [84, 4, 120]], darkGreyOak, 2.0);
  strand(g, [[82, 58, 119], [84, 4, 120]], darkGreyOak, 1.9);

  strand(g, [[18, 9, 30], [64, 45, 30]], darkForged, 1.6, MAT_METAL);
  strand(g, [[18, 9, 118], [64, 45, 118]], darkForged, 1.6, MAT_METAL);
  stampDamagedWheel(g, 52, 53, 29, 15, [-0.62, 0.78, -0.05], 0b00101101, rustedIron, greyOak, paleSplinter, darkForged);
  stampDamagedWheel(g, 53, 53, 119, 15, [-0.62, 0.78, 0.05], 0b01010010, rustedIron, greyOak, paleSplinter, darkForged);

  // 7. Rear rail (-Z, z = 19..22) with nailed upper half of weathered felt tarp
  for (let t = 8; t <= 54; t += 1) {
    const rx = 24 + t;
    const ryTop = 14 + Math.round(t * 0.83);
    const tearDrop = 10 + Math.round(Math.sin(t * 0.25) * 3);
    const fn = (Math.floor(t / 10) & 1) === 0 ? oldFelt : patchedFelt;
    g.box(rx, Math.max(8, ryTop - tearDrop), 20, rx, ryTop, 22, fn, MAT_SOLID);
    if (t % 8 === 0) {
      g.box(rx, ryTop - 1, 19, rx + 1, ryTop, 21, rustedIron, MAT_METAL);
    }
  }
  strand(g, [[28, 3, 2], [44, 12, 22]], mudSoakedOak, 1.6);

  // 8. Twisted front grey-oak draft shafts (z = 124..158), harness cord, brass buckle & spilled wool bale
  strand(g, [[30, 14, 124], [26, 7, 144], [25, 3, 158]], greyOak, 1.8);
  strand(g, [[62, 40, 124], [46, 18, 145], [37, 4, 157]], darkGreyOak, 1.8);
  strand(g, [[27, 6, 146], [45, 17, 146]], hempCord, 1.2);
  g.box(34, 10, 145, 37, 13, 148, harnessBrass, MAT_METAL);

  g.ellipsoid(21, 9, 13, 8.0, 5.8, 6.5, woolFleece, MAT_SOLID);
  g.box(19, 4, 7, 22, 15, 19, hempCord, MAT_SOLID);

  // Carve & enforce the clear 1-person hiding cavity under the tilted cart bed (x = 44..90, z = 38..112)
  for (let x = 44; x <= 90; x += 1) {
    const roofBottomY = 10 + Math.round(Math.min(60, x - 24) * 0.83) - 2;
    const ceilY = Math.min(48, roofBottomY);
    if (ceilY > 2) {
      g.clearBox(x, 2, 38, x, ceilY, 112);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx, {
    clothParts: SPLITJAW_CART_CLOTH_PARTS,
  });
}

// ============================================================================
// 2. qst_white_falcon_dry_hold (白隼号底舱盖, 2.205m x 1.200m x 2.400m)
// ============================================================================

export const WHITE_FALCON_HOLD_VS = 0.015;
export const WHITE_FALCON_HOLD_SPAN = Object.freeze([147, 80, 160]);

export const WHITE_FALCON_FURNISHING_META = Object.freeze({
  role: 'storage',
  functionalSlotType: 'storage_chest',
  interactionType: 'store',
  footprintW: 2,
  footprintD: 3,
  heightM: 1.2,
  motionClearanceM: 0.36,
  requiresFrontAccessClearance: true,
  articulations: Object.freeze([
    Object.freeze({
      node: 'hatch_lid',
      type: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, 0.81, -0.96]),
      angle: -1.45,
      damping: 10,
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 6,
    lockable: true,
    locked: false,
    lootTags: Object.freeze(['contraband', 'grain', 'root']),
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hatch_lid',
      part: 'hatch_lid',
      actionId: 'store',
      actorAnchor: 'feet',
      labelZh: '掀开底舱盖',
      exitLabelZh: '合上底舱盖',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.58 }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.36 }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.68 }),
        yaw: Math.PI,
      }),
    }),
  ]),
});

function sculptWhiteFalconHoldParts() {
  const vs = WHITE_FALCON_HOLD_VS;
  const bodyGrid = grid(150, 82, 164, vs);
  const lidGrid = grid(150, 82, 164, vs);

  const brinedOak = weatheredTimber(0x3f2d21);
  const dampBilgeWood = paint('timber', 0x2d1f17);
  const deckTeak = paint('timber', 0x5b4230);
  const hatchTimber = weatheredTimber(0x634835);
  const pitchCaulk = paint('plaster', 0x1e1815);

  const saltIron = corrodedIron(0x473c37, 0xcfd8d3);
  const verdigrisBand = corrodedIron(0x3a4a46, 0x9bb3aa);
  const marineBrass = paint('metal', 0xc9973e);
  const tarnishedBrass = paint('metal', 0x8f6724);

  const goldenStraw = paint('thatch', 0xdab558);
  const dryChaff = paint('thatch', 0xb68d3a);
  const darkHoldSoil = paint('plaster', 0x35251a);
  const dampClod = paint('ashlar', 0x483324);
  const freshRoot = paint('silk', 0xe5dcc4);
  const sproutRoot = paint('silk', 0x9cb878);

  // --- PART A: Stationary Quay Base, Stepping Ledge, Coaming, Salt-Eaten Iron Bands & Rooted Soil (`coaming_body`) ---
  bodyGrid.box(1, 0, 2, 147, 7, 161, dampBilgeWood, MAT_SOLID);
  for (let px = 5; px <= 129; px += 18) {
    bodyGrid.box(px, 7, 4, px + 14, 8, 159, deckTeak, MAT_SOLID);
    bodyGrid.box(px + 15, 7, 4, px + 17, 8, 159, pitchCaulk, MAT_SOLID);
  }

  // Near-side (+Z, z = 124..161) stepping foothold ledge (`留出近侧落脚处`)
  bodyGrid.box(6, 8, 124, 142, 17, 159, brinedOak, MAT_SOLID);
  for (let sx = 10; sx <= 130; sx += 16) {
    bodyGrid.box(sx, 17, 126, sx + 13, 18, 157, deckTeak, MAT_SOLID);
  }
  bodyGrid.box(8, 16, 157, 140, 18, 159, saltIron, MAT_METAL);
  for (const cx of [10, 138]) {
    bodyGrid.box(cx - 3, 2, 155, cx + 3, 18, 161, saltIron, MAT_METAL);
  }

  // Far (-Z) anchor beam & fixed lower hinge blocks reaching z = 2
  bodyGrid.box(8, 2, 2, 140, 16, 16, dampBilgeWood, MAT_SOLID);
  for (const hx of [38, 110]) {
    bodyGrid.box(hx - 6, 8, 4, hx + 6, 54, 20, brinedOak, MAT_SOLID);
    bodyGrid.box(hx - 5, 44, 12, hx + 5, 55, 21, saltIron, MAT_METAL);
  }
  bodyGrid.box(1, 0, 16, 11, 15, 130, dampBilgeWood, MAT_SOLID);
  bodyGrid.box(137, 0, 16, 147, 15, 130, dampBilgeWood, MAT_SOLID);

  // Damp dark ship-timber coaming walls (x = 12..136, z = 14..124, y = 8..52)
  bodyGrid.box(12, 8, 14, 136, 52, 26, brinedOak, MAT_SOLID);
  bodyGrid.box(12, 8, 112, 136, 52, 124, brinedOak, MAT_SOLID);
  bodyGrid.box(12, 8, 26, 24, 52, 112, brinedOak, MAT_SOLID);
  bodyGrid.box(124, 8, 26, 136, 52, 112, brinedOak, MAT_SOLID);

  // Recessed grooves & 3 tiers of salt-corroded iron bands (`盐蚀的铁箍嵌进湿木`)
  for (const [by, bandFn] of [[18, saltIron], [31, verdigrisBand], [44, saltIron]]) {
    bodyGrid.clearBox(12, by - 1, 14, 136, by + 3, 15);
    bodyGrid.clearBox(12, by - 1, 123, 136, by + 3, 124);
    bodyGrid.clearBox(12, by - 1, 14, 13, by + 3, 124);
    bodyGrid.clearBox(135, by - 1, 14, 136, by + 3, 124);

    bodyGrid.box(12, by, 14, 136, by + 2, 16, bandFn, MAT_METAL);
    bodyGrid.box(12, by, 122, 136, by + 2, 124, bandFn, MAT_METAL);
    bodyGrid.box(12, by, 14, 14, by + 2, 124, bandFn, MAT_METAL);
    bodyGrid.box(134, by, 14, 136, by + 2, 124, bandFn, MAT_METAL);

    for (const [cx, cz] of [[12, 14], [133, 14], [12, 121], [133, 121]]) {
      bodyGrid.box(cx - 1, by - 1, cz - 1, cx + 4, by + 3, cz + 4, saltIron, MAT_METAL);
    }
  }

  // Interior hold soil bed & clods with fresh pale rootlets (`盖下的泥土仍带着新根`)
  bodyGrid.box(24, 8, 26, 124, 22, 112, darkHoldSoil, MAT_SOLID);
  for (const [mx, my, mz, rx, ry, rz] of [
    [48, 23, 50, 15, 6, 14],
    [84, 24, 64, 18, 7, 16],
    [102, 22, 86, 14, 5, 13],
    [54, 23, 88, 16, 6, 13],
  ]) {
    bodyGrid.ellipsoid(mx, my, mz, rx, ry, rz, dampClod, MAT_SOLID);
  }
  const rootPaths = [
    [[46, 26, 48], [50, 34, 52], [54, 38, 50]],
    [[80, 28, 62], [76, 35, 66], [72, 39, 63]],
    [[88, 27, 65], [92, 34, 61], [96, 38, 64]],
    [[100, 25, 85], [96, 32, 88], [93, 36, 91]],
    [[56, 26, 87], [60, 33, 91], [58, 37, 95]],
  ];
  for (let i = 0; i < rootPaths.length; i += 1) {
    strand(bodyGrid, rootPaths[i], i % 2 === 0 ? freshRoot : sproutRoot, 1.0, MAT_SOLID);
  }

  // Dry golden wheat straw wisps wedged into the coaming hatch seams (`舱缝里夹着干麦秆`)
  const strawWisps = [
    [[28, 51, 120], [24, 52, 130]],
    [[60, 51, 120], [63, 50, 131]],
    [[96, 51, 120], [93, 52, 130]],
    [[118, 51, 120], [122, 50, 129]],
    [[16, 51, 54], [7, 50, 51]],
    [[16, 51, 88], [6, 52, 91]],
    [[132, 51, 46], [141, 50, 43]],
    [[132, 51, 96], [142, 51, 99]],
  ];
  for (let i = 0; i < strawWisps.length; i += 1) {
    strand(bodyGrid, strawWisps[i], i % 2 === 0 ? goldenStraw : dryChaff, 0.9, MAT_SOLID);
  }

  // --- PART B: Co-Axially Hinged Cambered Timber Lid & Heavy Brass Lifting Loop (`hatch_lid`) ---
  for (let x = 14; x <= 134; x += 1) {
    const arch = Math.round(Math.sin(((x - 14) / 120) * Math.PI) * 4);
    const yTop = 60 + arch;
    const onSeam = (x - 14) % 16 === 0;
    const col = onSeam ? pitchCaulk : hatchTimber;
    lidGrid.box(x, 52, 16, x, yTop, 124, col, MAT_SOLID);
    for (const bz of [24, 68, 112]) {
      lidGrid.box(x, yTop, bz, x, yTop + 2, bz + 2, deckTeak, MAT_SOLID);
    }
  }

  strand(lidGrid, [[44, 62, 114], [47, 64, 126]], goldenStraw, 0.9, MAT_SOLID);
  strand(lidGrid, [[104, 61, 115], [100, 63, 126]], dryChaff, 0.9, MAT_SOLID);

  for (const hx of [38, 110]) {
    lidGrid.box(hx - 4, 53, 15, hx + 4, 66, 116, saltIron, MAT_METAL);
    lidGrid.ellipsoid(hx, 54, 18, 4.5, 3.8, 3.8, saltIron, MAT_METAL);
  }
  lidGrid.box(32, 53, 17, 116, 55, 19, saltIron, MAT_METAL);

  lidGrid.box(63, 62, 98, 85, 67, 116, tarnishedBrass, MAT_METAL);
  lidGrid.box(66, 66, 101, 82, 69, 113, marineBrass, MAT_METAL);
  lidGrid.box(71, 68, 104, 77, 73, 110, tarnishedBrass, MAT_METAL);
  strand(
    lidGrid,
    [
      [71, 70, 107],
      [63, 73, 108],
      [63, 78, 109],
      [74, 78, 109],
      [85, 78, 109],
      [85, 73, 108],
      [77, 70, 107],
    ],
    marineBrass,
    1.6,
    MAT_METAL
  );
  lidGrid.clearBox(0, 80, 0, 149, 81, 163);
  lidGrid.box(69, 78, 108, 79, 79, 110, marineBrass, MAT_METAL);

  bodyGrid.pruneFloatingVoxels({ policy: 'ground' });

  const fullGrid = grid(150, 82, 164, vs);
  for (let i = 0; i < bodyGrid.cells.length; i += 1) {
    if (bodyGrid.cells[i]) fullGrid.cells[i] = bodyGrid.cells[i];
    if (lidGrid.cells[i]) fullGrid.cells[i] = lidGrid.cells[i];
  }
  fullGrid.pruneFloatingVoxels({ policy: 'ground' });

  return { bodyGrid, lidGrid, fullGrid };
}

export function buildWhiteFalconDryHoldV3(id, ctx = {}) {
  const vs = WHITE_FALCON_HOLD_VS;
  const { bodyGrid, lidGrid, fullGrid } = sculptWhiteFalconHoldParts();

  if ('lodLevel' in ctx) {
    return finish(id, fullGrid, ctx);
  }

  const fullHandle = finish(id, fullGrid, ctx);
  const fullOcc = measureOccupiedVoxelBounds(fullGrid);
  const fullOffX = -((fullOcc.minX + fullOcc.maxX + 1) * 0.5) * vs;
  const fullOffY = -(fullOcc.minY * vs);
  const fullOffZ = -((fullOcc.minZ + fullOcc.maxZ + 1) * 0.5) * vs;

  const buildPartChild = (partName, partGrid, roughness, metalness) => {
    const occ = measureOccupiedVoxelBounds(partGrid);
    const partOffX = -((occ.minX + occ.maxX + 1) * 0.5) * vs;
    const partOffY = -(occ.minY * vs);
    const partOffZ = -((occ.minZ + occ.maxZ + 1) * 0.5) * vs;
    const meshed = partGrid.meshWithBakedAO({
      lodStep: 1,
      pivotOrigin: 'feet_bottom_center',
    });
    const geometry = mergeShiftedBuffers(
      meshed.buffers,
      fullOffX - partOffX,
      fullOffY - partOffY,
      fullOffZ - partOffZ
    );
    return {
      name: partName,
      geometry,
      position: { x: 0, y: 0, z: 0 },
      material: { roughness, metalness },
    };
  };

  const children = [
    buildPartChild('coaming_body', bodyGrid, 0.85, 0.14),
    buildPartChild('hatch_lid', lidGrid, 0.74, 0.28),
  ];

  let disposed = false;
  return {
    ...fullHandle,
    object3D: {
      isObject3D: true,
      type: 'Group',
      name: id,
      assetId: id,
      craftTier: MASTER,
      pivotOrigin: 'feet_bottom_center',
      bounds: fullHandle.bounds,
      children,
      stats: fullHandle.stats,
      userData: fullHandle.object3D.userData,
      disposed: false,
      dispose() {
        this.disposed = true;
        children.length = 0;
      },
    },
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      children.length = 0;
      fullHandle.dispose();
    },
  };
}

export function buildContractBudgetFallback(id, dimsMeters, primaryHex, secondaryHex, metalHex) {
  const [w, h, d] = dimsMeters;
  const vs = 0.1;
  const nx = Math.max(6, Math.round(w / vs));
  const ny = Math.max(6, Math.round(h / vs));
  const nz = Math.max(6, Math.round(d / vs));
  const g = grid(nx, ny, nz, vs);
  g.box(0, 0, 0, nx - 1, Math.max(1, Math.floor(ny * 0.35)), nz - 1, primaryHex, MAT_SOLID);
  g.box(1, Math.floor(ny * 0.35), 1, nx - 2, ny - 2, nz - 2, secondaryHex, MAT_SOLID);
  g.box(2, ny - 2, 2, nx - 3, ny - 1, nz - 3, metalHex, MAT_METAL);
  return buildCraftAssetHandle(id, g, { lodLevel: 0 });
}
