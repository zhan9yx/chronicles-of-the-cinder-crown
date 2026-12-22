/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_frontier_wolfpelt_cape.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Half-Orc Frontier Wolfpelt Cape.
 * Broad rugged grey-wolf pelt cloak with high layered fur shoulders and leather cross-straps.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WPC_ID = 'c11_wda_horc_frontier_wolfpelt_cape';
const VS = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['fur', 'leather', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'wolfpelt_cloak_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.10]),
  widthM: 0.48,
  heightM: 0.72,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 11]),
  thicknessM: 0.022,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.78,
  damping: 0.28,
  windDrag: 0.32,
  materialId: 'fur',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WPC_ID,
  entryId: WPC_ID,
  label: 'Frontier Wolfpelt Cape',
  labelZh: '边荒狼皮毛领披风',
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
  voxelSizeMeters: VS,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const pelt = normalizeHexNumber(s.primary, 0x6b6762);
  const mane = normalizeHexNumber(s.secondary, 0x9c968d);
  const hide = normalizeHexNumber(s.leather, 0x3b2a1f);
  const pal = {
    primary: hexNumberToString(pelt),
    secondary: hexNumberToString(mane),
    accent: hexNumberToString(0x525761),
    metal: hexNumberToString(0x525761),
    leather: hexNumberToString(hide),
  };
  const g = new VoxelCraftGrid(78, 76, 52, { voxelSizeMeters: VS, materialKeys: MATS });
  const cPelt = makeScaledPaint('fur', pelt, VS, { blendBase: 0.40 });
  const cPeltDark = makeScaledPaint('fur', 0x45413d, VS, { blendBase: 0.36 });
  const cMane = makeScaledPaint('fur', mane, VS, { blendBase: 0.34 });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', 0x676d78, VS, { blendBase: 0.25 });
  const cx = 39;
  const cz = 27;

  for (let y = 2; y <= 73; y += 1) {
    const isUpperCollar = y >= 65;
    const isMantle = y >= 47 && y <= 66;
    const bodyT = Math.max(0, (47 - y) / 45);
    // Broad heroic shoulder mantle overhanging a full, wide, flared wolfpelt cloak
    const mantleT = Math.max(0, Math.min(1, (y - 47) / 19));
    const mantleFlareX = isMantle ? Math.sin(mantleT * Math.PI * 0.85) * 6.5 + 2.5 : 0;
    const mantleFlareZ = isMantle ? Math.sin(mantleT * Math.PI * 0.85) * 5.0 + 2.0 : 0;
    const rxInner = 18.0 + bodyT * 6.5 + (isUpperCollar ? -(y - 65) * 0.25 : 0);
    const rzInner = 12.2 + bodyT * 3.0 + (isUpperCollar ? -(y - 65) * 0.20 : 0);
    // Keep outer lower cloak flaring generously so silhouette stays unmistakably cloak-shaped
    const hemFlareX = bodyT * 4.2;
    const hemFlareZ = bodyT * 2.5;
    const rxOuter = rxInner + 3.0 + mantleFlareX + hemFlareX + (y >= 43 && y < 47 ? (y - 42) * 0.65 : 0);
    const rzOuter = rzInner + 3.0 + mantleFlareZ + hemFlareZ + (y >= 43 && y < 47 ? (y - 42) * 0.55 : 0);

    for (let x = 2; x <= 75; x += 1) {
      for (let z = 2; z <= 49; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const adx = Math.abs(dx);
        // Sweeping front opening wider toward lower hem, fastened across upper chest
        const frontOpenHW = 10.5 + bodyT * 4.0;
        if (dz > 4 && y < 60 && adx < frontOpenHW) continue;
        // High feral ruff collar dips downward toward front chest
        const topLimit = dz > 0 ? 67 - Math.round((dz / 18) * 3.5) : 73 - Math.round(adx * 0.14);
        if (y > topLimit) continue;

        // Clean dramatic notched & scalloped lower wolf-pelt hem (kept in y=2..21 so cloak body stays full!)
        const theta = Math.atan2(dx, -(dz - 2)); // 0 at back center, +/- at sides
        // Three broad pelt lobes: deep center wolf-tail lobe + two outer side lobes, separated by crisp scallops
        const scallop = Math.cos(theta * 3.0); // +1 at back & outer-sides, -1 at notches
        const furTuft = ((Math.abs(Math.round(dx * 2 + z)) % 3) * 1.0);
        const hemCut = Math.max(
          2,
          Math.round(9.5 - scallop * 6.5 + furTuft + (dz > 4 ? 3.0 : 0))
        );
        if (y < hemCut) continue;

        // Shaggy uneven mantle lower overhang fringe (y=47..52)
        const mantleEdgeWave = 47 + (Math.abs(Math.round(dx * 2 + z)) % 4);
        const inOuterEll = (dx / rxOuter) ** 2 + (dz / rzOuter) ** 2;
        const inInnerEll = (dx / rxInner) ** 2 + (dz / rzInner) ** 2;
        if (inOuterEll > 1.0 || inInnerEll < 1.0) continue;
        // Keep mantle thick and overhanging along back & shoulders, blending neatly to body
        const thick = Math.sqrt(inOuterEll) - Math.sqrt(inInnerEll);
        if (isMantle && y < mantleEdgeWave && thick > 0.18 && dz < 6) continue;

        // Subtle dark dorsal wolf-spine stripe down back center
        const isDorsalStripe = dz < -6 && adx <= 3.8 + bodyT * 1.8 && y <= 58;
        // Upper shoulder mantle layered light silver-grey mane ruff
        const isRuffFur = y >= mantleEdgeWave && y <= topLimit && (dz < 8 || adx > 13 || y >= 62);
        // Thick rugged leather chest cross-straps & iron wolf clasp
        const isStrap = dz > 5 && y >= 59 && y <= 64 && Math.abs(adx - 10) <= 10.5 &&
          (Math.abs(y - (61 + Math.round(dx * 0.10))) <= 1 || Math.abs(y - (61 - Math.round(dx * 0.10))) <= 1);
        const isClasp = dz > 11 && y >= 60 && y <= 63 && adx <= 2.5 && inOuterEll > 0.72;
        // Dark fur trim along bottom scalloped tips
        const isHemTrim = y <= hemCut + 2;

        if (isClasp) {
          g.set(x, y, z, cIron(x, y, z), 3);
        } else if (isStrap) {
          g.set(x, y, z, cHide(x, y, z), 2);
        } else if (isRuffFur) {
          g.set(x, y, z, (x + y + z) % 8 === 0 ? cPelt(x, y, z) : cMane(x, y, z), 1);
        } else if (isDorsalStripe || isHemTrim) {
          g.set(x, y, z, cPeltDark(x, y, z), 1);
        } else {
          g.set(x, y, z, cPelt(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(WPC_ID, g, {
    lodLevel: lod, id: WPC_ID, entryId: WPC_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'fur', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
