/**
 * @file src/content/packs/buildings_civic/streetwall_connectors/sw_conn_arcade_timber_overhang_bay.js
 * Unified Single Gold Version (Batch L2-Arch #49) — Half-Timbered Overhang Arcade Bay:
 * `sw_conn_arcade_timber_overhang_bay` (半木构悬挑二层连廊跨 / Half-Timbered Overhang Arcade Bay).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero `zero_indexed_mat_id` bugs (replaced legacy `g.set(..., 0, 0)`
 *   window plugs with true `g.clearBox(...)` apertures; 100% canonical semantic keys: `stone`,
 *   `ashlar`, `plaster`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `glass`, `foliage`,
 *   `emissive_rune`).
 * - Exact streetwall connector join envelope preserved (`4.00m x 7.6875m x 2.00m`, 0.0% drift)
 *   with flush party-wall faces at `x = ±2.00m` and unobstructed vaulted pedestrian arcade archway
 *   (`2.50m` clear width x `3.4375m` clear crown height >= 2.60m).
 * - Orthogonal face-tangent ashlar, lime plaster, carved oak corbel brackets, proud radial stone
 *   voussoirs & vault ribs, ArchitecturalRelief molded springer capitals, leaded glazed gallery
 *   casements with open hinged shutters & interior warm sconce glow, pitched terracotta eaves roof
 *   with exposed rafter tails, and wrought-iron pier bracket lanterns.
 * - Strictly dry shell (`dryShell: true`, `fluidContainers: []`, `fluidSources: []`) and frozen
 *   10-field pure-data `frontageSpec` exposed on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'sw_conn_arcade_timber_overhang_bay';
export const entryId = id;
export const name = 'Half-Timbered Overhang Arcade Bay';
export const nameZh = '半木构悬挑二层连廊跨';
export const category = 'building';
export const subGroup = 'arcade';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 4.0,
  depthM: 2.0,
  storeyHeightsM: Object.freeze([4.3125, 2.5625]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'vaulted_limestone_arcade_and_jettied_half_timber_gallery',
      planeCoordM: 1.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 4.0,
      flushFace: false,
      cornerType: 'streetwall_arcade_bay',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'courtyard_arcade_return_and_glazed_gallery',
      planeCoordM: -1.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 4.0,
      flushFace: false,
      cornerType: 'streetwall_arcade_bay',
    }),
    Object.freeze({
      side: 'left',
      kind: 'flush_party_wall_arcade_join_west',
      planeCoordM: -2.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 2.0,
      flushFace: true,
      cornerType: 'party_wall_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'flush_party_wall_arcade_join_east',
      planeCoordM: 2.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 2.0,
      flushFace: true,
      cornerType: 'party_wall_join',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'arcade_bay_pedestrian_arch',
      portId: 'arcade_bay_walkthrough',
      role: 'vaulted_pedestrian_arcade_passage',
      at: Object.freeze([0, 0, 0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.5,
      clearHeightM: 3.4375,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_arcade_timber_overhang_bay_west_pier',
      minX: -2.0,
      maxX: -1.25,
      minZ: -0.875,
      maxZ: 0.4375,
      baseY: 0,
      topY: 0.625,
      profile: 'limestone_arcade_pier_footing',
    }),
    Object.freeze({
      id: 'plinth_arcade_timber_overhang_bay_east_pier',
      minX: 1.25,
      maxX: 2.0,
      minZ: -0.875,
      maxZ: 0.4375,
      baseY: 0,
      topY: 0.625,
      profile: 'limestone_arcade_pier_footing',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'arcade_limestone_piers_and_spandrel_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0, 4.3125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'overhang_half_timber_plaster_gallery_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([4.3125, 6.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_arcade_west_pier_lantern',
      kind: 'wrought_iron_bracket_lantern',
      at: Object.freeze([-1.6875, 2.9375, 0.75]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.4375,
    }),
    Object.freeze({
      id: 'fix_arcade_east_pier_lantern',
      kind: 'wrought_iron_bracket_lantern',
      at: Object.freeze([1.6875, 2.9375, 0.75]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.4375,
    }),
  ]),
});

export const spec = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  archClearWidthM: 2.5,
  archClearHeightM: 3.4375,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  frontageSpec,
});

function hash2(a, b, seed = 53) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const limeAshlarXY = paint('ashlar', 0xc4baa3, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.08 });
const limeAshlarZY = paint('ashlar', 0xbfb49c, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.08 });
const plinthStoneXY = paint('ashlar', 0x747068, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.08 });
const vaultStone = paint('ashlar', 0xa29986, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
const trimStone = paint('ashlar', 0xd5ccb9, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.05, mortar: false });
const oakBeam = paint('timber', 0x4b382a, { plankW: 4, plankLen: 24, variance: 0.08 });
const oakDark = paint('timber', 0x3b2c21, { plankW: 4, plankLen: 18, variance: 0.07 });
const shutterPaint = paint('timber', 0x495b63, { plankW: 3, plankLen: 16, variance: 0.07 });
const plasterXY = paint('plaster', 0xdcd3bf, { plane: 'xy', variance: 0.07 });
const plasterZY = paint('plaster', 0xd4cbb6, { plane: 'zy', variance: 0.07 });
const tileRoof = paint('tile', 0x7a4b38, { courseH: 4, blockW: 7, variance: 0.09 });
const tileRoofDark = paint('tile', 0x623a2b, { courseH: 4, blockW: 7, variance: 0.08 });
const ironPaint = paint('metal', 0x2e3339, { variance: 0.06 });
const brassPaint = paint('metal', 0xc59a47, { variance: 0.06 });

const MOSS_PALETTE = [0x455d34, 0x516a3d, 0x3a4d2c, 0x5d7545];
const MORTAR_DARK = 0x554f46;
const VOUSSOIR_LIGHT = 0xd4cbb5;
const VOUSSOIR_ALT = 0xc3b79f;
const GLASS_TINT = 0xb5d3e0;

function addWallLantern(g, anchorX, baseY, faceZ) {
  for (let dy = -2; dy <= 2; dy += 1) {
    g.set(anchorX, baseY + dy, faceZ + 1, ironPaint(anchorX, baseY + dy, faceZ + 1), 'iron');
  }
  for (let dz = 2; dz <= 6; dz += 1) {
    g.set(anchorX, baseY + 2, faceZ + dz, ironPaint(anchorX, baseY + 2, faceZ + dz), 'iron');
  }
  g.set(anchorX, baseY - 1, faceZ + 2, ironPaint(anchorX, baseY - 1, faceZ + 2), 'forged_metal');
  g.set(anchorX, baseY, faceZ + 3, ironPaint(anchorX, baseY, faceZ + 3), 'forged_metal');
  g.set(anchorX, baseY + 1, faceZ + 4, ironPaint(anchorX, baseY + 1, faceZ + 4), 'forged_metal');

  const lx = anchorX;
  const lz = faceZ + 6;
  const capY = baseY + 1;
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 1, lz + dz, ironPaint(lx + dx, capY - 1, lz + dz), 'iron');
    }
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx + dx, capY, lz + dz, ironPaint(lx + dx, capY, lz + dz), 'forged_metal');
    }
  }
  for (let y = capY - 6; y <= capY - 2; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const ex = Math.abs(dx) === 2;
        const ez = Math.abs(dz) === 2;
        if (ex && ez) g.set(lx + dx, y, lz + dz, ironPaint(lx + dx, y, lz + dz), 'iron');
        else if (ex || ez) g.set(lx + dx, y, lz + dz, 0xc8dce3, 'glass');
        else if (dx === 0 && dz === 0 && y >= capY - 5 && y <= capY - 3) {
          g.set(lx, y, lz, y === capY - 4 ? 0xffe09c : 0xf4b95e, 'emissive_rune');
        }
      }
    }
  }
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 7, lz + dz, ironPaint(lx + dx, capY - 7, lz + dz), 'forged_metal');
    }
  }
  g.set(lx, capY - 8, lz, brassPaint(lx, capY - 8, lz), 'brass');
}

function addCorbelBracket(g, x0, x1, topY, zWall, reach) {
  for (let x = x0; x <= x1; x += 1) {
    for (let dy = 0; dy < 11; dy += 1) {
      const y = topY - dy;
      const span = dy <= 1 ? reach : (dy <= 3 ? reach - 1 : (dy <= 5 ? reach - 2 : (dy <= 7 ? reach - 3 : (dy <= 9 ? 2 : 1))));
      for (let dz = 1; dz <= span; dz += 1) {
        g.set(x, y, zWall + dz, oakDark(x, y, zWall + dz), 'timber');
      }
    }
    g.set(x, topY - 2, zWall + reach - 1, ironPaint(x, topY - 2, zWall + reach - 1), 'forged_metal');
  }
}

function addGlazedWindow(g, x0, x1, y0, y1, wallZFront, wallZBack, outerDir = 1) {
  const mx = Math.floor((x0 + x1) / 2);
  const my = Math.floor((y0 + y1) / 2);
  const outerZ = outerDir > 0 ? wallZFront : wallZBack;
  const glassZ = outerDir > 0 ? wallZFront - 1 : wallZBack + 1;

  // True clearBox aperture right through upper overhang wall (zero matte_voxel plugs!)
  g.clearBox(x0, y0, wallZBack, x1, y1, wallZFront);

  // Timber outer frame & projecting bevelled window sill
  for (let x = x0 - 1; x <= x1 + 1; x += 1) {
    for (let z = wallZBack; z <= wallZFront; z += 1) {
      g.set(x, y1 + 1, z, oakDark(x, y1 + 1, z), 'timber');
      g.set(x, y0 - 1, z, oakBeam(x, y0 - 1, z), 'timber');
    }
    g.set(x, y1 + 1, outerZ + outerDir, oakDark(x, y1 + 1, outerZ + outerDir), 'timber');
    g.set(x, y0 - 1, outerZ + outerDir, oakBeam(x, y0 - 1, outerZ + outerDir), 'timber');
    g.set(x, y0 - 1, outerZ + outerDir * 2, oakBeam(x, y0 - 1, outerZ + outerDir * 2), 'timber');
    if (x >= x0 && x <= x1) {
      g.set(x, y0 - 2, outerZ + outerDir, oakDark(x, y0 - 2, outerZ + outerDir), 'timber');
    }
  }
  for (let y = y0; y <= y1; y += 1) {
    for (let z = wallZBack; z <= wallZFront; z += 1) {
      g.set(x0 - 1, y, z, oakDark(x0 - 1, y, z), 'timber');
      g.set(x1 + 1, y, z, oakDark(x1 + 1, y, z), 'timber');
    }
    g.set(x0 - 1, y, outerZ + outerDir, oakDark(x0 - 1, y, outerZ + outerDir), 'timber');
    g.set(x1 + 1, y, outerZ + outerDir, oakDark(x1 + 1, y, outerZ + outerDir), 'timber');
  }

  // Recessed translucent leaded glass pane + dark timber cross-mullions & iron cames
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const isCenterMullion = x === mx || x === mx + 1;
      const isTransom = y === my || y === my + 3;
      const isSubBar = ((x - x0) % 4 === 0) || ((y - y0) % 5 === 0);
      if (isCenterMullion || isTransom) {
        g.set(x, y, glassZ, oakDark(x, y, glassZ), 'timber');
        g.set(x, y, outerZ, oakDark(x, y, outerZ), 'timber');
      } else if (isSubBar) {
        g.set(x, y, glassZ, ironPaint(x, y, glassZ), 'iron');
      } else {
        g.set(x, y, glassZ, shadeColorHex(GLASS_TINT, 0.96 + ((x + y) & 1) * 0.04), 'glass');
      }
    }
  }

  // Flanking open wooden shutters with forged-iron strap hinges on exterior face
  const shutterZ = outerZ + outerDir;
  for (let y = y0; y <= y1; y += 1) {
    const isHinge = y === y0 + 3 || y === y1 - 3;
    for (let dx = 2; dx <= 4; dx += 1) {
      const lx = x0 - dx;
      const rx = x1 + dx;
      const isFrame = y === y0 || y === y1 || dx === 2 || dx === 4;
      if (lx >= 1) {
        g.set(lx, y, shutterZ, isHinge ? ironPaint(lx, y, shutterZ) : (isFrame ? oakDark(lx, y, shutterZ) : shutterPaint(lx, y, shutterZ)), isHinge ? 'iron' : 'timber');
      }
      if (rx <= 62) {
        g.set(rx, y, shutterZ, isHinge ? ironPaint(rx, y, shutterZ) : (isFrame ? oakDark(rx, y, shutterZ) : shutterPaint(rx, y, shutterZ)), isHinge ? 'iron' : 'timber');
      }
    }
  }
}

export function build(opts = {}) {
  const effectiveOpts = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const W = 64; // 4.00m wide
  const H = 124; // 7.75m tall (occupied 0..122 = 7.6875m)
  const D = 36; // 2.25m canvas (occupied z = 2..33 = 2.00m)
  const g = grid(W, H, D, voxelSizeMeters);

  // Lower arcade wall band: z = 4..23 (outer face at z = 23)
  // Hollow walkable opening: x = 12..51 (40 vox = 2.50m wide)
  // Springer y = 35, radius R = 20 -> crown y = 55 (3.4375m tall >= 2.60m)
  const zBack = 4;
  const zFront = 23;
  const pierLMax = 11;
  const pierRMin = 52;
  const archCx = 31.5;
  const archCy = 35;
  const archR = 20;

  // 1. Lower limestone arcade (y = 0..69)
  for (let y = 0; y <= 69; y += 1) {
    for (let z = zBack; z <= zFront; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const inL = x <= pierLMax;
        const inR = x >= pierRMin;
        let insideOpening = false;
        if (!inL && !inR) {
          if (y < archCy) insideOpening = true;
          else {
            const dx = x - archCx;
            const dy = y - archCy;
            if (dx * dx + dy * dy < archR * archR) insideOpening = true;
          }
        }
        if (insideOpening) continue;

        if (y <= 9) {
          g.set(x, y, z, plinthStoneXY(x, y, z), 'stone');
          if (y <= 5 && (z === zFront || z === zBack) && (inL || inR)) {
            const pz = z === zFront ? zFront + 1 : zBack - 1;
            const useMoss = y <= 2 && hash2(x, pz, 19) > 0.72;
            g.set(x, y, pz, useMoss ? MOSS_PALETTE[Math.floor(hash2(x, pz, 5) * MOSS_PALETTE.length)] : plinthStoneXY(x, y, pz), useMoss ? 'foliage' : 'stone');
          }
        } else {
          const dx = x - archCx;
          const dy = y - archCy;
          const dist = Math.hypot(dx, dy);
          let col = (x === 0 || x === W - 1) ? limeAshlarZY(x, y, z) : limeAshlarXY(x, y, z);
          if (!inL && !inR && y >= archCy && dist >= archR && dist <= archR + 4.2) {
            const ang = Math.atan2(dy, dx);
            const vStep = (ang / Math.PI) * 15;
            const isJoint = Math.abs(vStep - Math.round(vStep)) < 0.09;
            col = isJoint ? MORTAR_DARK : shadeColorHex((Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT, 0.96 + hash2(x, y, 7) * 0.08);
          } else if (y > archCy && dist < archR + 2.0) {
            col = vaultStone(x, y, z);
          }
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // ArchitecturalRelief front/rear pier relief trim & molded springer capitals (y = 32..36)
  const rawFront = wallFrame(g, 'front', zFront);
  const rawRear = wallFrame(g, 'rear', zBack);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, mat) => rawFront(u0, v0, d0, u1, v1, d1, col, mat || 'ashlar');
  const stampRear = (u0, v0, d0, u1, v1, d1, col, mat) => rawRear(u0, v0, d0, u1, v1, d1, col, mat || 'ashlar');
  // Alternating proud limestone corner quoins on left & right arcade piers
  for (let y = 12; y <= 30; y += 6) {
    const qSpan = ((y / 6) & 1) === 0 ? 4 : 3;
    stampFront(1, y, 1, qSpan, y + 3, 1, trimStone, 'ashlar');
    stampFront(W - 1 - qSpan, y, 1, W - 2, y + 3, 1, trimStone, 'ashlar');
    stampRear(1, y, 1, qSpan, y + 3, 1, trimStone, 'ashlar');
    stampRear(W - 1 - qSpan, y, 1, W - 2, y + 3, 1, trimStone, 'ashlar');
  }
  for (const side of ['L', 'R']) {
    const x0 = side === 'L' ? 0 : pierRMin;
    const x1 = side === 'L' ? pierLMax : W - 1;
    for (let y = 32; y <= 36; y += 1) {
      const pad = y >= 34 ? 2 : 1;
      for (let z = zBack - pad; z <= zFront + pad; z += 1) {
        for (let x = Math.max(0, x0 - (side === 'R' && y >= 34 ? 1 : 0)); x <= Math.min(W - 1, x1 + (side === 'L' && y >= 34 ? 1 : 0)); x += 1) {
          g.set(x, y, z, trimStone(x, y, z), 'ashlar');
        }
      }
    }
  }

  // Proud radial stone voussoirs + projecting keystone on front & rear
  for (const faceZ of [zFront + 1, zBack - 1]) {
    for (let y = archCy; y <= archCy + archR + 7; y += 1) {
      for (let x = 8; x <= 55; x += 1) {
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR && dist <= archR + 3.9) {
          const ang = Math.atan2(dy, dx);
          const vStep = (ang / Math.PI) * 15;
          if (Math.abs(vStep - Math.round(vStep)) < 0.08 && dist > archR + 0.5) continue;
          const vCol = shadeColorHex((Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT, 0.96 + hash2(x, y, 13) * 0.08);
          g.set(x, y, faceZ, vCol, 'ashlar');
        }
      }
    }
    const keyZ = faceZ === zFront + 1 ? zFront + 2 : zBack - 2;
    for (let y = archCy + archR - 1; y <= archCy + archR + 6; y += 1) {
      for (let x = 29; x <= 34; x += 1) {
        g.set(x, y, faceZ, trimStone(x, y, faceZ), 'ashlar');
        if (y >= archCy + archR + 1 && y <= archCy + archR + 5) {
          g.set(x, y, keyZ, shadeColorHex(trimStone(x, y, keyZ), 1.04), 'ashlar');
        }
      }
    }
  }

  // Vault ribs underneath limestone arcade soffit
  for (const rz of [zBack + 2, 13, zFront - 2]) {
    for (let y = archCy; y <= archCy + archR; y += 1) {
      for (let x = pierLMax; x <= pierRMin; x += 1) {
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR - 1.5 && dist <= archR + 0.5) {
          g.set(x, y, rz, vaultStone(x, y, rz), 'ashlar');
        }
      }
    }
  }

  // 2. Heavy carved oak corbel brackets supporting the jettied upper story
  for (const cx of [3, 17, 30, 44, 58]) {
    addCorbelBracket(g, cx, cx + 2, 68, zFront, 6);
  }

  // 3. Jettied upper half-timbered story (y = 69..110, front projects to z = 29)
  const jZBack = 4;
  const jZFront = 29;

  // Heavy horizontal bressummer beam slab (y = 69..72)
  for (let y = 69; y <= 72; y += 1) {
    for (let z = jZBack - 1; z <= jZFront + 1; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const isEdge = y === 69 || y === 72 || z === jZFront + 1 || z === jZBack - 1;
        g.set(x, y, z, isEdge ? oakDark(x, y, z) : oakBeam(x, y, z), 'timber');
      }
    }
  }

  // Plaster shell walls with hollow interior gallery cavity (y = 73..109)
  for (let y = 73; y <= 109; y += 1) {
    for (let z = jZBack; z <= jZFront; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const onFront = z >= jZFront - 3;
        const onBack = z <= jZBack + 2;
        const onSide = x <= 2 || x >= W - 3;
        if (!onFront && !onBack && !onSide) continue;
        const isWeather = y <= 76 && hash2(x, z, 21) > 0.72;
        const col = isWeather ? shadeColorHex(plasterXY(x, y, z), 0.88) : (onSide ? plasterZY(x, y, z) : plasterXY(x, y, z));
        g.set(x, y, z, col, 'plaster');
      }
    }
  }
  // Subtle warm interior gallery ceiling sconce so leaded casements catch evening warmth
  g.box(29, 104, 16, 34, 108, 17, ironPaint, 'forged_metal');
  g.box(30, 102, 16, 33, 104, 17, 0xffd782, 'emissive_rune');

  // Exposed half-timber framing proud on front (+Z = 30), rear (+Z = 3), and party-wall returns
  for (const px0 of [0, 9, 29, 52, 61]) {
    const px1 = Math.min(W - 1, px0 + 2);
    for (let y = 73; y <= 109; y += 1) {
      for (let x = px0; x <= px1; x += 1) {
        g.set(x, y, jZFront + 1, oakBeam(x, y, jZFront + 1), 'timber');
        g.set(x, y, jZBack - 1, oakBeam(x, y, jZBack - 1), 'timber');
      }
    }
  }
  for (const ry of [79, 102, 108]) {
    for (let y = ry; y <= ry + 1; y += 1) {
      for (let x = 0; x < W; x += 1) {
        g.set(x, y, jZFront + 1, oakDark(x, y, jZFront + 1), 'timber');
        g.set(x, y, jZBack - 1, oakDark(x, y, jZBack - 1), 'timber');
      }
      for (let z = jZBack - 1; z <= jZFront + 1; z += 1) {
        g.set(0, y, z, oakDark(0, y, z), 'timber');
        g.set(W - 1, y, z, oakDark(W - 1, y, z), 'timber');
      }
    }
  }
  for (let i = 0; i <= 7; i += 1) {
    g.set(2 + i, 73 + i, jZFront + 1, oakDark(2 + i, 73 + i, jZFront + 1), 'timber');
    g.set(3 + i, 73 + i, jZFront + 1, oakDark(3 + i, 73 + i, jZFront + 1), 'timber');
    g.set(61 - i, 73 + i, jZFront + 1, oakDark(61 - i, 73 + i, jZFront + 1), 'timber');
    g.set(60 - i, 73 + i, jZFront + 1, oakDark(60 - i, 73 + i, jZFront + 1), 'timber');
    g.set(2 + i, 103 + Math.floor(i * 0.7), jZFront + 1, oakDark(2 + i, 103 + i, jZFront + 1), 'timber');
    g.set(61 - i, 103 + Math.floor(i * 0.7), jZFront + 1, oakDark(61 - i, 103 + i, jZFront + 1), 'timber');
  }
  for (let dy = 0; dy <= 21; dy += 1) {
    const y = 81 + dy;
    const t = dy / 21;
    const lx = Math.round(2 + t * 7);
    const rx = Math.round(61 - t * 7);
    g.set(lx, y, jZFront + 1, oakDark(lx, y, jZFront + 1), 'timber');
    if (lx + 1 <= 9) g.set(lx + 1, y, jZFront + 1, oakDark(lx + 1, y, jZFront + 1), 'timber');
    g.set(rx, y, jZFront + 1, oakDark(rx, y, jZFront + 1), 'timber');
    if (rx - 1 >= 54) g.set(rx - 1, y, jZFront + 1, oakDark(rx - 1, y, jZFront + 1), 'timber');
  }
  // Forged-iron tie-rod star anchors on central timber post
  for (const ay of [76, 105]) {
    g.set(30, ay, jZFront + 2, ironPaint(30, ay, jZFront + 2), 'forged_metal');
    g.set(31, ay, jZFront + 2, brassPaint(31, ay, jZFront + 2), 'brass');
  }

  // 4. Two recessed translucent leaded glazed casement windows with mullions & shutters
  addGlazedWindow(g, 13, 25, 82, 100, jZFront, jZFront - 3, 1);
  addGlazedWindow(g, 36, 48, 82, 100, jZFront, jZFront - 3, 1);
  addGlazedWindow(g, 20, 42, 84, 100, jZBack + 2, jZBack, -1);

  // 5. Pitched terracotta eaves roof (y = 110..122, pure vertical course parity)
  for (let x = 0; x < W; x += 1) {
    const isGableEnd = x <= 2 || x >= W - 3;
    for (let z = jZBack - 2; z <= jZFront + 4; z += 1) {
      if ((x % 6) < 2 && (z >= jZFront + 1 || z <= jZBack)) {
        g.set(x, 109, z, oakDark(x, 109, z), 'timber');
      }
      const distRidge = Math.abs(z - 17);
      const ry = Math.max(110, 121 - Math.floor(distRidge * 0.62));
      for (let y = 110; y <= ry; y += 1) {
        if (y === ry) {
          const tCol = ((y >> 1) & 1) === 0 ? tileRoofDark(x, y, z) : tileRoof(x, y, z);
          g.set(x, y, z, tCol, 'tile');
        } else if (isGableEnd && z >= jZBack && z <= jZFront) {
          const isKingPost = Math.abs(z - 17) <= 1;
          const isTieBeam = y === 110;
          if (isKingPost || isTieBeam || y === ry - 1) {
            g.set(x, y, z, oakDark(x, y, z), 'timber');
          } else {
            g.set(x, y, z, plasterZY(x, y, z), 'plaster');
          }
        } else if (y < ry - 1 && z >= jZBack + 1 && z <= jZFront - 1) {
          continue;
        } else {
          g.set(x, y, z, oakDark(x, y, z), 'timber');
        }
      }
    }
    g.set(x, 122, 17, tileRoof(x, 122, 17), 'tile');
    g.set(x, 122, 16, tileRoofDark(x, 122, 16), 'tile');
    g.set(x, 122, 18, tileRoofDark(x, 122, 18), 'tile');
  }

  // 6. Symmetrical wrought-iron bracket lanterns on lower stone piers (glass + emissive_rune)
  addWallLantern(g, 5, 47, zFront);
  addWallLantern(g, 58, 47, zFront);

  // 7. Mossy tufts at plinth corners and lower stone ledge
  for (let x = 2; x < W - 2; x += 6) {
    if (hash2(x, 68, 77) > 0.6) {
      g.set(x, 68, zFront, MOSS_PALETTE[Math.floor(hash2(x, 68, 13) * MOSS_PALETTE.length)], 'foliage');
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  const h = finish(id, g, effectiveOpts, {
    name,
    nameZh,
    category,
    subGroup,
    voxelSizeMeters,
    dryShell: true,
    spec,
    moduleMeta,
    frontageSpec,
    fluidContainers,
    fluidSources,
  });

  if (h && typeof h === 'object') {
    h.entryId = entryId;
    h.spec = spec;
    h.moduleMeta = moduleMeta;
    h.frontageSpec = frontageSpec;
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.object3D && typeof h.object3D === 'object') {
      h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    }
  }
  return h;
}

export const buildVisual = build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  spec,
  moduleMeta,
  frontageSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});

export default entry;
