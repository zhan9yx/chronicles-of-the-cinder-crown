/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_quicksand_goldmantis.js
 * Phase 5 Wave P5A20 - c8_end_part_quicksand_goldmantis (流沙金螳鎏金双镰爪素材 / Quicksand Goldmantis Part).
 * Hard-surface micro-voxel endgame monster material trophy sculpted at VS = 0.008m:
 * twin articulated sand-gold metallic chitin raptorial forelimbs with swept curved scythe blades
 * (forged_metal), dense inner serrated raptorial teeth, luminous amber-gold sand-crystal veins
 * (emissive_rune), hollowed blade fuller vents and buckle apertures carved via g.clear(), mounted
 * securely on a leather-strapped & bronze-buckled trophy cradle grounded at y = 0.
 * Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c8_end_part_quicksand_goldmantis';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 56;
const DIM_Z = 60;

const CX = 34;
const CZ = 30;

const SIZE_M = Object.freeze([0.5, 0.42, 0.44]);

export const spec = Object.freeze({
  id: entryId,
  name: '流沙金螳鎏金双镰爪素材',
  nameEn: 'Quicksand Goldmantis Part',
  category: 'small_prop',
  subCategory: 'endgame_monster_part',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_material', 'trophy', 'quicksand_goldmantis', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'endgame_monster_part',
  subcategory: 'quicksand_goldmantis_part',
  functionalSlotType: 'trophy_material',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_goldmantis_part_inspect',
      kind: 'inspect',
      role: 'inspect_monster_material',
      actionId: 'collect_or_inspect_part',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.6 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.2, z: 0.22 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.66 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_FORGED = 'brass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Seasoned desert-oak cradle & saddle leather straps (timber)
  woodDeep: 0x2b1d14,
  woodMid: 0x473020,
  woodLight: 0x63452e,
  leatherDark: 0x4d2a16,
  leatherMid: 0x734122,
  leatherStitch: 0x9c6238,

  // Forged desert-bronze buckles & sand-gold metallic mantis chitin (forged_metal)
  bronzeDeep: 0x422b14,
  bronzeMid: 0x7a5024,
  copperRed: 0xa64e24,
  sandGoldDark: 0x996d24,
  sandGoldMid: 0xc99636,
  sandGoldBright: 0xebb94f,
  sandGoldSpec: 0xffe494,

  // Ivory-gold inner raptorial saw-teeth
  toothBase: 0xd9a84e,
  toothTip: 0xfff3cc,

  // Amber-gold & crimson-gold sand-crystal veins (emissive_rune)
  amberDeep: 0xb45309,
  amberMid: 0xd97706,
  amberBright: 0xf59e0b,
  amberGlow: 0xfcd34d,
  amberCore: 0xfef9c3,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * Grounded desert-wood & leather-strapped bronze-buckled trophy rack cradle at y = 0..12.
 */
function buildLeatherBronzeCradle(g, isLod1, woodPaint, leatherPaint, bronzePaint) {
  // Two low splayed feet beams along Z at x = CX - 16 and x = CX + 16, joined by twin cross-rails
  for (const side of [-1, 1]) {
    const rx = CX + side * 16;
    for (let z = CZ - 15; z <= CZ + 15; z += 1) {
      const endTaper = Math.max(0, Math.abs(z - CZ) - 10) * 0.45;
      const topY = Math.round(7 - endTaper);
      for (let y = 0; y <= topY; y += 1) {
        const hw = y <= 1 ? 3 : 2;
        for (let dx = -hw; dx <= hw; dx += 1) {
          const px = rx + dx;
          const isCap = Math.abs(z - CZ) >= 14;
          setV(g, px, y, z, isCap ? bronzePaint(px, y, z) : woodPaint(px, y, z), isCap ? MAT_FORGED : MAT_SOLID);
        }
      }
    }
    // Hollow arched under-cut along the middle of each foot rail via g.clear()
    for (let z = CZ - 7; z <= CZ + 7; z += 1) {
      const archH = Math.round(2.4 * Math.cos(((z - CZ) / 7.5) * Math.PI * 0.5));
      for (let y = 0; y <= archH; y += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          clearV(g, rx + dx, y, z);
        }
      }
    }
  }

  // Twin cross-bars connecting the left and right cradle rails at z = CZ - 8 and z = CZ + 8
  for (const czBar of [CZ - 8, CZ + 8]) {
    for (let x = CX - 18; x <= CX + 18; x += 1) {
      for (let y = 2; y <= 6; y += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          const pz = czBar + dz;
          setV(g, x, y, pz, woodPaint(x, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Central contoured saddle-leather display pillow pad supporting the mantis forelimb joints (y = 3..10)
  for (let z = CZ - 10; z <= CZ + 10; z += 1) {
    for (let x = CX - 12; x <= CX + 12; x += 1) {
      const d = Math.hypot((x - CX) / 12.2, (z - CZ) / 10.2);
      if (d > 1.0) continue;
      const topY = Math.round(9.5 - d * d * 2.5);
      for (let y = 3; y <= topY; y += 1) {
        const isStitch = y === topY && d > 0.72 && ((x + z) & 1) === 0;
        setV(g, x, y, z, isStitch ? PAL.leatherStitch : leatherPaint(x, y, z), 'fur');
      }
    }
  }

  // Two riveted leather straps wrapping around the cradle with forged-bronze square buckle frames
  for (const side of [-1, 1]) {
    const sx = CX + side * 12;
    // Leather strap loop over the forelimb mounting saddle
    for (let y = 2; y <= 14; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const isBorder = Math.abs(dz) === 2;
        setV(g, sx + side * 4, y, CZ + dz, isBorder ? PAL.leatherDark : leatherPaint(sx, y, CZ + dz), 'fur');
        setV(g, sx - side * 4, y, CZ + dz, isBorder ? PAL.leatherDark : leatherPaint(sx, y, CZ + dz), 'fur');
      }
    }
    // Forged-bronze rectangular buckle frame on the front (+Z) face with genuinely hollowed aperture (g.clear)
    const bx = CX + side * 10;
    const by = 6;
    const bz = CZ + 11;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const isFrame = Math.abs(dx) >= 2 || Math.abs(dy) >= 2;
        if (isFrame) {
          setV(g, bx + dx, by + dy, bz, (dx === 0 || dy === 0) ? PAL.sandGoldBright : bronzePaint(bx + dx, by + dy, bz), MAT_FORGED);
        } else {
          clearV(g, bx + dx, by + dy, bz);
        }
      }
    }
    // Buckle prong pin
    setV(g, bx, by, bz, PAL.sandGoldSpec, MAT_FORGED);

    if (!isLod1) {
      // Brass strap rivets along the cradle rails
      for (const rz of [CZ - 12, CZ + 12]) {
        setV(g, CX + side * 16, 7, rz, PAL.sandGoldBright, MAT_FORGED);
      }
    }
  }

  // Center front bronze plaque with inlaid amber-gold sand crystal crest
  for (let y = 2; y <= 7; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const isGem = Math.abs(dx) <= 1 && y >= 4 && y <= 5;
      setV(g, CX + dx, y, CZ + 11, isGem ? PAL.amberGlow : bronzePaint(CX + dx, y, CZ + 11), isGem ? MAT_EMISSIVE : MAT_FORGED);
    }
  }
}

/**
 * Sculpt one articulated sand-gold mantis raptorial forelimb (armored femur + elbow spur + swept serrated scythe blade).
 */
function buildMantisScytheForelimb(g, side, isLod1, goldPaint, bronzePaint) {
  const zOffset = side < 0 ? -2 : 2; // Subtle asymmetric stagger for dynamic 3D layering

  // 1. Armored multi-faceted sand-gold femur resting in the cradle and angling up-rear to the elbow joint
  const femurSteps = 28;
  for (let i = 0; i <= femurSteps; i += 1) {
    const u = i / femurSteps;
    const fx = CX + side * (5.5 + u * 16.5);
    const fy = 8.5 + Math.sin(u * Math.PI * 0.7) * 5.2 + u * 12.0;
    const fz = CZ + zOffset - 2 - u * 12.0;
    const rx = 3.2 - u * 0.6 + Math.sin(u * Math.PI) * 1.1;
    const ry = 3.4 - u * 0.5 + Math.sin(u * Math.PI) * 1.3;
    const rz = 3.0 - u * 0.4;

    const x0 = Math.floor(fx - rx);
    const x1 = Math.ceil(fx + rx);
    const y0 = Math.floor(fy - ry);
    const y1 = Math.ceil(fy + ry);
    const z0 = Math.floor(fz - rz);
    const z1 = Math.ceil(fz + rz);

    for (let z = z0; z <= z1; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - fx) / rx;
          const dy = (y - fy) / ry;
          const dz = (z - fz) / rz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 1.0) continue;

          const isSegmentSeam = i % 6 === 0 && d2 > 0.65;
          const isAmberVein = Math.abs(dy - 0.15) < 0.24 && (side * dx > 0.55) && u > 0.12 && u < 0.88;
          if (isAmberVein) {
            setV(g, x, y, z, u > 0.5 ? PAL.amberGlow : PAL.amberBright, MAT_EMISSIVE);
          } else if (isSegmentSeam) {
            setV(g, x, y, z, PAL.copperRed, 'scale');
          } else if (dy > 0.45) {
            setV(g, x, y, z, PAL.sandGoldBright, 'scale');
          } else if (dy < -0.45) {
            setV(g, x, y, z, bronzePaint(x, y, z), 'scale');
          } else {
            setV(g, x, y, z, goldPaint(x, y, z), 'scale');
          }
        }
      }
    }
  }

  // Heavy articulated elbow carapace knuckle & backward-swept raptorial joint spur
  const elbowX = CX + side * 22;
  const elbowY = 23.5;
  const elbowZ = CZ + zOffset - 14;
  strand(
    g,
    [
      [elbowX, elbowY, elbowZ],
      [elbowX + side * 4.5, elbowY + 5.5, elbowZ - 4.5],
      [elbowX + side * 6.5, elbowY + 9.0, elbowZ - 6.5],
    ],
    PAL.sandGoldBright,
    1.1,
    'scale',
  );
  setV(g, elbowX + side * 2, elbowY + 2, elbowZ - 1, PAL.amberCore, MAT_EMISSIVE);

  // 2. Monumental swept curved sand-gold scythe blade arcing high from the elbow and hooking forward-inward
  const bladeSteps = 64;
  const spineTrack = [];
  for (let i = 0; i <= bladeSteps; i += 1) {
    const u = i / bladeSteps; // 0 = elbow hinge, 1 = needle scythe tip
    // Sweeping parabolic crescent arch: rises to y ~ 49 at u ~ 0.48, hooks sharply forward (+Z) and inward toward CX
    const bx = elbowX + side * (Math.sin(u * Math.PI * 0.72) * 5.2 - u * u * 16.5);
    const by = elbowY + Math.sin(u * Math.PI * 0.84) * 25.0 - u * u * 7.5;
    const bz = elbowZ + u * 35.0 + Math.sin(u * Math.PI) * 4.5;

    // Blade cross-section: wide near u=0.35 (chord ~ 7.5 voxels), tapering to razor point at u=1
    const chord = Math.max(0.85, (1 - Math.pow(u, 1.35)) * 7.6 * (0.45 + 0.55 * Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5)));
    const halfThick = Math.max(0.65, 2.2 * (1 - u * 0.72));
    spineTrack.push([bx, by, bz, chord, halfThick, u]);

    // Tangent approx in YZ plane to orient the blade chord perpendicular to the curve (pointing inward-downward)
    const uNext = Math.min(1, u + 0.02);
    const byNext = elbowY + Math.sin(uNext * Math.PI * 0.84) * 25.0 - uNext * uNext * 7.5;
    const bzNext = elbowZ + uNext * 35.0 + Math.sin(uNext * Math.PI) * 4.5;
    const ty = byNext - by;
    const tz = bzNext - bz;
    const tLen = Math.hypot(ty, tz) || 1;
    // Inward cutting-edge normal in YZ plane (pointing toward the inner concave curve)
    const ny = -tz / tLen;
    const nz = ty / tLen;

    const cSteps = Math.ceil(chord * 1.8);
    for (let ci = 0; ci <= cSteps; ci += 1) {
      const cNorm = ci / Math.max(1, cSteps); // 0 = thick dorsal spine, 1 = razor inner cutting edge
      const dist = cNorm * chord;
      const px0 = bx - side * dist * 0.16;
      const py0 = by + ny * dist;
      const pz0 = bz + nz * dist;

      // Cross-section tapers smoothly from thick spine (cNorm=0) to 1-voxel razor edge (cNorm=1)
      const localThick = halfThick * (1 - cNorm * 0.82);
      const tSpan = Math.ceil(localThick);

      for (let tx = -tSpan; tx <= tSpan; tx += 1) {
        const wx = px0 + tx;
        const wy = py0;
        const wz = pz0;

        const isDorsalSpine = cNorm < 0.22;
        const isRazorEdge = cNorm > 0.84;
        const isCrystalVein = cNorm >= 0.34 && cNorm <= 0.52 && Math.abs(tx) >= Math.max(0, tSpan - 1) && u > 0.08 && u < 0.90;

        if (isCrystalVein) {
          const vCol = (i % 7 === 0) ? PAL.amberCore : (cNorm < 0.43 ? PAL.amberGlow : PAL.amberBright);
          setV(g, wx, wy, wz, vCol, MAT_EMISSIVE);
        } else if (isRazorEdge) {
          setV(g, wx, wy, wz, u > 0.65 ? PAL.sandGoldSpec : PAL.sandGoldBright, 'scale');
        } else if (isDorsalSpine) {
          const ridgeCol = Math.abs(tx) === 0 ? PAL.copperRed : bronzePaint(wx, wy, wz);
          setV(g, wx, wy, wz, ridgeCol, 'scale');
        } else {
          setV(g, wx, wy, wz, goldPaint(wx, wy, wz), 'scale');
        }
      }
    }

    // 3. Dense serrated raptorial saw-teeth lining the inner concave cutting edge
    const toothPeriod = isLod1 ? 6 : 3;
    if (i >= 8 && i <= bladeSteps - 6 && i % toothPeriod === 0) {
      const toothLen = (i % 6 === 0 ? 3.2 : 2.1) * (1 - u * 0.45);
      for (let ti = 1; ti <= Math.ceil(toothLen); ti += 1) {
        const ex = bx - side * (chord + ti * 0.22);
        const ey = by + ny * (chord + ti);
        const ez = bz + nz * (chord + ti) - ti * 0.28;
        const tCol = ti >= Math.ceil(toothLen) ? PAL.toothTip : PAL.toothBase;
        setV(g, ex, ey, ez, tCol, 'scale');
      }
    }
  }

  // 4. Carve 3 genuine hollowed fuller vent slots along the mid-body of each scythe blade via g.clear()
  for (const slotCenter of [18, 28, 38]) {
    for (let k = -2; k <= 2; k += 1) {
      const idx = slotCenter + k;
      if (idx < 0 || idx >= spineTrack.length) continue;
      const [bx, by, bz, chord] = spineTrack[idx];
      const uNext = Math.min(1, idx / bladeSteps + 0.02);
      const byNext = elbowY + Math.sin(uNext * Math.PI * 0.84) * 25.0 - uNext * uNext * 7.5;
      const bzNext = elbowZ + uNext * 35.0 + Math.sin(uNext * Math.PI) * 4.5;
      const ty = byNext - by;
      const tz = bzNext - bz;
      const tLen = Math.hypot(ty, tz) || 1;
      const ny = -tz / tLen;
      const nz = ty / tLen;
      const sx = bx - side * (chord * 0.42) * 0.16;
      const sy = by + ny * (chord * 0.42);
      const sz = bz + nz * (chord * 0.42);
      for (let tx = -3; tx <= 3; tx += 1) {
        clearV(g, sx + tx, sy, sz);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const woodPaint = paint('timber', PAL.woodMid);
  const leatherPaint = paint('fur', PAL.leatherMid);
  const bronzePaint = paint('metal', PAL.bronzeMid);
  const goldPaint = paint('scale', PAL.sandGoldMid);

  buildLeatherBronzeCradle(g, isLod1, woodPaint, leatherPaint, bronzePaint);
  buildMantisScytheForelimb(g, -1, isLod1, goldPaint, bronzePaint);
  buildMantisScytheForelimb(g, 1, isLod1, goldPaint, bronzePaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
