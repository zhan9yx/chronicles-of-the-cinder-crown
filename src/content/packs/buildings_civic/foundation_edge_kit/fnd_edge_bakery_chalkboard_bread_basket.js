import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_bakery_chalkboard_bread_basket';
export const id = entryId;
export const nameZh = '面包店门口粉笔牌与藤条筐';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  subGroup,
  footprintM: Object.freeze([1.6, 1.2, 1.0]),
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['storefront', 'market', 'bakery', 'tavern']),
  voxelSizeMeters,
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const DIM_X = 32;
const DIM_Y = 24;
const DIM_Z = 20;

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function addWickerBasket(g, cx, cz, yBase, yTop, rxBottom, rzBottom, rxTop, rzTop, wickerA, wickerB, wickerRim, linenFn) {
  const height = Math.max(1, yTop - yBase);
  for (let y = yBase; y <= yTop; y += 1) {
    const t = (y - yBase) / height;
    const rx = rxBottom + (rxTop - rxBottom) * t;
    const rz = rzBottom + (rzTop - rzBottom) * t;
    const isRim = y === yTop;
    const maxDx = Math.ceil(rx + 1);
    const maxDz = Math.ceil(rz + 1);

    for (let dz = -maxDz; dz <= maxDz; dz += 1) {
      for (let dx = -maxDx; dx <= maxDx; dx += 1) {
        const nd = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, y, vz)) continue;

        if (y === yBase && nd <= 1.0) {
          g.set(vx, y, vz, wickerB(vx, y, vz), 'timber');
        } else if (nd <= 1.08 && nd >= 0.56) {
          if (isRim) {
            g.set(vx, y, vz, wickerRim(vx, y, vz), 'timber');
          } else {
            const weave = ((Math.round(Math.atan2(dz, dx) * 5) + y) & 1) === 0;
            g.set(vx, y, vz, weave ? wickerA(vx, y, vz) : wickerB(vx, y, vz), 'timber');
          }
        } else if (nd < 0.56 && y <= yTop - 1 && y >= yBase + 1) {
          // Cream linen cloth interior bed supporting loaves solidly
          g.set(vx, y, vz, linenFn(vx, y, vz), 'fabric');
        }
      }
    }
  }
  // Draped folded linen cloth flap over the front rim
  for (let dx = -2; dx <= 2; dx += 1) {
    const vx = Math.round(cx + dx);
    const vzFront = Math.round(cz + rzTop + 0.5);
    if (g.inBounds(vx, yTop, vzFront - 1)) g.set(vx, yTop, vzFront - 1, linenFn(vx, yTop, vzFront - 1), 'fabric');
    if (g.inBounds(vx, yTop, vzFront)) g.set(vx, yTop, vzFront, linenFn(vx, yTop, vzFront), 'fabric');
    if (g.inBounds(vx, yTop - 1, vzFront)) g.set(vx, yTop - 1, vzFront, linenFn(vx, yTop - 1, vzFront), 'fabric');
    if (Math.abs(dx) <= 1 && g.inBounds(vx, yTop - 2, vzFront)) {
      g.set(vx, yTop - 2, vzFront, linenFn(vx, yTop - 2, vzFront), 'fabric');
    }
  }
}

function addBreadBoule(g, cx, cy, cz, rx, ry, rz, crustFn, scoreFn) {
  const irx = Math.ceil(rx);
  const iry = Math.ceil(ry);
  const irz = Math.ceil(rz);
  for (let dy = 0; dy <= iry; dy += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (nd <= 1.0) {
          const vx = Math.round(cx + dx);
          const vy = Math.round(cy + dy);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, vy, vz)) continue;
          const isScore = dy >= ry - 0.85 && Math.abs(dx - dz * 0.6) <= 0.55;
          g.set(vx, vy, vz, isScore ? scoreFn(vx, vy, vz) : crustFn(vx, vy, vz), 'plaster');
        }
      }
    }
  }
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, voxelSizeMeters);

  const stoneTop = paint('ashlar', 0x8e887d, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.08 });
  const stoneEdge = paint('ashlar', 0x6f6a61, { plane: 'xy', courseH: 2, blockW: 6, variance: 0.08 });
  const wallOak = paint('timber', 0x694c33, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.09 });
  const frameOak = paint('timber', 0x563b25, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.09 });
  const benchOak = paint('timber', 0x7e5b3b, { plane: 'xz', plankW: 2, plankLen: 12, variance: 0.1 });
  const slateCol = (x, y, z) => (hash3(x, y, z, 53) < 0.5 ? 0x222629 : 0x2a2f33);
  const chalkCream = (x, y, z) => (hash3(x, y, z, 59) < 0.5 ? 0xebe5d5 : 0xdad2be);
  const chalkGold = (x, y, z) => (hash3(x, y, z, 61) < 0.5 ? 0xe6c373 : 0xd1ad5e);
  const brassCol = (x, y, z) => (hash3(x, y, z, 67) < 0.5 ? 0xb5914d : 0x91733b);

  const wickerA = (x, y, z) => (hash3(x, y, z, 71) < 0.5 ? 0xb38950 : 0xa37a45);
  const wickerB = (x, y, z) => (hash3(x, y, z, 73) < 0.5 ? 0x8d6738 : 0x7c592f);
  const wickerRim = (x, y, z) => (hash3(x, y, z, 79) < 0.5 ? 0xc49c62 : 0xb0874e);
  const linenCol = (x, y, z) => (hash3(x, y, z, 83) < 0.5 ? 0xe3dac8 : 0xd1c7b2);
  const sackCol = (x, y, z) => (hash3(x, y, z, 89) < 0.5 ? 0xa38e6d : 0x8d7858);
  const twineCol = (x, y, z) => (hash3(x, y, z, 97) < 0.5 ? 0x6e5638 : 0x846845);

  const crustDark = (x, y, z) => (hash3(x, y, z, 101) < 0.5 ? 0x9e5e28 : 0x8b4f1f);
  const crustGold = (x, y, z) => {
    const r = hash3(x, y, z, 103);
    return r < 0.35 ? 0xbd7835 : r < 0.7 ? 0xcf8942 : 0xaa672b;
  };
  const baguetteCrust = (x, y, z) => (hash3(x, y, z, 107) < 0.5 ? 0xc8843e : 0xb27030);
  const scoreFlour = (x, y, z) => (hash3(x, y, z, 109) < 0.5 ? 0xe9d3ae : 0xdcc092);

  // 1. Warm limestone storefront threshold slab (rear edge flush at z = 0)
  for (let z = 0; z <= 18; z += 1) {
    for (let x = 1; x <= 30; x += 1) {
      if (z === 18 && (x === 1 || x === 30)) continue;
      g.set(x, 0, z, stoneEdge(x, 0, z), 'stone');
      if (z <= 17 && !(z === 17 && (x === 1 || x === 30))) {
        g.set(x, 1, z, stoneTop(x, 1, z), 'ashlar');
      }
    }
  }
  // Low shopfront wooden wainscoting sill ledge flush at z = 0
  g.box(1, 2, 0, 30, 5, 1, wallOak, 'timber');
  g.box(1, 6, 0, 30, 6, 1, frameOak, 'timber');

  // Subtle flour dusting speckles on the stone slab near the baskets
  for (const [fx, fz] of [[18, 16], [19, 17], [22, 16], [15, 14], [24, 15]]) {
    g.set(fx, 1, fz, scoreFlour(fx, 1, fz), 'plaster');
  }

  // 2. Bakery A-frame wooden chalkboard sign (left side, x = 2..12)
  // Bridge every Z step with face-adjacent voxels so 6-neighbor grounding stays 100% intact.
  const signLeft = 2;
  const signRight = 12;
  const apexY = 20;
  const apexZ = 8.5;
  const zFrontByY = new Map();
  const zRearByY = new Map();

  for (let y = 2; y <= apexY; y += 1) {
    const t = (y - 2) / (apexY - 2);
    zFrontByY.set(y, Math.round(13.5 + (apexZ - 13.5) * t));
    zRearByY.set(y, Math.round(3.5 + (apexZ - 3.5) * t));
  }

  for (let y = 2; y <= apexY; y += 1) {
    const zFront = zFrontByY.get(y);
    const zRear = zRearByY.get(y);
    const zFrontPrev = y > 2 ? zFrontByY.get(y - 1) : zFront;
    const zRearPrev = y > 2 ? zRearByY.get(y - 1) : zRear;

    const frontMin = Math.min(zFront, zFrontPrev);
    const frontMax = Math.max(zFront, zFrontPrev);
    const rearMin = Math.min(zRear, zRearPrev);
    const rearMax = Math.max(zRear, zRearPrev);

    // Side oak legs (front & rear splayed pairs, face-connected)
    for (let z = frontMin; z <= frontMax; z += 1) {
      g.set(signLeft, y, z, frameOak(signLeft, y, z), 'timber');
      g.set(signRight, y, z, frameOak(signRight, y, z), 'timber');
    }
    for (let z = rearMin; z <= rearMax; z += 1) {
      g.set(signLeft, y, z, frameOak(signLeft, y, z), 'timber');
      g.set(signRight, y, z, frameOak(signRight, y, z), 'timber');
    }

    // Bottom rails, slate chalkboard panels & top rail
    if (y >= 4 && y <= 19) {
      const isBorderY = y === 4 || y === 19;
      for (let x = signLeft + 1; x <= signRight - 1; x += 1) {
        for (let z = frontMin; z <= frontMax; z += 1) {
          g.set(x, y, z, isBorderY ? frameOak(x, y, z) : slateCol(x, y, z), isBorderY ? 'timber' : 'stone');
        }
        for (let z = rearMin; z <= rearMax; z += 1) {
          g.set(x, y, z, isBorderY ? frameOak(x, y, z) : slateCol(x, y, z), isBorderY ? 'timber' : 'stone');
        }
      }
    }
  }
  // Wooden apex ridge bar & brass hinges
  g.box(signLeft, apexY, 8, signRight, apexY + 1, 9, frameOak, 'timber');
  g.set(signLeft, apexY, 9, brassCol(signLeft, apexY, 9), 'brass');
  g.set(signRight, apexY, 9, brassCol(signRight, apexY, 9), 'brass');
  // Side spreader braces locking A-frame open
  for (let z = 4; z <= 13; z += 1) {
    g.set(signLeft, 6, z, frameOak(signLeft, 6, z), 'timber');
    g.set(signRight, 6, z, frameOak(signRight, 6, z), 'timber');
  }

  // Chalk drawing & menu lines directly on the outer front slate surface
  const chalkPts = [
    // Tiny golden loaf/croissant icon at top center (y = 15..17)
    [5, 16], [6, 17], [7, 17], [8, 17], [9, 16],
    [6, 16], [7, 16], [8, 16],
    // Menu text line 1 (cream chalk, y = 13)
    [4, 13], [5, 13], [6, 13], [8, 13], [9, 13], [10, 13],
    // Menu text line 2 (cream chalk, y = 10)
    [4, 10], [5, 10], [7, 10], [8, 10], [9, 10],
    // Menu price/accent line 3 (gold chalk, y = 7)
    [5, 7], [6, 7], [7, 7], [8, 7], [9, 7],
  ];
  for (const [cx, cy] of chalkPts) {
    const zFront = zFrontByY.get(cy);
    const zFrontPrev = cy > 2 ? zFrontByY.get(cy - 1) : zFront;
    const zOuter = Math.max(zFront, zFrontPrev);
    const useGold = cy === 16 || cy === 17 || cy === 7;
    if (g.inBounds(cx, cy, zOuter)) {
      g.set(cx, cy, zOuter, useGold ? chalkGold(cx, cy, zOuter) : chalkCream(cx, cy, zOuter), 'plaster');
    }
  }

  // 3. Burlap flour sack leaning against rear sill between sign and display bench
  for (let y = 2; y <= 8; y += 1) {
    const r = y <= 5 ? 2.1 : y === 6 ? 1.8 : y === 7 ? 1.2 : 1.5;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const vx = 14 + dx;
          const vz = 3 + dz;
          if (g.inBounds(vx, y, vz)) {
            const isTie = y === 7;
            g.set(vx, y, vz, isTie ? twineCol(vx, y, vz) : sackCol(vx, y, vz), 'fabric');
          }
        }
      }
    }
  }

  // 4. Low slatted bakery display bench (right-rear, x = 16..29, z = 2..10, y = 2..5)
  for (const lx of [17, 28]) {
    g.box(lx, 2, 2, lx + 1, 4, 3, frameOak, 'timber');
    g.box(lx, 2, 9, lx + 1, 4, 10, frameOak, 'timber');
  }
  g.box(16, 5, 2, 29, 5, 10, benchOak, 'timber');

  // 5. Rear woven wicker bread basket seated on display bench (cx = 22.5, cz = 6.2)
  addWickerBasket(g, 22.5, 6.2, 6, 11, 4.6, 3.0, 5.4, 3.6, wickerA, wickerB, wickerRim, linenCol);
  // Arched side handles on rear basket
  strand(g, [[17, 11, 6], [17, 13, 6], [18, 13, 6], [18, 11, 6]], wickerRim, 0, 'timber');
  strand(g, [[28, 11, 6], [28, 13, 6], [27, 13, 6], [27, 11, 6]], wickerRim, 0, 'timber');

  // Sourdough boules inside rear basket
  addBreadBoule(g, 20.5, 10.2, 6.5, 2.3, 2.2, 2.2, crustGold, scoreFlour);
  addBreadBoule(g, 24.5, 10.0, 7.0, 2.1, 2.0, 2.0, crustDark, scoreFlour);

  // Three long slender crusty baguettes standing angled solidly out of rear basket
  const baguettes = [
    [[19, 10, 5], [20, 13, 5], [21, 16, 4], [22, 18, 4]],
    [[22, 10, 5], [23, 13, 4], [24, 16, 4], [25, 19, 3]],
    [[25, 10, 5], [26, 13, 5], [27, 16, 4], [27, 18, 4]],
  ];
  for (const pts of baguettes) {
    strand(g, pts, baguetteCrust, 0.75, 'plaster');
    // Subtle pale flour score notches along baguette face
    const mid = pts[2];
    if (g.inBounds(mid[0], mid[1], mid[2] + 1)) {
      g.set(mid[0], mid[1], mid[2] + 1, scoreFlour(mid[0], mid[1], mid[2] + 1), 'plaster');
    }
  }

  // 6. Front round woven wicker basket grounded on stone apron (cx = 20.5, cz = 14)
  addWickerBasket(g, 20.5, 14.0, 2, 6, 3.6, 3.2, 4.3, 3.8, wickerA, wickerB, wickerRim, linenCol);
  // Warm batard loaves nestled inside front basket
  addBreadBoule(g, 19.2, 5.2, 13.8, 2.0, 1.9, 1.6, crustGold, scoreFlour);
  addBreadBoule(g, 22.0, 5.0, 14.2, 1.9, 1.8, 1.5, crustDark, scoreFlour);

  // Braided crescent roll resting gently in the front valley
  strand(g, [[20, 6, 15], [21, 6, 16], [22, 6, 15]], baguetteCrust, 0.55, 'plaster');

  g.pruneFloatingVoxels?.({ minY: 0 });

  return finish(buildId, g, ctx, {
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
