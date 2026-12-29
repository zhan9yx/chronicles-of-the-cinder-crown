/**
 * @file src/content/packs/wardrobe/wave17b_v2/c4_ca_garment_welder_amber_goggle_mask.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2): Brass-Riveted Amber-Quartz Foundry Welder Goggle Mask.
 * Articulated stitched dark-fabric head strap, twin riveted brass goggle barrels with glowing
 * amber-quartz lenses, sculpted nose bridge, and lower forged-iron respirator muzzle with vent slats.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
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

const WM_ID = 'c4_ca_garment_welder_amber_goggle_mask';
const V = 0.01;
const GAP = 0.024;
const WM_MATS = Object.freeze(['brass', 'glass', 'fabric', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const WELDER_V7_META = Object.freeze({
  hairCoexistenceTier: 'OPEN_CROWN',
  eyeWindowAlign: Object.freeze({ eyeCenterLyV: 9.5, eyeSpanX: 6.0, faceFrontLzV: 8.2 }),
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WM_ID,
  entryId: WM_ID,
  label: 'Brass-Riveted Amber-Quartz Foundry Welder Goggle Mask',
  labelZh: '铜铆琥珀石英焊工护目面罩',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  v7Meta: WELDER_V7_META,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function welderPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xc9923a);
  const brassDk = scaleLinearHex(brass, 0.62);
  const brassHi = scaleLinearHex(brass, 1.24);
  const amber = normalizeHexNumber(s.accent, 0xf2a932);
  const amberHot = scaleLinearHex(amber, 1.28);
  const amberDeep = scaleLinearHex(amber, 0.68);
  const strap = normalizeHexNumber(s.fabric ?? s.primary, 0x3b281c);
  const strapDk = scaleLinearHex(strap, 0.68);
  const iron = normalizeHexNumber(s.secondary, 0x454a52);
  const ironHi = scaleLinearHex(iron, 1.32);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(brass),
    fabric: hexNumberToString(strap),
    w: { brass, brassDk, brassHi, amber, amberHot, amberDeep, strap, strapDk, iron, ironHi },
  };
}

function generateWelderVoxels(pal) {
  const pBrass = makeScaledPaint('metal', pal.w.brass, V, { blendBase: 0.22 });
  const pBrassDk = makeScaledPaint('metal', pal.w.brassDk, V, { blendBase: 0.28 });
  const pBrassHi = makeScaledPaint('metal', pal.w.brassHi, V, { blendBase: 0.16 });
  const pAmber = makeScaledPaint('glaze', pal.w.amber, V, { blendBase: 0.14 });
  const pAmberHot = makeScaledPaint('glaze', pal.w.amberHot, V, { blendBase: 0.10 });
  const pAmberDeep = makeScaledPaint('glaze', pal.w.amberDeep, V, { blendBase: 0.20 });
  const pStrap = makeScaledPaint('timber', pal.w.strap, V, { blendBase: 0.34 });
  const pStrapDk = makeScaledPaint('timber', pal.w.strapDk, V, { blendBase: 0.38 });
  const pIron = makeScaledPaint('metal', pal.w.iron, V, { blendBase: 0.24 });
  const pIronHi = makeScaledPaint('metal', pal.w.ironHi, V, { blendBase: 0.18 });

  const map = new Map();
  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Head envelope: x=[-10,9], y=[157,183], z=[-13,11]. Center approx (-0.5, 168, -1.0)
  const cx = -0.5;
  const cz = -1.0;

  // 1) Wide stitched dark-fabric strap with brass edge buckles wrapping occiput & temples (y=167..171)
  const segs = 128;
  for (let y = 167; y <= 171; y += 1) {
    const isTrim = y === 167 || y === 171;
    for (let i = 0; i < segs; i += 1) {
      const th = (i / segs) * Math.PI * 2;
      const rx = 12.1;
      const rz = 13.7;
      for (let t = 0; t <= 1; t += 1) {
        const px = Math.round(cx + Math.cos(th) * (rx + t * 0.9));
        const pz = Math.round(cz + Math.sin(th) * (rz + t * 0.9));
        // Rear brass tension buckle at occiput
        if (pz <= -14 && px >= -3 && px <= 2) {
          const isPin = px === -1 || px === 0;
          put(px, y, pz, isPin ? pIronHi(px, y, pz) : pBrass(px, y, pz), isPin ? 'iron' : 'brass');
        } else if (isTrim && t === 1 && (i % 10 === 0)) {
          put(px, y, pz, pBrassDk(px, y, pz), 'brass');
        } else {
          put(px, y, pz, isTrim ? pStrapDk(px, y, pz) : pStrap(px, y, pz), 'fabric');
        }
      }
    }
  }

  // 2) Twin protruding brass welder goggle barrels aligned squarely with Option-3 eye span (y=168.5, x=-4.8 / +3.8)
  const eyeCenters = [-4.8, 3.8];
  for (const gx of eyeCenters) {
    const gy = 168.5;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > 4.2) continue;
        const px = Math.round(gx + dx);
        const py = Math.round(gy + dy);
        for (let z = 11; z <= 15; z += 1) {
          if (r <= 2.35) {
            if (z === 13 || z === 14) {
              // Crisp recessed amber-quartz glazed lens seated behind z=15 riveted brass bezel lip
              const hot = dx <= 0 && dy >= 0 && r < 1.5;
              const col = hot ? pAmberHot(px, py, z) : (r < 1.7 ? pAmber(px, py, z) : pAmberDeep(px, py, z));
              put(px, py, z, col, 'glass');
            }
          } else {
            const isRivet = z === 15 && ((Math.abs(dx) === 3 && Math.abs(dy) <= 1) || (Math.abs(dy) === 3 && Math.abs(dx) <= 1));
            const isFrontLip = z === 15;
            const col = isRivet
              ? pIronHi(px, py, z)
              : isFrontLip
                ? pBrassHi(px, py, z)
                : (z === 11 ? pBrassDk(px, py, z) : pBrass(px, py, z));
            put(px, py, z, col, isRivet ? 'iron' : 'brass');
          }
        }
      }
    }
  }

  // 3) Sculpted central brass nose bridge connecting twin barrels (y=167..170, x=-2..1, z=11..14)
  for (let y = 167; y <= 170; y += 1) {
    for (let x = -2; x <= 1; x += 1) {
      const zOut = y >= 169 ? 14 : 13;
      for (let z = 11; z <= zOut; z += 1) {
        put(x, y, z, z === zOut ? pBrassHi(x, y, z) : pBrassDk(x, y, z), 'brass');
      }
    }
  }

  // 4) Lower iron respirator/breather muzzle plate & side cheek filter canisters (y=159..166)
  for (let y = 159; y <= 166; y += 1) {
    const hw = y <= 160 ? 4 : (y >= 165 ? 5 : 6);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = Math.round(cx + dx);
      const curveZ = Math.round(12.2 - (dx * dx) / 14);
      const zFront = Math.max(11, curveZ);
      const isVentSlot = y >= 160 && y <= 164 && y % 2 === 0 && Math.abs(dx) <= 3;
      const isTrim = y === 159 || y === 166;
      put(px, y, zFront, isVentSlot ? pBrass(px, y, zFront) : (isTrim ? pIronHi(px, y, zFront) : pIron(px, y, zFront)), isVentSlot ? 'brass' : 'iron');
      if (zFront - 1 >= 11) {
        put(px, y, zFront - 1, pStrapDk(px, y, zFront - 1), 'fabric');
      }
    }
  }

  // Respirator cheek-filter connectors tying muzzle smoothly back to the temple strap
  for (const sgn of [-1, 1]) {
    for (let t = 0; t <= 12; t += 1) {
      const f = t / 12;
      const sx = Math.round(cx + sgn * (6 + f * 6.0));
      const sy = Math.round(163 + f * 5.0);
      const sz = Math.round(11.0 - f * 9.0);
      put(sx, sy, sz, t % 3 === 0 ? pBrass(sx, sy, sz) : pIron(sx, sy, sz), t % 3 === 0 ? 'brass' : 'iron');
      put(sx, sy + 1, sz, pStrap(sx, sy + 1, sz), 'fabric');
    }
    // Small brass side cheek breather valve knob
    const vx = Math.round(cx + sgn * 7);
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) <= 1) {
          put(vx, 162 + dy, 10 + dz, dz === 1 ? pBrassHi(vx, 162 + dy, 10 + dz) : pIron(vx, 162 + dy, 10 + dz), dz === 1 ? 'brass' : 'iron');
        }
      }
    }
  }

  // Ensure crisp vertical strap bridge between goggle lower rim & breather top
  for (let x = -2; x <= 1; x += 1) {
    put(x, 166, 12, pBrassDk(x, 166, 12), 'brass');
    put(x, 167, 12, pBrass(x, 167, 12), 'brass');
  }

  return Array.from(map.values());
}

function buildWearable(opts) {
  const pal = welderPalette(opts);
  const voxels = generateWelderVoxels(pal);
  return {
    id: WM_ID,
    name: WM_ID,
    voxelSizeMeters: V,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    v7Meta: WELDER_V7_META,
    wearableParts: [{ bone: 'head', voxels }],
  };
}

function voxelsToGrid(voxels) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: V,
    materialKeys: WM_MATS,
  });
  for (const v of voxels) {
    const mi = WM_MATS.indexOf(v.material) + 1;
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const wearable = buildWearable(o);
  if (o.mode === 'wearable') return wearable;
  const lod = o.lodLevel ?? o.lod ?? 0;
  const pal = welderPalette(o);
  const g = voxelsToGrid(wearable.wearableParts[0].voxels);

  const out = buildCraftAssetHandle(WM_ID, g, {
    lodLevel: lod,
    id: WM_ID,
    entryId: WM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return {
    ...out,
    wearable,
    grid: g,
    materialKeys: WM_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  if (o.mode === 'wearable') return buildWearable(o);
  return build(o);
}

export default ASSET_ENTRY;
