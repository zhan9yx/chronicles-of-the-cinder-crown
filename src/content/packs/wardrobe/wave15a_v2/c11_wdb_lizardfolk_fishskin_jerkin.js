/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_lizardfolk_fishskin_jerkin.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Lizardfolk Fishskin Jerkin.
 * Sleeveless iridescent teal-emerald fishscale jerkin with glazed shell-bead laced V-neck,
 * woven reed sash, timber hem binding, and scalloped dorsal-fin shoulder guards.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const JERKIN_ID = 'c11_wdb_lizardfolk_fishskin_jerkin';
const UNIT = 0.01;
const FISH_MATS = Object.freeze(['scale', 'fabric', 'timber', 'glaze']);
const USED_BONES = Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Lizardfolk Fishskin Jerkin',
  labelZh: '蜥蜴人鱼皮鳞甲背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: USED_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const clampByte = (n) => (n < 0 ? 0 : n > 255 ? 255 : Math.round(n));
const scaleColor = (c, f) => (
  (clampByte(((c >> 16) & 255) * f) << 16)
  | (clampByte(((c >> 8) & 255) * f) << 8)
  | clampByte((c & 255) * f)
);

function scaleShadeAt(x, y, z) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const n = ((bx * 11 + by * 23 + bz * 7) & 3);
  return 0.86 + n * 0.09;
}

function fishskinColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x266a64);
  const jade = normalizeHexNumber(s.secondary, 0x4ca488);
  const reed = normalizeHexNumber(s.accent, 0xb89f68);
  const bark = normalizeHexNumber(s.metal, 0x4b3828);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(jade),
    accent: hexNumberToString(reed),
    metal: hexNumberToString(0xe6dec6),
    raw: { teal, tealDark: scaleColor(teal, 0.7), jade, reed, bark, shell: 0xe6dec6 },
  };
}

// Reference HeroBody torso rings (cm): [y, cz, bodyRx, bodyFront, bodyBack]
const HERO_TORSO_RINGS = Object.freeze([
  [89, 0.0, 15.9, 8.4, 9.7],
  [94, -0.1, 17.1, 8.9, 10.0],
  [99, -0.5, 15.4, 9.0, 8.7],
  [104, -0.6, 14.1, 8.6, 7.8],
  [110, -1.0, 14.7, 9.4, 8.1],
  [117, -1.3, 16.5, 10.4, 8.5],
  [126, -1.4, 18.7, 12.1, 9.5],
  [134, -1.5, 19.2, 12.0, 10.0],
  [140, -1.2, 18.6, 10.7, 9.1],
  [144, -1.3, 16.05, 8.8, 7.9],
  [147, -1.5, 10.3, 6.9, 6.0],
]);

// Right-side (+X) reference HeroBody arm rings (cm): [y, cxR, cz, armRx, armFront, armBack]
const HERO_ARM_RINGS = Object.freeze([
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  for (let i = 1; i < rings.length; i += 1) {
    const b = rings[i];
    if (cy <= b[0]) {
      const a = rings[i - 1];
      const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.map((v, idx) => (idx === 0 ? cy : v + (b[idx] - v) * t));
    }
  }
  return rings[rings.length - 1];
}

function generateJerkinVoxels(pal) {
  const map = new Map();
  const plot = (x, y, z, col, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: scaleColor(col, scaleShadeAt(ix, iy, iz)),
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;
  const czAnchor = -1.0;
  const torsoPow = 2.42;
  const armPow = 2.25;

  // Tailored sleeveless fishskin jerkin (y=94..145) matching HeroBody superellipse cross-sections
  // with clean arm-channel clearance and rear tail vent for 0mm push across all 12 eligible races.
  for (let y = 94; y <= 145; y += 1) {
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const bone = y <= 115 ? 'spine' : 'chest';

    let clearX = 1.25;
    let clearF = 1.35;
    let clearB = 1.45;
    const wall = y <= 115 ? 1.08 : 1.18;

    if (y <= 98) {
      clearX = 1.65;
      clearF = 1.45;
      clearB = 2.05;
    } else if (y <= 115) {
      clearX = 1.65;
      clearF = 1.60;
      clearB = 1.90;
    } else if (y <= 128) {
      clearX = 1.25;
      clearF = 1.35;
      clearB = 1.40;
    } else if (y <= 139) {
      clearX = 1.08;
      clearF = 1.15;
      clearB = 1.25;
    } else {
      clearX = 1.00;
      clearF = 1.05;
      clearB = 1.15;
    }

    const rxIn = bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    const xLo = Math.floor(-rxOut - 1);
    const xHi = Math.ceil(rxOut + 1);

    for (let ix = xLo; ix <= xHi; ix += 1) {
      const dx = ix + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 22.0) ** 2);
      const chestW = Math.max(0, 1 - (ax / 17.5) ** 2);

      const isMidBelly = y >= 99 && y <= 107;
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.5 : y >= 108 ? 2.4 : 1.7) * spineW
        : (y <= 125 ? 1.6 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 98 ? 3.3 : y <= 107 ? 3.2 : 2.9) * spineW
        : (y <= 129 ? 2.1 * chestW : y <= 138 ? 1.3 * chestW : 0);

      const inF = baseInF + frontBoost;
      const outF = inF + wall;
      const inB = baseInB + backBoost;
      const outB = inB + wall;

      const zLo = Math.floor(cz - outB - 1);
      const zHi = Math.ceil(cz + outF + 1);

      for (let iz = zLo; iz <= zHi; iz += 1) {
        const dz = iz + 0.5 - cz;
        const front = dz >= 0;
        const rInZ = front ? inF : inB;
        const rOutZ = front ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Deep laced V-neck opening on front (+Z)
        if (front && dz > 3.5 && y > 128 && ax < (y - 126) * 0.62) continue;
        // Clear upper neck & jaw opening
        if (y >= 141 && ax < 8.5 && dz > -5.5 && dz < 6.5) continue;
        // Wide sleeveless armholes & lower waist arm channels clearing all 12 eligible races
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 6.2 + armArch * 1.4;
          const maxSideX = y <= 120 ? 15.2 : (y >= 142 ? 14.5 : 16.0);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 94 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;
        // Rear tail-vent keyhole at lower hem (y <= 98) clearing Tiefling tail cleanly
        if (y <= 98 && !front && ax <= 3.5 && dz < -6.5) continue;

        const reg = bone === 'chest' ? (iz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';

        const isSash = Math.abs((y - 112) - dx * 0.52) <= 2.2;
        const isLace = front && dz > inF - 1.5 && y >= 118 && y <= 130 && ax <= 2.4 && y % 3 === 0;
        const isBeads = (y === 142 || y === 143) && ((Math.abs(ix) + Math.abs(iz)) % 3 === 0);
        const isHem = y <= 95;
        const shimmer = ((ix + y * 2) & 3) === 0;

        if (isLace || isBeads) {
          plot(ix, y, iz, pal.raw.shell, 'glaze', bone, reg);
        } else if (isSash) {
          plot(ix, y, iz, pal.raw.reed, 'fabric', bone, reg);
        } else if (isHem) {
          plot(ix, y, iz, pal.raw.bark, 'timber', bone, reg);
        } else {
          const base = shimmer ? pal.raw.jade : (!front ? pal.raw.tealDark : pal.raw.teal);
          plot(ix, y, iz, base, 'scale', bone, reg);
        }
      }
    }
  }

  // Scalloped dorsal-fin scale shoulder caps crowning left & right trapezius/deltoids (chest-bound
  // at y=146..147 so NPC torso scaling seats them flush on shoulders without floating air gaps).
  for (const sgn of [-1, 1]) {
    const tag = sgn < 0 ? 'L' : 'R';
    for (let k = 0; k <= 5; k += 1) {
      const fx = Math.round(cx + sgn * (12.8 + k * 0.95));
      const fyBase = 146;
      for (let dz = -5; dz <= 3; dz += 1) {
        const fz = Math.round(czAnchor + dz);
        const crest = Math.round((1 - (dz / 5.5) ** 2) * 1.2);
        for (let dy = 0; dy <= crest; dy += 1) {
          const py = fyBase + dy;
          const isBoneRidge = dy === crest && Math.abs(dz) <= 1;
          const col = isBoneRidge ? pal.raw.shell : (dy === crest ? pal.raw.jade : pal.raw.tealDark);
          const mat = isBoneRidge ? 'glaze' : 'scale';
          const reg = fz < -1 ? 'BACK' : 'CHEST';
          plot(fx, py, fz, col, mat, 'chest', reg);
        }
      }
    }
    // Anchor shoulder cap to front & back chest rim cleanly outside HeroBody chest & armhole
    for (let ay = 142; ay <= 145; ay += 1) {
      plot(cx + sgn * 14, ay, 6, pal.raw.tealDark, 'scale', 'chest', 'CHEST');
      plot(cx + sgn * 14, ay, -9, pal.raw.tealDark, 'scale', 'chest', 'BACK');
    }

    // Matching reed-and-fishskin hunter armlet (upperArm, y=123..127)
    for (let ay = 123; ay <= 127; ay += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, ay);
      const ucx = armCxR * sgn;
      const ucz = armCz;
      const inRx = armRx + 2.55;
      const inF = armFront + 1.45;
      const inB = armBack + 2.45;
      const wall = 1.25;
      const rim = ay === 123 || ay === 127;
      for (let iz = Math.floor(ucz - inB - wall - 1); iz <= Math.ceil(ucz + inF + wall + 1); iz += 1) {
        const dz = iz + 0.5 - ucz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = rInZ + wall;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        for (let ix = Math.floor(ucx - inRx - wall - 1); ix <= Math.ceil(ucx + inRx + wall + 1); ix += 1) {
          const dx = ix + 0.5 - ucx;
          if ((Math.abs(dx) / (inRx + wall)) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / inRx) ** armPow + nzI ** armPow < 1.0) continue;
          if (Math.abs(ix + 0.5) < 22.5) continue;
          plot(ix, ay, iz, rim ? pal.raw.reed : pal.raw.teal, rim ? 'fabric' : 'scale', `upperArm.${tag}`, `UPPER_ARM_${tag}`);
        }
      }
    }

    // Anterior-swept jade-and-bark wrist bracer (forearm, y=101..108) clearing flexed NPC forearms
    // and compact halfling/gnome pelvis/abdomen at 0mm push while preserving ~0.70m silhouette span.
    for (let ay = 101; ay <= 108; ay += 1) {
      const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, ay);
      const tLow = (108 - ay) / 7;
      const fcx = (armCxR + tLow * 0.4) * sgn;
      const fcz = armCz + tLow * 1.4;
      const npcAntSweep = tLow * tLow * 1.3 + tLow * 1.5;

      const inRxLat = armRx + 2.2 + tLow * 0.6;
      const inRxMed = armRx + 1.3;
      const inF = armFront + 1.6 + npcAntSweep;
      const inB = armBack + 2.1;
      const wall = 1.25;
      const rim = ay === 101 || ay === 108;

      const maxX = Math.max(inRxLat, inRxMed) + wall;
      for (let iz = Math.floor(fcz - inB - wall - 1); iz <= Math.ceil(fcz + inF + wall + 1); iz += 1) {
        const dz = iz + 0.5 - fcz;
        const rInZ = dz >= 0 ? inF : inB;
        const rOutZ = rInZ + wall;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        for (let ix = Math.floor(fcx - maxX - 1); ix <= Math.ceil(fcx + maxX + 1); ix += 1) {
          const dx = ix + 0.5 - fcx;
          const rInX = dx * sgn >= 0 ? inRxLat : inRxMed;
          const rOutX = rInX + wall;
          if ((Math.abs(dx) / rOutX) ** armPow + nzO ** armPow > 1.0) continue;
          if ((Math.abs(dx) / rInX) ** armPow + nzI ** armPow < 1.0) continue;
          // Clear medial pelvis/abdomen on compact races (halfling/gnome)
          if (Math.abs(ix + 0.5) < 23.5) continue;
          plot(ix, ay, iz, rim ? pal.raw.bark : pal.raw.jade, rim ? 'timber' : 'scale', `forearm.${tag}`, `FOREARM_${tag}`);
        }
      }
    }
  }

  return Array.from(map.values());
}

function makeWearable(pal) {
  const all = generateJerkinVoxels(pal);
  const parts = [];
  for (const b of USED_BONES) {
    const vx = all.filter((v) => v.bone === b);
    if (vx.length > 0) parts.push({ bone: b, voxels: vx });
  }
  return {
    id: JERKIN_ID,
    name: JERKIN_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: parts,
  };
}

function fillGrid(voxels, lodLevel) {
  const lut = new Map(FISH_MATS.map((m, i) => [m, i + 1]));
  const div = lodLevel >= 1 ? 2 : 1;
  let xs = [Infinity, -Infinity];
  let ys = [Infinity, -Infinity];
  let zs = [Infinity, -Infinity];
  for (const v of voxels) {
    if (v.x < xs[0]) xs[0] = v.x; if (v.x > xs[1]) xs[1] = v.x;
    if (v.y < ys[0]) ys[0] = v.y; if (v.y > ys[1]) ys[1] = v.y;
    if (v.z < zs[0]) zs[0] = v.z; if (v.z > zs[1]) zs[1] = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(2, Math.floor((xs[1] - xs[0]) / div) + 3),
    Math.max(2, Math.floor((ys[1] - ys[0]) / div) + 3),
    Math.max(2, Math.floor((zs[1] - zs[0]) / div) + 3),
    { voxelSizeMeters: UNIT * div, materialKeys: FISH_MATS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - xs[0]) / div) + 1,
      Math.floor((v.y - ys[0]) / div) + 1,
      Math.floor((v.z - zs[0]) / div) + 1,
      v.color,
      lut.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = fishskinColors(cfg);
  const wearable = makeWearable(pal);
  if (cfg.mode === 'wearable') return wearable;

  const lod = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = fillGrid(flat, lod);
  const handle = buildCraftAssetHandle(JERKIN_ID, grid, {
    lodLevel: lod,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? FISH_MATS.length,
    },
    wearable,
    grid,
    materialKeys: FISH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
