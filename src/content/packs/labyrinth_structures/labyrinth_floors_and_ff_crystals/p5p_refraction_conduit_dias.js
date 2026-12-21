/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_refraction_conduit_dias.js
 * Phase 5 Wave P5A02 Craft - c6_lab_refraction_conduit_dias (折射导能基台 / Refraction Conduit Dais).
 * Hard-surface micro-voxel labyrinth optical refraction dais sculpted at 0.02m (1/50m) grain:
 * three-tier stepped circular carved stone dais with glowing cyan conduit risers, tabletop inlaid
 * with concentric copper & brass energy-conduit ring tracks (`metallic_forged`) and rune grooves
 * (`emissive_rune`), three-legged arched forged-brass universal gimbal cradle with toothed meridian
 * elevation arc and forward condenser lens bezel, and a tall faceted white-cyan crystal refractive
 * prism (`translucent_crystal` + `emissive_rune`) with slow Y-axis rotation (`kineticParts`).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_refraction_conduit_dias';
export const id = entryId;

const VS = 0.02; // 1/50m per voxel
const DIM_X = 60;
const DIM_Y = 92;
const DIM_Z = 60;

const CX = 30;
const CZ = 30;

const SIZE_M = Object.freeze([1.1, 1.78, 1.1]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'refraction_prism_gimbal',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 0.3,
    pivot: Object.freeze([0, 1.24, 0]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'relic',
  style: 'labyrinth_refraction',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'rotate_prism_front',
      role: 'rotate_prism_dais',
      actionId: 'align_refraction_beam',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.08 }),
        facingDeg: 180,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.56, z: 0.54 }),
        facingDeg: 180,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.2 }),
        facingDeg: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['labyrinth', 'mana_crystal', 'refraction_prism', 'light_puzzle', 'dais']),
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
    ]),
  }),
});

const PAL = Object.freeze({
  // Three-tier stepped circular granite & marble-slate stone dais
  graniteDeep: 0x252936,
  graniteMid: 0x3b4154,
  slateMid: 0x555d73,
  marbleLight: 0x818ba3,

  // Forged dark iron hubs & tension rings (metallic_forged)
  ironDark: 0x222630,
  ironMid: 0x3b4252,

  // Inlaid copper conduit ring tracks (metallic_forged)
  copperDark: 0x7a4224,
  copperMid: 0xb56538,
  copperBright: 0xd98652,

  // Forged brass tripod gimbal, elevation arc & bezel (metallic_forged)
  bronzeDark: 0x63481a,
  brassMid: 0xc29238,
  brassBright: 0xe3b854,
  giltBright: 0xf7dc86,

  // Faceted refractive crystal prism & luminous mana conduit runes
  azureDeep: 0x0369a1,
  azureMid: 0x0ea5e9,
  iceCyan: 0x38bdf8,
  iceBright: 0x93dcfb,
  crystalWhite: 0xe0f2fe,
  whiteGlow: 0xf8fdff,
});

function paintBrush(g, fx, fy, fz, rad, color, mat = 1) {
  const r = Math.ceil(rad);
  const r2 = rad * rad;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy + dz * dz > r2) continue;
        const x = Math.round(fx) + dx;
        const y = Math.round(fy) + dy;
        const z = Math.round(fz) + dz;
        if (g.inBounds(x, y, z)) {
          g.set(x, y, z, color, mat);
        }
      }
    }
  }
}

function sweepCurve(g, pts, rStart, rEnd, colorFn, mat = 'metallic_forged', steps = 32) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = rStart * (1 - u) + rEnd * u;
    const col = typeof colorFn === 'function' ? colorFn(s, u) : colorFn;
    paintBrush(g, x, y, z, rad, col, mat);
  }
}

function paintCircularTier(g, y0, y1, r, colorFn, mat = 1) {
  const ri = Math.ceil(r);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = typeof colorFn === 'function' ? colorFn(dx, y, dz, d) : colorFn;
        g.set(CX + dx, y, CZ + dz, col, mat);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // =========================================================================
  // 1. THREE-TIER STEPPED CIRCULAR CARVED STONE DAIS (y = 0..24, minY = 0)
  // =========================================================================
  // Tier 1: Wide grounded dark granite circular plinth (y = 0..6, r = 27.5)
  paintCircularTier(g, 0, 6, 27.5, (dx, y, dz, d) => {
    if (y === 0) return PAL.graniteDeep;
    if (y === 6 && d > 26.0) return PAL.marbleLight;
    const seg = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 6));
    return ((seg + y) & 1) === 0 ? PAL.graniteMid : PAL.graniteDeep;
  }, 1);
  // Hammered copper-bronze step trim ring around Tier 1 rim (y = 6)
  for (let deg = 0; deg < 360; deg += 2) {
    const th = (deg * Math.PI) / 180;
    const px = Math.round(CX + 26.8 * Math.cos(th));
    const pz = Math.round(CZ + 26.8 * Math.sin(th));
    g.set(px, 6, pz, deg % 30 === 0 ? PAL.brassBright : PAL.copperMid, 'metallic_forged');
  }

  // Tier 2: Stepped slate-marble circular dais (y = 7..14, r = 22.5)
  paintCircularTier(g, 7, 14, 22.5, (dx, y, dz, d) => {
    if (y === 14 && d > 21.0) return PAL.marbleLight;
    if (y === 7) return PAL.graniteDeep;
    return d > 20.5 ? PAL.slateMid : PAL.graniteMid;
  }, 1);

  // Tier 3: Fluted upper circular stone drum & flared cornice (y = 15..24, r = 18.2..19.5)
  for (let y = 15; y <= 24; y += 1) {
    const r = y >= 22 ? 19.5 : (y === 19 || y === 20 ? 18.8 : 18.0);
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y === 19 || y === 20) {
          // Dark forged iron reinforcing belly band
          g.set(CX + dx, y, CZ + dz, d > 17.8 ? PAL.ironMid : PAL.ironDark, 'metallic_forged');
          continue;
        }
        // Subtle vertical stone flutes around the drum exterior
        if (y >= 16 && y <= 21 && d > 17.0) {
          const angDeg = Math.round(((Math.atan2(dz, dx) + Math.PI) * 180) / Math.PI);
          if (angDeg % 15 < 4) continue;
        }
        const col = y >= 22 && d > 18.0 ? PAL.marbleLight : (d > 16.5 ? PAL.slateMid : PAL.graniteMid);
        g.set(CX + dx, y, CZ + dz, col, 1);
      }
    }
  }

  // 6 Radial glowing cyan mana conduit channels climbing Tiers 1 & 2 into the upper drum
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3 + Math.PI / 6;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let r = 18; r <= 27; r += 0.6) {
      const y = r > 22.5 ? 6 : 14;
      const px = Math.round(CX + ca * r);
      const pz = Math.round(CZ + sa * r);
      g.set(px, y, pz, PAL.iceCyan, 'emissive_rune');
    }
    for (let y = 7; y <= 14; y += 1) {
      const px = Math.round(CX + ca * 22.2);
      const pz = Math.round(CZ + sa * 22.2);
      g.set(px, y, pz, y % 2 === 0 ? PAL.iceBright : PAL.azureMid, 'emissive_rune');
    }
  }

  // =========================================================================
  // 2. INLAID COPPER & BRASS ENERGY-CONDUIT RING TRACKS ON TABLETOP (y = 24..26)
  // =========================================================================
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 19.2) continue;
      if (d >= 15.6 && d <= 18.4) {
        // Outer warm-copper energy conduit track (metallic_forged)
        const col = d > 17.6 ? PAL.copperDark : (d > 16.4 ? PAL.copperBright : PAL.copperMid);
        g.box(CX + dx, 24, CZ + dz, CX + dx, 25, CZ + dz, col, 'metallic_forged');
      } else if (d >= 12.2 && d <= 14.0) {
        // Recessed glowing cyan mana conduit ring groove (emissive_rune)
        g.set(CX + dx, 24, CZ + dz, d > 12.8 && d < 13.4 ? PAL.whiteGlow : PAL.iceCyan, 'emissive_rune');
      } else if (d >= 8.4 && d <= 10.6) {
        // Inner forged-brass azimuth turntable rail
        const col = d > 9.6 ? PAL.brassBright : PAL.brassMid;
        g.box(CX + dx, 24, CZ + dz, CX + dx, 25, CZ + dz, col, 'metallic_forged');
      } else if (d <= 4.8) {
        // Central dark-iron emitter hub with glowing core
        if (d <= 2.2) {
          g.box(CX + dx, 24, CZ + dz, CX + dx, 25, CZ + dz, d < 1.2 ? PAL.whiteGlow : PAL.iceBright, 'emissive_rune');
        } else {
          g.box(CX + dx, 24, CZ + dz, CX + dx, 25, CZ + dz, d > 3.8 ? PAL.brassMid : PAL.ironMid, 'metallic_forged');
        }
      } else {
        g.set(CX + dx, 24, CZ + dz, PAL.graniteDeep, 1);
      }
    }
  }
  // 8 Graduated brass degree-lock pins around the outer copper track
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const px = Math.round(CX + Math.cos(ang) * 17.0);
    const pz = Math.round(CZ + Math.sin(ang) * 17.0);
    g.box(px - 1, 25, pz - 1, px + 1, 27, pz + 1, k % 2 === 0 ? PAL.giltBright : PAL.brassMid, 'metallic_forged');
    if (k % 2 === 0) {
      g.set(px, 28, pz, PAL.iceCyan, 'emissive_rune');
    }
  }

  // =========================================================================
  // 3. THREE-LEGGED FORGED-BRASS UNIVERSAL GIMBAL CRADLE (y = 25..74)
  // =========================================================================
  const CY = 60; // Center of gimbal & crystal prism (1.20m)
  const GIMBAL_R = 15.2;
  const tripodAngles = [Math.PI * 0.5, Math.PI * 0.5 + (2 * Math.PI) / 3, Math.PI * 0.5 + (4 * Math.PI) / 3];

  for (const ang of tripodAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    // Copper-and-brass clamping foot shoe anchored onto conduit track
    const fx = Math.round(CX + ca * 14.5);
    const fz = Math.round(CZ + sa * 14.5);
    g.box(fx - 2, 24, fz - 2, fx + 2, 27, fz + 2, PAL.copperDark, 'metallic_forged');
    g.box(fx - 1, 27, fz - 1, fx + 1, 29, fz + 1, PAL.brassBright, 'metallic_forged');

    // Radial glowing rune conduit feeding from central hub to each tripod foot
    for (let r = 3; r <= 14; r += 0.7) {
      g.set(Math.round(CX + ca * r), 25, Math.round(CZ + sa * r), PAL.iceCyan, 'emissive_rune');
    }

    // Sweeping arched forged-brass tripod gimbal leg rising to equatorial gimbal ring
    sweepCurve(
      g,
      [
        [CX + ca * 14.5, 27, CZ + sa * 14.5],
        [CX + ca * 17.6, 38, CZ + sa * 17.6],
        [CX + ca * 17.8, 50, CZ + sa * 17.8],
        [CX + ca * GIMBAL_R, CY, CZ + sa * GIMBAL_R],
      ],
      1.75,
      1.55,
      (s) => (s % 4 === 0 ? PAL.giltBright : (s % 2 === 0 ? PAL.brassBright : PAL.brassMid)),
      'metallic_forged',
      30
    );

    // Inner bronze brace strut creating an openwork triangular tripod truss
    sweepCurve(
      g,
      [
        [CX + ca * 9.5, 25, CZ + sa * 9.5],
        [CX + ca * 13.5, 36, CZ + sa * 13.5],
        [CX + ca * 17.0, 46, CZ + sa * 17.0],
      ],
      1.1,
      1.05,
      (s) => (s % 3 === 0 ? PAL.copperBright : PAL.bronzeDark),
      'metallic_forged',
      20
    );

    // Glowing cyan energy inlay along the outer knee of each gimbal leg
    const kx = Math.round(CX + ca * 18.2);
    const kz = Math.round(CZ + sa * 18.2);
    g.box(kx, 42, kz, kx, 47, kz, PAL.iceBright, 'emissive_rune');

    // Bolted bronze-and-gilt gimbal pivot housing at y = CY
    const jx = Math.round(CX + ca * GIMBAL_R);
    const jz = Math.round(CZ + sa * GIMBAL_R);
    g.box(jx - 2, CY - 2, jz - 2, jx + 2, CY + 2, jz + 2, PAL.bronzeDark, 'metallic_forged');
    g.box(jx - 1, CY - 1, jz - 1, jx + 1, CY + 1, jz + 1, PAL.giltBright, 'metallic_forged');
  }

  // Equatorial Forged-Brass Universal Gimbal Ring (r = 15.2, y = CY)
  for (let deg = 0; deg < 360; deg += 3) {
    const th = (deg * Math.PI) / 180;
    const rx = CX + GIMBAL_R * Math.cos(th);
    const rz = CZ + GIMBAL_R * Math.sin(th);
    const isGrad = deg % 15 === 0;
    paintBrush(g, rx, CY, rz, isGrad ? 1.55 : 1.3, isGrad ? PAL.giltBright : PAL.brassMid, 'metallic_forged');
  }

  // Central Forged-Brass & Iron Conduit Spindle rising from tabletop hub into prism base (y = 25..44)
  for (let y = 25; y <= 44; y += 1) {
    const rad = y <= 28 ? 3.5 : (y >= 40 ? 4.4 : 2.2);
    const ri = Math.ceil(rad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz > rad * rad) continue;
        const isRing = y === 31 || y === 36 || y === 42;
        const col = isRing ? PAL.giltBright : (y >= 40 ? PAL.brassBright : (y % 2 === 0 ? PAL.copperMid : PAL.ironMid));
        g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // Vertical Toothed Elevation Meridian Arc (YZ-plane semi-ring cradling the prism)
  for (let deg = -75; deg <= 75; deg += 4) {
    const th = (deg * Math.PI) / 180;
    const rx = CX - 13.8 * Math.cos(th);
    const ry = CY + 14.5 * Math.sin(th);
    const isTooth = deg % 12 === 0;
    paintBrush(g, rx, ry, CZ, isTooth ? 1.45 : 1.15, isTooth ? PAL.giltBright : PAL.copperMid, 'metallic_forged');
  }
  // Cross-axle pins anchoring the prism waist directly to the equatorial gimbal ring
  g.box(CX - 15, CY, CZ, CX + 15, CY, CZ, PAL.brassBright, 'metallic_forged');
  g.box(CX, CY, CZ - 15, CX, CY, CZ + 15, PAL.bronzeDark, 'metallic_forged');

  // Forward Condenser Focusing Lens Ring on the front (+Z) of the gimbal ring
  const LENS_Z = CZ + 15;
  for (let deg = 0; deg < 360; deg += 12) {
    const th = (deg * Math.PI) / 180;
    const lx = CX + 5.6 * Math.cos(th);
    const ly = CY + 5.6 * Math.sin(th);
    paintBrush(g, lx, ly, LENS_Z, 1.15, deg % 45 === 0 ? PAL.giltBright : PAL.brassBright, 'metallic_forged');
  }
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 4.4) continue;
      if (r <= 1.8) {
        g.set(CX + dx, CY + dy, LENS_Z, PAL.whiteGlow, 'emissive_rune');
      } else {
        g.set(CX + dx, CY + dy, LENS_Z, r < 3.2 ? PAL.crystalWhite : PAL.iceCyan, 'translucent_crystal');
      }
    }
  }

  // =========================================================================
  // 4. TALL FACETED MULTI-ANGLE REFRACTIVE CRYSTAL PRISM (y = 42..88)
  // =========================================================================
  for (let y = 42; y <= 88; y += 1) {
    let rad;
    if (y < 60) {
      // Lower tapered crystal pyramid rising from brass spindle cup
      rad = 3.2 + ((y - 42) / 18) * 6.4;
    } else if (y <= 64) {
      // Broad prismatic waist
      rad = 9.6;
    } else {
      // Tall soaring faceted upper crystal spire tapering to sharp optical apex at y = 88
      rad = Math.max(0.8, 9.6 * (1 - (y - 64) / 24.5));
    }

    const ri = Math.ceil(rad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        // Crisp 8-faceted octagonal prism cross-section
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;

        // Equatorial gilt-brass prism mounting bezel (y = 59..61 on outer rim)
        if (y >= 59 && y <= 61 && oct >= rad - 1.2) {
          g.set(CX + dx, y, CZ + dz, y === 60 ? PAL.giltBright : PAL.brassMid, 'metallic_forged');
          continue;
        }

        // Intense luminous white-cyan optical refraction core along central axis
        const innerR = Math.hypot(dx, dz);
        if (innerR <= Math.max(1.2, rad * 0.34) && y >= 47 && y <= 83) {
          const coreCol = innerR < 1.6 || (y >= 57 && y <= 65) ? PAL.whiteGlow : PAL.iceBright;
          g.set(CX + dx, y, CZ + dz, coreCol, 'emissive_rune');
          continue;
        }

        // Multi-angle faceted translucent refractive crystal faces
        const isRidge = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.8 || dx === 0 || dz === 0;
        let col;
        if (isRidge && oct >= rad - 1.4) {
          col = PAL.crystalWhite;
        } else if (y >= 74) {
          col = (dx + dz) >= 0 ? PAL.crystalWhite : PAL.iceBright;
        } else if (dx + dz > 1) {
          col = PAL.iceBright;
        } else if (dx - dz > 1) {
          col = PAL.iceCyan;
        } else if (y < 54) {
          col = PAL.azureDeep;
        } else {
          col = PAL.azureMid;
        }
        g.set(CX + dx, y, CZ + dz, col, 'translucent_crystal');
      }
    }
  }

  // Luminous prism apex cap (y = 88)
  g.set(CX, 88, CZ, PAL.whiteGlow, 'emissive_rune');

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  const handle = finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
  const prismG = grid(6, 6, 6, VS);
  prismG.box(1, 1, 1, 4, 4, 4, PAL.giltBright, 'metallic_forged');
  attachKineticNode(handle, 'refraction_prism_gimbal', prismG, [0, 1.24, 0], ctx?.lodLevel >= 1 ? 2 : 1, 'metallic_forged');
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '折射导能基台',
  nameEn: 'Refraction Conduit Dais',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
  kineticParts,
});

function attachKineticNode(handle, name, subGrid, pos, lodStep = 1, fallbackMat = 'brass') {
  const m = subGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const buffers = m.buffers.map((b) => ({
    ...b,
    name: b.materialKey || b.name || fallbackMat,
    materialKey: b.materialKey || fallbackMat,
  }));
  const child = {
    isObject3D: true,
    type: 'Group',
    name,
    position: { x: pos[0], y: pos[1], z: pos[2] },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (handle?.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(child);
  }
  let cv = 0;
  let cd = 0;
  for (const buf of buffers) {
    const p = buf?.positions;
    if (p && p.length > 0) { cv += Math.floor(p.length / 3); cd += 1; }
  }
  if (handle?.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }
  return handle;
}
