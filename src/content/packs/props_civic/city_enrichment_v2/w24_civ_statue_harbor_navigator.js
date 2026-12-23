import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_civ_statue_harbor_navigator';
const VS = 0.016;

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

// Smooth authentic verdigris bronze patina (zero checkerboard/polka-dot jitter).
function bronzePatina(x, y, z, yMin = 66, yMax = 204, extraOxid = 0) {
  const h = clamp01((y - yMin) / Math.max(1, yMax - yMin));
  const wave1 = Math.sin(x * 0.13 + y * 0.065 + z * 0.11);
  const wave2 = Math.cos(x * 0.09 - y * 0.12 + z * 0.14);
  const flow = clamp01(0.5 + 0.34 * wave1 + 0.16 * wave2);

  const darkBronze = 0x2c261d;
  const midBronze = 0x4b402d;
  const sunlitBronze = 0x76623d;
  const deepVerd = 0x386a5e;
  const brightVerd = 0x579281;

  let col = lerpHex(darkBronze, midBronze, clamp01(0.18 + h * 0.96));
  col = lerpHex(col, sunlitBronze, clamp01((h - 0.3) * 1.1) * (0.45 + 0.55 * flow));
  const oxidMask = clamp01((flow - 0.43) * 2.1 + extraOxid + (1.0 - Math.abs(h - 0.46) * 1.6) * 0.22);
  if (oxidMask > 0.05) {
    col = lerpHex(col, lerpHex(deepVerd, brightVerd, clamp01(h * 0.72 + flow * 0.28)), oxidMask * 0.65);
  }
  return col;
}

function travertineColor(x, y, z, plane = 'xy') {
  const fn = paint('ashlar', 0xd6c8af, { plane, courseH: 7, blockW: 14, blockD: 14, variance: 0.045 });
  const base = fn(x, y, z);
  const vein = Math.sin(y * 0.44 + Math.sin(x * 0.12 + z * 0.12) * 1.3);
  return vein > 0.5 ? lerpHex(base, 0xe5dac6, 0.26) : lerpHex(base, 0xbaaa8e, 0.12);
}

function brassColor(x, y, z) {
  const w = 0.5 + 0.5 * Math.sin(x * 0.19 + y * 0.13 + z * 0.11);
  return lerpHex(0xb88f2d, 0xe3c057, w * 0.72);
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
  const dimX = 108;
  const dimY = 212;
  const dimZ = 108;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  const cx = 54;
  const cz = 54;
  const stoneTrim = (x, y, z) => lerpHex(0xc5b69d, 0xdcd2bc, clamp01(0.45 + 0.45 * Math.sin(x * 0.08 + z * 0.08 + y * 0.2)));
  const stoneDark = (x, y, z) => lerpHex(0xa3957d, 0xbaaa90, clamp01(0.4 + 0.4 * Math.cos(x * 0.1 + z * 0.1)));

  // 1. MOLDED STEPPED TRAVERTINE PEDESTAL WITH ROPE-MOLDING CORNICE (y = 0..70)
  placeChamferedBox(g, cx, cz, 0, 5, 34, 34, 4, stoneDark, 'stone');
  placeChamferedBox(g, cx, cz, 6, 10, 30, 30, 4, stoneTrim, 'ashlar');
  placeChamferedBox(g, cx, cz, 11, 15, 27, 27, 3, stoneDark, 'ashlar');

  // Main travertine die (y = 16..55)
  placeChamferedBox(
    g, cx, cz, 16, 55, 24, 24, 3,
    (x, y, z, dx) => travertineColor(x, y, z, Math.abs(dx) >= 22 ? 'zy' : 'xy'),
    'ashlar'
  );

  // Side recessed panels on +/- X and -Z
  for (const sx of [-1, 1]) {
    g.clearBox(cx + sx * 24, 22, cz - 14, cx + sx * 23, 48, cz + 14);
    g.box(cx + sx * 22, 22, cz - 14, cx + sx * 22, 48, cz + 14, stoneDark, 'stone');
    // Compass star brass emblem inside side panels
    g.ellipsoid(cx + sx * 23, 35, cz, 1.0, 5, 5, brassColor, 'brass');
    g.box(cx + sx * 23, 27, cz, cx + sx * 23, 43, cz, brassColor, 'brass');
    g.box(cx + sx * 23, 35, cz - 8, cx + sx * 23, 35, cz + 8, brassColor, 'brass');
  }
  g.clearBox(cx - 14, 22, cz - 24, cx + 14, 48, cz - 23);
  g.box(cx - 14, 22, cz - 22, cx + 14, 48, cz - 22, stoneDark, 'stone');
  g.ellipsoid(cx, 35, cz - 23, 5, 5, 1.0, brassColor, 'brass');

  // Front (+Z) brass maritime inscription plaque
  g.clearBox(cx - 15, 22, cz + 24, cx + 15, 47, cz + 24);
  g.box(cx - 15, 22, cz + 23, cx + 15, 47, cz + 23, 0x3b3022, 'stone');
  g.box(cx - 14, 23, cz + 24, cx + 14, 46, cz + 24, (x, y) => lerpHex(0x947022, 0xba9238, clamp01((y - 23) / 23)), 'brass');
  g.box(cx - 12, 25, cz + 24, cx + 12, 44, cz + 24, brassColor, 'brass');
  for (const rx of [-13, 13]) {
    for (const ry of [24, 45]) {
      g.set(cx + rx, ry, cz + 25, 0xe8cc6e, 'brass');
    }
  }
  // Engraved maritime anchor / compass relief + inscription bars
  g.box(cx, 36, cz + 25, cx, 42, cz + 25, 0x6f5116, 'brass');
  g.box(cx - 3, 40, cz + 25, cx + 3, 40, cz + 25, 0x6f5116, 'brass');
  g.box(cx - 4, 36, cz + 25, cx + 4, 36, cz + 25, 0x6f5116, 'brass');
  g.box(cx - 9, 32, cz + 25, cx + 9, 32, cz + 25, 0x6f5116, 'brass');
  g.box(cx - 7, 28, cz + 25, cx + 7, 28, cz + 25, 0x6f5116, 'brass');

  // Rope-molding cornice wrapping all 4 sides (y = 56..60, subtle sculpted bronze-gold twist)
  placeChamferedBox(
    g, cx, cz, 56, 60, 26, 26, 3,
    (x, y, z) => {
      const twist = 0.5 + 0.5 * Math.sin((x + z) * 0.5 + y * 0.85);
      return lerpHex(0x8d7130, 0xcba648, twist);
    },
    'brass'
  );
  // Flared travertine cap
  placeChamferedBox(g, cx, cz, 61, 65, 29, 29, 4, stoneTrim, 'ashlar');
  // Bronze plinth plate (y = 66..70)
  placeChamferedBox(g, cx, cz, 66, 70, 23, 23, 3, (x, y, z) => bronzePatina(x, y, z, 66, 78, 0.28), 'metal');
  // Subtle coiled hawser rope on plinth edge beside forward boot
  for (let a = 0; a < 28; a += 1) {
    const ang = (a / 28) * Math.PI * 2;
    const rx = cx - 9 + Math.cos(ang) * 7.5;
    const rz = cz + 7 + Math.sin(ang) * 7.5;
    g.ellipsoid(rx, 71, rz, 1.8, 1.3, 1.8, (x, y, z) => bronzePatina(x, y, z, 68, 76, 0.35), 'metal');
  }

  // 2. BRONZE MARITIME NAVIGATOR (y = 70..204)
  // Cuffed sea boots (contrapposto stance)
  g.box(cx - 11, 70, cz + 1, cx - 4, 77, cz + 12, bronzePatina, 'metal');
  g.box(cx + 4, 70, cz - 7, cx + 11, 77, cz + 4, bronzePatina, 'metal');
  // Boot cuffs & legs
  g.sculptTaperedSpine([
    { x: cx - 7.5, y: 76, z: cz + 5, rx: 4.3, ry: 4.2, rz: 4.6 },
    { x: cx - 7.0, y: 95, z: cz + 3, rx: 4.6, ry: 4.4, rz: 5.0 },
    { x: cx - 5.5, y: 118, z: cz + 1, rx: 5.2, ry: 5.0, rz: 5.8 },
  ], { matKey: 'metal', stepsPerSeg: 12, colorFn: bronzePatina });
  g.sculptTaperedSpine([
    { x: cx + 7.5, y: 76, z: cz - 2, rx: 4.3, ry: 4.2, rz: 4.6 },
    { x: cx + 7.0, y: 95, z: cz - 1, rx: 4.6, ry: 4.4, rz: 5.0 },
    { x: cx + 5.5, y: 118, z: cz, rx: 5.2, ry: 5.0, rz: 5.8 },
  ], { matKey: 'metal', stepsPerSeg: 12, colorFn: bronzePatina });

  // Flowing long navigator greatcoat & wind-blown cloak drapery (dense sampling = ZERO slit gaps)
  for (let y = 84; y <= 142; y += 1) {
    const t = (142 - y) / 58;
    const radX = 10.2 + t * 7.6;
    const radZ = 9.0 + t * 6.8;
    const driftX = -t * 3.8;
    const driftZ = -t * 4.2;
    for (let deg = 0; deg < 160; deg += 1) {
      const ang = (deg / 160) * Math.PI * 2;
      // Leave clean front parting open so cuffed boots & trousers read unmistakably
      if (y < 122 && Math.sin(ang) > 0.64 && Math.abs(Math.cos(ang)) < 0.42) continue;
      const fold = Math.sin(ang * 7.0 + t * 1.8) * (0.8 + t * 1.6);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let dr = 0; dr <= 2; dr += 1) {
        const px = cx + driftX + ca * (radX + fold - dr * 0.9);
        const pz = cz + driftZ + sa * (radZ + fold - dr * 0.9);
        const col = bronzePatina(px, y, pz, 82, 148, 0.14 + Math.max(0, Math.sin(ang * 7.0)) * 0.16);
        g.set(px, y, pz, col, 'metal');
      }
    }
  }

  // Torso, double-breasted coat lapels, belt & high storm collar (fuller 3D Z depth)
  g.sculptTaperedSpine([
    { x: cx, y: 120, z: cz, rx: 9.8, ry: 7.5, rz: 8.6 },
    { x: cx, y: 138, z: cz, rx: 10.4, ry: 8.5, rz: 8.8 },
    { x: cx, y: 156, z: cz, rx: 12.2, ry: 8.2, rz: 9.4 },
    { x: cx, y: 166, z: cz, rx: 6.4, ry: 5.0, rz: 6.4 },
  ], { matKey: 'metal', stepsPerSeg: 12, colorFn: bronzePatina });
  // Waist belt & brass buckle
  g.ellipsoid(cx, 132, cz, 11.2, 2.0, 9.8, brassColor, 'brass');
  g.box(cx - 2, 130, cz + 9.0, cx + 2, 134, cz + 10.4, 0xe8c75e, 'brass');
  // Double-breasted brass coat buttons
  for (const by of [139, 145, 151]) {
    g.set(cx - 3.5, by, cz + 9.2, 0xe2be55, 'brass');
    g.set(cx + 3.5, by, cz + 9.2, 0xe2be55, 'brass');
  }
  // Turned-up storm collar & shoulder epaulettes
  for (let deg = 0; deg < 56; deg += 1) {
    const ang = (deg / 56) * Math.PI * 2;
    if (Math.sin(ang) > 0.72) continue;
    const px = cx + Math.cos(ang) * 8.2;
    const pz = cz + Math.sin(ang) * 7.8;
    for (let y = 160; y <= 167; y += 1) {
      g.set(px, y, pz, bronzePatina(px, y, pz, 158, 172, 0.2), 'metal');
      g.set(px + Math.cos(ang) * -0.9, y, pz + Math.sin(ang) * -0.9, bronzePatina(px, y, pz, 158, 172, 0.2), 'metal');
    }
  }
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 11, 160, cz, 4.4, 1.9, 5.4, brassColor, 'brass');
  }

  // Sculpted head, swept hair & classic tricorn hat
  g.ellipsoid(cx, 176, cz + 0.5, 5.8, 7.0, 7.0, (x, y, z) => bronzePatina(x, y, z, 166, 188, 0.04), 'metal');
  // Nose & strong chin/brow
  g.ellipsoid(cx, 176, cz + 7.6, 1.4, 2.0, 1.8, bronzePatina, 'metal');
  g.box(cx - 3, 178, cz + 6.5, cx + 3, 179.5, cz + 7.6, bronzePatina, 'metal');
  // Swept collar-length hair at rear
  g.ellipsoid(cx, 171, cz - 4.0, 6.0, 5.6, 4.4, (x, y, z) => bronzePatina(x, y, z, 165, 180, 0.25), 'metal');
  // Classic Tricorn Hat (crown + 3-cornered turned-up brim + brass cockade)
  g.ellipsoid(cx, 185, cz + 0.5, 6.6, 4.8, 6.6, (x, y, z) => bronzePatina(x, y, z, 180, 195, 0.16), 'metal');
  for (let deg = 0; deg < 72; deg += 1) {
    const ang = (deg / 72) * Math.PI * 2;
    const corner = Math.max(0, Math.cos(3 * ang - Math.PI / 2));
    const rOuter = 9.5 + corner * 3.8;
    const liftY = 181.5 + corner * 4.5 + (Math.sin(ang) > 0.3 ? 1.5 : 0);
    for (let r = 5.5; r <= rOuter; r += 1) {
      const hx = cx + Math.cos(ang) * r;
      const hz = cz + Math.sin(ang) * r;
      const hy = liftY + ((r - 5.5) / Math.max(1, rOuter - 5.5)) * 2.2;
      g.set(hx, hy, hz, bronzePatina(hx, hy, hz, 180, 198, 0.18), 'metal');
      g.set(hx, hy + 1, hz, bronzePatina(hx, hy + 1, hz, 180, 198, 0.18), 'metal');
    }
  }
  // Brass hat cockade on front-right brim
  g.ellipsoid(cx + 6.5, 186.5, cz + 4.5, 1.8, 2.0, 1.4, brassColor, 'brass');

  // RIGHT arm (viewer's left) raised forward holding recognizable BRASS ASTROLABE
  g.sculptTaperedSpine([
    { x: cx - 11.5, y: 158, z: cz, rx: 4.0, ry: 4.0, rz: 4.0 },
    { x: cx - 17.5, y: 148, z: cz + 7, rx: 3.3, ry: 3.3, rz: 3.3 },
    { x: cx - 16.0, y: 153, z: cz + 17, rx: 2.8, ry: 2.8, rz: 2.8 },
  ], { matKey: 'metal', stepsPerSeg: 10, colorFn: bronzePatina });

  // Brass astrolabe ring, cross-spokes, alidade & crown suspension loop
  const astX = cx - 16;
  const astY = 165;
  const astZ = cz + 18;
  for (let deg = 0; deg < 48; deg += 1) {
    const ang = (deg / 48) * Math.PI * 2;
    const ox = astX + Math.cos(ang) * 9.5;
    const oy = astY + Math.sin(ang) * 9.5;
    g.ellipsoid(ox, oy, astZ, 1.25, 1.25, 1.1, brassColor, 'brass');
  }
  // Cross alidade bars & central boss
  g.sculptCapsule({ x: astX - 8.5, y: astY, z: astZ }, { x: astX + 8.5, y: astY, z: astZ }, 0.9, 0.9, { matKey: 'brass', colorFn: brassColor });
  g.sculptCapsule({ x: astX, y: astY - 9.0, z: astZ }, { x: astX, y: astY + 9.0, z: astZ }, 0.9, 0.9, { matKey: 'brass', colorFn: brassColor });
  g.sculptCapsule({ x: astX - 6.0, y: astY - 6.0, z: astZ }, { x: astX + 6.0, y: astY + 6.0, z: astZ }, 0.85, 0.85, { matKey: 'brass', colorFn: brassColor });
  g.ellipsoid(astX, astY, astZ, 2.0, 2.0, 1.5, 0xebd075, 'brass');
  // Bottom handle stem connecting straight into navigator's hand
  g.box(astX - 1, 152, astZ - 1, astX + 1, 157, astZ + 1, brassColor, 'brass');

  // LEFT arm (viewer's right) extended forward holding extended BRASS SPYGLASS
  g.sculptTaperedSpine([
    { x: cx + 11.5, y: 158, z: cz, rx: 4.0, ry: 4.0, rz: 4.0 },
    { x: cx + 17.0, y: 147, z: cz + 6, rx: 3.3, ry: 3.3, rz: 3.3 },
    { x: cx + 14.0, y: 146, z: cz + 15, rx: 2.8, ry: 2.8, rz: 2.8 },
  ], { matKey: 'metal', stepsPerSeg: 10, colorFn: bronzePatina });

  // Stepped brass spyglass extending forward-upward
  g.sculptTaperedSpine([
    { x: cx + 14, y: 145, z: cz + 12, rx: 1.5, ry: 1.5, rz: 1.5 },
    { x: cx + 14, y: 148, z: cz + 21, rx: 2.1, ry: 2.1, rz: 2.1 },
    { x: cx + 14, y: 151, z: cz + 30, rx: 2.9, ry: 2.9, rz: 2.9 },
  ], { matKey: 'brass', stepsPerSeg: 10, colorFn: brassColor });
  // Lens cap rim
  g.ellipsoid(cx + 14, 151.5, cz + 31, 3.2, 3.2, 1.1, 0xebd075, 'brass');

  // Rolled nautical chart tucked cleanly beneath belt on left hip
  g.sculptCapsule(
    { x: cx + 9.5, y: 132, z: cz - 1 },
    { x: cx + 12.5, y: 120, z: cz + 9 },
    2.4, 2.2, { matKey: 'stone', colorFn: (x, y) => lerpHex(0xccbca0, 0xe4d7be, clamp01((y - 120) / 14)) }
  );
  g.ellipsoid(cx + 11.0, 126, cz + 4, 2.7, 1.2, 2.7, brassColor, 'brass');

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
  name: 'Harbor Navigator Statue',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    tier: 'hero_civic_statue',
    voxelSizeMeters: VS,
    materials: MATS,
    features: ['travertine_pedestal', 'rope_molding_cornice', 'brass_maritime_plaque', 'long_coat_drapery', 'cuffed_boots', 'tricorn_hat', 'brass_astrolabe', 'brass_spyglass', 'rolled_chart'],
  },
};

export const entries = [entry];
export default build;
