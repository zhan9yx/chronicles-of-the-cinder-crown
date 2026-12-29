/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_astral_brass_compass.js
 * Phase 5 Wave P5A11 Craft - c8_art_astral_brass_compass (星象黄铜罗盘 / Astral Brass Compass).
 * High-precision hard-surface micro-voxel artisan hinged astronomical brass compass sculpted at
 * 1/120m (0.00833m) grain: engraved circular forged-brass case resting stably on y = 0 with a
 * recessed midnight-blue enamel celestial star-chart dial, 3D dual-headed red-copper & mithril-
 * silver compass needle on a jeweled central pivot (`kineticParts` oscillate on [0,1,0]), openwork
 * graduated azimuth ring with sighting notches and a hollow forged-brass carrying bail (`g.clear()`),
 * and a hinged brass lid opened at 105 deg revealing an engraved inner star-azimuth chart with a
 * luminous Polaris North Star jewel (`forged_metal` + `emissive_rune` + `glass`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c8_art_astral_brass_compass';
export const id = entryId;

const VS = 1 / 120; // 0.008333m per voxel
const DIM_X = 48;
const DIM_Y = 48;
const DIM_Z = 56;

const CX = 24;
const CZ = 30;

const SIZE_M = Object.freeze([0.2916, 0.35, 0.4]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'astral_compass_needle',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitudeRad: 0.16,
    speedRadPerSec: 1.35,
    pivot: Object.freeze([0, 0.0833, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'relic', 'astral_compass', 'brass_instrument', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  style: 'artisan_horology',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Forged engraved & polished brass casing, hinge, azimuth ring & bail (forged_metal)
  brassDark: 0x5c4119,
  bronzeTrim: 0x734b20,
  brassMid: 0x996d29,
  brassGold: 0xc99638,
  brassBright: 0xebca6e,

  // Deep midnight-blue enamel star dial & inner lid chart
  enamelDeep: 0x0f1a38,
  enamelMid: 0x1b2f61,
  enamelRoyal: 0x2a4a8f,
  enamelRim: 0x3b64b3,

  // Dual-headed red-copper (North) & mithril-silver (South) compass needle (forged_metal)
  copperDark: 0x7a2614,
  copperRed: 0xc44221,
  copperBright: 0xeb6a38,
  mithrilDark: 0x738294,
  mithrilMid: 0xb2c1d1,
  mithrilBright: 0xe6eff7,

  // Polaris North Star jewel & celestial degree markers (emissive_rune / glass)
  starWhite: 0xf8fafc,
  polarisCyan: 0x38bdf8,
  polarisDeep: 0x0284c7,
  amberStar: 0xfbbf24,
  goldGlow: 0xfef08a,

  // Inner dark ebony gasket lining
  ebonyInner: 0x1e181a,
});


function getOccupiedOffsets(g) {
  const vs = g.voxelSizeMeters;
  let minX = g.dimX, minY = g.dimY, minZ = g.dimZ;
  let maxX = -1, maxY = -1, maxZ = -1;
  const cells = g.cells;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (cells[base + x] === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  if (maxX < minX) return { offX: 0, offY: 0, offZ: 0 };
  return {
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function attachKineticChild(handle, nodeName, rootGrid, childGrid, pivotVox, lodLevel) {
  const rootOff = getOccupiedOffsets(rootGrid);
  const childOff = getOccupiedOffsets(childGrid);
  const vs = rootGrid.voxelSizeMeters;
  const px = pivotVox[0] * vs + rootOff.offX;
  const py = pivotVox[1] * vs + rootOff.offY;
  const pz = pivotVox[2] * vs + rootOff.offZ;
  const shiftX = (rootOff.offX - childOff.offX) - px;
  const shiftY = (rootOff.offY - childOff.offY) - py;
  const shiftZ = (rootOff.offZ - childOff.offZ) - pz;

  const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
  const buffers = rawBufs.map((b) => {
    const oldPos = b.positions;
    const shiftedPos = new Float32Array(oldPos.length);
    for (let i = 0; i < oldPos.length; i += 3) {
      shiftedPos[i] = oldPos[i] + shiftX;
      shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
      shiftedPos[i + 2] = oldPos[i + 2] + shiftZ;
    }
    return {
      ...b,
      positions: shiftedPos,
      name: b.materialKey || b.name || 'brass',
    };
  });

  const node = {
    isObject3D: true,
    type: 'Group',
    name: nodeName,
    isBone: true,
    position: { x: px, y: py, z: pz },
    pivot: [px, py, pz],
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(node);
  return handle;
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  const R_CASE = 16.5;

  // =========================================================================
  // 1. LOWER ENGRAVED BRASS COMPASS CASE & MIDNIGHT-BLUE ENAMEL STAR DIAL (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 9; y += 1) {
    // Stepped bevel at bottom (y=0..1) and flaring engraved rim (y=8..9)
    const rOuter = y === 0 ? R_CASE - 1.2 : (y === 1 ? R_CASE - 0.5 : (y >= 8 ? R_CASE + 0.8 : R_CASE));
    const rBox = Math.ceil(rOuter) + 1;

    for (let dz = -rBox; dz <= rBox; dz += 1) {
      for (let dx = -rBox; dx <= rBox; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const ang = Math.atan2(dz, dx);
        const isFlute = (Math.round(ang * 12) & 1) === 0;

        if (y <= 3) {
          // Solid heavy forged-brass lower hull
          const col = y === 0
            ? PAL.brassDark
            : (r > rOuter - 1.3 ? (isFlute ? PAL.brassGold : PAL.bronzeTrim) : PAL.brassMid);
          g.set(px, y, pz, col, 'brass');
        } else if (y === 4) {
          // Deep midnight-blue enamel celestial dial floor surrounded by brass wall
          if (r >= R_CASE - 2.3) {
            g.set(px, y, pz, isFlute ? PAL.brassGold : PAL.brassMid, 'brass');
          } else if (r >= R_CASE - 3.2) {
            g.set(px, y, pz, PAL.ebonyInner, 'timber');
          } else {
            // 8-point golden compass rose & concentric celestial circles inlaid in enamel
            const onCardinal = Math.abs(dx) === 0 || Math.abs(dz) === 0;
            const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0 && r < 10.5;
            const onRing = Math.abs(r - 11.2) < 0.65 || Math.abs(r - 6.8) < 0.6;
            const isStarPip = r > 3.5 && r < 12.2 && (((dx * 5 + dz * 9) & 15) === 0);

            if (dx === 0 && dz >= 10 && dz <= 12) {
              // Glowing Polaris North Star marker at +Z on the dial
              g.set(px, y, pz, dz === 11 ? PAL.starWhite : PAL.polarisCyan, 'emissive_rune');
            } else if (onCardinal && r <= 12.2) {
              g.set(px, y, pz, r > 9.5 ? PAL.amberStar : PAL.brassBright, r > 9.5 ? 'emissive_rune' : 'brass');
            } else if (onDiag || onRing) {
              g.set(px, y, pz, PAL.brassGold, 'brass');
            } else if (isStarPip) {
              g.set(px, y, pz, PAL.goldGlow, 'emissive_rune');
            } else {
              const eCol = r < 5.5
                ? PAL.enamelDeep
                : (((dx + dz) & 1) === 0 ? PAL.enamelMid : (r > 9.5 ? PAL.enamelRoyal : PAL.enamelDeep));
              g.set(px, y, pz, eCol, 'glaze');
            }
          }
        } else {
          // Upper cylindrical wall (y = 5..9) with hollowed interior dial chamber (g.clear())
          if (r >= R_CASE - 2.2) {
            const isBand = y === 6 || y === 9;
            const isTick = y === 9 && (Math.abs(Math.sin(ang * 12)) > 0.85);
            const col = isTick
              ? PAL.brassBright
              : (isBand ? (isFlute ? PAL.brassBright : PAL.brassGold) : (isFlute ? PAL.brassMid : PAL.bronzeTrim));
            g.set(px, y, pz, col, 'brass');
          } else {
            g.clear(px, y, pz);
          }
        }
      }
    }
  }

  // =========================================================================
  // 2. OPENWORK GRADUATED AZIMUTH RING & FRONT THUMB-LATCH CLASP (y = 9..11)
  // =========================================================================
  for (let y = 10; y <= 11; y += 1) {
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < R_CASE - 1.4 || r > R_CASE + 1.4) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const ang = Math.atan2(dz, dx);
        // Openwork sighting slots carved cleanly around the azimuth ring at y = 10
        const isPiercedSlot = y === 10 && r > R_CASE - 0.8 && r < R_CASE + 0.8 && (Math.abs(Math.sin(ang * 8)) < 0.42);
        if (isPiercedSlot) {
          g.clear(px, y, pz);
          continue;
        }
        const isCardinalStud = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        if (y === 11 && Math.abs(dx) <= 1 && dz > 14) {
          // Raised North Polaris bezel gem on the azimuth ring (+Z)
          g.set(px, y, pz, dx === 0 ? PAL.polarisCyan : PAL.brassBright, dx === 0 ? 'emissive_rune' : 'brass');
        } else {
          const col = isCardinalStud ? PAL.brassBright : (y === 11 ? PAL.brassGold : PAL.brassDark);
          g.set(px, y, pz, col, 'brass');
        }
      }
    }
  }

  // Front thumb-latch clasp button at +Z (z = CZ + 16..CZ + 19, y = 4..8)
  g.box(CX - 3, 4, CZ + 16, CX + 3, 8, CZ + 18, PAL.brassMid, 'brass');
  g.box(CX - 2, 5, CZ + 18, CX + 2, 7, CZ + 19, PAL.brassBright, 'brass');
  g.set(CX, 6, CZ + 19, PAL.amberStar, 'emissive_rune');

  // =========================================================================
  // 3. 3D DUAL-HEADED RED-COPPER & MITHRIL-SILVER COMPASS NEEDLE (y = 5..11)
  // =========================================================================
  // Turned central brass pivot column rising from the enamel dial
  for (let y = 5; y <= 10; y += 1) {
    const rPin = y <= 6 ? 2 : 1;
    for (let dz = -rPin; dz <= rPin; dz += 1) {
      for (let dx = -rPin; dx <= rPin; dx += 1) {
        if (Math.hypot(dx, dz) <= rPin + 0.2) {
          g.set(CX + dx, y, CZ + dz, y >= 9 ? PAL.brassBright : PAL.brassGold, 'brass');
        }
      }
    }
  }

  // Sculpted diamond-profile dual needle built in dedicated kinetic needleGrid (y = 8..10, z = CZ - 12..CZ + 12)
  const needleGrid = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  needleGrid.materialKeys = ['brass'];
  needleGrid._matIndexByKey = new Map([['brass', 1]]);
  // Oriented slightly at 12 deg to feel dynamically alive on its gimbal pivot
  const needleSteps = 26;
  for (let s = -needleSteps; s <= needleSteps; s += 1) {
    const u = s / needleSteps; // -1 = South mithril tip, +1 = North red-copper spearhead
    const dist = Math.abs(u);
    const halfW = Math.max(0.4, (1 - dist) * 2.6);
    const len = u * 12.2;
    const nx = len * Math.sin(0.2);
    const nz = len * Math.cos(0.2);
    const perpX = Math.cos(0.2);
    const perpZ = -Math.sin(0.2);

    const wSteps = Math.ceil(halfW * 2);
    for (let w = -wSteps; w <= wSteps; w += 1) {
      const wf = w / Math.max(1, wSteps);
      const px = Math.round(CX + nx + perpX * wf * halfW);
      const pz = Math.round(CZ + nz + perpZ * wf * halfW);
      const isSpine = Math.abs(wf) < 0.35;

      for (let y = 8; y <= (isSpine ? 10 : 9); y += 1) {
        if (!needleGrid.inBounds(px, y, pz)) continue;
        if (u >= 0) {
          // North needle half: gleaming red-copper spearhead
          const col = dist > 0.78
            ? PAL.copperBright
            : (y === 10 ? PAL.copperBright : (isSpine ? PAL.copperRed : PAL.copperDark));
          needleGrid.set(px, y, pz, col, 'brass');
        } else {
          // South needle half: forged mithril-silver counterweight tail
          const col = dist > 0.78
            ? PAL.mithrilBright
            : (y === 10 ? PAL.mithrilBright : (isSpine ? PAL.mithrilMid : PAL.mithrilDark));
          needleGrid.set(px, y, pz, col, 'brass');
        }
      }
    }
  }

  // Luminous Polaris sapphire cap-jewel atop the central needle pivot (y = 10..11)
  needleGrid.set(CX, 10, CZ, PAL.polarisCyan, 'glass');
  needleGrid.set(CX, 11, CZ, PAL.starWhite, 'emissive_rune');

  // =========================================================================
  // 4. REAR 3-KNUCKLE BARREL HINGE & HINGED LID OPENED AT 105 DEGREES
  // =========================================================================
  const zHinge = CZ - 16.5;
  const yHinge = 10.0;

  // Heavy forged-brass 3-knuckle barrel hinge at rear rim
  for (let dx = -6; dx <= 6; dx += 1) {
    const isKnuckle = Math.abs(dx) <= 1 || Math.abs(dx) >= 4;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) <= (isKnuckle ? 2.1 : 1.5)) {
          const px = CX + dx;
          const py = Math.round(yHinge) + dy;
          const pz = Math.round(zHinge) + dz;
          if (g.inBounds(px, py, pz)) {
            g.set(px, py, pz, isKnuckle ? PAL.brassBright : PAL.brassDark, 'brass');
          }
        }
      }
    }
  }

  // Hinged circular brass lid tilted open at 105 degrees (15 deg past vertical, leaning gently back)
  const lidRad = (105 * Math.PI) / 180;
  const dirY = Math.sin(lidRad); // ~0.9659 (upward)
  const dirZ = Math.cos(lidRad); // ~-0.2588 (leaning back)
  // Normal pointing into the lid's outer dome (away from inner face): (-dirZ, dirY) -> (0, +0.2588, -0.9659)
  const normY = -dirZ;
  const normZ = -dirY;
  const R_LID = 16.2;

  for (let du = 0; du <= 33; du += 0.5) {
    const lc = du - R_LID; // centered -R_LID .. +R_LID along lid diameter
    for (let dx = -17; dx <= 17; dx += 0.5) {
      const r = Math.hypot(dx, lc);
      if (r > R_LID) continue;

      const domeDepth = 1.6 + Math.pow(Math.max(0, 1 - (r / R_LID) * (r / R_LID)), 0.7) * 2.6;
      const isRim = r >= R_LID - 2.2;
      const onInnerRing = Math.abs(r - 11.0) < 0.75 || Math.abs(r - 6.0) < 0.7;
      const onInnerCross = (Math.abs(dx) < 0.75 || Math.abs(lc) < 0.75) && r < 12.2;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(lc)) < 0.7 && r < 10.0;
      const isPolarisGem = r < 2.1;

      for (let t = 0; t <= Math.ceil(domeDepth); t += 0.6) {
        const px = Math.round(CX + dx);
        const py = Math.round(yHinge + du * dirY + t * normY);
        const pz = Math.round(zHinge + du * dirZ + t * normZ);
        if (py < 0 || !g.inBounds(px, py, pz)) continue;

        if (t < 0.9) {
          // Inner lid face (facing forward +Z): recessed star-azimuth chart & Polaris jewel
          if (isRim) {
            const tick = (Math.round(Math.atan2(lc, dx) * 12) & 1) === 0;
            g.set(px, py, pz, tick ? PAL.brassBright : PAL.brassGold, 'brass');
          } else if (isPolarisGem) {
            const col = r < 0.9 ? PAL.starWhite : PAL.polarisCyan;
            g.set(px, py, pz, col, r < 1.3 ? 'emissive_rune' : 'glass');
          } else if (onInnerCross || onInnerRing || onDiag) {
            const isStarTip = onInnerCross && r > 9.5 && r < 11.8;
            g.set(px, py, pz, isStarTip ? PAL.amberStar : PAL.brassBright, isStarTip ? 'emissive_rune' : 'brass');
          } else {
            const isStar = r > 3.2 && r < 12.8 && (((Math.round(dx) * 7 + Math.round(lc) * 11) & 31) === 0);
            if (isStar) {
              g.set(px, py, pz, PAL.goldGlow, 'emissive_rune');
            } else {
              g.set(px, py, pz, ((Math.round(dx) + Math.round(lc)) & 1) === 0 ? PAL.enamelMid : PAL.enamelDeep, 'glaze');
            }
          }
        } else if (t >= domeDepth - 0.8) {
          // Outer domed brass lid cover: concentric engraved astrolabe rings & central sun boss
          if (r < 3.2) {
            g.set(px, py, pz, r < 1.6 ? PAL.amberStar : PAL.brassBright, r < 1.6 ? 'emissive_rune' : 'brass');
          } else if (Math.abs(r - 12.5) < 1.0 || Math.abs(r - 7.5) < 0.9 || onInnerCross) {
            g.set(px, py, pz, PAL.brassBright, 'brass');
          } else {
            g.set(px, py, pz, ((Math.round(dx) + Math.round(lc)) & 2) === 0 ? PAL.brassGold : PAL.bronzeTrim, 'brass');
          }
        } else {
          g.set(px, py, pz, PAL.brassDark, 'brass');
        }
      }
    }
  }

  // =========================================================================
  // 5. FORGED-BRASS CARRYING BAIL / SUSPENSION RING (Rear -Z, hollow via g.clear())
  // =========================================================================
  // Crown stem extending behind the rear hinge at z = CZ - 18..CZ - 21, y = 4..8
  g.box(CX - 2, 4, CZ - 20, CX + 2, 8, CZ - 16, PAL.brassMid, 'brass');
  // Hollow circular forged-brass carrying bail ring resting cleanly in the XZ/YZ plane (y = 2..7)
  const bailCenterZ = CZ - 23;
  const bailY = 4;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx / 4.8, dz / 3.8);
      const px = CX + dx;
      const pz = bailCenterZ + dz;
      if (!g.inBounds(px, bailY, pz)) continue;
      if (r >= 0.62 && r <= 1.05) {
        for (let dy = -1; dy <= 1; dy += 1) {
          const py = bailY + dy;
          if (py >= 0 && g.inBounds(px, py, pz)) {
            const col = dy === 1 ? PAL.brassBright : (dy === 0 ? PAL.brassGold : PAL.brassDark);
            g.set(px, py, pz, col, 'brass');
          }
        }
      } else if (r < 0.62) {
        for (let dy = -1; dy <= 1; dy += 1) {
          if (bailY + dy >= 0) g.clear(px, bailY + dy, pz);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(needleGrid, 'astral_compass_needle');
  const handle = finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
  return attachKineticChild(handle, 'astral_compass_needle', g, needleGrid, [CX + 0.5, 9.5, CZ + 0.5], ctx?.lodLevel ?? 0);
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '星象黄铜罗盘',
  nameEn: 'Astral Brass Compass',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
  kineticParts,
});

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
