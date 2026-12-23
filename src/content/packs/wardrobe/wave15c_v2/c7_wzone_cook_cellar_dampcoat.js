/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_wzone_cook_cellar_dampcoat.js
 * Wave-27D Hero Wearable v3 Cape (G-OPT13, L4): Cellar Cook Waxed Dampcoat.
 * Boxy oilcloth storm-poncho cape with squared double rain-baffle shoulder yoke,
 * high damp-proof collar, wooden toggle placket, and vertical rain-channel drape.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const DAMP_ID = 'c7_wzone_cook_cellar_dampcoat';
const STEP_V = 0.01;
const MATS = Object.freeze(['fabric', 'glaze', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DAMP_ID,
  entryId: DAMP_ID,
  label: 'Cellar Cook Waxed Dampcoat',
  labelZh: '酒窖防潮衣',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP_V,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  occludesBodyRegions: Object.freeze([]),
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.03 }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'timber']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dampcoatColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const waxOlive = normalizeHexNumber(s.primary, 0x4e5735);
  const slate = normalizeHexNumber(s.secondary, 0x353b2c);
  const wood = normalizeHexNumber(s.timber, 0x7a502d);
  const brass = normalizeHexNumber(s.metal, 0xc29848);
  return {
    primary: hexNumberToString(waxOlive),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    timber: hexNumberToString(wood),
    blocks: {
      oliveBase: waxOlive,
      oliveMid: 0x58623d,
      oliveDark: 0x41492c,
      oliveDeep: 0x383f25,
      glazeHi: 0x6c774a,
      glazeSoft: 0x606a41,
      slateMain: slate,
      slateDark: 0x292e22,
      slateEdge: 0x424937,
      woodMain: wood,
      woodDark: 0x5f3d21,
      brassBright: 0xd4ad5b,
      brassMain: brass,
      brassAged: 0x997634,
    },
  };
}

function buildDampcoatVoxels(pal) {
  const map = new Map();
  const c = pal.blocks;

  const put = (x, y, z, color, material, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const entry = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region };
    if (cloth) entry.cloth = true;
    map.set(`${ix},${iy},${iz}`, entry);
  };

  const blockHash = (x, y, z, size = 3) => {
    const bx = Math.floor(x / size);
    const by = Math.floor(y / size);
    const bz = Math.floor(z / size);
    return Math.abs((bx * 17 + by * 31 + bz * 13) % 4);
  };

  // 1. Rear damp-proof funnel collar rising behind neck (y=147..155, z=-14..-16)
  for (let y = 147; y <= 155; y += 1) {
    const span = y >= 153 ? 11 : 13;
    const zBack = y >= 152 ? -15 : -14;
    for (let x = -span; x <= span; x += 1) {
      const topRim = y === 155;
      const edgeTrim = Math.abs(x) >= span - 1;
      const col = topRim ? c.brassAged : (edgeTrim ? c.slateDark : c.slateMain);
      const mat = topRim ? 'brass' : 'fabric';
      put(x, y, zBack, col, mat, 'BACK', false);
      if (y <= 153) put(x, y, zBack - 1, edgeTrim ? c.slateEdge : c.oliveDark, 'fabric', 'BACK', false);
    }
  }

  // 2. Shoulder yoke arches connecting rear collar/drape cleanly over shoulders (y=150..151)
  for (let side of [-1, 1]) {
    for (let z = -15; z <= 11; z += 1) {
      const zFrac = (z + 15) / 26;
      const maxAx = Math.round(16 - zFrac * 4.5);
      for (let ax = 7; ax <= maxAx; ax += 1) {
        const x = side * ax;
        const outer = ax === maxAx;
        const seam = ax === 11 || ax === 12;
        const hIdx = blockHash(x, 150, z, 3);
        const col = outer
          ? c.slateDark
          : seam
            ? (hIdx % 2 === 0 ? c.glazeHi : c.glazeSoft)
            : (hIdx === 0 ? c.oliveMid : hIdx === 1 ? c.oliveBase : c.oliveDark);
        const mat = seam ? 'glaze' : 'fabric';
        put(x, 150, z, col, mat, 'CHEST', false);
        if (!outer && z <= 9) {
          put(x, 151, z, seam ? c.glazeHi : c.oliveBase, mat, 'CHEST', false);
        }
      }
    }
  }

  // 3. Front cellar chest bib & wooden toggle placket (y=133..150, z=11..12)
  for (let y = 134; y <= 150; y += 1) {
    const halfW = y >= 145 ? 12 : (y >= 140 ? 11 : 9);
    for (let x = -halfW; x <= halfW; x += 1) {
      // Neck opening at upper center
      if (y >= 147 && Math.abs(x) <= 5) continue;
      // Front open slit notch at bottom
      if (y <= 135 && Math.abs(x) <= 1) continue;
      const isPlacket = Math.abs(x) <= 3 && y <= 146 && y >= 136;
      const isHem = y === 134 || Math.abs(x) >= halfW - 1;
      const h = blockHash(x, y, 11, 2);
      const col = isHem
        ? c.slateDark
        : isPlacket
          ? c.slateMain
          : (h === 0 ? c.oliveMid : h === 1 ? c.oliveBase : c.oliveDark);
      put(x, y, 11, col, 'fabric', 'CHEST', false);
      if (y >= 144 && Math.abs(x) >= 6 && Math.abs(x) <= 11) {
        put(x, y, 12, c.oliveMid, 'fabric', 'CHEST', false);
      }
    }
  }

  // Raised wooden toggles with brass eyelets across placket
  for (const ty of [138, 143]) {
    for (let x = -4; x <= 4; x += 1) {
      const isRing = Math.abs(x) === 4 || Math.abs(x) === 3;
      const col = isRing ? (x > 0 ? c.brassBright : c.brassMain) : (x % 2 === 0 ? c.woodMain : c.woodDark);
      const mat = isRing ? 'brass' : 'timber';
      put(x, ty, 12, col, mat, 'CHEST', false);
      if (Math.abs(x) <= 2) put(x, ty, 13, c.woodMain, 'timber', 'CHEST', false);
    }
  }

  // 4. Squared double rain-baffle upper rear yoke (y=133..150, z=-14..-18)
  for (let y = 133; y <= 150; y += 1) {
    const drop = (150 - y) / 17;
    const halfW = Math.round(17 + drop * 4.5);
    const zOuter = y >= 146 ? -15 : (y >= 140 ? -16 : -17);
    for (let x = -halfW; x <= halfW; x += 1) {
      const isRim = y === 133 || y === 134 || Math.abs(x) >= halfW - 1;
      const isRainChannel = Math.abs(x) % 5 === 0 && !isRim;
      const h = blockHash(x, y, zOuter, 3);
      for (let z = -14; z >= zOuter; z -= 1) {
        const outerFace = z === zOuter;
        let col = c.oliveDark;
        let mat = 'fabric';
        if (isRim && outerFace) {
          col = y === 133 ? c.slateDark : c.slateMain;
        } else if (isRainChannel && outerFace) {
          col = h % 2 === 0 ? c.glazeHi : c.glazeSoft;
          mat = 'glaze';
        } else if (outerFace) {
          col = h === 0 ? c.oliveMid : h === 1 ? c.oliveBase : h === 2 ? c.oliveDark : c.oliveDeep;
        } else {
          col = c.slateDark;
        }
        put(x, y, z, col, mat, 'BACK', y <= 144);
      }
    }
  }

  // 5. Lower heavy oilcloth poncho drape (y=68..132, strictly cloth:true, z <= -14)
  for (let y = 68; y <= 132; y += 1) {
    const t = (132 - y) / 64;
    const halfW = Math.round(20 + t * 5.0);
    const stepFlare = y < 94 ? Math.round((94 - y) * 0.18) : 0;
    const zBase = -14 - Math.round(t * 2.5) - stepFlare;
    for (let x = -halfW; x <= halfW; x += 1) {
      const rib = Math.round(Math.sin((x / 5.2)) * 0.8);
      const zOut = zBase - 1 - (rib > 0 ? 1 : 0);
      const zIn = -14 - Math.round(t * 1.4) - stepFlare;
      const isHem = y <= 73;
      const isSideTrim = Math.abs(x) >= halfW - 1;
      const isChannel = (Math.abs(x) === 5 || Math.abs(x) === 11 || Math.abs(x) === 17) && !isHem;
      const isEyelet = y === 71 && (Math.abs(x) === halfW - 3 || Math.abs(x) === 0);
      const h = blockHash(x, y, zOut, 4);

      for (let z = zIn; z >= zOut; z -= 1) {
        let col;
        let mat = 'fabric';
        if (isEyelet && z === zOut) {
          col = c.brassBright;
          mat = 'brass';
        } else if (isHem) {
          col = y <= 69 ? c.slateDark : (h % 2 === 0 ? c.slateMain : c.slateEdge);
        } else if (isSideTrim) {
          col = c.slateDark;
        } else if (isChannel && z === zOut) {
          col = h % 2 === 0 ? c.glazeHi : c.glazeSoft;
          mat = 'glaze';
        } else if (z === zOut) {
          col = h === 0 ? c.oliveMid : h === 1 ? c.oliveBase : h === 2 ? c.oliveDark : c.oliveDeep;
        } else {
          col = h % 2 === 0 ? c.slateDark : c.oliveDeep;
        }
        put(x, y, z, col, mat, 'BACK', true);
      }
    }
  }

  return [...map.values()];
}

function buildGridFromVoxels(voxels) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const sx = Math.max(4, maxX - minX + 3);
  const sy = Math.max(4, maxY - minY + 3);
  const sz = Math.max(4, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: STEP_V,
    materialKeys: MATS,
  });
  const matIdx = (m) => {
    const i = MATS.indexOf(m);
    return i >= 0 ? i + 1 : 1;
  };
  for (const v of voxels) {
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx(v.material));
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = dampcoatColors(o);
  const voxels = buildDampcoatVoxels(pal);
  const wearable = {
    id: DAMP_ID,
    name: DAMP_ID,
    voxelSizeMeters: STEP_V,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.03 },
    wearableParts: [{ bone: 'chest', voxels }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = buildGridFromVoxels(voxels);
  const handle = buildCraftAssetHandle(DAMP_ID, grid, {
    lodLevel,
    id: DAMP_ID,
    entryId: DAMP_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_V },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
