/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/ttm_goblin_skull_wardrum_dais.js
 * Goblin Skull Wardrum Dais (`wildflower_meadow` / `windward_meadows`, goblin camp centerpiece).
 *
 * Sculpted at VS = 0.05m (4.00m wide x 4.80m tall x 3.80m deep):
 * - Wildflower meadow turf mound ringed by fieldstones, moss tufts & stepping slab
 * - Ramshackle lashed-timber goblin watch-platform with crooked oak pilings, straw rope
 *   lashings, diagonal X-braces, pale endgrain joist butts & notched-log approach ramp
 * - Taut hide-stretched twin war-drums tilted forward on an X-cradle with barrel staves,
 *   brass hoops, painted crimson claw/spiral warpaint rings & crossed bone-knobbed drumsticks
 * - Sweeping asymmetric carved ivory tusk-horns framing the twin drums with brass collars
 * - Rear totem mast mounting a horned goblin-king skull, bone crossbar with 3 hanging
 *   bronze bell-scraps & a ragged 2-vox crimson pennant reaching exact 4.80m apex
 * - Front tripod warpaint fire-bowl glowing with even 2x2 green-amber `emissive_rune` flame
 *   plus a paired smaller bone-braziers pot on front-left (ZERO static fluids!)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawTaperedCurve6,
  drawTaperedCylinder,
  drawThickPennant,
  drawTribalSkull,
  finalizeTotemHandle,
  hash2,
  lerpColorHex,
  pinGroundAnchorsEven,
  shadeColorHex,
  stampEvenEmissiveBlock,
} from './totem_helpers.js';

export const entryId = 'ttm_goblin_skull_wardrum_dais';
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const FACTION = 'goblin';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'foliage',
  'timber',
  'endgrain',
  'thatch',
  'plaster',
  'fur',
  'brass',
  'fabric',
  'emissive_rune',
]);

function drawDrum(g, dcx, dcy, dcz, tiltRad, rad, depth, woodFn, hideFn, paintCol, ropeCol, brassFn) {
  const cos = Math.cos(tiltRad);
  const sin = Math.sin(tiltRad);
  // Solid barrel stave shell with front & rear taut stretched hide drumheads
  for (let lz = -depth; lz <= depth; lz += 1) {
    const t = lz / Math.max(1, depth);
    const bulge = 1.0 + (1.0 - t * t) * 0.14;
    const outerR = rad * bulge;
    const innerR = outerR - 2.3;
    const isEndCap = lz <= -depth + 1 || lz >= depth - 1;
    const isHoop = Math.abs(Math.abs(lz) - (depth - 2)) <= 0.8 || Math.abs(lz) <= 0.7;
    const ri = Math.ceil(outerR + 1.2);
    for (let ly = -ri; ly <= ri; ly += 1) {
      for (let lx = -ri; lx <= ri; lx += 1) {
        const d = Math.hypot(lx, ly);
        if (d > outerR) continue;
        if (!isEndCap && d < innerR) continue;
        const wy = Math.round(dcy + ly * cos - lz * sin);
        const wz = Math.round(dcz + ly * sin + lz * cos);
        const wx = Math.round(dcx + lx);
        if (!g.inBounds(wx, wy, wz)) continue;
        if (isEndCap) {
          // Stamped crimson tribal ring + spiral center on drumhead hide
          const ang = Math.atan2(ly, lx);
          const ring = (d > outerR * 0.56 && d < outerR * 0.74) || (d < outerR * 0.25);
          const ray = Math.abs(Math.sin(ang * 3 + d * 0.35)) > 0.86 && d > outerR * 0.24 && d < outerR * 0.85;
          const col = (lz > 0 && (ring || ray)) ? paintCol : hideFn(wx, wy, wz);
          g.set(wx, wy, wz, col, 'fur');
        } else if (isHoop) {
          const isBrassStud = Math.abs(Math.sin(Math.atan2(ly, lx) * 4)) > 0.82 && Math.abs(lz) <= 0.7;
          g.set(wx, wy, wz, isBrassStud ? brassFn(wx, wy, wz) : ropeCol, isBrassStud ? 'brass' : 'thatch');
        } else {
          const stave = Math.floor((Math.atan2(ly, lx) + Math.PI) / (Math.PI * 2) * 14) % 2;
          g.set(wx, wy, wz, shadeColorHex(woodFn(wx, wy, wz), stave ? 1.07 : 0.88), 'timber');
        }
      }
    }
  }
  // Diagonal straw cord tension lacing along drum sides (6-connected thick)
  for (let k = 0; k < 6; k += 1) {
    const a0 = (k / 6) * Math.PI * 2;
    const a1 = a0 + 0.42;
    const y0 = dcy + Math.sin(a0) * (rad + 0.4) * cos - (-depth + 1) * sin;
    const z0 = dcz + Math.sin(a0) * (rad + 0.4) * sin + (-depth + 1) * cos;
    const y1 = dcy + Math.sin(a1) * (rad + 0.4) * cos - (depth - 1) * sin;
    const z1 = dcz + Math.sin(a1) * (rad + 0.4) * sin + (depth - 1) * cos;
    drawLine6(g, dcx + Math.cos(a0) * (rad + 0.4), y0, z0, dcx + Math.cos(a1) * (rad + 0.4), y1, z1, ropeCol, 'thatch', 0.65);
  }
}

function drawBellScrap(g, ax, topY, az, ropeLen, bellH, bellR, ropeCol, brassFn) {
  // Sturdy 2-vox rope drop so hanging bronze bell-scraps stay 100% attached at LOD0 & LOD1
  drawBeam6(g, ax, topY, az, ax, topY - ropeLen, az, ropeCol, 'thatch', 1, 0, 1);
  const bellTop = topY - ropeLen;
  for (let dy = 0; dy < bellH; dy += 1) {
    const t = dy / Math.max(1, bellH - 1);
    const r = Math.max(1.4, bellR * (0.55 + t * 0.65));
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz > r * r + 0.25) continue;
        // Solid crown and clapper core, hollow middle lip on big bells
        const col = shadeColorHex(brassFn(ax + dx, bellTop - dy, az + dz), dy === bellH - 1 ? 0.85 : 1.0 + (t < 0.2 ? 0.08 : 0));
        g.set(ax + dx, bellTop - dy, az + dz, col, 'brass');
      }
    }
  }
  // Protruding brass clapper bead at bell bottom
  g.box(ax, bellTop - bellH - 1, az, ax + 1, bellTop - bellH, az + 1, shadeColorHex(brassFn(ax, bellTop - bellH, az), 0.72), 'brass');
}

function buildGrid() {
  const dimX = 88;
  const dimY = 104;
  const dimZ = 84;
  const cx = 44;
  const cz = 42;
  // Exact even bounds: [4..83] (80 vox = 4.00m) x [0..95] (96 vox = 4.80m) x [4..79] (76 vox = 3.80m)
  const minX = 4;
  const maxX = 83;
  const minZ = 4;
  const maxZ = 79;
  const maxY = 95;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const soilPaint = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 211);
    return lerpColorHex(0x4a3826, 0x6c5338, clamp(n * 0.7 + (Math.sin(x * 0.22 + z * 0.18) * 0.5 + 0.5) * 0.3, 0, 1));
  };
  const fieldStone = paint('ashlar', 0x6d6c65, { variance: 0.11, courseH: 4, blockW: 8, blockD: 8, mortar: true });
  const timberDark = paint('timber', 0x5c3e26, { variance: 0.11, plankW: 4, plankLen: 18 });
  const timberDeck = paint('timber', 0x7a5534, { plane: 'xz', grainAxis: 'x', variance: 0.1, plankW: 4, plankLen: 22 });
  const endgrainCol = paint('endgrain', 0xa67c52, { variance: 0.09 });
  const ropePaint = paint('thatch', 0xb39458, { variance: 0.1, courseH: 3, blockW: 5 });
  const boneIvory = paint('plaster', 0xdcd1b8, { variance: 0.09 });
  const tuskPaint = (x, y, z) => {
    const ring = (Math.floor((y + x * 0.4) / 3) % 2 === 0) ? 0.96 : 1.03;
    const tipWarm = clamp((y - 30) / 48, 0, 1);
    const base = lerpColorHex(0x8c714c, 0xe8ddc2, tipWarm);
    return shadeColorHex(base, ring);
  };
  const hidePaint = (x, y, z) => {
    const grain = Math.sin(x * 0.35 + y * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0xc7a26d, 0xe2c796, grain);
  };
  const brassPaint = paint('metal', 0xb88f3b, { variance: 0.1 });
  const crimsonCloth = paint('silk', 0x9e2124, { variance: 0.12 });
  const warpaintRed = 0xc92c24;
  const warpaintTrim = (x, y, z) => {
    if (y % 7 === 0 || (x + y) % 11 === 0) return 0xdca83b;
    return crimsonCloth(x, y, z);
  };
  const meadowGrass = (x, y, z) => {
    const w = Math.sin(x * 0.27 + z * 0.23) + Math.cos((x - z) * 0.19);
    const flower = hash2(x >> 1, z >> 1, 223);
    if (y >= 4 && flower > 0.91) return 0xe8c448;
    if (y >= 4 && flower > 0.87) return 0xd96857;
    if (w > 0.7) return 0x6ea13c;
    if (w > -0.1) return 0x4f7e32;
    return 0x3a6126;
  };
  const greenAmberFlame = (x, y, z) => {
    const swirl = Math.sin(x * 0.55 + y * 0.38 - z * 0.45) * 0.5 + 0.5;
    if (y <= 34) return swirl > 0.5 ? 0xffb324 : 0xd8ff3b;
    if (y <= 38) return swirl > 0.45 ? 0xa6ff33 : 0xffc633;
    return swirl > 0.5 ? 0xffe46b : 0x72f040;
  };

  // ---------------------------------------------------------------------------
  // 1. Meadow Turf Mound & Dry Fieldstone Camp Ring (y = 0..11)
  // ---------------------------------------------------------------------------
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 38, dz / 36);
      const lobe = Math.sin(Math.atan2(dz, dx) * 5.0 + 0.6) * 0.06;
      if (nd > 1.0 + lobe) continue;
      const h = Math.max(
        1,
        Math.round(7.2 * Math.pow(clamp(1 - nd * 0.88, 0, 1), 1.25) + Math.sin(dx * 0.16) * Math.cos(dz * 0.15) * 1.1)
      );
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1) {
          const onForecourt = dz > 16 && Math.abs(dx) < 12;
          if (onForecourt) {
            g.set(x, y, z, fieldStone(x, y, z), 'stone');
          } else if (nd > 0.35 || hash2(x >> 1, z >> 1, 227) > 0.35) {
            g.set(x, y, z, meadowGrass(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, soilPaint(x, y, z), 'soil');
          }
        } else if (y === 0) {
          g.set(x, y, z, soilPaint(x, y, z), 'soil');
        } else {
          g.set(x, y, z, nd < 0.5 ? fieldStone(x, y, z) : soilPaint(x, y, z), nd < 0.5 ? 'stone' : 'soil');
        }
      }
    }
  }
  // Exact even ground anchor stones framing the mound naturally (0.00% drift!)
  pinGroundAnchorsEven(g, minX, maxX, minZ, maxZ, cx, cz, fieldStone, 'stone');

  // Ring of ramshackle fieldstone boulders & wildflower grass tufts
  for (let k = 0; k < 10; k += 1) {
    const ang = (k / 10) * Math.PI * 2 + 0.2;
    if (Math.sin(ang) > 0.72 && Math.abs(Math.cos(ang)) < 0.45) continue; // Keep front approach open
    const bx = Math.round(cx + Math.cos(ang) * 31);
    const bz = Math.round(cz + Math.sin(ang) * 29);
    const r = 4.2 + (k % 3) * 1.1;
    g.ellipsoid(bx, 3, bz, r, r * 0.72, r * 0.9, fieldStone, 'stone');
    g.ellipsoid(bx, 0, bz, r * 0.9, 2.2, r * 0.85, fieldStone, 'stone');
    if (k % 2 === 0) {
      g.ellipsoid(bx + 2, 4, bz + 2, 2.6, 2.8, 2.6, meadowGrass, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Ramshackle Lashed-Timber Dais Platform (y = 0..27)
  // ---------------------------------------------------------------------------
  const pilings = [
    [cx - 24, cz - 18, cx - 22, cz - 16],
    [cx + 24, cz - 18, cx + 22, cz - 16],
    [cx - 26, cz + 14, cx - 23, cz + 13],
    [cx + 26, cz + 14, cx + 23, cz + 13],
    [cx, cz - 22, cx, cz - 20],
  ];
  for (const [bx, bz, tx, tz] of pilings) {
    drawLine6(g, bx, 0, bz, tx, 27, tz, timberDark, 'timber', 2.2);
    // Chunky pale saw-cut endgrain tops on corner posts extending above platform
    const isCorner = Math.abs(bx - cx) > 10;
    if (isCorner) {
      drawLine6(g, tx, 24, tz, tx, 34, tz, timberDark, 'timber', 2.0);
      g.box(tx - 1, 34, tz - 1, tx + 1, 35, tz + 1, endgrainCol, 'endgrain');
    }
    // Thick straw rope lashing collars near top and mid joint
    drawTaperedCylinder(g, tx, 19, tz, 23, 2.9, 2.9, ropePaint, 'thatch', { hollowThickness: 1.2 });
    drawTaperedCylinder(g, bx, 8, bz, 11, 2.9, 2.9, ropePaint, 'thatch', { hollowThickness: 1.2 });
  }
  // Diagonal crooked timber cross-braces under deck
  drawLine6(g, cx - 24, 6, cz - 18, cx + 22, 22, cz - 16, timberDark, 'timber', 1.35);
  drawLine6(g, cx + 24, 6, cz - 18, cx - 22, 22, cz - 16, timberDark, 'timber', 1.35);
  drawLine6(g, cx - 25, 6, cz + 13, cx - 22, 21, cz - 16, timberDark, 'timber', 1.25);
  drawLine6(g, cx + 25, 6, cz + 13, cx + 22, 21, cz - 16, timberDark, 'timber', 1.25);

  // Heavy deck beams with protruding saw-cut endgrain ends (y = 21..24)
  for (const bxOff of [-22, -10, 0, 10, 22]) {
    g.box(cx + bxOff - 1, 21, cz - 24, cx + bxOff + 1, 23, cz + 20, timberDark, 'timber');
    g.box(cx + bxOff - 1, 21, cz + 21, cx + bxOff + 1, 23, cz + 22, endgrainCol, 'endgrain');
    g.box(cx + bxOff - 1, 21, cz - 26, cx + bxOff + 1, 23, cz - 25, endgrainCol, 'endgrain');
  }
  // Irregular lashed plank platform deck (y = 24..26)
  for (let z = cz - 22; z <= cz + 19; z += 1) {
    const jitterX = (z % 4 === 0) ? 2 : 0;
    for (let x = cx - 27 - jitterX; x <= cx + 27 + jitterX; x += 1) {
      if (Math.hypot((x - cx) / 30, (z - (cz - 1)) / 24) > 1.05) continue;
      // Subtle notched goblin ramp edge bevel
      const yTop = (Math.floor(x / 5) % 2 === 0 && z > cz + 17) ? 25 : 26;
      for (let y = 24; y <= yTop; y += 1) {
        g.set(x, y, z, timberDeck(x, y, z), 'timber');
      }
    }
  }
  // Notched-log approach stair ramp from front meadow (+Z) straight to deck
  for (let i = 0; i <= 5; i += 1) {
    const t = i / 5;
    const sz = Math.round(cz + 31 - t * 14);
    const sy = Math.round(5 + t * 20);
    g.box(cx - 10, sy - 2, sz - 2, cx + 10, sy, sz + 2, timberDeck, 'timber');
    if (i % 2 === 0) {
      g.box(cx - 9, 0, sz - 1, cx - 7, sy, sz + 1, timberDark, 'timber');
      g.box(cx + 7, 0, sz - 1, cx + 9, sy, sz + 1, timberDark, 'timber');
    }
  }
  for (const s of [-1, 1]) {
    drawLine6(g, cx + s * 11, 3, cz + 32, cx + s * 11, 25, cz + 17, timberDark, 'timber', 1.45);
    g.box(cx + s * 11 - 1, 0, cz + 31, cx + s * 11 + 1, 5, cz + 33, timberDark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. Giant Hide-Stretched Twin War-Drums & Crossed Bone-Knobbed Drumsticks
  // ---------------------------------------------------------------------------
  // Heavy X-cradle beams bolted solidly to platform deck
  for (const [ox, dr] of [[-11, 11.2], [11, 8.8]]) {
    drawLine6(g, cx + ox - 8, 25, cz - 6, cx + ox + 8, 39, cz + 4, timberDark, 'timber', 1.45);
    drawLine6(g, cx + ox + 8, 25, cz - 6, cx + ox - 8, 39, cz + 4, timberDark, 'timber', 1.45);
    g.box(cx + ox - 7, 25, cz - 7, cx + ox + 7, 28, cz + 5, timberDark, 'timber');
    void dr;
  }
  // Bass left drum (larger, tilted 0.24 rad up toward viewer) + right war-drum (smaller, angled)
  drawDrum(g, cx - 10, 40, cz - 1, -0.24, 11.2, 8, timberDark, hidePaint, warpaintRed, ropePaint, brassPaint);
  drawDrum(g, cx + 11, 37, cz + 2, -0.32, 8.8, 7, timberDark, hidePaint, warpaintRed, ropePaint, brassPaint);
  // Central lashed bridge bar binding the twin drums solidly together
  drawBeam6(g, cx - 4, 34, cz - 3, cx + 4, 34, cz + 2, ropePaint, 'thatch', 1, 2, 2);

  // Two bold crossed bone-knobbed goblin drumsticks perched prominently across the twin drums
  drawTaperedCurve6(g, [[cx - 19, 44, cz + 7], [cx - 6, 52, cz + 6], [cx + 6, 61, cz + 4]], timberDeck, 'timber', 1.3, 1.15, 16);
  g.ellipsoid(cx + 7, 62, cz + 4, 2.5, 2.4, 2.4, boneIvory, 'plaster');
  drawTaperedCurve6(g, [[cx + 18, 41, cz + 8], [cx + 6, 50, cz + 7], [cx - 7, 60, cz + 5]], timberDeck, 'timber', 1.25, 1.1, 16);
  g.ellipsoid(cx - 8, 61, cz + 5, 2.4, 2.3, 2.3, boneIvory, 'plaster');

  // ---------------------------------------------------------------------------
  // 4. Sweeping Curved Carved Tusk-Horns Framing the Dais (y = 26..75)
  // ---------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    // Timber anchor socket seated solidly into platform corner
    g.box(cx + s * 22 - 3, 24, cz - 4, cx + s * 22 + 3, 30, cz + 2, timberDark, 'timber');
    drawTaperedCurve6(
      g,
      [
        [cx + s * 22, 28, cz - 1],
        [cx + s * 33, 44, cz + 4],
        [cx + s * 30, 62, cz - 2],
        [cx + s * 17, 74, cz - 7],
      ],
      tuskPaint,
      'plaster',
      3.0,
      1.15,
      26
    );
    // Brass binding collar bands + crimson warpaint ring stripes hugging tusk curves
    g.ellipsoid(cx + s * 28, 39, cz + 2, 3.1, 2.0, 3.1, brassPaint, 'brass');
    g.ellipsoid(cx + s * 31, 52, cz + 1, 2.6, 1.8, 2.6, warpaintRed, 'fabric');
    g.ellipsoid(cx + s * 24, 67, cz - 5, 2.1, 1.6, 2.1, brassPaint, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Rear Totem Mast, Horned Goblin-King Skull, Bell-Scraps & Crimson Pennant
  // ---------------------------------------------------------------------------
  const mastX = cx;
  const mastZ = cz - 15;
  drawLine6(g, mastX, 0, mastZ, mastX, 94, mastZ, timberDark, 'timber', 2.4);
  // Wide iron/brass mast finial collar at exact y = 95 (4.80m!)
  g.box(mastX - 2, 92, mastZ - 2, mastX + 2, 95, mastZ + 2, brassPaint, 'brass');
  // Rope & brass lash rings down mast
  for (const ry of [38, 52, 66, 80]) {
    drawTaperedCylinder(g, mastX, ry, mastZ, ry + 2, 3.1, 3.1, ry === 66 ? brassPaint : ropePaint, ry === 66 ? 'brass' : 'thatch', { hollowThickness: 1.3 });
  }
  // Carved bone crossbar supporting hanging bronze bell-scraps (y = 66..68)
  drawBeam6(g, mastX - 21, 66, mastZ - 1, mastX + 21, 66, mastZ + 1, boneIvory, 'plaster', 1, 2, 1);
  // Sturdy rear diagonal brace strut so crossbar looks engineered by clever goblins
  drawLine6(g, mastX, 54, mastZ, mastX - 13, 66, mastZ, timberDark, 'timber', 1.25);
  drawLine6(g, mastX, 54, mastZ, mastX + 13, 66, mastZ, timberDark, 'timber', 1.25);
  // Three hanging bronze bell-scraps on 2-vox sturdy rope cords!
  drawBellScrap(g, mastX - 19, 65, mastZ, 6, 6, 2.4, ropePaint, brassPaint);
  drawBellScrap(g, mastX - 12, 65, mastZ, 9, 5, 2.1, ropePaint, brassPaint);
  drawBellScrap(g, mastX + 17, 65, mastZ, 7, 7, 2.6, ropePaint, brassPaint);

  // Massive horned goblin-king skull mounted forward-facing on mast (y = 58..76)
  drawTribalSkull(g, mastX, 62, mastZ + 4, 0, 1, 1.9, boneIvory, 0x26201a, {
    hornCol: tuskPaint,
    hornMat: 'plaster',
    hornSweep: 1.6,
    glowEyesCol: greenAmberFlame,
  });

  // Ragged wind-whipped crimson pennant streaming cleanly to +X (thick 2 vox!)
  drawThickPennant(g, mastX + 2, 91, mastZ, 1, 0.25, 31, 14, 3.2, 0.26, warpaintTrim, 'fabric', {
    forkDepth: 10,
    thickness: 2,
    tatterSeed: 53,
    dropSlope: 0.015,
  });
  // Secondary tattered shorter streamer off left mast shoulder
  drawThickPennant(g, mastX - 2, 82, mastZ, -1, 0.2, 18, 9, 2.2, 0.34, crimsonCloth, 'fabric', {
    forkDepth: 6,
    thickness: 2,
    tatterSeed: 71,
    dropSlope: 0.02,
  });

  // ---------------------------------------------------------------------------
  // 6. Glowing Green-Amber Warpaint Fire-Bowl (front-right dais) & Left Ritual Pot
  // ---------------------------------------------------------------------------
  const fbx = cx + 21;
  const fbz = cz + 13;
  // Tripod cradle seated deep into deck
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    drawLine6(g, fbx + Math.cos(a) * 5.2, 24, fbz + Math.sin(a) * 5.2, fbx + Math.cos(a) * 3.2, 31, fbz + Math.sin(a) * 3.2, timberDark, 'timber', 1.35);
  }
  drawTaperedCylinder(g, fbx, 29, fbz, 33, 4.2, 6.2, fieldStone, 'stone');
  drawTaperedCylinder(g, fbx, 33, fbz, 35, 6.2, 6.5, brassPaint, 'brass', { hollowThickness: 1.6 });
  g.clearBox(fbx - 3, 33, fbz - 3, fbx + 3, 36, fbz + 3);
  // Even 2x2-aligned glowing green-amber warpaint flame core (survives LOD1 cleanly!)
  stampEvenEmissiveBlock(g, fbx - 2, 32, fbz - 2, fbx + 3, 35, fbz + 3, greenAmberFlame);
  stampEvenEmissiveBlock(g, fbx - 1, 36, fbz - 1, fbx + 1, 39, fbz + 1, greenAmberFlame);
  stampEvenEmissiveBlock(g, fbx, 40, fbz, fbx + 1, 41, fbz + 1, greenAmberFlame);

  // Paired smaller green-amber skull lantern pot on front-left dais corner
  const lbx = cx - 22;
  const lbz = cz + 13;
  drawTaperedCylinder(g, lbx, 25, lbz, 31, 3.2, 4.4, fieldStone, 'stone');
  drawTaperedCylinder(g, lbx, 31, lbz, 33, 4.6, 4.8, brassPaint, 'brass', { hollowThickness: 1.4 });
  stampEvenEmissiveBlock(g, lbx - 2, 31, lbz - 2, lbx + 1, 34, lbz + 1, greenAmberFlame);

  // Keep bounds clipped strictly inside exact even box [minX..maxX] x [0..maxY] x [minZ..maxZ]
  g.clearBox(0, maxY + 1, 0, dimX - 1, dimY - 1, dimZ - 1);
  if (minX > 0) g.clearBox(0, 0, 0, minX - 1, dimY - 1, dimZ - 1);
  if (maxX < dimX - 1) g.clearBox(maxX + 1, 0, 0, dimX - 1, dimY - 1, dimZ - 1);
  if (minZ > 0) g.clearBox(0, 0, 0, dimX - 1, dimY - 1, minZ - 1);
  if (maxZ < dimZ - 1) g.clearBox(0, 0, maxZ + 1, dimX - 1, dimY - 1, dimZ - 1);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_approach_forecourt`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.15,
      maxZ: 1.85,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_drum_dais_deck`,
      minX: -1.3,
      maxX: 1.3,
      minZ: -1.1,
      maxZ: 0.9,
      topY: 1.35,
      bottomY: 1.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  return finalizeTotemHandle(entryId, buildGrid(), ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    faction: FACTION,
    lairTier: LAIR_TIER,
    surfaceSpans: SURFACE_SPANS,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '哥布林颅骨战鼓祭台',
  nameEn: 'Goblin Skull Wardrum Dais',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  faction: FACTION,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
