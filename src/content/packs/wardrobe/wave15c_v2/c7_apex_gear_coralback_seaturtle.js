/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_apex_gear_coralback_seaturtle.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L3): Coralback Seaturtle Shell Cuirass.
 * Domed jade-green dorsal carapace with hexagonal scute seams, cream-sand segmented plastron,
 * open teal-lined collar, branching crimson reef-coral antlers, turtle-scute pauldrons,
 * upper-arm guards, and corded wrist wraps.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const SHELL_ID = 'c7_apex_gear_coralback_seaturtle';
const SHELL_NAME = 'Coralback Seaturtle Shell Cuirass';
const VOX_M = 0.01;
const MAT_LIST = Object.freeze(['scale', 'ashlar', 'glaze', 'fabric']);
const MAT_IDX = Object.freeze({ scale: 1, ashlar: 2, glaze: 3, fabric: 4 });
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

// HeroBody 1cm slice envelopes (xMin, xMax, zMin, zMax) for exact contour clearance
const TORSO_ROWS = Object.freeze({
  89: [-16, 15, -10, 7], 90: [-16, 15, -10, 8], 91: [-16, 15, -10, 8],
  92: [-17, 16, -10, 8], 93: [-17, 16, -10, 8], 94: [-17, 16, -10, 8],
  95: [-17, 16, -10, 8], 96: [-16, 15, -10, 8], 97: [-16, 15, -9, 8],
  98: [-16, 15, -9, 8], 99: [-15, 14, -9, 7], 100: [-15, 14, -9, 7],
  101: [-15, 14, -9, 7], 102: [-14, 13, -9, 7], 103: [-14, 13, -8, 7],
  104: [-14, 13, -8, 7], 105: [-14, 13, -9, 7], 106: [-14, 13, -9, 7],
  107: [-14, 13, -9, 7], 108: [-15, 14, -9, 7], 109: [-15, 14, -9, 7],
  110: [-15, 14, -9, 7], 111: [-15, 14, -9, 8], 112: [-15, 14, -9, 8],
  113: [-16, 15, -9, 8], 114: [-16, 15, -10, 8], 115: [-16, 15, -10, 8],
  116: [-16, 15, -10, 8], 117: [-17, 16, -10, 8], 118: [-17, 16, -10, 8],
  119: [-17, 16, -10, 9], 120: [-17, 16, -10, 9], 121: [-18, 17, -10, 9],
  122: [-18, 17, -10, 9], 123: [-18, 17, -11, 9], 124: [-18, 17, -11, 9],
  125: [-19, 18, -11, 10], 126: [-19, 18, -11, 10], 127: [-19, 18, -11, 10],
  128: [-19, 18, -11, 10], 129: [-18, 17, -11, 10], 130: [-18, 17, -11, 10],
  131: [-18, 17, -11, 10], 132: [-18, 17, -11, 10], 133: [-18, 17, -11, 10],
  134: [-18, 17, -11, 9], 135: [-17, 16, -11, 9], 136: [-17, 16, -11, 9],
  137: [-17, 16, -11, 9], 138: [-17, 16, -11, 9], 139: [-17, 16, -10, 9],
  140: [-17, 16, -10, 8], 141: [-17, 16, -10, 8], 142: [-17, 16, -10, 7],
  143: [-16, 15, -9, 7], 144: [-15, 14, -9, 6], 145: [-13, 12, -8, 5],
  146: [-11, 10, -8, 5], 147: [-10, 9, -7, 4], 148: [-8, 7, -7, 3],
  149: [-7, 6, -7, 2],
});

const UPPER_ARM_L = Object.freeze({
  122: [-29, -21, -7, 2], 123: [-29, -21, -7, 3], 124: [-29, -20, -7, 3],
  125: [-29, -20, -7, 3], 126: [-29, -20, -7, 3], 127: [-28, -19, -7, 3],
  128: [-28, -19, -7, 4], 129: [-28, -19, -7, 4], 130: [-28, -18, -7, 4],
  131: [-28, -18, -7, 4], 132: [-27, -18, -7, 4], 133: [-27, -18, -8, 4],
  134: [-27, -18, -8, 4], 135: [-27, -18, -8, 4], 136: [-27, -18, -8, 4],
  137: [-26, -18, -7, 4], 138: [-26, -18, -7, 4], 139: [-25, -21, -7, 4],
});

const FOREARM_L = Object.freeze({
  96: [-33, -28, 0, 5], 97: [-33, -28, 0, 5], 98: [-33, -28, -1, 5],
  99: [-32, -27, -1, 5], 100: [-32, -27, -1, 5], 101: [-32, -27, -2, 4],
  102: [-32, -27, -2, 4], 103: [-32, -26, -3, 4],
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHELL_ID,
  entryId: SHELL_ID,
  label: SHELL_NAME,
  labelZh: '珊甲护胸铠',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveReefColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const jade = normalizeHexNumber(dp.primary, 0x246257);
  const plastron = normalizeHexNumber(dp.secondary, 0xd4c294);
  const coral = normalizeHexNumber(dp.accent, 0xe45740);
  const pearl = normalizeHexNumber(dp.metal, 0xebf2ee);
  const kelp = normalizeHexNumber(dp.fabric ?? dp.leather, 0x354032);
  return {
    dye: {
      primary: hexNumberToString(jade),
      secondary: hexNumberToString(plastron),
      accent: hexNumberToString(coral),
      metal: hexNumberToString(pearl),
      fabric: hexNumberToString(kelp),
    },
    tones: {
      jadeMain: jade,
      jadeLight: scaleLinearHex(jade, 1.24),
      jadeDeep: scaleLinearHex(jade, 0.56),
      jadeSeam: scaleLinearHex(jade, 0.38),
      plastronMain: plastron,
      plastronLight: scaleLinearHex(plastron, 1.16),
      plastronShade: scaleLinearHex(plastron, 0.72),
      coralBase: coral,
      coralMid: scaleLinearHex(coral, 1.16),
      coralTip: scaleLinearHex(coral, 1.38),
      coralDark: scaleLinearHex(coral, 0.68),
      pearlMain: pearl,
      pearlShade: scaleLinearHex(pearl, 0.80),
      kelpMain: kelp,
      kelpDark: scaleLinearHex(kelp, 0.62),
      liningTeal: 0x1a3f3a,
    },
  };
}

function createVoxelLedger() {
  const byCoord = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (byCoord.has(key)) return;
    byCoord.set(key, { x: ix, y: iy, z: iz, color, material, bone, region });
  };
  const overwrite = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    byCoord.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };
  const has = (x, y, z) => byCoord.has(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  const remove = (x, y, z) => byCoord.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  const toParts = () => {
    const grouped = new Map();
    for (const v of byCoord.values()) {
      if (!grouped.has(v.bone)) grouped.set(v.bone, []);
      grouped.get(v.bone).push(v);
    }
    const order = ['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
    const parts = [];
    for (const b of order) {
      if (grouped.has(b) && grouped.get(b).length > 0) {
        parts.push({ bone: b, voxels: grouped.get(b) });
      }
    }
    return parts;
  };
  const pruneFloating = () => {
    const visited = new Set();
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    let best = null;
    for (const startKey of byCoord.keys()) {
      if (visited.has(startKey)) continue;
      const comp = [];
      const q = [startKey];
      visited.add(startKey);
      while (q.length) {
        const k = q.pop();
        comp.push(k);
        const v = byCoord.get(k);
        for (const [dx, dy, dz] of dirs) {
          const nk = `${v.x + dx},${v.y + dy},${v.z + dz}`;
          if (byCoord.has(nk) && !visited.has(nk)) {
            visited.add(nk);
            q.push(nk);
          }
        }
      }
      if (!best || comp.length > best.length) best = comp;
    }
    if (!best) return 0;
    const keep = new Set(best);
    let pruned = 0;
    for (const k of [...byCoord.keys()]) {
      if (!keep.has(k)) {
        byCoord.delete(k);
        pruned += 1;
      }
    }
    return pruned;
  };
  return { put, overwrite, has, remove, pruneFloating, toParts, byCoord };
}

function growReefAntler(ledger, root, dir, steps, baseR, tones) {
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rad = Math.max(0.75, baseR * (1 - u * 0.56));
    const cx = root.x + dir.x * i + Math.sin(u * Math.PI) * (dir.bendX || 0);
    const cy = root.y + dir.y * i;
    const cz = root.z + dir.z * i + Math.sin(u * Math.PI) * (dir.bendZ || 0);
    const ri = Math.ceil(rad);
    for (let ox = -ri; ox <= ri; ox += 1) {
      for (let oy = -ri; oy <= ri; oy += 1) {
        for (let oz = -ri; oz <= ri; oz += 1) {
          if (Math.hypot(ox, oy, oz) > rad) continue;
          const col = u > 0.72
            ? tones.coralTip
            : u > 0.42
              ? tones.coralMid
              : (i % 3 === 0 ? tones.coralDark : tones.coralBase);
          ledger.overwrite(cx + ox, cy + oy, cz + oz, col, 'glaze', root.bone, root.region);
        }
      }
    }
  }
}

function buildWearableData(options = {}) {
  const { dye, tones } = resolveReefColors(options);
  const ledger = createVoxelLedger();

  // 1. Torso carapace (dorsal domed shell on BACK) & segmented plastron (CHEST/ABDOMEN)
  for (let y = 93; y <= 145; y += 1) {
    const b = TORSO_ROWS[y];
    if (!b) continue;
    const [bx0, bx1, bz0, bz1] = b;
    const cx = (bx0 + bx1) * 0.5;
    const cz = (bz0 + bz1) * 0.5;
    const f = (y - 92) / 53;
    const domeBack = Math.sin(f * Math.PI) * 5.2;
    const bone = y <= 115 ? 'spine' : 'chest';

    // Keep sides trimmed cleanly around armhole path while clearing torso corners
    const sidePad = 2.15;
    const frontPad = 2.6;
    const backPad = 2.6 + domeBack;

    const rxOut = (bx1 - bx0) * 0.5 + sidePad;
    const rzFront = (bz1 - cz) + frontPad;
    const rzBack = (cz - bz0) + backPad;
    const wall = 1.75;

    for (let z = Math.floor(cz - rzBack - 1); z <= Math.ceil(cz + rzFront + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rzUse = dz < 0 ? rzBack : rzFront;
        const qo = Math.pow(Math.abs(dx) / rxOut, 4) + Math.pow(Math.abs(dz) / rzUse, 4);
        const qi = Math.pow(Math.abs(dx) / Math.max(2, rxOut - wall), 4) + Math.pow(Math.abs(dz) / Math.max(2, rzUse - wall), 4);
        if (qo > 1.0 || qi < 1.0) continue;

        // Open U-shaped neckline on front upper chest for clear neck visibility
        if (y >= 139 && dz > 1.5 && Math.abs(dx) < 5.5 + (y - 139) * 0.9) continue;
        // High collar opening around neck base
        if (y >= 143 && dz > -2 && Math.abs(dx) < 8.5) continue;
        // Generous armhole clearance notches on chest flanks for neutral + raise poses
        if (y >= 123 && y <= 145 && Math.abs(dx) > (bx1 - cx) - 2.2 && dz > -10 && dz < 7) continue;
        // Slight hip flank arch at bottom hem for step pose leg swing
        if (y <= 94 && Math.abs(dx) > 12 && dz > -6 && dz < 9) continue;

        const isBack = dz < -2;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : 'ABDOMEN';

        // Hexagonal scute grid pattern on dorsal carapace
        const hexRow = Math.floor((y - 92) / 8);
        const hexShift = (hexRow % 2) * 5;
        const isScuteSeam = isBack && (((y - 92) % 8 === 0) || (Math.abs(Math.round(dx) + hexShift) % 10 === 0));
        const isBackRim = isBack && (y === 92 || y === 93 || y === 145 || Math.abs(dx) > rxOut - 2.3);
        const isFrontPlastron = dz > 3.5 && Math.abs(dx) < 11.5 && y >= 97 && y <= 137;
        const isStrap = !isFrontPlastron && !isBack && (y === 104 || y === 116 || y === 126);
        const isPearlRivet = isStrap && (Math.abs(Math.round(dz) - Math.round(cz)) <= 1);
        const isCollarLining = (y >= 138 && y <= 144 && dz > 0 && Math.abs(dx) >= 4.5 + (y - 138) * 0.7 && Math.abs(dx) <= 7.8 + (y - 138) * 0.7);

        let col = tones.jadeMain;
        let mat = 'scale';
        if (isCollarLining) {
          col = tones.liningTeal;
          mat = 'fabric';
        } else if (isPearlRivet) {
          col = tones.pearlMain;
          mat = 'glaze';
        } else if (isStrap) {
          col = y % 2 === 0 ? tones.kelpMain : tones.kelpDark;
          mat = 'fabric';
        } else if (isFrontPlastron) {
          const plSeam = ((y - 97) % 7 === 0) || Math.abs(dx) < 0.9;
          if (plSeam) {
            col = tones.kelpDark;
            mat = 'fabric';
          } else {
            col = ((y + Math.abs(Math.round(dx))) % 5 === 0) ? tones.plastronLight : (dz > bz1 + 1.5 ? tones.plastronMain : tones.plastronShade);
            mat = 'ashlar';
          }
        } else if (isBackRim) {
          col = tones.plastronShade;
          mat = 'ashlar';
        } else if (isScuteSeam) {
          col = tones.jadeSeam;
          mat = 'scale';
        } else if (isBack) {
          col = (hexRow % 2 === 0 && (Math.abs(Math.round(dx)) % 3 === 0)) ? tones.jadeLight : (dz < bz0 - 4 ? tones.jadeMain : tones.jadeDeep);
          mat = 'scale';
        } else {
          col = y % 4 === 0 ? tones.jadeDeep : tones.jadeMain;
        }
        ledger.put(x, y, z, col, mat, bone, region);
      }
    }
  }

  // 2. Sculpted curved carapace back-ridge bosses & pearl rivets
  for (let y = 102; y <= 140; y += 9) {
    const b = TORSO_ROWS[y];
    if (!b) continue;
    const f = (y - 92) / 53;
    const bz = Math.round(b[2] - 2.6 - Math.sin(f * Math.PI) * 5.2);
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.abs(dx) + Math.abs(dy) > 2) continue;
        ledger.overwrite(dx - 0.5, y + dy, bz, (dx === 0 && dy === 0) ? tones.pearlMain : tones.jadeLight, (dx === 0 && dy === 0) ? 'glaze' : 'scale', 'chest', 'BACK');
      }
    }
  }

  // 3. Asymmetric branching crimson reef-coral antlers on dorsal carapace (chest / BACK)
  growReefAntler(ledger, { x: -10, y: 136, z: -17, bone: 'chest', region: 'BACK' }, { x: -0.45, y: 0.72, z: -0.45, bendX: -1.5 }, 11, 2.2, tones);
  growReefAntler(ledger, { x: -14, y: 141, z: -20, bone: 'chest', region: 'BACK' }, { x: 0.25, y: 0.85, z: -0.25 }, 7, 1.5, tones);
  growReefAntler(ledger, { x: 10, y: 135, z: -17, bone: 'chest', region: 'BACK' }, { x: 0.50, y: 0.75, z: -0.42, bendX: 1.5 }, 13, 2.3, tones);
  growReefAntler(ledger, { x: 15, y: 141, z: -20, bone: 'chest', region: 'BACK' }, { x: -0.22, y: 0.86, z: -0.28 }, 7, 1.4, tones);

  // 4. Turtle-scute shoulder pauldrons bound strictly to shoulder.L / shoulder.R (y>=145)
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const baseX = sgn < 0 ? -15 : 14;
    for (let s = 0; s <= 11; s += 1) {
      const f = s / 11;
      const px = baseX + sgn * s;
      const archY = 146.5 - f * 1.5;
      const pyBase = Math.max(145, Math.round(archY));
      const zHalf = 6.5 - f * 1.0;
      for (let dz = -Math.ceil(zHalf); dz <= Math.ceil(zHalf); dz += 1) {
        const isRim = s === 11 || Math.abs(dz) >= Math.ceil(zHalf) - 1;
        const isRidge = Math.abs(dz) <= 1;
        const py = pyBase + (isRidge ? 1 : 0);
        const col = isRim || isRidge ? tones.plastronMain : (s % 2 === 0 ? tones.jadeMain : tones.jadeDeep);
        const mat = isRim || isRidge ? 'ashlar' : 'scale';
        ledger.put(Math.round(px), py, -2 + dz, col, mat, bone, region);
        ledger.put(Math.round(px), 145, -2 + dz, tones.jadeDeep, 'scale', bone, region);
      }
    }
    // Short flared rim lip clearing upperArm in raise pose (y>=144)
    const outerX = sgn < 0 ? -25 : 24;
    for (let dz = -5; dz <= 2; dz += 1) {
      ledger.put(outerX, 145, -2 + dz, tones.plastronMain, 'ashlar', bone, region);
      ledger.put(outerX, 144, -2 + dz, tones.jadeMain, 'scale', bone, region);
    }
    // Bridge shoulder arch cleanly to upper torso carapace and slope down onto armhole rim
    for (let dz = -6; dz <= 2; dz += 1) {
      for (let py = 141; py <= 146; py += 1) {
        ledger.put(sgn < 0 ? -14 : 13, py, -2 + dz, py >= 145 ? tones.plastronMain : tones.jadeDeep, py >= 145 ? 'ashlar' : 'scale', 'chest', dz < -1 ? 'BACK' : 'CHEST');
      }
      ledger.put(sgn < 0 ? -15 : 14, 144, -2 + dz, tones.jadeMain, 'scale', bone, region);
      ledger.put(sgn < 0 ? -15 : 14, 145, -2 + dz, tones.plastronMain, 'ashlar', bone, region);
    }
    // Right shoulder coral crest bud for asymmetric apex silhouette
    if (sgn > 0) {
      growReefAntler(ledger, { x: 22, y: 146, z: -2, bone: 'shoulder.R', region: 'UPPER_ARM_R' }, { x: 0.60, y: 0.75, z: -0.20 }, 6, 1.6, tones);
    }
  }

  // 5. Connected upper-arm shell sleeves (upperArm.L / upperArm.R, y=112..138)
  const fullUpperL = {
    112: [-31, -23, -6, 2], 113: [-31, -23, -6, 2], 114: [-30, -23, -6, 2],
    115: [-30, -23, -7, 2], 116: [-30, -22, -7, 2], 117: [-30, -22, -7, 2],
    118: [-30, -22, -7, 2], 119: [-30, -22, -7, 2], 120: [-29, -21, -7, 2],
    121: [-29, -21, -7, 2], 122: [-29, -21, -7, 2], 123: [-29, -21, -7, 3],
    124: [-29, -20, -7, 3], 125: [-29, -20, -7, 3], 126: [-29, -20, -7, 3],
    127: [-28, -19, -7, 3], 128: [-28, -19, -7, 4], 129: [-28, -19, -7, 4],
    130: [-28, -18, -7, 4], 131: [-28, -18, -7, 4], 132: [-27, -18, -7, 4],
    133: [-27, -18, -8, 4], 134: [-27, -18, -8, 4], 135: [-27, -18, -8, 4],
    136: [-27, -18, -8, 4], 137: [-26, -18, -7, 4], 138: [-26, -18, -7, 4],
    139: [-26, -18, -7, 4], 140: [-26, -18, -7, 4], 141: [-26, -18, -7, 4],
    142: [-26, -18, -7, 4], 143: [-26, -18, -7, 3], 144: [-25, -18, -6, 3],
  };
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 112; y <= 144; y += 1) {
      const ref = fullUpperL[y];
      if (!ref) continue;
      const x0 = sgn < 0 ? ref[0] : -ref[1] - 1;
      const x1 = sgn < 0 ? ref[1] : -ref[0] - 1;
      const z0 = ref[2];
      const z1 = ref[3];
      const cx = (x0 + x1) * 0.5;
      const cz = (z0 + z1) * 0.5;
      const rx = (x1 - x0) * 0.5 + 2.7;
      const rz = (z1 - z0) * 0.5 + 2.7;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          // Omit inner armpit wall that would intersect chest ribcage
          if (y >= 116 && y <= 142 && sgn < 0 && x > -21) continue;
          if (y >= 116 && y <= 142 && sgn > 0 && x < 20) continue;
          const qo = Math.pow(Math.abs(x - cx) / rx, 3.6) + Math.pow(Math.abs(z - cz) / rz, 3.6);
          const qi = Math.pow(Math.abs(x - cx) / Math.max(1.3, rx - 1.3), 3.6) + Math.pow(Math.abs(z - cz) / Math.max(1.3, rz - 1.3), 3.6);
          if (qo > 1.0 || qi < 1.0) continue;
          const isRim = y === 124 || y === 135 || y === 112 || y === 144;
          const isBand = y === 129 || y === 130;
          const col = isRim ? tones.plastronMain : (isBand ? tones.coralBase : (y < 124 ? tones.kelpMain : tones.jadeMain));
          const mat = isRim ? 'ashlar' : (isBand ? 'glaze' : (y < 124 ? 'fabric' : 'scale'));
          ledger.put(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  // 6. Corded reef wrist-wraps connected to elbow (forearm.L / forearm.R, y=96..111)
  const fullForeL = {
    96: [-33, -28, 0, 5], 97: [-33, -28, 0, 5], 98: [-33, -28, -1, 5],
    99: [-32, -27, -1, 5], 100: [-32, -27, -1, 5], 101: [-32, -27, -2, 4],
    102: [-32, -27, -2, 4], 103: [-32, -26, -3, 4], 104: [-32, -26, -3, 4],
    105: [-32, -26, -3, 4], 106: [-32, -25, -4, 4], 107: [-32, -25, -4, 4],
    108: [-32, -24, -5, 4], 109: [-31, -24, -5, 3], 110: [-31, -24, -6, 3],
    111: [-31, -24, -6, 2],
  };
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const region = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 96; y <= 111; y += 1) {
      const ref = fullForeL[y];
      if (!ref) continue;
      const x0 = sgn < 0 ? ref[0] : -ref[1] - 1;
      const x1 = sgn < 0 ? ref[1] : -ref[0] - 1;
      const z0 = ref[2];
      const z1 = ref[3];
      const cx = (x0 + x1) * 0.5;
      const cz = (z0 + z1) * 0.5;
      const rx = (x1 - x0) * 0.5 + 2.7;
      const rz = (z1 - z0) * 0.5 + 2.7;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const qo = Math.pow(Math.abs(x - cx) / rx, 3.6) + Math.pow(Math.abs(z - cz) / rz, 3.6);
          const qi = Math.pow(Math.abs(x - cx) / Math.max(1.2, rx - 1.3), 3.6) + Math.pow(Math.abs(z - cz) / Math.max(1.2, rz - 1.3), 3.6);
          if (qo > 1.0 || qi < 1.0) continue;
          const isPearl = y === 100 && ((sgn < 0 && x <= cx) || (sgn > 0 && x >= cx)) && Math.abs(z - cz) < 1.2;
          const isWrap = y <= 103;
          const col = isPearl ? tones.pearlShade : (isWrap ? (y % 2 === 0 ? tones.kelpMain : tones.jadeDeep) : tones.kelpDark);
          const mat = isPearl ? 'glaze' : (y % 2 === 0 || !isWrap ? 'fabric' : 'scale');
          ledger.put(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  ledger.pruneFloating();

  return {
    dye,
    wearable: {
      id: SHELL_ID,
      name: SHELL_NAME,
      voxelSizeMeters: VOX_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: ledger.toParts(),
    },
  };
}

function buildDisplayGrid(wearable, lodLevel) {
  let minX = Infinity; let minY = Infinity; let minZ = Infinity;
  let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;
  const flat = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      flat.push(v);
      if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
      if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
    }
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const ox = minX - 2;
  const oy = minY - 2;
  const oz = minZ - 2;
  const sx = Math.max(8, Math.ceil((maxX - minX + 5) / stride));
  const sy = Math.max(8, Math.ceil((maxY - minY + 5) / stride));
  const sz = Math.max(8, Math.ceil((maxZ - minZ + 5) / stride));
  const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOX_M * stride, materialKeys: MAT_LIST });
  for (const v of flat) {
    const gx = Math.floor((v.x - ox) / stride);
    const gy = Math.floor((v.y - oy) / stride);
    const gz = Math.floor((v.z - oz) / stride);
    if (!g.inBounds(gx, gy, gz)) continue;
    const mi = MAT_IDX[v.material] || 1;
    g.set(gx, gy, gz, v.color, mi);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = buildWearableData(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildDisplayGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(SHELL_ID, grid, {
    lodLevel,
    id: SHELL_ID,
    entryId: SHELL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
