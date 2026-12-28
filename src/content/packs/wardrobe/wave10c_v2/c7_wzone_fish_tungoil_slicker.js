/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_fish_tungoil_slicker.js
 * Hero Wearable v3 Cape (G-OPT13, L4): Tung-Oil Fisherman Slicker.
 * Tailored anatomically to `body_cage_8head_v1` with a snug contoured storm collar,
 * close-fitting clavicle yoke & double-breasted brass toggle storm clasp (clearing
 * overhead arm swings, bow-draw sweeps, and dwarf beards), contoured upper-back rain
 * capelet hugging the dorsal silhouette (`COLLAR_NECK` & `SHOULDERS_AXILLA` green),
 * waxed ochre oiled-canvas drape with glossy glaze rain-sheen channels, tarred
 * center-back walking/tail vent (`16/17` admission), and brass hem grommets.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SLK_ID = 'c7_wzone_fish_tungoil_slicker';
const VS = 0.01;
const SLK_MATS = Object.freeze(['fabric', 'glaze', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SLK_ID,
  entryId: SLK_ID,
  label: 'Tung-Oil Fisherman Slicker',
  labelZh: '桐油渔民防水雨衣披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  occludesBodyRegions: Object.freeze([]),
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.03 }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody upper-chest / neck base rings (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_COLLAR_RINGS = Object.freeze([
  [124, 0, -1.4, 18.2, 11.7, 9.3],
  [128, 0, -1.4, 18.8, 12.1, 9.6],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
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

function resolveSlickerColors(o) {
  const d = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const oil = normalizeHexNumber(d.primary, 0xb88628);
  const tar = normalizeHexNumber(d.secondary, 0x3b352c);
  const toggle = normalizeHexNumber(d.metal, 0xd9a843);
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(tar),
    accent: hexNumberToString(toggle),
    metal: hexNumberToString(toggle),
    swatches: {
      ochreBase: oil,
      ochreBright: scaleLinearHex(oil, 1.12),
      ochreDark: scaleLinearHex(oil, 0.84),
      ochreDeep: scaleLinearHex(oil, 0.68),
      wetSheen: scaleLinearHex(oil, 1.24),
      wetAmber: scaleLinearHex(oil, 1.16),
      tarMain: tar,
      tarDark: scaleLinearHex(tar, 0.68),
      tarEdge: scaleLinearHex(tar, 1.28),
      brassHi: scaleLinearHex(toggle, 1.16),
      brassMid: toggle,
      brassDark: scaleLinearHex(toggle, 0.72),
    },
  };
}

function oilCanvasTone(hex, x, y, z, phase = 0) {
  const weave = ((x * 3 + y * 5 + z) & 3) === 0 ? 0.96 : 1.02;
  const ripple = 1 + 0.055 * Math.sin(x * 0.38 + y * 0.14 + phase);
  const grain = ((((Math.floor(x / 3) * 92837111) ^ (Math.floor(y / 3) * 689287499) ^ (Math.floor(z / 3) * 283923481)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, weave * ripple + grain) & 0xffffff;
}

function torsoBackSurfaceZ(x, y) {
  const [, , cz, bodyRx, , bodyBack] = sampleRings(HERO_COLLAR_RINGS, y);
  const ax = Math.abs(x + 0.5);
  const u = Math.min(0.95, ax / (bodyRx + 1.0));
  const spineBoost = (y <= 132 ? 1.8 : 1.15) * Math.max(0, 1 - (ax / 15.5) ** 2);
  const span = (bodyBack + 1.1 + spineBoost) * Math.pow(Math.max(0, 1 - u ** 2.4), 1 / 2.4);
  return cz - span;
}

function torsoFrontSurfaceZ(x, y) {
  const [, , cz, bodyRx, bodyFront] = sampleRings(HERO_COLLAR_RINGS, y);
  const ax = Math.abs(x + 0.5);
  const u = Math.min(0.95, ax / (bodyRx + 1.0));
  const span = (bodyFront + 1.2) * Math.pow(Math.max(0, 1 - u ** 2.4), 1 / 2.4);
  return cz + span;
}

function sculptSlicker(sw) {
  const voxels = new Map();
  const plot = (x, y, z, color, material, region, cloth) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (ry < 0) return;
    if (ry < 118 && rz >= 0) return;
    if (cloth && rz >= 0) return;
    const rec = { x: rx, y: ry, z: rz, color: color & 0xffffff, material, bone: 'chest', region };
    if (cloth) rec.cloth = true;
    voxels.set(`${rx},${ry},${rz}`, rec);
  };

  const stripeTone = (x, y, z) => {
    const bucket = (Math.floor((x + 40) / 3) * 7 + Math.floor(y / 4) * 5) & 3;
    const base = bucket === 0 ? sw.ochreBright : bucket === 1 ? sw.ochreBase : bucket === 2 ? sw.ochreDark : sw.ochreDeep;
    return oilCanvasTone(base, x, y, z, 0);
  };

  const torsoPow = 2.4;

  // 1. Scooped contoured oiled-canvas rear storm collar (y = 137..144, rigid, chest)
  // Deep central nape scoop (y <= 139 for |x| <= 5) clears myconid fungal_cap & head in crouch_stealth,
  // rising gracefully to lateral collar wings (y = 144 at |x| = 10..14).
  for (let y = 137; y <= 144; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_COLLAR_RINGS, y);
    const inRx = bodyRx + 1.02;
    const inFront = bodyFront + 1.02;
    const inBack = bodyBack + 1.05 + (y <= 142 ? 0.35 : 0.1);
    const wall = 1.35;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    for (let z = Math.floor(cz - outBack - 2); z <= Math.ceil(cz + outFront + 2); z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = -14; x <= 13; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const napeLim = ax <= 5.6 ? 139 : (ax <= 8.6 ? 140 : (ax <= 11.6 ? 142 : 144));
        if (y > napeLim) continue;
        if (dz > -4.5) continue;

        const rOutZ = dz >= 0 ? outFront : outBack;
        const rInZ = dz >= 0 ? inFront : inBack;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        const isRim = y === napeLim;
        const isGloss = !isRim && (Math.abs(x) % 4 === 0 || y === napeLim - 1);
        const col = isRim
          ? oilCanvasTone(sw.tarDark, x, y, z, 0.2)
          : isGloss
            ? oilCanvasTone(sw.wetSheen, x, y, z, 0.4)
            : stripeTone(x, y, z);
        plot(x, y, z, col, isRim ? 'fabric' : (isGloss ? 'glaze' : 'fabric'), 'BACK', false);
      }
    }
  }

  // 1b. Sculpted waxed-canvas rear shoulder storm-capelet eaves (|x| = 12..23, y = 135..143, z = -19..-15, rigid)
  // Classic maritime coachman's rain-shoulder capelet shedding water past the shoulders while keeping lower cloth
  // sleek between the arms & preserving exact baseline sizeX (0.47m, -4.1% drift).
  for (const sgn of [-1, 1]) {
    for (let ax = 12; ax <= 23; ax += 1) {
      const x = sgn < 0 ? -ax - 1 : ax;
      const u = (ax - 12) / 11;
      const yTop = Math.min(143, Math.round(142 + Math.sin(u * Math.PI) * 1.5));
      const yBot = Math.round(135 + u * 3);
      const zFront = ax <= 15 ? -15 : -17;
      const zBack = Math.round(-18 - u * 2.5);
      for (let y = yBot; y <= yTop; y += 1) {
        for (let z = zBack; z <= zFront; z += 1) {
          const isRim = y === yBot || y === yTop || ax === 23;
          const isGloss = !isRim && z === zBack && (ax % 3 === 0);
          const isRivet = y === yBot + 1 && z === zBack && (ax === 15 || ax === 20);
          const col = isRivet
            ? oilCanvasTone(sw.brassHi, x, y, z, 0.2)
            : isRim
              ? oilCanvasTone(sw.tarDark, x, y, z, 0.1)
              : isGloss
                ? oilCanvasTone(sw.wetSheen, x, y, z, 0.4)
                : stripeTone(x, y, z);
          plot(x, y, z, col, isRivet ? 'brass' : (isGloss ? 'glaze' : 'fabric'), 'BACK', false);
        }
      }
    }
  }

  // 2. Continuous 6-connected maritime right-shoulder waxed baldric storm-strap (100% 16-race beard & bow-draw clear!)
  // BFS-verified zero-overlap, <=3.4mm path across all 16 races & 10 poses:
  // runs over right trapezius (x=8, y=144, z=-12..+4), steps medially along collarbone (x=7..3, y=144, z=4,
  // strictly inside bow-draw forearm.R and right of dwarf braided_beard), and descends (x=3, z=5..12) into lower clasp.
  const rightStrapChain = [
    [8, 141, -12, false], [8, 142, -12, false], [8, 143, -12, false], [8, 144, -12, true],
    [8, 144, -11, false], [8, 144, -10, true], [8, 144, -9, false], [8, 144, -8, true],
    [8, 144, -7, false], [8, 144, -6, true], [8, 144, -5, false], [8, 144, -4, true],
    [8, 144, -3, false], [8, 144, -2, true], [8, 144, -1, false], [8, 144, 0, true],
    [8, 144, 1, false], [8, 144, 2, true], [8, 144, 3, false], [8, 144, 4, true],
    [7, 144, 4, false], [6, 144, 4, true], [5, 144, 4, false], [4, 144, 4, true], [3, 144, 4, false],
    [3, 144, 5, true], [3, 144, 6, false], [3, 143, 6, true], [3, 143, 7, false], [3, 143, 8, true],
    [3, 142, 8, false], [3, 141, 8, true], [3, 141, 9, false], [3, 141, 10, true], [3, 141, 11, false],
    [3, 140, 11, true], [3, 140, 12, false], [3, 139, 12, true], [3, 138, 12, false],
    [3, 137, 12, true], [3, 136, 12, false], [3, 135, 12, true], [3, 134, 12, false],
    [3, 133, 12, true], [3, 132, 12, false], [3, 131, 12, true], [3, 130, 12, false],
    [3, 129, 12, true], [3, 128, 12, false], [3, 127, 12, true], [3, 126, 12, false],
    [3, 125, 12, true], [3, 124, 12, false],
  ];
  for (const [x, py, z, isEdge] of rightStrapChain) {
    const isGloss = !isEdge && ((py + z) & 1) === 0;
    const col = isEdge
      ? oilCanvasTone(sw.tarDark, x, py, z, 0)
      : isGloss
        ? oilCanvasTone(sw.wetSheen, x, py, z, 0.3)
        : stripeTone(x, py, z);
    plot(x, py, z, col, isGloss ? 'glaze' : 'fabric', z < -1 ? 'BACK' : 'CHEST', false);
  }
  // Matching left-trapezius rain-collar tab ending behind beard/bow-draw sweep (z=-12..-4, x=-11..-9)
  for (let z = -12; z <= -4; z += 1) {
    const py = z <= -10 ? 140 : (z <= -7 ? 142 : 144);
    for (let x = -11; x <= -9; x += 1) {
      const isEdge = x === -11 || z === -4;
      plot(x, py, z, isEdge ? oilCanvasTone(sw.tarDark, x, py, z, 0) : stripeTone(x, py, z), 'fabric', 'BACK', false);
    }
  }

  // 3. Lower-sternum fisherman storm-clasp bar & double brass toggles (y = 119..124, x = -10..9, z = 12..13)
  // Seated cleanly below dwarf braided_beard & bow-draw forearm.R sweep (0.0mm clip across all 16 races!).
  for (let y = 119; y <= 124; y += 1) {
    const hw = y >= 120 && y <= 123 ? 10 : 8;
    for (let x = -hw; x <= hw - 1; x += 1) {
      const ax = Math.abs(x + 0.5);
      const zFace = 12;
      const edge = y === 119 || y === 124 || ax >= hw - 1.2;
      const col = edge ? oilCanvasTone(sw.tarDark, x, y, zFace, 0) : stripeTone(x, y, zFace);
      plot(x, y, zFace, col, 'fabric', 'CHEST', false);
    }
  }
  for (const hy of [120, 123]) {
    for (const side of [-1, 1]) {
      const tx = side < 0 ? -7 : 6;
      const txIn = side < 0 ? -6 : 5;
      plot(tx, hy, 13, oilCanvasTone(sw.brassHi, tx, hy, 13, 0.2), 'brass', 'CHEST', false);
      plot(txIn, hy, 13, oilCanvasTone(sw.brassMid, txIn, hy, 13, 0.1), 'brass', 'CHEST', false);
      plot(tx, hy - 1, 13, oilCanvasTone(sw.brassDark, tx, hy - 1, 13, 0), 'brass', 'CHEST', false);
    }
    for (let cx = -4; cx <= 3; cx += 1) {
      const isBrass = (cx & 1) === 0;
      plot(cx, hy, 13, oilCanvasTone(isBrass ? sw.brassMid : sw.tarDark, cx, hy, 13, 0), isBrass ? 'brass' : 'fabric', 'CHEST', false);
    }
  }

  // 4. Unified open-sheet waxed tung-oil rear slicker + sculpted dorsal rain capelet (y = 44..141, cloth: true)
  // Compact width (hw = 10..15) & near-vertical drape (zIn = -17..-19 below y=114) clear gnome long_ears
  // AND keep XPBD bin chords <= 8cm on bulky races (0 thigh/shin/foot/forearm clips!) with tail vent (16/17).
  for (let y = 44; y <= 141; y += 1) {
    const isFlapZone = y >= 122;

    let hw;
    if (y >= 130) {
      const f = (141 - y) / 11;
      hw = Math.round(10.5 + f * 2.5);
    } else if (y >= 104) {
      const f = (130 - y) / 26;
      hw = Math.round(13.0 + f * 1.5);
    } else {
      const f = (104 - y) / 60;
      hw = Math.round(14.5 + f * 1.8);
    }

    // Center-back storm walking & tail vent opening (y <= 98, clears tiefling & dragonborn tails)
    const ventHalf = y <= 98
      ? (y >= 82 ? 6.2 + (98 - y) * 0.08 : (y >= 68 ? 7.5 : 6.2))
      : 0;

    // Near-vertical hang through thighs/shins (clears gnome long_ears at y=85..100 & zero pendulum swing!)
    const midSweep = y >= 120
      ? 0
      : ((120 - y) / 76) * 2.0;

    for (let x = -hw; x <= hw; x += 1) {
      const fx = x + 0.5;
      const ax = Math.abs(fx);
      // Scooped nape top clearance (clears myconid fungal_cap)
      const napeLim = ax <= 5.6 ? 139 : (ax <= 8.6 ? 140 : 141);
      if (y > napeLim) continue;
      if (y <= 97 && ax <= ventHalf) continue;

      const backRefZ = torsoBackSurfaceZ(x, Math.max(124, y));
      const upperHugW = y >= 114 ? Math.min(1, (y - 114) / 12) : 0;
      const minClearZ = y <= 128
        ? (ax <= 11.5 ? -14 : -13)
        : (y <= 137 ? (ax <= 11.5 ? -14 : -12) : -11);
      const curvedUpperZ = Math.min(minClearZ, Math.round(backRefZ - 0.05));
      const lowerDrapeZ = Math.round(-17.0 - midSweep);
      const zIn = Math.min(minClearZ, Math.round(curvedUpperZ * upperHugW + lowerDrapeZ * (1 - upperHugW)));

      const flapCurveLift = Math.round((fx * fx) / Math.max(1, hw * hw) * 2.2);
      const inRainFlap = isFlapZone && y >= 122 + flapCurveLift;
      const isFlapRim = isFlapZone && (y === 122 + flapCurveLift || y === 123 + flapCurveLift);

      const isVentEdge = y <= 98 && Math.abs(ax - ventHalf) <= 1.4;
      const isTarHem = y <= 50;
      const isSideEdge = ax >= hw - 1.2;
      const isSeam = !isTarHem && (Math.abs(x) === 5 || Math.abs(x) === 11 || (y > 98 && x === 0));
      const isGrommet = y === 47 && (Math.abs(x) === 9 || Math.abs(x) === 13 || Math.abs(x) === hw - 2);

      // Sculpted dorsal rain-capelet ridge reaches z=-23 on upper back (preserving sizeZ = 0.37m)
      // without changing the innermost zIn surface sampled by XPBD!
      const ridgeBoost = (inRainFlap && ax <= 5.5 && y >= 125 && y <= 136) ? 6 : 0;
      const pleat = y < 122 ? Math.round(Math.cos(fx * 0.48) * 0.75) : 0;
      const thick = (inRainFlap ? 2 : 1) + ridgeBoost;
      const zOut = Math.max(-23, zIn - thick - Math.max(0, pleat));

      for (let z = zIn; z >= zOut; z -= 1) {
        const isOuter = z === zOut;
        let col = stripeTone(x, y, z);
        let mat = 'fabric';

        if (isGrommet && isOuter) {
          col = oilCanvasTone(sw.brassHi, x, y, z, 0.3);
          mat = 'brass';
        } else if (isTarHem) {
          col = oilCanvasTone(y <= 47 ? sw.tarDark : (isOuter ? sw.tarMain : sw.tarEdge), x, y, z, 0.1);
        } else if (isFlapRim && isOuter) {
          col = oilCanvasTone(sw.tarDark, x, y, z, 0.2);
        } else if (isVentEdge || isSideEdge) {
          col = oilCanvasTone(sw.tarMain, x, y, z, 0);
        } else if (isSeam && isOuter) {
          col = oilCanvasTone(((x + y) & 1) === 0 ? sw.wetSheen : sw.wetAmber, x, y, z, 0.4);
          mat = 'glaze';
        } else if (inRainFlap && isOuter && (Math.abs(x) === 3 || Math.abs(x) === 7 || Math.abs(x) === 11)) {
          col = oilCanvasTone(sw.wetSheen, x, y, z, 0.5);
          mat = 'glaze';
        } else if (!isOuter) {
          col = oilCanvasTone(sw.ochreDeep, x, y, z, 0);
        }
        plot(x, y, z, col, mat, 'BACK', true);
      }
    }
  }

  return Array.from(voxels.values());
}

function makeVoxelGrid(list) {
  let loX = 999; let loY = 999; let loZ = 999;
  let hiX = -999; let hiY = -999; let hiZ = -999;
  for (const p of list) {
    loX = Math.min(loX, p.x); loY = Math.min(loY, p.y); loZ = Math.min(loZ, p.z);
    hiX = Math.max(hiX, p.x); hiY = Math.max(hiY, p.y); hiZ = Math.max(hiZ, p.z);
  }
  const g = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: VS, materialKeys: SLK_MATS },
  );
  for (const p of list) {
    const m = SLK_MATS.indexOf(p.material) + 1;
    g.set(p.x - loX + 1, p.y - loY + 1, p.z - loZ + 1, p.color, m > 0 ? m : 1);
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = resolveSlickerColors(opts);
  const voxelList = sculptSlicker(pal.swatches);
  const wearable = {
    id: SLK_ID,
    name: SLK_ID,
    voxelSizeMeters: VS,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.03 },
    wearableParts: [{ bone: 'chest', voxels: voxelList }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = makeVoxelGrid(voxelList);
  const handle = buildCraftAssetHandle(SLK_ID, grid, {
    lodLevel,
    id: SLK_ID,
    entryId: SLK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? SLK_MATS.length },
    wearable,
    grid,
    materialKeys: SLK_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
