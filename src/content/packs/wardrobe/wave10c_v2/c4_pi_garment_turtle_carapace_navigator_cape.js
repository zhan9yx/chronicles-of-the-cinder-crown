/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_pi_garment_turtle_carapace_navigator_cape.js
 * Wave-10C V2 Handcrafted Cloak (G-OPT13, L4): Turtle-Carapace Navigator Cape.
 * Asymmetric pelagic sea-navigator cape topped with a curved ribbed carapace shoulder shell + XPBD ocean-weave drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TNC_ID = 'c4_pi_garment_turtle_carapace_navigator_cape';
const PX = 0.01;
const L4_GAP = 0.068;
const T_MATS = Object.freeze(['scale', 'fabric', 'bone']);
const KEEP_Z = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const NAV_PANEL = Object.freeze([
  Object.freeze({
    id: 'carapace_navigator_cape_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, 0.01, -0.17]),
    widthM: 0.48,
    heightM: 0.86,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.008,
    minClearanceM: 0.042,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.72,
    damping: 0.22,
    windDrag: 0.40,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TNC_ID,
  entryId: TNC_ID,
  label: 'Turtle-Carapace Navigator Cape',
  labelZh: '龟甲航海长披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_GAP,
  clearanceM: L4_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: PX,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_Z,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: NAV_PANEL,
  sourceRefPath: 'src/content/packs/cultures/pelagic_coral_sanctuary_regatta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pelagicPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const shell = normalizeHexNumber(s.primary, 0x2f5e52);
  const cloth = normalizeHexNumber(s.secondary, 0x1d4e6b);
  const coral = normalizeHexNumber(s.accent, 0xe8e0cb);
  return {
    primary: hexNumberToString(shell),
    secondary: hexNumberToString(cloth),
    accent: hexNumberToString(coral),
    metal: hexNumberToString(coral),
    leather: hexNumberToString(scaleLinearHex(shell, 0.55)),
    p: { shell, rib: scaleLinearHex(shell, 0.60), cloth, coral },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = pelagicPalette(o);
  const g = new VoxelCraftGrid(62, 52, 48, { voxelSizeMeters: PX, materialKeys: T_MATS });
  const cShell = makeScaledPaint('timber', pal.p.shell, PX, { blendBase: 0.38 });
  const cRib = makeScaledPaint('timber', pal.p.rib, PX, { blendBase: 0.46 });
  const cCloth = makeScaledPaint('silk', pal.p.cloth, PX, { blendBase: 0.44 });
  const cCoral = makeScaledPaint('glaze', pal.p.coral, PX, { blendBase: 0.34 });

  const mx = 31;
  const mz = 22;
  // Curved dorsal turtle carapace armor plate & flowing sea-blue navigator cape below
  for (let vy = 6; vy <= 45; vy += 1) {
    const inCarapace = vy >= 28;
    const f = inCarapace ? (vy - 28) / 17 : (28 - vy) / 22;
    const rx = inCarapace ? 17.5 - Math.pow(f, 1.5) * 5.2 : 16.8 + f * 9.8;
    const rz = inCarapace ? 13.8 - Math.pow(f, 1.4) * 2.4 : 12.6 + f * 4.4;
    for (let vz = Math.floor(mz - rz - 2); vz <= Math.ceil(mz + rz + 1); vz += 1) {
      for (let vx = Math.floor(mx - rx - 1); vx <= Math.ceil(mx + rx + 1); vx += 1) {
        const dx = vx - mx;
        const dz = vz - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.6)) ** 2 + (dz / Math.max(2, rz - 2.6)) ** 2 < 1.0) continue;
        if (dz > 3 && vy < 39 && Math.abs(dx) < 6.4) continue;

        const isScuteRib = inCarapace && dz < 0 && ((Math.abs(dx) % 6 === 0) || (vy % 6 === 0));
        const isShellEdge = inCarapace && vy === 29;
        const isBoneClasp = dz > 0 && vy >= 38 && vy <= 40 && Math.abs(dx) <= 6.2;
        let col = inCarapace ? (isScuteRib ? cRib(vx, vy, vz) : cShell(vx, vy, vz)) : cCloth(vx, vy, vz);
        let mat = inCarapace ? 1 : 2;
        if (isShellEdge || isBoneClasp) { col = cCoral(vx, vy, vz); mat = 3; }
        if (vx >= 2 && vx < 60 && vy >= 2 && vy < 50 && vz >= 2 && vz < 46) g.set(vx, vy, vz, col, mat);
      }
    }
  }

  const handle = buildCraftAssetHandle(TNC_ID, g, {
    lodLevel: lod,
    id: TNC_ID,
    entryId: TNC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_GAP,
    clearanceM: L4_GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: NAV_PANEL,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
  });
  return { ...handle, grid: g, materialKeys: T_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX }, meta: { ...ASSET_ENTRY, voxelSizeMeters: PX } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
