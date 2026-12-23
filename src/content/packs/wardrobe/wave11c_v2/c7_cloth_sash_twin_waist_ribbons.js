/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_twin_waist_ribbons.js
 * Wave-27F Hero Wearable v3 Belt (L3): Twin Waist Ribbons Sash.
 * Pleated teal-silk waist sash with cream brocade motif, front filigree brass clasp,
 * sculpted bilateral side-hip bow clasps, and twin S-curve tapered ribbons per hip.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TWR_ID = 'c7_cloth_sash_twin_waist_ribbons';
const VS = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'fabric', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TWR_ID,
  entryId: TWR_ID,
  label: 'Twin Waist Ribbons Sash',
  labelZh: '双翼结彩绸腰带',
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
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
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

function scaleHex(hex, k) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * k)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * k)));
  return (r << 16) | (g << 8) | b;
}

function getRibbonPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x267980);
  const cream = normalizeHexNumber(s.secondary, 0xede3cc);
  const brass = normalizeHexNumber(s.metal, 0xd9b259);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    tealDeep: [0x14454a, 0x1a565c, 0x1f646b],
    tealMid: [teal, scaleHex(teal, 1.18), scaleHex(teal, 1.35)],
    cream: [0xc7bca4, 0xdfd4bc, cream, 0xf7f1e1],
    brass: [scaleHex(brass, 0.72), scaleHex(brass, 0.86), brass, 0xefd07a],
  };
}

function macroColor(ramp, x, y, z, cell) {
  const cx = Math.floor((x + 80) / cell);
  const cy = Math.floor((y + 80) / cell);
  const cz = Math.floor((z + 80) / cell);
  const hash = Math.abs((cx * 1597334677) ^ (cy * 3812015801) ^ (cz * 2798796415));
  return ramp[hash % ramp.length];
}

function buildRibbonWearable(pal) {
  const map = new Map();
  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const region = bone === 'spine' ? 'ABDOMEN' : bone === 'thigh.L' ? 'THIGH_L' : bone === 'thigh.R' ? 'THIGH_R' : 'PELVIS';
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color >>> 0, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;
  const yLo = 92;
  const yHi = 101;

  // 1. Pleated teal silk waist band with double brass rims & cream diamond motifs
  for (let y = yLo; y <= yHi; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const v = (y - yLo) / (yHi - yLo);
    const isRim = y === yLo || y === yHi;
    const isGroove = Math.abs(v - 0.34) < 0.08 || Math.abs(v - 0.66) < 0.08;
    const swell = isRim ? 0.5 : Math.sin(v * Math.PI * 3.0) * 0.45;

    for (let x = -22; x <= 21; x += 1) {
      for (let z = -15; z <= 13; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.2) ** 2 + (dz / 11.2) ** 2 < 1.0) continue;
        if ((dx / (20.4 + swell)) ** 2 + (dz / (13.3 + swell)) ** 2 > 1.0) continue;

        const isMotif = Math.abs(dx) <= 4.5 && Math.abs(y - 96.5) <= 2.5 && Math.round(Math.abs(dx) + Math.abs(y - 96.5)) === 3;
        if (isRim) {
          add(x, y, z, macroColor(pal.brass, x, y, z, 2), 'brass', bone);
        } else if (isMotif) {
          add(x, y, z, macroColor(pal.cream, x, y, z, 2), 'fabric', bone);
        } else if (isGroove) {
          add(x, y, z, macroColor(pal.tealDeep, x, y, z, 3), 'silk', bone);
        } else {
          add(x, y, z, macroColor(pal.tealMid, x, y, z, 3), 'silk', bone);
        }
      }
    }
  }

  // 2. Sculpted front brass filigree clasp (+Z)
  for (let y = yLo + 1; y <= yHi - 1; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    for (let ox = -3; ox <= 3; ox += 1) {
      const dist = Math.hypot(ox * 0.9, (y - 96.5) * 0.8);
      if (dist > 3.6) continue;
      const isBrass = dist > 2.3 || (Math.abs(ox) <= 0.8 && Math.abs(y - 96.5) <= 1.6);
      const px = cx + ox;
      for (const pz of [11, 12, 13]) {
        if (pz === 13 && dist > 2.1) continue;
        add(px, y, pz, macroColor(isBrass ? pal.brass : pal.tealDeep, px, y, pz, 2), isBrass ? 'brass' : 'silk', bone);
      }
    }
  }

  // 3. Bilateral sculpted side-hip bow tie clasps + twin graceful S-curve draped ribbons
  // Kept inside |x| <= 25 so completely clear of Hero hands (|x| >= 28)
  for (const side of [-1, 1]) {
    const hipX = cx + side * 20.0;
    const knotY = 95.0;
    const legBone = side < 0 ? 'thigh.L' : 'thigh.R';

    // 3a. Brass clasp ring & gathered knot on hip
    for (let y = 92; y <= 98; y += 1) {
      for (let oz = -3; oz <= 3; oz += 1) {
        const r = Math.hypot((y - knotY) * 0.9, oz * 0.95);
        if (r > 3.2) continue;
        const isRing = Math.abs(oz) <= 0.8 || r > 2.4;
        for (let od = -1; od <= 2; od += 1) {
          const px = Math.round(hipX + side * od);
          const pz = cz + oz;
          add(px, y, pz, macroColor(isRing ? pal.brass : pal.tealDeep, px, y, pz, 2), isRing ? 'brass' : 'silk', 'pelvis');
        }
      }
    }

    // 3b. Fore & aft arched bow loops at side hip
    for (const zDir of [-1, 1]) {
      for (let i = 0; i <= 16; i += 1) {
        const theta = (i / 16) * Math.PI;
        const lz = cz + zDir * (2.0 + Math.sin(theta) * 5.8);
        const ly = knotY + Math.cos(theta) * 2.8 + Math.sin(theta) * 1.1;
        const lx = hipX + side * (1.2 + Math.sin(theta) * 2.6);
        const hw = 1.4 + Math.sin(theta) * 0.8;
        for (let wy = -Math.ceil(hw); wy <= Math.ceil(hw); wy += 1) {
          const isPiping = Math.abs(wy) >= Math.floor(hw);
          const bone = Math.round(ly + wy) >= 99 ? 'spine' : 'pelvis';
          add(lx, ly + wy, lz, macroColor(isPiping ? pal.cream : pal.tealMid, lx, ly + wy, lz, 2), isPiping ? 'fabric' : 'silk', bone);
          add(lx - side, ly + wy, lz, macroColor(pal.tealDeep, lx - side, ly + wy, lz, 2), 'silk', bone);
        }
      }
    }

    // 3c. Twin S-curve draped ribbons hanging from hip knot (y=92 down to y=48 / y=54)
    const tails = [
      { zOff: 2.8, len: 44, flare: 3.4, phase: 0.0, wb: 2.7 },
      { zOff: -3.0, len: 38, flare: 2.8, phase: 1.4, wb: 2.4 },
    ];
    for (const tail of tails) {
      const steps = tail.len * 2;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const py = 92 - t * tail.len;
        const bone = py >= 92 ? 'pelvis' : legBone;
        const pxBase = hipX + side * (0.4 + tail.flare * Math.pow(t, 0.85) + Math.sin(t * Math.PI * 1.7 + tail.phase) * 1.0);
        const pzCenter = cz + tail.zOff + Math.cos(t * Math.PI * 1.3 + tail.phase) * 1.5;

        let hw = tail.wb * (1.0 - 0.28 * t);
        if (t >= 0.84) hw *= Math.max(0.32, 1.0 - ((t - 0.84) / 0.16) * 0.68);
        const isAglet = t >= 0.84;
        const isBand = t >= 0.80 && t < 0.84;
        const wInt = Math.max(1, Math.round(hw));

        for (let oz = -wInt; oz <= wInt; oz += 1) {
          const px = pxBase;
          const pz = pzCenter + oz;
          const isEdge = Math.abs(oz) === wInt;
          if (isAglet || isBand) {
            add(px, py, pz, macroColor(pal.brass, px, py, pz, 2), 'brass', bone);
            add(px - side, py, pz, macroColor(pal.brass, px - side, py, pz, 2), 'brass', bone);
          } else if (isEdge) {
            add(px, py, pz, macroColor(pal.cream, px, py, pz, 2), 'fabric', bone);
            add(px - side, py, pz, macroColor(pal.tealDeep, px - side, py, pz, 2), 'silk', bone);
          } else {
            const ramp = Math.abs(oz) <= 0.8 ? pal.tealDeep : pal.tealMid;
            add(px, py, pz, macroColor(ramp, px, py, pz, 3), 'silk', bone);
            add(px - side, py, pz, macroColor(pal.tealDeep, px - side, py, pz, 3), 'silk', bone);
          }
        }
      }
    }
  }

  const buckets = new Map();
  for (const v of map.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of ['pelvis', 'spine', 'thigh.L', 'thigh.R']) {
    if (buckets.has(bone)) wearableParts.push({ bone, voxels: buckets.get(bone) });
  }
  return {
    id: TWR_ID,
    name: TWR_ID,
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

function makeGrid(voxels, lod) {
  const s = lod >= 1 ? 2 : 1;
  let ax = Infinity, ay = Infinity, az = Infinity;
  let bx = -Infinity, by = -Infinity, bz = -Infinity;
  for (const v of voxels) {
    const x = Math.floor(v.x / s);
    const y = Math.floor(v.y / s);
    const z = Math.floor(v.z / s);
    if (x < ax) ax = x;
    if (y < ay) ay = y;
    if (z < az) az = z;
    if (x > bx) bx = x;
    if (y > by) by = y;
    if (z > bz) bz = z;
  }
  const g = new VoxelCraftGrid(bx - ax + 3, by - ay + 3, bz - az + 3, {
    voxelSizeMeters: VS * s,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const m = MATS.indexOf(v.material) + 1;
    g.set(Math.floor(v.x / s) - ax + 1, Math.floor(v.y / s) - ay + 1, Math.floor(v.z / s) - az + 1, v.color, m > 0 ? m : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = getRibbonPalette(o);
  const wearable = buildRibbonWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const g = makeGrid(flat, lod);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const handle = buildCraftAssetHandle(TWR_ID, g, {
    lodLevel: lod,
    id: TWR_ID,
    entryId: TWR_ID,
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
