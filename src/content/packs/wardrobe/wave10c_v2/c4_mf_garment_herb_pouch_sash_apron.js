/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_mf_garment_herb_pouch_sash_apron.js
 * Wave-27F Hero Wearable v3 Waist Ornament (G-OPT1, L3): Herb Pouch Sash Apron.
 * Woven moss-green herbalist sash with twin hip satchel pouches, tucked herb sprigs,
 * and split thigh-bound gathering apron panels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HPA_ID = 'c4_mf_garment_herb_pouch_sash_apron';
const U = 0.01;
const GAP = 0.042;
const MATS = Object.freeze(['fabric', 'silk', 'brass', 'foliage']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HPA_ID,
  entryId: HPA_ID,
  label: 'Herb Pouch Sash Apron',
  labelZh: '药囊腰带围裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'foliage']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/mistfen_spore_alchemists_market/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveHerbPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sash = normalizeHexNumber(src.primary, 0x3f5e3e);
  const pouch = normalizeHexNumber(src.secondary, 0x6b472b);
  const brass = normalizeHexNumber(src.metal, 0xcba14a);
  const herb = normalizeHexNumber(src.accent, 0x5ca156);
  return {
    primary: hexNumberToString(sash),
    secondary: hexNumberToString(pouch),
    accent: hexNumberToString(herb),
    metal: hexNumberToString(brass),
    foliage: hexNumberToString(herb),
    shades: {
      sashBase: sash,
      sashDark: scaleLinearHex(sash, 0.72),
      sashLight: scaleLinearHex(sash, 1.18),
      sashTrim: 0x2a402b,
      pouchBase: pouch,
      pouchDark: scaleLinearHex(pouch, 0.74),
      pouchLight: scaleLinearHex(pouch, 1.18),
      pouchStrap: 0x452c1a,
      brassBase: brass,
      brassDark: scaleLinearHex(brass, 0.78),
      brassBright: scaleLinearHex(brass, 1.16),
      herbDark: scaleLinearHex(herb, 0.72),
      herbMid: herb,
      herbBright: 0x89c76c,
      herbFlower: 0xd9c25b,
    },
  };
}

function blockShade(x, y, z, base, dark, light) {
  const h = ((Math.floor(x / 2) * 19 + Math.floor(y / 2) * 31 + Math.floor(z / 2) * 13) & 3);
  if (h === 0) return dark;
  if (h === 3) return light;
  return base;
}

function generateHerbWearable(pal) {
  const s = pal.shades;
  const voxMap = new Map();

  function put(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  }

  const cx = -0.5;
  const cz = -1.0;

  // 1. Wrapped woven moss-green sash waistband (y=92..103)
  for (let y = 92; y <= 103; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const sway = Math.sin((y - 92) * 0.45) * 0.35;
    for (let z = -15; z <= 13; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = (dx / (20.4 + sway)) ** 2 + (dz / (12.4 + sway * 0.5)) ** 2;
        const inner = (dx / 18.2) ** 2 + (dz / 10.6) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;
        // Pleated diagonal fold pattern
        const fold = ((Math.abs(x) + y * 2) % 4 === 0);
        const edge = y === 92 || y === 103;
        const color = edge
          ? (y === 92 ? s.sashTrim : s.sashDark)
          : fold
            ? s.sashLight
            : blockShade(x, y, z, s.sashBase, s.sashDark, s.sashLight);
        const mat = (y >= 95 && y <= 98 && z >= 8) ? 'silk' : 'fabric';
        put(x, y, z, color, mat, bone, region);
      }
    }
  }

  // 2. Knotted diagonal tie clasp in front (pelvis/spine)
  for (let y = 92; y <= 100; y += 1) {
    for (let x = -5; x <= 4; x += 1) {
      for (let z = 11; z <= 13; z += 1) {
        const knotDist = Math.hypot(x + 0.5, y - 96);
        if (knotDist <= 3.6 && z <= 12) {
          put(x, y, z, knotDist < 1.8 ? s.sashLight : s.sashBase, 'silk', y >= 99 ? 'spine' : 'pelvis', 'PELVIS');
        } else if (knotDist <= 2.3 && z === 13) {
          put(x, y, z, s.brassBase, 'brass', y >= 99 ? 'spine' : 'pelvis', 'PELVIS');
        }
      }
    }
  }

  // 3. Split front herb-gatherer apron & side sash tie (thigh.L & thigh.R, y=69..92)
  // Left panel (thigh.L: x=[-11,-1])
  for (let y = 69; y <= 92; y += 1) {
    const t = (92 - y) / 23;
    const zFront = 11 + (t > 0.25 ? 1 : 0);
    const xMin = Math.round(-11 - t * 1.4);
    for (let x = xMin; x <= -1; x += 1) {
      const hem = y <= 71;
      const sideTrim = x === xMin;
      const pocketBand = y >= 78 && y <= 82 && x <= -3 && x >= -9;
      let color = blockShade(x, y, zFront, s.sashBase, s.sashDark, s.sashLight);
      let mat = 'fabric';
      if (hem || sideTrim) {
        color = s.sashTrim;
      } else if (pocketBand) {
        color = (y === 82) ? s.pouchLight : s.pouchBase;
      }
      put(x, y, zFront, color, mat, y >= 92 ? 'pelvis' : 'thigh.L', y >= 92 ? 'PELVIS' : 'THIGH_L');
      if (y >= 88 || pocketBand || hem) {
        put(x, y, zFront - 1, s.sashDark, 'fabric', y >= 92 ? 'pelvis' : 'thigh.L', y >= 92 ? 'PELVIS' : 'THIGH_L');
      }
    }
  }
  // Right panel (thigh.R: x=[0,10]) with longer silk sash tail
  for (let y = 67; y <= 92; y += 1) {
    const t = (92 - y) / 25;
    const zFront = 11 + (t > 0.25 ? 1 : 0);
    const xMax = Math.round(9 + t * 1.4);
    for (let x = 0; x <= xMax; x += 1) {
      const isTail = x >= 2 && x <= 6;
      if (y < 73 && !isTail) continue;
      const hem = y <= 69 || (y <= 74 && !isTail);
      const sideTrim = x === xMax;
      const stripe = isTail && (x === 4);
      let color = isTail ? s.sashLight : blockShade(x, y, zFront, s.sashBase, s.sashDark, s.sashLight);
      let mat = isTail ? 'silk' : 'fabric';
      if (hem || sideTrim) color = s.sashTrim;
      else if (stripe && y % 3 === 0) {
        color = s.brassDark;
        mat = 'brass';
      }
      put(x, y, zFront, color, mat, y >= 92 ? 'pelvis' : 'thigh.R', y >= 92 ? 'PELVIS' : 'THIGH_R');
      if (y >= 88 || isTail) {
        put(x, y, zFront - 1, s.sashDark, 'fabric', y >= 92 ? 'pelvis' : 'thigh.R', y >= 92 ? 'PELVIS' : 'THIGH_R');
      }
    }
  }

  // 4. Twin bulging leather-look herb satchel pouches welded onto left & right hips
  // Keep |x| <= 22 so hands (|x|>=28) and forearms (|x|>=23) never clip.
  const pouchSpecs = [
    { side: -1, xInner: -20, xOuter: -22, yMin: 89, yMax: 99, zMin: -5, zMax: 3, bone: 'pelvis', region: 'PELVIS', hasHerbs: true },
    { side: 1, xInner: 19, xOuter: 21, yMin: 90, yMax: 98, zMin: -5, zMax: 3, bone: 'pelvis', region: 'PELVIS', hasHerbs: false },
  ];
  for (const ps of pouchSpecs) {
    const xLo = Math.min(ps.xInner, ps.xOuter);
    const xHi = Math.max(ps.xInner, ps.xOuter);
    for (let y = ps.yMin; y <= ps.yMax; y += 1) {
      for (let z = ps.zMin; z <= ps.zMax; z += 1) {
        for (let x = xLo; x <= xHi; x += 1) {
          const isOuter = x === ps.xOuter;
          const isFlap = y >= ps.yMax - 3 && isOuter;
          const isClasp = y === ps.yMax - 3 && Math.abs(z + 1) <= 1 && isOuter;
          const isStrap = (y === ps.yMax - 1 || y === ps.yMin) && Math.abs(z + 1) === 3;
          let color = blockShade(x, y, z, s.pouchBase, s.pouchDark, s.pouchLight);
          let mat = 'fabric';
          if (isClasp) {
            color = z === -1 ? s.brassBright : s.brassBase;
            mat = 'brass';
          } else if (isFlap) {
            color = s.pouchLight;
          } else if (isStrap) {
            color = s.pouchStrap;
          }
          put(x, y, z, color, mat, ps.bone, ps.region);
        }
      }
    }
    // Bridge voxel weld into belt ring
    for (let y = 93; y <= 97; y += 1) {
      for (let z = -3; z <= 1; z += 1) {
        put(ps.xInner - ps.side, y, z, s.pouchStrap, 'fabric', 'pelvis', 'PELVIS');
      }
    }
    // Herb sprigs tucked out the top of the left hip satchel
    if (ps.hasHerbs) {
      const sprigs = [
        [-21, 100, -3, s.herbDark], [-21, 101, -3, s.herbMid], [-21, 102, -4, s.herbBright],
        [-21, 100, -1, s.herbMid], [-21, 101, -1, s.herbBright], [-21, 102, -1, s.herbFlower],
        [-21, 100, 1, s.herbDark], [-20, 101, 1, s.herbMid], [-20, 102, 2, s.herbBright],
      ];
      for (const [hx, hy, hz, hc] of sprigs) {
        put(hx, hy, hz, hc, 'foliage', 'spine', 'ABDOMEN');
      }
    }
  }

  // 5. Rear knotted herbalist cord pouch on back of belt (pelvis)
  for (let y = 93; y <= 98; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      for (let z = -14; z <= -12; z += 1) {
        const isTrim = y === 93 || y === 98;
        const isButton = y === 95 && (x === -1 || x === 0) && z === -14;
        put(
          x, y, z,
          isButton ? s.brassBright : isTrim ? s.pouchDark : blockShade(x, y, z, s.pouchBase, s.pouchDark, s.pouchLight),
          isButton ? 'brass' : 'fabric',
          'pelvis',
          'PELVIS',
        );
      }
    }
  }

  const byBone = new Map();
  for (const v of voxMap.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const boneOrder = ['pelvis', 'spine', 'thigh.L', 'thigh.R'];
  const wearableParts = [];
  for (const bone of boneOrder) {
    const list = byBone.get(bone);
    if (list && list.length > 0) wearableParts.push({ bone, voxels: list });
  }

  return {
    id: HPA_ID,
    name: HPA_ID,
    voxelSizeMeters: U,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function fillGridFromWearable(wearable, lodLevel) {
  const matIndex = new Map();
  MATS.forEach((m, idx) => matIndex.set(m, idx + 1));

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const flat = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      flat.push(v);
      if (v.x < minX) minX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.x > maxX) maxX = v.x;
      if (v.y > maxY) maxY = v.y;
      if (v.z > maxZ) maxZ = v.z;
    }
  }

  if (lodLevel >= 1) {
    const sx = Math.max(1, Math.ceil((maxX - minX + 1) / 2) + 2);
    const sy = Math.max(1, Math.ceil((maxY - minY + 1) / 2) + 2);
    const sz = Math.max(1, Math.ceil((maxZ - minZ + 1) / 2) + 2);
    const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: U * 2, materialKeys: MATS });
    const seen = new Set();
    for (const v of flat) {
      const gx = Math.floor((v.x - minX) / 2) + 1;
      const gy = Math.floor((v.y - minY) / 2) + 1;
      const gz = Math.floor((v.z - minZ) / 2) + 1;
      const key = `${gx},${gy},${gz}`;
      if (seen.has(key)) continue;
      seen.add(key);
      g.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
    }
    return g;
  }

  const sx = (maxX - minX + 1) + 2;
  const sy = (maxY - minY + 1) + 2;
  const sz = (maxZ - minZ + 1) + 2;
  const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: U, materialKeys: MATS });
  for (const v of flat) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIndex.get(v.material) || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveHerbPalette(o);
  const wearable = generateHerbWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const g = fillGridFromWearable(wearable, lod);
  const handle = buildCraftAssetHandle(HPA_ID, g, {
    lodLevel: lod,
    id: HPA_ID,
    entryId: HPA_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length,
    },
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
