/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cloak_shadowweave_night.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Shadowweave Night Cloak.
 * Stealth rogue's asymmetric tattered-hem shadow cloak with pointed high stealth cowl,
 * diagonal blackened-steel chest bandolier, deep swallowtail points, and 16-field XPBD cape.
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

const SHADOW_ID = 'c7_cloth_cloak_shadowweave_night';
const STEP = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'leather', 'iron', 'emissive_rune']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SHADOW_CLOTH = Object.freeze([
  Object.freeze({
    id: 'shadowweave_night_tattered_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.48,
    heightM: 0.92,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.007,
    minClearanceM: 0.038,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.56,
    damping: 0.18,
    windDrag: 0.52,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SHADOW_ID,
  entryId: SHADOW_ID,
  label: 'Shadowweave Night Cloak',
  labelZh: '影织夜行披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SHADOW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function nightPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const shadow = normalizeHexNumber(s.primary, 0x1e202b);
  const duskIndigo = normalizeHexNumber(s.secondary, 0x342c4d);
  const wispViolet = normalizeHexNumber(s.accent, 0x7b5cd6);
  const darkSteel = normalizeHexNumber(s.metal, 0x5c6470);
  const leather = normalizeHexNumber(s.leather, 0x2b2528);
  return {
    primary: hexNumberToString(shadow),
    secondary: hexNumberToString(duskIndigo),
    accent: hexNumberToString(wispViolet),
    metal: hexNumberToString(darkSteel),
    leather: hexNumberToString(leather),
    h: { shadow, shadowDeep: scaleLinearHex(shadow, 0.56), duskIndigo, wispViolet, darkSteel, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = nightPalette(o);

  const vg = new VoxelCraftGrid(66, 66, 48, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cShad = makeScaledPaint('silk', pal.h.shadow, STEP, { blendBase: 0.44 });
  const cDeep = makeScaledPaint('silk', pal.h.shadowDeep, STEP, { blendBase: 0.50 });
  const cDusk = makeScaledPaint('silk', pal.h.duskIndigo, STEP, { blendBase: 0.42 });
  const cWisp = makeScaledPaint('glaze', pal.h.wispViolet, STEP, { blendBase: 0.24 });
  const cSteel = makeScaledPaint('metal', pal.h.darkSteel, STEP, { blendBase: 0.28 });
  const cHide = makeScaledPaint('timber', pal.h.leather, STEP, { blendBase: 0.46 });

  const cx = 33;
  const cz = 25;

  // Jagged asymmetric swallowtail night-cape falling long on left (-X) and cut higher on right (+X)
  for (let y = 4; y <= 50; y += 1) {
    const f = (50 - y) / 46;
    const xMin = -15.5 - f * 12.0;
    const xMax = 14.5 + f * 7.5;
    const zBack = cz - 11.5 - f * 5.5;

    for (let dx = Math.floor(xMin); dx <= Math.ceil(xMax); dx += 1) {
      const nx = dx / 22;
      const pz0 = zBack + (nx * nx) * 7.5 + Math.sin(dx * 0.45) * (1.2 * f);
      // Tattered swallowtail jagged bottom points (deeper on left, angled upward on right)
      const jag = Math.abs(((dx + 30) % 9) - 4.5) * 2.2;
      const asymSlope = Math.max(0, dx * 0.32);
      const hemFloor = 4 + Math.round(jag + asymSlope);
      if (y < hemFloor) continue;

      const isWispEdge = y <= hemFloor + 1;
      for (let t = 0; t <= 2; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(pz0 + t);
        if (px < 2 || px >= 64 || pz < 2 || pz >= 46) continue;
        if (isWispEdge) {
          vg.set(px, y, pz, cWisp(px, y, pz), 4);
        } else {
          vg.set(px, y, pz, t === 2 ? cDusk(px, y, pz) : ((px + y) % 5 === 0 ? cDeep(px, y, pz) : cShad(px, y, pz)), 1);
        }
      }
    }
  }

  // Deep pointed stealth hood-cowl rising behind nape (y=47..62)
  for (let y = 47; y <= 62; y += 1) {
    const f = (y - 47) / 15;
    const rx = 14.5 * (1 - f * 0.35);
    const rz = 13.0 + Math.sin(f * Math.PI) * 3.5;
    const wall = 2.5;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 3 && Math.abs(dx) < 6.5) continue;
        if (y > 54 && dz > -1) continue;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        const isRim = y === 62 || Math.abs(dz - 3) <= 1.2;
        vg.set(x, y, z, isRim ? cDusk(x, y, z) : cShad(x, y, z), 1);
      }
    }
  }

  // Diagonal blackened-steel & leather stealth strap crossing front chest with twin buckle clasps
  for (let dx = -12; dx <= 12; dx += 1) {
    const sy = Math.round(45 - dx * 0.35);
    const sz = cz + 12;
    for (let dy = -1; dy <= 1; dy += 1) {
      const isBuckle = Math.abs(dx + 4) <= 1 || Math.abs(dx - 5) <= 1;
      vg.set(cx + dx, sy + dy, sz, isBuckle ? cSteel(cx + dx, sy + dy, sz) : cHide(cx + dx, sy + dy, sz), isBuckle ? 3 : 2);
      vg.set(cx + dx, sy + dy, sz - 1, cHide(cx + dx, sy + dy, sz - 1), 2);
    }
  }

  const handle = buildCraftAssetHandle(SHADOW_ID, vg, {
    lodLevel: lod,
    id: SHADOW_ID,
    entryId: SHADOW_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SHADOW_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: SHADOW_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
