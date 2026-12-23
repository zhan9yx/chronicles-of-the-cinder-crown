/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_loot_wooden_wayfarer_chest.js
 * Wave-25C2 rebuild of mc_loot_wooden_wayfarer_chest.
 * Curved barrel-vaulted oak/camphor lid, recessed horizontal plank seams
 * with continuous wood grain (zero checkerboard), riveted wrought-iron corner
 * brackets and wrap-around straps, keyhole escutcheon with brass hasp,
 * side U-bar drop handles, and sturdy skid feet.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_loot_wooden_wayfarer_chest';
const VS = 0.012;

const MATERIALS = [
  'timber',
  'endgrain',
  'iron',
  'brass',
];

export const atomicSpec = {
  id: entryId,
  name: 'Wooden Wayfarer Chest',
  category: 'props_civic',
  voxelSizeMeters: VS,
  silhouette: 'skid-footed oak trunk with curved barrel-vaulted lid, wrap-around riveted iron straps, brass hasp lockplate, and side U-bar drop handles',
  materials: MATERIALS,
};

export function build(ctx = {}) {
  const W = 88;
  const H = 68;
  const D = 58;
  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIALS,
  });

  const cx = 43;
  const cz = 28;

  // Palette (integer hex only)
  const OAK_PLANK_HUES = [0x7e502a, 0x8d5b31, 0x6f4523, 0x85552d];
  const OAK_DARK = 0x4c2f18;
  const OAK_SEAM = 0x331f10;
  const OAK_END = 0x5c391e;
  const IRON_DARK = 0x22262c;
  const IRON_MID = 0x393f48;
  const IRON_RIVET = 0x6d7482;
  const BRASS_DARK = 0x8c671c;
  const BRASS_MID = 0xc79a3c;
  const BRASS_HI = 0xe8c36a;

  // Continuous horizontal grain plank painters (no checkerboard)
  const plankPaintersXY = OAK_PLANK_HUES.map((h) =>
    paint('timber', h, { plane: 'xy', plankW: 6, plankLen: 48, mortar: false, variance: 0.06 })
  );
  const plankPaintersZY = OAK_PLANK_HUES.map((h) =>
    paint('timber', h, { plane: 'zy', plankW: 6, plankLen: 40, mortar: false, variance: 0.06 })
  );
  const paintSkid = paint('timber', OAK_DARK, { plane: 'zy', plankW: 8, plankLen: 36, mortar: false, variance: 0.05 });
  const paintEnd = paint('endgrain', OAK_END, { variance: 0.06 });
  const paintIron = paint('metal', IRON_MID, { variance: 0.05 });
  const paintBrass = paint('metal', BRASS_MID, { variance: 0.05 });

  // 1. Sturdy transverse skid feet (y = 0..4)
  for (const [sx0, sx1] of [[12, 19], [67, 74]]) {
    for (let y = 0; y <= 4; y++) {
      for (let z = 7; z <= 49; z++) {
        // Chamfer front/back skid toes on bottom
        if (y === 0 && (z === 7 || z === 49)) continue;
        if (y === 1 && (z === 7 || z === 49)) {
          for (let x = sx0; x <= sx1; x++) {
            grid.set(x, y, z, IRON_MID, 'iron');
          }
          continue;
        }
        for (let x = sx0; x <= sx1; x++) {
          const isTip = (z === 8 || z === 48);
          if (isTip) {
            grid.set(x, y, z, paintEnd(x, y, z), 'endgrain');
          } else {
            grid.set(x, y, z, paintSkid(x, y, z), 'timber');
          }
        }
      }
    }
    // Small iron toe-cap band wrapping the front/back of each skid
    for (const tz of [8, 48]) {
      for (let y = 1; y <= 4; y++) {
        grid.set(sx0 - 1, y, tz, IRON_DARK, 'iron');
        grid.set(sx1 + 1, y, tz, IRON_DARK, 'iron');
      }
      for (let x = sx0; x <= sx1; x++) {
        grid.set(x, 1, tz + (tz < cz ? -1 : 1), IRON_DARK, 'iron');
      }
    }
  }

  // 2. Main wooden chest body (y = 5..33)
  const bx0 = 9;
  const bx1 = 77;
  const bz0 = 9;
  const bz1 = 47;
  const by0 = 5;
  const by1 = 33;

  for (let y = by0; y <= by1; y++) {
    // 4 horizontal plank courses with crisp recessed 1-voxel seam lines
    const isBottomRail = (y <= 7);
    const isTopLip = (y >= 32);
    const relY = y - 8;
    const isSeam = !isBottomRail && !isTopLip && (relY > 0 && relY % 6 === 0);
    const plankIdx = Math.max(0, Math.min(3, Math.floor(Math.max(0, relY) / 6)));

    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const onZFace = (z === bz0 || z === bz1);
        const onXFace = (x === bx0 || x === bx1);
        const onBottom = (y === by0);

        if (isBottomRail) {
          grid.set(x, y, z, onBottom ? OAK_DARK : paintSkid(x, y, z), 'timber');
          continue;
        }
        if (isTopLip) {
          const isRimLine = (y === 33);
          grid.set(x, y, z, isRimLine ? OAK_SEAM : OAK_DARK, 'timber');
          continue;
        }
        if (isSeam && (onZFace || onXFace)) {
          // Recess outer skin voxel for real physical AO groove
          continue;
        }
        if (isSeam) {
          grid.set(x, y, z, OAK_SEAM, 'timber');
          continue;
        }
        if (onXFace) {
          grid.set(x, y, z, plankPaintersZY[plankIdx](x, y, z), 'timber');
        } else if (onZFace) {
          grid.set(x, y, z, plankPaintersXY[plankIdx](x, y, z), 'timber');
        } else {
          // Inner body fill only near shell to keep grid dense & solid
          if (y === by0 + 1 || x === bx0 + 1 || x === bx1 - 1 || z === bz0 + 1 || z === bz1 - 1) {
            grid.set(x, y, z, OAK_DARK, 'timber');
          }
        }
      }
    }
  }

  // Slight chamfered bottom skirt molding rail protruding 1 voxel
  for (let x = bx0 - 1; x <= bx1 + 1; x++) {
    grid.set(x, 5, bz0 - 1, OAK_DARK, 'timber');
    grid.set(x, 5, bz1 + 1, OAK_DARK, 'timber');
    grid.set(x, 6, bz0 - 1, OAK_END, 'timber');
    grid.set(x, 6, bz1 + 1, OAK_END, 'timber');
  }
  for (let z = bz0; z <= bz1; z++) {
    grid.set(bx0 - 1, 5, z, OAK_DARK, 'timber');
    grid.set(bx1 + 1, 5, z, OAK_DARK, 'timber');
    grid.set(bx0 - 1, 6, z, OAK_END, 'timber');
    grid.set(bx1 + 1, 6, z, OAK_END, 'timber');
  }

  // 3. Curved barrel-vaulted lid (y = 34..56)
  const lidY0 = 34;
  const lidHalfD = 19.5;
  const lidH = 21;

  for (let z = bz0; z <= bz1; z++) {
    const nz = (z - cz) / lidHalfD;
    const arch = Math.sqrt(Math.max(0, 1 - nz * nz));
    const topY = lidY0 + Math.round(lidH * arch);
    // Divide curved arc into 7 distinct lengthwise stave planks
    const angle = Math.acos(Math.max(-1, Math.min(1, nz))); // 0..pi
    const staveNorm = angle / Math.PI;
    const staveIdx = Math.floor(staveNorm * 7);
    const staveFrac = (staveNorm * 7) - staveIdx;
    const isStaveSeam = (staveIdx > 0 && staveFrac < 0.09);

    for (let x = bx0; x <= bx1; x++) {
      const onEndX = (x === bx0 || x === bx1);
      if (onEndX) {
        // Closed arched gable end panel with vertical oak end planks
        for (let y = lidY0; y <= topY; y++) {
          const isVertSeam = ((z - bz0) % 6 === 0 && z > bz0 && z < bz1);
          const pIdx = Math.floor((z - bz0) / 6) % OAK_PLANK_HUES.length;
          grid.set(x, y, z, isVertSeam ? OAK_SEAM : plankPaintersZY[pIdx](x, y, z), 'timber');
        }
      } else {
        // Curved outer barrel stave surface
        const staveBase = OAK_PLANK_HUES[staveIdx % OAK_PLANK_HUES.length];
        const grainColor = paint('timber', staveBase, { plane: 'xz', plankW: 5, plankLen: 48, mortar: false, variance: 0.05 });
        const sy = isStaveSeam ? topY - 1 : topY;
        grid.set(x, sy, z, isStaveSeam ? OAK_SEAM : grainColor(x, sy, z), 'timber');
        // Solid backing under surface to avoid thin-shell leaks
        if (topY - 1 >= lidY0) {
          grid.set(x, topY - 1, z, OAK_DARK, 'timber');
        }
        if (topY - 2 >= lidY0) {
          grid.set(x, topY - 2, z, OAK_SEAM, 'timber');
        }
        // Bottom lip of lid sits flush on body
        grid.set(x, lidY0, z, OAK_DARK, 'timber');
        grid.set(x, lidY0 + 1, z, OAK_DARK, 'timber');
      }
    }
  }

  // 4. Riveted wrought-iron wrap-around straps (4 bands hugging body + barrel lid)
  const strapRanges = [
    [bx0, bx0 + 3],       // Left end strap
    [bx0 + 18, bx0 + 21], // Left mid strap
    [bx1 - 21, bx1 - 18], // Right mid strap
    [bx1 - 3, bx1],       // Right end strap
  ];

  for (const [sx0, sx1] of strapRanges) {
    // Front & back vertical iron bands on body
    for (let y = 6; y <= 33; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const isEdge = (x === sx0 || x === sx1);
        const col = isEdge ? IRON_DARK : paintIron(x, y, bz1 + 1);
        grid.set(x, y, bz1 + 1, col, 'iron');
        grid.set(x, y, bz0 - 1, col, 'iron');
      }
      // Raised forged rivets spaced vertically
      if (y === 9 || y === 15 || y === 21 || y === 27 || y === 31) {
        const rx = sx0 + 1;
        const rx2 = sx1 - 1;
        grid.set(rx, y, bz1 + 2, IRON_RIVET, 'iron');
        grid.set(rx2, y, bz1 + 2, IRON_RIVET, 'iron');
        grid.set(rx, y, bz0 - 2, IRON_RIVET, 'iron');
        grid.set(rx2, y, bz0 - 2, IRON_RIVET, 'iron');
      }
    }

    // Wrap smoothly over the curved barrel lid (+1 voxel proud of surface)
    for (let z = bz0 - 1; z <= bz1 + 1; z++) {
      const nz = Math.max(-1, Math.min(1, (z - cz) / lidHalfD));
      const arch = Math.sqrt(Math.max(0, 1 - nz * nz));
      const topY = lidY0 + Math.round(lidH * arch);
      for (let x = sx0; x <= sx1; x++) {
        const isEdge = (x === sx0 || x === sx1);
        const col = isEdge ? IRON_DARK : paintIron(x, topY + 1, z);
        grid.set(x, topY, z, IRON_DARK, 'iron');
        grid.set(x, topY + 1, z, col, 'iron');
      }
      // Raised iron rivets across the curved arch
      if ((z - bz0) % 7 === 3 && z > bz0 + 1 && z < bz1 - 1) {
        const rx = Math.round((sx0 + sx1) * 0.5);
        grid.set(rx, topY + 2, z, IRON_RIVET, 'iron');
      }
    }
  }

  // Heavy L-shaped riveted wrought-iron corner brackets on all 4 vertical body corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const xFace = sx < 0 ? bx0 - 1 : bx1 + 1;
      const zFace = sz < 0 ? bz0 - 1 : bz1 + 1;
      for (const [y0, y1] of [[7, 13], [27, 32]]) {
        for (let y = y0; y <= y1; y++) {
          // Wrap Z face
          for (let dx = 0; dx <= 6; dx++) {
            const x = sx < 0 ? bx0 + dx : bx1 - dx;
            grid.set(x, y, zFace, (y === y0 || y === y1) ? IRON_DARK : IRON_MID, 'iron');
          }
          // Wrap X face
          for (let dz = 0; dz <= 6; dz++) {
            const z = sz < 0 ? bz0 + dz : bz1 - dz;
            grid.set(xFace, y, z, (y === y0 || y === y1) ? IRON_DARK : IRON_MID, 'iron');
          }
        }
        // Rivets on corner bracket tips
        const rx = sx < 0 ? bx0 + 5 : bx1 - 5;
        const rz = sz < 0 ? bz0 + 5 : bz1 - 5;
        grid.set(rx, y0 + 2, zFace + sz, IRON_RIVET, 'iron');
        grid.set(xFace + sx, y0 + 2, rz, IRON_RIVET, 'iron');
      }
    }
  }

  // End-band iron edging around the arched lid gables
  for (const ex of [bx0 - 1, bx1 + 1]) {
    for (let z = bz0; z <= bz1; z++) {
      const nz = (z - cz) / lidHalfD;
      const arch = Math.sqrt(Math.max(0, 1 - nz * nz));
      const topY = lidY0 + Math.round(lidH * arch);
      grid.set(ex, topY, z, IRON_MID, 'iron');
      grid.set(ex, lidY0, z, IRON_DARK, 'iron');
      grid.set(ex, lidY0 + 1, z, IRON_MID, 'iron');
    }
  }

  // 5. Detailed brass keyhole escutcheon & hinged hasp (front center)
  // Shield-shaped brass lockplate on body front (y = 20..33)
  for (let y = 20; y <= 33; y++) {
    const hw = y === 20 ? 1 : y <= 22 ? 3 : 4;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const isEdge = (x === cx - hw || x === cx + hw || y === 20 || y === 33);
      grid.set(x, y, bz1 + 1, isEdge ? BRASS_DARK : paintBrass(x, y, bz1 + 1), 'brass');
      if (Math.abs(x - cx) <= hw - 1 && y >= 22 && y <= 32) {
        grid.set(x, y, bz1 + 2, paintBrass(x, y, bz1 + 2), 'brass');
      }
    }
  }
  // Keyhole cutout
  for (const [kx, ky] of [
    [cx, 28], [cx - 1, 28], [cx + 1, 28],
    [cx, 27], [cx - 1, 27], [cx + 1, 27],
    [cx, 26], [cx, 25], [cx, 24],
  ]) {
    grid.set(kx, ky, bz1 + 2, IRON_DARK, 'iron');
  }
  // Brass rivets on lockplate
  for (const [rx, ry] of [[cx - 3, 23], [cx + 3, 23], [cx - 3, 31], [cx + 3, 31]]) {
    grid.set(rx, ry, bz1 + 2, BRASS_HI, 'brass');
  }
  // Hinged brass hasp descending from lid lip over top of lockplate
  for (let y = 29; y <= 39; y++) {
    const zOff = y >= 34 ? bz1 + 1 : bz1 + 3;
    grid.set(cx - 1, y, zOff, BRASS_MID, 'brass');
    grid.set(cx, y, zOff, BRASS_HI, 'brass');
    grid.set(cx + 1, y, zOff, BRASS_MID, 'brass');
  }
  // Bridge hasp over lid seam
  grid.set(cx - 1, 33, bz1 + 2, BRASS_MID, 'brass');
  grid.set(cx, 33, bz1 + 2, BRASS_HI, 'brass');
  grid.set(cx + 1, 33, bz1 + 2, BRASS_MID, 'brass');
  // Small staple loop below keyhole
  grid.set(cx, 22, bz1 + 3, BRASS_HI, 'brass');
  grid.set(cx, 21, bz1 + 3, BRASS_DARK, 'brass');

  // 6. Side U-bar drop handles (left & right end panels)
  for (const sx of [-1, 1]) {
    const xFace = sx > 0 ? bx1 + 1 : bx0 - 1;
    const xOut = sx > 0 ? bx1 + 2 : bx0 - 2;
    const xBar = sx > 0 ? bx1 + 3 : bx0 - 3;

    // Iron mounting backplate
    for (let y = 20; y <= 25; y++) {
      for (let z = cz - 5; z <= cz + 5; z++) {
        grid.set(xFace, y, z, (y === 20 || y === 25) ? IRON_DARK : IRON_MID, 'iron');
      }
    }
    // Pivot rivets on plate corners
    for (const [ry, rz] of [[21, cz - 4], [21, cz + 4], [24, cz - 4], [24, cz + 4]]) {
      grid.set(xOut, ry, rz, IRON_RIVET, 'iron');
    }
    // Two protruding pivot lugs
    for (const dz of [-3, 3]) {
      grid.set(xOut, 22, cz + dz, IRON_DARK, 'iron');
      grid.set(xOut, 23, cz + dz, IRON_MID, 'iron');
      grid.set(xBar, 22, cz + dz, IRON_MID, 'iron');
    }
    // U-bar forged bail handle hanging cleanly from pivot lugs
    for (let y = 16; y <= 22; y++) {
      grid.set(xBar, y, cz - 4, IRON_MID, 'iron');
      grid.set(xBar, y, cz + 4, IRON_MID, 'iron');
    }
    // Connect shoulders at pivot y = 22
    grid.set(xBar, 22, cz - 3, IRON_RIVET, 'iron');
    grid.set(xBar, 22, cz + 3, IRON_RIVET, 'iron');
    // Bottom horizontal grip bar
    for (let z = cz - 4; z <= cz + 4; z++) {
      grid.set(xBar, 15, z, z % 2 === 0 ? IRON_MID : IRON_RIVET, 'iron');
      grid.set(xBar, 16, z, IRON_DARK, 'iron');
    }
  }

  grid.pruneFloatingVoxels();
  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Wooden Wayfarer Chest',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec,
};

export const entries = [entry];
export default build;
