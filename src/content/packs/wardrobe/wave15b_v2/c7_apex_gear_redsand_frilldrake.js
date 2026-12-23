/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_apex_gear_redsand_frilldrake.js
 * Wave-27A Hero V3 Cape Backpiece (cape, L4 + clothPanel): Redsand Frilldrake Mantle.
 * Rigid scale-and-brass shoulder yoke (y>=132), iconic scalloped sun-fan neck crest radiating
 * behind the head with timber strut ribs, and forked swallowtail terracotta heat-baffle drape
 * (cloth: true, chest/BACK, strictly z<=-14).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const FRILL_ID = 'c7_apex_gear_redsand_frilldrake';
const FRILL_TITLE = 'Redsand Frilldrake Mantle';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['scale', 'fabric', 'timber', 'brass']);
const MAT_ID = Object.freeze({ scale: 1, fabric: 2, timber: 3, brass: 4 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FRILL_ID,
  entryId: FRILL_ID,
  label: FRILL_TITLE,
  labelZh: '扇龙隔热氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'timber']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([
    Object.freeze({
      id: 'redsand_frilldrake_tail',
      socketId: 'cape.root',
      anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
      pinnedEdge: 'top',
      minClearanceM: 0.025,
      materialId: 'fabric',
    }),
  ]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickDesertTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const terra = normalizeHexNumber(dp.primary, 0xb84a27);
  const sand = normalizeHexNumber(dp.secondary, 0xdda75c);
  const flare = normalizeHexNumber(dp.accent, 0xe87b22);
  const rib = normalizeHexNumber(dp.timber ?? dp.leather, 0x5c2b1a);
  const brass = normalizeHexNumber(dp.metal, 0xc99642);
  return {
    dye: {
      primary: hexNumberToString(terra),
      secondary: hexNumberToString(sand),
      accent: hexNumberToString(flare),
      metal: hexNumberToString(brass),
      timber: hexNumberToString(rib),
    },
    pal: {
      terra,
      terraLight: scaleLinearHex(terra, 1.22),
      terraDark: scaleLinearHex(terra, 0.66),
      terraDeep: scaleLinearHex(terra, 0.48),
      sand,
      sandLight: scaleLinearHex(sand, 1.15),
      sandDark: scaleLinearHex(sand, 0.78),
      flare,
      flareHot: scaleLinearHex(flare, 1.25),
      rib,
      ribLight: scaleLinearHex(rib, 1.28),
      brass,
      brassHi: scaleLinearHex(brass, 1.22),
      brassDark: scaleLinearHex(brass, 0.72),
    },
  };
}

function buildFrillMantle(opts = {}) {
  const { dye, pal } = pickDesertTones(opts);
  const voxels = new Map();

  const record = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (voxels.has(key)) return;
    const entry = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) entry.cloth = true;
    voxels.set(key, entry);
  };

  // 1. Over-the-shoulder rigid yoke (chest): rear bar at z=-13..-12, high collarbone clasp at front z=8..10
  for (let x = -17; x <= 16; x += 1) {
    // Rear upper yoke bar
    for (let y = 140; y <= 146; y += 1) {
      if (y === 146 && Math.abs(x) > 13) continue;
      record(x, y, -12, y === 145 ? pal.brass : pal.terraDark, y === 145 ? 'brass' : 'scale', 'chest', 'BACK', false);
      record(x, y, -13, y === 144 ? pal.flare : pal.rib, y === 144 ? 'scale' : 'timber', 'chest', 'BACK', false);
    }
    // Front collarbone strap & central brass clasp (strictly between arms, x[-14,13])
    if (x >= -14 && x <= 13) {
      const zFront = Math.abs(x) <= 7 ? 10 : (Math.abs(x) <= 11 ? 9 : 8);
      for (let y = 138; y <= 141; y += 1) {
        if (Math.abs(x) > 11 && y < 140) continue;
        const isClasp = Math.abs(x) <= 3 && y >= 138 && y <= 140;
        const col = isClasp ? pal.brassHi : (y === 141 ? pal.flare : pal.rib);
        const mat = isClasp ? 'brass' : (y === 141 ? 'scale' : 'timber');
        record(x, y, zFront, col, mat, 'chest', 'CHEST', false);
        if (isClasp) record(x, y, zFront + 1, pal.brass, 'brass', 'chest', 'CHEST', false);
      }
    }
  }
  // Curved shoulder straps connecting front collarbone bar (z=8..9) over the clavicle to rear yoke (z=-12..-13)
  for (const sgn of [-1, 1]) {
    const xBase = sgn < 0 ? -13 : 12;
    for (let z = -12; z <= 8; z += 1) {
      const py = z > 5 ? 142 : (z > -6 ? 146 : 145);
      for (let w = 0; w < 3; w += 1) {
        const px = xBase + sgn * w;
        const isEdge = w === 2;
        record(px, py, z, isEdge ? pal.brass : pal.terraDark, isEdge ? 'brass' : 'scale', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        record(px, py + 1, z, isEdge ? pal.brassHi : pal.rib, isEdge ? 'brass' : 'timber', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      }
    }
    // Connector ramp from front strap (y=141,z=8) up to clavicle ridge (y=145,z=4)
    for (let i = 0; i <= 4; i += 1) {
      const px = xBase + sgn * 0.5;
      record(px, 141 + i, 8 - i, pal.brass, 'brass', 'chest', 'CHEST', false);
      record(px + sgn, 141 + i, 8 - i, pal.rib, 'timber', 'chest', 'CHEST', false);
    }
  }

  // 2. Shoulder yoke arches sitting cleanly above shoulder.L/R (y=145..147), bonded to chest straps
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let i = 0; i <= 5; i += 1) {
      const px = sgn < 0 ? -15 - i : 14 + i;
      for (let z = -11; z <= 4; z += 1) {
        const isEdge = i === 5 || z === 4 || z === -11;
        record(px, 146, z, isEdge ? pal.brass : pal.terraDark, isEdge ? 'brass' : 'scale', bone, region, false);
        record(px, 145, z, pal.rib, 'timber', bone, region, false);
      }
    }
  }

  // 3. Wide scalloped Frilldrake sun-fan neck crest radiating behind head (chest / BACK, y=140..165, z<=-14)
  const fanR = 23.5;
  const fanArcSteps = 110;
  for (let i = 0; i <= fanArcSteps; i += 1) {
    const frac = i / fanArcSteps;
    const ang = -Math.PI * 0.08 + frac * Math.PI * 1.16;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const ribHere = (i % 18 <= 2);
    const scallop = 0.84 + Math.abs(Math.sin(frac * Math.PI * 6)) * 0.16;
    const rMax = fanR * scallop;
    for (let r = 4.0; r <= rMax; r += 0.85) {
      const px = ca * r * 1.18;
      const py = 142 + sa * r;
      if (py < 139 || py > 167) continue;
      const pz = -14.2 - (r - 4.0) * 0.22 + (ribHere ? 0.5 : 0);
      const outerBand = r > rMax - 3.0;
      const midBand = r > rMax - 7.0;
      let col = pal.terra;
      let mat = 'scale';
      if (ribHere) {
        col = r > rMax - 4 ? pal.ribLight : pal.rib;
        mat = 'timber';
      } else if (outerBand) {
        col = frac > 0.3 && frac < 0.7 ? pal.flareHot : pal.flare;
        mat = 'scale';
      } else if (midBand) {
        col = (Math.round(r) % 2 === 0) ? pal.sandLight : pal.sand;
        mat = 'fabric';
      } else if (r < 9.0) {
        col = pal.terraDeep;
      }
      record(px, py, pz, col, mat, 'chest', 'BACK', false);
      record(px, py, pz - 1, pal.terraDark, 'scale', 'chest', 'BACK', false);
    }
  }

  // Solid bridge connecting yoke directly into the rear cloth drape top row at z=-14, y=139..142
  for (let x = -17; x <= 16; x += 1) {
    for (let y = 139; y <= 142; y += 1) {
      for (let z = -15; z <= -12; z += 1) {
        record(x, y, z, y === 142 ? pal.brass : pal.rib, y === 142 ? 'brass' : 'timber', 'chest', 'BACK', false);
      }
    }
  }

  // 4. Rear forked swallowtail heat-baffle drape (cloth: true, chest / BACK, strictly z <= -14)
  for (let y = 84; y <= 140; y += 1) {
    const f = (140 - y) / 56;
    const halfW = 16.5 + Math.sin(f * Math.PI * 0.85) * 6.5;
    const zBase = -14.2 - f * 4.2;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      // Deep forked swallowtail cutout at bottom center
      if (y < 100 && Math.abs(x) < (100 - y) * 0.82) continue;
      const nx = x / Math.max(1, halfW);
      const baffle = (y % 6 < 3) ? -0.8 : 0.0;
      const pzFront = Math.min(-14, Math.round(zBase - (1 - nx * nx) * 1.6 + baffle));
      const isSpine = Math.abs(x) <= 1;
      const isBaffleRib = (y % 6 === 0);
      const isEdge = Math.abs(Math.abs(x) - halfW) <= 1.8 || (y < 101 && Math.abs(Math.abs(x) - (100 - y) * 0.82) <= 1.8);
      const isGoldStripe = (y === 128 || y === 112 || y === 96);

      for (let d = 0; d < 2; d += 1) {
        const pz = pzFront - d;
        let col = baffle < 0 ? pal.terra : pal.terraDark;
        let mat = 'fabric';
        if (isSpine || isBaffleRib) {
          col = isSpine ? pal.ribLight : pal.rib;
          mat = 'timber';
        } else if (isEdge) {
          col = d === 0 ? pal.sandLight : pal.sandDark;
          mat = 'fabric';
        } else if (isGoldStripe) {
          col = pal.brassDark;
          mat = 'brass';
        } else if (d === 0 && (Math.abs(x) + y) % 5 === 0) {
          col = pal.terraLight;
          mat = 'scale';
        }
        record(x, y, pz, col, mat, 'chest', 'BACK', true);
      }
    }
  }

  const byBone = new Map();
  for (const v of voxels.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = ['chest', 'shoulder.L', 'shoulder.R']
    .filter((b) => byBone.has(b))
    .map((b) => ({ bone: b, voxels: byBone.get(b) }));

  return {
    dye,
    wearable: {
      id: FRILL_ID,
      name: FRILL_TITLE,
      voxelSizeMeters: CELL_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
  };
}

function buildGridFromWearable(wearable, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity; let minY = Infinity; let minZ = Infinity;
  let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;
  const list = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      list.push(v);
      if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
      if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
    }
  }
  const g = new VoxelCraftGrid(
    Math.max(8, Math.ceil((maxX - minX + 5) / s)),
    Math.max(8, Math.ceil((maxY - minY + 5) / s)),
    Math.max(8, Math.ceil((maxZ - minZ + 5) / s)),
    { voxelSizeMeters: CELL_M * s, materialKeys: MAT_PALETTE }
  );
  for (const v of list) {
    const gx = Math.floor((v.x - minX + 2) / s);
    const gy = Math.floor((v.y - minY + 2) / s);
    const gz = Math.floor((v.z - minZ + 2) / s);
    if (g.inBounds(gx, gy, gz)) g.set(gx, gy, gz, v.color, MAT_ID[v.material] || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = buildFrillMantle(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildGridFromWearable(wearable, lodLevel);
  const handle = buildCraftAssetHandle(FRILL_ID, grid, {
    lodLevel,
    id: FRILL_ID,
    entryId: FRILL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    materialId: 'scale',
    clothParts: ASSET_ENTRY.clothParts,
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
