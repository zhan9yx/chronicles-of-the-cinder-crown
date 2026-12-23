import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_civ_statue_guild_smith_plinth';
const VS = 0.016;

const MATS = [
  'metal',
  'brass',
  'iron',
  'ashlar',
  'stone',
  'timber',
  'endgrain',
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

// Smooth verdigris-bronze patina (zero checkerboard or random noise).
function bronzePatina(x, y, z, yMin = 62, yMax = 200, extraOxid = 0) {
  const h = clamp01((y - yMin) / Math.max(1, yMax - yMin));
  const wave1 = Math.sin(x * 0.13 + y * 0.07 + z * 0.12);
  const wave2 = Math.cos(x * 0.08 - y * 0.11 + z * 0.14);
  const flow = clamp01(0.5 + 0.34 * wave1 + 0.16 * wave2);

  const darkBronze = 0x2e261d;
  const midBronze = 0x4f412c;
  const sunlitBronze = 0x7b633c;
  const deepVerd = 0x3b6a5d;
  const brightVerd = 0x578f7d;

  let col = lerpHex(darkBronze, midBronze, clamp01(0.2 + h * 0.95));
  col = lerpHex(col, sunlitBronze, clamp01((h - 0.28) * 1.1) * (0.45 + 0.55 * flow));
  const oxidMask = clamp01((flow - 0.48) * 2.0 + extraOxid + (1.0 - Math.abs(h - 0.45) * 1.6) * 0.18);
  if (oxidMask > 0.05) {
    col = lerpHex(col, lerpHex(deepVerd, brightVerd, clamp01(h * 0.7 + flow * 0.3)), oxidMask * 0.6);
  }
  return col;
}

function apronBronze(x, y, z) {
  const base = bronzePatina(x, y, z, 82, 152, -0.08);
  return lerpHex(base, 0x3c2e1f, 0.32);
}

function travertineColor(x, y, z, plane = 'xy') {
  const fn = paint('ashlar', 0xd5c7ad, { plane, courseH: 7, blockW: 15, blockD: 15, variance: 0.045 });
  const base = fn(x, y, z);
  const vein = Math.sin(y * 0.42 + Math.sin(x * 0.12 + z * 0.12) * 1.3);
  return vein > 0.5 ? lerpHex(base, 0xe4d8c3, 0.25) : lerpHex(base, 0xb9a88c, 0.12);
}

function brassColor(x, y, z) {
  const w = 0.5 + 0.5 * Math.sin(x * 0.18 + y * 0.14 + z * 0.12);
  return lerpHex(0xb88d2c, 0xe2be55, w * 0.72);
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
  const dimX = 112;
  const dimY = 206;
  const dimZ = 100;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  const cx = 56;
  const cz = 50;
  const stoneTrim = (x, y, z) => lerpHex(0xc4b59b, 0xdad0ba, clamp01(0.45 + 0.45 * Math.sin(x * 0.08 + z * 0.08 + y * 0.2)));
  const stoneDark = (x, y, z) => lerpHex(0xa1937b, 0xb8a88e, clamp01(0.4 + 0.4 * Math.cos(x * 0.1 + z * 0.1)));

  // 1. STEPPED & CHAMFERED TRAVERTINE PLINTH (y = 0..65)
  placeChamferedBox(g, cx, cz, 0, 5, 38, 33, 4, stoneDark, 'stone');
  placeChamferedBox(g, cx, cz, 6, 10, 34, 29, 4, stoneTrim, 'ashlar');
  placeChamferedBox(g, cx, cz, 11, 14, 31, 26, 3, stoneDark, 'ashlar');

  // Main die (y = 15..52)
  placeChamferedBox(
    g, cx, cz, 15, 52, 28, 23, 3,
    (x, y, z, dx) => travertineColor(x, y, z, Math.abs(dx) >= 26 ? 'zy' : 'xy'),
    'ashlar'
  );

  // Side recessed panels on +/- X
  for (const sx of [-1, 1]) {
    g.clearBox(cx + sx * 28, 21, cz - 14, cx + sx * 27, 46, cz + 14);
    g.box(cx + sx * 26, 21, cz - 14, cx + sx * 26, 46, cz + 14, stoneDark, 'stone');
    g.ellipsoid(cx + sx * 27, 34, cz, 1.0, 7, 7, (x, y, z) => bronzePatina(x, y, z, 24, 46, 0.28), 'metal');
    g.box(cx + sx * 27, 30, cz - 2, cx + sx * 27, 38, cz + 2, brassColor, 'brass');
  }

  // Front (+Z) bright brass guild plaque
  g.clearBox(cx - 17, 21, cz + 23, cx + 17, 45, cz + 23);
  g.box(cx - 17, 21, cz + 22, cx + 17, 45, cz + 22, 0x3b3022, 'stone');
  g.box(cx - 16, 22, cz + 23, cx + 16, 44, cz + 23, (x, y) => lerpHex(0x947022, 0xb99137, clamp01((y - 22) / 22)), 'brass');
  g.box(cx - 14, 24, cz + 23, cx + 14, 42, cz + 23, brassColor, 'brass');
  for (const rx of [-15, 15]) {
    for (const ry of [23, 43]) {
      g.set(cx + rx, ry, cz + 24, 0xe8cc6e, 'brass');
    }
  }
  // Engraved guild anvil icon + inscription bars
  g.box(cx - 4, 37, cz + 24, cx + 4, 39, cz + 24, 0x6f5116, 'brass');
  g.box(cx - 2, 35, cz + 24, cx + 2, 37, cz + 24, 0x6f5116, 'brass');
  g.box(cx - 10, 31, cz + 24, cx + 10, 31, cz + 24, 0x6f5116, 'brass');
  g.box(cx - 8, 27, cz + 24, cx + 8, 27, cz + 24, 0x6f5116, 'brass');

  // Upper cornice molding & bronze plinth plate
  placeChamferedBox(g, cx, cz, 53, 55, 30, 25, 3, stoneDark, 'stone');
  placeChamferedBox(g, cx, cz, 56, 59, 33, 28, 4, stoneTrim, 'ashlar');
  placeChamferedBox(g, cx, cz, 60, 61, 31, 26, 3, stoneDark, 'stone');
  placeChamferedBox(g, cx, cz, 62, 65, 30, 24, 3, (x, y, z) => bronzePatina(x, y, z, 62, 72, 0.25), 'metal');

  // 2. TIMBER STUMP & HORNED IRON ANVIL (x = cx + 16, z = cz + 2)
  const ax = cx + 16;
  const az = cz + 2;
  const barkCol = (x, y, z) => {
    const ridge = Math.sin(Math.atan2(z - az, x - ax) * 14 + Math.sin(y * 0.25) * 0.6);
    return lerpHex(0x4b3827, 0x6b5139, clamp01(0.5 + 0.45 * ridge));
  };
  for (let y = 65; y <= 97; y += 1) {
    const flare = y < 74 ? (74 - y) * 0.25 : 0;
    const rad = 10.2 + flare;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const isTop = y === 97;
        const isBand = y === 75 || y === 76 || y === 91 || y === 92;
        if (isBand && d > rad - 1.4) {
          g.set(ax + dx, y, az + dz, lerpHex(0x3a3e44, 0x555b63, 0.4), 'iron');
        } else if (isTop) {
          const ring = Math.sin(d * 1.4) * 0.5 + 0.5;
          g.set(ax + dx, y, az + dz, lerpHex(0x5c4430, 0x876749, ring * 0.75), 'endgrain');
        } else {
          g.set(ax + dx, y, az + dz, barkCol(ax + dx, y, az + dz), 'timber');
        }
      }
    }
  }

  // Classic horned forged-iron anvil seated firmly on stump (y = 97..120)
  const ironCol = (x, y, z) => lerpHex(0x34383f, 0x5b616b, clamp01((y - 97) / 23 * 0.7 + 0.2 + 0.1 * Math.sin(x * 0.2 + z * 0.2)));
  // Anvil splayed base feet
  g.box(ax - 8, 97, az - 7, ax + 8, 102, az + 7, ironCol, 'forged_metal');
  g.box(ax - 9, 97, az - 8, ax - 4, 101, az + 8, ironCol, 'forged_metal');
  g.box(ax + 4, 97, az - 8, ax + 9, 101, az + 8, ironCol, 'forged_metal');
  // Tapered anvil waist
  g.sculptTaperedSpine([
    { x: ax, y: 102, z: az, rx: 7.0, ry: 3.0, rz: 5.5 },
    { x: ax, y: 108, z: az, rx: 5.5, ry: 3.5, rz: 4.0 },
    { x: ax, y: 113, z: az, rx: 7.8, ry: 3.2, rz: 5.2 },
  ], { matKey: 'forged_metal', stepsPerSeg: 8, colorFn: ironCol });
  // Flat rectangular work face & heel
  g.box(ax - 12, 113, az - 5, ax + 9, 119, az + 5, ironCol, 'forged_metal');
  g.box(ax - 12, 119, az - 5, ax + 9, 120, az + 5, 0x6f7682, 'iron');
  // Hardy hole recess in heel
  g.clearBox(ax - 10, 119, az - 1, ax - 8, 120, az + 1);
  // Iconic curved tapered anvil horn extending toward +X
  g.sculptTaperedSpine([
    { x: ax + 8, y: 116.5, z: az, rx: 3.8, ry: 3.4, rz: 4.5 },
    { x: ax + 14, y: 116.0, z: az, rx: 3.2, ry: 2.8, rz: 3.3 },
    { x: ax + 19, y: 115.8, z: az, rx: 2.2, ry: 2.0, rz: 2.1 },
    { x: ax + 24, y: 116.2, z: az, rx: 1.0, ry: 1.1, rz: 1.0 },
  ], { matKey: 'forged_metal', stepsPerSeg: 10, colorFn: ironCol });

  // 3. BRONZE MASTER SMITH (standing at sx = cx - 10, sz = cz - 2)
  const sx = cx - 10;
  const sz = cz - 2;

  // Heavy cuffed forge boots planted solidly on plinth plate
  g.box(sx - 12, 65, sz - 3, sx - 4, 71, sz + 9, bronzePatina, 'metal');
  g.box(sx + 4, 65, sz - 7, sx + 12, 71, sz + 5, bronzePatina, 'metal');
  // Left leg (forward) & right leg (braced back)
  g.sculptTaperedSpine([
    { x: sx - 8.5, y: 70, z: sz + 2, rx: 4.5, ry: 4.2, rz: 4.8 },
    { x: sx - 8.0, y: 88, z: sz + 1, rx: 5.0, ry: 4.8, rz: 5.6 },
    { x: sx - 6.5, y: 110, z: sz, rx: 6.2, ry: 5.8, rz: 6.8 },
  ], { matKey: 'metal', stepsPerSeg: 12, colorFn: bronzePatina });
  g.sculptTaperedSpine([
    { x: sx + 7.5, y: 70, z: sz - 2, rx: 4.5, ry: 4.2, rz: 4.8 },
    { x: sx + 7.0, y: 88, z: sz - 2, rx: 5.0, ry: 4.8, rz: 5.6 },
    { x: sx + 5.5, y: 110, z: sz - 1, rx: 6.2, ry: 5.8, rz: 6.8 },
  ], { matKey: 'metal', stepsPerSeg: 12, colorFn: bronzePatina });

  // Broad muscular smith torso & chest (rich front-to-back Z depth)
  g.sculptTaperedSpine([
    { x: sx, y: 112, z: sz, rx: 11.2, ry: 7.4, rz: 9.2 },
    { x: sx, y: 128, z: sz, rx: 11.0, ry: 8.2, rz: 9.0 },
    { x: sx, y: 146, z: sz + 1, rx: 13.5, ry: 9.4, rz: 10.2 },
    { x: sx, y: 158, z: sz + 1, rx: 7.2, ry: 5.4, rz: 6.8 },
  ], { matKey: 'metal', stepsPerSeg: 12, colorFn: (x, y, z) => bronzePatina(x, y, z, 110, 162, 0.06) });

  // Sculpted leather-style smith apron with bold vertical folds
  for (let y = 84; y <= 148; y += 1) {
    const t = (148 - y) / 64;
    const halfW = y > 120 ? 8.2 + (1 - (y - 120) / 28) * 3.2 : 11.2 + t * 2.2;
    const zBase = sz + 9.2 + (y < 120 ? t * 2.4 : 0);
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const u = dx / Math.max(1, halfW);
      const fold = Math.sin(u * Math.PI * 2.5) * (0.9 + t * 1.4);
      const z = zBase + fold - u * u * 1.8;
      g.set(sx + dx, y, z, apronBronze(sx + dx, y, z), 'metal');
      g.set(sx + dx, y, z - 1, apronBronze(sx + dx, y, z - 1), 'metal');
      g.set(sx + dx, y, z - 2, apronBronze(sx + dx, y, z - 2), 'metal');
    }
  }
  // Waist belt & bright brass smith buckle wrapping smoothly around full depth
  g.ellipsoid(sx, 120, sz, 12.0, 2.2, 10.6, brassColor, 'brass');
  g.box(sx - 2, 118, sz + 10, sx + 2, 122, sz + 11.5, 0xe8c75e, 'brass');
  // Crossed apron shoulder straps
  for (const sdir of [-1, 1]) {
    g.sculptCapsule(
      { x: sx + sdir * 6.5, y: 148, z: sz + 8.8 },
      { x: sx - sdir * 4.5, y: 121, z: sz - 9.2 },
      1.3, 1.3, { matKey: 'brass', colorFn: brassColor }
    );
  }

  // Sculpted bearded head, strong brow & headband
  g.ellipsoid(sx, 169, sz + 1, 6.6, 7.4, 7.6, (x, y, z) => bronzePatina(x, y, z, 158, 180, 0.04), 'metal');
  // Brow ridge & nose
  g.box(sx - 4, 171, sz + 7, sx + 4, 172, sz + 8.8, bronzePatina, 'metal');
  g.ellipsoid(sx, 168.5, sz + 8.6, 1.5, 2.2, 1.8, bronzePatina, 'metal');
  // Full flowing sculpted smith beard
  g.sculptTaperedSpine([
    { x: sx, y: 166, z: sz + 7.2, rx: 5.8, ry: 4.6, rz: 3.9 },
    { x: sx, y: 159, z: sz + 8.6, rx: 4.8, ry: 4.4, rz: 3.5 },
    { x: sx, y: 152, z: sz + 9.2, rx: 3.0, ry: 3.0, rz: 2.5 },
  ], { matKey: 'metal', stepsPerSeg: 10, colorFn: (x, y, z) => bronzePatina(x, y, z, 150, 168, 0.24) });
  // Hair cap & brass-accented forge brow band
  g.ellipsoid(sx, 174.5, sz + 0.5, 6.9, 4.4, 7.8, (x, y, z) => bronzePatina(x, y, z, 170, 180, 0.2), 'metal');
  g.ellipsoid(sx, 173.5, sz + 1, 7.1, 1.1, 8.0, brassColor, 'brass');

  // Smith LEFT arm (viewer's right) reaching toward anvil holding tongs + hot ingot bar
  g.sculptTaperedSpine([
    { x: sx + 12.5, y: 149, z: sz + 1, rx: 4.6, ry: 4.6, rz: 4.6 },
    { x: sx + 16.5, y: 136, z: sz + 4, rx: 3.8, ry: 3.8, rz: 3.8 },
    { x: sx + 15.0, y: 124, z: sz + 7, rx: 3.4, ry: 3.4, rz: 3.4 },
  ], { matKey: 'metal', stepsPerSeg: 10, colorFn: bronzePatina });
  // Iron tongs bridging from smith hand to anvil face
  g.sculptCapsule(
    { x: sx + 14.5, y: 123, z: sz + 7 },
    { x: ax - 1, y: 121, z: az },
    1.1, 0.9, { matKey: 'iron', colorFn: ironCol }
  );
  g.sculptCapsule(
    { x: sx + 16.0, y: 122, z: sz + 6 },
    { x: ax + 1, y: 121, z: az - 1 },
    1.0, 0.9, { matKey: 'iron', colorFn: ironCol }
  );
  // Brass-bright forged billet/blade blank held on anvil face
  g.box(ax - 3, 120, az - 2, ax + 5, 122, az + 2, brassColor, 'brass');

  // Smith RIGHT arm (viewer's left) raised heroically wielding cross-peen forging hammer
  g.sculptTaperedSpine([
    { x: sx - 12.5, y: 149, z: sz + 1, rx: 4.6, ry: 4.6, rz: 4.6 },
    { x: sx - 18.0, y: 162, z: sz + 3, rx: 3.9, ry: 3.9, rz: 3.9 },
    { x: sx - 16.0, y: 178, z: sz + 5, rx: 3.4, ry: 3.4, rz: 3.5 },
  ], { matKey: 'metal', stepsPerSeg: 10, colorFn: bronzePatina });

  // Forging hammer: haft + brass collar + chamfered iron head
  const hx = sx - 15;
  const hz = sz + 5;
  g.sculptCapsule(
    { x: hx - 2, y: 171, z: hz },
    { x: hx + 4, y: 196, z: hz - 1 },
    1.4, 1.3, { matKey: 'timber', colorFn: (x, y) => lerpHex(0x4a3523, 0x6f5136, clamp01((y - 171) / 25)) }
  );
  g.ellipsoid(hx + 3.5, 193, hz - 1, 2.0, 1.8, 2.0, brassColor, 'brass');
  g.box(hx - 2, 192, hz - 5, hx + 10, 199, hz + 3, ironCol, 'forged_metal');
  g.box(hx + 10, 194, hz - 4, hx + 13, 198, hz + 2, 0x6e7682, 'iron');
  g.box(hx - 6, 193, hz - 3, hx - 2, 198, hz + 1, 0x6e7682, 'iron');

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
  name: 'Guild Smith Statue Plinth',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    tier: 'hero_civic_statue',
    voxelSizeMeters: VS,
    materials: MATS,
    features: ['travertine_plinth', 'brass_guild_plaque', 'timber_stump', 'horned_iron_anvil', 'bronze_smith', 'apron_folds', 'bearded_head', 'raised_hammer', 'tongs'],
  },
};

export const entries = [entry];
export default build;
