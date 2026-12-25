/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_belted_long_streamers.js
 * Wave-27F Hero Wearable v3 Belt (L3): Belted Long Streamers Sash.
 * Broad pleated crimson ceremonial obi belt with brass medallion clasp,
 * sculpted rear bow knot with twin plump wings, and long wavy tapered streamers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BLS_ID = 'c7_cloth_sash_belted_long_streamers';
const VS = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BLS_ID,
  entryId: BLS_ID,
  label: 'Belted Long Streamers Sash',
  labelZh: '长垂绶带朱绸腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mulColor(hex, s) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * s)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * s)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * s)));
  return (r << 16) | (g << 8) | b;
}

function makeObiPalette(o) {
  const src = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(src.primary, 0x99262c);
  const brass = normalizeHexNumber(src.metal, 0xd8a842);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    silkDeep: [mulColor(crimson, 0.58), mulColor(crimson, 0.72), mulColor(crimson, 0.84)],
    silkMid: [crimson, mulColor(crimson, 1.12), mulColor(crimson, 1.24)],
    silkLit: [mulColor(crimson, 1.32), 0xd86b6f],
    brassRamp: [mulColor(brass, 0.70), mulColor(brass, 0.85), brass, mulColor(brass, 1.14), 0xf6d887],
  };
}

function pickPatch(ramp, x, y, z, step) {
  const ix = Math.floor((x + 64) / step);
  const iy = Math.floor((y + 64) / step);
  const iz = Math.floor((z + 64) / step);
  const n = Math.abs((ix * 92837111) ^ (iy * 689287499) ^ (iz * 283923481));
  return ramp[n % ramp.length];
}

function generateObiWearable(pal) {
  const store = new Map();
  const plot = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y) + 4;
    const iz = Math.round(z);
    if (iy < 65) return;
    const outBone = iy >= 99 ? 'spine' : 'pelvis';
    const region = outBone === 'spine' ? 'ABDOMEN' : 'PELVIS';
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color >>> 0, material, bone: outBone, region });
  };

  const cx = -0.5;
  const cz = -1.0;
  const yBot = 92;
  const yTop = 103;
  const yMid = (yBot + yTop) * 0.5;

  // 1. Broad pleated crimson silk obi wrap around pelvis & lower spine
  for (let y = yBot; y <= yTop; y += 1) {
    const v = (y - yBot) / (yTop - yBot);
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const isTrim = y === yBot || y === yTop;
    const isPiping = y === yBot + 1 || y === yTop - 1;
    const pleat = Math.sin(v * Math.PI * 3.0);
    const swell = isTrim ? 0.8 : Math.max(0, pleat) * 0.7;

    for (let x = -23; x <= 22; x += 1) {
      for (let z = -16; z <= 14; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.2) ** 2 + (dz / 11.2) ** 2 < 1.0) continue;
        const rxOut = 20.6 + swell;
        const rzOut = 13.4 + swell;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;

        const theta = Math.atan2(dz, dx);
        const stud = isPiping && (Math.round((theta + Math.PI) * 5) % 2 === 0) && ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 0.82);

        if (isTrim || stud) {
          plot(x, y, z, pickPatch(pal.brassRamp, x, y, z, 2), 'brass', bone);
        } else if (pleat < -0.2) {
          plot(x, y, z, pickPatch(pal.silkDeep, x, y, z, 3), 'silk', bone);
        } else if (pleat > 0.45) {
          plot(x, y, z, pickPatch(pal.silkLit, x, y, z, 3), 'silk', bone);
        } else {
          plot(x, y, z, pickPatch(pal.silkMid, x, y, z, 3), 'silk', bone);
        }
      }
    }
  }

  // 2. Front brass ceremonial diamond medallion clasp (+Z)
  for (let y = yBot + 2; y <= yTop - 2; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    for (let x = -5; x <= 4; x += 1) {
      const dx = x - cx;
      const dy = y - yMid;
      const diamond = Math.abs(dx) / 4.2 + Math.abs(dy) / 4.6;
      if (diamond > 1.0) continue;
      const isCore = Math.hypot(dx, dy) <= 1.9;
      for (let z = 11; z <= (isCore ? 14 : 13); z += 1) {
        if (isCore) {
          plot(x, y, z, pickPatch(pal.silkLit, x, y, z, 2), 'silk', bone);
        } else {
          plot(x, y, z, pickPatch(pal.brassRamp, x, y, z, 2), 'brass', bone);
        }
      }
    }
  }

  // 3. Sculpted rear obi knot (-Z face) on pelvis
  for (let y = yBot + 1; y <= yTop - 2; y += 1) {
    const dy = (y - (yMid - 0.5)) / 5.5;
    for (let x = -5; x <= 4; x += 1) {
      const dx = (x - cx) / 4.6;
      for (let z = -17; z <= -12; z += 1) {
        const dz = (z + 14.5) / 3.0;
        if (dx * dx + dy * dy + dz * dz > 1.0) continue;
        const isBand = Math.abs(x - cx) <= 1.6 && z <= -15;
        const isRim = y === yBot + 1 || y === yTop - 2;
        if (isBand || isRim) {
          plot(x, y, z, pickPatch(pal.brassRamp, x, y, z, 2), 'brass', 'pelvis');
        } else {
          const ramp = dy < -0.25 ? pal.silkDeep : pal.silkMid;
          plot(x, y, z, pickPatch(ramp, x, y, z, 2), 'silk', 'pelvis');
        }
      }
    }
  }

  // 4. Twin plump rear bow wings radiating left & right from knot
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const wx = cx + side * (3.5 + t * 11.0);
      const wy = yMid - 0.5 + Math.sin(t * Math.PI * 0.85) * 1.8 - t * 1.2;
      const wz = -14.8 + t * 2.2;
      const hh = 2.6 + Math.sin(t * Math.PI) * 3.0;
      const ht = 1.6 + Math.sin(t * Math.PI) * 1.1;
      for (let y = Math.floor(wy - hh); y <= Math.ceil(wy + hh); y += 1) {
        const vy = (y - wy) / hh;
        if (Math.abs(vy) > 1.0) continue;
        const isTrim = Math.abs(vy) > 0.76 && t > 0.15;
        for (let z = Math.floor(wz - ht); z <= Math.ceil(wz + ht); z += 1) {
          const vz = (z - wz) / ht;
          if (vy * vy + vz * vz > 1.0) continue;
          const bone = y >= 99 ? 'spine' : 'pelvis';
          if (isTrim) {
            plot(wx, y, z, pickPatch(pal.brassRamp, wx, y, z, 2), 'brass', bone);
          } else {
            const ramp = Math.abs(vy) < 0.25 ? pal.silkDeep : (vy > 0.35 ? pal.silkLit : pal.silkMid);
            plot(wx, y, z, pickPatch(ramp, wx, y, z, 2), 'silk', bone);
          }
        }
      }
    }
  }

  // 5. Twin long flowing rear wavy streamers hanging from knot (y=91 down to y=32)
  // Left streamer bound to thigh.L, right streamer bound to thigh.R
  const stTop = 92;
  const stBot = 47;
  for (const side of [-1, 1]) {
    let prevZ = -14.0;
    for (let y = stBot; y <= stTop; y += 1) {
      const f = (stTop - y) / (stTop - stBot);
      const waveX = Math.sin(f * Math.PI * 1.6 + (side === 1 ? 0.18 : 0)) * 2.1 * f;
      const scx = cx + side * (3.2 + f * 9.5) + side * waveX;
      const waveZ = Math.sin(f * Math.PI * 2.1 + (side === 1 ? 0.5 : 0)) * 2.2 * f - f * 2.5;
      const scz = -14.0 + waveZ;

      let halfW = 2.6 + Math.sin(Math.min(1, f / 0.8) * Math.PI) * 1.8;
      if (f >= 0.82) halfW = 2.8 * (1.0 - ((f - 0.82) / 0.18) * 0.55);
      const isAglet = f >= 0.88;
      const xLo = Math.floor(scx - halfW);
      const xHi = Math.ceil(scx + halfW);

      for (let ix = xLo; ix <= xHi; ix += 1) {
        // Keep left/right strictly separated on thighs
        if (side < 0 && ix > -1) continue;
        if (side > 0 && ix < 0) continue;
        const rel = Math.abs(ix - scx) / Math.max(halfW, 0.5);
        if (rel > 1.02) continue;
        const bone = y >= 91 ? 'pelvis' : (side < 0 ? 'thigh.L' : 'thigh.R');
        const rz = Math.round(scz);
        const zA = Math.min(rz, Math.round(prevZ));
        const zB = Math.max(rz, Math.round(prevZ));
        const isEdge = rel >= 0.68;
        const isDot = rel <= 0.22 && f > 0.12 && !isAglet && (y % 5 === 0);

        for (let iz = zA; iz <= zB + 1; iz += 1) {
          if (isAglet || isEdge || isDot) {
            plot(ix, y, iz, pickPatch(pal.brassRamp, ix, y, iz, 2), 'brass', bone);
          } else {
            const ramp = Math.sin(f * Math.PI * 2.1) > 0.25 ? pal.silkLit : (iz > rz ? pal.silkDeep : pal.silkMid);
            plot(ix, y, iz, pickPatch(ramp, ix, y, iz, 3), 'silk', bone);
          }
        }
      }
      prevZ = scz;
    }
  }

  const order = ['pelvis', 'spine', 'thigh.L', 'thigh.R'];
  const groups = new Map(order.map((b) => [b, []]));
  for (const v of store.values()) {
    groups.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of order) {
    const arr = groups.get(bone);
    if (arr.length > 0) wearableParts.push({ bone, voxels: arr });
  }
  return {
    id: BLS_ID,
    name: BLS_ID,
    voxelSizeMeters: VS,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function packGrid(voxels, lod) {
  const step = lod >= 1 ? 2 : 1;
  let lx = Infinity, ly = Infinity, lz = Infinity;
  let hx = -Infinity, hy = -Infinity, hz = -Infinity;
  for (const v of voxels) {
    const x = Math.floor(v.x / step);
    const y = Math.floor(v.y / step);
    const z = Math.floor(v.z / step);
    if (x < lx) lx = x;
    if (y < ly) ly = y;
    if (z < lz) lz = z;
    if (x > hx) hx = x;
    if (y > hy) hy = y;
    if (z > hz) hz = z;
  }
  const g = new VoxelCraftGrid(hx - lx + 3, hy - ly + 3, hz - lz + 3, {
    voxelSizeMeters: VS * step,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const gx = Math.floor(v.x / step) - lx + 1;
    const gy = Math.floor(v.y / step) - ly + 1;
    const gz = Math.floor(v.z / step) - lz + 1;
    g.set(gx, gy, gz, v.color, v.material === 'brass' ? 2 : 1);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = makeObiPalette(o);
  const wearable = generateObiWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const g = packGrid(flat, lod);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const handle = buildCraftAssetHandle(BLS_ID, g, {
    lodLevel: lod,
    id: BLS_ID,
    entryId: BLS_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS * (lod >= 1 ? 2 : 1) },
  });
  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
