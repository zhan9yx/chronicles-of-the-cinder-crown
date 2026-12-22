/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_ms_garment_suncrest_chancellor_surcoat.js
 * Wave-10C V2 Handcrafted Upper Outfit Split Surcoat (G-OPT12, L3): Suncrest Chancellor Surcoat.
 * Regal crimson-and-gold sleeveless ceremonial surcoat with suncrest chest emblem and tall open lateral riding slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SCS_ID = 'c3_ms_garment_suncrest_chancellor_surcoat';
const U = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['silk', 'brass', 'fur']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SCS_ID,
  entryId: SCS_ID,
  label: 'Suncrest Chancellor Surcoat',
  labelZh: '晨阳纹章宰相开衩战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_morningstar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function suncrestPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x7d1e2a);
  const gold = normalizeHexNumber(s.metal, 0xe3b84b);
  const ermine = normalizeHexNumber(s.secondary, 0xeae4d6);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ermine),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(crimson, 0.55)),
    s: { crimson, gold, ermine },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = suncrestPalette(o);
  const g = new VoxelCraftGrid(44, 90, 38, { voxelSizeMeters: U, materialKeys: MATS });
  const cCrim = makeScaledPaint('silk', pal.s.crimson, U, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.s.gold, U, { blendBase: 0.22 });
  const cErmine = makeScaledPaint('fur', pal.s.ermine, U, { blendBase: 0.36 });

  const mx = 22;
  const mz = 19;
  for (let y = 4; y <= 86; y += 1) {
    const inSkirt = y <= 46;
    const f = inSkirt ? (46 - y) / 42 : (y - 46) / 40;
    // Tailored hourglass silhouette: flared pleated skirt -> cinched waist -> broad rounded shoulders -> tapered collar
    let rx;
    let rz;
    if (inSkirt) {
      rx = 14.9 + f * f * 4.8 + f * 0.8;
      rz = 11.4 + f * f * 3.1 + f * 0.7;
    } else if (y < 60) {
      // Gentle waist-to-ribcage swell
      const u = (y - 46) / 14;
      rx = 14.9 + Math.sin(u * Math.PI * 0.5) * 1.9;
      rz = 11.4 + Math.sin(u * Math.PI * 0.5) * 1.4;
    } else if (y < 76) {
      // Athletic chest / shoulder curve
      const u = (y - 60) / 16;
      rx = 16.8 + Math.sin(u * Math.PI) * 2.0;
      rz = 12.8 + Math.sin(u * Math.PI) * 0.8;
    } else {
      // Softly tapered neck shoulder slope
      const u = (y - 76) / 10;
      rx = 16.8 - u * 4.4;
      rz = 12.8 - u * 2.6;
    }
    const inSlit = y <= 42;
    const slitHalf = inSlit ? Math.max(2.2, 4.8 - (y / 42) * 2.4) : 0;
    for (let z = 2; z <= 36; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (outer > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Softly arched riding side slits on skirt
        if (inSlit && Math.abs(dz) <= slitHalf && Math.abs(dx) > rx - 6.6) continue;
        // Tapered ceremonial collar opening with shallow V-front neckline
        if (y >= 81 && Math.hypot(dx / 1.08, dz) < 7.6) continue;
        if (y >= 76 && dz > 4 && Math.abs(dx) < (y - 75) * 0.65) continue;
        // Rounded teardrop armhole cutouts (instead of harsh rectangular boxes)
        const armDist = ((y - 69.5) / 8.8) ** 2 + (dz / 6.8) ** 2;
        if (armDist < 1.0 && Math.abs(dx) > rx - 4.8) continue;
        const isArmPiping = armDist >= 1.0 && armDist < 1.32 && Math.abs(dx) > rx - 4.4 && y >= 59 && y <= 80;
        const isSlitTrim = inSlit && Math.abs(dz) > slitHalf && Math.abs(dz) <= slitHalf + 1.4 && Math.abs(dx) > rx - 7.0;
        const isNeckTrim = y >= 75 && y <= 81 && dz > 3 && Math.abs(dx) >= (y - 75) * 0.65 && Math.abs(dx) <= (y - 75) * 0.65 + 1.5;
        // Sunburst heraldry on front chest (+Z): central medallion + 8 alternating radiating rays
        const sdx = dx;
        const sdy = y - 65;
        const sr = Math.hypot(sdx, sdy);
        const sang = Math.atan2(sdy, sdx);
        const rayWave = Math.cos(sang * 8);
        const rayLen = 6.2 + Math.max(0, rayWave) * 3.4 + (rayWave < -0.3 ? 1.4 : 0);
        const isSunEmblem = dz > 7.5 && (
          sr <= 3.6 ||
          (sr > 3.6 && sr <= rayLen && Math.abs(rayWave) > 0.72)
        );
        const isSunBossInner = dz > 8.5 && sr >= 1.8 && sr <= 2.9;
        // Scalloped hem border & waist girdle band
        const hemWave = (Math.abs(Math.round(dx + dz)) % 4 === 0) ? 1 : 0;
        const isHemGold = y <= 7 + hemWave && y >= 6;
        const isWaistBand = y >= 45 && y <= 49;
        const isWaistBuckle = isWaistBand && dz > rz - 2.6 && Math.abs(dx) <= 2.4;
        const isErmine = y >= 82 || y <= 5;
        let col = cCrim(x, y, z);
        let mat = 1;
        if (isErmine) { col = cErmine(x, y, z); mat = 3; }
        else if (isSunBossInner) { col = cCrim(x, y, z); mat = 1; }
        else if (isSunEmblem || isHemGold || isWaistBand || isArmPiping || isSlitTrim || isNeckTrim) { col = cGold(x, y, z); mat = 2; }
        g.set(x, y, z, col, mat);
        // Sculpted +1 voxel relief on front chest sunburst & waist clasp so light catches the heraldry
        if ((isSunEmblem && sr <= 6.2 && !isSunBossInner) || isWaistBuckle) {
          if (dz > 8 && z + 1 <= 36) g.set(x, y, z + 1, cGold(x, y, z + 1), 2);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SCS_ID, g, {
    lodLevel: lod,
    id: SCS_ID,
    entryId: SCS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'spine', 'chest', 'skirt_F', 'skirt_B'],
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'spine', 'chest', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
