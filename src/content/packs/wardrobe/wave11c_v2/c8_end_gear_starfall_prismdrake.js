/**
 * @file src/content/packs/wardrobe/wave11c_v2/c8_end_gear_starfall_prismdrake.js
 * Wave-27C Headwear v3 (hat, L3): Starfall Prismdrake Visor Helm.
 * Sculpted indigo drake-scale shell with open brow-framing visor window,
 * swept-back crystalline ear-wings, dorsal crest fin, and glowing star rune.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HELM_KEY = 'c8_end_gear_starfall_prismdrake';
const UNIT = 0.01;
const MAT_LIST = Object.freeze(['scale', 'glass', 'emissive_rune']);
const PRISM_V7_META = Object.freeze({
  hairCoexistenceTier: 'FULL_HELM',
  organCutouts: Object.freeze(['horns']),
  hornReliefScale: 0.96,
  yLiftOffsetV: -0.85,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HELM_KEY,
  entryId: HELM_KEY,
  label: 'Starfall Prismdrake Helm',
  labelZh: '星陨棱龙结晶面盔',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  mountSlot: 'hat',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity', 'face_window']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  v7Meta: PRISM_V7_META,
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tint(hex, f) {
  const rr = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * f)));
  const gg = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * f)));
  const bb = Math.min(255, Math.max(0, Math.round((hex & 255) * f)));
  return (rr << 16) | (gg << 8) | bb;
}

function lerpHex(a, b, t) {
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

function carvePrismdrake(indigo, prism, star) {
  const cx = -0.5;
  const cz = -1.0;
  const store = new Map();
  const stamp = (x, y, z, color, material) => {
    const k = `${x},${y},${z}`;
    store.set(k, { x, y, z, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Armored drake cranium shell (y=166..189), hollow around HeroBody head
  for (let y = 166; y <= 189; y += 1) {
    const u = Math.max(0, (y - 178) / 11);
    const rx = 13.4 - u * u * 3.8;
    const rz = 15.5 - u * u * 4.2;
    const domeClosed = y >= 185;
    for (let x = -15; x <= 14; x += 1) {
      for (let z = -18; z <= 16; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = Math.hypot(dx / rx, dz / rz);
        if (outer > 1.0) continue;
        const inner = Math.hypot(dx / (rx - 1.7), dz / (rz - 1.7));
        if (!domeClosed && inner < 1.0) continue;
        // Open front face visor window (keep eyes/nose/mouth open)
        if (y <= 174 && dz > 5 && Math.abs(dx) <= 9.2) continue;
        // Angled brow notch over the front centerline
        if (y <= 175 && dz > 10 && Math.abs(dx) <= 3.5) continue;
        // Taper rear nape upward for clean neck clearance
        if (y <= 168 && dz < -11 && Math.abs(dx) < 5) continue;

        const scalePattern = ((x + y * 2) & 1) === 0 ? 1.09 : 0.88;
        const crestGlow = Math.abs(dx) <= 1.2 && y >= 180 && dz <= 8;
        const browTrim = y === 175 && dz >= 7;
        const edgeFade = 0.90 + u * 0.18;

        if (browTrim && Math.abs(dx) <= 2.1 && dz >= 11) {
          stamp(x, y, z, tint(star, 1.05), 'emissive_rune');
        } else if (crestGlow && y >= 186) {
          stamp(x, y, z, lerpHex(prism, star, (y - 186) / 3), 'emissive_rune');
        } else if (browTrim) {
          stamp(x, y, z, tint(prism, 0.88 + (Math.abs(dx) % 2) * 0.12), 'glass');
        } else {
          stamp(x, y, z, tint(indigo, scalePattern * edgeFade), 'scale');
        }
      }
    }
  }

  // Cheek-guard drake fangs framing the lower face window
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 6; step += 1) {
      const fx = Math.round(cx + side * (12.0 - step * 0.25));
      const fy = 171 - step;
      const fz = 6 + Math.floor(step * 0.7);
      stamp(fx, fy, fz, tint(indigo, 1.05 - step * 0.04), 'scale');
      stamp(fx, fy, fz - 1, tint(indigo, 0.82), 'scale');
      if (step >= 5) {
        stamp(fx, fy, fz + 1, tint(prism, 0.96), 'glass');
      }
    }
  }

  // Glowing star crest gem hovering solidly inside a brow socket
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) > 2) continue;
      const bx = Math.round(cx + dx);
      const by = 178 + dy;
      const bz = 14 - Math.abs(dx) * 0.5;
      stamp(bx, by, Math.round(bz), dx === 0 && dy === 0 ? 0xf6e6ff : tint(star, 1.02 - Math.abs(dy) * 0.08), 'emissive_rune');
      stamp(bx, by, Math.round(bz) - 1, tint(prism, 0.90), 'glass');
    }
  }

  // Swept-back crystalline prismdrake ear-wings (fused to outer scale dome wall)
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 16; t += 0.5) {
      const frac = t / 16;
      const wx = Math.round(cx + side * (12.2 + t * 0.72));
      const wy = Math.round(176 + t * 0.95);
      const wz = Math.round(cz - 2 - t * 1.05);
      const wingCol = lerpHex(prism, star, frac * 0.8);
      const span = t < 12 ? 2 : 1;
      for (let h = -span; h <= span; h += 1) {
        const isEdge = h === span;
        stamp(wx, wy + h, wz, tint(wingCol, isEdge ? 1.12 : 0.86 + (h + 2) * 0.06), isEdge ? 'emissive_rune' : 'glass');
        stamp(wx - side, wy + h, wz, tint(indigo, 1.04 - frac * 0.15), 'scale');
        if (t <= 12 && Math.abs(h) <= 1) {
          stamp(wx, wy + h, wz - 1, tint(wingCol, 0.94), isEdge ? 'emissive_rune' : 'glass');
        }
      }
      // Secondary lower winglet spur anchored to main wing root
      if (t >= 2 && t <= 11) {
        const lx = Math.round(cx + side * (11.8 + (t - 2) * 0.68));
        const ly = Math.round(173 + (t - 2) * 0.55);
        const lz = Math.round(cz - 3 - (t - 2) * 0.95);
        stamp(lx, ly, lz, tint(prism, 0.92 + frac * 0.14), 'glass');
        stamp(lx, ly + 1, lz, tint(star, 0.96), 'emissive_rune');
      }
    }
  }

  // Swept dorsal scale ridge crest along top centerline
  for (let i = 0; i <= 14; i += 1) {
    const f = i / 14;
    const z = Math.round(6 - i * 1.55);
    const baseY = 186 - Math.floor(Math.max(0, i - 9) * 0.6);
    const peak = Math.round(Math.sin(f * Math.PI) * 5.2 + 2.0);
    for (let h = 0; h <= peak; h += 1) {
      const tip = h === peak;
      const cxInt = Math.round(cx);
      stamp(cxInt, baseY + h, z, tip ? tint(star, 1.06) : tint(h % 2 === 0 ? indigo : prism, tip ? 1.1 : 0.96), tip ? 'emissive_rune' : (h >= peak - 1 ? 'glass' : 'scale'));
      if (h < peak - 1) {
        stamp(cxInt + 1, baseY + h, z, tint(indigo, 0.90), 'scale');
      }
    }
  }

  return [...store.values()];
}

function packGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 3) / step),
    Math.ceil((y1 - y0 + 3) / step),
    Math.ceil((z1 - z0 + 3) / step),
    { voxelSizeMeters: UNIT * step, materialKeys: MAT_LIST },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - x0 + 1) / step),
      Math.floor((v.y - y0 + 1) / step),
      Math.floor((v.z - z0 + 1) / step),
      v.color,
      MAT_LIST.indexOf(v.material) + 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x2a2f63);
  const prism = normalizeHexNumber(s.secondary, 0x6ce0ff);
  const star = normalizeHexNumber(s.accent, 0xe7adff);
  const pal = {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(prism),
    accent: hexNumberToString(star),
  };

  const voxels = carvePrismdrake(indigo, prism, star);
  const wearable = {
    id: HELM_KEY,
    name: HELM_KEY,
    voxelSizeMeters: UNIT,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    v7Meta: PRISM_V7_META,
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const g = packGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(HELM_KEY, g, {
    lodLevel,
    id: HELM_KEY,
    entryId: HELM_KEY,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT1',
    materialId: 'scale',
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
