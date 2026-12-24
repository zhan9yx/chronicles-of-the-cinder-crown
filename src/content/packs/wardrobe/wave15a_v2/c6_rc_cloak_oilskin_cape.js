/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_cloak_oilskin_cape.js
 * Wave-27D Hero Wearable v3 Cloak Backpiece (L4): Oilskin Storm Cape.
 * Double-tier waxed olive-drab rain cape with glazed shoulder mantelet, tall upturned
 * storm collar, raised vertical seam ribs, timber trim, and brass throat toggle clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAPE_ID = 'c6_rc_cloak_oilskin_cape';
const UNIT_M = 0.01;
const OFFSET_M = 0.044;
const OIL_MATERIALS = Object.freeze(['fabric', 'glaze', 'timber', 'brass']);
const MAT_CODE = Object.freeze({ fabric: 1, glaze: 2, timber: 3, brass: 4 });

const OIL_CLOTH_SPEC = Object.freeze([Object.freeze({
  id: 'oilskin_storm_skirt',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.145]),
  widthM: 0.56,
  heightM: 0.88,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.02,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.78,
  damping: 0.30,
  windDrag: 0.32,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAPE_ID,
  entryId: CAPE_ID,
  label: 'Oilskin Storm Cape',
  labelZh: '油布防雨斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_collar', 'front_split', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: OIL_CLOTH_SPEC,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function stormColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const olive = normalizeHexNumber(dp.primary, 0x3f4e34);
  const lining = normalizeHexNumber(dp.secondary, 0x6f5a40);
  const brass = normalizeHexNumber(dp.metal, 0xc89e44);
  const darkTrim = normalizeHexNumber(dp.accent, 0x2a2f22);
  return {
    primary: hexNumberToString(olive),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(darkTrim),
    metal: hexNumberToString(brass),
    c: {
      olive,
      oliveHi: scaleLinearHex(olive, 1.24),
      oliveLo: scaleLinearHex(olive, 0.72),
      oliveDeep: scaleLinearHex(olive, 0.50),
      waxSheen: scaleLinearHex(olive, 1.38),
      lining,
      liningLo: scaleLinearHex(lining, 0.74),
      darkTrim,
      timberMid: scaleLinearHex(darkTrim, 1.45),
      brass,
      brassDark: scaleLinearHex(brass, 0.62),
      brassHi: scaleLinearHex(brass, 1.25),
    },
  };
}

function panelDither(px, py, pz, a, b, c) {
  const q = ((Math.floor(px / 4) * 3) + (Math.floor(py / 4) * 7) + (Math.floor(pz / 2) * 5)) & 7;
  if (q === 0 || q === 6) return a;
  if (q === 2 || q === 5) return c;
  return b;
}

function assembleOilskinVoxels(pal) {
  const c = pal.c;
  const store = new Map();
  const plot = (x, y, z, color, material, region, cloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const canonRegion = region === 'FRONT' ? 'CHEST' : region;
    const rec = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: canonRegion };
    if (cloth) rec.cloth = true;
    store.set(`${ix},${iy},${iz}`, rec);
  };

  // Tier 1: Lower waxed oilskin storm skirt (y=58..146, strictly z <= -14)
  for (let y = 58; y <= 146; y += 1) {
    const drop = (146 - y) / 88;
    const widthHalf = 13.5 + drop * 12.0;
    const numCols = Math.ceil(widthHalf * 2.1);
    for (let i = 0; i <= numCols; i += 1) {
      const u = (i / numCols) * 2 - 1;
      const x = Math.round(-0.5 + u * widthHalf);
      const isBottomBorder = y <= 62;
      const isSeam = Math.abs(u) < 0.04 || Math.abs(Math.abs(u) - 0.50) < 0.04 || Math.abs(u) > 0.92;
      const flare = (u * u) * 2.0;
      const zOut = Math.min(-15, Math.round(-15.5 - drop * 9.5 + flare - (isSeam ? 1 : 0)));
      const zIn = Math.min(-14, zOut + 1);

      if (isBottomBorder) {
        plot(x, y, zOut, panelDither(x, y, zOut, c.darkTrim, c.timberMid, c.oliveDeep), 'timber', 'BACK', true);
        plot(x, y, zIn, c.darkTrim, 'timber', 'BACK', true);
      } else if (isSeam) {
        plot(x, y, zOut, c.oliveHi, 'glaze', 'BACK', true);
        plot(x, y, zIn, c.liningLo, 'fabric', 'BACK', true);
      } else {
        plot(x, y, zOut, panelDither(x, y, zOut, c.oliveLo, c.olive, c.oliveHi), 'fabric', 'BACK', true);
        plot(x, y, zIn, panelDither(x, y, zIn, c.liningLo, c.lining, c.oliveLo), 'fabric', 'BACK', true);
      }
    }
  }

  // Tier 2: Overlapping outer glazed rain mantelet (y=114..147, strictly z <= -16 behind skirt)
  for (let y = 114; y <= 147; y += 1) {
    const f = (147 - y) / 33;
    const hw = 14.5 + f * 6.5;
    const scallop = Math.round(Math.sin(f * Math.PI) * 1.5);
    const cols = Math.ceil(hw * 2.1);
    for (let i = 0; i <= cols; i += 1) {
      const u = (i / cols) * 2 - 1;
      const x = Math.round(-0.5 + u * hw);
      const bottomY = 114 + Math.round(Math.abs(u) * 4);
      if (y < bottomY) continue;
      const isEdge = y <= bottomY + 1;
      const isRivet = y === bottomY + 3 && Math.abs(Math.abs(u) - 0.50) < 0.05;
      const zMant = Math.min(-16, Math.round(-17.5 - f * 2.8 - scallop * 0.4 + u * u * 1.8));
      const zLink = Math.min(-15, zMant + 1);
      if (isRivet) {
        plot(x, y, zMant, c.brassHi, 'brass', 'BACK', true);
      } else if (isEdge) {
        plot(x, y, zMant, c.darkTrim, 'timber', 'BACK', true);
      } else {
        plot(x, y, zMant, panelDither(x, y, zMant, c.olive, c.oliveHi, c.waxSheen), 'glaze', 'BACK', true);
      }
      if (y >= 141) {
        plot(x, y, zLink, c.oliveLo, 'glaze', 'BACK', true);
      }
    }
  }

  // Tier 3: Upturned storm rain-collar (y=145..156) wrapping cleanly around neck
  const cX = -0.5;
  const cZ = -2.5;
  for (let y = 145; y <= 156; y += 1) {
    const t = (y - 145) / 11;
    const rx = 10.5 - t * 1.2;
    const rzBack = 11.5 - t * 1.8;
    const rzFront = 11.0 - t * 0.8;
    const steps = 88;
    for (let s = 0; s < steps; s += 1) {
      const a = (s / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (sa > 0.72 && Math.abs(ca) < 0.38) continue;
      const rz = sa < 0 ? rzBack : rzFront;
      for (let d = 0; d < 2; d += 1) {
        const px = Math.round(cX + ca * (rx + d));
        const pz = Math.round(cZ + sa * (rz + d));
        if (y >= 144 && y <= 158 && px >= -7 && px <= 6 && pz >= -8 && pz <= 3) continue;
        if (y <= 148 && px >= -18 && px <= 17 && pz >= -12 && pz <= 10) continue;
        const isLip = y === 156;
        const col = isLip ? c.darkTrim : panelDither(px, y, pz, c.oliveLo, c.olive, c.waxSheen);
        plot(px, y, pz, col, isLip ? 'timber' : (d === 1 ? 'glaze' : 'fabric'), sa < 0 ? 'BACK' : 'FRONT', false);
      }
    }
  }

  // Rigid top shoulder bridge tying mantelet, collar, and front storm tab (components26 === 1)
  for (let x = -14; x <= 13; x += 1) {
    const ax = Math.abs(x + 0.5);
    for (let z = -18; z <= 11; z += 1) {
      if (z > -11 && z < 9 && ax < 11) continue;
      if (ax > 11 && z > -13 && z < 10) continue;
      for (let y = 143; y <= 147; y += 1) {
        if (y <= 148 && z >= -11 && z <= 10) continue;
        plot(x, y, z, panelDither(x, y, z, c.oliveLo, c.olive, c.oliveHi), 'glaze', z < 0 ? 'BACK' : 'FRONT', false);
      }
    }
  }

  // Front storm tab + brass toggle clasp (y=137..144, z=11..13)
  for (let x = -6; x <= 5; x += 1) {
    for (let y = 138; y <= 144; y += 1) {
      const isToggle = Math.abs(x + 0.5) <= 2.0 && (y === 140 || y === 141);
      const isEyelet = Math.abs(Math.abs(x + 0.5) - 4.0) <= 0.6 && y === 141;
      if (isToggle || isEyelet) {
        plot(x, y, 12, c.brassDark, 'brass', 'FRONT', false);
        plot(x, y, 13, y === 141 ? c.brassHi : c.brass, 'brass', 'FRONT', false);
      } else {
        plot(x, y, 11, c.darkTrim, 'timber', 'FRONT', false);
        plot(x, y, 12, panelDither(x, y, 12, c.darkTrim, c.timberMid, c.oliveDeep), 'timber', 'FRONT', false);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let dx = 5; dx <= 8; dx += 1) {
      const px = Math.round(-0.5 + side * dx);
      for (let y = 147; y <= 149; y += 1) {
        for (let z = 8; z <= 11; z += 1) {
          plot(px, y, z, panelDither(px, y, z, c.oliveLo, c.olive, c.oliveHi), 'glaze', 'FRONT', false);
        }
      }
    }
  }

  // Ensure every cloth (x, y) column is a single contiguous z-interval (no disjoint hollow gap)
  const clothCols = new Map();
  for (const rec of store.values()) {
    if (!rec.cloth) continue;
    const k = `${rec.x},${rec.y}`;
    const col = clothCols.get(k);
    if (!col) clothCols.set(k, { x: rec.x, y: rec.y, minZ: rec.z, maxZ: rec.z, sample: rec });
    else {
      if (rec.z < col.minZ) col.minZ = rec.z;
      if (rec.z > col.maxZ) col.maxZ = rec.z;
    }
  }
  for (const col of clothCols.values()) {
    for (let z = col.minZ + 1; z < col.maxZ; z += 1) {
      const key = `${col.x},${col.y},${z}`;
      if (!store.has(key)) {
        store.set(key, {
          x: col.x,
          y: col.y,
          z,
          color: c.oliveDeep,
          material: 'fabric',
          bone: 'chest',
          region: 'BACK',
          cloth: true,
        });
      }
    }
  }

  return Array.from(store.values());
}

function packToGrid(voxels) {
  let x0 = Infinity, x1 = -Infinity;
  let y0 = Infinity, y1 = -Infinity;
  let z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }
  const p = 2;
  const g = new VoxelCraftGrid(x1 - x0 + 1 + p * 2, y1 - y0 + 1 + p * 2, z1 - z0 + 1 + p * 2, {
    voxelSizeMeters: UNIT_M,
    materialKeys: OIL_MATERIALS,
  });
  for (const v of voxels) {
    g.set(v.x - x0 + p, v.y - y0 + p, v.z - z0 + p, v.color, MAT_CODE[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = stormColors(o);
  const voxels = assembleOilskinVoxels(pal);

  const wearable = {
    id: CAPE_ID,
    name: 'Oilskin Storm Cape',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = typeof o.lodLevel === 'number' ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const g = packToGrid(voxels);
  const handle = buildCraftAssetHandle(CAPE_ID, g, {
    lodLevel,
    id: CAPE_ID,
    entryId: CAPE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: OIL_CLOTH_SPEC,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid: g,
    clothParts: OIL_CLOTH_SPEC,
    materialKeys: OIL_MATERIALS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
