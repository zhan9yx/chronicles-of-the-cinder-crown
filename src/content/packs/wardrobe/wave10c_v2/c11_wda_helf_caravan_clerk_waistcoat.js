/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_helf_caravan_clerk_waistcoat.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Half-Elf Caravan Clerk Waistcoat.
 * Slender high-collared teal silk waistcoat with asymmetric diagonal cream closure,
 * forged metal clasps, scalloped split front tails, and crisp trim piping.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HCW_ID = 'c11_wda_helf_caravan_clerk_waistcoat';
const UNIT = 0.01;
const LAYER = 2;
const MATS = Object.freeze(['silk', 'forged_metal', 'fabric']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HCW_ID,
  entryId: HCW_ID,
  name: HCW_ID,
  label: 'Half-Elf Caravan Clerk Waistcoat',
  labelZh: '半精灵商队书吏礼服马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'neck']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbScale(hex, s) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * s)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * s)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * s)));
  return (r << 16) | (g << 8) | b;
}

class ClerkPalette {
  constructor(cfg) {
    const s = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
    const silkHex = normalizeHexNumber(s.primary, 0x1e535e);
    const trimHex = normalizeHexNumber(s.secondary, 0xe5dcc3);
    const metalHex = normalizeHexNumber(s.metal ?? s.accent, 0xcad5e4);
    this.silk = [0.74, 0.87, 1.0, 1.13].map((f) => rgbScale(silkHex, f));
    this.trim = [0.80, 0.90, 1.0, 1.08].map((f) => rgbScale(trimHex, f));
    this.metal = [0.76, 0.88, 1.0, 1.10].map((f) => rgbScale(metalHex, f));
    this.summary = {
      primary: hexNumberToString(silkHex),
      secondary: hexNumberToString(trimHex),
      accent: hexNumberToString(metalHex),
      metal: hexNumberToString(metalHex),
    };
  }

  sample(kind, x, y, z) {
    const arr = this[kind];
    const span = kind === 'metal' ? 2 : 3;
    const gx = Math.floor((x + 64) / span);
    const gy = Math.floor((y + 64) / span);
    const gz = Math.floor((z + 64) / span);
    return arr[Math.abs(gx * 5 + gy * 17 + gz * 11) % arr.length];
  }
}

class WaistcoatCanvas {
  constructor() {
    this.cells = new Map();
  }

  write(x, y, z, color, material, bone, region) {
    this.cells.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  }

  paintBand(y, palette) {
    const cx = -0.5;
    const cz = -1.0;
    const inCollar = y >= 146;
    const inTail = y <= 96;
    const bone = y <= 115 ? 'spine' : 'chest';

    let rx = 18.4;
    let rz = 11.4;
    if (inCollar) {
      const k = (y - 146) / 9;
      rx = 14.5 - k * 6.0;
      rz = 9.4 - k * 2.4;
    } else if (y >= 116) {
      const w = Math.sin(((y - 116) / 30) * Math.PI);
      rx = 18.8 + w * 2.2;
      rz = 11.8 + w * 1.1;
    } else if (inTail) {
      rx = 19.0 + (96 - y) * 0.22;
      rz = 12.2 + (96 - y) * 0.22;
    }

    const rxOut = rx + 2.1;
    const rzOut = rz + 2.1;
    for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 < 1.0) continue;

        // Open throat notch at front of high collar
        if (inCollar && dz > 1.5 && Math.abs(dx) < 3.6) continue;
        // Sleeveless curved armholes clear of shoulder and upperArm in all poses
        if (!inCollar && y >= 115 && y <= 144 && Math.abs(dx) > 15.2 && dz > -9.2 && dz < 7.6) continue;
        // Scalloped split front waist tails clear of thighs in step/stride
        if (y <= 95 && z > -2) continue;
        if (inTail && dz > 3.5 && Math.abs(dx) < (97 - y) * 1.15) continue;

        const onPlacket = dz > 5 && y >= 99 && y <= 145 && Math.abs(dx - (y - 122) * 0.36) <= 1.5;
        const onClasp = onPlacket && (y % 6 === 0);
        const onRearSeam = dz < -6 && Math.abs(dx) <= 1.0 && y <= 143;
        const onTrim = inCollar || onPlacket || onRearSeam || y <= 89;

        const region = bone === 'spine' ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST');
        if (onClasp) {
          this.write(x, y, z, palette.sample('metal', x, y, z), 'forged_metal', bone, region);
        } else if (onTrim) {
          this.write(x, y, z, palette.sample('trim', x, y, z), 'fabric', bone, region);
        } else {
          this.write(x, y, z, palette.sample('silk', x, y, z), 'silk', bone, region);
        }
      }
    }
  }

  stampCollarBroochAndPocket(palette) {
    // Small forged-metal merchant clasp brooch at collar base
    for (let y = 143; y <= 146; y += 1) {
      for (let x = -2; x <= 1; x += 1) {
        this.write(x, y, 10, palette.sample('metal', x, y, 10), 'forged_metal', 'chest', 'CHEST');
      }
    }
    // Tailored breast ledger slit pocket on left chest
    for (let x = -11; x <= -4; x += 1) {
      this.write(x, 128, 12, palette.sample('trim', x, 128, 12), 'fabric', 'chest', 'CHEST');
      this.write(x, 129, 12, palette.sample('trim', x, 129, 12), 'fabric', 'chest', 'CHEST');
    }
    // Rear waist half-belt cinch with forged metal buckle
    for (let x = -10; x <= 9; x += 1) {
      for (let y = 104; y <= 106; y += 1) {
        const isBuckle = Math.abs(x + 0.5) <= 1.8;
        this.write(
          x,
          y,
          -13,
          palette.sample(isBuckle ? 'metal' : 'trim', x, y, -13),
          isBuckle ? 'forged_metal' : 'fabric',
          'spine',
          'ABDOMEN'
        );
      }
    }
    // Fitted cream-silk clerk under-shirt sleeves for upperArm & forearm
    for (const sgn of [-1, 1]) {
      const side = sgn < 0 ? 'L' : 'R';
      for (let y = 114; y <= 132; y += 1) {
        const t = (y - 112) / 24;
        const oxL = -27.0 + t * 4.5;
        const ox = sgn < 0 ? oxL : (-oxL - 1.0);
        const cz = -2.2 + t * 0.6;
        const rx = 7.4;
        const rz = 8.2;
        for (let dx = -9; dx <= 9; dx += 1) {
          for (let dz = -10; dz <= 10; dz += 1) {
            const o = (dx / rx) ** 2 + (dz / rz) ** 2;
            const i = (dx / (rx - 1.3)) ** 2 + (dz / (rz - 1.3)) ** 2;
            if (o > 1.0 || i < 1.0) continue;
            const px = Math.round(ox + dx);
            const pz = Math.round(cz + dz);
            if (Math.abs(px + 0.5) < 20.5) continue;
            this.write(px, y, pz, palette.sample('trim', px, y, pz), 'fabric', `upperArm.${side}`, `UPPER_ARM_${side}`);
          }
        }
      }
      for (let y = 96; y <= 109; y += 1) {
        const f = (109 - y) / 13;
        const fx = sgn < 0 ? (-27.8 - f * 1.4) : (26.8 + f * 1.4);
        const fz = -0.2 + f * 2.0;
        const rx = 6.4;
        const rz = 7.4;
        for (let dx = -8; dx <= 8; dx += 1) {
          for (let dz = -9; dz <= 9; dz += 1) {
            const o = (dx / rx) ** 2 + (dz / rz) ** 2;
            const i = (dx / (rx - 1.3)) ** 2 + (dz / (rz - 1.3)) ** 2;
            if (o > 1.0 || i < 1.0) continue;
            const px = Math.round(fx + dx);
            const pz = Math.round(fz + dz);
            const isCuff = y <= 98;
            this.write(px, y, pz, palette.sample(isCuff ? 'silk' : 'trim', px, y, pz), isCuff ? 'silk' : 'fabric', `forearm.${side}`, `FOREARM_${side}`);
          }
        }
      }
    }
  }

  toParts() {
    const grouped = {};
    for (const v of this.cells.values()) {
      if (!grouped[v.bone]) grouped[v.bone] = [];
      grouped[v.bone].push(v);
    }
    return Object.keys(grouped).map((bone) => ({ bone, voxels: grouped[bone] }));
  }

  toArray() {
    return Array.from(this.cells.values());
  }
}

function makeWearable(opts) {
  const palette = new ClerkPalette(opts);
  const canvas = new WaistcoatCanvas();
  for (let y = 87; y <= 155; y += 1) {
    canvas.paintBand(y, palette);
  }
  canvas.stampCollarBroochAndPocket(palette);
  return {
    wearable: {
      id: HCW_ID,
      name: HCW_ID,
      voxelSizeMeters: UNIT,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: LAYER,
      occludesBodyRegions: [],
      wearableParts: canvas.toParts(),
    },
    voxels: canvas.toArray(),
    dyePalette: palette.summary,
  };
}

function bakeGrid(voxels, lodLevel) {
  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const s = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((hiX - loX) / s) + 3,
    Math.floor((hiY - loY) / s) + 3,
    Math.floor((hiZ - loZ) / s) + 3,
    { voxelSizeMeters: UNIT * s, materialKeys: MATS }
  );
  const used = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - loX) / s) + 1;
    const gy = Math.floor((v.y - loY) / s) + 1;
    const gz = Math.floor((v.z - loZ) / s) + 1;
    const k = `${gx},${gy},${gz}`;
    if (s > 1 && used.has(k)) continue;
    used.add(k);
    g.set(gx, gy, gz, v.color, Math.max(1, MATS.indexOf(v.material) + 1));
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = makeWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = bakeGrid(voxels, lod);
  const handle = buildCraftAssetHandle(HCW_ID, grid, {
    lodLevel: lod,
    id: HCW_ID,
    entryId: HCW_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
