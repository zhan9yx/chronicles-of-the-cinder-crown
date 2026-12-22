/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_strigibear_plume_cloak.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Strigibear Plume Cloak.
 * Monster-forged owl-bear layered feather mantle with terraced tawny shoulder plumes,
 * bone-claw leather front clasp, and scalloped dark-barring feather tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PLUME_ID = 'c6_mhg_arm_strigibear_plume_cloak';
const VS = 0.01;
const OFF_M = 0.064;
const PLUME_MATS = Object.freeze(['feather', 'fur', 'leather', 'bone']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PLUME_CLOTH = Object.freeze([Object.freeze({
  id: 'strigibear_plume_tail',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, -0.02, -0.10]),
  widthM: 0.48,
  heightM: 0.54,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.018,
  minClearanceM: 0.058,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.76,
  damping: 0.28,
  windDrag: 0.34,
  materialId: 'feather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PLUME_ID,
  entryId: PLUME_ID,
  label: 'Strigibear Plume Cloak',
  labelZh: '枭熊羽氅披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_ring', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PLUME_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function owlBearColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const tawny = normalizeHexNumber(s.primary, 0x6f5138);
  const cream = normalizeHexNumber(s.secondary, 0xd4c2a3);
  const umber = normalizeHexNumber(s.leather, 0x3b281c);
  const claw = normalizeHexNumber(s.accent, 0xe4d9c0);
  return {
    primary: hexNumberToString(tawny),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(claw),
    metal: hexNumberToString(0x9a8c74),
    leather: hexNumberToString(umber),
    raw: { tawny, tawnyDk: scaleLinearHex(tawny, 0.65), cream, umber, claw },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = owlBearColors(o);
  const vg = new VoxelCraftGrid(62, 62, 46, { voxelSizeMeters: VS, materialKeys: PLUME_MATS });

  const cTawny = makeScaledPaint('feather', pal.raw.tawny, VS, { blendBase: 0.36 });
  const cTawnyDk = makeScaledPaint('feather', pal.raw.tawnyDk, VS, { blendBase: 0.40 });
  const cCream = makeScaledPaint('fur', pal.raw.cream, VS, { blendBase: 0.34 });
  const cUmber = makeScaledPaint('timber', pal.raw.umber, VS, { blendBase: 0.44 });
  const cClaw = makeScaledPaint('glaze', pal.raw.claw, VS, { blendBase: 0.28 });

  const ox = 31;
  const oz = 25;

  // Heavy terraced owl-bear feather cape body (y=6..56) with scalloped plumage tiers
  for (let y = 6; y <= 56; y += 1) {
    const tierStep = Math.floor((56 - y) / 10);
    const tierBulge = ((56 - y) % 10 < 3) ? 1.6 : 0;
    const isRuff = y >= 45;
    const rx = isRuff ? 24.5 - (y - 45) * 0.55 : 19.5 + ((56 - y) / 50) * 6.5 + tierBulge;
    const rz = isRuff ? 15.8 : 13.5 + ((56 - y) / 50) * 6.0 + tierBulge * 0.7;

    for (let z = 3; z <= 42; z += 1) {
      for (let x = 3; x <= 58; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        // Front opening below collar harness
        if (dz > 4 && y < 46) continue;
        // Scalloped feather hem notches at bottom
        const scallop = Math.abs(Math.sin(dx * 0.35)) * 4.2;
        if (y < 6 + scallop) continue;

        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qIn = (dx / (rx - 2.9)) ** 2 + (dz / (rz - 2.9)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;

        const isHarness = dz > 8 && y >= 46 && y <= 51 && Math.abs(dx) <= 9;
        const isClawPin = dz > 11 && y >= 47 && y <= 51 && (Math.abs(dx - 4) <= 1.5 || Math.abs(dx + 4) <= 1.5);
        const isBarred = !isRuff && ((y + Math.floor(Math.abs(dx) * 0.5)) % 6 === 0);

        if (isClawPin) {
          vg.set(x, y, z, cClaw(x, y, z), 4);
        } else if (isHarness) {
          vg.set(x, y, z, cUmber(x, y, z), 3);
        } else if (isRuff) {
          vg.set(x, y, z, (x + y) % 4 === 0 ? cTawny(x, y, z) : cCream(x, y, z), 2);
        } else {
          const tip = y <= 10 + scallop || (tierStep % 2 === 1 && (56 - y) % 10 < 2);
          vg.set(x, y, z, tip ? cCream(x, y, z) : (isBarred ? cTawnyDk(x, y, z) : cTawny(x, y, z)), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(PLUME_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: PLUME_ID,
    entryId: PLUME_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'feather',
    clothParts: PLUME_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: PLUME_CLOTH,
    materialKeys: PLUME_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
