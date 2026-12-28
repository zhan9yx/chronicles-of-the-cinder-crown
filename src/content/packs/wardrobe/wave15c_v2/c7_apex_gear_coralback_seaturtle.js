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

// Canonical body_cage_8head_v1 reference torso rings (cm): [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [89, 0, -0.1, 17.1, 8.6, 10.2],
  [94, 0, -0.1, 17.2, 8.9, 10.2],
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
  [110, 0, -1.0, 14.7, 9.4, 8.1],
  [117, 0, -1.3, 16.5, 10.4, 8.5],
  [126, 0, -1.4, 18.7, 12.1, 9.5],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
]);

// Right-side (+X) HeroBody reference arm rings (cm); mirrored cleanly for left (-X)
const HERO_ARM_RINGS = Object.freeze([
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
  [143, 18.4, -1.5, 3.35, 3.9, 3.9],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  let idx = 0;
  while (idx < rings.length - 2 && cy > rings[idx + 1][0]) idx += 1;
  const a = rings[idx];
  const b = rings[idx + 1];
  const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [
    cy,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
    a[4] + (b[4] - a[4]) * t,
    a[5] + (b[5] - a[5]) * t,
  ];
}

function shellTone(hex, x, y, z, amp = 0.04) {
  const h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 9 - 4;
  return scaleLinearHex(hex, 1 + (h / 4) * amp) & 0xffffff;
}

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
    'spine', 'chest',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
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
    byCoord.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };
  const overwrite = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    byCoord.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };
  const has = (x, y, z) => byCoord.has(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  const remove = (x, y, z) => byCoord.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  const toParts = () => {
    const grouped = new Map();
    for (const v of byCoord.values()) {
      if (!grouped.has(v.bone)) grouped.set(v.bone, []);
      grouped.get(v.bone).push(v);
    }
    const order = ['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'];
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
          ledger.overwrite(cx + ox, cy + oy, cz + oz, shellTone(col, Math.round(cx + ox), Math.round(cy + oy), Math.round(cz + oz), 0.03), 'glaze', root.bone, root.region);
        }
      }
    }
  }
}

function buildWearableData(options = {}) {
  const { dye, tones } = resolveReefColors(options);
  const ledger = createVoxelLedger();
  const torsoPow = 2.42;
  const armPow = 2.25;

  // 1. Snug inner torso shell + thick outward convex domed jade dorsal carapace & cream plastron (y=93..146)
  // Keeping inner back wall snug while doming outward preserves the thick turtle shell silhouette
  // AND shadows the outer dome/antlers for tight green clearance across all 12 admissible races.
  for (let y = 93; y <= 146; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const f = Math.max(0, Math.min(1, (y - 93) / 53));
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.15;
    let clearF = 1.32;
    let clearB = 1.32;
    let wall = 1.30;
    if (y <= 98) {
      clearX = 1.30;
      clearF = 1.25;
      clearB = 1.30;
      wall = 1.28;
    } else if (y <= 115) {
      clearX = 1.32;
      clearF = 1.34;
      clearB = 1.38;
      wall = 1.30;
    } else if (y <= 128) {
      clearX = 1.04;
      clearF = 1.26;
      clearB = 1.22;
      wall = 1.20;
    } else if (y <= 140) {
      clearX = 0.90;
      clearF = 0.92;
      clearB = 0.94;
      wall = 1.18;
    } else if (y <= 144) {
      clearX = 0.86;
      clearF = 0.86;
      clearB = 0.88;
      wall = 1.14;
    } else {
      clearX = 0.78;
      clearF = 0.76;
      clearB = 0.80;
      wall = 1.06;
    }

    const inRx = bodyRx + clearX;
    const inFront = bodyFront + clearF;
    const inBack = bodyBack + clearB;
    const domeMax = Math.sin(f * Math.PI) * 3.8;

    const zLo = Math.floor(cz - inBack - wall - domeMax - 5);
    const zHi = Math.ceil(cz + inFront + wall + 5);
    const xLo = Math.floor(-(inRx + wall) - 2);
    const xHi = Math.ceil((inRx + wall) + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);

        const spineW = Math.max(0, 1 - (ax / 20.5) ** 4);
        const hipW = Math.max(0, 1 - (ax / 25.5) ** 4);
        const chestW = Math.max(0, 1 - (ax / 16.5) ** 2);
        let frontEase = 0;
        let backEase = 0;
        if (y <= 98) {
          const hipPeak = Math.exp(-(((y - 90.0) / 6.5) ** 2));
          const hipCorner = Math.exp(-(((ax - 13.5) / 3.5) ** 2)) * Math.exp(-(((y - 92.0) / 3.8) ** 2)) * 0.75;
          frontEase = (y >= 96 ? (y - 95) * 0.55 : 0.15) * spineW;
          backEase = (0.72 + hipPeak * 2.75 + (y >= 95 ? (y - 94) * 0.45 : 0)) * hipW + hipCorner;
        } else if (y <= 115) {
          const isMidBelly = y >= 99 && y <= 107;
          frontEase = (isMidBelly ? 3.55 : 2.30) * spineW;
          backEase = (y <= 103 ? 3.10 : 2.55) * spineW;
        } else if (y <= 135) {
          frontEase = (y <= 124 ? 1.45 : 0.65) * chestW;
          backEase = (y <= 131 ? 1.75 : 0.95) * chestW;
        } else if (y <= 143) {
          backEase = 0.58 * chestW;
        }

        // Convex turtle carapace outer thickness strictly on the dorsal shell (dz < -2)
        const domeW = dz < -2 ? Math.max(0, 1 - (ax / Math.max(8, inRx - 1.5)) ** 2) : 0;
        const domeThick = domeMax * domeW;

        const effInF = inFront + frontEase;
        const effOutF = effInF + wall;
        const effInB = inBack + backEase;
        const effOutB = effInB + wall + domeThick;
        const outRx = inRx + wall;

        const rOutZ = dz >= 0 ? effOutF : effOutB;
        const rInZ = dz >= 0 ? effInF : effInB;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Open U-shaped neckline on front upper chest for clear neck visibility
        if (y >= 139 && dz > 1.2 && ax < 4.5 + (y - 139) * 0.85) continue;
        if (y >= 144 && dz > -1.0 && ax < 8.0) continue;
        // Full-height elliptical armholes on chest flanks (y=116..146)
        if (y >= 116 && y <= 146) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15.5);
          const zLoArm = -7.0 - armArch * 1.5;
          const zHiArm = 5.4 + armArch * 1.4;
          const maxChestSideX = y <= 122 ? 15.6 : (y >= 143 ? 13.4 : bodyRx - 2.7);
          if (ax > maxChestSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        // Lateral arm-channel clearance on spine waist (y=93..115) clearing halfling/gnome arms
        if (y >= 93 && y <= 115 && ax > 15.0 && dz > -6.5 && dz < 4.8) continue;
        // Centered rear tail vent (y<=96) for tailed races
        if (y <= 96 && dz < -4.5 && ax <= 4.3) continue;

        const isBack = dz < -2;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : (isBack ? 'BACK' : 'ABDOMEN');

        // Hexagonal scute grid pattern on dorsal carapace
        const hexRow = Math.floor((y - 92) / 8);
        const hexShift = (hexRow % 2) * 5;
        const isScuteSeam = isBack && (((y - 92) % 8 === 0) || (Math.abs(Math.round(dx) + hexShift) % 10 === 0));
        const isBackRim = isBack && (y === 93 || y === 94 || y >= 145 || ax > outRx - 2.6);
        const isFrontPlastron = dz > 3.5 && ax < 11.5 && y >= 97 && y <= 138;
        const isStrap = !isFrontPlastron && !isBack && (y === 104 || y === 116 || y === 126);
        const isPearlRivet = isStrap && (Math.abs(Math.round(dz)) <= 1);
        const isCollarLining = y >= 138 && y <= 145 && dz > 0 && ax >= 4.2 + (y - 138) * 0.8 && ax <= 7.2 + (y - 138) * 0.8;
        const isYokeTrim = y >= 142 && y <= 145 && ax >= 7.5 && ax <= 15.5;

        let col = tones.jadeMain;
        let mat = 'scale';
        if (isCollarLining) {
          col = tones.liningTeal;
          mat = 'fabric';
        } else if (isYokeTrim) {
          col = (y === 145 || y === 142) ? tones.plastronMain : tones.jadeMain;
          mat = (y === 145 || y === 142) ? 'ashlar' : 'scale';
        } else if (isPearlRivet) {
          col = tones.pearlMain;
          mat = 'glaze';
        } else if (isStrap) {
          col = y % 2 === 0 ? tones.kelpMain : tones.kelpDark;
          mat = 'fabric';
        } else if (isFrontPlastron) {
          const plSeam = ((y - 97) % 7 === 0) || ax < 0.9;
          if (plSeam) {
            col = tones.kelpDark;
            mat = 'fabric';
          } else {
            col = ((y + Math.abs(Math.round(dx))) % 5 === 0) ? tones.plastronLight : (qO > 0.84 ? tones.plastronMain : tones.plastronShade);
            mat = 'ashlar';
          }
        } else if (isBackRim) {
          col = tones.plastronShade;
          mat = 'ashlar';
        } else if (isScuteSeam) {
          col = tones.jadeSeam;
          mat = 'scale';
        } else if (isBack) {
          col = (hexRow % 2 === 0 && (Math.abs(Math.round(dx)) % 3 === 0)) ? tones.jadeLight : (qO > 0.80 ? tones.jadeMain : tones.jadeDeep);
          mat = 'scale';
        } else {
          col = y % 4 === 0 ? tones.jadeDeep : tones.jadeMain;
        }
        ledger.put(x, y, z, shellTone(col, x, y, z, 0.045), mat, bone, region);
      }
    }
  }

  // 2. Sculpted carapace back-ridge bosses & pearl rivets seated flush on dorsal shell
  for (let y = 102; y <= 138; y += 9) {
    const [, , cz, , , bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const f = Math.max(0, Math.min(1, (y - 93) / 53));
    const backEase = y <= 115 ? (y <= 103 ? 3.10 : 2.55) : (y <= 131 ? 1.75 : 0.95);
    const bz = Math.round(cz - (bodyBack + 1.35 + backEase + 1.30 + Math.sin(f * Math.PI) * 3.8));
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.abs(dx) + Math.abs(dy) > 2) continue;
        const bossBone = (y + dy) <= 115 ? 'spine' : 'chest';
        const isPearl = dx === 0 && dy === 0;
        ledger.overwrite(dx - 0.5, y + dy, bz, isPearl ? tones.pearlMain : tones.jadeLight, isPearl ? 'glaze' : 'scale', bossBone, 'BACK');
      }
    }
  }

  // 3. Asymmetric branching crimson reef-coral antlers rooted solidly on dorsal carapace (chest / BACK)
  // Rooted on the outer dorsal dome (z <= -16) and angled backward-upward so they never poke inward
  // and remain shadowed by the snug carapace shell.
  const growDorsalAntler = (root, dir, steps, baseR) => {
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
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (pz > -15) continue;
            const col = u > 0.72
              ? tones.coralTip
              : u > 0.42
                ? tones.coralMid
                : (i % 3 === 0 ? tones.coralDark : tones.coralBase);
            ledger.overwrite(px, py, pz, shellTone(col, px, py, pz, 0.03), 'glaze', root.bone, root.region);
          }
        }
      }
    }
  };
  growDorsalAntler({ x: -7, y: 134, z: -17, bone: 'chest', region: 'BACK' }, { x: -0.20, y: 0.86, z: -0.32, bendX: -0.5 }, 11, 1.85);
  growDorsalAntler({ x: -9, y: 139, z: -19, bone: 'chest', region: 'BACK' }, { x: 0.16, y: 0.88, z: -0.18 }, 7, 1.3);
  growDorsalAntler({ x: 7, y: 135, z: -17, bone: 'chest', region: 'BACK' }, { x: 0.22, y: 0.88, z: -0.32, bendX: 0.5 }, 14, 1.95);
  growDorsalAntler({ x: 10, y: 141, z: -19, bone: 'chest', region: 'BACK' }, { x: -0.16, y: 0.88, z: -0.18 }, 7, 1.3);

  // 4. Connected upper-arm turtle-scute sleeves & domed shell pauldrons (upperArm.L / upperArm.R, y=112..141)
  // Zero solid shoulder.L/R bricks! Right outer pauldron carries asymmetric coral crest bud.
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const bone = `upperArm.${side}`;
    const region = `UPPER_ARM_${side}`;
    for (let y = 112; y <= 141; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const isPauldron = y >= 134;
      const pT = isPauldron ? (y - 134) / 7 : 0;
      const pauldronFlare = isPauldron ? Math.sin(pT * Math.PI) * 1.15 + 0.45 : 0;
      const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
      const deltoidEase = y >= 139 ? 1.55 : (y >= 135 ? 0.55 : (y >= 123 && y <= 128 ? 0.52 : (y >= 129 ? 0.25 : 0)));

      const inRxLatBase = armRx + 1.72 + elbowEase * 0.35 + deltoidEase;
      const inRxLatRear = armRx + 1.98 + elbowEase + deltoidEase;
      const inRxMed = armRx + 0.86;
      const inFront = armFront + (isPauldron ? 0.82 : 0.70);
      const inBackBase = armBack + 1.26;
      const inBackOuter = armBack + 1.54 + elbowEase * 0.35;
      const wall = isPauldron ? 1.30 : 1.02;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall + pauldronFlare;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall + (isOuter ? pauldronFlare * 0.55 : 0);
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall * (isPauldron ? 0.92 : 1.0);

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Clear torso ribcage/axilla across all 12 races
          const worldAbsX = Math.abs(x + 0.5);
          const torsoDz = z + 0.5 - torsoCz;
          const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
          const insideTorsoMargin =
            (worldAbsX / (torsoRx + 2.6)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.4)) ** torsoPow < 1.0;
          if (insideTorsoMargin) continue;
          if (dx * sgn < -armRx * 0.35 && worldAbsX < 22.4) continue;
          if (worldAbsX < torsoRx + 2.3 && Math.abs(torsoDz) < torsoRz + 1.6) continue;
          if (y >= 139 && worldAbsX < 24.5) continue;

          const isRim = y === 112 || y === 124 || y === 134 || y === 141 || (isPauldron && qO >= 0.88);
          const isBand = y === 129 || y === 130;
          const isRidge = isPauldron && Math.abs(dz) <= 1.1 && isOuter;
          const col = (isRim || isRidge) ? tones.plastronMain : (isBand ? tones.coralBase : (y < 124 ? tones.kelpMain : (y % 2 === 0 ? tones.jadeMain : tones.jadeDeep)));
          const mat = (isRim || isRidge) ? 'ashlar' : (isBand ? 'glaze' : (y < 124 ? 'fabric' : 'scale'));
          ledger.put(x, y, z, shellTone(col, x, y, z, 0.04), mat, bone, region);
        }
      }
    }
    // Right shoulder coral crest bud rooted strictly outside outer pauldron shell (x >= 29)
    if (sgn > 0) {
      for (let i = 0; i <= 4; i += 1) {
        const u = i / 4;
        const rad = Math.max(0.75, 1.35 * (1 - u * 0.48));
        const cx = 29.0 + 0.52 * i;
        const cy = 138.0 + 0.65 * i;
        const cz = -2.2 - 0.25 * i;
        const ri = Math.ceil(rad);
        for (let ox = -ri; ox <= ri; ox += 1) {
          for (let oy = -ri; oy <= ri; oy += 1) {
            for (let oz = -ri; oz <= ri; oz += 1) {
              if (Math.hypot(ox, oy, oz) > rad) continue;
              const px = Math.round(cx + ox);
              const py = Math.round(cy + oy);
              const pz = Math.round(cz + oz);
              if (px < 29) continue;
              const col = u > 0.65 ? tones.coralTip : (u > 0.35 ? tones.coralMid : tones.coralBase);
              ledger.overwrite(px, py, pz, shellTone(col, px, py, pz, 0.03), 'glaze', 'upperArm.R', 'UPPER_ARM_R');
            }
          }
        }
      }
    }
  }

  // 5. Corded reef wrist-wraps (forearm.L / forearm.R, y=104..111)
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    const bone = `forearm.${side}`;
    const region = `FOREARM_${side}`;
    for (let y = 104; y <= 111; y += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
      const cx = armCxR * sgn;
      const cz = armCz;

      const tLow = (111 - y) / 7;
      const npcAntSweep = tLow * tLow * 1.35 + tLow * 1.15;
      const elbowLatEase = y >= 107 ? 0.55 : 0.25;
      const elbowFrontEase = y >= 108 ? (y - 107) * 0.32 : 0;

      const inRxLatBase = armRx + 1.88 + elbowLatEase;
      const inRxLatRear = armRx + 1.92 + elbowLatEase * 0.75;
      const inRxMed = armRx + 0.96;
      const inFront = armFront + 1.04 + npcAntSweep + elbowFrontEase;
      const inBackBase = armBack + 1.32;
      const inBackOuter = armBack + 1.64;
      const wall = 1.14;

      const maxX = Math.max(inRxLatRear, inRxMed) + wall;
      const maxB = inBackOuter + wall;
      const xLo = Math.floor(cx - maxX - 1);
      const xHi = Math.ceil(cx + maxX + 1);
      const zLo = Math.floor(cz - maxB - 1);
      const zHi = Math.ceil(cz + inFront + wall + 1);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        const isRear = dz < 0;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5 - cx;
          const isOuter = dx * sgn >= 0;
          const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
          const rOutX = rInX + wall;
          const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
          const rOutZ = rInZ + wall;

          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
          if (qO > 1.0) continue;
          const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
          if (qI < 1.0) continue;

          // Clear halfling/gnome abdomen on medial forearm
          const worldAbsX = Math.abs(x + 0.5);
          if (worldAbsX < 23.0 && dx * sgn < -armRx * 0.40) continue;

          const isPearl = y === 106 && isOuter && Math.abs(dz) < 1.3;
          const isWrap = y <= 107;
          const isRim = y === 104 || y === 111;
          const col = isPearl ? tones.pearlMain : (isRim ? tones.plastronMain : (isWrap ? (y % 2 === 0 ? tones.kelpMain : tones.jadeDeep) : tones.kelpDark));
          const mat = isPearl ? 'glaze' : (isRim ? 'ashlar' : (y % 2 === 0 || !isWrap ? 'fabric' : 'scale'));
          ledger.put(x, y, z, shellTone(col, x, y, z, 0.04), mat, bone, region);
        }
      }
    }
  }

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
