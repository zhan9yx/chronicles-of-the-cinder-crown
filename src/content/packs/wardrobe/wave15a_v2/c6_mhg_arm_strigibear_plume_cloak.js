/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_strigibear_plume_cloak.js
 * Wave-27A Hero V3 Cloak Backpiece (cape, L4): Strigibear Plume Cloak.
 * Layered owl-bear feather mantle with thick cream neck ruff yoke (y>=132),
 * carved timber and brass front clasp with twin claw-glazed toggles, and
 * terraced barred-tawny rear plumage drape (cloth: true, z <= -14).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CLOAK_ID = 'c6_mhg_arm_strigibear_plume_cloak';
const VS_M = 0.01;
const MAT_LIST = Object.freeze(['feather', 'fur', 'brass', 'fur', 'glaze']);
const CAPE_BONES = Object.freeze(['chest', 'shoulder.L', 'shoulder.R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CLOAK_ID,
  entryId: CLOAK_ID,
  label: 'Strigibear Plume Cloak',
  labelZh: '枭熊羽氅披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT13',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS_M,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: CAPE_BONES,
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_ring', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([Object.freeze({
    id: 'strigibear_plume_tail',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    pinnedEdge: 'top',
    minClearanceM: 0.025,
    materialId: 'feather',
  })]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function owlBearSwatch(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const tawny = normalizeHexNumber(dp.primary, 0x6f5138);
  const cream = normalizeHexNumber(dp.secondary, 0xd9c7a6);
  const claw = normalizeHexNumber(dp.accent, 0xe8dcc2);
  const brass = normalizeHexNumber(dp.metal, 0xb89652);
  return {
    dye: {
      primary: hexNumberToString(tawny),
      secondary: hexNumberToString(cream),
      accent: hexNumberToString(claw),
      metal: hexNumberToString(brass),
    },
    umberDeep: 0x332216,
    umberMid: 0x473020,
    tawnyDark: 0x593e29,
    tawnyMain: tawny,
    tawnyLit: 0x8a6747,
    russet: 0x9c6e44,
    creamDark: 0xbda884,
    creamMain: cream,
    creamBright: 0xefe3cb,
    timberDark: 0x4a3120,
    brassDark: 0x8c703b,
    brassMain: brass,
    clawBase: 0xcabca0,
    clawTip: claw,
  };
}

function makeMapCanvas() {
  const cells = new Map();
  return {
    set(x, y, z, color, material, bone, region, cloth = false) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const rec = { x: ix, y: iy, z: iz, color, material, bone, region };
      if (cloth) rec.cloth = true;
      cells.set(`${ix},${iy},${iz}`, rec);
    },
    dump() {
      return [...cells.values()];
    },
  };
}

function sculptOwlRuffAndClasp(canvas, sw) {
  // Plush owl-bear rear collar ruff (y=139..151, strictly behind back/neck)
  for (let y = 139; y <= 151; y += 1) {
    const t = (y - 139) / 12;
    const rx = 20.0 - t * 3.5;
    const rz = 14.2 - t * 1.8;
    const zCtr = -1.5;
    for (let deg = 190; deg <= 350; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const ca = Math.cos(rad);
      const sa = Math.sin(rad);
      const tuft = (Math.sin(deg * 0.3) > 0.25) ? 1 : 0;
      for (let w = 0; w <= 1 + tuft; w += 1) {
        const vx = Math.round(ca * (rx - w * 0.8));
        const vz = Math.round(zCtr + sa * (rz - w * 0.8));
        if (y < 145 && vz > -13) continue;
        if (y >= 145 && Math.hypot(vx / 8.5, (vz + 2.5) / 6.5) < 1.0) continue;
        const ruffCol = (y + vx) % 5 === 0 ? sw.russet : ((y % 2 === 0) ? sw.creamMain : sw.creamBright);
        canvas.set(vx, y, vz, ruffCol, 'fur', 'chest', 'BACK', false);
      }
    }
  }
  // Over-shoulder arched mantle bridges (y=147..148) connecting front clasp to rear ruff
  for (const sgn of [-1, 1]) {
    for (let z = -15; z <= 12; z += 1) {
      const bx = sgn * (z > 0 ? 11 : 12);
      const by = (z >= -8 && z <= 6) ? 147 : 144;
      canvas.set(bx, by, z, sw.creamMain, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      canvas.set(bx + sgn, by, z, sw.creamBright, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      canvas.set(bx, by + 1, z, sw.russet, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      if (z === -8 || z === 6) {
        for (let dy = 144; dy <= 147; dy += 1) {
          canvas.set(bx, dy, z + (z < 0 ? -1 : 1), sw.creamMain, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        }
      }
    }
  }
  // Front chest timber-and-brass clasp bar at z=12..13, y=139..142
  for (let x = -11; x <= 11; x += 1) {
    for (let y = 139; y <= 142; y += 1) {
      if (Math.abs(x) <= 2 && y === 140) {
        canvas.set(x, y, 13, sw.brassMain, 'brass', 'chest', 'CHEST', false);
        canvas.set(x, y, 12, sw.brassDark, 'brass', 'chest', 'CHEST', false);
      } else if ((Math.abs(x) === 4 || Math.abs(x) === 5) && y >= 139 && y <= 141) {
        canvas.set(x, y, 13, y === 141 ? sw.clawTip : sw.clawBase, 'glaze', 'chest', 'CHEST', false);
        canvas.set(x, y, 12, sw.timberDark, 'fur', 'chest', 'CHEST', false);
      } else {
        canvas.set(x, y, 12, y === 142 ? sw.creamBright : sw.timberDark, y === 142 ? 'fur' : 'fur', 'chest', 'CHEST', false);
      }
    }
  }
  // Vertical struts linking front clasp up to over-shoulder bridges
  for (const sgn of [-1, 1]) {
    for (let y = 142; y <= 146; y += 1) {
      canvas.set(sgn * 11, y, 12, sw.creamMain, 'fur', 'chest', 'CHEST', false);
      canvas.set(sgn * 12, y, 12, sw.creamBright, 'fur', 'chest', 'CHEST', false);
    }
  }
  // Anchor rear drape top edge tightly to rear ruff
  for (let x = -18; x <= 18; x += 1) {
    for (let y = 139; y <= 144; y += 1) {
      canvas.set(x, y, -14, sw.creamMain, 'fur', 'chest', 'BACK', false);
      canvas.set(x, y, -15, sw.russet, 'fur', 'chest', 'BACK', false);
    }
  }
}

function sculptPlumeTail(canvas, sw) {
  // Terraced scalloped owl-feather rear drape strictly z <= -14, cloth: true, bound to chest (BACK)
  for (let y = 78; y <= 140; y += 1) {
    const f = (140 - y) / 62;
    const halfW = 19.0 + f * 6.5;
    const tierIdx = Math.floor((140 - y) / 12);
    const tierFlare = ((140 - y) % 12 < 3) ? -1.4 : 0;
    const zBase = -14.2 - f * 4.2 + tierFlare;

    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const xn = x / Math.max(1, halfW);
      // Rounded mantle taper near bottom hem with scalloped feather notches
      const scallop = Math.abs(Math.sin(x * 0.38)) * 4.5 + (xn * xn) * 5.0;
      if (y < 78 + scallop) continue;

      const zCurve = Math.round(zBase + xn * xn * 3.8);
      for (let t = 0; t < 2; t += 1) {
        const pz = Math.min(-14, zCurve - t);
        const isHemTip = y <= 82 + scallop;
        const isTierTip = (140 - y) % 12 === 11 || (140 - y) % 12 === 0;
        const isBar = ((y + Math.floor(Math.abs(x) * 0.6)) % 5 === 0);
        const isOuterEdge = Math.abs(xn) > 0.88;

        let col = sw.tawnyMain;
        if (isHemTip || isTierTip) {
          col = (tierIdx % 2 === 0) ? sw.creamBright : sw.creamMain;
        } else if (isOuterEdge) {
          col = sw.creamDark;
        } else if (isBar) {
          col = (tierIdx % 2 === 0) ? sw.umberDeep : sw.umberMid;
        } else {
          col = (x + y) % 3 === 0 ? sw.tawnyLit : sw.tawnyDark;
        }
        canvas.set(x, y, pz, col, 'feather', 'chest', 'BACK', true);
      }
    }
  }
}

function buildWearableSpec(opts = {}) {
  const sw = owlBearSwatch(opts);
  const canvas = makeMapCanvas();
  sculptOwlRuffAndClasp(canvas, sw);
  sculptPlumeTail(canvas, sw);

  const byBone = new Map();
  for (const b of CAPE_BONES) byBone.set(b, []);
  for (const v of canvas.dump()) {
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const b of CAPE_BONES) {
    const voxels = byBone.get(b);
    if (voxels.length > 0) wearableParts.push({ bone: b, voxels });
  }

  return {
    sw,
    wearable: {
      id: CLOAK_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VS_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
      wearableParts,
    },
  };
}

function fillVoxelGrid(wearable, lodLevel) {
  let x0 = Infinity;
  let y0 = Infinity;
  let z0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let z1 = -Infinity;
  const pts = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      pts.push(v);
      if (v.x < x0) x0 = v.x;
      if (v.y < y0) y0 = v.y;
      if (v.z < z0) z0 = v.z;
      if (v.x > x1) x1 = v.x;
      if (v.y > y1) y1 = v.y;
      if (v.z > z1) z1 = v.z;
    }
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((x1 - x0 + 3) / stride)),
    Math.max(4, Math.ceil((y1 - y0 + 3) / stride)),
    Math.max(4, Math.ceil((z1 - z0 + 3) / stride)),
    { voxelSizeMeters: VS_M * stride, materialKeys: MAT_LIST }
  );
  for (const v of pts) {
    grid.set(
      Math.floor((v.x - x0 + 1) / stride),
      Math.floor((v.y - y0 + 1) / stride),
      Math.floor((v.z - z0 + 1) / stride),
      v.color,
      Math.max(1, MAT_LIST.indexOf(v.material) + 1)
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, sw } = buildWearableSpec(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = fillVoxelGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(CLOAK_ID, grid, {
    lodLevel,
    id: CLOAK_ID,
    entryId: CLOAK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT13',
    materialId: 'feather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: sw.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
