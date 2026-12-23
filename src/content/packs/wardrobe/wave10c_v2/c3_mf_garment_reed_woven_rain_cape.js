/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_mf_garment_reed_woven_rain_cape.js
 * Hero Wearable v3 Cape (L4): Reed-Woven Mistfen Rain Cape.
 * Conical tiered thatched-reed mino cape with braided hemp yoke, timber toggle pin,
 * moss shoulder accents, and 5 outward-flaring reed shingle tiers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const RWC_ID = 'c3_mf_garment_reed_woven_rain_cape';
const SZ = 0.01;
const R_MATS = Object.freeze(['fabric', 'timber', 'foliage']);
const MASK_SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const REED_PANEL = Object.freeze([
  Object.freeze({
    id: 'reed_rain_cape_shingles',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.56,
    heightM: 0.78,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.011,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.88,
    damping: 0.28,
    windDrag: 0.26,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: RWC_ID,
  entryId: RWC_ID,
  label: 'Reed-Woven Rain Cape',
  labelZh: '苇编雾泽蓑衣披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.032,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: SZ,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: MASK_SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: REED_PANEL,
  sourceRefPath: 'src/content/packs/cultures/neutral_mistfen_apothecary_coven/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function reedPalette(opt) {
  const p = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const straw = normalizeHexNumber(p.primary, 0x9c8b56) & 0xffffff;
  const moss = normalizeHexNumber(p.secondary, 0x4b5c3d) & 0xffffff;
  const cord = normalizeHexNumber(p.accent, 0x5c4028) & 0xffffff;
  const tones = {
    s0: straw,
    s1: scaleLinearHex(straw, 1.15) & 0xffffff,
    s2: scaleLinearHex(straw, 0.84) & 0xffffff,
    s3: scaleLinearHex(straw, 0.68) & 0xffffff,
    m0: moss,
    m1: scaleLinearHex(moss, 1.2) & 0xffffff,
    m2: scaleLinearHex(moss, 0.74) & 0xffffff,
    c0: cord,
    c1: scaleLinearHex(cord, 1.22) & 0xffffff,
    c2: scaleLinearHex(cord, 0.72) & 0xffffff,
    t0: 0x735235,
    t1: 0x8a6845,
    t2: 0x47301c,
  };
  const dyePalette = {
    primary: hexNumberToString(straw),
    secondary: hexNumberToString(moss),
    accent: hexNumberToString(cord),
  };
  return { tones, dyePalette };
}

class MinoBuilder {
  constructor(tones) {
    this.t = tones;
    this.vox = new Map();
  }

  stamp(x, y, z, color, material, region, isCloth) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (isCloth && iz > -14) return;
    const item = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'chest', region };
    if (isCloth) item.cloth = true;
    this.vox.set(`${ix},${iy},${iz}`, item);
  }

  strawTone(x, y, tip) {
    const t = this.t;
    if (tip) return ((x & 1) === 0 ? t.s3 : t.s2);
    const rib = ((x + Math.floor(y / 4)) & 3);
    if (rib === 0) return t.s1;
    if (rib === 2) return t.s2;
    return t.s0;
  }

  buildRolledNeckAndYoke() {
    const t = this.t;
    // Rolled braided straw collar around back/sides of neck (y=147..151)
    for (let y = 147; y <= 151; y += 1) {
      const r = y === 147 ? 10 : (y >= 150 ? 9.5 : 10.5);
      for (let deg = 175; deg <= 365; deg += 4) {
        const rad = (deg * Math.PI) / 180;
        const cx = Math.round(Math.cos(rad) * r);
        const cz = Math.round(-2 + Math.sin(rad) * r);
        if (cz > -8 && Math.abs(cx) < 11) continue;
        const isCord = y === 148 || ((Math.floor(deg / 12) + y) & 1) === 0;
        this.stamp(cx, y, cz, isCord ? t.c0 : t.s0, isCord ? 'timber' : 'fabric', 'BACK', false);
        this.stamp(cx, y, cz - 1, isCord ? t.c2 : t.s2, isCord ? 'timber' : 'fabric', 'BACK', cz - 1 <= -14);
      }
    }

    // Thick woven shoulder mantle resting above arms (y=145..147)
    for (let side = -1; side <= 1; side += 2) {
      for (let xa = 5; xa <= 20; xa += 1) {
        const x = side * xa;
        for (let z = -15; z <= 9; z += 1) {
          if (xa <= 12 && z >= -8 && z <= 5) continue;
          const weave = ((Math.floor(x / 2) + Math.floor(z / 2)) & 1) === 0;
          const isMoss = xa >= 11 && xa <= 16 && z <= -3 && ((x + z) & 3) === 0;
          const col = isMoss ? t.m1 : (weave ? t.s0 : t.c1);
          const mat = isMoss ? 'foliage' : (weave ? 'fabric' : 'timber');
          this.stamp(x, 146, z, col, mat, 'BACK', z <= -14);
          if (xa >= 13 && z <= -8) {
            this.stamp(x, 145, z, t.s2, 'fabric', 'BACK', z <= -14);
          }
          if (z === 9 && xa <= 14) {
            this.stamp(x, 145, 9, t.c0, 'timber', 'CHEST', false);
          }
        }
      }
    }

    // Front wooden toggle pin & braided chest tie (y=139..145, z=10..11)
    for (let x = -7; x <= 7; x += 1) {
      const barY = 141;
      const col = Math.abs(x) === 7 ? t.t2 : (x % 2 === 0 ? t.t1 : t.t0);
      this.stamp(x, barY, 11, col, 'timber', 'CHEST', false);
      this.stamp(x, barY + 1, 11, t.t0, 'timber', 'CHEST', false);
    }
    for (const sx of [-6, 6]) {
      for (let y = 142; y <= 145; y += 1) {
        this.stamp(sx, y, 10, t.c0, 'timber', 'CHEST', false);
        this.stamp(sx, y, 11, t.c1, 'timber', 'CHEST', false);
      }
    }
  }

  buildShingleTiers() {
    const t = this.t;
    // 5 overlapping outward-flaring thatched reed tiers (y=64..145)
    const tiers = [
      { yTop: 145, yBot: 129, wTop: 17, wBot: 22, zTop: -15, zBot: -17 },
      { yTop: 130, yBot: 112, wTop: 19, wBot: 25, zTop: -16, zBot: -19 },
      { yTop: 113, yBot: 95,  wTop: 21, wBot: 27, zTop: -17, zBot: -21 },
      { yTop: 96,  yBot: 79,  wTop: 23, wBot: 29, zTop: -18, zBot: -23 },
      { yTop: 80,  yBot: 64,  wTop: 25, wBot: 31, zTop: -19, zBot: -25 },
    ];

    for (let ti = 0; ti < tiers.length; ti += 1) {
      const tr = tiers[ti];
      const h = tr.yTop - tr.yBot;
      for (let y = tr.yTop; y >= tr.yBot; y -= 1) {
        const u = (tr.yTop - y) / Math.max(1, h);
        const halfW = tr.wTop + u * (tr.wBot - tr.wTop);
        const zCenter = tr.zTop + u * (tr.zBot - tr.zTop);
        const isBand = y === tr.yTop - 1;
        const isTip = y <= tr.yBot + 2;

        for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
          // Ragged straw ends along the bottom of every shingle layer
          if (y === tr.yBot && ((Math.abs(x * 7 + ti * 3)) % 3) === 0) continue;
          const nx = x / Math.max(1, halfW);
          const zBack = Math.min(-14, Math.round(zCenter + nx * nx * 2.0));
          const mossHit = ti <= 2 && !isBand && ((Math.abs(x * 5 + y * 3 + ti) % 19) < 2);

          let col;
          let mat = 'fabric';
          if (isBand) {
            col = (x & 1) === 0 ? t.c0 : t.c2;
            mat = 'timber';
          } else if (mossHit) {
            col = (y & 1) === 0 ? t.m0 : t.m2;
            mat = 'foliage';
          } else {
            col = this.strawTone(x, y, isTip);
          }

          this.stamp(x, y, zBack, col, mat, 'BACK', true);
          const zInner = Math.min(-14, zBack + 1);
          if (zInner !== zBack) {
            this.stamp(x, y, zInner, isBand ? t.c2 : t.s3, isBand ? 'timber' : 'fabric', 'BACK', true);
          }
          if (ti > 0 && y === tr.yTop && Math.abs(x) <= 14) {
            for (let zb = zBack - 4; zb <= zBack; zb += 1) {
              this.stamp(x, y, zb, t.s3, 'fabric', 'BACK', true);
            }
          }
        }
      }
    }
  }

  done() {
    return Array.from(this.vox.values());
  }
}

function packGrid(voxels, lodLevel) {
  const matLookup = { fabric: 1, timber: 2, foliage: 3 };
  const s = lodLevel >= 1 ? 2 : 1;
  let x0 = 9999, x1 = -9999, y0 = 9999, y1 = -9999, z0 = 9999, z1 = -9999;
  for (const v of voxels) {
    const a = Math.floor(v.x / s);
    const b = Math.floor(v.y / s);
    const c = Math.floor(v.z / s);
    if (a < x0) x0 = a; if (a > x1) x1 = a;
    if (b < y0) y0 = b; if (b > y1) y1 = b;
    if (c < z0) z0 = c; if (c > z1) z1 = c;
  }
  const g = new VoxelCraftGrid((x1 - x0) + 3, (y1 - y0) + 3, (z1 - z0) + 3, {
    voxelSizeMeters: SZ * s,
    materialKeys: R_MATS,
  });
  for (const v of voxels) {
    g.set(
      Math.floor(v.x / s) - x0 + 1,
      Math.floor(v.y / s) - y0 + 1,
      Math.floor(v.z / s) - z0 + 1,
      v.color,
      matLookup[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const { tones, dyePalette } = reedPalette(opt);
  const maker = new MinoBuilder(tones);
  maker.buildRolledNeckAndYoke();
  maker.buildShingleTiers();
  const voxels = maker.done();

  const wearable = {
    id: RWC_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: SZ,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };

  if (opt.mode === 'wearable') return wearable;

  const lodLevel = (opt.lodLevel ?? opt.lod ?? 0) >= 1 ? 1 : 0;
  const g = packGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(RWC_ID, g, {
    lodLevel,
    id: RWC_ID,
    entryId: RWC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.032,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: REED_PANEL,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? R_MATS.length },
    wearable,
    grid: g,
    materialKeys: R_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
