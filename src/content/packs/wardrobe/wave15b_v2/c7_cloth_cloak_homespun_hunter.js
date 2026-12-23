/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_cloak_homespun_hunter.js
 * Wave-27E Hero Wearable v3 Cape (G-OPT13, L4): Homespun Hunter Cloak.
 * Asymmetric forest-olive hunter poncho-cloak with moss-fur shoulder pelt,
 * right-collarbone timber toggle clasp, woven russet bands, and fringed diagonal hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HOME_ID = 'c7_cloth_cloak_homespun_hunter';
const U = 0.01;
const OFF = 0.032;
const MATS = Object.freeze(['fabric', 'fur', 'timber']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const HOME_CLOTH = Object.freeze([
  Object.freeze({
    id: 'homespun_hunter_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([-0.02, 0.0, -0.14]),
    widthM: 0.44,
    heightM: 0.80,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.72,
    damping: 0.25,
    windDrag: 0.36,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HOME_ID,
  entryId: HOME_ID,
  label: 'Homespun Hunter Cloak',
  labelZh: '手织猎人斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: HOME_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintChannel(hex, f) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

class HunterCloakSculptor {
  constructor(olive, tan, horn) {
    this.cells = new Map();
    this.palette = {
      oliveHi: tintChannel(olive, 1.18),
      oliveBase: olive,
      oliveMid: tintChannel(olive, 0.84),
      oliveDk: tintChannel(olive, 0.66),
      tanHi: tintChannel(tan, 1.16),
      tanBase: tan,
      tanDk: tintChannel(tan, 0.72),
      furLight: 0x857860,
      furBase: 0x6e624d,
      furDark: 0x524838,
      hornHi: horn,
      hornShade: tintChannel(horn, 0.84),
      woodDark: 0x4b3522,
    };
  }

  stamp(x, y, z, color, material, region, isCloth) {
    if (y < 128 && z > -6) return;
    if (isCloth && z > -14) return;
    const key = `${x}|${y}|${z}`;
    const v = isCloth
      ? { x, y, z, color, material, bone: 'chest', region, cloth: true }
      : { x, y, z, color, material, bone: 'chest', region };
    this.cells.set(key, v);
  }

  carveShoulderPelt() {
    const p = this.palette;
    // Asymmetric fur mantle thicker on left bow-shoulder (-X)
    for (let x = -18; x <= 14; x += 1) {
      const leftBias = x < 0 ? 1 : 0;
      const zMin = leftBias ? -18 : -17;
      const zMax = leftBias ? 6 : 3;
      const topY = leftBias ? 153 : 151;
      for (let z = zMin; z <= zMax; z += 1) {
        if (Math.abs(x + 0.5) < 6.5 && z >= -7 && z <= 3) continue;
        for (let y = 149; y <= topY; y += 1) {
          if (y === 149 && z >= -11 && z <= 10 && x >= -19 && x <= 18) continue;
          const tuft = ((x * 3 + z * 5) & 3);
          if (y === topY && tuft === 0 && z > -14) continue;
          const col = tuft === 3 ? p.furLight : (tuft === 0 ? p.furDark : p.furBase);
          const reg = z >= 0 ? 'CHEST' : 'BACK';
          this.stamp(x, y, z, col, 'fur', reg, false);
        }
      }
    }
    // Descend rear fur edge cleanly onto upper back cloak (y=141..149, z=-15..-18)
    for (let x = -18; x <= 15; x += 1) {
      const drop = x < -4 ? 140 : 143;
      const jag = ((x + 30) % 4 === 0) ? 1 : 0;
      for (let y = drop + jag; y <= 149; y += 1) {
        const thick = x < 0 ? -18 : -17;
        for (let z = thick; z <= -14; z += 1) {
          const band = (x + y) & 1;
          const col = y <= drop + 2 ? p.furDark : (band ? p.furLight : p.furBase);
          this.stamp(x, y, z, col, 'fur', 'BACK', false);
        }
      }
    }
  }

  carveFrontStrap() {
    const p = this.palette;
    // Left lapel descending over upper chest (z=11)
    for (let x = -11; x <= -6; x += 1) {
      for (let z = 3; z <= 11; z += 1) {
        this.stamp(x, 150, z, p.furBase, 'fur', 'CHEST', false);
      }
      for (let y = 141; y <= 149; y += 1) {
        this.stamp(x, y, 11, y <= 143 ? p.tanDk : p.tanBase, 'fabric', 'CHEST', false);
      }
    }
    // Right lapel descending over upper chest (z=11)
    for (let x = 5; x <= 10; x += 1) {
      for (let z = 3; z <= 11; z += 1) {
        this.stamp(x, 150, z, p.furBase, 'fur', 'CHEST', false);
      }
      for (let y = 141; y <= 149; y += 1) {
        this.stamp(x, y, 11, y <= 143 ? p.tanDk : p.tanBase, 'fabric', 'CHEST', false);
      }
    }
    // Diagonal strap crossing chest with carved timber toggle pin at right collarbone
    for (let x = -9; x <= 9; x += 1) {
      const sy = Math.round(143 - (x * 0.14));
      for (let dy = -1; dy <= 1; dy += 1) {
        const y = sy + dy;
        const isToggle = x >= 2 && x <= 5 && dy === 0;
        const isLoop = (x === 1 || x === 6) && dy === 0;
        if (isToggle) {
          this.stamp(x, y, 12, x % 2 === 0 ? p.hornHi : p.hornShade, 'timber', 'CHEST', false);
          this.stamp(x, y, 11, p.woodDark, 'timber', 'CHEST', false);
        } else if (isLoop) {
          this.stamp(x, y, 12, p.woodDark, 'timber', 'CHEST', false);
          this.stamp(x, y, 11, p.tanDk, 'fabric', 'CHEST', false);
        } else {
          this.stamp(x, y, 11, dy === 1 ? p.tanHi : p.tanDk, 'fabric', 'CHEST', false);
        }
      }
    }
  }

  carveAsymmetricDrape() {
    const p = this.palette;
    // Left trails down to y=64; right cut high to y=96 for bow/draw-arm clearance
    for (let x = -22; x <= 19; x += 1) {
      const nx = (x + 22) / 41;
      const slopeFloor = Math.round(64 + Math.pow(nx, 1.35) * 32);
      const notch = (x >= -10 && x <= -5) ? 4 : 0;
      const hemY = slopeFloor + notch;
      for (let y = hemY; y <= 145; y += 1) {
        const t = (145 - y) / 81;
        const halfSpread = 16 + t * 5.5;
        if (x < -halfSpread || x > halfSpread - 1) continue;
        // Skip alternating fringe teeth on lowest 3 rows
        if (y <= hemY + 2 && Math.abs(x) % 2 === 1) continue;
        const wave = Math.sin(x * 0.34 + t * 2.2) > 0 ? -1 : 0;
        const zBase = Math.min(-14, Math.round(-14.6 - t * 3.0 + wave));
        const isStripeH = y === 120 || y === 121 || y === 98 || y === 99;
        const isStripeV = (x === -13 || x === 11);
        const isEdgeTrim = (y <= hemY + 4) || (x <= -halfSpread + 1.5) || (x >= halfSpread - 2.5);
        const blockTone = (Math.floor((x + 24) / 3) + Math.floor(y / 5)) & 3;
        for (let d = 0; d < 2; d += 1) {
          const z = zBase - d;
          let col;
          if (y <= hemY + 2) col = p.tanHi;
          else if (isEdgeTrim) col = d === 0 ? p.tanBase : p.tanDk;
          else if (isStripeH || isStripeV) col = p.tanDk;
          else if (blockTone === 0) col = p.oliveHi;
          else if (blockTone === 3) col = p.oliveDk;
          else if (d === 1) col = p.oliveMid;
          else col = p.oliveBase;
          this.stamp(x, y, z, col, 'fabric', 'BACK', true);
        }
      }
    }
    // Bridge drape cleanly into rear edge of fur mantle
    for (let x = -17; x <= 14; x += 1) {
      this.stamp(x, 145, -14, p.oliveMid, 'fabric', 'BACK', true);
      this.stamp(x, 146, -15, p.oliveDk, 'fabric', 'BACK', true);
    }
  }

  toWearable() {
    const voxels = Array.from(this.cells.values());
    return {
      wearable: {
        id: HOME_ID,
        name: 'Homespun Hunter Cloak',
        voxelSizeMeters: U,
        hostSlot: 'cloak_backpiece',
        rigSchema: 'voxel_v3_wearable',
        cageId: 'body_cage_8head_v1',
        mountSlot: 'cape',
        layer: 4,
        occludesBodyRegions: [],
        clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
        wearableParts: [{ bone: 'chest', voxels }],
      },
      voxels,
    };
  }
}

function packToGrid(voxels, decimate) {
  const matLookup = { fabric: 1, fur: 2, timber: 3 };
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const pt of voxels) {
    if (pt.x < x0) x0 = pt.x;
    if (pt.y < y0) y0 = pt.y;
    if (pt.z < z0) z0 = pt.z;
    if (pt.x > x1) x1 = pt.x;
    if (pt.y > y1) y1 = pt.y;
    if (pt.z > z1) z1 = pt.z;
  }
  const step = decimate ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((x1 - x0) / step) + 3,
    Math.floor((y1 - y0) / step) + 3,
    Math.floor((z1 - z0) / step) + 3,
    { voxelSizeMeters: U * step, materialKeys: MATS },
  );
  for (const pt of voxels) {
    g.set(
      Math.floor((pt.x - x0) / step) + 1,
      Math.floor((pt.y - y0) / step) + 1,
      Math.floor((pt.z - z0) / step) + 1,
      pt.color,
      matLookup[pt.material] ?? 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const olive = normalizeHexNumber(dp.primary, 0x4a5d3f);
  const tan = normalizeHexNumber(dp.secondary ?? dp.leather, 0x8b6c46);
  const horn = normalizeHexNumber(dp.accent, 0xd9d0be);

  const sculptor = new HunterCloakSculptor(olive, tan, horn);
  sculptor.carveShoulderPelt();
  sculptor.carveFrontStrap();
  sculptor.carveAsymmetricDrape();
  const { wearable, voxels } = sculptor.toWearable();

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const vg = packToGrid(voxels, lodLevel >= 1);
  const pal = {
    primary: hexNumberToString(olive),
    secondary: hexNumberToString(tan),
    accent: hexNumberToString(horn),
  };

  const handle = buildCraftAssetHandle(HOME_ID, vg, {
    lodLevel,
    id: HOME_ID,
    entryId: HOME_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: HOME_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: vg,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
