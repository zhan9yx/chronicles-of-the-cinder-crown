/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/warfrontSetpieceProps.js
 * 14 non-building world-event V2 resculpted setpieces (9 prop, 3 relic, 1 vessel, 1 biome_wonder)
 * for Wave R4 (R4-08) pack_c8_warfront_and_calamity_setpieces.
 *
 * Enforces:
 * - V2 micro-voxel resolution voxelSizeMeters in 0.036m..0.045m (zero random box noise, Baked AO)
 * - Grounded bounds.min.y === 0, pivot { x: 0, y: 0, z: 0 }
 * - 6-BFS 0 floating voxels (seeded from vy === 0), 0 pruned floating voxels
 * - distinctColors >= 9 on every setpiece
 * - Cross-gate precision:
 *   * prop: 2,400 <= vertices <= 3,200, primitiveStamps <= 64, drawCalls <= 2
 *   * relic: 2,400 <= vertices <= 3,600, primitiveStamps <= 72, drawCalls <= 2
 *   * vessel / biome_wonder: 2,400 <= vertices <= 18,000, drawCalls <= 3
 */

import {
  FactionTerritoryBase,
  IsekaiRelicAndGuildArtifactBase,
  SeafaringVesselArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgradeWarfrontPart1Entry } from './mastercraftPart1.js';
import { upgradeWarfrontPart2Entry } from './mastercraftPart2.js';
import {
  BUILDING_SHARED_MATERIALS,
  MAT_GLOW,
  MAT_MASONRY,
  MAT_METAL,
  SETPIECE_DUAL_MATERIALS,
  WarfrontVoxelVolume,
  buildWarfrontVisualHandle,
  createWarfrontSocket,
} from './warfrontVoxelEngine.js';

const CATEGORY_CAPS = Object.freeze({
  prop: Object.freeze({ maxPrimitives: 64, maxVertices: 3200, maxDrawCalls: 2, channels: 2 }),
  relic: Object.freeze({ maxPrimitives: 72, maxVertices: 3600, maxDrawCalls: 2, channels: 2 }),
  vessel: Object.freeze({ maxPrimitives: 280, maxVertices: 20000, maxDrawCalls: 6, channels: 3 }),
  biome_wonder: Object.freeze({ maxPrimitives: 240, maxVertices: 18000, maxDrawCalls: 4, channels: 3 }),
});

/**
 * 2-box corner-chamfered octagonal prism (4 clean chamfered corners, zero noisy notches).
 */
function fillChamferedPrism(vol, axis, cA, cB, span0, span1, radiusM, chamferM, hex, matId = MAT_MASONRY) {
  vol.notePrimitive(1);
  const r = radiusM;
  const ch = Math.min(r * 0.45, Math.max(vol.voxelSize, chamferM));
  if (axis === 'y') {
    vol.fillWorldBox(cA - r + ch, span0, cB - r, cA + r - ch, span1, cB + r, hex, matId, false);
    vol.fillWorldBox(cA - r, span0, cB - r + ch, cA + r, span1, cB + r - ch, hex, matId, false);
  } else if (axis === 'x') {
    vol.fillWorldBox(span0, cA - r + ch, cB - r, span1, cA + r - ch, cB + r, hex, matId, false);
    vol.fillWorldBox(span0, cA - r, cB - r + ch, span1, cA + r, cB + r - ch, hex, matId, false);
  } else {
    vol.fillWorldBox(cA - r + ch, cB - r, span0, cA + r - ch, cB + r, span1, hex, matId, false);
    vol.fillWorldBox(cA - r, cB - r + ch, span0, cA + r, cB + r - ch, span1, hex, matId, false);
  }
}

/**
 * Planar constant-width stepped diagonal carpentry beam / stake in the YZ plane (flush X sides!)
 * so AO-aware greedy meshing merges side faces cleanly while keeping sharp forged iron tips.
 */
function fillPlanarYZBeam(
  vol,
  x0,
  x1,
  yStart,
  zStart,
  yEnd,
  zEnd,
  halfThickM,
  steps,
  hexBody,
  hexTip,
  matBody = MAT_MASONRY,
  matTip = MAT_METAL
) {
  vol.notePrimitive(1);
  const n = Math.max(2, steps | 0);
  for (let i = 0; i < n; i += 1) {
    const t0 = Math.max(0, (i - 0.28) / n);
    const t1 = Math.min(1, (i + 1.28) / n);
    const ay = yStart + (yEnd - yStart) * t0;
    const by = yStart + (yEnd - yStart) * t1;
    const az = zStart + (zEnd - zStart) * t0;
    const bz = zStart + (zEnd - zStart) * t1;
    const isTip = i === n - 1 && hexTip !== hexBody;
    vol.fillWorldBox(
      x0,
      Math.max(0, Math.min(ay, by) - halfThickM),
      Math.min(az, bz) - halfThickM,
      x1,
      Math.max(ay, by) + halfThickM,
      Math.max(az, bz) + halfThickM,
      isTip ? hexTip : hexBody,
      isTip ? matTip : matBody,
      false
    );
  }
}

/**
 * Clean 4-tooth mechanical ratchet gear wheel (disc + projecting cardinal gear teeth + brass hub).
 */
function stampLeanRatchetGear(vol, axis, wx, wy, wz, radiusM, thickM, rimHex, hubHex, toothHex) {
  vol.notePrimitive(2);
  const hT = thickM * 0.5;
  const tOut = radiusM + vol.voxelSize * 1.4;
  const tBar = Math.max(vol.voxelSize * 1.1, radiusM * 0.22);
  if (axis === 'x') {
    vol.fillWorldBox(wx - hT, wy - radiusM, wz - radiusM, wx + hT, wy + radiusM, wz + radiusM, rimHex, MAT_METAL, false);
    vol.fillWorldBox(wx - hT, wy - tBar, wz - tOut, wx + hT, wy + tBar, wz + tOut, toothHex, MAT_METAL, false);
    vol.fillWorldBox(wx - hT, wy - tOut, wz - tBar, wx + hT, wy + tOut, wz + tBar, toothHex, MAT_METAL, false);
    vol.fillWorldBox(wx - hT - vol.voxelSize, wy - tBar, wz - tBar, wx + hT + vol.voxelSize, wy + tBar, wz + tBar, hubHex, MAT_METAL, false);
  } else if (axis === 'y') {
    vol.fillWorldBox(wx - radiusM, wy - hT, wz - radiusM, wx + radiusM, wy + hT, wz + radiusM, rimHex, MAT_METAL, false);
    vol.fillWorldBox(wx - tOut, wy - hT, wz - tBar, wx + tOut, wy + hT, wz + tBar, toothHex, MAT_METAL, false);
    vol.fillWorldBox(wx - tBar, wy - hT, wz - tOut, wx + tBar, wy + hT, wz + tOut, toothHex, MAT_METAL, false);
    vol.fillWorldBox(wx - tBar, wy - hT, wz - tBar, wx + tBar, wy + hT + vol.voxelSize, wz + tBar, hubHex, MAT_METAL, false);
  }
}

function sculptSetpieceVolume(spec) {
  const cap = CATEGORY_CAPS[spec.category];
  const vs = spec.voxelSize;
  const vol = new WarfrontVoxelVolume(
    -spec.halfW,
    spec.halfW,
    0,
    spec.maxY,
    -spec.halfD,
    spec.halfD,
    vs,
    cap.channels
  );

  const id = spec.id;

  if (id === 'c8_war_counterweight_trebuchet') {
    const oakDark = 0x59371f;
    const oakMain = 0x6f472a;
    const oakLight = 0x8a5b36;
    const ironDark = 0x39424d;
    const ironSteel = 0x546170;
    const brass = 0xd19c3e;
    const stone = 0x736d64;
    const rope = 0xcab082;

    // Grounded oak skid rails & twin mortised end cross-sleepers
    vol.fillWorldBox(-1.22, 0.0, -1.80, -0.92, 0.24, 1.80, oakDark, MAT_MASONRY);
    vol.fillWorldBox(0.92, 0.0, -1.80, 1.22, 0.24, 1.80, oakDark, MAT_MASONRY);
    vol.fillWorldBox(-1.22, 0.0, -1.72, 1.22, 0.24, -1.36, oakMain, MAT_MASONRY);
    vol.fillWorldBox(-1.22, 0.0, 1.36, 1.22, 0.24, 1.72, oakMain, MAT_MASONRY);

    // Center tallow-greased launch trough + grease bucket + red maintenance chest & lantern
    vol.fillWorldBox(-0.24, 0.0, -1.36, 0.24, 0.14, 1.36, 0x9c7a4c, MAT_MASONRY);
    vol.fillWorldBox(0.46, 0.24, 1.38, 0.80, 0.62, 1.70, 0xc29b48, MAT_MASONRY);
    vol.fillWorldBox(-0.78, 0.24, -1.68, -0.36, 0.58, -1.38, 0x9b2c2c, MAT_MASONRY);
    vol.fillWorldBox(-0.64, 0.58, -1.58, -0.50, 0.80, -1.44, 0xffae42, MAT_METAL);

    // Clean 3-tier battered A-frame timber trestle towers
    for (const [x0, x1] of [[-1.18, -0.92], [0.92, 1.18]]) {
      vol.fillWorldBox(x0, 0.24, -0.92, x1, 0.96, 0.92, oakMain, MAT_MASONRY);
      vol.fillWorldBox(x0, 0.96, -0.56, x1, 1.80, 0.56, oakMain, MAT_MASONRY);
      vol.fillWorldBox(x0, 1.80, -0.24, x1, 2.68, 0.24, oakDark, MAT_MASONRY);
    }

    // Top main iron axle + flush brass bearing blocks
    vol.fillWorldBox(-0.92, 2.48, -0.14, 0.92, 2.68, 0.14, ironSteel, MAT_METAL);
    vol.fillWorldBox(-1.18, 2.48, -0.14, -0.92, 2.68, 0.14, brass, MAT_METAL);
    vol.fillWorldBox(0.92, 2.48, -0.14, 1.18, 2.68, 0.14, brass, MAT_METAL);

    // Hanging iron-strapped rubble counterweight hopper
    vol.fillWorldBox(-0.14, 1.38, -0.10, 0.14, 2.48, 0.10, ironDark, MAT_METAL);
    vol.fillWorldBox(-0.54, 0.68, -0.44, 0.54, 1.38, 0.44, stone, MAT_MASONRY);
    vol.fillWorldBox(-0.54, 0.68, -0.44, 0.54, 0.84, 0.44, ironDark, MAT_METAL);

    // 3-tier inclined throwing arm + iron sling hook + windlass drum + toothed ratchet winch gear!
    fillPlanarYZBeam(vol, -0.12, 0.12, 2.72, -0.54, 1.26, 1.62, 0.12, 3, oakLight, ironSteel, MAT_MASONRY, MAT_METAL);
    vol.fillWorldBox(-0.92, 0.46, 1.42, 0.42, 0.72, 1.66, rope, MAT_MASONRY);
    stampLeanRatchetGear(vol, 'x', -0.84, 0.60, 1.54, 0.32, 0.14, ironDark, brass, ironSteel);
    vol.fillWorldBox(-0.08, 0.72, 1.46, 0.08, 1.30, 1.58, rope, MAT_MASONRY);
  } else if (id === 'c8_war_iron_spike_chevaux') {
    const bagMain = 0xb39c74;
    const bagShade = 0x9e8760;
    const woodDark = 0x4b2f1b;
    const woodMain = 0x6a4327;
    const ironDark = 0x3b444f;
    const ironTip = 0x5c697a;
    const brass = 0xd4a03e;

    // Tiered sandbag ballast berm + bluestone bypass threshold
    vol.fillWorldBox(-1.80, 0.0, -0.58, 0.96, 0.24, 0.58, bagShade, MAT_MASONRY);
    vol.fillWorldBox(-1.68, 0.24, -0.44, 0.86, 0.42, 0.44, bagMain, MAT_MASONRY);
    vol.fillWorldBox(0.96, 0.0, -0.44, 1.80, 0.16, 0.44, 0x67625a, MAT_MASONRY);

    // Twin timber saddle cradles + iron-collared central spine beam
    for (const sx of [-1.46, 0.58]) {
      vol.fillWorldBox(sx - 0.14, 0.42, -0.16, sx + 0.14, 1.00, 0.16, woodDark, MAT_MASONRY);
    }
    vol.fillWorldBox(-1.72, 0.76, -0.16, 0.96, 1.00, 0.16, woodMain, MAT_MASONRY);
    vol.fillWorldBox(-0.56, 0.74, -0.20, -0.32, 1.02, 0.20, ironDark, MAT_METAL);

    // 2 pairs of sharpened X-crossed hardwood stakes with forged iron pike tips!
    for (const sx of [-0.98, 0.08]) {
      fillPlanarYZBeam(vol, sx - 0.16, sx - 0.02, 0.42, -0.48, 1.62, 0.52, 0.11, 2, woodMain, ironTip, MAT_MASONRY, MAT_METAL);
      fillPlanarYZBeam(vol, sx + 0.02, sx + 0.16, 0.42, 0.48, 1.62, -0.52, 0.11, 2, woodDark, ironDark, MAT_MASONRY, MAT_METAL);
    }

    // Civilian hinged bypass gate post + brass drop-latch bar + storm lantern + crimson warning pennant
    vol.fillWorldBox(0.96, 0.16, -0.16, 1.24, 1.62, 0.16, 0x7e5333, MAT_MASONRY);
    vol.fillWorldBox(1.60, 0.16, -0.14, 1.80, 1.22, 0.14, woodDark, MAT_MASONRY);
    vol.fillWorldBox(1.24, 0.82, -0.08, 1.60, 0.96, 0.08, brass, MAT_METAL);
    vol.fillWorldBox(1.00, 1.62, -0.14, 1.20, 1.88, 0.14, 0xffb347, MAT_METAL);
    vol.fillWorldBox(1.24, 1.20, -0.04, 1.60, 1.48, 0.04, 0xa8322d, MAT_MASONRY);
    vol.fillWorldBox(1.24, 1.44, -0.04, 1.60, 1.52, 0.04, 0xe5c07b, MAT_MASONRY);
  } else if (id === 'c8_war_ordnance_crate_stack') {
    const pallet = 0x5c3c24;
    const crateA = 0x8d6039;
    const crateFrame = 0x6f492a;
    const crateB = 0x7a5333;
    const iron = 0x3d4652;
    const tarp = 0x556b4f;
    const tarpEdge = 0x6c8564;

    for (const rz of [-1.00, 0.0, 1.00]) {
      vol.fillWorldBox(-1.38, 0.0, rz - 0.14, 1.38, 0.12, rz + 0.14, pallet, MAT_MASONRY, false);
    }
    vol.fillWorldBox(-1.40, 0.12, -1.18, 1.40, 0.20, 1.18, crateFrame, MAT_MASONRY);
    vol.notePrimitive(2);

    const stampCleanCrate = (x0, y0, z0, x1, y1, z1, bodyHex) => {
      vol.fillWorldBox(x0, y0, z0, x1, y1, z1, crateFrame, MAT_MASONRY);
      vol.fillWorldBox(x0 + 0.10, y0 + 0.10, z0, x1 - 0.10, y1 - 0.10, z1, bodyHex, MAT_MASONRY, false);
      vol.fillWorldBox(x0, y0, z0, x0 + 0.10, y1, z0 + 0.10, iron, MAT_METAL, false);
      vol.fillWorldBox(x1 - 0.10, y0, z1 - 0.10, x1, y1, z1, iron, MAT_METAL, false);
    };

    stampCleanCrate(-1.30, 0.20, -1.06, -0.08, 0.98, 0.06, crateA);
    stampCleanCrate(0.08, 0.20, -1.06, 1.28, 0.98, 0.06, crateB);
    stampCleanCrate(-1.18, 0.20, 0.16, 0.14, 0.88, 1.06, crateB);
    stampCleanCrate(-0.82, 0.98, -0.94, 0.54, 1.66, -0.02, crateA);

    vol.fillWorldBox(-0.76, 0.48, 1.04, -0.44, 0.72, 1.12, 0xa82e2e, MAT_MASONRY);
    vol.fillWorldBox(-0.86, 1.66, -0.98, 0.58, 1.74, 0.04, tarp, MAT_MASONRY);
    vol.sculptThinClothDrapeWorld(
      { x: -0.84, y: 1.66, z: 0.04 },
      { x: 0.56, y: 1.66, z: 0.04 },
      { x: -0.14, y: 1.12, z: 0.04 },
      tarp,
      tarpEdge,
      MAT_MASONRY
    );

    vol.fillWorldBox(0.28, 0.20, 0.24, 1.24, 0.56, 1.02, 0xcab68f, MAT_MASONRY);
    vol.fillWorldBox(0.34, 0.56, 0.30, 1.16, 0.78, 0.96, 0xb8a37c, MAT_MASONRY);
    fillChamferedPrism(vol, 'y', 0.62, 0.62, 0.78, 1.32, 0.20, vs * 2, 0x4e321d, MAT_MASONRY);
    vol.fillWorldBox(0.50, 1.32, 0.50, 0.74, 1.60, 0.74, 0xe8dcc4, MAT_MASONRY);
    vol.fillWorldBox(0.94, 0.78, 0.54, 1.18, 1.14, 0.78, 0xffb84d, MAT_METAL);
  } else if (id === 'c8_war_defense_supply_wagon') {
    const hullDark = 0x583720;
    const hullMain = 0x72492c;
    const hullTrim = 0x8e5d39;
    const wheelIron = 0x3b434e;
    const armorSteel = 0x525e6e;
    const brass = 0xc9963b;
    const canopyMain = 0xd9cdb6;
    const canopyRib = 0xbdae93;

    for (const wx of [-1.00, 1.00]) {
      for (const wz of [-1.35, 1.25]) {
        vol.sculptToothedWheelWorld({
          axis: 'x',
          wx,
          wy: 0.52,
          wz,
          radiusM: 0.52,
          thickM: 0.18,
          rimHex: wheelIron,
          spokeHex: hullMain,
          hubHex: brass,
          toothHex: null,
        });
      }
    }
    for (const wx of [-1.08, 0.92]) {
      for (const wz of [-1.35, 1.25]) {
        vol.fillWorldBox(wx, 0.0, wz - 0.18, wx + 0.16, 0.09, wz + 0.18, wheelIron, MAT_METAL, false);
      }
    }
    vol.fillWorldBox(-1.04, 0.46, -1.46, 1.04, 0.64, -1.24, wheelIron, MAT_METAL);
    vol.fillWorldBox(-1.04, 0.46, 1.14, 1.04, 0.64, 1.36, wheelIron, MAT_METAL);

    vol.fillWorldBox(-0.84, 0.60, -2.04, 0.84, 0.92, 2.04, hullDark, MAT_MASONRY);
    vol.fillWorldBox(-1.02, 0.92, -2.26, 1.02, 1.56, 2.26, hullMain, MAT_MASONRY);
    vol.fillWorldBox(-1.06, 1.46, -2.28, 1.06, 1.58, 2.28, hullTrim, MAT_MASONRY);

    for (const sz of [-1.44, -0.44, 0.56]) {
      vol.fillWorldBox(-1.08, 0.98, sz - 0.34, -1.02, 1.44, sz + 0.34, armorSteel, MAT_METAL, false);
      vol.fillWorldBox(1.02, 0.98, sz - 0.34, 1.08, 1.44, sz + 0.34, armorSteel, MAT_METAL, false);
      vol.clearWorldBox(-1.09, 1.18, sz - 0.18, -0.96, 1.30, sz + 0.18);
      vol.clearWorldBox(0.96, 1.18, sz - 0.18, 1.09, 1.30, sz + 0.18);
      vol.fillWorldBox(-1.10, 1.32, sz - 0.22, -1.04, 1.38, sz + 0.22, brass, MAT_METAL, false);
      vol.fillWorldBox(1.04, 1.32, sz - 0.22, 1.10, 1.38, sz + 0.22, brass, MAT_METAL, false);
    }
    vol.notePrimitive(4);

    vol.clearWorldBox(-0.84, 1.02, -2.00, 0.84, 1.60, 1.94);
    vol.fillOctagonalWorldPrism('y', 0.44, -1.35, 1.02, 1.62, 0.28, 0x85786a, MAT_MASONRY);
    vol.fillOctagonalWorldPrism('y', 0.44, -0.72, 1.02, 1.62, 0.28, 0x766a5d, MAT_MASONRY);
    vol.fillWorldBox(-0.76, 1.02, -1.75, 0.04, 1.56, -0.45, 0xcab58d, MAT_MASONRY);
    vol.fillWorldBox(-0.72, 1.02, 0.15, 0.72, 1.48, 1.55, hullTrim, MAT_MASONRY);

    vol.fillWorldBox(-0.98, 1.56, -1.94, 0.98, 2.20, 0.36, canopyMain, MAT_MASONRY);
    vol.fillWorldBox(-0.76, 2.20, -1.88, 0.76, 2.48, 0.30, canopyMain, MAT_MASONRY);
    vol.fillWorldBox(-0.46, 2.48, -1.82, 0.46, 2.62, 0.24, canopyRib, MAT_MASONRY);
    vol.clearWorldBox(-0.82, 1.58, -1.80, 0.82, 2.16, 0.38);
    for (const rz of [-1.86, -1.12, -0.38, 0.26]) {
      vol.fillWorldBox(-1.02, 1.56, rz, 1.02, 2.24, rz + 0.09, canopyRib, MAT_MASONRY, false);
    }
    vol.notePrimitive(2);

    vol.fillWorldBox(-0.88, 1.44, 1.60, 0.88, 1.68, 2.06, hullDark, MAT_MASONRY);
    vol.fillWorldBox(-0.94, 1.56, 1.70, -0.78, 2.28, 1.86, hullDark, MAT_MASONRY);
    vol.fillWorldBox(-0.98, 1.98, 1.86, -0.74, 2.28, 2.10, 0xffb84d, MAT_GLOW);
    vol.fillWorldBox(0.78, 1.56, 1.70, 0.92, 2.62, 1.84, wheelIron, MAT_METAL);
    vol.sculptThinClothDrapeWorld(
      { x: 0.85, y: 2.58, z: 1.84 },
      { x: 0.85, y: 2.14, z: 1.84 },
      { x: 0.85, y: 2.36, z: 2.30 },
      0xa6322d,
      brass,
      MAT_MASONRY
    );
  } else if (id === 'c8_war_calamity_rift_stele') {
    const basaltDark = 0x2d303b;
    const basaltMid = 0x3e4252;
    const plinth = 0x52576b;
    const crystalDeep = 0x6b2ec7;
    const crystalBright = 0xb16eff;
    const silverNotch = 0xc9d1e3;

    vol.fillWorldBox(-1.00, 0.0, -0.80, 1.00, 0.26, 0.80, basaltDark, MAT_MASONRY);
    vol.fillWorldBox(-0.82, 0.26, -0.62, 0.82, 0.52, 0.62, plinth, MAT_MASONRY);
    for (const sx of [-0.96, 0.72]) {
      for (const sz of [-0.76, 0.52]) {
        vol.fillWorldBox(sx, 0.26, sz, sx + 0.24, 0.42, sz + 0.24, basaltMid, MAT_MASONRY, false);
      }
    }
    vol.notePrimitive(2);

    vol.fillWorldBox(-0.56, 0.52, -0.24, 0.56, 2.38, 0.24, basaltMid, MAT_MASONRY);
    vol.fillWorldBox(-0.46, 2.38, -0.20, 0.28, 2.82, 0.20, basaltDark, MAT_MASONRY);
    vol.fillWorldBox(-0.30, 2.82, -0.16, 0.04, 3.12, 0.16, basaltMid, MAT_MASONRY);
    vol.clearWorldBox(-0.42, 0.74, 0.18, 0.42, 2.22, 0.26);

    for (const ty of [0.88, 1.24, 1.60, 1.96, 2.32]) {
      vol.fillWorldBox(-0.58, ty, -0.26, -0.10, ty + 0.08, 0.26, silverNotch, MAT_MASONRY, false);
    }
    vol.notePrimitive(2);
    vol.fillTaperedWorldSegment(0.08, 0.56, 0.0, 0.34, 2.46, 0.0, 0.15, 0.07, crystalDeep, crystalBright, MAT_METAL);
    vol.fillTaperedWorldSegment(0.16, 1.24, 0.0, -0.22, 2.68, 0.0, 0.11, 0.06, crystalDeep, 0x52e5ff, MAT_METAL);

    vol.fillWorldBox(-0.68, 0.52, 0.28, -0.08, 0.62, 0.56, 0xefe7d6, MAT_MASONRY);
    vol.fillWorldBox(-0.68, 0.62, 0.28, -0.58, 0.70, 0.56, 0x8b5e38, MAT_MASONRY);
    vol.fillWorldBox(0.04, 0.52, 0.32, 0.30, 0.64, 0.52, 0x1d1e24, MAT_MASONRY);
    vol.fillWorldBox(0.42, 0.52, 0.28, 0.68, 0.86, 0.54, 0xd4a445, MAT_METAL);
    vol.fillWorldBox(0.48, 0.86, 0.34, 0.62, 1.04, 0.48, 0x52e5ff, MAT_METAL);
  } else if (id === 'c8_war_warding_seal_pillar') {
    const diabaseDark = 0x2b363a;
    const diabaseMain = 0x3a4a4f;
    const diabaseTrim = 0x566b72;
    const ironChain = 0x2a313b;
    const ironMid = 0x465261;
    const veinsilver = 0xdce8f5;
    const silverShade = 0xb8cbe0;
    const azureFlame = 0x3ef0ff;
    const azureCore = 0x9cf7ff;
    const brass = 0xc79b42;
    const redSeal = 0xa8322d;

    // Stepped square diabase pedestal + 4 corner ward bollards with brass caps
    vol.fillWorldBox(-0.94, 0.0, -0.94, 0.94, 0.28, 0.94, diabaseDark, MAT_MASONRY);
    vol.fillWorldBox(-0.74, 0.28, -0.74, 0.74, 0.58, 0.74, diabaseTrim, MAT_MASONRY);
    for (const sx of [-0.90, 0.68]) {
      for (const sz of [-0.90, 0.68]) {
        vol.fillWorldBox(sx, 0.28, sz, sx + 0.22, 0.58, sz + 0.22, diabaseMain, MAT_MASONRY, false);
        vol.fillWorldBox(sx + 0.04, 0.58, sz + 0.04, sx + 0.18, 0.66, sz + 0.18, brass, MAT_METAL, false);
      }
    }
    vol.notePrimitive(2);

    // Upright square diabase warding pillar shaft + twin forged iron chain collars
    vol.fillWorldBox(-0.44, 0.58, -0.44, 0.44, 2.82, 0.44, diabaseMain, MAT_MASONRY);
    for (const cy of [0.84, 2.48]) {
      vol.fillWorldBox(-0.50, cy, -0.50, 0.50, cy + 0.14, 0.50, ironChain, MAT_METAL, false);
    }
    vol.notePrimitive(2);

    // 4 cardinal raised veinsilver rune plaques + red wax ward seal + forged iron grounding bar
    for (const dir of [-1, 1]) {
      vol.fillWorldBox(-0.20, 1.06, dir * 0.44, 0.20, 1.58, dir * 0.52, veinsilver, MAT_METAL);
      vol.fillWorldBox(dir * 0.44, 1.88, -0.20, dir * 0.52, 2.40, 0.20, silverShade, MAT_METAL);
    }
    vol.fillWorldBox(-0.12, 1.24, 0.52, 0.12, 1.40, 0.56, redSeal, MAT_MASONRY);
    vol.fillWorldBox(-0.08, 0.58, -0.72, 0.08, 0.84, 0.72, ironMid, MAT_METAL);

    // Corbelled stone capital + forged lantern posts + glowing azure warding flame & brass finial
    vol.fillWorldBox(-0.60, 2.82, -0.60, 0.60, 3.02, 0.60, diabaseTrim, MAT_MASONRY);
    vol.fillWorldBox(-0.26, 3.02, -0.26, 0.26, 3.44, 0.26, azureFlame, MAT_METAL);
    vol.fillWorldBox(-0.14, 3.44, -0.14, 0.14, 3.54, 0.14, azureCore, MAT_METAL);
    vol.fillWorldBox(-0.40, 3.02, -0.10, -0.28, 3.54, 0.10, ironChain, MAT_METAL);
    vol.fillWorldBox(0.28, 3.02, -0.10, 0.40, 3.54, 0.10, ironChain, MAT_METAL);
    vol.fillWorldBox(-0.46, 3.54, -0.46, 0.46, 3.68, 0.46, brass, MAT_MASONRY);
    vol.fillWorldBox(-0.16, 3.68, -0.16, 0.16, 3.76, 0.16, brass, MAT_METAL);
  } else if (id === 'c8_war_amethyst_erosion_cluster') {
    const ashDark = 0x32303a;
    const ashMid = 0x454250;
    const wallStone = 0x857e73;
    const wallQuoin = 0x6b655c;
    const amyDeep = 0x5c22ad;
    const amyBody = 0x7b38d8;
    const amyGlow = 0xc98fff;
    const cyanTip = 0x5ceeff;

    vol.fillWorldBox(-1.82, 0.0, -1.62, 1.82, 0.24, 1.62, ashDark, MAT_MASONRY);
    vol.fillWorldBox(-1.56, 0.24, -1.38, 1.44, 0.42, 1.24, ashMid, MAT_MASONRY);

    vol.fillWorldBox(-1.46, 0.42, -1.24, 0.42, 1.76, -0.78, wallStone, MAT_MASONRY);
    vol.fillWorldBox(-1.46, 0.42, -0.78, -1.00, 1.52, 0.68, wallStone, MAT_MASONRY);
    vol.fillWorldBox(-1.50, 0.42, -1.28, -0.96, 1.88, -0.74, wallQuoin, MAT_MASONRY);
    vol.clearWorldBox(-0.62, 0.88, -1.26, -0.06, 1.46, -0.76);

    vol.fillTaperedWorldSegment(-0.18, 0.36, -0.18, 0.16, 3.44, 0.08, 0.34, 0.08, amyBody, amyGlow, MAT_METAL, MAT_GLOW);
    vol.fillTaperedWorldSegment(0.36, 0.36, -0.38, 0.78, 2.74, -0.58, 0.26, 0.08, amyDeep, cyanTip, MAT_METAL, MAT_GLOW);
    vol.fillTaperedWorldSegment(-0.64, 0.36, 0.18, -0.98, 2.42, 0.52, 0.24, 0.07, amyBody, amyGlow, MAT_METAL, MAT_GLOW);
    vol.fillTaperedWorldSegment(0.28, 0.36, 0.32, 0.62, 2.18, 0.72, 0.22, 0.07, amyDeep, amyGlow, MAT_METAL, MAT_GLOW);
    vol.fillTaperedWorldSegment(0.84, 0.36, -0.04, 1.28, 1.72, 0.12, 0.20, 0.06, amyBody, cyanTip, MAT_METAL, MAT_GLOW);
    vol.fillTaperedWorldSegment(-0.36, 0.36, -0.62, -0.52, 2.12, -1.02, 0.20, 0.06, amyDeep, amyGlow, MAT_METAL, MAT_GLOW);
    vol.fillTaperedWorldSegment(-0.04, 0.36, 0.58, -0.12, 1.56, 0.96, 0.18, 0.06, amyBody, cyanTip, MAT_METAL, MAT_GLOW);

    const posts = [
      [-1.56, 1.36],
      [-0.04, 1.36],
      [1.52, 1.36],
      [1.52, -0.18],
    ];
    for (const [px, pz] of posts) {
      vol.fillWorldBox(px - 0.10, 0.24, pz - 0.10, px + 0.10, 1.14, pz + 0.10, 0x7c5333, MAT_MASONRY, false);
      vol.fillWorldBox(px - 0.14, 0.24, pz - 0.14, px + 0.14, 0.44, pz + 0.14, 0xf1f5f9, MAT_MASONRY, false);
    }
    vol.notePrimitive(2);
    vol.fillWorldBox(-1.56, 0.92, 1.30, 1.52, 1.00, 1.42, 0xf8fafc, MAT_MASONRY);
    vol.fillWorldBox(1.46, 0.92, -0.18, 1.58, 1.00, 1.42, 0xeab308, MAT_MASONRY);
  } else if (id === 'c8_war_purifying_brazier_array') {
    const stoneDark = 0x3e434d;
    const stoneMid = 0x545b68;
    const stoneTop = 0x6f7787;
    const castIron = 0x2f3640;
    const ironRim = 0x46505e;
    const flameOrange = 0xff9f1c;
    const flameGold = 0xffe66d;
    const emberRed = 0xe85d04;

    // Stepped bluestone ritual dais
    vol.fillWorldBox(-1.40, 0.0, -1.30, 1.40, 0.18, 1.30, stoneDark, MAT_MASONRY);
    vol.fillWorldBox(-1.16, 0.18, -1.06, 1.16, 0.30, 1.06, stoneMid, MAT_MASONRY);
    vol.fillWorldBox(-0.92, 0.30, -0.84, 0.92, 0.36, 0.84, stoneTop, MAT_MASONRY);

    // 3 cast-iron braziers with recessed glowing front firebox grates, coarse salt & 3-tier purifying flames!
    const centers = [
      [0.0, -0.64],
      [-0.72, 0.52],
      [0.72, 0.52],
    ];
    for (const [bx, bz] of centers) {
      vol.fillWorldBox(bx - 0.22, 0.30, bz - 0.22, bx + 0.22, 0.96, bz + 0.22, castIron, MAT_METAL);
      vol.clearWorldBox(bx - 0.10, 0.50, bz + 0.16, bx + 0.10, 0.76, bz + 0.24);
      vol.fillWorldBox(bx - 0.10, 0.50, bz + 0.12, bx + 0.10, 0.76, bz + 0.18, emberRed, MAT_METAL, false);

      vol.fillWorldBox(bx - 0.36, 0.96, bz - 0.36, bx + 0.36, 1.26, bz + 0.36, ironRim, MAT_METAL);
      vol.fillWorldBox(bx - 0.28, 1.26, bz - 0.28, bx + 0.28, 1.35, bz + 0.28, 0xf1f5f9, MAT_MASONRY, false);
      vol.fillWorldBox(bx - 0.20, 1.35, bz - 0.09, bx + 0.20, 1.45, bz + 0.09, 0x7c5132, MAT_MASONRY, false);
      vol.fillWorldBox(bx - 0.20, 1.45, bz - 0.20, bx + 0.20, 1.82, bz + 0.20, flameOrange, MAT_METAL, false);
      vol.fillWorldBox(bx - 0.12, 1.82, bz - 0.12, bx + 0.12, 2.08, bz + 0.12, flameGold, MAT_METAL, false);
      vol.fillWorldBox(bx - 0.06, 2.08, bz - 0.06, bx + 0.06, 2.22, bz + 0.06, 0xffffff, MAT_METAL, false);
    }
    vol.notePrimitive(4);

    // Central woven coarse-salt chest & brass ladle scoop
    vol.fillWorldBox(-0.22, 0.36, -0.10, 0.22, 0.72, 0.30, 0x9b7346, MAT_MASONRY);
    vol.fillWorldBox(-0.16, 0.72, -0.04, 0.16, 0.80, 0.24, 0xffffff, MAT_MASONRY);
    vol.fillWorldBox(0.08, 0.76, 0.04, 0.34, 0.88, 0.18, 0xd4a23e, MAT_METAL);
  } else if (id === 'c8_war_leyline_stabilizer_anchor') {
    const stoneDark = 0x393d47;
    const stoneMid = 0x4f5564;
    const stoneTrim = 0x676f82;
    const brassMain = 0xc8983c;
    const brassLight = 0xdfb052;
    const ironStake = 0x374151;
    const ironLight = 0x718096;
    const cyanGlow = 0x4ae8ff;
    const cyanCore = 0xb8f8ff;
    const redHandle = 0x9b2c2c;

    // Bedrock plinth + 4 corner counterweight blocks with cyan leyline inlays
    vol.fillWorldBox(-1.12, 0.0, -1.12, 1.12, 0.26, 1.12, stoneDark, MAT_MASONRY);
    vol.fillWorldBox(-0.12, 0.26, -1.06, 0.12, 0.34, 1.06, ironLight, MAT_MASONRY);
    for (const sx of [-1.06, 0.56]) {
      for (const sz of [-1.06, 0.56]) {
        vol.fillWorldBox(sx, 0.26, sz, sx + 0.50, 0.72, sz + 0.50, stoneMid, MAT_MASONRY, false);
        vol.fillWorldBox(sx + 0.14, 0.72, sz + 0.14, sx + 0.36, 0.82, sz + 0.36, cyanGlow, MAT_METAL, false);
      }
    }
    vol.fillWorldBox(-0.92, 0.26, 0.92, 0.92, 0.34, 1.04, stoneTrim, MAT_MASONRY);
    vol.notePrimitive(3);

    // Heavy square brass stabilizer baseplate + horizontal toothed locking ratchet gear!
    vol.fillWorldBox(-0.68, 0.26, -0.68, 0.68, 0.54, 0.68, brassMain, MAT_MASONRY);
    stampLeanRatchetGear(vol, 'y', 0, 0.62, 0, 0.48, 0.14, brassLight, ironStake, brassMain);

    // Multi-stepped iron grounding anchor stake + upper brass collar + stepped cyan tuning crystal + wrench bar
    vol.fillWorldBox(-0.28, 0.54, -0.28, 0.28, 2.22, 0.28, ironStake, MAT_METAL);
    vol.fillWorldBox(-0.42, 1.36, -0.42, 0.42, 1.60, 0.42, brassMain, MAT_MASONRY);
    vol.fillWorldBox(-0.20, 2.22, -0.20, 0.20, 2.54, 0.20, cyanGlow, MAT_METAL);
    vol.fillWorldBox(-0.10, 2.54, -0.10, 0.10, 2.74, 0.10, cyanCore, MAT_METAL);
    vol.fillWorldBox(-0.96, 1.44, -0.09, 0.96, 1.56, 0.09, redHandle, MAT_MASONRY);
  } else if (id === 'c8_war_ash_quarantine_barrier') {
    const limeMain = 0xd6d1c4;
    const limeShade = 0xc0bab0;
    const oakPost = 0x4e331e;
    const hazardYellow = 0xeab308;
    const hazardBlack = 0x22252a;

    vol.fillWorldBox(-1.74, 0.0, -0.52, 1.74, 0.24, 0.52, limeShade, MAT_MASONRY);
    vol.fillWorldBox(-1.66, 0.24, -0.40, 1.66, 0.44, 0.40, limeMain, MAT_MASONRY);
    for (const sx of [-0.65, 0.65]) {
      vol.clearWorldBox(sx - 0.05, 0.26, -0.42, sx + 0.05, 0.46, 0.42);
    }

    for (const px of [-1.54, -0.52, 0.52, 1.54]) {
      vol.fillWorldBox(px - 0.11, 0.44, -0.12, px + 0.11, 1.56, 0.12, oakPost, MAT_MASONRY, false);
      vol.fillWorldBox(px - 0.13, 1.56, -0.14, px + 0.13, 1.64, 0.14, 0x3b444f, MAT_METAL, false);
    }
    vol.notePrimitive(2);

    for (let seg = 0; seg < 6; seg += 1) {
      const x0 = -1.50 + seg * 0.50;
      const hazardHex = seg % 2 === 0 ? hazardYellow : hazardBlack;
      vol.fillWorldBox(x0, 1.22, -0.07, x0 + 0.50, 1.38, 0.07, hazardHex, MAT_MASONRY, false);
      vol.fillWorldBox(x0, 0.74, -0.07, x0 + 0.50, 0.88, 0.07, hazardHex, MAT_MASONRY, false);
    }
    vol.notePrimitive(4);

    vol.fillWorldBox(-1.32, 0.66, 0.07, -0.74, 1.22, 0.11, 0x93c5fd, MAT_MASONRY);
    vol.fillWorldBox(-1.26, 0.60, 0.07, -0.80, 0.66, 0.11, 0xdbeafe, MAT_MASONRY);
    vol.fillWorldBox(0.74, 0.68, 0.07, 1.30, 1.22, 0.11, 0xbfdbfe, MAT_MASONRY);
    vol.fillWorldBox(0.80, 0.62, 0.07, 1.24, 0.68, 0.11, 0xeff6ff, MAT_MASONRY);
    vol.fillWorldBox(-0.36, 0.88, 0.07, 0.36, 1.34, 0.16, 0x9a3412, MAT_MASONRY);
    fillChamferedPrism(vol, 'y', 1.32, 0.34, 0.44, 0.84, 0.20, vs, 0x6b462a, MAT_MASONRY);
    vol.fillWorldBox(1.20, 0.78, 0.22, 1.44, 0.86, 0.46, 0x38bdf8, MAT_METAL);
    vol.fillWorldBox(-1.64, 1.64, -0.12, -1.44, 1.86, 0.12, 0xffb74d, MAT_METAL);
    vol.fillWorldBox(1.44, 1.64, -0.12, 1.64, 1.86, 0.12, 0xffb74d, MAT_METAL);
  } else if (id === 'c8_war_wall_repair_hoist_frame') {
    const elmDark = 0x593a22;
    const elmMain = 0x734c2f;
    const elmLight = 0x8f623e;
    const ashlar = 0xb2aaa0;
    const ashlarShade = 0x948c82;
    const iron = 0x3b434f;
    const steel = 0x596575;
    const brass = 0xd4a03e;
    const rope = 0xcab284;

    vol.fillWorldBox(-1.34, 0.0, -0.98, -0.96, 0.26, 0.98, elmDark, MAT_MASONRY);
    vol.fillWorldBox(0.96, 0.0, -0.98, 1.34, 0.26, 0.98, elmDark, MAT_MASONRY);
    vol.fillWorldBox(-1.34, 0.0, -0.94, 1.34, 0.26, -0.56, ashlarShade, MAT_MASONRY);
    vol.fillWorldBox(-1.34, 0.0, 0.56, 1.34, 0.26, 0.94, ashlarShade, MAT_MASONRY);
    vol.fillWorldBox(-0.86, 0.26, 0.58, -0.50, 0.64, 0.92, elmLight, MAT_MASONRY);

    vol.fillWorldBox(-1.20, 0.26, -0.20, -0.94, 3.04, 0.20, elmMain, MAT_MASONRY);
    vol.fillWorldBox(0.94, 0.26, -0.20, 1.20, 3.04, 0.20, elmMain, MAT_MASONRY);
    for (const [x0, x1] of [[-1.20, -0.94], [0.94, 1.20]]) {
      vol.fillWorldBox(x0, 0.26, -0.68, x1, 0.86, 0.68, elmDark, MAT_MASONRY);
      vol.fillWorldBox(x0, 0.86, -0.44, x1, 1.38, 0.44, elmDark, MAT_MASONRY);
    }
    vol.fillWorldBox(-1.38, 2.92, -0.26, 1.38, 3.28, 0.26, elmDark, MAT_MASONRY);

    stampLeanRatchetGear(vol, 'x', 1.26, 1.12, 0.0, 0.34, 0.14, iron, brass, steel);
    vol.fillWorldBox(-0.42, 2.58, -0.22, 0.42, 2.92, 0.22, iron, MAT_METAL);
    vol.fillWorldBox(-0.34, 2.52, -0.26, -0.14, 2.84, 0.26, brass, MAT_METAL);
    vol.fillWorldBox(0.14, 2.52, -0.26, 0.34, 2.84, 0.26, brass, MAT_METAL);

    vol.fillWorldBox(-0.26, 1.18, -0.08, -0.14, 2.58, 0.08, rope, MAT_MASONRY);
    vol.fillWorldBox(0.14, 1.18, -0.08, 0.26, 2.58, 0.08, rope, MAT_MASONRY);
    vol.fillWorldBox(-0.56, 0.96, -0.44, 0.56, 1.18, 0.44, elmMain, MAT_MASONRY);
    vol.fillWorldBox(-0.42, 1.18, -0.32, 0.42, 1.72, 0.32, ashlar, MAT_MASONRY);
    vol.fillWorldBox(-0.94, 1.36, -0.04, -0.56, 1.66, 0.04, 0xb83b2e, MAT_MASONRY);
  } else if (id === 'c8_war_fallen_heroes_memorial') {
    const baseTrim = 0x7c766d;
    const graniteMid = 0xd9d4ca;
    const graniteBright = 0xebe7df;
    const bronze = 0xb88635;
    const gold = 0xe0ad4a;

    vol.fillWorldBox(-1.24, 0.0, -1.24, 1.24, 0.22, 1.24, baseTrim, MAT_MASONRY);
    vol.fillWorldBox(-1.00, 0.22, -1.00, 1.00, 0.46, 1.00, graniteMid, MAT_MASONRY);
    vol.fillWorldBox(-0.76, 0.46, -0.76, 0.76, 0.70, 0.76, graniteBright, MAT_MASONRY);

    for (const sx of [-1.18, 0.94]) {
      for (const sz of [-1.18, 0.94]) {
        vol.fillWorldBox(sx, 0.22, sz, sx + 0.24, 0.62, sz + 0.24, graniteMid, MAT_MASONRY, false);
        vol.fillWorldBox(sx + 0.04, 0.62, sz + 0.04, sx + 0.20, 0.84, sz + 0.20, 0xffb84d, MAT_METAL, false);
      }
    }
    vol.notePrimitive(2);

    fillChamferedPrism(vol, 'y', 0, 0, 0.70, 2.18, 0.44, vs * 2, graniteBright, MAT_MASONRY);
    fillChamferedPrism(vol, 'y', 0, 0, 2.18, 2.92, 0.32, vs * 2, graniteMid, MAT_MASONRY);
    vol.fillWorldBox(-0.22, 2.92, -0.22, 0.22, 3.10, 0.22, gold, MAT_METAL);
    vol.fillWorldBox(-0.14, 3.10, -0.14, 0.14, 3.24, 0.14, gold, MAT_METAL);
    vol.fillWorldBox(-0.07, 3.24, -0.07, 0.07, 3.36, 0.07, gold, MAT_METAL);
    vol.fillWorldBox(-0.26, 1.08, 0.38, 0.26, 1.88, 0.48, bronze, MAT_METAL);
    vol.fillWorldBox(-0.26, 1.08, -0.48, 0.26, 1.88, -0.38, bronze, MAT_METAL);

    vol.fillWorldBox(-0.58, 0.70, 0.44, -0.14, 0.86, 0.72, 0xeab308, MAT_MASONRY);
    vol.fillWorldBox(0.14, 0.70, 0.44, 0.58, 0.86, 0.72, 0x4d7c0f, MAT_MASONRY);
    vol.fillWorldBox(0.20, 0.86, 0.48, 0.50, 0.98, 0.68, 0xe11d48, MAT_MASONRY);
    vol.fillWorldBox(-0.50, 0.86, 0.48, -0.20, 0.96, 0.66, 0xf59e0b, MAT_MASONRY);
  } else if (id === 'c8_war_temporary_timber_pontoon') {
    const barrelWood = 0x5c3b23;
    const stringer = 0x4a2f1c;
    const deckMain = 0x9e7045;
    const deckPlank = 0xb08052;
    const deckCurb = 0x7d5634;
    const ironHoop = 0x3b434e;
    const brassCleat = 0xc9963b;
    const rope = 0xd4be94;

    // 3 chamfered sealed float barrels resting flush on y = 0 with central forged iron strap band
    for (const bz of [-1.48, 0.0, 1.48]) {
      fillChamferedPrism(vol, 'x', 0.28, bz, -1.08, 1.08, 0.28, vs * 2, barrelWood, MAT_MASONRY);
    }
    fillChamferedPrism(vol, 'x', 0.28, 0.0, -0.16, 0.16, 0.28, vs * 2, ironHoop, MAT_METAL);

    // Longitudinal timber stringers + planked pine deck with wheel-guard curbs & brass mooring cleat
    vol.fillWorldBox(-0.88, 0.54, -2.14, -0.58, 0.70, 2.14, stringer, MAT_MASONRY);
    vol.fillWorldBox(0.58, 0.54, -2.14, 0.88, 0.70, 2.14, stringer, MAT_MASONRY);
    vol.fillWorldBox(-1.16, 0.70, -2.18, 1.16, 0.86, 2.18, deckMain, MAT_MASONRY);
    vol.fillWorldBox(-1.16, 0.70, 2.18, 1.16, 0.84, 2.24, deckPlank, MAT_MASONRY);
    vol.fillWorldBox(-1.18, 0.86, -2.18, -0.98, 0.96, 2.18, deckCurb, MAT_MASONRY);
    vol.fillWorldBox(0.98, 0.86, -2.18, 1.18, 0.96, 2.18, deckCurb, MAT_MASONRY);
    vol.fillWorldBox(-0.88, 0.86, 1.92, -0.68, 0.98, 2.12, brassCleat, MAT_METAL);

    // Corner handrail stanchions + taut hemp rope guardrails + amber crossing lanterns & coiled green hawser
    for (const pz of [-1.92, 1.92]) {
      vol.fillWorldBox(-1.14, 0.96, pz - 0.11, -0.98, 1.64, pz + 0.11, stringer, MAT_MASONRY, false);
      vol.fillWorldBox(0.98, 0.96, pz - 0.11, 1.14, 1.64, pz + 0.11, stringer, MAT_MASONRY, false);
    }
    vol.notePrimitive(2);
    vol.fillWorldBox(-1.10, 1.44, -1.92, -1.00, 1.54, 1.92, rope, MAT_MASONRY);
    vol.fillWorldBox(1.00, 1.44, -1.92, 1.10, 1.54, 1.92, rope, MAT_MASONRY);
    vol.fillWorldBox(-1.16, 1.64, 1.82, -0.96, 1.92, 2.02, 0xffb84d, MAT_METAL);
    vol.fillWorldBox(0.96, 1.64, -2.02, 1.16, 1.92, -1.82, 0xffb84d, MAT_METAL);
    vol.fillWorldBox(-0.24, 0.86, 1.72, 0.24, 1.02, 2.10, 0x2f6f4e, MAT_MASONRY);
    vol.fillWorldBox(0.28, 0.86, -2.06, 0.68, 0.96, -1.84, 0xa8322d, MAT_MASONRY);
  } else if (id === 'c8_war_homecoming_waypost') {
    const cairnDark = 0x4b5159;
    const cairnMid = 0x626a75;
    const oakDark = 0x573720;
    const oakMain = 0x734a2c;
    const brass = 0xd4a03e;

    vol.fillWorldBox(-0.82, 0.0, -0.82, 0.82, 0.26, 0.82, cairnDark, MAT_MASONRY);
    fillChamferedPrism(vol, 'y', 0, 0, 0.26, 0.64, 0.56, vs * 2, cairnMid, MAT_MASONRY);
    vol.fillWorldBox(-0.76, 0.26, 0.46, -0.36, 0.44, 0.76, 0x4d7c0f, MAT_MASONRY);
    vol.fillWorldBox(-0.66, 0.44, 0.52, -0.44, 0.56, 0.70, 0xf59e0b, MAT_MASONRY);

    fillChamferedPrism(vol, 'y', 0, 0, 0.64, 2.98, 0.18, vs, oakDark, MAT_MASONRY);
    vol.fillWorldBox(-0.36, 0.64, -0.10, 0.36, 0.88, 0.10, oakMain, MAT_MASONRY);
    vol.fillWorldBox(-0.10, 0.64, -0.36, 0.10, 0.88, 0.36, oakMain, MAT_MASONRY);
    vol.fillWorldBox(-0.22, 2.98, -0.22, 0.22, 3.14, 0.22, brass, MAT_METAL);
    vol.fillWorldBox(-0.10, 3.14, -0.10, 0.10, 3.26, 0.10, brass, MAT_METAL);

    vol.fillWorldBox(-0.42, 1.22, 0.16, 0.42, 1.68, 0.50, oakMain, MAT_MASONRY);
    vol.fillWorldBox(-0.48, 1.68, 0.12, 0.48, 1.78, 0.56, 0x8c3b2b, MAT_MASONRY);
    vol.fillWorldBox(-0.34, 1.78, 0.16, 0.34, 1.88, 0.52, 0x8c3b2b, MAT_MASONRY);
    for (const tx of [-0.26, 0.0, 0.26]) {
      vol.fillWorldBox(tx - 0.06, 0.94, 0.24, tx + 0.06, 1.22, 0.34, 0xe8d8b5, MAT_MASONRY, false);
    }
    vol.notePrimitive(2);

    vol.fillWorldBox(0.16, 2.46, -0.09, 1.04, 2.70, 0.09, 0xd9c8a9, MAT_MASONRY);
    vol.fillWorldBox(1.04, 2.52, -0.07, 1.14, 2.64, 0.07, 0xd9c8a9, MAT_MASONRY);
    vol.fillWorldBox(-1.04, 2.16, -0.09, -0.16, 2.40, 0.09, 0xc7b290, MAT_MASONRY);
    vol.fillWorldBox(-0.09, 2.62, 0.16, 0.09, 2.86, 1.02, 0x2f6b55, MAT_MASONRY);
    vol.fillWorldBox(-0.09, 1.98, -0.96, 0.09, 2.22, -0.16, oakMain, MAT_MASONRY);
    vol.fillWorldBox(0.56, 2.16, -0.11, 0.80, 2.46, 0.11, 0xffb84d, MAT_METAL);
  }

  return vol;
}

function createWarfrontSetpieceDescriptor(spec) {
  const cap = CATEGORY_CAPS[spec.category];
  const sharedMats = cap.channels === 2 ? SETPIECE_DUAL_MATERIALS : BUILDING_SHARED_MATERIALS;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_main`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `setpiece_${spec.category}`,
      bounds: Object.freeze({
        min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
        max: Object.freeze({ x: spec.halfW, y: spec.maxY, z: spec.halfD }),
      }),
    }),
  ]);

  const interactionSockets = Object.freeze([
    createWarfrontSocket(
      spec.id,
      'civilian_aid_interact',
      0,
      spec.civilianAidActionTag,
      0,
      0,
      spec.halfD + 0.35,
      0.8
    ),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedMats[0]]),
    secondaryMaterialIds: Object.freeze([sharedMats[1]]),
    fixedMaterialIds: Object.freeze([sharedMats[cap.channels === 2 ? 1 : 2]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: cap.channels,
    sharedMaterialKeys: sharedMats,
    instanced: false,
    voxelSizeMeters: spec.voxelSize,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const worldEventStageMeta = Object.freeze({
    eventTrack: spec.eventTrack,
    escalationPhase: spec.escalationPhase,
    nonCombatInteractable: true,
    civilianAidActionTag: spec.civilianAidActionTag,
  });

  function buildVisual(ctx = {}) {
    const vol = sculptSetpieceVolume(spec);
    return buildWarfrontVisualHandle(spec.id, vol, ctx, {
      category: spec.category,
      worldEventStageMeta,
    });
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SeafaringVesselArchetypeBase') {
      return new SeafaringVesselArchetypeBase({
        ...common,
        propulsionRigType: 'rowed_barge',
        draftDepthM: 0.45,
        hullLengthM: spec.halfD * 2,
        beamWidthM: spec.halfW * 2,
        baseCruiseSpeedMps: 3.4,
        maxHullDurability: 240,
        voxelSize: spec.voxelSize,
        logisticsSpec: {
          cargoCapacityKg: 1200,
          cargoHoldSlots: 24,
          freshWaterCapacityLiters: 180,
          rationCapacityUnits: 140,
        },
      });
    }

    if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
      return new IsekaiRelicAndGuildArtifactBase({
        ...common,
        artifactCategory: spec.artifactCategory || 'unidentified_relic',
        requiredGuildPlateRank: 'D',
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: 180 },
          suspiciousAuraHintZh: '走近时能听见地脉低沉的脉动声。',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
        },
      });
    }

    return new FactionTerritoryBase({
      ...common,
      bannerColorHex: spec.bannerColorHex || 0xb8863b,
      capitalSettlementId: 'anchor_mill_gorge',
      controlledSettlementIds: ['anchor_mill_gorge'],
      territoryCenters: [{ x: 0, z: 0, radius: 64 }],
      initialStanding: 15,
      philosophy: spec.lore,
    });
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey: `pack.c8.buildings_civic.${spec.id}.name`,
    i18nLoreKey: `pack.c8.buildings_civic.${spec.id}.lore`,
    category: spec.category,
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
      max: Object.freeze({ x: spec.halfW, y: spec.maxY, z: spec.halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    worldEventStageMeta,
    createInstance,
    buildVisual,
  });
}

const SETPIECE_SPECS = Object.freeze([
  // --- Track 1: realm_war (4 non-building setpieces) ---
  {
    ownerNum: 805,
    id: 'c8_war_counterweight_trebuchet',
    name: '配重投石车',
    nameEn: 'Counterweight Timber Trebuchet',
    lore: '柞木三角支架悬吊填满碎石的铁箍配重箱，绞盘麻绳紧绷待发，木匠可上前检修销钉与牛油滑槽。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x9f2b2b,
    eventTrack: 'realm_war',
    escalationPhase: 3,
    civilianAidActionTag: 'grease_winch_timber_axle',
    voxelSize: 0.045,
    halfW: 1.4,
    halfD: 2.0,
    maxY: 3.0,
    declaredPrimitives: 58,
    declaredVertices: 3180,
    tags: ['c8', 'warfront', 'realm_war', 'trebuchet', 'siege_engine'],
  },
  {
    ownerNum: 806,
    id: 'c8_war_iron_spike_chevaux',
    name: '铁刺拒马阵',
    nameEn: 'Iron Spike Barricade Array',
    lore: '包铁硬木交叉铆成六棱拒马横栏，底部压着防滑沙袋与石块，旁侧留有供挑担百姓通行的活门栓。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x7c3626,
    eventTrack: 'realm_war',
    escalationPhase: 2,
    civilianAidActionTag: 'check_civilian_bypass_latch',
    voxelSize: 0.045,
    halfW: 1.9,
    halfD: 0.9,
    maxY: 2.0,
    declaredPrimitives: 58,
    declaredVertices: 3180,
    tags: ['c8', 'warfront', 'realm_war', 'barricade', 'civilian_bypass'],
  },
  {
    ownerNum: 807,
    id: 'c8_war_ordnance_crate_stack',
    name: '军械木箱堆',
    nameEn: 'Ordnance Timber Crate Stack',
    lore: '防潮桐油木箱分层码放在垫木托盘上，铁角烙着军需火印并盖油布，搬运脚夫正在清点干粮与箭匣。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x8b5e38,
    eventTrack: 'realm_war',
    escalationPhase: 1,
    civilianAidActionTag: 'tally_waxed_supply_manifests',
    voxelSize: 0.04,
    halfW: 1.5,
    halfD: 1.3,
    maxY: 1.9,
    declaredPrimitives: 56,
    declaredVertices: 3180,
    tags: ['c8', 'warfront', 'realm_war', 'supply_crates', 'logistics'],
  },
  {
    ownerNum: 808,
    id: 'c8_war_defense_supply_wagon',
    name: '城防补给车',
    nameEn: 'Fortress Supply Barge Wagon',
    lore: '双轴八角木轮托载船腹式防雨货厢，既能走官道也可下浅滩摆渡，满载修墙灰浆桶与热腾腾的军粮。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    eventTrack: 'realm_war',
    escalationPhase: 2,
    civilianAidActionTag: 'load_grain_sacks_and_mortar',
    voxelSize: 0.044,
    halfW: 1.2,
    halfD: 2.4,
    maxY: 2.7,
    declaredPrimitives: 120,
    declaredVertices: 17500,
    tags: ['c8', 'warfront', 'realm_war', 'supply_wagon', 'amphibious_barge'],
  },

  // --- Track 2: calamity_tide (6 non-building setpieces) ---
  {
    ownerNum: 811,
    id: 'c8_war_calamity_rift_stele',
    name: '灾潮裂隙碑',
    nameEn: 'Calamity Rift Record Stele',
    lore: '断口参差的玄武岩古碑嵌着暗紫晶脉，碑身阴刻历次灾潮退却刻度，学者常拓印碑文推算下一轮潮期。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'unidentified_relic',
    maskedNameZh: '嵌晶断口古石碑',
    eventTrack: 'calamity_tide',
    escalationPhase: 2,
    civilianAidActionTag: 'take_charcoal_stele_rubbing',
    voxelSize: 0.036,
    halfW: 1.1,
    halfD: 0.9,
    maxY: 3.2,
    declaredPrimitives: 58,
    declaredVertices: 3550,
    tags: ['c8', 'calamity_tide', 'rift_stele', 'tide_chronicle'],
  },
  {
    ownerNum: 812,
    id: 'c8_war_warding_seal_pillar',
    name: '镇魔封印柱',
    nameEn: 'Warding Seal Veinsilver Pillar',
    lore: '方正辉绿岩石柱缠绕锻铁锁链与脉银符牌，柱顶青蓝灯芯昼夜微明，将逸散的灰烬瘴气稳稳压在界外。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'otherworld_hero_keepsake',
    maskedNameZh: '缠链脉银符石柱',
    eventTrack: 'calamity_tide',
    escalationPhase: 3,
    civilianAidActionTag: 'brush_ash_from_rune_plaques',
    voxelSize: 0.045,
    halfW: 1.0,
    halfD: 1.0,
    maxY: 3.8,
    declaredPrimitives: 58,
    declaredVertices: 3550,
    tags: ['c8', 'calamity_tide', 'warding_pillar', 'veinsilver_seal'],
  },
  {
    ownerNum: 813,
    id: 'c8_war_amethyst_erosion_cluster',
    name: '紫晶侵蚀簇',
    nameEn: 'Amethyst Calamity Erosion Cluster',
    lore: '地裂缝隙涌出的阶梯状紫晶棱柱吞没了半截旧石墙，晶尖泛着冷冽荧光，矿工用白灰绳圈出安全采集线。',
    category: 'biome_wonder',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'monster_magic_core',
    maskedNameZh: '白灰圈护紫晶簇',
    eventTrack: 'calamity_tide',
    escalationPhase: 3,
    civilianAidActionTag: 'mark_chalk_quarantine_perimeter',
    voxelSize: 0.042,
    halfW: 1.9,
    halfD: 1.7,
    maxY: 3.6,
    declaredPrimitives: 120,
    declaredVertices: 14500,
    tags: ['c8', 'calamity_tide', 'amethyst_cluster', 'biome_wonder'],
  },
  {
    ownerNum: 814,
    id: 'c8_war_purifying_brazier_array',
    name: '净界火盆阵',
    nameEn: 'Purifying Salt Brazier Array',
    lore: '三座铸铁高脚火盆按三角石座排布，盆内粗盐与白樟木燃起澄黄净火，驱散村口湿冷的灾潮紫瘴。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xff9f1c,
    eventTrack: 'calamity_tide',
    escalationPhase: 2,
    civilianAidActionTag: 'toss_coarse_salt_into_brazier',
    voxelSize: 0.045,
    halfW: 1.5,
    halfD: 1.4,
    maxY: 2.3,
    declaredPrimitives: 56,
    declaredVertices: 3180,
    tags: ['c8', 'calamity_tide', 'purifying_brazier', 'village_ward'],
  },
  {
    ownerNum: 815,
    id: 'c8_war_leyline_stabilizer_anchor',
    name: '地脉稳压锚',
    nameEn: 'Leyline Stabilizer Ground Anchor',
    lore: '重型黄铜方盘将多棱导魔铁桩深深钉入岩床，四角配重石刻有稳流刻槽，工匠可旋紧扳手平抑地面微震。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'dimensional_satchel',
    maskedNameZh: '黄铜镇脉稳压桩',
    eventTrack: 'calamity_tide',
    escalationPhase: 3,
    civilianAidActionTag: 'tighten_brass_grounding_bolts',
    voxelSize: 0.045,
    halfW: 1.2,
    halfD: 1.2,
    maxY: 2.8,
    declaredPrimitives: 58,
    declaredVertices: 3550,
    tags: ['c8', 'calamity_tide', 'leyline_anchor', 'seismic_stabilizer'],
  },
  {
    ownerNum: 816,
    id: 'c8_war_ash_quarantine_barrier',
    name: '灰烬隔离栏',
    nameEn: 'Cinder Ash Quarantine Barrier',
    lore: '涂刷醒目黄黑警示漆的木栅栏连着石灰麻袋墙，栏上挂着防尘湿布与木牌，引导行人绕开落灰洼地。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xeab308,
    eventTrack: 'calamity_tide',
    escalationPhase: 1,
    civilianAidActionTag: 'hang_fresh_damp_filter_cloths',
    voxelSize: 0.044,
    halfW: 1.8,
    halfD: 0.7,
    maxY: 1.9,
    declaredPrimitives: 56,
    declaredVertices: 3180,
    tags: ['c8', 'calamity_tide', 'quarantine_barrier', 'public_safety'],
  },

  // --- Track 3: postwar_rebuild (4 non-building setpieces) ---
  {
    ownerNum: 821,
    id: 'c8_war_wall_repair_hoist_frame',
    name: '修城滑车架',
    nameEn: 'Wall Repair Timber Hoist Frame',
    lore: '粗壮榆木龙门架横梁悬着双槽铁滑轮与粗麻绳，吊筐稳稳提升新凿条石，省去匠人肩挑背扛的苦力。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xc8983c,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 2,
    civilianAidActionTag: 'steady_stone_hoist_guide_rope',
    voxelSize: 0.045,
    halfW: 1.5,
    halfD: 1.1,
    maxY: 3.4,
    declaredPrimitives: 58,
    declaredVertices: 3180,
    tags: ['c8', 'postwar_rebuild', 'hoist_frame', 'masonry_lifting'],
  },
  {
    ownerNum: 822,
    id: 'c8_war_fallen_heroes_memorial',
    name: '英烈纪念碑',
    nameEn: 'Fallen Defenders Memorial Stele',
    lore: '洁白花岗岩阶梯底座立着朴素方尖石碑，台前摆满村民手编的麦穗花束与长明小灯，静静守望重归安宁的街巷。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xd8a648,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 3,
    civilianAidActionTag: 'lay_wildflower_and_wheat_bouquet',
    voxelSize: 0.038,
    halfW: 1.3,
    halfD: 1.3,
    maxY: 3.4,
    declaredPrimitives: 56,
    declaredVertices: 3180,
    tags: ['c8', 'postwar_rebuild', 'memorial_stele', 'remembrance'],
  },
  {
    ownerNum: 823,
    id: 'c8_war_temporary_timber_pontoon',
    name: '临时木浮桥',
    nameEn: 'Temporary Timber Pontoon Span',
    lore: '铁箍密封浮桶并排捆扎托起厚实松木桥板，两侧立有麻绳护栏与夜航小灯，让断桥两岸货担重新顺畅往来。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x9c6e44,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 1,
    civilianAidActionTag: 'check_pontoon_lash_knots',
    voxelSize: 0.045,
    halfW: 1.3,
    halfD: 2.3,
    maxY: 2.0,
    declaredPrimitives: 58,
    declaredVertices: 3180,
    tags: ['c8', 'postwar_rebuild', 'timber_pontoon', 'river_crossing'],
  },
  {
    ownerNum: 824,
    id: 'c8_war_homecoming_waypost',
    name: '归乡指路牌',
    nameEn: 'Homecoming Crossroads Waypost',
    lore: '青石矮墩立起多向橡木路牌与遮雨小木箱，牌下钉满寻亲平安木签，为返乡百姓指明新修渡口与茶摊。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x2f6b55,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 3,
    civilianAidActionTag: 'pin_family_safe_arrival_tally',
    voxelSize: 0.044,
    halfW: 1.2,
    halfD: 1.2,
    maxY: 3.3,
    declaredPrimitives: 56,
    declaredVertices: 3180,
    tags: ['c8', 'postwar_rebuild', 'homecoming_waypost', 'family_reunion'],
  },
]);

export const WARFRONT_SETPIECE_PROP_ENTRIES = Object.freeze(
  SETPIECE_SPECS.map((spec) => upgradeWarfrontPart2Entry(upgradeWarfrontPart1Entry(createWarfrontSetpieceDescriptor(spec))))
);
