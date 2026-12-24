import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_curb_step_double_civic';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '双级市政雕花人行道石阶',
  nameEn: 'Civic Carved Double Sidewalk Steps',
  subGroup: 'curb_step',
  worldRole: 'street_prop',
  zones: Object.freeze(['plaza', 'high_city', 'inner_city']),
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([2.4, 0.45, 1.4]),
});

const W = 48;
const H = 9;
const D = 28;

// Quantized civic marble-limestone, warm sandstone trim, dark slate inlay, brass molding, iron clamps, silt & moss
const MARBLE_LIGHT = [0xe0d6c2, 0xd8ccb5, 0xcfc2a9, 0xe7decb];
const MARBLE_MID = [0xc0b39a, 0xb6a88f, 0xac9e85];
const MARBLE_DARK = [0x8b7f6b, 0x7e7360, 0x716755];
const MORTAR_WARM = 0x595043;
const SLATE_ACCENT = [0x4c545f, 0x565f6b, 0x434a54];
const BRASS_PAL = [0xc29a48, 0xd4ac58, 0x9e7b36];
const IRON_PAL = [0x2e333a, 0x3a4048];
const SILT_PAL = [0x3d362d, 0x483f35];
const MOSS_PAL = [0x435c33, 0x4e683c, 0x364b29];

function hash2(a, b, seed = 59) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, spec.voxelSizeMeters);

  // 1. Solid grounded foundation slab (y = 0) across full footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const c = MARBLE_DARK[Math.floor(hash2(x >> 2, z >> 2, 17) * MARBLE_DARK.length)];
      g.set(x, 0, z, c, 'stone');
    }
  }

  // 2. Front street apron & gutter landing (z = 22..27, y = 0..1)
  for (let z = 22; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const isJoint = (x % 6 === 0) || (z % 3 === 0);
      if (z === 22) {
        // Recessed shadow line / silt crease right beneath lower step bullnose
        const moss = hash2(x, z, 29) < 0.24;
        g.set(x, 0, z, moss ? MOSS_PAL[Math.floor(hash2(x, z, 31) * MOSS_PAL.length)] : SILT_PAL[0], moss ? 'foliage' : 'soil');
        continue;
      }
      if (isJoint) {
        g.set(x, 0, z, MORTAR_WARM, 'stone');
      } else {
        const bx = Math.floor(x / 6);
        const c = SLATE_ACCENT[Math.floor(hash2(bx, z >> 1, 37) * SLATE_ACCENT.length)];
        g.set(x, 1, z, c, 'stone');
      }
    }
  }

  // 3. Lower civic step (x = 5..42, z = 12..21)
  //    Carved recessed riser at z = 20 (y = 1..2), projecting bullnose tread at y = 3..4 (z = 12..21)
  for (let x = 5; x <= 42; x++) {
    const col = Math.floor((x - 5) / 6);
    const isJoint = ((x - 5) % 6 === 0);
    // Solid step core (z = 12..19, y = 1..3)
    for (let z = 12; z <= 19; z++) {
      for (let y = 1; y <= 3; y++) {
        g.set(x, y, z, MARBLE_MID[Math.floor(hash2(col, y, 47) * MARBLE_MID.length)], 'stone');
      }
    }
    // Carved recessed riser relief panels at z = 20 (y = 1..2)
    for (let y = 1; y <= 2; y++) {
      const dentil = (x - 5) % 4 === 1 || (x - 5) % 4 === 2;
      if (y === 2 && dentil) {
        g.set(x, y, 20, MARBLE_MID[0], 'ashlar');
      } else {
        g.set(x, y, 20, MARBLE_DARK[1], 'stone');
      }
    }
    // Projecting bullnose tread slab (z = 12..21, y = 3..4)
    for (let z = 12; z <= 21; z++) {
      const isLip = z === 21;
      const treadTone = isJoint
        ? MORTAR_WARM
        : MARBLE_LIGHT[Math.floor(hash2(col, 1, 59) * MARBLE_LIGHT.length)];
      g.set(x, 3, z, isLip ? MARBLE_MID[0] : treadTone, isJoint ? 'stone' : 'ashlar');
      if (!isLip) {
        // Subtle inlaid slate edge runner near front nosing (z = 19)
        const inlay = z === 19;
        g.set(x, 4, z, inlay ? SLATE_ACCENT[(col + x) % SLATE_ACCENT.length] : treadTone, inlay ? 'tile' : 'ashlar');
      } else {
        // Crisp overhanging bullnose front edge at y = 4
        g.set(x, 4, z, MARBLE_LIGHT[3], 'ashlar');
      }
    }
  }

  // 4. Upper civic step & sidewalk landing (x = 5..42, z = 0..11)
  //    Carved recessed riser at z = 10 (y = 4..5) with brass inlay molding strip,
  //    projecting bullnose tread at y = 6..7 (z = 0..11)
  for (let x = 5; x <= 42; x++) {
    const col = Math.floor((x - 5) / 6);
    const isJoint = ((x - 5) % 6 === 0);
    // Solid upper core (z = 0..9, y = 1..6)
    for (let z = 0; z <= 9; z++) {
      for (let y = 1; y <= 5; y++) {
        g.set(x, y, z, MARBLE_MID[Math.floor(hash2(col, y + 3, 71) * MARBLE_MID.length)], 'stone');
      }
    }
    // Carved upper riser face at z = 10 (y = 4..5) with recessed coffers and brass accent bar
    const inCoffer = ((x - 5) % 6 >= 2) && ((x - 5) % 6 <= 4);
    if (inCoffer) {
      g.set(x, 5, 10, BRASS_PAL[0], 'brass');
    } else {
      g.set(x, 5, 10, MARBLE_MID[2], 'ashlar');
    }
    g.set(x, 4, 10, MARBLE_DARK[0], 'stone');

    // Upper bullnose tread & landing flagstones (z = 0..11, y = 6..7)
    for (let z = 0; z <= 11; z++) {
      const isLip = z === 11;
      const row = Math.floor(z / 4);
      const sx = x + ((row & 1) * 3);
      const slabJoint = (z % 4 === 0) || (sx % 6 === 0);
      const treadTone = slabJoint
        ? MORTAR_WARM
        : MARBLE_LIGHT[Math.floor(hash2(Math.floor(sx / 6), row, 83) * MARBLE_LIGHT.length)];
      g.set(x, 6, z, isLip ? MARBLE_MID[0] : treadTone, slabJoint ? 'stone' : 'ashlar');
      if (isLip) {
        g.set(x, 7, z, MARBLE_LIGHT[3], 'ashlar');
      } else if (z === 9) {
        // Dark slate accent strip framing the top landing
        g.set(x, 7, z, SLATE_ACCENT[col % SLATE_ACCENT.length], 'tile');
      } else {
        g.set(x, 7, z, treadTone, slabJoint ? 'stone' : 'ashlar');
      }
    }
  }

  // 5. Flanking carved civic cheek-wall plinth blocks (x = 0..4 and x = 43..47)
  //    Rising to y = 8 (H = 9 = 0.45m) with stepped front coping caps, recessed side relief,
  //    iron tie-clamps, and brass corner medallions
  for (let x = 0; x < W; x++) {
    const isLeft = x <= 4;
    const isRight = x >= 43;
    if (!isLeft && !isRight) continue;
    const lx = isLeft ? x : (W - 1 - x); // 0 = outer face, 4 = inner stair face

    for (let z = 0; z <= 22; z++) {
      let topY = 8;
      if (z >= 13 && z <= 21) topY = 5;
      if (z === 22) topY = 4;

      for (let y = 1; y <= topY; y++) {
        // Chamfer top outer edges of the cheek wall coping
        if (y === topY && (lx === 0 || lx === 4) && z <= 12) continue;
        // Recessed carved decorative side panel on outer faces
        const isRecessPanel = lx === 0 && y >= 2 && y <= topY - 2 && z >= 3 && z <= 10;
        if (isRecessPanel) {
          g.set(x, y, z, MARBLE_DARK[Math.floor(hash2(x, z, 113) * MARBLE_DARK.length)], 'stone');
          continue;
        }
        const isBasePlinth = y === 1;
        const c = isBasePlinth
          ? MARBLE_DARK[0]
          : (y === topY
            ? MARBLE_LIGHT[3]
            : MARBLE_MID[(y + (z >> 2)) % MARBLE_MID.length]);
        g.set(x, y, z, c, y === topY || !isBasePlinth ? 'ashlar' : 'stone');
      }
    }

    // Iron clamp straps securing cheek wall coping blocks
    if (lx >= 1 && lx <= 3) {
      g.set(x, 8, 6, IRON_PAL[lx % IRON_PAL.length], 'forged_metal');
    }
  }

  // Brass finial medallions centered atop each cheek plinth pier
  g.set(2, 8, 2, BRASS_PAL[1], 'brass');
  g.set(2, 8, 10, BRASS_PAL[1], 'brass');
  g.set(45, 8, 2, BRASS_PAL[1], 'brass');
  g.set(45, 8, 10, BRASS_PAL[1], 'brass');

  // Brass side rosette studs on front cheek noses
  g.set(2, 3, 22, BRASS_PAL[2], 'brass');
  g.set(45, 3, 22, BRASS_PAL[2], 'brass');

  // 6. Subtle lichen/moss tufts at lower outer cheek joints (dry-shell weathering)
  const mossSpots = [
    [0, 1, 22], [4, 1, 22], [43, 1, 22], [47, 1, 22],
    [1, 1, 23], [46, 1, 23], [16, 1, 22], [31, 1, 22],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
