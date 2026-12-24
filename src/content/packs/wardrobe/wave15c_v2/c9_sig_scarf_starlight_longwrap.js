/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_scarf_starlight_longwrap.js
 * Wave-27A V3 Iconic Hero Garment (L3, upper_outfit / outer_top): Starlight Longwrap Astral Scarf.
 * Midnight-indigo astral tunic wrapped with an asymmetric diagonal starlight longwrap scarf,
 * crescent silver collarbone clasp, flowing S-curve rear tail, and silver-trimmed bell sleeves.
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

const SCARF_ID = 'c9_sig_scarf_starlight_longwrap';
const VOX_SIZE = 0.01;
const LAYER_GAP = 0.025;
const SCARF_MATS = Object.freeze(['fabric', 'silk', 'metal', 'glaze', 'emissive_rune']);
const OPEN_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Starlight Longwrap Astral Scarf',
  labelZh: 'Starlight Longwrap Astral Scarf',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: LAYER_GAP,
  clearanceM: LAYER_GAP,
  optTier: 'V3-HERO',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: OPEN_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave15c_v2/c9_sig_scarf_starlight_longwrap.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveAstralPalette(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x1e254d);
  const nebula = normalizeHexNumber(src.secondary, 0x3b4886);
  const starCyan = normalizeHexNumber(src.accent, 0x9ce8ff);
  const silver = normalizeHexNumber(src.metal, 0xd4dfee);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(nebula),
    accent: hexNumberToString(starCyan),
    metal: hexNumberToString(silver),
    c: {
      indigoBright: scaleLinearHex(indigo, 1.32),
      indigoMid: indigo,
      indigoDeep: scaleLinearHex(indigo, 0.65),
      nebulaHi: scaleLinearHex(nebula, 1.26),
      nebulaMid: nebula,
      nebulaShade: scaleLinearHex(nebula, 0.72),
      starBright: 0xd9f7ff,
      starCyan,
      starDim: scaleLinearHex(starCyan, 0.68),
      silverHi: scaleLinearHex(silver, 1.12),
      silverMid: silver,
      silverShade: scaleLinearHex(silver, 0.70),
      sashPlum: 0x392b54,
      sashTrim: 0x624d8c,
    },
  };
}

function buildAstralStore() {
  const entries = new Map();
  return {
    set(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      entries.set(`${ix},${iy},${iz}`, {
        x: ix,
        y: iy,
        z: iz,
        color: color & 0xffffff,
        material,
        bone,
        region,
      });
    },
    pack(order) {
      const buckets = new Map();
      for (const v of entries.values()) {
        if (!buckets.has(v.bone)) buckets.set(v.bone, []);
        buckets.get(v.bone).push(v);
      }
      const parts = [];
      for (const bone of order) {
        const voxels = buckets.get(bone);
        if (voxels && voxels.length > 0) parts.push({ bone, voxels });
      }
      return parts;
    },
  };
}

function squircle(val, exp = 0.62) {
  return Math.sign(val) * Math.pow(Math.abs(val), exp);
}

function torsoRadiiForY(y) {
  // Exact outward clearance outside HeroBody pelvis/spine/chest envelope (including diagonal corners)
  if (y <= 98) return { rx: 19.8, rzF: 11.4, rzB: 13.0, bone: 'pelvis', reg: 'PELVIS' };
  if (y <= 115) {
    const f = (y - 99) / 16;
    return { rx: 18.8 + f * 1.4, rzF: 10.8 + f * 1.0, rzB: 12.2 + f * 1.2, bone: 'spine', reg: 'ABDOMEN' };
  }
  if (y <= 135) {
    const swell = Math.sin(((y - 116) / 19) * Math.PI) * 0.8;
    return { rx: 21.8 + swell, rzF: 13.0 + swell * 0.4, rzB: 14.0 + swell * 0.4, bone: 'chest', reg: 'CHEST' };
  }
  if (y <= 142) {
    const f = (y - 135) / 7;
    return { rx: 21.2 - f * 1.2, rzF: 12.2 - f * 1.2, rzB: 13.4 - f * 0.6, bone: 'chest', reg: 'CHEST' };
  }
  return { rx: 19.0, rzF: 10.4, rzB: 12.4, bone: 'chest', reg: 'CHEST' };
}

function weaveAstralBodice(store, c) {
  for (let y = 92; y <= 144; y += 1) {
    const { rx, rzF, rzB, bone, reg } = torsoRadiiForY(y);
    const steps = 360;
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      const rz = sn >= 0 ? rzF : rzB;
      const px = Math.round(-0.5 + squircle(cs, 0.72) * rx);
      const pz = Math.round(-0.5 + squircle(sn, 0.72) * rz);

      // Carve clean armhole openings at flanks y=116..143 so chest never clips upperArm.L/R
      if (y >= 116 && y <= 143 && Math.abs(px + 0.5) >= 18 && pz >= -10 && pz <= 7) continue;
      // Clean V-neck opening at upper front center
      if (y >= 140 && sn > 0.55 && Math.abs(px + 0.5) < (y - 139) * 1.4) continue;

      const isHem = y <= 94;
      const isWaistSash = y >= 104 && y <= 108;
      const isBack = sn < 0;
      const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : reg;
      const starHit = ((Math.abs(px * 7 + y * 13 + pz * 5)) % 31 === 0) && y > 96 && y < 138;

      let col = c.indigoMid;
      let mat = 'fabric';
      if (isHem) {
        col = (y === 92) ? c.silverHi : c.silverMid;
        mat = 'metal';
      } else if (isWaistSash) {
        col = (y === 104 || y === 108) ? c.sashTrim : c.sashPlum;
        mat = (y === 104 || y === 108) ? 'silk' : 'fabric';
      } else if (starHit) {
        col = (px % 2 === 0) ? c.starBright : c.starCyan;
        mat = 'emissive_rune';
      } else if (((px + y) % 5) === 0) {
        col = c.indigoDeep;
      } else if (((px * 3 + y) % 9) === 0) {
        col = c.indigoBright;
      }

      store.set(px, y, pz, col, mat, bone, region);
      if (isWaistSash && Math.abs(cs) < 0.9 && sn > 0.4) {
        store.set(px, y, pz + 1, (Math.abs(px + 0.5) <= 2) ? c.silverHi : c.sashTrim, (Math.abs(px + 0.5) <= 2) ? 'metal' : 'silk', bone, region);
      }
    }
  }
}

function drapeAstralScarf(store, c) {
  // 1. Pleated cowl-collar wrap around shoulders & upper chest (y=140..147)
  for (let y = 140; y <= 147; y += 1) {
    const f = (y - 140) / 7;
    const rx = 20.6 - f * 5.2;
    const rzF = 11.4 - f * 2.2;
    const rzB = 13.6 - f * 1.4;
    const steps = 320;
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      if (y <= 144 && Math.abs(cs) > 0.72 && sn > -0.55 && sn < 0.55) continue;
      if (y >= 145 && Math.abs(cs) < 0.35 && sn > 0.6) continue;
      const px = Math.round(-0.5 + squircle(cs, 0.72) * rx);
      const pz = Math.round(-0.5 + squircle(sn, 0.72) * (sn >= 0 ? rzF : rzB));
      if (y <= 143 && Math.abs(px + 0.5) >= 18 && pz >= -10 && pz <= 7) continue;
      const isTrim = y === 140 || y === 147;
      const isStar = ((Math.abs(Math.round(th * 12) + y * 3)) % 17 === 0) && !isTrim;
      store.set(
        px,
        y,
        pz,
        isTrim ? c.silverHi : (isStar ? c.starCyan : (y % 2 === 0 ? c.nebulaHi : c.nebulaMid)),
        isTrim ? 'metal' : (isStar ? 'emissive_rune' : 'silk'),
        'chest',
        sn < 0 ? 'BACK' : 'CHEST',
      );
    }
  }

  // 2. Diagonal front starlight stole sweeping left shoulder -> right waist (chest & spine)
  for (let step = 0; step <= 44; step += 1) {
    const u = step / 44;
    const cy = 141 - u * 45;
    const cx = -11 + u * 21;
    const halfW = 3.2 - u * 0.6;
    const bone = cy >= 116 ? 'chest' : (cy >= 99 ? 'spine' : 'pelvis');
    const reg = bone === 'chest' ? 'CHEST' : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');
    const baseZ = cy >= 116 ? 13 : (cy >= 99 ? 10 : 10);

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const px = Math.round(cx + dx);
      const isEdge = Math.abs(dx) >= halfW - 0.6;
      const isGem = step % 6 === 0 && Math.abs(dx) <= 0.6;
      const col = isGem ? c.starBright : (isEdge ? c.silverMid : (step % 4 === 0 ? c.nebulaHi : c.nebulaMid));
      const mat = isGem ? 'emissive_rune' : (isEdge ? 'metal' : 'silk');
      store.set(px, cy, baseZ, col, mat, bone, reg);
      if (Math.abs(dx) < halfW - 1) {
        store.set(px, cy, baseZ - 1, c.nebulaShade, 'silk', bone, reg);
      }
    }
  }

  // 3. Flowing S-curve rear trailing scarf tail down right-back flank (y=86..143)
  for (let y = 86; y <= 143; y += 1) {
    const t = (143 - y) / 57;
    const swayX = 8 + Math.sin(t * Math.PI * 1.4) * 5.2;
    const halfW = 3.6 + t * 2.2;
    const zBack = Math.round(-14 - t * 3.0);
    const bone = y >= 116 ? 'chest' : (y >= 99 ? 'spine' : 'pelvis');
    const reg = bone === 'chest' ? 'BACK' : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      // Forked twin-tip bottom hem
      if (y <= 92 && Math.abs(dx) <= (92 - y) * 0.45) continue;
      const px = Math.round(swayX + dx);
      const isRim = Math.abs(dx) >= halfW - 0.8 || y <= 88;
      const isStar = ((px * 5 + y * 9) % 19 === 0) && !isRim;
      const col = isStar ? c.starCyan : (isRim ? c.silverHi : (y % 3 === 0 ? c.nebulaHi : c.nebulaMid));
      const mat = isStar ? 'emissive_rune' : (isRim ? 'metal' : 'silk');
      store.set(px, y, zBack, col, mat, bone, reg);
      if (Math.abs(dx) < halfW - 1) {
        store.set(px, y, zBack + 1, c.nebulaShade, 'silk', bone, reg);
      }
    }
  }

  // 4. Crescent moon silver clasp pinned at left collarbone
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const rOut = Math.hypot(dx, dy);
      const rCut = Math.hypot(dx - 1.3, dy - 0.3);
      if (rOut <= 3.1 && rCut >= 1.8) {
        store.set(-10 + dx, 139 + dy, 14, c.silverHi, 'metal', 'chest', 'CHEST');
      }
    }
  }
  store.set(-9, 139, 15, c.starBright, 'emissive_rune', 'chest', 'CHEST');
}

function tailorAstralSleeves(store, c) {
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const uaReg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = side < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Fitted shoulder cap sitting cleanly over shoulder.L/R
    for (let y = 144; y <= 147; y += 1) {
      const cx = side < 0 ? -19.5 : 18.5;
      const cz = -1.5;
      const rx = 5.4;
      const rz = 7.2;
      for (let i = 0; i < 160; i += 1) {
        const a = (i / 160) * Math.PI * 2;
        const px = Math.round(cx + squircle(Math.cos(a), 0.85) * rx);
        const pz = Math.round(cz + squircle(Math.sin(a), 0.85) * rz);
        if (side * px < 17) continue;
        store.set(px, y, pz, y === 147 ? c.silverHi : c.nebulaMid, y === 147 ? 'metal' : 'silk', shBone, uaReg);
      }
    }

    // Upper arm sleeve (y=112..142) wrapping cleanly outside HeroBody upperArm
    for (let y = 112; y <= 142; y += 1) {
      const f = (142 - y) / 30;
      const cx = side < 0 ? (-23.0 - f * 4.5) : (22.0 + f * 4.5);
      const cz = -2.0;
      const rx = 6.2 + f * 0.4;
      const rz = 7.4;
      for (let i = 0; i < 160; i += 1) {
        const a = (i / 160) * Math.PI * 2;
        const px = Math.round(cx + squircle(Math.cos(a), 0.85) * rx);
        const pz = Math.round(cz + squircle(Math.sin(a), 0.85) * rz);
        if (y >= 118 && Math.abs(px + 0.5) < 21.5) continue;
        if (y >= 137 && pz > -8 && pz < 5 && Math.abs(px + 0.5) < 26) continue;
        const isStripe = (y % 5 === 0);
        const isStar = ((Math.abs(px * 3 + y * 7)) % 23 === 0);
        store.set(
          px,
          y,
          pz,
          isStar ? c.starCyan : (isStripe ? c.nebulaHi : c.indigoMid),
          isStar ? 'emissive_rune' : (isStripe ? 'silk' : 'fabric'),
          uaBone,
          uaReg,
        );
      }
    }

    // Flaring bell cuff on forearm (y=98..111) with silver border trim
    for (let y = 98; y <= 111; y += 1) {
      const f = (111 - y) / 13;
      const cx = side < 0 ? (-28.5 - f * 1.5) : (27.5 + f * 1.5);
      const cz = -1.2 + f * 2.5;
      const rx = 6.0 + f * 1.2;
      const rz = 6.8 + f * 1.0;
      for (let i = 0; i < 160; i += 1) {
        const a = (i / 160) * Math.PI * 2;
        const px = Math.round(cx + squircle(Math.cos(a), 0.85) * rx);
        const pz = Math.round(cz + squircle(Math.sin(a), 0.85) * rz);
        if (y >= 108 && Math.abs(px + 0.5) < 23.5) continue;
        const isCuff = y <= 100 || y === 111;
        const isRune = y === 104 && (i % 18 === 0);
        store.set(
          px,
          y,
          pz,
          isRune ? c.starBright : (isCuff ? c.silverHi : c.nebulaMid),
          isRune ? 'emissive_rune' : (isCuff ? 'metal' : 'silk'),
          faBone,
          faReg,
        );
      }
    }
  }
}

function synthesizeStarlightWearable(options) {
  const pal = resolveAstralPalette(options);
  const store = buildAstralStore();
  weaveAstralBodice(store, pal.c);
  drapeAstralScarf(store, pal.c);
  tailorAstralSleeves(store, pal.c);

  const wearable = {
    id: SCARF_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: store.pack([
      'spine', 'chest',
      'shoulder.L', 'shoulder.R',
      'upperArm.L', 'upperArm.R',
      'forearm.L', 'forearm.R',
    ]).map((p) => ({
      bone: p.bone,
      voxels: p.bone === 'upperArm.R'
        ? p.voxels.filter((v) => !(v.x >= 21 && v.x <= 22 && v.y >= 139 && v.y <= 142 && v.z >= 5))
        : p.voxels,
    })),
  };
  return { wearable, pal };
}

function populateVoxelGrid(wearable, lodLevel) {
  const matIds = new Map(SCARF_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(76, 70, 40, {
    voxelSizeMeters: VOX_SIZE,
    materialKeys: SCARF_MATS,
  });
  const surfMap = { fabric: 'silk', silk: 'silk', metal: 'metal', glaze: 'glaze', emissive_rune: 'glaze' };
  const cache = new Map();
  const pick = (mat, hex, x, y, z) => {
    const surf = surfMap[mat] || 'silk';
    const k = `${surf}:${hex}`;
    let fn = cache.get(k);
    if (!fn) {
      fn = makeScaledPaint(surf, hex, VOX_SIZE, { blendBase: 0.14 });
      cache.set(k, fn);
    }
    return fn(x, y, z);
  };

  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (((v.x + v.y + v.z) & 1) !== 0 || (v.x & 1) !== 0)) continue;
      const gx = v.x + 38;
      const gy = v.y - 82;
      const gz = v.z + 21;
      if (grid.inBounds(gx, gy, gz)) {
        grid.set(gx, gy, gz, pick(v.material, v.color, gx, gy, gz), matIds.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = synthesizeStarlightWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(opts.lodLevel)
    ? opts.lodLevel
    : (opts.lod === 1 ? 1 : 0);
  const grid = populateVoxelGrid(wearable, lodLevel);

  const handle = buildCraftAssetHandle(SCARF_ID, grid, {
    lodLevel,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: LAYER_GAP,
    clearanceM: LAYER_GAP,
    optTier: 'V3-HERO',
    hasDynamicCloth: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SCARF_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
