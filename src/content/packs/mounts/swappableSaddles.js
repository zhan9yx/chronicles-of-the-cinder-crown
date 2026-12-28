/**
 * @file src/content/packs/mounts/swappableSaddles.js
 * 8 Standalone Parametric 3D Micro-Voxel Swappable Saddles (`vs = 0.025m`).
 *
 * Pure zero-Three.js modular saddle factory adhering to
 * `specs/assets/MOUNT_SADDLE_DECOUPLING_SPEC.md`:
 * - Zero `three` imports; zero eager top-level `build()` calls.
 * - Zero `matte_voxel` fallback — strictly canonical semantic materials:
 *   `leather_worn`, `fabric_velvet`, `brass_polished`, `forged_metal`,
 *   `wood_oak`, `fur`.
 * - Exact dorsal-contact rebasing so saddle local `(0, 0, 0)` maps to the
 *   underside center of the saddle pad resting flush on `mountSaddleSocket.anchorLocal`.
 * - Parametrically conforms to ANY rideable mount's `torsoWidthM`,
 *   `girthHeightM`, `backLengthM`, `torsoBackY`, `humpType` (`none|single|double`),
 *   and `humpClearance`.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const SADDLE_VOXEL_SIZE_METERS = 0.025;

export const SADDLE_MATERIAL_KEYS = Object.freeze([
  'leather_worn',
  'fabric_velvet',
  'brass_polished',
  'forged_metal',
  'wood_oak',
  'fur',
]);

export const SWAPPABLE_SADDLE_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: 'saddle_leather_scout',
    displayNameZh: '轻骑游侠皮鞍',
    displayNameEn: 'Scout Leather Riding Saddle',
    polityId: 'kingdom_morningstar',
    styleTag: 'scout_light',
    materials: Object.freeze(['leather_worn', 'fabric_velvet', 'brass_polished', 'wood_oak']),
    seatLiftM: 0.075,
  }),
  Object.freeze({
    id: 'saddle_morningstar_knight',
    displayNameZh: '晨星骑士纹章战鞍',
    displayNameEn: 'Morningstar Heraldic War Saddle',
    polityId: 'kingdom_morningstar',
    styleTag: 'knight_war',
    materials: Object.freeze(['leather_worn', 'fabric_velvet', 'brass_polished', 'forged_metal']),
    seatLiftM: 0.09,
  }),
  Object.freeze({
    id: 'saddle_caravan_pack',
    displayNameZh: '商队驼囊旅鞍',
    displayNameEn: 'Caravan Pack & Hump Frame Saddle',
    polityId: 'neutral_steppe_nomad_khanate',
    styleTag: 'caravan_pack',
    materials: Object.freeze(['wood_oak', 'fabric_velvet', 'leather_worn', 'brass_polished']),
    seatLiftM: 0.1,
  }),
  Object.freeze({
    id: 'saddle_silverwoods_elven',
    displayNameZh: '银林精灵木雕鞍',
    displayNameEn: 'Silverwoods Elven Carved Saddle',
    polityId: 'concord_emerald_bough',
    styleTag: 'elven_grace',
    materials: Object.freeze(['wood_oak', 'fabric_velvet', 'forged_metal', 'leather_worn']),
    seatLiftM: 0.08,
  }),
  Object.freeze({
    id: 'saddle_copperanvil_iron',
    displayNameZh: '铜砧铆铁重战鞍',
    displayNameEn: 'Copperanvil Riveted Iron War Saddle',
    polityId: 'commonwealth_copperanvil',
    styleTag: 'dwarven_heavy',
    materials: Object.freeze(['forged_metal', 'leather_worn', 'fabric_velvet', 'brass_polished']),
    seatLiftM: 0.09,
  }),
  Object.freeze({
    id: 'saddle_frostgate_fur',
    displayNameZh: '霜门狼毛寒境鞍',
    displayNameEn: 'Frostgate Wolf-Fur Tundra Saddle',
    polityId: 'marches_ironthorn',
    styleTag: 'frost_tundra',
    materials: Object.freeze(['fur', 'leather_worn', 'wood_oak', 'brass_polished']),
    seatLiftM: 0.085,
  }),
  Object.freeze({
    id: 'saddle_steppe_nomad',
    displayNameZh: '草原彩毯游牧鞍',
    displayNameEn: 'Steppe Nomad Patterned Saddle',
    polityId: 'neutral_steppe_nomad_khanate',
    styleTag: 'nomad_steppe',
    materials: Object.freeze(['fabric_velvet', 'leather_worn', 'wood_oak', 'brass_polished']),
    seatLiftM: 0.08,
  }),
  Object.freeze({
    id: 'saddle_noble_ceremonial',
    displayNameZh: '贵族鎏金礼仪鞍',
    displayNameEn: 'Noble Gilded Ceremonial Saddle',
    polityId: 'kingdom_morningstar',
    styleTag: 'noble_gilded',
    materials: Object.freeze(['fabric_velvet', 'brass_polished', 'leather_worn']),
    seatLiftM: 0.09,
  }),
]);

export const SWAPPABLE_SADDLE_IDS = Object.freeze(
  SWAPPABLE_SADDLE_DEFINITIONS.map((d) => d.id)
);

const DEF_BY_ID = new Map(SWAPPABLE_SADDLE_DEFINITIONS.map((d) => [d.id, d]));

export function getSwappableSaddleDefinition(saddleId) {
  return DEF_BY_ID.get(String(saddleId || '')) || null;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 17) {
  let h = (
    Math.imul(x | 0, 374761393)
    + Math.imul(y | 0, 668265263)
    + Math.imul(z | 0, 2147483647)
    + Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function varyHex(baseHex, x, y, z, amp = 0.06, seed = 19) {
  const h = (hash3(x, y, z, seed) - 0.5) * 2 * amp;
  return shadeColorHex(baseHex, 1 + h, h * 0.4);
}

/**
 * Normalize any incoming mountSaddleSocket metadata into safe parametric bounds.
 */
export function normalizeSaddleSocket(socketMeta = {}) {
  const torsoWidthM = clamp(Number(socketMeta.torsoWidthM) || 0.52, 0.24, 1.85);
  const girthHeightM = clamp(Number(socketMeta.girthHeightM) || 0.54, 0.24, 1.85);
  const backLengthM = clamp(Number(socketMeta.backLengthM) || 0.72, 0.34, 1.85);
  const torsoBackY = clamp(Number(socketMeta.torsoBackY) || 1.2, 0.48, 3.2);
  const humpType = socketMeta.humpType === 'single' || socketMeta.humpType === 'double'
    ? socketMeta.humpType
    : 'none';
  const humpClearance = humpType === 'none'
    ? 0
    : clamp(Number(socketMeta.humpClearance) || (humpType === 'single' ? 0.16 : 0.12), 0.06, 0.45);
  return {
    torsoWidthM,
    girthHeightM,
    backLengthM,
    torsoBackY,
    humpType,
    humpClearance,
    mountClass: String(socketMeta.mountClass || 'equine'),
  };
}

/**
 * Compute integer voxel dimensions & anchor indices for parametric sculpting.
 */
function computeParametricLayout(socket, vs) {
  // Half-width of the mount's barrel in voxels (inner face hugs barrel snugly!)
  const barrelHalfV = clamp(Math.round((socket.torsoWidthM * 0.5) / vs), 5, 36);
  // Usable half-length along Z (compact for twin-hump valley; generous on horses/yaks)
  const effectiveLenM = socket.humpType === 'double'
    ? Math.min(socket.backLengthM * 0.76, 0.54)
    : clamp(socket.backLengthM * 0.78, 0.38, 0.84);
  const seatHalfZV = clamp(Math.round((effectiveLenM * 0.5) / vs), 6, 17);
  const blanketHalfZV = clamp(seatHalfZV + 3, 9, 22);

  // Vertical skirt & girth drop relative to backContactY
  const maxSafeDropM = Math.max(0.18, socket.torsoBackY - 0.18);
  const girthDropM = clamp(socket.girthHeightM * 0.90, 0.22, maxSafeDropM);
  const girthDropV = clamp(Math.round(girthDropM / vs), 8, 52);
  const skirtDropV = clamp(Math.round(Math.min(girthDropM * 0.62, 0.46) / vs), 5, 22);
  const stirrupDropV = clamp(Math.round(Math.min(girthDropM * 0.78, socket.torsoBackY * 0.54, 0.58) / vs), 7, 26);

  // Single-hump camel lift bridges over hump crest; double-hump sits snugly in valley
  const humpRiseV = socket.humpType === 'single'
    ? clamp(Math.round(socket.humpClearance * 0.32 / vs), 2, 6)
    : 0;

  const padX = 12;
  const padZ = 14;
  const topHeadroomV = 18 + humpRiseV;
  const botHeadroomV = Math.max(girthDropV, stirrupDropV) + 5;

  const dimX = clamp((barrelHalfV + padX) * 2 + 1, 28, 120);
  const dimY = clamp(botHeadroomV + topHeadroomV + 4, 28, 112);
  const dimZ = clamp((blanketHalfZV + padZ) * 2 + 1, 32, 96);

  const cx = Math.floor(dimX / 2);
  const backContactY = botHeadroomV; // Voxel row resting flush on mount dorsal spine (y = 0m!)
  const cz = Math.floor(dimZ / 2);

  return {
    vs,
    dimX,
    dimY,
    dimZ,
    cx,
    backContactY,
    cz,
    barrelHalfV,
    seatHalfZV,
    blanketHalfZV,
    girthDropV,
    skirtDropV,
    stirrupDropV,
    humpRiseV,
    humpType: socket.humpType,
  };
}

/**
 * Helper: contour surface height along the barrel cross-section for a given |dx|.
 * Models the rounded dorsal ribcage arch of quadrupeds so saddle pads & skirts
 * curve snugly around the mount's back without floating out at the corners!
 */
function barrelArchDrop(absDx, barrelHalfV) {
  const u = clamp(absDx / Math.max(1, barrelHalfV), 0, 1.35);
  if (u <= 0.45) return 0;
  if (u <= 1.0) {
    const t = (u - 0.45) / 0.55;
    return Math.round(t * t * Math.max(2, Math.round(barrelHalfV * 0.36)));
  }
  return Math.round(Math.max(2, Math.round(barrelHalfV * 0.36)) + (u - 1.0) * 3.5);
}

/**
 * Sculpt the universal anatomical foundation shared by all 8 saddles:
 *  - Curved conforming saddle blanket / caparison draping over the barrel
 *  - Belly girth cinch strap wrapping down both flanks & under the chest/belly
 *  - Carved seat pocket resting flush on `backContactY`
 *  - Left/right stirrup leathers + stirrup irons hanging clear of flanks
 */
function sculptBaseHarness(grid, L, theme) {
  const {
    cx, backContactY, cz,
    barrelHalfV, seatHalfZV, blanketHalfZV,
    girthDropV, skirtDropV, stirrupDropV, humpRiseV,
  } = L;

  const blanketOuterX = barrelHalfV + 1;
  const skirtX = barrelHalfV + 1;
  const seatTopY = backContactY + humpRiseV;

  // 1. Curved conforming saddle blanket / pelt / woven rug across the dorsal ridge & flanks
  const blanketLenZ = Math.round(blanketHalfZV * (theme.blanketLenScale ?? 1.0));
  const dropV = clamp(Math.round(skirtDropV * (theme.skirtDropScale ?? 1.0)), 4, Math.max(5, girthDropV - 2));

  for (let dz = -blanketLenZ; dz <= blanketLenZ; dz += 1) {
    const z = cz + dz;
    const zRatio = Math.abs(dz) / Math.max(1, blanketLenZ);
    // Optional pointed / scalloped rear hem for heraldic caparisons or elven cloths
    const hemMod = theme.scallopedHem
      ? Math.round(Math.sin((dz + blanketLenZ) * 0.85) * 1.1)
      : (theme.pointedSkirt && dz < 0 ? Math.round((1 - zRatio) * 2) : 0);

    // Dorsal pad over the spine
    for (let dx = -blanketOuterX; dx <= blanketOuterX; dx += 1) {
      const absDx = Math.abs(dx);
      const arch = barrelArchDrop(absDx, barrelHalfV);
      const yTop = seatTopY + (theme.thickBlanket ? 1 : 0) - arch;
      const col = theme.blanketColor(dx, 0, dz, zRatio, absDx / Math.max(1, blanketOuterX));
      const mat = theme.blanketMatAt ? theme.blanketMatAt(dx, 0, dz, zRatio, absDx) : theme.blanketMat;
      grid.set(cx + dx, yTop, z, col, mat);
      if (absDx <= barrelHalfV - 1) {
        // Fill cushion layer cleanly so saddle tree sits flush with zero air gap
        grid.set(cx + dx, yTop - 1, z, shadeColorHex(col, 0.86), mat);
      }
    }

    // Side skirts draping down both flanks
    const localDrop = Math.max(3, dropV + hemMod - (zRatio > 0.85 ? 1 : 0));
    const archEdge = barrelArchDrop(blanketOuterX, barrelHalfV);
    const skirtStartY = seatTopY - archEdge;
    for (let dy = 0; dy <= localDrop; dy += 1) {
      const y = skirtStartY - dy;
      const vRatio = dy / Math.max(1, localDrop);
      const isBottomBorder = dy >= localDrop - 1;
      const isEdgeBorder = Math.abs(dz) >= blanketLenZ - 1;
      for (const side of [-1, 1]) {
        const sx = cx + side * skirtX;
        const col = theme.skirtColor(side, dy, dz, vRatio, isBottomBorder, isEdgeBorder);
        const mat = (isBottomBorder || isEdgeBorder) && theme.trimMat
          ? theme.trimMat
          : theme.blanketMat;
        grid.set(sx, y, z, col, mat);
        // Optional plush outer fur/velvet thickness on thick pelts or heavy war caparisons
        if (theme.plushSkirt && dy < localDrop - 1) {
          grid.set(sx + side, y, z, shadeColorHex(col, 1.04), mat);
        }
      }
    }
  }

  // 2. Belly girth cinch strap wrapping tightly around the barrel at forward-mid Z
  // Offset 1 voxel outside the draped skirt so strap reads cleanly over caparison cloth
  const girthZ = cz + Math.max(1, Math.round(seatHalfZV * 0.28));
  const girthOuterX = barrelHalfV + (theme.plushSkirt ? 3 : 2);
  const girthTopY = seatTopY - barrelArchDrop(barrelHalfV + 1, barrelHalfV);
  const bellyY = backContactY - girthDropV;

  for (let y = bellyY + 1; y <= girthTopY; y += 1) {
    for (const side of [-1, 1]) {
      for (let gz = -1; gz <= 0; gz += 1) {
        const isBuckle = Math.abs(y - (bellyY + Math.round(girthDropV * 0.35))) <= 1;
        const col = isBuckle ? theme.buckleColor : varyHex(theme.strapColor, side, y, gz, 0.05, 31);
        const mat = isBuckle ? theme.metalMat : theme.strapMat;
        grid.set(cx + side * girthOuterX, y, girthZ + gz, col, mat);
      }
    }
  }
  // Underside belly cinch bridge (connecting left & right straps smoothly under sternum)
  for (let dx = -girthOuterX + 1; dx <= girthOuterX - 1; dx += 1) {
    for (let gz = -1; gz <= 0; gz += 1) {
      const col = Math.abs(dx) <= 1 ? theme.buckleColor : varyHex(theme.strapColor, dx, bellyY, gz, 0.05, 37);
      const mat = Math.abs(dx) <= 1 ? theme.metalMat : theme.strapMat;
      grid.set(cx + dx, bellyY, girthZ + gz, col, mat);
    }
  }

  // 3. Sculpted Saddle Seat Tree (dorsal cushion + curved waist + side flaps)
  const treeHalfX = Math.max(4, Math.min(barrelHalfV, Math.round(barrelHalfV * 0.78)));
  for (let dz = -seatHalfZV; dz <= seatHalfZV; dz += 1) {
    const zRatio = dz / Math.max(1, seatHalfZV); // -1 rear (cantle) .. +1 front (pommel)
    // Concave rider seat dish: lowest in center, rising gracefully toward front pommel & rear cantle
    const dishRise = Math.round(zRatio * zRatio * 2.2);
    const localHalfX = Math.max(3, Math.round(treeHalfX * (1.0 - 0.14 * Math.abs(zRatio))));
    for (let dx = -localHalfX; dx <= localHalfX; dx += 1) {
      const absDx = Math.abs(dx);
      const arch = Math.min(2, barrelArchDrop(absDx, barrelHalfV));
      const baseH = seatTopY + 1 - arch;
      const topH = seatTopY + 2 + dishRise - Math.floor(arch * 0.6);
      for (let y = baseH; y <= topH; y += 1) {
        const isEdge = absDx === localHalfX || Math.abs(dz) === seatHalfZV;
        const col = isEdge
          ? shadeColorHex(theme.seatColor, 0.82)
          : varyHex(theme.seatColor, dx, y, dz, 0.05, 41);
        grid.set(cx + dx, y, cz + dz, col, theme.seatMat);
      }
    }
  }

  // 4. Sculpted Pommel (+Z front arch) & Cantle (-Z rear backrest)
  const pommelZ = cz + seatHalfZV;
  const cantleZ = cz - seatHalfZV;
  const pommelH = theme.pommelHeightV ?? 4;
  const cantleH = theme.cantleHeightV ?? 5;
  const pommelW = Math.max(3, Math.round(treeHalfX * 0.72));
  const cantleW = Math.max(4, Math.round(treeHalfX * 0.88));

  // Front Pommel arch
  for (let dx = -pommelW; dx <= pommelW; dx += 1) {
    const u = Math.abs(dx) / Math.max(1, pommelW);
    const h = Math.max(1, Math.round(pommelH * (1 - u * u * 0.65)));
    for (let dy = 1; dy <= h; dy += 1) {
      const isCrest = dy === h;
      const col = isCrest && theme.archTrimColor
        ? theme.archTrimColor
        : varyHex(theme.archColor, dx, dy, pommelZ, 0.05, 53);
      const mat = isCrest && theme.archTrimMat ? theme.archTrimMat : theme.archMat;
      grid.set(cx + dx, seatTopY + 1 + dy, pommelZ, col, mat);
      if (dy <= h - 1) {
        grid.set(cx + dx, seatTopY + 1 + dy, pommelZ - 1, shadeColorHex(col, 0.9), theme.archMat);
      }
    }
  }

  // Rear Cantle curved backrest
  for (let dx = -cantleW; dx <= cantleW; dx += 1) {
    const u = Math.abs(dx) / Math.max(1, cantleW);
    const h = Math.max(1, Math.round(cantleH * (1 - u * u * 0.55)));
    const zCurve = Math.round(u * u * 2.0); // curves forward around rider's hips!
    for (let dy = 1; dy <= h; dy += 1) {
      const isCrest = dy === h || Math.abs(dx) === cantleW;
      const col = isCrest && theme.archTrimColor
        ? theme.archTrimColor
        : varyHex(theme.archColor, dx, dy, cantleZ, 0.05, 61);
      const mat = isCrest && theme.archTrimMat ? theme.archTrimMat : theme.archMat;
      grid.set(cx + dx, seatTopY + 1 + dy, cantleZ + zCurve, col, mat);
      if (dy <= h - 1) {
        grid.set(cx + dx, seatTopY + 1 + dy, cantleZ + zCurve + 1, shadeColorHex(col, 0.88), theme.archMat);
      }
    }
  }

  // 5. Stirrup Leathers & Stirrup Irons (left & right flanks, clear of ground!)
  if (theme.hasStirrups !== false) {
    const stirrupZ = cz + Math.max(0, Math.round(seatHalfZV * 0.16));
    const stirrupX = barrelHalfV + (theme.plushSkirt ? 3 : 2);
    const topAnchorY = seatTopY - Math.max(1, barrelArchDrop(barrelHalfV, barrelHalfV) - 1);
    const stirrupBotY = backContactY - stirrupDropV;

    for (const side of [-1, 1]) {
      const x = cx + side * stirrupX;
      // Saddle skirt D-ring boss
      grid.set(x, topAnchorY, stirrupZ, theme.buckleColor, theme.metalMat);
      // Hanging leather strap
      for (let y = stirrupBotY + 3; y < topAnchorY; y += 1) {
        grid.set(x, y, stirrupZ, varyHex(theme.strapColor, side, y, stirrupZ, 0.04, 71), theme.strapMat);
      }
      // Open-arch stirrup iron (top eye, front/rear arms, flat foot tread)
      grid.set(x, stirrupBotY + 2, stirrupZ, theme.stirrupColor, theme.metalMat);
      grid.set(x, stirrupBotY + 1, stirrupZ - 1, theme.stirrupColor, theme.metalMat);
      grid.set(x, stirrupBotY + 1, stirrupZ + 1, theme.stirrupColor, theme.metalMat);
      for (let sz = -1; sz <= 1; sz += 1) {
        grid.set(x, stirrupBotY, stirrupZ + sz, shadeColorHex(theme.stirrupColor, 0.88), theme.metalMat);
      }
      if (theme.platedStirrupGuard) {
        // Knight / heavy war stirrup toe guard shield
        grid.set(x, stirrupBotY + 1, stirrupZ + 2, theme.stirrupColor, theme.metalMat);
        grid.set(x, stirrupBotY + 2, stirrupZ + 1, theme.stirrupColor, theme.metalMat);
      }
    }
  }
}

/* ============================================================================
 * 8 Distinct Swappable Saddle Builders (0 matte_voxel, rich silhouette props)
 * ========================================================================== */

function buildScoutLeather(grid, L) {
  const leatherMain = 0x7c4928;
  const leatherDark = 0x512d17;
  const blanketGreen = 0x2f5a38;
  const blanketTrim = 0xd8c79d;
  const brass = 0xd4a438;
  const canvasRoll = 0xc9bc9e;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'fabric_velvet',
    seatMat: 'leather_worn',
    archMat: 'leather_worn',
    archTrimMat: 'brass_polished',
    strapMat: 'leather_worn',
    metalMat: 'brass_polished',
    seatColor: leatherMain,
    archColor: leatherDark,
    archTrimColor: brass,
    strapColor: leatherDark,
    buckleColor: brass,
    stirrupColor: brass,
    pommelHeightV: 3,
    cantleHeightV: 4,
    blanketLenScale: 0.96,
    skirtDropScale: 0.85,
    blanketColor: (dx, dy, dz) => varyHex(blanketGreen, dx, dy, dz, 0.05, 101),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => (
      isBot || isEdge ? blanketTrim : varyHex(blanketGreen, side, dy, dz, 0.05, 103)
    ),
  });

  // Signature Scout Detail: Rolled canvas bedroll strapped cleanly behind the cantle + stitched saddlebags
  const { cx, backContactY, cz, barrelHalfV, seatHalfZV, humpRiseV } = L;
  const rollY = backContactY + humpRiseV + 3;
  const rollZ = cz - seatHalfZV - 2;
  const rollHalfW = Math.max(4, Math.min(barrelHalfV, 9));
  for (let dx = -rollHalfW; dx <= rollHalfW; dx += 1) {
    const isStrap = Math.abs(dx) === Math.max(2, Math.floor(rollHalfW * 0.55));
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) > 1) continue;
        const col = isStrap ? leatherDark : varyHex(canvasRoll, dx, dy, dz, 0.05, 107);
        const mat = isStrap ? 'leather_worn' : 'fabric_velvet';
        grid.set(cx + dx, rollY + dy, rollZ + dz, col, mat);
      }
    }
    if (isStrap) grid.set(cx + dx, rollY + 1, rollZ + 1, brass, 'brass_polished');
  }
  // Compact rear leather saddlebags on both flanks
  const bagX = barrelHalfV + 2;
  const bagZ = cz - Math.max(3, seatHalfZV - 1);
  for (const side of [-1, 1]) {
    for (let dy = -3; dy <= 0; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const isFlap = dy === 0;
        const isBuckle = dy === -1 && dz === 0;
        grid.set(
          cx + side * bagX,
          backContactY + humpRiseV + dy - 1,
          bagZ + dz,
          isBuckle ? brass : (isFlap ? leatherDark : varyHex(leatherMain, side, dy, dz, 0.05, 109)),
          isBuckle ? 'brass_polished' : 'leather_worn'
        );
      }
    }
  }
}

function buildMorningstarKnight(grid, L) {
  const royalBlue = 0x1c3f84;
  const deepBlue = 0x132b5e;
  const goldTrim = 0xe4b83f;
  const leatherWar = 0x4b2916;
  const steel = 0x8f99a8;
  const steelDark = 0x5c6573;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'brass_polished',
    seatMat: 'leather_worn',
    archMat: 'forged_metal',
    archTrimMat: 'brass_polished',
    strapMat: 'leather_worn',
    metalMat: 'forged_metal',
    seatColor: leatherWar,
    archColor: steel,
    archTrimColor: goldTrim,
    strapColor: 0x321b0f,
    buckleColor: goldTrim,
    stirrupColor: steel,
    pommelHeightV: 6,
    cantleHeightV: 7,
    blanketLenScale: 1.12,
    skirtDropScale: 1.18,
    scallopedHem: true,
    platedStirrupGuard: true,
    blanketColor: (dx, dy, dz) => varyHex(royalBlue, dx, dy, dz, 0.04, 201),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => {
      if (isBot || isEdge) return goldTrim;
      // Heraldic golden sunburst diamond emblem centered on each flank
      const sunDist = Math.abs(dz) + Math.abs(dy - 5);
      if (sunDist <= 2) return goldTrim;
      if (sunDist === 3 && ((dz + dy) & 1) === 0) return 0xf2d16b;
      return (dy & 1) === 0 ? varyHex(royalBlue, side, dy, dz, 0.04, 203) : varyHex(deepBlue, side, dy, dz, 0.04, 205);
    },
  });

  // High armored knight pommel horn crest & rear cantle steel shield wings
  const { cx, backContactY, cz, seatHalfZV, humpRiseV } = L;
  const topY = backContactY + humpRiseV;
  // Sunburst medallion on front pommel face
  for (let dx = -2; dx <= 2; dx += 1) {
    grid.set(cx + dx, topY + 6, cz + seatHalfZV + 1, goldTrim, 'brass_polished');
  }
  grid.set(cx, topY + 7, cz + seatHalfZV + 1, 0xf6d872, 'brass_polished');
  // Steel cantle crown
  for (let dx = -4; dx <= 4; dx += 1) {
    grid.set(cx + dx, topY + 8, cz - seatHalfZV, Math.abs(dx) <= 1 ? goldTrim : steelDark, Math.abs(dx) <= 1 ? 'brass_polished' : 'forged_metal');
  }
}

function buildCaravanPack(grid, L) {
  const oakMain = 0x7e5430;
  const oakDark = 0x58381d;
  const crimsonRug = 0x9b2722;
  const saffron = 0xd99b2e;
  const indigo = 0x26436b;
  const leatherPack = 0x6b4325;
  const brassBell = 0xdfb13e;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'fabric_velvet',
    seatMat: 'fabric_velvet',
    archMat: 'wood_oak',
    archTrimMat: 'brass_polished',
    strapMat: 'leather_worn',
    metalMat: 'brass_polished',
    seatColor: crimsonRug,
    archColor: oakMain,
    archTrimColor: brassBell,
    strapColor: oakDark,
    buckleColor: brassBell,
    stirrupColor: brassBell,
    pommelHeightV: 5,
    cantleHeightV: 5,
    blanketLenScale: 1.06,
    skirtDropScale: 1.02,
    thickBlanket: true,
    blanketColor: (dx, dy, dz) => ((Math.abs(dz) % 3 === 0) ? saffron : varyHex(crimsonRug, dx, dy, dz, 0.05, 301)),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => {
      if (isBot) return saffron;
      if (isEdge) return indigo;
      const stripe = (Math.abs(dz) + dy) % 4;
      if (stripe === 0) return saffron;
      if (stripe === 2) return indigo;
      return varyHex(crimsonRug, side, dy, dz, 0.05, 303);
    },
  });

  // Wooden pack-frame rails bridging front-to-back (cleanly accommodates single-hump & twin-hump camels and yaks!)
  const { cx, backContactY, cz, barrelHalfV, seatHalfZV, humpRiseV } = L;
  const railX = Math.max(4, barrelHalfV);
  const railY = backContactY + humpRiseV + 2;
  for (const side of [-1, 1]) {
    for (let dz = -seatHalfZV - 1; dz <= seatHalfZV + 1; dz += 1) {
      grid.set(cx + side * railX, railY, cz + dz, varyHex(oakMain, side, railY, dz, 0.05, 307), 'wood_oak');
      grid.set(cx + side * railX, railY + 1, cz + dz, varyHex(oakDark, side, railY + 1, dz, 0.05, 309), 'wood_oak');
    }
    // Lashed side cargo pannier box + corked water flask on each flank!
    const panX0 = cx + side * (barrelHalfV + 2);
    const panX1 = cx + side * (barrelHalfV + 5);
    const panY0 = backContactY + humpRiseV - 6;
    const panY1 = backContactY + humpRiseV - 1;
    const panZ0 = cz - Math.max(3, Math.round(seatHalfZV * 0.65));
    const panZ1 = cz + Math.max(2, Math.round(seatHalfZV * 0.35));
    for (let y = panY0; y <= panY1; y += 1) {
      for (let z = panZ0; z <= panZ1; z += 1) {
        const isTrim = y === panY0 || y === panY1 || z === panZ0 || z === panZ1;
        for (let x = Math.min(panX0, panX1); x <= Math.max(panX0, panX1); x += 1) {
          grid.set(
            x, y, z,
            isTrim ? oakDark : varyHex(leatherPack, x, y, z, 0.06, 311),
            isTrim ? 'wood_oak' : 'leather_worn'
          );
        }
      }
    }
    // Lashed water flask beside front of pannier
    const flaskX = cx + side * (barrelHalfV + 3);
    const flaskZ = panZ1 + 2;
    for (let dy = -3; dy <= 0; dy += 1) {
      grid.set(flaskX, backContactY + humpRiseV + dy - 1, flaskZ, dy === 0 ? oakMain : 0x9b5a34, dy === 0 ? 'wood_oak' : 'leather_worn');
    }
  }
  // Hanging brass caravan bells off twin front pack-frame corners (clear of shoulder/hump)
  const bellZ = cz + seatHalfZV + 1;
  const bellY = backContactY + humpRiseV + 1;
  for (const side of [-1, 1]) {
    const bx = cx + side * (barrelHalfV + 3);
    grid.set(cx + side * (barrelHalfV + 1), bellY + 1, bellZ, oakDark, 'wood_oak');
    grid.set(cx + side * (barrelHalfV + 2), bellY + 1, bellZ, oakDark, 'wood_oak');
    grid.set(bx, bellY + 1, bellZ, oakDark, 'wood_oak');
    grid.set(bx, bellY, bellZ, brassBell, 'brass_polished');
    grid.set(bx, bellY - 1, bellZ, brassBell, 'brass_polished');
    grid.set(bx, bellY - 2, bellZ - 1, brassBell, 'brass_polished');
    grid.set(bx, bellY - 2, bellZ, shadeColorHex(brassBell, 1.15), 'brass_polished');
    grid.set(bx, bellY - 2, bellZ + 1, brassBell, 'brass_polished');
  }
}

function buildSilverwoodsElven(grid, L) {
  const paleWood = 0xd8ceb8;
  const paleWoodShade = 0xb4a78c;
  const emerald = 0x1d6847;
  const emeraldDeep = 0x124730;
  const leafGold = 0xdcc46b;
  const silver = 0xd4dce6;
  const suppleTan = 0x8f6b4b;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'brass_polished',
    seatMat: 'leather_worn',
    archMat: 'wood_oak',
    archTrimMat: 'forged_metal',
    strapMat: 'leather_worn',
    metalMat: 'forged_metal',
    seatColor: suppleTan,
    archColor: paleWood,
    archTrimColor: silver,
    strapColor: 0x5d442d,
    buckleColor: silver,
    stirrupColor: silver,
    pommelHeightV: 5,
    cantleHeightV: 6,
    blanketLenScale: 1.08,
    skirtDropScale: 1.05,
    pointedSkirt: true,
    blanketColor: (dx, dy, dz) => varyHex(emerald, dx, dy, dz, 0.04, 401),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => {
      if (isBot || isEdge) return leafGold;
      // Embroidered golden willow-leaf vine motif
      if (Math.abs(dz - Math.round(Math.sin(dy * 0.7) * 2)) <= 0 && dy >= 2 && dy <= 8) return leafGold;
      return ((dy + dz) & 1) === 0 ? varyHex(emerald, side, dy, dz, 0.04, 403) : varyHex(emeraldDeep, side, dy, dz, 0.04, 405);
    },
  });

  // Swept carved pale-wood crescent tips on pommel & twin leaf-fins on cantle
  const { cx, backContactY, cz, seatHalfZV, humpRiseV } = L;
  const topY = backContactY + humpRiseV;
  for (const side of [-1, 1]) {
    grid.set(cx + side * 2, topY + 6, cz + seatHalfZV + 1, paleWood, 'wood_oak');
    grid.set(cx + side * 3, topY + 7, cz + seatHalfZV + 1, silver, 'forged_metal');
    grid.set(cx + side * 3, topY + 7, cz - seatHalfZV - 1, paleWoodShade, 'wood_oak');
    grid.set(cx + side * 4, topY + 8, cz - seatHalfZV - 1, paleWood, 'wood_oak');
  }
  grid.set(cx, topY + 7, cz + seatHalfZV + 1, leafGold, 'brass_polished');
}

function buildCopperanvilIron(grid, L) {
  const ironMid = 0x525861;
  const ironDark = 0x353a42;
  const copperRivet = 0xc97b3a;
  const crimsonPad = 0x8a2422;
  const darkLeather = 0x3d2318;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'forged_metal',
    seatMat: 'leather_worn',
    archMat: 'forged_metal',
    archTrimMat: 'brass_polished',
    strapMat: 'leather_worn',
    metalMat: 'forged_metal',
    seatColor: darkLeather,
    archColor: ironMid,
    archTrimColor: copperRivet,
    strapColor: 0x2c1a12,
    buckleColor: copperRivet,
    stirrupColor: ironMid,
    pommelHeightV: 5,
    cantleHeightV: 6,
    blanketLenScale: 1.0,
    skirtDropScale: 0.96,
    thickBlanket: true,
    platedStirrupGuard: true,
    blanketColor: (dx, dy, dz) => varyHex(crimsonPad, dx, dy, dz, 0.05, 501),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => {
      if (isBot || isEdge) return ironDark;
      // Quilted diamond stitch pattern with riveted iron flank guard strip
      if (dy <= 2) return (Math.abs(dz) % 3 === 0) ? copperRivet : ironMid;
      return ((dy + Math.abs(dz)) % 3 === 0) ? shadeColorHex(crimsonPad, 0.78) : varyHex(crimsonPad, side, dy, dz, 0.05, 503);
    },
  });

  // Heavy riveted forged-iron cantle shield plates & bronze bolt bosses
  const { cx, backContactY, cz, barrelHalfV, seatHalfZV, humpRiseV } = L;
  const topY = backContactY + humpRiseV;
  for (let dx = -5; dx <= 5; dx += 1) {
    const isRivet = Math.abs(dx) % 2 === 1;
    grid.set(cx + dx, topY + 6, cz - seatHalfZV - 1, isRivet ? copperRivet : ironDark, isRivet ? 'brass_polished' : 'forged_metal');
    if (Math.abs(dx) <= 3) {
      grid.set(cx + dx, topY + 5, cz + seatHalfZV + 1, isRivet ? copperRivet : ironMid, isRivet ? 'brass_polished' : 'forged_metal');
    }
  }
  // Forged iron side flank armor bumper plates
  const plateX = barrelHalfV + 2;
  for (const side of [-1, 1]) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const isRivet = Math.abs(dz) % 3 === 0;
      grid.set(cx + side * plateX, topY - 1, cz + dz, isRivet ? copperRivet : ironMid, isRivet ? 'brass_polished' : 'forged_metal');
      grid.set(cx + side * plateX, topY - 2, cz + dz, ironDark, 'forged_metal');
    }
  }
}

function buildFrostgateFur(grid, L) {
  const wolfSilver = 0xcfd6de;
  const wolfSlate = 0x7c8794;
  const wolfWhite = 0xebf0f5;
  const rawhide = 0x735238;
  const hornIvory = 0xe3d7be;
  const timberDark = 0x4b3322;
  const bronze = 0xb88c3e;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fur',
    trimMat: 'fur',
    seatMat: 'fur',
    archMat: 'wood_oak',
    archTrimMat: 'wood_oak',
    strapMat: 'leather_worn',
    metalMat: 'brass_polished',
    seatColor: wolfSilver,
    archColor: timberDark,
    archTrimColor: hornIvory,
    strapColor: rawhide,
    buckleColor: bronze,
    stirrupColor: bronze,
    pommelHeightV: 5,
    cantleHeightV: 5,
    blanketLenScale: 1.1,
    skirtDropScale: 1.05,
    plushSkirt: true,
    thickBlanket: true,
    scallopedHem: true,
    blanketColor: (dx, dy, dz) => varyHex(Math.abs(dx) <= 2 ? wolfSlate : wolfSilver, dx, dy, dz, 0.08, 601),
    skirtColor: (side, dy, dz, vRatio, isBot) => {
      if (isBot) return varyHex(wolfWhite, side, dy, dz, 0.06, 603);
      return vRatio < 0.35
        ? varyHex(wolfSlate, side, dy, dz, 0.08, 605)
        : varyHex(wolfSilver, side, dy, dz, 0.08, 607);
    },
  });

  // Carved Twin Horn Pommel Prongs + Tundra Supply Pouch
  const { cx, backContactY, cz, barrelHalfV, seatHalfZV, humpRiseV } = L;
  const topY = backContactY + humpRiseV;
  for (const side of [-1, 1]) {
    grid.set(cx + side * 2, topY + 6, cz + seatHalfZV, hornIvory, 'wood_oak');
    grid.set(cx + side * 3, topY + 7, cz + seatHalfZV + 1, hornIvory, 'wood_oak');
    grid.set(cx + side * 4, topY + 8, cz + seatHalfZV + 1, 0xf2ebd9, 'wood_oak');
  }
  // Leather supply pouch + bone toggle on right rear flank
  const pouchX = cx + (barrelHalfV + 3);
  const pouchZ = cz - Math.max(3, seatHalfZV - 2);
  for (let dy = -3; dy <= 0; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const isToggle = dy === -1 && dz === 0;
      grid.set(
        pouchX, topY + dy - 1, pouchZ + dz,
        isToggle ? hornIvory : varyHex(rawhide, pouchX, dy, dz, 0.06, 611),
        isToggle ? 'wood_oak' : 'leather_worn'
      );
    }
  }
}

function buildSteppeNomad(grid, L) {
  const turquoise = 0x26858a;
  const ochre = 0xd99630;
  const terracotta = 0xa83b28;
  const ivory = 0xe8ddc2;
  const nomadLeather = 0x6b3e21;
  const hornTip = 0xded2b4;
  const brass = 0xd4a438;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'fabric_velvet',
    seatMat: 'leather_worn',
    archMat: 'wood_oak',
    archTrimMat: 'brass_polished',
    strapMat: 'leather_worn',
    metalMat: 'brass_polished',
    seatColor: nomadLeather,
    archColor: 0x5c331a,
    archTrimColor: hornTip,
    strapColor: 0x452613,
    buckleColor: brass,
    stirrupColor: brass,
    pommelHeightV: 5,
    cantleHeightV: 4,
    blanketLenScale: 1.05,
    skirtDropScale: 1.0,
    blanketColor: (dx, dy, dz) => ((Math.abs(dz) & 1) === 0 ? varyHex(terracotta, dx, dy, dz, 0.05, 701) : varyHex(ochre, dx, dy, dz, 0.05, 703)),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => {
      if (isBot) return ivory;
      if (isEdge) return terracotta;
      // Geometric steppe chevron weave
      const pat = (Math.abs(dz) + dy) % 5;
      if (pat === 0) return turquoise;
      if (pat === 1) return ivory;
      if (pat === 2) return ochre;
      return varyHex(terracotta, side, dy, dz, 0.05, 705);
    },
  });

  // Signature Nomad Detail: Slung Recurve Bow-Case & Arrow Quiver on left flank (-X)
  const { cx, backContactY, cz, barrelHalfV, seatHalfZV, humpRiseV } = L;
  const topY = backContactY + humpRiseV;
  const caseX = cx - (barrelHalfV + 2);
  for (let i = 0; i <= 7; i += 1) {
    const y = topY - 1 - Math.floor(i * 0.55);
    const z = cz - seatHalfZV + 2 + i;
    const isTrim = i === 0 || i === 7;
    grid.set(caseX, y, z, isTrim ? brass : varyHex(nomadLeather, caseX, y, z, 0.05, 711), isTrim ? 'brass_polished' : 'leather_worn');
    grid.set(caseX, y - 1, z, shadeColorHex(nomadLeather, 0.84), 'leather_worn');
    if (i === 7) {
      // Exposed recurve horn bow tip peeking from case
      grid.set(caseX, y + 1, z + 1, hornTip, 'wood_oak');
      grid.set(caseX, y + 2, z + 1, hornTip, 'wood_oak');
    }
  }
}

function buildNobleCeremonial(grid, L) {
  const velvetCrimson = 0x8f1624;
  const velvetDeep = 0x5c0c16;
  const gold = 0xebc044;
  const goldBright = 0xfce079;
  const leatherDark = 0x3b1a18;

  sculptBaseHarness(grid, L, {
    blanketMat: 'fabric_velvet',
    trimMat: 'brass_polished',
    seatMat: 'fabric_velvet',
    archMat: 'brass_polished',
    archTrimMat: 'brass_polished',
    strapMat: 'leather_worn',
    metalMat: 'brass_polished',
    seatColor: velvetCrimson,
    archColor: gold,
    archTrimColor: goldBright,
    strapColor: leatherDark,
    buckleColor: gold,
    stirrupColor: gold,
    pommelHeightV: 6,
    cantleHeightV: 7,
    blanketLenScale: 1.14,
    skirtDropScale: 1.2,
    scallopedHem: true,
    blanketColor: (dx, dy, dz) => varyHex(velvetCrimson, dx, dy, dz, 0.04, 801),
    skirtColor: (side, dy, dz, vRatio, isBot, isEdge) => {
      if (isBot) return ((dz & 1) === 0) ? goldBright : gold; // golden bullion tassels
      if (isEdge) return gold;
      // Embossed gold filigree lattice
      if ((Math.abs(dz) + dy) % 4 === 0 && dy >= 2 && dy <= 7) return gold;
      return (dy % 2 === 0) ? varyHex(velvetCrimson, side, dy, dz, 0.04, 803) : varyHex(velvetDeep, side, dy, dz, 0.04, 805);
    },
  });

  // Ornate Embossed Gold Filigree Scrollwork on Pommel & Cantle Crown
  const { cx, backContactY, cz, seatHalfZV, humpRiseV } = L;
  const topY = backContactY + humpRiseV;
  for (let dx = -3; dx <= 3; dx += 1) {
    const h = 7 - Math.abs(dx);
    grid.set(cx + dx, topY + h, cz + seatHalfZV + 1, Math.abs(dx) <= 1 ? goldBright : gold, 'brass_polished');
    grid.set(cx + dx, topY + h + 1, cz - seatHalfZV - 1, Math.abs(dx) <= 1 ? goldBright : gold, 'brass_polished');
  }
}

const BUILDER_FN_BY_ID = Object.freeze({
  saddle_leather_scout: buildScoutLeather,
  saddle_morningstar_knight: buildMorningstarKnight,
  saddle_caravan_pack: buildCaravanPack,
  saddle_silverwoods_elven: buildSilverwoodsElven,
  saddle_copperanvil_iron: buildCopperanvilIron,
  saddle_frostgate_fur: buildFrostgateFur,
  saddle_steppe_nomad: buildSteppeNomad,
  saddle_noble_ceremonial: buildNobleCeremonial,
});

/**
 * Rebase AO-meshed vertex positions so voxel `(cx + 0.5, backContactY, cz + 0.5)`
 * sits at exact local `(0, 0, 0)` (flush on `mountSaddleSocket.anchorLocal`).
 */
function rebaseMeshToDorsalContact(grid, meshed, cx, backContactY, cz, vs) {
  let minVX = grid.dimX, maxVX = -1;
  let minVY = grid.dimY;
  let minVZ = grid.dimZ, maxVZ = -1;
  const cells = grid.cells;
  const sy = grid._strideY;
  const sz = grid._strideZ;
  for (let y = 0; y < grid.dimY; y += 1) {
    const yOff = y * sy;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const zOff = yOff + z * sz;
      for (let x = 0; x < grid.dimX; x += 1) {
        if (cells[zOff + x] === 0) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  if (maxVX < 0) return { shiftX: 0, shiftY: 0, shiftZ: 0 };

  const offX = -((minVX + maxVX + 1) * 0.5) * vs;
  const offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;
  const shiftX = -((cx + 0.5) * vs + offX);
  const shiftY = -((backContactY - minVY) * vs);
  const shiftZ = -((cz + 0.5) * vs + offZ);

  for (const buf of meshed.buffers) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
  }
  meshed.bounds.min.x = +(meshed.bounds.min.x + shiftX).toFixed(4);
  meshed.bounds.max.x = +(meshed.bounds.max.x + shiftX).toFixed(4);
  meshed.bounds.min.y = +(meshed.bounds.min.y + shiftY).toFixed(4);
  meshed.bounds.max.y = +(meshed.bounds.max.y + shiftY).toFixed(4);
  meshed.bounds.min.z = +(meshed.bounds.min.z + shiftZ).toFixed(4);
  meshed.bounds.max.z = +(meshed.bounds.max.z + shiftZ).toFixed(4);
  return { shiftX, shiftY, shiftZ };
}

/**
 * Build a pure-data AO-meshed decoupled saddle handle parametrically fitted to `socketMeta`.
 *
 * @param {string} saddleId - One of `SWAPPABLE_SADDLE_IDS`
 * @param {object} [socketMeta] - Mount's `mountSaddleSocket` geometry contract
 * @param {object} [options] - `{ lodLevel?: 0|1|2 }`
 */
export function buildSwappableSaddleHandle(saddleId, socketMeta = {}, options = {}) {
  const def = DEF_BY_ID.get(String(saddleId || ''));
  if (!def) {
    throw new RangeError(`Unknown swappable saddleId "${String(saddleId)}"`);
  }
  const builderFn = BUILDER_FN_BY_ID[def.id];
  const socket = normalizeSaddleSocket(socketMeta);
  const vs = SADDLE_VOXEL_SIZE_METERS;
  const layout = computeParametricLayout(socket, vs);

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...def.materials],
  });

  builderFn(grid, layout);

  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel) || 0)));
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = grid.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });

  rebaseMeshToDorsalContact(grid, meshed, layout.cx, layout.backContactY, layout.cz, vs * lodStep);

  // Enforce strict zero matte_voxel contract
  for (const buf of meshed.buffers) {
    if (buf.materialKey === 'matte_voxel') {
      throw new Error(`Disallowed matte_voxel channel emitted in saddle ${def.id}`);
    }
  }

  let disposed = false;
  const riderSeatOffset = Object.freeze([
    0,
    +(def.seatLiftM + layout.humpRiseV * vs).toFixed(4),
    0,
  ]);

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `decoupled_saddle_${def.id}`,
    assetId: def.id,
    craftTier: 'v3_mastercraft',
    bounds: meshed.bounds,
    buffers: meshed.buffers,
    children: meshed.children,
    stats: meshed.stats,
    userData: {
      assetId: def.id,
      isDecoupledSaddle: true,
      saddleId: def.id,
      displayNameZh: def.displayNameZh,
      riderSeatOffset,
      hasBakedAO: true,
      stats: meshed.stats,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  return {
    assetId: def.id,
    saddleId: def.id,
    definition: def,
    socketApplied: socket,
    riderSeatOffset,
    craftTier: 'v3_mastercraft',
    object3D,
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}
