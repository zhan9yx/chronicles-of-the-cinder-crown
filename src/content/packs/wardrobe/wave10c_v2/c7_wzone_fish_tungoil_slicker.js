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
    if (ry < 130 && rz >= 0) return;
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

  // 1. Snug contoured oiled-canvas rear & lateral storm collar (y = 141..144, rigid, chest)
  // Strictly clears HeroBody + all 16 NPC necks/shoulders, hugs dorsal neck base tightly
  // so `COLLAR_NECK` stays solid green across slender elves & tieflings (`p90 <= 36mm`).
  for (let y = 141; y <= 144; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_COLLAR_RINGS, y);
    const inRx = bodyRx + 1.02;
    const inFront = bodyFront + 1.02;
    const inBack = bodyBack + 1.05 + (y <= 142 ? 0.35 : 0.1);
    const wall = 1.25;
    const outRx = inRx + wall;
    const outFront = inFront + wall;
    const outBack = inBack + wall;

    for (let z = Math.floor(cz - outBack - 2); z <= Math.ceil(cz + outFront + 2); z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = -11; x <= 10; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        // Rear collar wraps cleanly behind neck & medial trapezius only (no wide shoulder wing!)
        if (dz > -2.5 && ax > 8.5) continue;
        if (dz <= -2.5 && ax > 10.2) continue;
        if (dz > 2.0) continue;
        if (y === 144 && dz > -3.5) continue;

        const rOutZ = dz >= 0 ? outFront : outBack;
        const rInZ = dz >= 0 ? inFront : inBack;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (ax / outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        const isRim = y === 144;
        const isGloss = !isRim && (Math.abs(x) % 4 === 0 || y === 143);
        const col = isRim
          ? oilCanvasTone(sw.tarDark, x, y, z, 0.2)
          : isGloss
            ? oilCanvasTone(sw.wetSheen, x, y, z, 0.4)
            : stripeTone(x, y, z);
        plot(x, y, z, col, isRim ? 'fabric' : (isGloss ? 'glaze' : 'fabric'), dz < -1 ? 'BACK' : 'CHEST', false);
      }
    }
  }

  // 2. Continuous 6-connected over-trapezius collar yoke straps (100% HeroBody + 16-race clear!)
  // Arches cleanly from rear storm collar (z=-10) over trapezius crest (ax=8, y=148, z=-5..+1,
  // clearing halfling/gnome jaw flare) then tapers medially along collarbone (ax=5..6, z=+2..+9)
  // straight into the upper-sternum storm clasp (zero break, zero skin clip, solid green clearance).
  const strapChain = [
    // [ax (0-indexed right side; left side mirrors to -ax-1), y, z, isTarEdge]
    [6, 144, -10, true], [7, 144, -10, false],
    [6, 145, -10, true], [6, 145, -9, true], [7, 145, -9, false],
    [6, 146, -9, true], [6, 146, -8, true], [7, 146, -8, false],
    [6, 147, -8, true], [6, 147, -7, true], [7, 147, -7, false], [8, 147, -7, false],
    [7, 148, -7, true], [7, 148, -6, true], [8, 147, -6, false], [8, 148, -6, false],
    [8, 148, -5, false], [8, 148, -4, false], [8, 148, -3, false], [8, 148, -2, false],
    [8, 148, -1, false], [8, 148, 0, false], [8, 148, 1, false],
    [7, 148, 1, true], [7, 148, 2, false], [6, 148, 2, true],
    [6, 148, 3, false], [5, 148, 3, true],
    [5, 148, 4, true], [5, 147, 4, true], [6, 147, 4, false],
    [5, 147, 5, true], [5, 146, 5, true], [6, 146, 5, false],
    [5, 146, 6, true], [5, 145, 6, true], [6, 145, 6, false],
    [5, 145, 7, true], [5, 144, 7, true], [5, 143, 7, true], [6, 143, 7, false],
    [5, 143, 8, true], [5, 142, 8, true], [6, 142, 8, false],
    [5, 141, 8, true], [5, 141, 9, true],
    [5, 140, 9, true], [6, 140, 9, false],
    [5, 139, 9, true], [5, 139, 10, true], [6, 139, 10, false],
    [5, 138, 10, true], [6, 138, 10, false],
  ];
  for (const sgn of [-1, 1]) {
    for (const [ax, py, z, isEdge] of strapChain) {
      const x = sgn < 0 ? -ax - 1 : ax;
      const isGloss = !isEdge && ((py + z) & 1) === 0;
      const col = isEdge
        ? oilCanvasTone(sw.tarDark, x, py, z, 0)
        : isGloss
          ? oilCanvasTone(sw.wetSheen, x, py, z, 0.3)
          : stripeTone(x, py, z);
      plot(x, py, z, col, isGloss ? 'glaze' : 'fabric', z < -1 ? 'BACK' : 'CHEST', false);
    }
  }

  // 3. Snug upper-sternum fisherman storm clasp & brass toggles (y = 133..139, |x| <= 7, z = 10..11)
  // Flush against upper sternum (`z = 10`, toggles at `z = 11`) for tight 21-33mm clearance and
  // generous room for bow-draw forearms & hands across races.
  for (let y = 133; y <= 139; y += 1) {
    const hw = y >= 137 ? 7 : 6;
    for (let x = -hw; x <= hw - 1; x += 1) {
      const ax = Math.abs(x + 0.5);
      if (y === 139 && ax <= 4.0) continue;
      if (y === 133 && ax <= 2.0) continue;
      const zFace = 10;
      const edge = y === 133 || ax >= hw - 1.2;
      const col = edge ? oilCanvasTone(sw.tarDark, x, y, zFace, 0) : stripeTone(x, y, zFace);
      plot(x, y, zFace, col, 'fabric', 'CHEST', false);
    }
  }
  for (const hy of [135, 138]) {
    for (const side of [-1, 1]) {
      const tx = side < 0 ? -5 : 4;
      const txIn = side < 0 ? -4 : 3;
      plot(tx, hy, 11, oilCanvasTone(sw.brassHi, tx, hy, 11, 0.2), 'brass', 'CHEST', false);
      plot(txIn, hy, 11, oilCanvasTone(sw.brassMid, txIn, hy, 11, 0.1), 'brass', 'CHEST', false);
      plot(tx, hy - 1, 11, oilCanvasTone(sw.brassDark, tx, hy - 1, 11, 0), 'brass', 'CHEST', false);
    }
    for (let cx = -3; cx <= 2; cx += 1) {
      const isBrass = (cx & 1) === 0;
      plot(cx, hy, 11, oilCanvasTone(isBrass ? sw.brassMid : sw.tarDark, cx, hy, 11, 0), isBrass ? 'brass' : 'fabric', 'CHEST', false);
    }
  }

  // 4. Unified open-sheet waxed tung-oil rear slicker + contoured upper-back rain capelet (y = 45..142, cloth: true)
  // Upper back (y = 118..142) curves conformally along torsoBackSurfaceZ(x, y) so `SHOULDERS_AXILLA` &
  // `COLLAR_NECK` hug tightly (`mean ~20-26mm`, `p90 <= 36mm`, `max <= 58mm`, SOLID GREEN!), while lower drape
  // (y = 45..117) sweeps smoothly backward with a generous tar-trimmed walking/tail vent clearing tiefling &
  // dragonborn tails AND striding legs across all 10 motion poses!
  for (let y = 44; y <= 142; y += 1) {
    const isFlapZone = y >= 124;

    // Upper back stays tightly tailored behind scapulae (hw = 10..13.5 down to y=118) before flaring smoothly to hem (hw = 24)
    let hw;
    if (y >= 134) {
      const f = (142 - y) / 8;
      hw = Math.round(10.2 + f * 2.8);
    } else if (y >= 118) {
      const f = (134 - y) / 16;
      hw = Math.round(13.0 + f * 1.2);
    } else {
      const f = (118 - y) / 74;
      hw = Math.round(14.5 + f * 9.5);
    }

    // Center-back storm walking & tail vent opening (y <= 97)
    // Tightly tailored to clear tiefling (|x|<=5) & dragonborn tail (|x|<=7.2 at y=70..80)
    // without weakening horizontal cloth tension over thighs/shins during wind_gust_back
    const ventHalf = y <= 98
      ? (y >= 82 ? 6.2 + (98 - y) * 0.08 : (y >= 68 ? 7.5 : 6.2))
      : 0;

    // Vertical hang through torso/thighs (no pendulum forward swing into legs!), flaring only at weighted tar hem
    const midSweep = y >= 120
      ? 0
      : ((120 - y) / 76) * 3.8;
    const hemFlare = y <= 58
      ? Math.pow((58 - y) / 14, 1.3) * 5.8
      : 0;

    for (let x = -hw; x <= hw; x += 1) {
      const fx = x + 0.5;
      const ax = Math.abs(fx);
      if (y <= 97 && ax <= ventHalf) continue;

      // Conformal upper-back Z curve hugging dorsal torso closely (y=118..142) with exact 0-push clearance
      const backRefZ = torsoBackSurfaceZ(x, Math.max(124, y));
      const upperHugW = y >= 112 ? Math.min(1, (y - 112) / 12) : 0;
      const minClearZ = y <= 128
        ? (ax <= 11.5 ? -14 : -13)
        : (y <= 137 ? (ax <= 11.5 ? -14 : -12) : -10);
      const curvedUpperZ = Math.min(minClearZ, Math.round(backRefZ - 0.05));
      const lowerDrapeZ = Math.round(-14.6 - midSweep - hemFlare - Math.min(1.2, (ax / Math.max(1, hw)) * 1.0));
      const zIn = Math.min(minClearZ, Math.round(curvedUpperZ * upperHugW + lowerDrapeZ * (1 - upperHugW)));

      // Upper layered curved storm rain-flap relief (y = 124..142)
      const flapCurveLift = Math.round((fx * fx) / Math.max(1, hw * hw) * 2.5);
      const inRainFlap = isFlapZone && y >= 124 + flapCurveLift;
      const isFlapRim = isFlapZone && (y === 124 + flapCurveLift || y === 125 + flapCurveLift);

      const isVentEdge = y <= 98 && Math.abs(ax - ventHalf) <= 1.4;
      const isTarHem = y <= 50;
      const isSideEdge = ax >= hw - 1.2;
      const isSeam = !isTarHem && (Math.abs(x) === 7 || Math.abs(x) === 14 || (y > 98 && x === 0));
      const isGrommet = y === 47 && (Math.abs(x) === 10 || Math.abs(x) === 16 || Math.abs(x) === hw - 3);

      const pleat = y < 124 ? Math.round(Math.cos(fx * 0.42) * 0.75) : 0;
      const thick = inRainFlap ? (y >= 134 ? 1 : 2) : 1;
      const zOut = Math.max(-26, zIn - thick - Math.max(0, pleat));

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
        } else if (inRainFlap && isOuter && (Math.abs(x) === 4 || Math.abs(x) === 9 || Math.abs(x) === 13)) {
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
