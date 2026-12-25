/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_dwf_highland_wool_cloak.js
 * Wave-27E Hero Wearable v3 Cape (G-OPT13, L4): Dwarf Highland Wool Cloak.
 * Broad heavy highland tartan wool cloak with thick rolled cream sheepskin shoulder collar,
 * ornate bronze clan brooch and front clasp chain, and fringed wool hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HWC_ID = 'c11_wda_dwf_highland_wool_cloak';
const U = 0.01;
const OFF = 0.032;
const MATS = Object.freeze(['fabric', 'fur', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH = Object.freeze([Object.freeze({
  id: 'highland_cloak_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.14]),
  widthM: 0.46,
  heightM: 0.74,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.025,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.72,
  damping: 0.24,
  windDrag: 0.35,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HWC_ID,
  entryId: HWC_ID,
  label: 'Dwarf Highland Wool Cloak',
  labelZh: '矮人高地厚呢披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function scaleColor(rgb, mul) {
  const rr = Math.max(0, Math.min(255, Math.round(((rgb >> 16) & 255) * mul)));
  const gg = Math.max(0, Math.min(255, Math.round(((rgb >> 8) & 255) * mul)));
  const bb = Math.max(0, Math.min(255, Math.round((rgb & 255) * mul)));
  return (rr << 16) | (gg << 8) | bb;
}

function buildDwarfTartanColors(src) {
  const wool = normalizeHexNumber(src.primary, 0x3f5438);
  const fur = normalizeHexNumber(src.secondary, 0xc9bca4);
  const bronze = normalizeHexNumber(src.metal ?? src.accent, 0xc49445);
  return {
    wool,
    fur,
    bronze,
    woolHi: scaleColor(wool, 1.24),
    woolMid: scaleColor(wool, 1.05),
    woolDk: scaleColor(wool, 0.72),
    heatherHi: 0x843b42,
    heatherMain: 0x6b2f35,
    heatherDark: 0x4f2126,
    furHi: scaleColor(fur, 1.09),
    furMid: fur,
    furShade: scaleColor(fur, 0.84),
    furDeep: scaleColor(fur, 0.72),
    bronzeHi: scaleColor(bronze, 1.18),
    bronzeMid: bronze,
    bronzeDk: scaleColor(bronze, 0.74),
  };
}

function assembleHighlandCloak(colors) {
  const table = new Map();
  const add = (x, y, z, color, material, region, cloth) => {
    if (y < 128 && z > -6) return;
    if (cloth && z > -14) return;
    table.set(
      `${x},${y},${z}`,
      cloth
        ? { x, y, z, color, material, bone: 'chest', region, cloth: true }
        : { x, y, z, color, material, bone: 'chest', region },
    );
  };

  // Organic rounded sheepskin shoulder collar wrapping neck & sloping over shoulders (y=147..154)
  for (let y = 147; y <= 154; y += 1) {
    const tY = (y - 147) / 7;
    const outerRx = 18.2 - Math.pow(Math.max(0, tY - 0.35) / 0.65, 1.8) * 4.4;
    const outerRzF = 6.2 - Math.max(0, tY - 0.4) * 3.0;
    const outerRzB = 14.0 - Math.pow(Math.max(0, tY - 0.4) / 0.6, 1.7) * 3.6;
    const innerRx = 6.8 + (y >= 153 ? 0.6 : 0);
    const innerRzF = 5.4;
    const innerRzB = 6.2;
    const cz = -4.2;

    for (let x = -19; x <= 18; x += 1) {
      const dx = x + 0.5;
      const adx = Math.abs(dx);
      for (let z = -19; z <= 6; z += 1) {
        const dz = z - cz;
        const outerRz = dz >= 0 ? outerRzF : outerRzB;
        const innerRz = dz >= 0 ? innerRzF : innerRzB;
        const outerD = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        if (outerD > 1.0) continue;
        const innerD = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (innerD < 1.0) continue;
        // Soft natural shoulder droop: outer edges drop slightly lower than the neck roll
        if (adx > 13.5 && y >= 152) continue;
        if (adx > 15.8 && y >= 151) continue;
        // Keep front chest opening clear below y=150
        if (y <= 149 && dz > 1.5 && adx < 7.2) continue;
        // Soft wool tuft variation (low-contrast organic texture)
        const tuft = ((x * 5 + y * 3 + z * 7) & 3);
        const isRim = outerD > 0.78 || innerD < 1.32 || y === 154;
        const col = isRim
          ? (tuft === 0 ? colors.furShade : colors.furHi)
          : (tuft === 0 ? colors.furShade : colors.furMid);
        add(x, y, z, col, 'fur', z >= 0 ? 'CHEST' : 'BACK', false);
      }
    }
  }

  // Rear heavy rolled fur bolster bridging collar smoothly into tartan cape (y=141..149, z=-14..-19)
  for (let y = 141; y <= 149; y += 1) {
    const fY = (y - 141) / 8;
    const halfW = 17.8 - Math.pow(fY, 2.2) * 1.4;
    const zMin = (y >= 143 && y <= 147) ? -19 : -18;
    for (let x = -18; x <= 17; x += 1) {
      const adx = Math.abs(x + 0.5);
      if (adx > halfW) continue;
      const cornerDrop = adx > 14.5 && y <= 142;
      if (cornerDrop) continue;
      for (let z = zMin; z <= -14; z += 1) {
        const ridge = ((x + y) & 1) === 0;
        const col = y <= 142 ? colors.furShade : (ridge ? colors.furHi : colors.furMid);
        add(x, y, z, col, 'fur', 'BACK', false);
      }
    }
  }

  // Draped curved fur front lapels sweeping smoothly down from collar over shoulders (no 90-deg cantilever)
  for (const side of [-1, 1]) {
    for (let y = 138; y <= 151; y += 1) {
      const t = (151 - y) / 13; // 0 at top collar, 1 at bottom tip
      const zFront = Math.round(4.5 + Math.pow(t, 0.55) * 7.5);
      const zBack = y >= 147 ? 1 : (y >= 144 ? zFront - 4 : zFront - 2);
      const xIn = 6.2 + (1 - t) * 0.4;
      const xOut = 12.2 - t * 1.4;
      for (let x = -13; x <= 12; x += 1) {
        const fx = x + 0.5;
        if (side * fx < xIn || side * fx > xOut) continue;
        for (let z = zBack; z <= zFront; z += 1) {
          if (z > 12) continue;
          const isEdge = z === zFront || Math.abs(fx) >= xOut - 1.0 || y === 138;
          const col = isEdge ? colors.furHi : (((x + y + z) & 1) === 0 ? colors.furMid : colors.furShade);
          add(x, y, z, col, 'fur', 'CHEST', false);
        }
      }
    }
  }

  // Continuous 6-connected bronze clan front chain spanning left lapel to right lapel (with vertical risers!)
  const chainPath = [];
  for (let x = -7; x <= 6; x += 1) {
    const ax = Math.abs(x + 0.5);
    const sagY = Math.round(142.8 - (1 - Math.min(1, ax / 6.5) ** 2) * 3.0);
    chainPath.push({ x, sagY });
  }
  for (let i = 0; i < chainPath.length; i += 1) {
    const { x, sagY } = chainPath[i];
    let yLo = sagY;
    let yHi = sagY;
    if (i > 0) {
      yLo = Math.min(yLo, chainPath[i - 1].sagY);
      yHi = Math.max(yHi, chainPath[i - 1].sagY);
    }
    for (let y = yLo; y <= yHi; y += 1) {
      const linkHi = ((x + y) & 1) === 0;
      add(x, y, 11, colors.bronzeMid, 'brass', 'CHEST', false);
      add(x, y, 12, linkHi ? colors.bronzeHi : colors.bronzeDk, 'brass', 'CHEST', false);
    }
  }
  // Anchor chain ends solidly into both lapels (z=10..12 at x=-7 and x=6)
  for (const ax of [-7, 6]) {
    const anchorY = ax < 0 ? chainPath[0].sagY : chainPath[chainPath.length - 1].sagY;
    add(ax, anchorY, 10, colors.bronzeDk, 'brass', 'CHEST', false);
    add(ax, anchorY, 11, colors.bronzeMid, 'brass', 'CHEST', false);
    add(ax, anchorY, 12, colors.bronzeHi, 'brass', 'CHEST', false);
  }

  // Ornate circular bronze clan brooch on left collarbone (-9..-5, y=141..145, solidly fused to lapel)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (dx * dx + dy * dy > 5) continue;
      const isGem = dx === 0 && dy === 0;
      const col = isGem ? colors.heatherMain : ((dx + dy > 0) ? colors.bronzeHi : colors.bronzeDk);
      const mat = isGem ? 'fabric' : 'brass';
      add(-7 + dx, 143 + dy, 12, col, mat, 'CHEST', false);
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
        add(-7 + dx, 143 + dy, 11, colors.bronzeDk, 'brass', 'CHEST', false);
      }
    }
  }

  // Broad heavy dwarf tartan wool drape (y=72..145, cloth: true, z <= -14)
  for (let y = 72; y <= 145; y += 1) {
    const f = (145 - y) / 73;
    const halfW = 17.5 + f * 5.0;
    const zBack = Math.min(-14, Math.round(-14.6 - f * 2.8));
    for (let x = -23; x <= 22; x += 1) {
      const fx = x + 0.5;
      if (Math.abs(fx) > halfW) continue;
      // Short sturdy fringed hem on lowest row (keep outer corners solid and 6-connected)
      if (y === 72 && Math.abs(x) % 2 === 1 && Math.abs(fx) < halfW - 1.5) continue;
      const gx = (x + 28) % 9;
      const gy = (y + 4) % 9;
      const onVertFur = gx < 2;
      const onHorizFur = gy < 2;
      const onVertHeather = gx === 4 || gx === 5;
      const onHorizHeather = gy === 4 || gy === 5;
      const isSideTrim = Math.abs(fx) >= halfW - 1.5;

      for (let d = 0; d < 2; d += 1) {
        const z = zBack - d;
        let col;
        let mat = 'fabric';
        if (y <= 74) {
          col = y === 74 ? colors.furDeep : colors.furMid;
          mat = 'fur';
        } else if (isSideTrim) {
          col = d === 1 ? colors.bronzeMid : colors.bronzeDk;
          mat = 'brass';
        } else if (onVertHeather && onHorizHeather) {
          col = d === 1 ? colors.heatherHi : colors.heatherMain;
        } else if (onVertFur && onHorizFur) {
          col = colors.furHi;
        } else if (onVertFur || onHorizFur) {
          col = d === 1 ? colors.furMid : colors.furShade;
        } else if (onVertHeather || onHorizHeather) {
          col = colors.heatherDark;
        } else {
          col = d === 1 ? ((y % 4 < 2) ? colors.woolHi : colors.woolMid) : colors.woolDk;
        }
        add(x, y, z, col, mat, 'BACK', true);
      }
    }
  }

  return Array.from(table.values());
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const src = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const colors = buildDwarfTartanColors(src);
  const voxels = assembleHighlandCloak(colors);
  const wearable = {
    id: HWC_ID,
    name: 'Dwarf Highland Wool Cloak',
    voxelSizeMeters: U,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const stride = lodLevel >= 1 ? 2 : 1;
  const matIdx = { fabric: 1, fur: 2, brass: 3 };
  let xMin = Infinity, yMin = Infinity, zMin = Infinity;
  let xMax = -Infinity, yMax = -Infinity, zMax = -Infinity;
  for (const v of voxels) {
    if (v.x < xMin) xMin = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.x > xMax) xMax = v.x;
    if (v.y > yMax) yMax = v.y;
    if (v.z > zMax) zMax = v.z;
  }

  const g = new VoxelCraftGrid(
    Math.floor((xMax - xMin) / stride) + 3,
    Math.floor((yMax - yMin) / stride) + 3,
    Math.floor((zMax - zMin) / stride) + 3,
    { voxelSizeMeters: U * stride, materialKeys: MATS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - xMin) / stride) + 1,
      Math.floor((v.y - yMin) / stride) + 1,
      Math.floor((v.z - zMin) / stride) + 1,
      v.color,
      matIdx[v.material] ?? 1,
    );
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });

  const pal = {
    primary: hexNumberToString(colors.wool),
    secondary: hexNumberToString(colors.fur),
    metal: hexNumberToString(colors.bronze),
  };

  const handle = buildCraftAssetHandle(HWC_ID, g, {
    lodLevel,
    id: HWC_ID,
    entryId: HWC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
