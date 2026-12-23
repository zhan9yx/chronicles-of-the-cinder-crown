/**
 * @file src/content/packs/wardrobe/wave15c_v2/c3_gh_garment_corsair_admiral_sea_coat.js
 * Wave-27A V3 Wearable Upper Outfit (outer_top, L3):
 * Corsair Admiral Sea Coat - Greyharbor South naval flagship longcoat.
 * Upturned storm collar with crimson silk lining, double-breasted brass
 * anchor buttons, fringed gold bullion epaulettes, baldric sash, swept
 * split coattails, and wide crimson-and-brass admiral turnback cuffs.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c3_gh_garment_corsair_admiral_sea_coat';
const CELL_M = 0.01;
const PALETTE_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const BONE_LIST = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Corsair Admiral Sea Coat',
  labelZh: '自由港海商提督金穗防浪长衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONE_LIST,
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_greyharbor_south/greyharborEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeAdmiralColors(dye) {
  const inp = dye && typeof dye === 'object' ? dye : {};
  const navy = normalizeHexNumber(inp.primary, 0x172944);
  const crimson = normalizeHexNumber(inp.secondary, 0x821e2b);
  const brass = normalizeHexNumber(inp.metal, 0xe3b549);
  const belt = normalizeHexNumber(inp.accent, 0x452d1d);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(belt),
    metal: hexNumberToString(brass),
    t: {
      navy,
      navyShade: scaleLinearHex(navy, 0.62),
      navyLight: scaleLinearHex(navy, 1.24),
      navyMid: scaleLinearHex(navy, 0.85),
      crimson,
      crimsonShade: scaleLinearHex(crimson, 0.68),
      crimsonLit: scaleLinearHex(crimson, 1.22),
      brass,
      brassBright: scaleLinearHex(brass, 1.18),
      brassAged: scaleLinearHex(brass, 0.72),
      belt,
      beltShade: scaleLinearHex(belt, 0.76),
      shirtIvory: 0xd8d3c8,
    },
  };
}

class VoxelLedger {
  constructor() {
    this.map = new Map();
  }
  place(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  }
  groupedByBone() {
    const out = [];
    for (const boneName of BONE_LIST) {
      const list = [];
      for (const v of this.map.values()) {
        if (v.bone === boneName) list.push(v);
      }
      if (list.length > 0) out.push({ bone: boneName, voxels: list });
    }
    return out;
  }
  all() {
    return [...this.map.values()];
  }
}

function buildCorsairGeometry(opts) {
  const pal = makeAdmiralColors(opts?.dyePalette);
  const t = pal.t;
  const ledger = new VoxelLedger();

  const woolTone = (x, y, z, isBack) => {
    const grain = (Math.abs(x * 7 + y * 13 + z * 5) % 5);
    if (isBack) return grain === 0 ? t.navyMid : t.navyShade;
    if (grain === 0) return t.navyLight;
    if (grain === 3) return t.navyMid;
    return t.navy;
  };

  // --- Torso shell: spine + chest + flared swept-back admiral coattails ---
  const addTorsoRing = (y, rx, rzFront, rzBack, thick, bone) => {
    const cx = -0.5;
    const cz = y >= 138 ? -1.5 : -0.8;
    const xLo = Math.floor(cx - rx - 1);
    const xHi = Math.ceil(cx + rx + 1);
    for (let z = Math.floor(cz - rzBack - 1); z <= Math.ceil(cz + rzFront + 1); z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz >= 0 ? rzFront : rzBack;
        const rOut = Math.abs(dx / rx) ** 3 + Math.abs(dz / rz) ** 3;
        const rIn = Math.abs(dx / Math.max(4, rx - thick)) ** 3 + Math.abs(dz / Math.max(4, rz - thick)) ** 3;
        if (rOut > 1.0 || rIn < 1.0) continue;

        // Open front coat-tails below belt for dynamic naval stride
        if (y < 93) {
          const splitX = 14.5 + (93 - y) * 0.65;
          if (z > -9.2 && Math.abs(dx) < splitX) continue;
          if (z > -9.4 && y < 86) continue;
        }
        // Center back riding vent in lower coattails
        if (y < 76 && z < -6 && Math.abs(dx) <= 1.1) continue;

        // Open front storm-lapel V-notch at upper chest / throat
        if (y >= 134 && dz > 3 && Math.abs(dx) < (y - 132) * 0.72) continue;
        // Open armhole cutout on flanks clearing hanging upperArm & shoulder.L/R
        if (y >= 112 && y <= 144 && Math.abs(dx) > 16.0 && z >= -9.8 && z <= 6.2) continue;
        // Neck aperture
        if (y >= 145 && Math.abs(dx) < 9.2 && z > -9.2 && z < 5.6) continue;

        const isBack = dz < -4;
        const region = bone === 'chest' ? (isBack ? 'BACK' : 'CHEST') : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');

        // Feature detection
        const isBelt = y >= 94 && y <= 98;
        const isBuckle = isBelt && dz > rzFront - 2.6 && Math.abs(dx) <= 3.0;
        const isLapel = dz > 7 && y >= 116 && y <= 144 && Math.abs(dx) >= 3.0 && Math.abs(dx) <= 9.2 && Math.abs(dx) >= (y > 132 ? (y - 132) * 0.72 : 0);
        const isLapelEdge = isLapel && (Math.abs(dx) >= 8.2 || (y > 132 && Math.abs(dx) <= (y - 132) * 0.72 + 1.2));
        const isBaldric = dz > 7 && y >= 100 && y <= 142 && Math.abs(dx - ((y - 121) * 0.52)) <= 1.7;
        const isButton = dz > 8 && (y === 106 || y === 114 || y === 122 || y === 130) && Math.abs(Math.abs(dx) - 5.0) <= 1.0;
        const isTailTrim = y <= 68 || (y < 93 && z > -10.2 && z <= -8.0 && Math.abs(dx) < 9 + (93 - y) * 0.72);
        const isBackPleat = isBack && y >= 68 && y <= 96 && (Math.abs(Math.abs(dx) - 6.0) <= 0.8);

        let col = woolTone(x, y, z, isBack);
        let mat = 'fabric';

        if (isBuckle) {
          col = (y === 96 && Math.abs(dx) <= 1.0) ? t.brassAged : t.brassBright;
          mat = 'brass';
        } else if (isBelt) {
          col = (y === 94 || y === 98) ? t.brassAged : ((x + z) % 3 === 0 ? t.beltShade : t.belt);
          mat = (y === 94 || y === 98) ? 'brass' : 'fabric';
        } else if (isButton) {
          col = t.brassBright;
          mat = 'brass';
        } else if (isBaldric) {
          col = Math.abs(dx - ((y - 121) * 0.52)) > 0.9 ? t.brass : t.belt;
          mat = Math.abs(dx - ((y - 121) * 0.52)) > 0.9 ? 'brass' : 'fabric';
        } else if (isLapelEdge || isTailTrim) {
          col = (y % 2 === 0) ? t.brass : t.brassBright;
          mat = 'brass';
        } else if (isLapel) {
          col = (y > 130) ? t.crimsonLit : t.crimson;
          mat = 'silk';
        } else if (isBackPleat) {
          col = t.brassAged;
          mat = 'brass';
        } else if (y === 99 && dz > 7 && Math.abs(dx) < 4) {
          col = t.shirtIvory;
          mat = 'silk';
        }

        ledger.place(x, y, z, col, mat, bone, region);
      }
    }
  };

  for (let y = 65; y <= 148; y += 1) {
    let bone = 'chest';
    if (y <= 98) bone = 'pelvis';
    else if (y <= 115) bone = 'spine';

    let rx = 19.8;
    let rzF = 13.0;
    let rzB = 13.6;
    let thick = 1.6;

    if (y <= 93) {
      const f = (93 - y) / 28;
      rx = 20.2 + f * 5.2;
      rzF = 12.2 + f * 1.4;
      rzB = 13.4 + f * 5.6;
    } else if (y <= 105) {
      rx = 19.2;
      rzF = 12.2;
      rzB = 12.8;
    } else if (y <= 136) {
      const f = (y - 105) / 31;
      rx = 19.6 + Math.sin(f * Math.PI * 0.85) * 1.4;
      rzF = 13.4 + Math.sin(f * Math.PI * 0.8) * 1.0;
      rzB = 13.6 + Math.sin(f * Math.PI * 0.75) * 0.8;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 20.6 - f * 1.4;
      rzF = 13.6 - f * 1.2;
      rzB = 13.6 - f * 1.0;
    } else {
      const f = (y - 143) / 5;
      rx = 19.2 - f * 6.2;
      rzF = 12.4 - f * 3.0;
      rzB = 12.6 - f * 1.8;
      thick = 1.6;
    }
    addTorsoRing(y, rx, rzF, rzB, thick, bone);
  }

  // Tall upturned naval storm collar with visible crimson velvet lining
  for (let y = 146; y <= 154; y += 1) {
    const flare = (y - 146) * 0.25;
    for (let deg = 105; deg <= 435; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const sx = Math.round(-0.5 + Math.sin(rad) * (11.4 + flare));
      const sz = Math.round(-2.6 + Math.cos(rad) * (9.0 + flare));
      if (sz > 1.8 && Math.abs(sx) < 5.6) continue;
      // Inner crimson lining
      if (y >= 147) {
        ledger.place(
          sx, y, sz,
          y === 154 ? t.brassBright : (y % 2 === 0 ? t.crimsonLit : t.crimson),
          y === 154 ? 'brass' : 'silk',
          'chest', 'CHEST'
        );
      }
      // Outer navy storm shell
      const ox = Math.round(-0.5 + Math.sin(rad) * (12.6 + flare));
      const oz = Math.round(-2.6 + Math.cos(rad) * (10.2 + flare));
      ledger.place(
        ox, y, oz,
        y === 154 ? t.brass : (y === 153 ? t.brassAged : t.navyShade),
        y >= 153 ? 'brass' : 'fabric',
        'chest', 'CHEST'
      );
    }
  }

  // --- Fringed admiral epaulettes (shoulder.L / shoulder.R) ---
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let bx = 12; bx <= 26; bx += 1) {
      const gx = side < 0 ? -bx - 1 : bx;
      for (let dz = -5; dz <= 4; dz += 1) {
        const isEdge = Math.abs(dz) >= 4 || dz === 4 || bx >= 23;
        if (bx >= 14) {
          ledger.place(gx, 145, dz - 1, isEdge ? t.brassBright : t.crimson, isEdge ? 'brass' : 'silk', bone, reg);
        }
        if (bx <= 22) {
          ledger.place(gx, 146, dz - 1, isEdge ? t.brass : t.crimsonLit, isEdge ? 'brass' : 'silk', bone, reg);
        }
        // Hanging gold bullion fringe tassels along outer shoulder rim (|x|>=29)
        if (bx === 26 && Math.abs(dz) % 2 === 0) {
          ledger.place(gx + side * 3, 144, dz - 1, t.brassBright, 'brass', bone, reg);
        }
      }
    }
    // Bridge epaulette down into sleeve head strictly outside raised arm
    for (let z = -6; z <= 3; z += 1) {
      const tx = side < 0 ? -29 : 28;
      ledger.place(tx, 144, z, t.brass, 'brass', bone, reg);
    }
    for (let bx = 26; bx <= 28; bx += 1) {
      const tx = side < 0 ? -bx - 1 : bx;
      for (let z = -5; z <= 2; z += 1) {
        ledger.place(tx, 144, z, t.brass, 'brass', bone, reg);
      }
    }
  }

  // --- Tailored naval upper sleeves (upperArm.L / upperArm.R) ---
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const reg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let z = -6; z <= 3; z += 1) {
      const tx = side < 0 ? -29 : 28;
      ledger.place(tx, 142, z, t.navy, 'fabric', bone, reg);
      ledger.place(tx, 143, z, t.brass, 'brass', bone, reg);
    }
    for (let y = 112; y <= 141; y += 1) {
      const f = (141 - y) / 29;
      const cx = (side < 0 ? -23.8 : 22.8) + side * f * 4.0;
      const cz = -1.8 - f * 0.4;
      const rx = 6.2 + f * 1.0;
      const rz = 7.4 + f * 1.0;
      for (let i = 0; i < 56; i += 1) {
        const ang = (i / 56) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const pz = Math.round(cz + Math.sin(ang) * rz);
        if (y >= 116 && y <= 141 && Math.abs(px + 0.5) < 22.5 && pz >= -10 && pz <= 6) continue;
        const isPiping = y === 140 || y === 113;
        ledger.place(
          px, y, pz,
          isPiping ? t.brass : woolTone(px, y, pz, pz < -2),
          isPiping ? 'brass' : 'fabric',
          bone, reg
        );
      }
    }
  }

  // --- Wide crimson-and-brass turned-back admiral cuffs (forearm.L / forearm.R) ---
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'forearm.L' : 'forearm.R';
    const reg = side < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 93; y <= 111; y += 1) {
      const f = (111 - y) / 18;
      const cx = (side < 0 ? -27.5 : 26.5) + side * f * 3.0;
      const cz = -2.0 + f * 5.2;
      const turnback = y <= 103;
      const rx = turnback ? 6.4 + f * 0.6 : 5.8 + f * 0.6;
      const rz = turnback ? 7.2 + f * 0.6 : 6.6 + f * 0.6;
      for (let i = 0; i < 52; i += 1) {
        const ang = (i / 52) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const pz = Math.round(cz + Math.sin(ang) * rz);
        const isRankStripe = y === 103 || y === 99 || y === 94;
        const isCuffButton = turnback && y === 96 && i % 13 === 0;
        let col = woolTone(px, y, pz, false);
        let mat = 'fabric';
        if (isRankStripe || isCuffButton) {
          col = y === 99 ? t.brassBright : t.brass;
          mat = 'brass';
        } else if (turnback) {
          col = y % 2 === 0 ? t.crimson : t.crimsonLit;
          mat = 'silk';
        }
        ledger.place(px, y, pz, col, mat, bone, reg);
      }
    }
  }

  return {
    wearable: {
      id: COAT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: ledger.groupedByBone(),
    },
    palette: pal,
    voxels: ledger.all(),
  };
}

function voxelsToGrid(list, lodLevel) {
  let x0 = 1e9, y0 = 1e9, z0 = 1e9;
  let x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (let i = 0; i < list.length; i += 1) {
    const v = list[i];
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((x1 - x0 + 3) / step)),
    Math.max(4, Math.ceil((y1 - y0 + 3) / step)),
    Math.max(4, Math.ceil((z1 - z0 + 3) / step)),
    { voxelSizeMeters: CELL_M * step, materialKeys: PALETTE_MATS }
  );
  for (let i = 0; i < list.length; i += 1) {
    const v = list[i];
    const mi = Math.max(1, PALETTE_MATS.indexOf(v.material) + 1);
    g.set(
      Math.floor((v.x - x0 + 1) / step),
      Math.floor((v.y - y0 + 1) / step),
      Math.floor((v.z - z0 + 1) / step),
      v.color,
      mi
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const built = buildCorsairGeometry(opts);
  if (opts.mode === 'wearable') {
    return built.wearable;
  }
  const lod = (opts.lodLevel >= 1 || opts.lod >= 1) ? 1 : 0;
  const grid = voxelsToGrid(built.voxels, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    wearable: built.wearable,
    grid,
    materialKeys: PALETTE_MATS,
    dyePalette: built.palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
