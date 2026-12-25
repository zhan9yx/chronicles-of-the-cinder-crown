/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_fur_jerkin_vest.js
 * Wave-27E Hero Wearable v3 (L3, outer_top): Half-Orc Fur Jerkin Vest.
 * Sleeveless frontier hide-toned jerkin rimmed in shaggy wolf pelt with iron buckles and brass rivets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const JERKIN_ID = 'c11_wda_horc_fur_jerkin_vest';
const SCALE = 0.01;
const MATERIALS = Object.freeze(['fur', 'fabric', 'iron', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Frontier Fur Jerkin Vest',
  labelZh: '兽人毛领兽皮坎肩',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'armor_chest',
  mountSlots: Object.freeze(['armor_chest']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.038,
  clearanceM: 0.038,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbShift(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 0xff) + d));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + d));
  return (r << 16) | (g << 8) | b;
}

function peltGrain(x, y, z) {
  const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
  return Math.round((hash - 0.5) * 26);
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

function sampleTorso(y) {
  const cy = y + 0.5;
  if (cy <= HERO_TORSO_RINGS[0][0]) return HERO_TORSO_RINGS[0];
  if (cy >= HERO_TORSO_RINGS[HERO_TORSO_RINGS.length - 1][0]) return HERO_TORSO_RINGS[HERO_TORSO_RINGS.length - 1];
  for (let i = 1; i < HERO_TORSO_RINGS.length; i++) {
    const b = HERO_TORSO_RINGS[i];
    if (cy <= b[0]) {
      const a = HERO_TORSO_RINGS[i - 1];
      const f = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return [
        cy,
        a[1] + (b[1] - a[1]) * f,
        a[2] + (b[2] - a[2]) * f,
        a[3] + (b[3] - a[3]) * f,
        a[4] + (b[4] - a[4]) * f,
      ];
    }
  }
  return HERO_TORSO_RINGS[HERO_TORSO_RINGS.length - 1];
}

function buildJerkinVoxels(furCol, hideCol, ironCol, brassCol) {
  const out = new Map();
  const add = (x, y, z, color, material, bone, region) => {
    out.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  const torsoPow = 2.42;

  for (let y = 92; y <= 145; y++) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const isFurMantle = y >= 135;
    const isFurHem = y <= 97;
    const [, cz, bodyRx, bodyFront, bodyBack] = sampleTorso(y);

    // Tailored L3 sleeveless clearance matching HeroBody + all 14 eligible runtime races at 0mm push
    let clearX = 1.15;
    let clearF = 1.35;
    let clearB = 1.35;
    let wall = isFurMantle ? 1.85 : isFurHem ? 1.35 : (y <= 115 ? 1.15 : 1.35);

    if (y <= 93) {
      clearX = 2.05;
      clearF = 1.50;
      clearB = 2.85;
    } else if (y <= 97) {
      clearX = 1.75;
      clearF = 1.50;
      clearB = 2.45;
    } else if (y <= 115) {
      clearX = 1.55;
      clearF = 1.55;
      clearB = 1.95;
    } else if (y <= 128) {
      clearX = 1.25;
      clearF = 1.40;
      clearB = 1.45;
    } else if (y <= 139) {
      clearX = 1.05;
      clearF = 1.15;
      clearB = 1.35;
    } else {
      clearX = 1.00;
      clearF = 1.05;
      clearB = 1.15;
    }

    const rxIn = bodyRx + clearX;
    const rxOut = rxIn + wall;
    const baseInF = bodyFront + clearF;
    const baseInB = bodyBack + clearB;

    for (let x = -24; x <= 23; x++) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      const spineW = Math.max(0, 1 - (ax / 22.0) ** 2);
      const chestW = Math.max(0, 1 - (ax / 17.5) ** 2);

      // Localized front/back anatomical contour easing across waist, lower pelvis & lower sternum
      const isMidBelly = y >= 99 && y <= 107;
      const frontBoost = (y <= 115)
        ? (isMidBelly ? 3.5 : y >= 108 ? 2.2 : 1.7) * spineW
        : (y <= 125 ? 1.8 * chestW : 0);
      const backBoost = (y <= 115)
        ? (y <= 98 ? 3.4 : y <= 107 ? 3.3 : 3.0) * spineW
        : (y <= 128 ? 2.3 * chestW : y <= 138 ? 1.5 * chestW : 0);

      const inF = baseInF + frontBoost;
      const outF = inF + wall;
      const inB = baseInB + backBoost;
      const outB = inB + wall;

      for (let z = -19; z <= 18; z++) {
        const dz = z + 0.5 - cz;
        const front = dz >= 0;
        const rInZ = front ? inF : inB;
        const rOutZ = front ? outF : outB;

        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;

        if ((ax / rxOut) ** torsoPow + nzO ** torsoPow > 1.0) continue;
        if ((ax / rxIn) ** torsoPow + nzI ** torsoPow < 1.0) continue;

        // Open armholes & lateral arm channels clearing hanging & swinging arms across all 14 races + 4 poses
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 16);
          const zLoArm = -8.5 - armArch * 1.4;
          const zHiArm = 7.4 + armArch * 1.6;
          const maxSideX = y <= 120 ? 15.2 : (y >= 142 ? 14.5 : 16.0);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 139 && ax > 15.8) continue;
        if (y >= 92 && y <= 115 && ax > 15.2 && dz > -7.2 && dz < 3.6) continue;

        // Rear tail-vent notch at lower hem (y <= 98) clearing Tiefling & Dragonborn tails
        if (y <= 96 && !front && ax <= 5.6 && dz < -7.0) continue;
        if (y >= 97 && y <= 98 && !front && ax <= 3.6 && dz < -7.0) continue;
        // Neck & V-front opening
        if (y >= 140 && ax < 7.2 && z > -8 && z < 4) continue;
        if (y >= 129 && y <= 139 && front && ax < 1.5 + (y - 129) * 0.45) continue;
        // Clear swinging thighs during step and stride poses
        if (y <= 93 && z >= 6 && ax >= 10.5) continue;

        const grain = peltGrain(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
        const region = front ? (bone === 'spine' ? 'ABDOMEN' : 'CHEST') : 'BACK';

        const onStrap = front && Math.abs((y - 102) - (dx + 8) * 1.15) < 1.8 && y >= 100 && y <= 138;
        const onBelt = y >= 100 && y <= 104;
        const isBuckle = front && onBelt && ax <= 2.4;
        const isBrassRivet = front && !isFurMantle && !isFurHem && y >= 106 && y <= 128 && (y % 6 === 0) && Math.abs(ax - 6.0) <= 0.9;
        const isIronStud = isFurMantle && front && y === 137 && Math.abs(ax - 9.0) <= 1.0;

        if (isBuckle || isIronStud) {
          add(x, y, z, rgbShift(ironCol, grain >> 1), 'iron', bone, region);
        } else if (isBrassRivet) {
          add(x, y, z, rgbShift(brassCol, grain >> 1), 'brass', bone, region);
        } else if (isFurMantle || isFurHem) {
          const tip = (y >= 144 || y <= 93) ? 14 : -4;
          add(x, y, z, rgbShift(furCol, grain + tip), 'fur', bone, region);
        } else if (onStrap || onBelt) {
          add(x, y, z, rgbShift(hideCol, grain - 14), 'fabric', bone, region);
        } else {
          const stitch = front && Math.abs(ax - 10.5) < 0.7 && y % 3 === 0 ? 12 : 0;
          add(x, y, z, rgbShift(hideCol, grain + stitch), 'fabric', bone, region);
        }
      }
    }
  }

  return [...out.values()];
}

function segmentByBone(list) {
  const map = new Map();
  for (const item of list) {
    if (!map.has(item.bone)) map.set(item.bone, []);
    map.get(item.bone).push(item);
  }
  return Array.from(map, ([bone, voxels]) => ({ bone, voxels }));
}

function rasterize(voxels, coarse) {
  const div = coarse ? 2 : 1;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((x1 - x0 + 1) / div)),
    Math.max(1, Math.ceil((y1 - y0 + 1) / div)),
    Math.max(1, Math.ceil((z1 - z0 + 1) / div)),
    { voxelSizeMeters: SCALE * div, materialKeys: MATERIALS },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - x0) / div),
      Math.floor((v.y - y0) / div),
      Math.floor((v.z - z0) / div),
      v.color,
      MATERIALS.indexOf(v.material) + 1,
    );
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return grid;
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const dp = opt.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const fur = normalizeHexNumber(dp.primary, 0x8b8275);
  const hide = normalizeHexNumber(dp.secondary, 0x573a25);
  const iron = normalizeHexNumber(dp.metal, 0x5c6470);
  const brass = normalizeHexNumber(dp.accent, 0xb58d3f);

  const voxels = buildJerkinVoxels(fur, hide, iron, brass);
  const wearable = {
    id: JERKIN_ID,
    name: JERKIN_ID,
    voxelSizeMeters: SCALE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'armor_chest',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: segmentByBone(voxels),
  };

  if (opt.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opt.lodLevel >= 1 || opt.lod >= 1 ? 1 : 0;
  const grid = rasterize(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(fur),
    secondary: hexNumberToString(hide),
    metal: hexNumberToString(iron),
    accent: hexNumberToString(brass),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: SCALE };
  const handle = buildCraftAssetHandle(JERKIN_ID, grid, {
    lodLevel,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.038,
    clearanceM: 0.038,
    optTier: 'G-OPT1',
    materialId: 'fur',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATERIALS.length },
    wearable,
    grid,
    materialKeys: MATERIALS,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
