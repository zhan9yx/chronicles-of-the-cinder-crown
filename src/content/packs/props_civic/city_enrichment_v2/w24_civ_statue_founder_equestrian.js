import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_civ_statue_founder_equestrian';
const VS = 0.020;

const MATS = [
  'metal',
  'brass',
  'iron',
  'ashlar',
  'stone',
  'forged_metal',
];

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerpHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

// Smooth spatial verdigris bronze patina (zero checkerboard or random speckling).
function bronzePatina(x, y, z, yMin = 70, yMax = 228, extraOxid = 0) {
  const h = clamp01((y - yMin) / Math.max(1, yMax - yMin));
  const wave1 = Math.sin(x * 0.14 + y * 0.07 + z * 0.11);
  const wave2 = Math.cos(x * 0.09 - y * 0.12 + z * 0.15);
  const flow = clamp01(0.5 + 0.34 * wave1 + 0.16 * wave2);

  const darkBronze = 0x2f281f;
  const midBronze = 0x4c402d;
  const sunlitBronze = 0x76613d;
  const deepVerdigris = 0x3b675c;
  const brightVerdigris = 0x568b7a;

  // Base bronze warmth gradient from lower shadowed mass to upper sunlit crests
  let col = lerpHex(darkBronze, midBronze, clamp01(h * 1.15));
  col = lerpHex(col, sunlitBronze, clamp01((h - 0.35) * 1.15) * (0.45 + 0.55 * flow));

  // Broad natural verdigris streaks where rainwater pools/runs
  const oxidMask = clamp01((flow - 0.44) * 2.1 + extraOxid + (1.0 - Math.abs(h - 0.48) * 1.7) * 0.22);
  if (oxidMask > 0.05) {
    const vCol = lerpHex(deepVerdigris, brightVerdigris, clamp01(h * 0.8 + flow * 0.2));
    col = lerpHex(col, vCol, oxidMask * 0.62);
  }
  return col;
}

function armorPatina(x, y, z, yMin = 140, yMax = 220) {
  const h = clamp01((y - yMin) / Math.max(1, yMax - yMin));
  const wave = 0.5 + 0.5 * Math.sin(x * 0.16 - y * 0.09 + z * 0.13);
  const dark = 0x352e23;
  const mid = 0x5c4c34;
  const hi = 0x866d43;
  const verd = 0x49796b;
  let col = lerpHex(dark, mid, clamp01(0.25 + h * 0.85));
  col = lerpHex(col, hi, clamp01((h - 0.2) * 0.9) * (0.5 + 0.5 * wave));
  if (wave > 0.68) col = lerpHex(col, verd, (wave - 0.68) * 1.45);
  return col;
}

function travertineColor(x, y, z, plane = 'xy') {
  const fn = paint('ashlar', 0xd2c4ab, { plane, courseH: 7, blockW: 16, blockD: 16, variance: 0.045 });
  const base = fn(x, y, z);
  const vein = Math.sin(y * 0.45 + Math.sin(x * 0.12 + z * 0.12) * 1.4);
  return vein > 0.5 ? lerpHex(base, 0xe2d7c2, 0.28) : lerpHex(base, 0xb8a78c, 0.12 * (0.5 - vein * 0.5));
}

function brassColor(x, y, z) {
  const w = 0.5 + 0.5 * Math.sin(x * 0.18 + y * 0.14 + z * 0.12);
  return lerpHex(0xb48a2d, 0xdfb953, w * 0.72);
}

function placeChamferedBox(g, cx, cz, y0, y1, hw, hd, chamfer, colorFn, matKey) {
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -hd; dz <= hd; dz += 1) {
      const adz = Math.abs(dz);
      for (let dx = -hw; dx <= hw; dx += 1) {
        const adx = Math.abs(dx);
        if (adx + adz > hw + hd - chamfer) continue;
        const x = cx + dx;
        const z = cz + dz;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z, dx, dz) : colorFn, matKey);
      }
    }
  }
}

export function build(ctx = {}) {
  const dimX = 104;
  const dimY = 236;
  const dimZ = 168;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  const cx = 52;
  const cz = 84;
  const stoneTrim = (x, y, z) => lerpHex(0xc2b399, 0xd8ccb5, clamp01(0.45 + 0.45 * Math.sin(x * 0.08 + z * 0.08 + y * 0.2)));
  const stoneDark = (x, y, z) => lerpHex(0x9e9078, 0xb6a68d, clamp01(0.4 + 0.4 * Math.cos(x * 0.1 + z * 0.1)));

  // 1. STEPPED & CHAMFERED WARM TRAVERTINE PEDESTAL (y = 0..73)
  placeChamferedBox(g, cx, cz, 0, 5, 36, 58, 4, stoneDark, 'stone');
  placeChamferedBox(g, cx, cz, 6, 11, 33, 54, 4, stoneTrim, 'ashlar');
  placeChamferedBox(g, cx, cz, 12, 16, 30, 50, 4, (x, y, z) => lerpHex(stoneTrim(x, y, z), 0xb8a88d, y === 12 ? 0.35 : 0.1), 'ashlar');

  // Main pedestal die (y = 17..58) with orthogonal running-bond travertine
  placeChamferedBox(
    g, cx, cz, 17, 58, 27, 46, 3,
    (x, y, z, dx, dz) => travertineColor(x, y, z, Math.abs(dx) >= 25 ? 'zy' : 'xy'),
    'ashlar'
  );

  // Recessed side relief panels on -X and +X faces
  for (const sx of [-1, 1]) {
    g.clearBox(cx + sx * 27, 24, cz - 33, cx + sx * 26, 51, cz + 33);
    g.box(cx + sx * 25, 24, cz - 33, cx + sx * 25, 51, cz + 33, stoneDark, 'stone');
    // Subtle raised bronze civic emblem relief inside each side panel
    const px = cx + sx * 26;
    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dz = -20; dz <= 20; dz += 1) {
        const ring = Math.hypot(dz * 0.55, dy);
        if (Math.abs(ring - 7.5) <= 1.2 || (Math.abs(dz) <= 1 && Math.abs(dy) <= 8) || (Math.abs(dy - 1) <= 1 && Math.abs(dz) <= 6)) {
          g.set(px, 38 + dy, cz + dz, bronzePatina(px, 38 + dy, cz + dz, 24, 52, 0.35), 'metal');
        } else if (Math.abs(dz) === 19 || Math.abs(dy) === 8) {
          g.set(px, 38 + dy, cz + dz, brassColor(px, 38 + dy, cz + dz), 'brass');
        }
      }
    }
    // Molded frame around side recess
    g.box(cx + sx * 27, 22, cz - 35, cx + sx * 27, 23, cz + 35, stoneTrim, 'stone');
    g.box(cx + sx * 27, 52, cz - 35, cx + sx * 27, 53, cz + 35, stoneTrim, 'stone');
    g.box(cx + sx * 27, 22, cz - 35, cx + sx * 27, 53, cz - 34, stoneTrim, 'stone');
    g.box(cx + sx * 27, 22, cz + 34, cx + sx * 27, 53, cz + 35, stoneTrim, 'stone');
  }

  // Front (+Z) framed brass inscription plaque
  g.clearBox(cx - 19, 25, cz + 46, cx + 19, 49, cz + 46);
  g.box(cx - 19, 25, cz + 45, cx + 19, 49, cz + 45, 0x3b3022, 'stone');
  // Outer brass frame
  g.box(cx - 18, 26, cz + 46, cx + 18, 48, cz + 46, (x, y, z) => lerpHex(0x8e6b21, 0xb89036, clamp01((y - 26) / 22)), 'brass');
  g.box(cx - 16, 28, cz + 46, cx + 16, 46, cz + 46, brassColor, 'brass');
  // Corner raised rivets
  for (const rx of [-17, 17]) {
    for (const ry of [27, 47]) {
      g.set(cx + rx, ry, cz + 47, 0xe5c86b, 'brass');
    }
  }
  // Raised inscription line bars on front plaque
  for (const [ry, hw] of [[42, 12], [38, 10], [34, 13], [30, 8]]) {
    g.box(cx - hw, ry, cz + 47, cx + hw, ry, cz + 47, 0x6f5116, 'brass');
  }

  // Rear (-Z) framed recess with small brass crest
  g.clearBox(cx - 18, 25, cz - 46, cx + 18, 49, cz - 46);
  g.box(cx - 18, 25, cz - 45, cx + 18, 49, cz - 45, stoneDark, 'stone');
  g.ellipsoid(cx, 37, cz - 46, 6, 7, 1.2, brassColor, 'brass');
  g.box(cx - 1, 31, cz - 47, cx + 1, 43, cz - 47, 0x7d5d1a, 'brass');

  // Pedestal upper cornice molding (y = 59..69)
  placeChamferedBox(g, cx, cz, 59, 61, 29, 48, 3, stoneDark, 'stone');
  placeChamferedBox(g, cx, cz, 62, 65, 32, 51, 4, stoneTrim, 'ashlar');
  placeChamferedBox(g, cx, cz, 66, 69, 30, 49, 4, stoneDark, 'stone');

  // Bronze statue plinth plate anchored solidly atop cornice (y = 70..73)
  placeChamferedBox(g, cx, cz, 70, 73, 25, 44, 3, (x, y, z) => bronzePatina(x, y, z, 70, 82, 0.25), 'metal');

  // 2. CONTOURED VERDIGRIS-BRONZE HORSE (facing +Z, y = 73..182)
  const horseMat = 'metal';
  const horseCol = (x, y, z, oxid = 0) => bronzePatina(x, y, z, 73, 185, oxid);

  // Rear Left Leg (grounded)
  g.sculptTaperedSpine([
    { x: cx - 10, y: 135, z: cz - 20, rx: 6.2, ry: 7.5, rz: 7.5 },
    { x: cx - 10, y: 118, z: cz - 24, rx: 4.6, ry: 5.5, rz: 5.6 },
    { x: cx - 9, y: 98, z: cz - 29, rx: 3.1, ry: 3.4, rz: 3.8 },
    { x: cx - 9, y: 80, z: cz - 25, rx: 2.3, ry: 2.4, rz: 2.6 },
    { x: cx - 9, y: 74, z: cz - 24, rx: 3.2, ry: 2.2, rz: 3.5 },
  ], { matKey: horseMat, stepsPerSeg: 14, colorFn: (x, y, z) => horseCol(x, y, z, 0.1) });

  // Rear Right Leg (grounded forward stride)
  g.sculptTaperedSpine([
    { x: cx + 10, y: 135, z: cz - 18, rx: 6.2, ry: 7.5, rz: 7.5 },
    { x: cx + 10, y: 118, z: cz - 17, rx: 4.6, ry: 5.5, rz: 5.6 },
    { x: cx + 9, y: 97, z: cz - 21, rx: 3.1, ry: 3.4, rz: 3.8 },
    { x: cx + 9, y: 80, z: cz - 17, rx: 2.3, ry: 2.4, rz: 2.6 },
    { x: cx + 9, y: 74, z: cz - 16, rx: 3.2, ry: 2.2, rz: 3.5 },
  ], { matKey: horseMat, stepsPerSeg: 14, colorFn: (x, y, z) => horseCol(x, y, z, 0.1) });

  // Front Left Leg (grounded weight-bearing)
  g.sculptTaperedSpine([
    { x: cx - 10, y: 130, z: cz + 17, rx: 5.6, ry: 6.8, rz: 6.4 },
    { x: cx - 9, y: 112, z: cz + 19, rx: 3.7, ry: 4.2, rz: 3.9 },
    { x: cx - 9, y: 96, z: cz + 19, rx: 2.7, ry: 2.9, rz: 2.9 },
    { x: cx - 9, y: 80, z: cz + 19, rx: 2.2, ry: 2.3, rz: 2.4 },
    { x: cx - 9, y: 74, z: cz + 19, rx: 3.1, ry: 2.2, rz: 3.4 },
  ], { matKey: horseMat, stepsPerSeg: 14, colorFn: (x, y, z) => horseCol(x, y, z, 0.08) });

  // Front Right Leg (heroically RAISED foreleg)
  g.sculptTaperedSpine([
    { x: cx + 10, y: 130, z: cz + 18, rx: 5.5, ry: 6.6, rz: 6.2 },
    { x: cx + 10, y: 123, z: cz + 31, rx: 3.6, ry: 3.8, rz: 3.8 },
    { x: cx + 10, y: 116, z: cz + 37, rx: 2.8, ry: 2.8, rz: 2.9 },
    { x: cx + 10, y: 103, z: cz + 32, rx: 2.3, ry: 2.3, rz: 2.4 },
    { x: cx + 10, y: 97, z: cz + 29, rx: 3.1, ry: 2.4, rz: 3.3 },
  ], { matKey: horseMat, stepsPerSeg: 14, colorFn: (x, y, z) => horseCol(x, y, z, 0.14) });

  // Horse torso (haunch -> barrel -> chest -> brisket)
  g.sculptTaperedSpine([
    { x: cx, y: 135, z: cz - 24, rx: 12.5, ry: 12.5, rz: 12.0 },
    { x: cx, y: 133, z: cz - 10, rx: 13.8, ry: 13.2, rz: 13.5 },
    { x: cx, y: 132, z: cz + 4, rx: 13.2, ry: 13.4, rz: 13.5 },
    { x: cx, y: 134, z: cz + 17, rx: 14.0, ry: 14.2, rz: 12.5 },
    { x: cx, y: 130, z: cz + 26, rx: 10.5, ry: 10.8, rz: 8.5 },
  ], { matKey: horseMat, stepsPerSeg: 16, colorFn: (x, y, z) => horseCol(x, y, z, 0.05) });

  // Muscular shoulder & croup contours
  g.ellipsoid(cx - 8, 134, cz + 16, 7.5, 10.5, 8.5, (x, y, z) => horseCol(x, y, z, 0.0), horseMat);
  g.ellipsoid(cx + 8, 134, cz + 16, 7.5, 10.5, 8.5, (x, y, z) => horseCol(x, y, z, 0.0), horseMat);
  g.ellipsoid(cx - 7, 137, cz - 20, 8.5, 10.5, 9.5, (x, y, z) => horseCol(x, y, z, 0.0), horseMat);
  g.ellipsoid(cx + 7, 137, cz - 20, 8.5, 10.5, 9.5, (x, y, z) => horseCol(x, y, z, 0.0), horseMat);
  // Withers crest
  g.ellipsoid(cx, 145, cz + 11, 7.2, 6.0, 9.5, (x, y, z) => horseCol(x, y, z, 0.05), horseMat);

  // Arched noble neck
  g.sculptTaperedSpine([
    { x: cx, y: 138, z: cz + 21, rx: 9.8, ry: 11.2, rz: 10.2 },
    { x: cx, y: 152, z: cz + 27, rx: 7.8, ry: 9.6, rz: 8.6 },
    { x: cx, y: 165, z: cz + 31, rx: 6.4, ry: 7.6, rz: 7.2 },
    { x: cx, y: 174, z: cz + 34, rx: 5.5, ry: 6.2, rz: 6.2 },
  ], { matKey: horseMat, stepsPerSeg: 14, colorFn: (x, y, z) => horseCol(x, y, z, 0.06) });

  // Sculpted horse head & muzzle
  g.sculptTaperedSpine([
    { x: cx, y: 174, z: cz + 35, rx: 5.8, ry: 6.2, rz: 6.8 },
    { x: cx, y: 166, z: cz + 43, rx: 4.5, ry: 4.9, rz: 5.6 },
    { x: cx, y: 158, z: cz + 49, rx: 3.4, ry: 3.5, rz: 3.8 },
  ], { matKey: horseMat, stepsPerSeg: 12, colorFn: (x, y, z) => horseCol(x, y, z, 0.04) });
  // Cheek jowls
  g.ellipsoid(cx - 3.5, 170, cz + 36, 3.2, 4.0, 4.0, (x, y, z) => horseCol(x, y, z, 0.0), horseMat);
  g.ellipsoid(cx + 3.5, 170, cz + 36, 3.2, 4.0, 4.0, (x, y, z) => horseCol(x, y, z, 0.0), horseMat);
  // Swept ears
  for (const sx of [-1, 1]) {
    g.sculptCapsule(
      { x: cx + sx * 3.6, y: 178, z: cz + 33 },
      { x: cx + sx * 4.4, y: 186, z: cz + 32 },
      1.7, 0.7, { matKey: horseMat, colorFn: (x, y, z) => horseCol(x, y, z, 0.1) }
    );
  }
  // Sculpted arched mane flowing along neck crest
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const my = 148 + t * 28;
    const mz = cz + 15 + t * 15;
    const waveX = Math.sin(i * 1.1) * 1.6;
    g.sculptCapsule(
      { x: cx, y: my, z: mz + 2 },
      { x: cx + waveX - 2.0, y: my - 4, z: mz - 5.5 },
      2.6, 1.0, { matKey: horseMat, colorFn: (x, y, z) => horseCol(x, y, z, 0.25) }
    );
  }

  // Flowing sculpted tail sweeping down over rear edge
  g.sculptTaperedSpine([
    { x: cx, y: 141, z: cz - 34, rx: 3.4, ry: 3.8, rz: 3.4 },
    { x: cx, y: 132, z: cz - 44, rx: 4.5, ry: 4.8, rz: 4.0 },
    { x: cx + 1, y: 116, z: cz - 50, rx: 5.2, ry: 5.5, rz: 4.4 },
    { x: cx + 2, y: 98, z: cz - 51, rx: 4.0, ry: 4.2, rz: 3.4 },
    { x: cx + 2, y: 84, z: cz - 48, rx: 2.2, ry: 2.5, rz: 2.0 },
  ], { matKey: horseMat, stepsPerSeg: 14, colorFn: (x, y, z) => horseCol(x, y, z, 0.28) });
  // Side tail locks for lush volume
  g.sculptCapsule({ x: cx - 2, y: 130, z: cz - 44 }, { x: cx - 4, y: 96, z: cz - 49 }, 2.6, 1.1, { matKey: horseMat, colorFn: (x, y, z) => horseCol(x, y, z, 0.3) });
  g.sculptCapsule({ x: cx + 3, y: 129, z: cz - 44 }, { x: cx + 5, y: 94, z: cz - 48 }, 2.6, 1.1, { matKey: horseMat, colorFn: (x, y, z) => horseCol(x, y, z, 0.3) });

  // Bridle, brass bosses & saddle cloth
  for (const sx of [-1, 1]) {
    g.sculptCapsule(
      { x: cx + sx * 4.4, y: 171, z: cz + 38 },
      { x: cx + sx * 3.8, y: 160, z: cz + 46 },
      0.8, 0.8, { matKey: 'brass', colorFn: brassColor }
    );
    g.ellipsoid(cx + sx * 4.1, 160, cz + 46, 1.3, 1.3, 1.0, brassColor, 'brass');
  }
  // Noseband
  g.ellipsoid(cx, 162, cz + 46, 4.1, 1.0, 4.2, brassColor, 'brass');
  // Saddle cloth with brass border draped over flanks
  for (let dz = -11; dz <= 10; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      if (Math.abs(dx) < 11) continue;
      const topY = 144 - Math.floor((Math.abs(dx) - 11) * 1.1);
      const botY = 128;
      for (let y = botY; y <= topY; y += 1) {
        const isTrim = y === botY || y === botY + 1 || Math.abs(dz) >= 9;
        g.set(
          cx + dx, y, cz + dz,
          isTrim ? brassColor(cx + dx, y, cz + dz) : armorPatina(cx + dx, y, cz + dz, 128, 150),
          isTrim ? 'brass' : 'metal'
        );
      }
    }
  }
  // Brass saddle cantle & pommel
  g.ellipsoid(cx, 149, cz - 8, 7.5, 4.0, 3.0, brassColor, 'brass');
  g.ellipsoid(cx, 149, cz + 9, 6.2, 3.8, 2.5, brassColor, 'brass');

  // 3. ARMORED FOUNDER RIDER (y = 116..230)
  // Armored legs & stirrups gripping horse flanks
  for (const sx of [-1, 1]) {
    g.sculptTaperedSpine([
      { x: cx + sx * 9, y: 152, z: cz + 1, rx: 4.5, ry: 4.8, rz: 5.0 },
      { x: cx + sx * 14, y: 138, z: cz + 6, rx: 4.1, ry: 4.2, rz: 4.2 },
      { x: cx + sx * 14, y: 122, z: cz + 3, rx: 3.1, ry: 3.2, rz: 3.3 },
      { x: cx + sx * 14, y: 117, z: cz + 6, rx: 2.8, ry: 2.1, rz: 4.2 },
    ], { matKey: 'forged_metal', stepsPerSeg: 10, colorFn: armorPatina });
    // Stirrup strap & brass loop
    g.sculptCapsule(
      { x: cx + sx * 14.5, y: 136, z: cz + 3 },
      { x: cx + sx * 14.5, y: 116, z: cz + 4 },
      0.8, 0.8, { matKey: 'brass', colorFn: brassColor }
    );
  }

  // Pelvis & armored cuirass torso
  g.sculptTaperedSpine([
    { x: cx, y: 150, z: cz + 1, rx: 8.5, ry: 6.5, rz: 6.8 },
    { x: cx, y: 162, z: cz + 1, rx: 8.0, ry: 6.8, rz: 6.0 },
    { x: cx, y: 175, z: cz + 2, rx: 10.2, ry: 8.0, rz: 6.8 },
    { x: cx, y: 184, z: cz + 2, rx: 6.2, ry: 5.2, rz: 5.4 },
  ], { matKey: 'forged_metal', stepsPerSeg: 12, colorFn: armorPatina });
  // Waist belt with brass buckle
  g.ellipsoid(cx, 159, cz + 1, 8.6, 1.8, 6.8, brassColor, 'brass');
  g.box(cx - 2, 157, cz + 7, cx + 2, 161, cz + 8, 0xe2be59, 'brass');

  // Sculpted shoulder pauldrons
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 11, 179, cz + 1, 5.4, 5.0, 5.5, armorPatina, 'forged_metal');
    g.ellipsoid(cx + sx * 11.8, 176.5, cz + 1, 4.6, 1.6, 5.0, brassColor, 'brass');
  }

  // Flowing sculpted bronze cloak billowing gracefully over horse croup (solid, zero horizontal slots)
  for (let s = 0; s <= 90; s += 1) {
    const t = s / 90;
    const cy = 181 - t * 43;
    // Natural parabolic drape sweeping down behind rider and curving gently over croup
    const czCloak = cz - 4.5 - t * 23 - Math.sin(t * Math.PI * 0.85) * 6.5;
    const halfW = 8.0 + t * 11.0;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const u = dx / Math.max(1, halfW);
      const fold = Math.sin(u * Math.PI * 3.0) * (1.0 + t * 1.9);
      const curveZ = czCloak + fold - (u * u) * 2.4;
      const col = bronzePatina(cx + dx, cy, curveZ, 134, 185, 0.24 + (1 - Math.abs(Math.sin(u * Math.PI * 3.0))) * 0.14);
      const iy = Math.round(cy);
      const iz = Math.round(curveZ);
      g.set(cx + dx, iy, iz, col, 'metal');
      g.set(cx + dx, iy, iz + 1, col, 'metal');
      g.set(cx + dx, iy, iz + 2, col, 'metal');
      g.set(cx + dx, iy - 1, iz + 1, col, 'metal');
    }
  }
  // Connect cloak shoulders firmly to back
  g.box(cx - 9, 176, cz - 6, cx + 9, 182, cz + 2, armorPatina, 'metal');

  // Head & crested knightly helm
  g.ellipsoid(cx, 192, cz + 3, 5.2, 6.4, 5.8, armorPatina, 'forged_metal');
  // Visor beak & brow ridge
  g.ellipsoid(cx, 192, cz + 7.6, 4.3, 3.0, 2.6, (x, y, z) => (y === 193 ? 0x262018 : armorPatina(x, y, z)), 'forged_metal');
  g.box(cx - 3, 195, cz + 7, cx + 3, 196, cz + 8, brassColor, 'brass');
  // Arched helm crest plume
  g.sculptTaperedSpine([
    { x: cx, y: 196, z: cz + 7, rx: 1.5, ry: 2.0, rz: 1.8 },
    { x: cx, y: 202, z: cz + 4, rx: 1.8, ry: 3.4, rz: 2.6 },
    { x: cx, y: 200, z: cz - 3, rx: 1.6, ry: 3.0, rz: 2.6 },
    { x: cx, y: 193, z: cz - 7, rx: 1.2, ry: 2.2, rz: 1.8 },
  ], { matKey: 'brass', stepsPerSeg: 10, colorFn: brassColor });

  // Left arm holding taut reins down to bridle bit
  g.sculptTaperedSpine([
    { x: cx - 11, y: 177, z: cz + 2, rx: 3.4, ry: 3.4, rz: 3.4 },
    { x: cx - 13, y: 165, z: cz + 9, rx: 2.8, ry: 2.8, rz: 2.8 },
    { x: cx - 7, y: 161, z: cz + 18, rx: 2.5, ry: 2.5, rz: 2.6 },
  ], { matKey: 'forged_metal', stepsPerSeg: 10, colorFn: armorPatina });
  // Taut curved reins
  g.sculptCapsule({ x: cx - 7, y: 161, z: cz + 18 }, { x: cx - 4.1, y: 160, z: cz + 46 }, 0.75, 0.75, { matKey: 'brass', colorFn: brassColor });
  g.sculptCapsule({ x: cx - 6, y: 161, z: cz + 19 }, { x: cx + 4.1, y: 160, z: cz + 46 }, 0.7, 0.7, { matKey: 'brass', colorFn: brassColor });

  // Right arm raised heroically gripping sword
  g.sculptTaperedSpine([
    { x: cx + 11, y: 178, z: cz + 2, rx: 3.5, ry: 3.5, rz: 3.5 },
    { x: cx + 17, y: 185, z: cz + 8, rx: 3.0, ry: 3.0, rz: 3.0 },
    { x: cx + 19, y: 196, z: cz + 13, rx: 2.6, ry: 2.6, rz: 2.7 },
  ], { matKey: 'forged_metal', stepsPerSeg: 10, colorFn: armorPatina });

  // Hero raised sword: hilt, pommel, brass crossguard & slender tapered fullered blade
  const swX = cx + 19;
  const swZ = cz + 13;
  g.ellipsoid(swX, 190, swZ, 1.8, 1.8, 1.8, brassColor, 'brass');
  g.box(swX - 1, 191, swZ - 1, swX + 1, 198, swZ + 1, 0x3b3124, 'iron');
  g.box(swX - 7, 198, swZ - 1, swX + 7, 200, swZ + 1, brassColor, 'brass');
  g.sculptTaperedBlade({
    cx: swX,
    cz: swZ,
    yStart: 200,
    yTip: 233,
    baseHalfW: 2,
    edgeColor: 0x7a9a8d,
    coreColor: 0x5c4c34,
    fullerColor: 0x352b1f,
    matKey: 'metal',
  });

  g.pruneFloatingVoxels({ policy: 'ground' });
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Founder Equestrian Statue',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    tier: 'hero_civic_statue',
    voxelSizeMeters: VS,
    materials: MATS,
    features: ['travertine_pedestal', 'brass_plaque', 'side_relief_panels', 'verdigris_horse', 'raised_foreleg', 'armored_rider', 'flowing_cloak', 'raised_sword'],
  },
};

export const entries = [entry];
export default build;
