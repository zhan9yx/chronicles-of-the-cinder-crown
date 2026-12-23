/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_belted_long_streamers.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3): Belted Long Streamers Sash.
 * Broad crimson ceremonial obi belt with layered silk pleats, ornate brass edging,
 * front ceremonial clasp, sculpted rear bow knot, and twin wavy gold-tipped streamers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BLS_ID = 'c7_cloth_sash_belted_long_streamers';
const U = 0.00625;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'long_streamer_pair',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0, 0.0, -0.10]),
  widthM: 0.24,
  heightM: 0.56,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 10]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  stiffness: 0.44,
  damping: 0.16,
  windDrag: 0.66,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BLS_ID,
  entryId: BLS_ID,
  label: 'Belted Long Streamers Sash',
  labelZh: '长垂绶带朱绸腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x99262c);
  const crimsonDeep = shadeHex(crimson, 0.72);
  const crimsonLight = shadeHex(crimson, 1.16);
  const gold = normalizeHexNumber(s.metal, 0xd8a842);
  const goldDark = shadeHex(gold, 0.78);
  const pal = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a241f),
  };

  // Grid dimensions at U = 0.00625m preserving original wearable waist cavity (inner 0.158m x 0.132m)
  const GX = 76; // 0.475m
  const GY = 84; // 0.525m
  const GZ = 66; // 0.4125m
  const g = new VoxelCraftGrid(GX, GY, GZ, { voxelSizeMeters: U, materialKeys: MATS });

  const cCrim = makeScaledPaint('silk', crimson, U, { blendBase: 0.36 });
  const cCrimDeep = makeScaledPaint('silk', crimsonDeep, U, { blendBase: 0.38 });
  const cCrimLight = makeScaledPaint('silk', crimsonLight, U, { blendBase: 0.34 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.22 });
  const cGoldDark = makeScaledPaint('metal', goldDark, U, { blendBase: 0.24 });

  const cx = 38;
  const cz = 35;

  // Inner waist cavity exact semi-axes (matching original 15.8 * 0.01 = 0.158m, 13.2 * 0.01 = 0.132m)
  const rxIn = 0.158 / U;  // 25.28 vox
  const rzIn = 0.132 / U;  // 21.12 vox
  // Outer base obi semi-axes (matching original 18.4 * 0.01 = 0.184m, 15.8 * 0.01 = 0.158m)
  const rxOutBase = 0.184 / U; // 29.44 vox
  const rzOutBase = 0.158 / U; // 25.28 vox

  const yBot = 60; // 0.375m
  const yTop = 79; // 0.49375m (height 0.125m)
  const yMid = (yBot + yTop) * 0.5;

  // 1. Broad layered crimson silk obi band with sculpted horizontal pleats & ornate brass edging
  for (let y = yBot; y <= yTop; y += 1) {
    const v = (y - yBot) / (yTop - yBot); // 0..1 bottom to top
    const isTrimOuter = (y === yBot || y === yBot + 1 || y === yTop || y === yTop - 1);
    const isPipingInner = (y === yBot + 2 || y === yTop - 2);
    // Layered soft horizontal cloth fold swells (3 pleats around the waist)
    const pleatWave = Math.sin(v * Math.PI * 3.0);
    const pleatSwell = 0.95 * Math.max(0, pleatWave) + 0.35 * Math.sin(v * Math.PI);
    const trimLip = isTrimOuter ? 0.55 : 0.0;

    for (let x = 2; x <= GX - 3; x += 1) {
      for (let z = 2; z <= GZ - 3; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const innerNorm = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (innerNorm < 1.0) continue;

        const theta = Math.atan2(dz, dx);
        // Subtle organic cloth tension ripples along the circumference
        const tension = 0.38 * Math.sin(theta * 6.0 + v * 2.2) + 0.22 * Math.cos(theta * 10.0 - v * 1.5);
        const swell = isTrimOuter ? trimLip : (pleatSwell + tension);
        const rxOut = rxOutBase + swell;
        const rzOut = rzOutBase + swell;
        const outerNorm = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (outerNorm > 1.0) continue;

        // Subtle repeating gold brocade diamond studs along inner trim piping
        const angleIdx = Math.round(((theta + Math.PI) / (2 * Math.PI)) * 32);
        const isGoldStitch = isPipingInner && (angleIdx % 2 === 0) && outerNorm > 0.88;

        if (isTrimOuter) {
          const col = (y === yBot || y === yTop) ? cGoldDark(x, y, z) : cGold(x, y, z);
          g.set(x, y, z, col, 2);
        } else if (isGoldStitch) {
          g.set(x, y, z, cGold(x, y, z), 2);
        } else {
          // Shade pleat valleys darker and ridges lighter for crisp cloth read
          const col = pleatWave < -0.25
            ? cCrimDeep(x, y, z)
            : (pleatWave > 0.45 ? cCrimLight(x, y, z) : cCrim(x, y, z));
          g.set(x, y, z, col, 1);
        }
      }
    }
  }

  // 2. Front ornamental brass ceremonial clasp / medallion (+Z face)
  const frontZ = Math.round(cz + rzOutBase + 0.8);
  for (let y = yBot + 4; y <= yTop - 4; y += 1) {
    for (let x = cx - 5; x <= cx + 5; x += 1) {
      const dx = x - cx;
      const dy = y - yMid;
      const m = Math.abs(dx) / 4.8 + Math.abs(dy) / 5.4;
      if (m <= 1.0) {
        const isCore = Math.hypot(dx, dy) <= 2.1;
        const isRim = m >= 0.72;
        for (let z = frontZ - 1; z <= frontZ + (isCore ? 1 : 0); z += 1) {
          const col = isCore ? cCrimLight(x, y, z) : (isRim ? cGoldDark(x, y, z) : cGold(x, y, z));
          const mat = isCore ? 1 : 2;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. Sculpted rear ceremonial knot & twin plump bow loops (-Z face)
  const backWallZ = Math.round(cz - rzOutBase);
  const knotCz = backWallZ - 2.6;
  // Tightly wrapped vertical crimson center knot body
  for (let y = yBot + 2; y <= yTop - 2; y += 1) {
    const dy = (y - yMid) / 7.5;
    for (let x = cx - 4; x <= cx + 4; x += 1) {
      const dx = (x - cx) / 4.2;
      for (let z = backWallZ - 6; z <= backWallZ + 1; z += 1) {
        const dz = (z - (knotCz - 0.3)) / 3.4;
        const d = dx * dx + dy * dy + dz * dz;
        if (d <= 1.0) {
          const isBand = Math.abs(x - cx) <= 2 && Math.abs(y - yMid) <= 2.2 && z <= backWallZ - 4;
          const isTrim = Math.abs(y - yBot - 2) <= 0.5 || Math.abs(y - yTop + 2) <= 0.5;
          if (isBand) {
            g.set(x, y, z, cGold(x, y, z), 2);
          } else if (isTrim && z <= backWallZ - 3) {
            g.set(x, y, z, cGoldDark(x, y, z), 2);
          } else {
            g.set(x, y, z, dy < -0.25 ? cCrimDeep(x, y, z) : cCrim(x, y, z), 1);
          }
        }
      }
    }
  }
  // Twin plump pinched obi bow wings radiating left & right from the knot
  for (const dir of [-1, 1]) {
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14; // 0 = center knot, 1 = outer bow loop tip
      const bx = cx + dir * (3.2 + t * 10.5);
      const by = yMid + Math.sin(t * Math.PI * 0.85) * 2.2 - t * 1.4;
      const bz = backWallZ - 2.6 + t * 1.9; // wraps gently around back curve
      const halfH = 2.6 + Math.sin(t * Math.PI) * 3.8; // pinched at knot, wide in loop, rounded tip
      const halfT = 1.6 + Math.sin(t * Math.PI) * 1.5;
      for (let y = Math.floor(by - halfH); y <= Math.ceil(by + halfH); y += 1) {
        const vy = (y - by) / halfH;
        if (Math.abs(vy) > 1.0) continue;
        // Hollow pinch crease along the middle of each bow loop
        const crease = Math.exp(-(vy * vy) / 0.16) * 0.85 * Math.sin(t * Math.PI);
        for (let z = Math.floor(bz - halfT); z <= Math.ceil(bz + halfT); z += 1) {
          const vz = (z - bz) / halfT;
          if (vy * vy + vz * vz > 1.0) continue;
          const xInt = Math.round(bx);
          const isEdgeTrim = Math.abs(vy) > 0.78 && t > 0.18;
          if (isEdgeTrim) {
            g.set(xInt, y, z, cGold(xInt, y, z), 2);
          } else {
            const col = crease > 0.45 ? cCrimDeep(xInt, y, z) : (vy > 0.3 ? cCrimLight(xInt, y, z) : cCrim(xInt, y, z));
            g.set(xInt, y, z, col, 1);
          }
        }
      }
    }
  }

  // 4. Twin gracefully tapered, wavy flowing rear streamers anchored seamlessly into the knot
  const stTop = yBot + 5; // tucks directly into the lower half of the rear bow knot
  const stBot = 3;
  for (const dir of [-1, 1]) {
    let prevX = cx + dir * 2.5;
    let prevZ = backWallZ - 3.0;
    for (let y = stBot; y <= stTop; y += 1) {
      const f = (stTop - y) / (stTop - stBot); // 0 = knot attachment, 1 = tip near floor
      // Natural outward sweep with gentle S-curve flutter in both X and Z
      const waveX = Math.sin(f * Math.PI * 1.65 + (dir === 1 ? 0.15 : 0.0)) * 2.2 * f;
      const scx = cx + dir * (2.6 + f * 9.8) + dir * waveX;
      const waveZ = Math.sin(f * Math.PI * 2.15 + (dir === 1 ? 0.55 : 0.0)) * 2.4 * f - f * 2.2;
      const scz = backWallZ - 3.0 + waveZ;

      // Graceful ribbon taper: narrow at knot, broad & flowing in mid-drop, tapered aglet tip
      let halfW;
      if (f < 0.18) {
        halfW = 2.6 + (f / 0.18) * 1.4;
      } else if (f < 0.80) {
        halfW = 4.0 + Math.sin(((f - 0.18) / 0.62) * Math.PI) * 1.3;
      } else {
        const tf = (f - 0.80) / 0.20; // 0..1 into beveled tip
        halfW = 4.0 * (1.0 - 0.58 * tf);
      }

      const isAgletCap = f >= 0.86;
      const isTipTassel = f >= 0.94;
      const xMin = Math.floor(Math.min(scx, prevX) - halfW);
      const xMax = Math.ceil(Math.max(scx, prevX) + halfW);

      for (let ix = xMin; ix <= xMax; ix += 1) {
        const rel = Math.abs(ix - scx) / Math.max(halfW, 0.5);
        if (rel > 1.02) continue;

        // Slight ribbon roll/twist across width so streamers read as supple silk cloth
        const rollZ = Math.round(scz + Math.sin(((ix - scx) / Math.max(halfW, 1)) * 1.3) * 0.65);
        const zA = Math.min(rollZ, Math.round(prevZ));
        const zB = Math.max(rollZ, Math.round(prevZ));
        const isEdge = rel >= 0.72;
        const isCenterStripe = rel <= 0.22 && f > 0.14 && !isAgletCap;

        for (let iz = zA; iz <= zB + 1; iz += 1) {
          if (isAgletCap) {
            // Beveled ornate gold aglet / tassel end cap
            if (isTipTassel && rel > 0.68) continue;
            const col = (isTipTassel || rel > 0.55) ? cGoldDark(ix, y, iz) : cGold(ix, y, iz);
            g.set(ix, y, iz, col, 2);
          } else if (isEdge || (isCenterStripe && (y % 4 === 0))) {
            g.set(ix, y, iz, cGold(ix, y, iz), 2);
          } else {
            const col = Math.sin(f * Math.PI * 2.15) > 0.25 ? cCrimLight(ix, y, iz) : (iz > rollZ ? cCrimDeep(ix, y, iz) : cCrim(ix, y, iz));
            g.set(ix, y, iz, col, 1);
          }
        }
      }
      prevX = scx;
      prevZ = scz;
    }
  }

  const handle = buildCraftAssetHandle(BLS_ID, g, {
    lodLevel: lod,
    id: BLS_ID,
    entryId: BLS_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    clothParts: CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
