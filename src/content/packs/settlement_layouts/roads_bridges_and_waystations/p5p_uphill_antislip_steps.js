/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_uphill_antislip_steps.js
 * Phase 5 Wave P5A34 Craft - c10_rdw_uphill_antislip_steps (坡道防滑石木阶梯 / Uphill Antislip Steps).
 * High-precision hard-surface micro-voxel trail stairway sculpted at 0.035m grain:
 * five ascending blue-grey granite steps with recessed transverse anti-slip chisel grooves,
 * flanked by stepped ashlar stone retaining curbs with a carved drainage notch (`g.clear()`),
 * each step lip fitted with a heavy beveled oak anti-slip nosing beam pinned by forged-iron cleat
 * spikes (`metallic_forged`), and a right-hand balustrade of three cedar posts with hollowed iron
 * eyelets (`g.clear()`) supporting a sculpted solid twisted-hemp rope handrail and lower timber
 * guard bar (pure solid hard-surface micro-voxels), grounded stably at y = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_uphill_antislip_steps';
export const id = entryId;

const VS = 0.035; // 3.5cm per voxel
const DIM_X = 64;
const DIM_Y = 58;
const DIM_Z = 76;

const SIZE_M = Object.freeze([2.03, 1.855, 2.345]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'steps_condition_inspect',
      kind: 'clue',
      socket: 'inspect_bottom_step',
      at: Object.freeze([0, 0.35, 1.05]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'road_bridge',
  style: 'uphill_antislip_steps',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_bottom_step',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.65 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.75 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Compacted embankment base & mortar joints (packed_earth)
  fillDark: 0x3b3630,
  fillGravel: 0x595148,
  mortarAsh: 0x8f8a80,

  // Blue-grey granite step slabs & side retaining curbs (stone_rough)
  graniteVoid: 0x2e3640,
  graniteDark: 0x47525e,
  graniteMid: 0x627080,
  graniteLight: 0x8291a1,
  graniteTop: 0xa6b5c4,

  // Heavy oak anti-slip nosing strips & handrail timber posts (timber_oak)
  oakDeep: 0x362114,
  oakDark: 0x52331f,
  oakMid: 0x734b2e,
  oakWorn: 0x9c6e46,

  // Sculpted solid twisted-hemp rope handrail (rope_hemp)
  ropeDeep: 0x755c38,
  ropeMid: 0x9e8050,
  ropeTan: 0xc2a26b,
  ropePale: 0xdec492,

  // Forged-iron cleat spikes, post brackets & guide eyelets (metallic_forged)
  ironVoid: 0x1d2026,
  ironDark: 0x363d47,
  ironSteel: 0x646f7d,
  ironHighlight: 0x9daab8,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'stone_rough') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

/**
 * Five ascending granite steps (step 0 at front +Z, step 4 at rear -Z),
 * each 13 voxels deep in Z and rising 5 voxels in Y, with recessed anti-slip chisel grooves,
 * heavy oak nosing beams, and forged-iron cleat spikes.
 */
function buildSteppedGraniteAndOakTreads(g) {
  const xMin = 10;
  const xMax = 53;

  for (let step = 0; step < 5; step++) {
    // Step 0: z = 58..70, topY = 5
    // Step 1: z = 45..57, topY = 10
    // Step 2: z = 32..44, topY = 15
    // Step 3: z = 19..31, topY = 20
    // Step 4: z = 6..18,  topY = 25
    const zEnd = 70 - step * 13;
    const zStart = zEnd - 12;
    const topY = (step + 1) * 5;

    for (let z = zStart; z <= zEnd; z++) {
      const localZ = zEnd - z; // 0 = front nosing lip, 12 = back of tread
      for (let x = xMin; x <= xMax; x++) {
        const slabJoint = (x === 24 || x === 39) && localZ >= 3;

        // Solid embankment masonry foundation from y = 0 up to topY
        for (let y = 0; y <= topY; y++) {
          const n = hash3(x, y, z);

          // Heavy oak anti-slip nosing beam along the front leading lip (localZ = 0..2, y = topY - 2 .. topY)
          if (localZ <= 2 && y >= topY - 2) {
            // Four forged-iron cleat spikes & strap anchors clamping the oak nosing to the granite step
            const isCleatX = x === 15 || x === 26 || x === 37 || x === 48;
            if (isCleatX && (y === topY || localZ === 0)) {
              const col = y === topY && localZ === 1
                ? PAL.ironHighlight
                : localZ === 0
                  ? PAL.ironDark
                  : PAL.ironSteel;
              setMat(g, x, y, z, col, 'metallic_forged');
            } else {
              // Beveled oak nosing lip
              if (localZ === 0 && y === topY && (x === xMin || x === xMax)) continue;
              const col = y === topY
                ? (localZ === 1 ? PAL.oakWorn : PAL.oakMid)
                : localZ === 0
                  ? PAL.oakDark
                  : PAL.oakDeep;
              setMat(g, x, y, z, col, 'stone_rough');
            }
            continue;
          }

          // Top granite walking tread (y = topY, localZ = 3..12)
          if (y === topY) {
            // Three recessed transverse anti-slip chisel grooves across the granite tread
            const isAntiSlipGroove = (localZ === 5 || localZ === 8 || localZ === 11) && x > xMin + 1 && x < xMax - 1;
            if (isAntiSlipGroove) {
              setMat(g, x, y, z, PAL.graniteDark, 'stone_rough');
            } else if (slabJoint) {
              setMat(g, x, y, z, PAL.mortarAsh, 'stone_ashlar');
            } else {
              const col = n > 0.65 ? PAL.graniteTop : n > 0.25 ? PAL.graniteLight : PAL.graniteMid;
              setMat(g, x, y, z, col, 'stone_rough');
            }
            continue;
          }

          // Rear retaining wall ashlar masonry face on step 4 (z = zStart)
          if (step === 4 && z === zStart) {
            const course = Math.floor(y / 4);
            const isCourseJoint = y > 0 && y < topY && y % 4 === 0;
            const stagger = (course % 2) * 4;
            const isBlockJoint = y > 0 && y < topY && ((x + stagger) % 8 === 0);
            let col;
            if (y === 0) col = PAL.graniteVoid;
            else if (isCourseJoint || isBlockJoint) col = PAL.mortarAsh;
            else col = n > 0.65 ? PAL.graniteLight : n > 0.25 ? PAL.graniteMid : PAL.graniteDark;
            setMat(g, x, y, z, col, (isCourseJoint || isBlockJoint) ? 'stone_ashlar' : 'stone_rough');
            continue;
          }

          // Granite riser face (localZ = 0, y < topY - 2) & compacted stone embankment core
          if (localZ === 0 && y >= topY - 5) {
            const col = n > 0.6 ? PAL.graniteMid : n > 0.25 ? PAL.graniteDark : PAL.graniteVoid;
            setMat(g, x, y, z, col, 'stone_rough');
          } else {
            const col = y === 0
              ? PAL.fillDark
              : n > 0.6
                ? PAL.fillGravel
                : PAL.fillDark;
            setMat(g, x, y, z, col, 'stone_rough');
          }
        }
      }
    }
  }

  // Dressed rear ashlar cap course at z = 5 aligning cleanly with side curb backs
  for (let x = xMin; x <= xMax; x++) {
    for (let y = 0; y <= 25; y++) {
      const n = hash3(x, y, 5);
      const course = Math.floor(y / 4);
      const isCourseJoint = y > 0 && y < 25 && y % 4 === 0;
      const stagger = (course % 2) * 4;
      const isBlockJoint = y > 0 && y < 25 && ((x + stagger) % 8 === 0);
      if (isCourseJoint || isBlockJoint) {
        // Subtle 1-voxel recessed mortar joints letting z=6 mortar ash show through
        continue;
      }
      const col = y === 0
        ? PAL.graniteVoid
        : y === 25
          ? (n > 0.5 ? PAL.graniteTop : PAL.graniteLight)
          : (n > 0.62 ? PAL.graniteLight : n > 0.26 ? PAL.graniteMid : PAL.graniteDark);
      setMat(g, x, y, 5, col, 'stone_ashlar');
    }
  }
}

/**
 * Paired stepped cut-stone retaining curbs flanking both sides of the stairway (x = 3..9 and x = 54..60),
 * with staggered ashlar joints and a carved drainage scupper notch (g.clear()) on the lower left curb.
 */
function buildSideRetainingCurbs(g) {
  for (const side of ['left', 'right']) {
    const x0 = side === 'left' ? 3 : 54;
    const x1 = side === 'left' ? 9 : 60;

    for (let step = 0; step < 5; step++) {
      const zEnd = 71 - step * 13;
      const zStart = step === 4 ? 5 : zEnd - 12;
      const curbTop = (step + 1) * 5 + 3;

      for (let z = zStart; z <= zEnd; z++) {
        for (let x = x0; x <= x1; x++) {
          const isOuterEdge = x === x0 || x === x1 || z === zEnd || z === zStart;
          for (let y = 0; y <= curbTop; y++) {
            const n = hash3(x, y, z);
            const isCourseJoint = y > 0 && y < curbTop && y % 4 === 0;
            const isBlockJoint = z % 7 === 0 && y > 0 && y < curbTop;

            let col;
            if (y === 0) col = PAL.graniteVoid;
            else if (isCourseJoint || isBlockJoint) col = PAL.mortarAsh;
            else if (y === curbTop) col = isOuterEdge ? PAL.graniteTop : PAL.graniteLight;
            else col = n > 0.65 ? PAL.graniteLight : n > 0.25 ? PAL.graniteMid : PAL.graniteDark;

            setMat(g, x, y, z, col, 'stone_rough');
          }
        }
      }
    }
  }

  // Carve a small rectangular rainwater drainage scupper notch through the lower-left curb via g.clear()
  for (let x = 3; x <= 9; x++) {
    for (let y = 6; y <= 7; y++) {
      for (let z = 62; z <= 64; z++) {
        clearAt(g, x, y, z);
      }
    }
  }
}

/**
 * Right-side three chamfered timber handrail posts anchored into the right stone curb
 * with forged-iron base brackets & hollowed iron eyelets (g.clear()), supporting an inclined
 * solid twisted-hemp rope upper handrail and a lower parallel oak guard bar.
 */
function buildRightTimberRopeHandrail(g) {
  const postX = 57;
  // Three posts anchored into steps 0, 2, and 4 on the right retaining curb
  const posts = [
    { z: 65, baseY: 8, topY: 32 },
    { z: 39, baseY: 18, topY: 42 },
    { z: 13, baseY: 28, topY: 52 },
  ];

  for (const p of posts) {
    // Forged-iron anchor collar bolted into the top of the stone retaining curb
    for (let y = p.baseY; y <= p.baseY + 2; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          const col = y === p.baseY + 2 ? PAL.ironHighlight : PAL.ironDark;
          setMat(g, postX + dx, y, p.z + dz, col, 'metallic_forged');
        }
      }
    }

    // Chamfered heavy cedar handrail post shaft
    for (let y = p.baseY + 1; y <= p.topY; y++) {
      const isCap = y >= p.topY - 1;
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          if (y === p.topY && (Math.abs(dx) >= 2 || Math.abs(dz) >= 2)) continue;
          const col = isCap
            ? PAL.oakWorn
            : dx === -2 || dz === 2
              ? PAL.oakMid
              : dx === 2
                ? PAL.oakDeep
                : PAL.oakDark;
          setMat(g, postX + dx, y, p.z + dz, col, 'timber_oak');
        }
      }
    }

    // Forged-iron guide-ring eyelet bolted to the inner (-X) face of each post (hollowed via g.clear())
    const ringY = p.topY - 4;
    const ringX = postX - 3;
    setMat(g, postX - 2, ringY, p.z, PAL.ironHighlight, 'metallic_forged');
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > 2.3) continue;
        if (d < 1.05) {
          clearAt(g, ringX, ringY + dy, p.z + dz);
        } else {
          setMat(g, ringX, ringY + dy, p.z + dz, dy > 0 ? PAL.ironHighlight : PAL.ironSteel, 'metallic_forged');
        }
      }
    }
  }

  // Inclined sculpted solid twisted-hemp rope upper handrail running through the 3 iron eyelets
  // plus a subtle natural catenary tension dip between posts (pure hard-surface micro-voxels)
  const ropeX = postX - 3;
  for (let seg = 0; seg < 2; seg++) {
    const p0 = posts[seg];
    const p1 = posts[seg + 1];
    const y0 = p0.topY - 4;
    const y1 = p1.topY - 4;
    const steps = 36;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sag = Math.sin(t * Math.PI) * 1.1;
      const cz = p0.z + (p1.z - p0.z) * t;
      const cy = y0 + (y1 - y0) * t - sag;

      // Sculpted 3-strand helical twisted-hemp texture along the solid rope handrail
      const twist = t * Math.PI * 10;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (Math.abs(dx) + Math.abs(dy) > 1.5) continue;
          const phase = Math.sin(twist + dx * 1.4 + dy * 1.4);
          const col = phase > 0.45
            ? PAL.ropePale
            : phase > -0.1
              ? PAL.ropeTan
              : phase > -0.55
                ? PAL.ropeMid
                : PAL.ropeDeep;
          setMat(g, ropeX + dx, cy + dy, cz, col, 'rope_hemp');
        }
      }
    }
  }

  // Tied hemp-rope end-knots wrapped cleanly around the first and last post heads
  for (const p of [posts[0], posts[2]]) {
    const ky = p.topY - 4;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) < 2 && Math.abs(dz) < 2) continue;
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        const col = (dx + dz) % 2 === 0 ? PAL.ropePale : PAL.ropeMid;
        setMat(g, postX + dx, ky, p.z + dz, col, 'rope_hemp');
        setMat(g, postX + dx, ky - 1, p.z + dz, PAL.ropeDeep, 'rope_hemp');
      }
    }
  }

  // Lower parallel solid oak guard rail bar mortised between the 3 timber posts
  for (let seg = 0; seg < 2; seg++) {
    const p0 = posts[seg];
    const p1 = posts[seg + 1];
    const y0 = p0.baseY + 12;
    const y1 = p1.baseY + 12;
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cz = p0.z + (p1.z - p0.z) * t;
      const cy = y0 + (y1 - y0) * t;
      setMat(g, postX, cy, cz, PAL.oakMid, 'timber_oak');
      setMat(g, postX, cy + 1, cz, PAL.oakWorn, 'timber_oak');
      setMat(g, postX - 1, cy, cz, PAL.oakDark, 'timber_oak');
      setMat(g, postX + 1, cy, cz, PAL.oakDeep, 'timber_oak');
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildSteppedGraniteAndOakTreads(g);
  buildSideRetainingCurbs(g);
  buildRightTimberRopeHandrail(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '坡道防滑石木阶梯',
  nameEn: 'Uphill Antislip Steps',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
