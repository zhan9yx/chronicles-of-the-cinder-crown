import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_loot_bandit_ironbound_chest';
const VS = 0.010;
const MAT_KEYS = ['timber', 'endgrain', 'forged_metal', 'iron', 'metal', 'brass'];

const C = Object.freeze({
  oakBase: 0x523823,
  oakDark: 0x3b2617,
  oakLight: 0x67472d,
  oakEnd: 0x3f2919,
  ironBase: 0x2c3138,
  ironDark: 0x1e2227,
  ironEdge: 0x414852,
  rivet: 0x616b78,
  rivetTip: 0x7a8594,
  steel: 0x525b66,
  brassAccent: 0x99783a,
  brassDark: 0x6b5224,
  keyhole: 0x101215,
});

function hash3(x, y, z, s = 7) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * k);
  return (r << 16) | (g << 8) | bl;
}

function buildGrid() {
  const dimX = 104;
  const dimY = 70;
  const dimZ = 68;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  const paintOakXY = paint('timber', C.oakBase, { plane: 'xy', plankW: 6, plankLen: 36, variance: 0.08 });
  const paintOakZY = paint('timber', C.oakBase, { plane: 'zy', plankW: 6, plankLen: 28, variance: 0.08 });
  const paintOakXZ = paint('timber', C.oakBase, { plane: 'xz', plankW: 5, plankLen: 36, variance: 0.08, grainAxis: 'x' });
  const paintEnd = paint('endgrain', C.oakEnd, { variance: 0.07 });
  const paintIron = paint('metal', C.ironBase, { variance: 0.06 });

  const cx = 52;
  const cz = 34;

  // Helper: rough-hewn oak plank tone with subtle edge darkening
  function oakWallColor(x, y, z, plane, bevel = false) {
    let col = plane === 'xy' ? paintOakXY(x, y, z) : plane === 'zy' ? paintOakZY(x, y, z) : paintOakXZ(x, y, z);
    const n = hash3(x >> 1, y >> 1, z >> 1, 13);
    if (y < 14) col = mixHex(col, C.oakDark, (14 - y) * 0.025);
    if (bevel) col = mixHex(col, C.oakDark, 0.34);
    else if (n > 0.86) col = mixHex(col, C.oakLight, 0.14);
    return col;
  }

  function ironTone(x, y, z, raised = false) {
    const base = paintIron(x, y, z);
    const n = hash3(x, y, z, 31);
    let col = mixHex(base, raised ? C.ironEdge : C.ironDark, n * 0.25);
    if (raised && ((x + y + z) & 3) === 0) col = mixHex(col, C.ironEdge, 0.22);
    return col;
  }

  function setRivet(x, y, z, nx, ny, nz) {
    g.set(x, y, z, C.rivet, 'metal');
    if (nx !== 0) {
      g.set(x + nx, y, z, C.rivetTip, 'metal');
      g.set(x, y + 1, z, C.ironEdge, 'forged_metal');
      g.set(x, y - 1, z, C.ironDark, 'forged_metal');
      g.set(x, y, z + 1, C.ironEdge, 'forged_metal');
      g.set(x, y, z - 1, C.ironDark, 'forged_metal');
    } else if (nz !== 0) {
      g.set(x, y, z + nz, C.rivetTip, 'metal');
      g.set(x + 1, y, z, C.ironEdge, 'forged_metal');
      g.set(x - 1, y, z, C.ironDark, 'forged_metal');
      g.set(x, y + 1, z, C.ironEdge, 'forged_metal');
      g.set(x, y - 1, z, C.ironDark, 'forged_metal');
    } else if (ny !== 0) {
      g.set(x, y + ny, z, C.rivetTip, 'metal');
      g.set(x + 1, y, z, C.ironEdge, 'forged_metal');
      g.set(x - 1, y, z, C.ironDark, 'forged_metal');
      g.set(x, y, z + 1, C.ironEdge, 'forged_metal');
      g.set(x, y, z - 1, C.ironDark, 'forged_metal');
    }
  }

  // 1. Timber skid feet with angled sled ends and iron sole runners (y = 0..4)
  const skidXs = [
    [13, 21],
    [83, 91],
  ];
  for (const [sx0, sx1] of skidXs) {
    for (let y = 0; y <= 4; y++) {
      const zTrim = y === 0 ? 3 : y === 1 ? 1 : 0;
      const zStart = 11 + zTrim;
      const zEnd = 57 - zTrim;
      for (let z = zStart; z <= zEnd; z++) {
        for (let x = sx0; x <= sx1; x++) {
          if (y === 0) {
            g.set(x, y, z, ironTone(x, y, z, false), 'iron');
          } else if (z === zStart || z === zEnd) {
            g.set(x, y, z, paintEnd(x, y, z), 'endgrain');
          } else {
            g.set(x, y, z, oakWallColor(x, y, z, 'zy', x === sx0 || x === sx1), 'timber');
          }
        }
      }
    }
  }

  // Lower cross-ties uniting the skids under the chest floor (y = 3..4)
  for (let x = 14; x <= 90; x++) {
    for (let y = 3; y <= 4; y++) {
      for (let z = 14; z <= 54; z++) {
        if (z <= 19 || z >= 49 || (x >= 46 && x <= 58)) {
          g.set(x, y, z, oakWallColor(x, y, z, 'xz', y === 3), 'timber');
        }
      }
    }
  }

  // 2. Main rugged oak chest body (y = 5..35), slight outward batter near top
  const xMinBase = 10;
  const xMaxBase = 94;
  const zMinBase = 12;
  const zMaxBase = 56;

  for (let y = 5; y <= 35; y++) {
    const flare = y >= 32 ? 1 : 0;
    const x0 = xMinBase - flare;
    const x1 = xMaxBase + flare;
    const z0 = zMinBase - flare;
    const z1 = zMaxBase + flare;
    const isPlankSeam = (y % 6) === 5;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onFront = z === z1;
        const onBack = z === z0;
        const onLeft = x === x0;
        const onRight = x === x1;
        // Hollow interior except thick base floor & rim
        if (y > 7 && y < 33 && x > x0 + 3 && x < x1 - 3 && z > z0 + 3 && z < z1 - 3) continue;
        // Slight recessed plank seam along exterior faces
        const outerFace = onFront || onBack || onLeft || onRight;
        if (outerFace && isPlankSeam && y < 33) {
          g.set(x, y, z, mixHex(C.oakDark, C.keyhole, 0.2), 'timber');
          continue;
        }
        if (onFront || onBack) {
          g.set(x, y, z, oakWallColor(x, y, z, 'xy', y === 35 || y === 5), 'timber');
        } else if (onLeft || onRight) {
          g.set(x, y, z, oakWallColor(x, y, z, 'zy', y === 35 || y === 5), 'timber');
        } else {
          g.set(x, y, z, oakWallColor(x, y, z, 'xz', false), 'timber');
        }
      }
    }
  }

  // Thick overhanging wooden lip between body and lid (y = 35..37)
  for (let y = 35; y <= 37; y++) {
    const expand = y === 36 ? 2 : 1;
    const x0 = xMinBase - expand;
    const x1 = xMaxBase + expand;
    const z0 = zMinBase - expand;
    const z1 = zMaxBase + expand;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (y === 36 && x > x0 + 4 && x < x1 - 4 && z > z0 + 4 && z < z1 - 4) continue;
        if (x === x0 || x === x1) {
          g.set(x, y, z, paintEnd(x, y, z), 'endgrain');
        } else if (z === z0 || z === z1) {
          g.set(x, y, z, y === 36 ? ironTone(x, y, z, true) : oakWallColor(x, y, z, 'xy', true), y === 36 ? 'forged_metal' : 'timber');
        } else {
          g.set(x, y, z, oakWallColor(x, y, z, 'xz', false), 'timber');
        }
      }
    }
  }

  // 3. Arched / beveled barrel-vaulted planked lid (y = 37..57)
  const lidHalfZ = 24;
  const lidArchH = 19;
  const lidX0 = xMinBase - 1;
  const lidX1 = xMaxBase + 1;

  for (let z = cz - lidHalfZ; z <= cz + lidHalfZ; z++) {
    const dz = Math.abs(z - cz) / lidHalfZ;
    // Slightly chamfered barrel arch profile
    const archY = Math.round(lidArchH * Math.pow(Math.max(0, 1 - dz * dz * 0.92), 0.68));
    const topY = 37 + archY;
    const staveGroove = Math.abs(z - cz) % 5 === 2;
    for (let x = lidX0; x <= lidX1; x++) {
      const endCap = x === lidX0 || x === lidX1;
      const startY = endCap ? 37 : Math.max(37, topY - 4);
      for (let y = startY; y <= topY; y++) {
        if (endCap) {
          g.set(x, y, z, y === topY ? oakWallColor(x, y, z, 'zy', true) : oakWallColor(x, y, z, 'zy', false), 'timber');
        } else if (y === topY) {
          const seam = staveGroove && dz < 0.95;
          g.set(x, y, z, seam ? C.oakDark : oakWallColor(x, y, z, 'xz', false), 'timber');
        } else {
          g.set(x, y, z, oakWallColor(x, y, z, 'xz', false), 'timber');
        }
      }
    }
  }

  // Slightly raised forged ridge strip along the crown of the lid (subtle iron spine)
  for (let x = lidX0 + 1; x <= lidX1 - 1; x++) {
    for (let z = cz - 2; z <= cz + 2; z++) {
      if (Math.abs(z - cz) <= 1 || x % 6 === 0) {
        g.set(x, 57, z, ironTone(x, 57, z, Math.abs(z - cz) === 0), 'forged_metal');
      }
    }
  }

  // 4. Heavy lower & upper horizontal wrought-iron girth straps around the box
  const girthBands = [
    [6, 9],
    [32, 34],
  ];
  for (const [gy0, gy1] of girthBands) {
    const ext = gy0 >= 30 ? 2 : 1;
    const x0 = xMinBase - ext;
    const x1 = xMaxBase + ext;
    const z0 = zMinBase - ext;
    const z1 = zMaxBase + ext;
    for (let y = gy0; y <= gy1; y++) {
      for (let x = x0; x <= x1; x++) {
        const raised = y === gy0 || y === gy1;
        g.set(x, y, z0, ironTone(x, y, z0, raised), 'forged_metal');
        g.set(x, y, z1, ironTone(x, y, z1, raised), 'forged_metal');
      }
      for (let z = z0; z <= z1; z++) {
        const raised = y === gy0 || y === gy1;
        g.set(x0, y, z, ironTone(x0, y, z, raised), 'forged_metal');
        g.set(x1, y, z, ironTone(x1, y, z, raised), 'forged_metal');
      }
    }
  }

  // 5. Four heavy studded wrought-iron wrap-around bands
  const wrapBands = [
    [10, 15],
    [31, 35],
    [69, 73],
    [89, 94],
  ];
  for (const [bx0, bx1] of wrapBands) {
    // Front & back vertical straps
    for (let y = 5; y <= 37; y++) {
      const flare = y >= 35 ? 2 : y >= 32 ? 1 : 0;
      const zFront = zMaxBase + flare + 1;
      const zBack = zMinBase - flare - 1;
      for (let x = bx0; x <= bx1; x++) {
        const raised = x === bx0 || x === bx1;
        g.set(x, y, zFront, ironTone(x, y, zFront, raised), 'forged_metal');
        g.set(x, y, zFront - 1, C.ironDark, 'iron');
        g.set(x, y, zBack, ironTone(x, y, zBack, raised), 'forged_metal');
        g.set(x, y, zBack + 1, C.ironDark, 'iron');
      }
      // Raised rivets on front/back bands
      if (y === 12 || y === 19 || y === 26 || y === 33) {
        const mx = Math.floor((bx0 + bx1) / 2);
        setRivet(mx, y, zFront + 1, 0, 0, 1);
        setRivet(mx, y, zBack - 1, 0, 0, -1);
      }
    }

    // Wrap continuously over the arched lid
    for (let z = cz - lidHalfZ - 1; z <= cz + lidHalfZ + 1; z++) {
      const dz = Math.min(1, Math.abs(z - cz) / lidHalfZ);
      const archY = Math.round(lidArchH * Math.pow(Math.max(0, 1 - dz * dz * 0.92), 0.68));
      const yTop = 37 + archY;
      for (let x = bx0; x <= bx1; x++) {
        const raised = x === bx0 || x === bx1;
        g.set(x, yTop + 1, z, ironTone(x, yTop + 1, z, raised), 'forged_metal');
        g.set(x, yTop, z, ironTone(x, yTop, z, false), 'iron');
      }
      // Extra thick collar along steep front/rear lid drops
      if (Math.abs(z - cz) >= lidHalfZ - 1) {
        for (let x = bx0; x <= bx1; x++) {
          for (let y = 37; y <= yTop + 1; y++) {
            g.set(x, y, z, ironTone(x, y, z, x === bx0 || x === bx1), 'forged_metal');
          }
        }
      }
      // Rivets along lid arch straps
      if (Math.abs(z - cz) === 0 || Math.abs(z - cz) === 9 || Math.abs(z - cz) === 17) {
        const mx = Math.floor((bx0 + bx1) / 2);
        setRivet(mx, yTop + 2, z, 0, 1, 0);
      }
    }
  }

  // 6. Reinforced corner gussets (triangular/L-bracket plates at all 8 corners)
  const cornersX = [
    [xMinBase - 2, 1],
    [xMaxBase + 2, -1],
  ];
  const cornersZ = [
    [zMinBase - 2, 1],
    [zMaxBase + 2, -1],
  ];
  for (const [cxEdge, dirX] of cornersX) {
    for (const [czEdge, dirZ] of cornersZ) {
      // Bottom corner gussets (y = 5..14)
      for (let y = 5; y <= 14; y++) {
        const span = Math.max(3, 11 - (y - 5));
        for (let i = 0; i < span; i++) {
          const tx = cxEdge + dirX * i;
          const tz = czEdge + dirZ * i;
          g.set(tx, y, czEdge, ironTone(tx, y, czEdge, i === span - 1), 'forged_metal');
          g.set(cxEdge, y, tz, ironTone(cxEdge, y, tz, i === span - 1), 'forged_metal');
        }
      }
      // Top corner gussets (y = 28..37)
      for (let y = 28; y <= 37; y++) {
        const span = Math.max(3, 4 + (y - 28));
        for (let i = 0; i < Math.min(span, 9); i++) {
          const tx = cxEdge + dirX * i;
          const tz = czEdge + dirZ * i;
          g.set(tx, y, czEdge, ironTone(tx, y, czEdge, i === 0 || y === 37), 'forged_metal');
          g.set(cxEdge, y, tz, ironTone(cxEdge, y, tz, i === 0 || y === 37), 'forged_metal');
        }
      }
      // Corner rivets
      setRivet(cxEdge + dirX * 4, 9, czEdge - dirZ, 0, 0, -dirZ);
      setRivet(cxEdge - dirX, 9, czEdge + dirZ * 4, -dirX, 0, 0);
      setRivet(cxEdge + dirX * 4, 33, czEdge - dirZ, 0, 0, -dirZ);
    }
  }

  // 7. Rear iron butt hinges connecting lid to body
  for (const hx of [31, 69]) {
    for (let x = hx; x <= hx + 4; x++) {
      g.set(x, 36, zMinBase - 3, C.rivet, 'metal');
      g.set(x, 37, zMinBase - 3, C.rivetTip, 'metal');
      g.set(x, 38, zMinBase - 3, C.rivet, 'metal');
    }
  }

  // 8. Forged padlock escutcheon, hinged hasp, heavy iron padlock & keyhole on front (+Z)
  const frontZ = zMaxBase + 2;
  // Shield-shaped forged escutcheon plate
  for (let y = 22; y <= 37; y++) {
    const halfW = y >= 33 ? 6 : y >= 27 ? 7 : Math.max(3, 7 - (27 - y));
    for (let x = cx - halfW; x <= cx + halfW; x++) {
      const border = Math.abs(x - cx) === halfW || y === 22 || y === 37;
      g.set(x, y, frontZ, ironTone(x, y, frontZ, border), border ? 'forged_metal' : 'iron');
      g.set(x, y, frontZ - 1, C.ironDark, 'iron');
    }
  }
  // Corner plate rivets
  setRivet(cx - 5, 34, frontZ + 1, 0, 0, 1);
  setRivet(cx + 5, 34, frontZ + 1, 0, 0, 1);
  setRivet(cx - 4, 27, frontZ + 1, 0, 0, 1);
  setRivet(cx + 4, 27, frontZ + 1, 0, 0, 1);

  // Hinged hasp strap dropping down from lid over upper lip
  for (let y = 30; y <= 43; y++) {
    const hz = y >= 38 ? frontZ + 1 : frontZ + 2;
    for (let x = cx - 2; x <= cx + 2; x++) {
      g.set(x, y, hz, ironTone(x, y, hz, Math.abs(x - cx) === 2), 'forged_metal');
      g.set(x, y, hz - 1, C.ironDark, 'iron');
    }
  }
  // Attach hasp top cleanly into lid arch
  for (let z = cz + lidHalfZ - 2; z <= frontZ + 1; z++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      g.set(x, 42, z, ironTone(x, 42, z, true), 'forged_metal');
      g.set(x, 43, z, ironTone(x, 43, z, false), 'forged_metal');
    }
  }

  // Heavy hanging iron padlock below hasp staple (y = 19..28, centered at cx)
  const lockZ = frontZ + 3;
  // Staple collar & iron U-shackle
  for (let x = cx - 2; x <= cx + 2; x++) {
    g.set(x, 30, lockZ, C.steel, 'metal');
    g.set(x, 30, lockZ - 1, C.ironEdge, 'forged_metal');
  }
  for (let y = 26; y <= 29; y++) {
    g.set(cx - 2, y, lockZ, C.rivet, 'metal');
    g.set(cx + 2, y, lockZ, C.rivet, 'metal');
    g.set(cx - 2, y, lockZ - 1, C.ironEdge, 'forged_metal');
    g.set(cx + 2, y, lockZ - 1, C.ironEdge, 'forged_metal');
  }
  // Padlock thick forged body with chamfered shoulders
  for (let y = 18; y <= 26; y++) {
    const hw = (y === 18 || y === 26) ? 3 : 4;
    for (let x = cx - hw; x <= cx + hw; x++) {
      for (let z = lockZ - 2; z <= lockZ + 1; z++) {
        const edge = Math.abs(x - cx) === hw || y === 18 || y === 26;
        g.set(x, y, z, ironTone(x, y, z, edge), 'forged_metal');
      }
    }
  }
  // Scratched brass keyhole surround & dark keyhole
  for (let y = 20; y <= 24; y++) {
    for (let x = cx - 1; x <= cx + 1; x++) {
      g.set(x, y, lockZ + 1, C.brassAccent, 'brass');
    }
  }
  g.set(cx, 23, lockZ + 1, C.keyhole, 'iron');
  g.set(cx, 22, lockZ + 1, C.keyhole, 'iron');
  g.set(cx, 21, lockZ + 1, C.keyhole, 'iron');

  // 9. Side U-bar drop handles (-X and +X)
  for (const [sideX, outDir] of [[xMinBase - 1, -1], [xMaxBase + 1, 1]]) {
    // Mounted forged backplate
    for (let y = 21; y <= 28; y++) {
      for (let z = cz - 9; z <= cz + 9; z++) {
        if ((y === 21 || y === 28) && Math.abs(z - cz) === 9) continue;
        const border = y === 21 || y === 28 || Math.abs(z - cz) === 9;
        g.set(sideX + outDir, y, z, ironTone(sideX + outDir, y, z, border), 'forged_metal');
        g.set(sideX, y, z, C.ironDark, 'iron');
      }
    }
    setRivet(sideX + outDir * 2, 26, cz - 7, outDir, 0, 0);
    setRivet(sideX + outDir * 2, 26, cz + 7, outDir, 0, 0);
    // Projecting lugs
    for (const lz of [cz - 6, cz + 6]) {
      for (let d = 1; d <= 4; d++) {
        g.set(sideX + outDir * d, 25, lz, C.steel, 'metal');
        g.set(sideX + outDir * d, 24, lz, C.ironDark, 'forged_metal');
      }
    }
    // Thick curved U-bar drop handle hanging down
    for (let y = 17; y <= 24; y++) {
      const pull = y <= 19 ? 4 : 4;
      g.set(sideX + outDir * pull, y, cz - 6, ironTone(sideX, y, cz - 6, true), 'forged_metal');
      g.set(sideX + outDir * pull, y, cz + 6, ironTone(sideX, y, cz + 6, true), 'forged_metal');
      g.set(sideX + outDir * (pull - 1), y, cz - 6, C.ironDark, 'iron');
      g.set(sideX + outDir * (pull - 1), y, cz + 6, C.ironDark, 'iron');
    }
    // Bottom grip bar (thickened slightly for chunky forged silhouette)
    for (let z = cz - 6; z <= cz + 6; z++) {
      const grip = Math.abs(z - cz) <= 3;
      g.set(sideX + outDir * 4, 17, z, C.steel, 'metal');
      g.set(sideX + outDir * 4, 16, z, ironTone(sideX, 16, z, false), 'forged_metal');
      g.set(sideX + outDir * 3, 17, z, C.ironDark, 'iron');
      if (grip) {
        g.set(sideX + outDir * 5, 17, z, C.rivet, 'metal');
        g.set(sideX + outDir * 5, 16, z, C.ironEdge, 'forged_metal');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(ctx = {}) {
  const g = buildGrid();
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  return handle;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Bandit Ironbound Chest',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    silhouette: 'arched planked oak bandit strongbox on sled skids with studded wrought-iron bands, corner gussets, oversized forged padlock hasp, and U-bar drop handles',
    materialKeys: MAT_KEYS,
    voxelSizeMeters: VS,
    palette: C,
  },
};

export const entries = [entry];
export default build;
