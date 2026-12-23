import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_canal_flower_trough_empty';
const VS = 0.016;

const MATERIAL_KEYS = [
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function hash2(x, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function buildGrid() {
  // ~1.89 m long x 0.72 m wide x 0.67 m tall at VS = 0.016
  const W = 118;
  const H = 42;
  const D = 45;
  const cx = Math.floor(W / 2);

  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Fine carved limestone / ashlar grain
  const stoneXY = paint('ashlar', 0xbab3a4, { plane: 'xy', courseH: 6, blockW: 14, mortar: true, variance: 0.045 });
  const stoneZY = paint('ashlar', 0xb8b0a0, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.045 });
  const stoneXZ = paint('ashlar', 0xc2bbac, { plane: 'xz', blockW: 14, blockD: 12, mortar: true, variance: 0.04 });
  const copingStone = paint('ashlar', 0xcac3b5, { mortar: false, variance: 0.03 });
  const darkRecessStone = paint('ashlar', 0x918a7c, { mortar: false, variance: 0.04 });
  const innerDryStone = paint('ashlar', 0x857e72, { mortar: false, variance: 0.035 });
  const ironPaint = paint('metal', 0x262a31, { variance: 0.045 });
  const forgedIron = paint('metal', 0x333942, { variance: 0.04 });
  const brassFrame = paint('metal', 0xbf963f, { variance: 0.04 });
  const brassFace = (x, y, z) => {
    const n = hash2(x, y, 71) * 0.08;
    return mixHex(0xa88132, 0xcba34c, 0.35 + n);
  };
  const brassBright = 0xe3c36a;

  // ---------------------------------------------------------------------------
  // 1. Carved Stone Lion-Paw / Block Feet (y = 0..7, 4 corner plinth feet)
  // ---------------------------------------------------------------------------
  const footCentersX = [14, W - 15];
  const footCentersZ = [10, D - 11];
  for (const fx of footCentersX) {
    for (const fz of footCentersZ) {
      // Base claw pad (y = 0..1)
      grid.box(fx - 7, 0, fz - 5, fx + 7, 1, fz + 5, darkRecessStone, 'stone');
      // Sculpted lion-paw toes protruding slightly outward along +/- Z
      const toeDirZ = fz < D / 2 ? -1 : 1;
      for (const tx of [-5, -1, 3]) {
        const tz0 = toeDirZ < 0 ? fz - 6 : fz + 4;
        const tz1 = toeDirZ < 0 ? fz - 4 : fz + 6;
        grid.box(fx + tx - 1, 0, tz0, fx + tx + 1, 2, tz1, copingStone, 'stone');
        // Vertical knuckle ridge
        grid.box(fx + tx, 2, tz0 + (toeDirZ < 0 ? 1 : 0), fx + tx, 3, tz1 - (toeDirZ < 0 ? 0 : 1), copingStone, 'stone');
      }
      // Foot ankle / molded block stepping up to trough belly (y = 2..7)
      grid.box(fx - 6, 2, fz - 4, fx + 6, 4, fz + 4, stoneXY, 'ashlar');
      grid.box(fx - 5, 5, fz - 3, fx + 5, 7, fz + 3, copingStone, 'stone');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Stepped Lower Stone Plinth Belly (y = 6..10)
  // ---------------------------------------------------------------------------
  for (let y = 6; y <= 10; y += 1) {
    const inset = y === 6 ? 2 : y === 7 ? 1 : 0;
    const x0 = 6 + inset;
    const x1 = W - 7 - inset;
    const z0 = 6 + inset;
    const z1 = D - 7 - inset;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
        const c = y === 6 ? darkRecessStone(x, y, z) : (isEdge ? stoneXY(x, y, z) : innerDryStone(x, y, z));
        grid.set(x, y, z, c, y === 6 ? 'stone' : 'ashlar');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Main Trough Body Walls (y = 11..32, solid outer shell, hollow DRY interior)
  // ---------------------------------------------------------------------------
  const bodyX0 = 5;
  const bodyX1 = W - 6;
  const bodyZ0 = 5;
  const bodyZ1 = D - 6;
  const wallT = 6;

  const inX0 = bodyX0 + wallT;
  const inX1 = bodyX1 - wallT;
  const inZ0 = bodyZ0 + wallT;
  const inZ1 = bodyZ1 - wallT;

  for (let y = 11; y <= 32; y += 1) {
    for (let z = bodyZ0; z <= bodyZ1; z += 1) {
      for (let x = bodyX0; x <= bodyX1; x += 1) {
        // Hollow interior cavity starting at y = 13 (solid stone basin floor y = 11..12)
        if (y >= 13 && x >= inX0 && x <= inX1 && z >= inZ0 && z <= inZ1) continue;

        // Corner bevel chamfer
        const isCorner = (x === bodyX0 || x === bodyX1) && (z === bodyZ0 || z === bodyZ1);
        if (isCorner) continue;

        // Recessed decorative side panels on front/back faces (skip outer layer)
        const inPanelY = y >= 15 && y <= 28;
        const inFrontBackPanelX = (x >= 16 && x <= 44) || (x >= W - 45 && x <= W - 17);
        const onFrontBackOuter = z === bodyZ0 || z === bodyZ1;
        if (inPanelY && onFrontBackOuter && inFrontBackPanelX) continue;

        // Recessed decorative side panels on left/right end faces
        const inSidePanelZ = z >= 13 && z <= D - 14;
        const onSideOuter = x === bodyX0 || x === bodyX1;
        if (inPanelY && onSideOuter && inSidePanelZ) continue;

        const isInsideWall = y >= 13 && (x === inX0 - 1 || x === inX1 + 1 || z === inZ0 - 1 || z === inZ1 + 1);
        const isRecessFace = inPanelY && (
          ((z === bodyZ0 + 1 || z === bodyZ1 - 1) && inFrontBackPanelX) ||
          ((x === bodyX0 + 1 || x === bodyX1 - 1) && inSidePanelZ)
        );
        const isFloor = y <= 12 && x >= inX0 && x <= inX1 && z >= inZ0 && z <= inZ1;

        let c;
        let mat = 'ashlar';
        if (isFloor || isInsideWall) {
          c = innerDryStone(x, y, z);
          mat = 'stone';
        } else if (isRecessFace) {
          c = darkRecessStone(x, y, z);
          mat = 'stone';
        } else if (onSideOuter) {
          c = stoneZY(x, y, z);
        } else {
          c = stoneXY(x, y, z);
        }
        grid.set(x, y, z, c, mat);
      }
    }
  }

  // Subtle carved frame molding inside the front/back recessed panels
  for (const [px0, px1] of [[18, 42], [W - 43, W - 19]]) {
    for (const pz of [bodyZ0 + 1, bodyZ1 - 1]) {
      for (let y = 17; y <= 26; y += 1) {
        for (let x = px0; x <= px1; x += 1) {
          const isEdge = y === 17 || y === 26 || x === px0 || x === px1;
          if (isEdge) grid.set(x, y, pz, copingStone(x, y, pz), 'stone');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Internal Slotted Dark-Iron Drainage Grate (resting flush on dry floor y=13)
  // ---------------------------------------------------------------------------
  const gx0 = cx - 9;
  const gx1 = cx + 9;
  const gz0 = Math.floor(D / 2) - 5;
  const gz1 = Math.floor(D / 2) + 5;
  for (let z = gz0; z <= gz1; z += 1) {
    for (let x = gx0; x <= gx1; x += 1) {
      const isFrame = x === gx0 || x === gx1 || z === gz0 || z === gz1;
      const isBar = (x - gx0) % 3 === 0 || z === Math.floor(D / 2);
      if (isFrame || isBar) {
        grid.set(x, 13, z, isFrame ? forgedIron(x, 13, z) : ironPaint(x, 13, z), isFrame ? 'forged_metal' : 'iron');
      } else {
        // Dark dry recessed drain channel beneath the slots
        grid.set(x, 12, z, 0x3b3833, 'stone');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Chamfered Overhanging Stone Coping Rim (y = 33..38, open dry top)
  // ---------------------------------------------------------------------------
  const rimTiers = [
    { y: 33, out: 1 }, // under-corbel step
    { y: 34, out: 2 }, // overhang drip edge
    { y: 35, out: 3 }, // wide coping fascia
    { y: 36, out: 3 }, // wide coping fascia
    { y: 37, out: 2 }, // upper chamfer
    { y: 38, out: 1 }, // top beveled crown
  ];
  for (const tier of rimTiers) {
    const x0 = bodyX0 - tier.out;
    const x1 = bodyX1 + tier.out;
    const z0 = bodyZ0 - tier.out;
    const z1 = bodyZ1 + tier.out;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Keep the top hollow and open down to the dry stone interior
        if (x >= inX0 && x <= inX1 && z >= inZ0 && z <= inZ1) continue;
        // Mitered outer corners
        if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        const c = tier.y >= 37
          ? stoneXZ(x, tier.y, z)
          : tier.y === 33
            ? darkRecessStone(x, tier.y, z)
            : copingStone(x, tier.y, z);
        grid.set(x, tier.y, z, c, 'stone');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Riveted Dark Iron Strap Brackets (wrapping corners & mid-sides)
  // ---------------------------------------------------------------------------
  const strapXs = [10, W - 11];
  for (const sx of strapXs) {
    // Horizontal iron band wrapping front/back + corners near upper & lower body
    for (const bandY of [13, 30]) {
      // Front and back wraps
      for (let y = bandY; y <= bandY + 1; y += 1) {
        for (const z of [bodyZ0 - 1, bodyZ1 + 1]) {
          for (let x = sx - 4; x <= sx + 4; x += 1) {
            if (x >= bodyX0 && x <= bodyX1) {
              grid.set(x, y, z, ironPaint(x, y, z), 'iron');
            }
          }
        }
        // Corner side wraps
        const endX = sx < W / 2 ? bodyX0 - 1 : bodyX1 + 1;
        for (let z = bodyZ0; z <= bodyZ0 + 7; z += 1) {
          grid.set(endX, y, z, ironPaint(endX, y, z), 'iron');
        }
        for (let z = bodyZ1 - 7; z <= bodyZ1; z += 1) {
          grid.set(endX, y, z, ironPaint(endX, y, z), 'iron');
        }
      }
      // Raised iron rivets on straps
      for (const rx of [sx - 3, sx, sx + 3]) {
        if (rx < bodyX0 + 1 || rx > bodyX1 - 1) continue;
        grid.set(rx, bandY, bodyZ0 - 2, forgedIron(rx, bandY, bodyZ0 - 2), 'forged_metal');
        grid.set(rx, bandY, bodyZ1 + 2, forgedIron(rx, bandY, bodyZ1 + 2), 'forged_metal');
      }
      const rivetEndX = sx < W / 2 ? bodyX0 - 2 : bodyX1 + 2;
      for (const rz of [bodyZ0 + 3, bodyZ0 + 6, bodyZ1 - 6, bodyZ1 - 3]) {
        grid.set(rivetEndX, bandY, rz, forgedIron(rivetEndX, bandY, rz), 'forged_metal');
      }
    }
    // Vertical iron strap spine joining upper and lower bands on front/back
    for (let y = 13; y <= 31; y += 1) {
      grid.set(sx, y, bodyZ0 - 1, forgedIron(sx, y, bodyZ0 - 1), 'forged_metal');
      grid.set(sx, y, bodyZ1 + 1, forgedIron(sx, y, bodyZ1 + 1), 'forged_metal');
      if (y === 18 || y === 25) {
        grid.set(sx, y, bodyZ0 - 2, 0x454c57, 'forged_metal');
        grid.set(sx, y, bodyZ1 + 2, 0x454c57, 'forged_metal');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Embossed Framed Brass Front Medallion Plaque (front +Z face, center X)
  // ---------------------------------------------------------------------------
  const py0 = 16;
  const py1 = 27;
  const px0 = cx - 10;
  const px1 = cx + 10;
  const plaqueZ = bodyZ1 + 1;
  // Backing stone pad slightly proud of the ashlar
  for (let y = py0; y <= py1; y += 1) {
    for (let x = px0; x <= px1; x += 1) {
      const isOuterFrame = y === py0 || y === py1 || x === px0 || x === px1;
      const isInnerEdge = y === py0 + 1 || y === py1 - 1 || x === px0 + 1 || x === px1 - 1;
      if (isOuterFrame) {
        grid.set(x, y, plaqueZ, brassFrame(x, y, plaqueZ), 'brass');
        grid.set(x, y, plaqueZ + 1, brassFrame(x, y, plaqueZ + 1), 'brass');
      } else if (isInnerEdge) {
        grid.set(x, y, plaqueZ, brassFrame(x, y, plaqueZ), 'brass');
      } else {
        grid.set(x, y, plaqueZ, brassFace(x, y, plaqueZ), 'brass');
      }
    }
  }
  // Raised corner rivets on the brass plaque
  for (const rx of [px0 + 1, px1 - 1]) {
    for (const ry of [py0 + 1, py1 - 1]) {
      grid.set(rx, ry, plaqueZ + 1, brassBright, 'brass');
    }
  }
  // Embossed central heraldic diamond / rosette emblem
  const pcy = (py0 + py1) * 0.5;
  for (let y = py0 + 2; y <= py1 - 2; y += 1) {
    for (let x = px0 + 4; x <= px1 - 4; x += 1) {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - pcy);
      if (dx + dy * 1.4 <= 5.2 && dx + dy * 1.4 >= 3.2) {
        grid.set(x, y, plaqueZ + 1, brassBright, 'brass');
      } else if (dx <= 1.1 && dy <= 1.1) {
        grid.set(x, y, plaqueZ + 1, brassBright, 'brass');
      }
    }
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const grid = buildGrid();
  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Canal Stone Flower Trough Empty',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    dryEmpty: true,
    fluidContainers: [
      {
        id: 'trough_basin',
        kind: 'open_top_planter_basin',
        closedShell: true,
        capacityLiters: 210,
        initialVolumeLiters: 0,
        initialMass: 0,
        drainageGrate: true,
      },
    ],
    materials: MATERIAL_KEYS,
  },
};

export const entries = [entry];
export default build;
