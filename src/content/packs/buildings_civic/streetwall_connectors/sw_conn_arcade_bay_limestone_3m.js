import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_arcade_bay_limestone_3m';
export const name = 'Limestone Commercial Arcade Bay (3m)';
export const nameZh = '石灰岩连续商街拱廊标准跨';
export const category = 'building';
export const subGroup = 'arcade';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;

function hash2(a, b, seed = 31) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 73) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const limeAshlarXY = paint('ashlar', 0xc8bfa9, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.07 });
const limeAshlarZY = paint('ashlar', 0xc3b9a2, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.07 });
const limeAshlarXZ = paint('ashlar', 0xbab09a, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.06 });
const plinthStoneXY = paint('ashlar', 0x7b7870, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.08 });
const plinthStoneZY = paint('ashlar', 0x77736b, { plane: 'zy', courseH: 4, blockW: 9, variance: 0.08 });
const vaultStone = paint('ashlar', 0xa69d8b, { courseH: 4, blockW: 8, variance: 0.07 });
const trimStone = paint('ashlar', 0xd8d0be, { courseH: 4, blockW: 9, variance: 0.04, mortar: false });
const ironPaint = paint('metal', 0x2f343a, { variance: 0.05 });
const roofTile = paint('tile', 0x5c4f49, { courseH: 4, blockW: 7, variance: 0.08 });

const MOSS_PALETTE = [0x465d35, 0x526b3d, 0x3b4e2d, 0x5e7646];
const MORTAR_DARK = 0x575148;
const VOUSSOIR_LIGHT = 0xd6ceb9;
const VOUSSOIR_ALT = 0xc5baa1;

function addWallLantern(g, anchorX, baseY, faceZ) {
  // Wrought-iron wall plate anchored to pier faceZ
  for (let dy = -2; dy <= 2; dy++) {
    g.set(anchorX, baseY + dy, faceZ + 1, ironPaint(anchorX, baseY + dy, faceZ + 1), 'iron');
  }
  g.set(anchorX - 1, baseY, faceZ + 1, 0x393f46, 'forged_metal');
  g.set(anchorX + 1, baseY, faceZ + 1, 0x393f46, 'forged_metal');

  // Horizontal forged-iron bracket arm projecting forward (+Z)
  for (let dz = 2; dz <= 6; dz++) {
    g.set(anchorX, baseY + 2, faceZ + dz, ironPaint(anchorX, baseY + 2, faceZ + dz), 'iron');
  }
  // Curved scroll brace underneath the arm
  g.set(anchorX, baseY - 1, faceZ + 2, 0x2d3138, 'forged_metal');
  g.set(anchorX, baseY, faceZ + 3, 0x2d3138, 'forged_metal');
  g.set(anchorX, baseY + 1, faceZ + 4, 0x2d3138, 'forged_metal');

  // Lantern hanger ring and stepped iron cap
  const lx = anchorX;
  const lz = faceZ + 6;
  const capY = baseY + 1;
  g.set(lx, capY, lz, 0x353b42, 'iron');
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 1, lz + dz, ironPaint(lx + dx, capY - 1, lz + dz), 'iron');
    }
  }
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      g.set(lx + dx, capY, lz + dz, 0x3c4148, 'forged_metal');
    }
  }

  // Lantern housing (y = capY - 6 .. capY - 2): glass enclosure + emissive_rune core
  for (let y = capY - 6; y <= capY - 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const edgeX = Math.abs(dx) === 2;
        const edgeZ = Math.abs(dz) === 2;
        if (edgeX && edgeZ) {
          g.set(lx + dx, y, lz + dz, 0x2a2f35, 'iron');
        } else if (edgeX || edgeZ) {
          g.set(lx + dx, y, lz + dz, 0xc8dce3, 'glass');
        } else if (dx === 0 && dz === 0 && y >= capY - 5 && y <= capY - 3) {
          g.set(lx, y, lz, y === capY - 4 ? 0xffdf99 : 0xf4b95e, 'emissive_rune');
        }
      }
    }
  }

  // Lantern bottom pan and finial
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 7, lz + dz, 0x2c3037, 'forged_metal');
    }
  }
  g.set(lx, capY - 8, lz, 0x8d7244, 'brass');
}

export function build(opts = {}) {
  const W = 64; // 4.00m wide
  const H = 88; // 5.50m tall
  const D = 28; // 1.75m deep
  const g = grid(W, H, D, voxelSizeMeters);

  // Arch geometry: hollow walkable opening x = 12..51 (40 vox = 2.50m wide)
  // Springer at y = 36 (2.25m), radius R = 20, crown y = 56 (3.50m tall)
  const zBack = 2;
  const zFront = 22;
  const pierLMax = 11;
  const pierRMin = 52;
  const archCx = 31.5;
  const archCy = 36;
  const archR = 20;

  // 1. Main piers, spandrel masonry, and barrel vault (y = 0..70)
  for (let y = 0; y <= 70; y++) {
    for (let z = zBack; z <= zFront; z++) {
      for (let x = 0; x < W; x++) {
        const isFront = z === zFront;
        const isBack = z === zBack;
        const inLeftPier = x <= pierLMax;
        const inRightPier = x >= pierRMin;

        // Check hollow arch opening
        let insideOpening = false;
        if (!inLeftPier && !inRightPier) {
          if (y < archCy) {
            insideOpening = true;
          } else {
            const dx = x - archCx;
            const dy = y - archCy;
            if (dx * dx + dy * dy < archR * archR) {
              insideOpening = true;
            }
          }
        }
        if (insideOpening) continue;

        // Chamfered plinth molding at y = 0..9
        if (y <= 9) {
          const isBaseCourse = y <= 5;
          const isSideFace = x === 0 || x === W - 1;
          const col = isSideFace ? plinthStoneZY(x, y, z) : plinthStoneXY(x, y, z);
          g.set(x, y, z, col, 'stone');
          if (isBaseCourse && (isFront || isBack) && (inLeftPier || inRightPier)) {
            const pz = isFront ? zFront + 1 : zBack - 1;
            const bevelSkip = y === 5 && (x === pierLMax || x === pierRMin);
            if (!bevelSkip) {
              const m = hash3(x, y, pz, 19);
              const useMoss = y <= 2 && m > 0.72;
              g.set(x, y, pz, useMoss ? MOSS_PALETTE[Math.floor(m * MOSS_PALETTE.length)] : plinthStoneXY(x, y, pz), useMoss ? 'foliage' : 'stone');
            }
          }
          // Inner pier plinth base step into walkway (narrow 1-voxel curb lip? Keep opening >= 2.2m!)
          if (y <= 2 && isBaseCourse && (inLeftPier || inRightPier) && z > zBack && z < zFront) {
            if (x === pierLMax && y <= 1) g.set(x + 1, y, z, plinthStoneZY(x + 1, y, z), 'stone');
            if (x === pierRMin && y <= 1) g.set(x - 1, y, z, plinthStoneZY(x - 1, y, z), 'stone');
          }
          continue;
        }

        // Recessed front/back ashlar mortar & tonal variation
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        const onArchRing = !inLeftPier && !inRightPier && y >= archCy && dist >= archR && dist <= archR + 4.5;

        // Pilaster rustication along pier faces
        let col = (x === 0 || x === W - 1) ? limeAshlarZY(x, y, z) : limeAshlarXY(x, y, z);
        if (onArchRing && (isFront || isBack || z === zFront - 1 || z === zBack + 1)) {
          const ang = Math.atan2(dy, dx);
          const vIdx = Math.floor(((ang / Math.PI) * 15) + 0.5);
          const isRadialJoint = Math.abs((((ang / Math.PI) * 15) + 0.5) - vIdx) < 0.09;
          col = isRadialJoint ? MORTAR_DARK : (Math.abs(vIdx) % 2 === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT);
        } else if (y > archCy && dist < archR + 2.2) {
          col = vaultStone(x, y, z);
        }

        // Subtle weathering darkening near bottom & beneath cornice
        if (y >= 10 && y <= 13 && hash2(x, z, 11) > 0.78) {
          col = MOSS_PALETTE[Math.floor(hash2(x, z, 23) * 2)];
          g.set(x, y, z, col, 'foliage');
          continue;
        }

        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 2. Engaged front & rear stone pilasters on piers (y = 6..32) + recessed flutes
  for (const px0 of [2, 55]) {
    const px1 = px0 + 6;
    for (const faceZ of [zFront + 1, zBack - 1]) {
      for (let y = 6; y <= 32; y++) {
        for (let x = px0; x <= px1; x++) {
          const isEdge = x === px0 || x === px1;
          if (!isEdge && y >= 10 && y <= 29 && (x === px0 + 2 || x === px0 + 4)) {
            continue; // crisp vertical pilaster flute
          }
          g.set(x, y, faceZ, limeAshlarXY(x, y, faceZ), 'ashlar');
        }
      }
    }
  }

  // 3. Molded springer capitals at y = 33..37 (projecting around both piers)
  for (const side of ['L', 'R']) {
    const x0 = side === 'L' ? 0 : pierRMin;
    const x1 = side === 'L' ? pierLMax : W - 1;
    for (let y = 33; y <= 37; y++) {
      const proj = y === 33 ? 1 : (y === 34 ? 1 : (y === 35 ? 2 : 2));
      const z0 = zBack - proj;
      const z1 = zFront + proj;
      const sx0 = side === 'L' ? x0 : Math.max(pierRMin - (y >= 35 ? 1 : 0), 0);
      const sx1 = side === 'L' ? Math.min(pierLMax + (y >= 35 ? 1 : 0), W - 1) : x1;
      for (let z = z0; z <= z1; z++) {
        for (let x = sx0; x <= sx1; x++) {
          if (y === 37 && (z === z0 || z === z1)) {
            g.set(x, y, z, 0xd9d1c0, 'ashlar');
          } else {
            g.set(x, y, z, trimStone(x, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // 4. Proud radial arch voussoirs + carved keystone on front & rear faces
  for (const faceZ of [zFront + 1, zBack - 1]) {
    for (let y = archCy; y <= archCy + archR + 9; y++) {
      for (let x = 8; x <= 55; x++) {
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR && dist <= archR + 4.1) {
          const ang = Math.atan2(dy, dx);
          const vStep = (ang / Math.PI) * 15;
          const frac = Math.abs(vStep - Math.round(vStep));
          if (frac < 0.08 && dist > archR + 0.5) continue; // deep mortar seam
          const col = (Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT;
          g.set(x, y, faceZ, col, 'ashlar');
        }
      }
    }
    // Carved stepped keystone at crown
    const keyZ = faceZ === zFront + 1 ? zFront + 2 : zBack - 2;
    for (let y = archCy + archR - 1; y <= archCy + archR + 7; y++) {
      const halfW = y >= archCy + archR + 5 ? 3 : 2;
      for (let x = Math.floor(archCx - halfW); x <= Math.ceil(archCx + halfW); x++) {
        const isBevel = (y === archCy + archR + 7 && Math.abs(x - archCx) > 2.2);
        if (isBevel) continue;
        g.set(x, y, faceZ, 0xded6c4, 'ashlar');
        if (y >= archCy + archR + 1 && y <= archCy + archR + 6) {
          g.set(x, y, keyZ, 0xe5ddcc, 'ashlar');
        }
      }
    }
  }

  // 5. Transverse stone vault ribs underneath the barrel vault
  for (const rz of [zBack + 2, 12, zFront - 2]) {
    for (let y = archCy; y <= archCy + archR; y++) {
      for (let x = pierLMax; x <= pierRMin; x++) {
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR - 1.5 && dist <= archR + 0.5) {
          g.set(x, y, rz, 0xb6ad98, 'ashlar');
        }
      }
    }
  }

  // 6. Recessed carved roundel medallions in the front spandrels
  for (const mx of [12, 51]) {
    const my = 61;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const r = Math.hypot(dx, dy);
        if (r >= 2.8 && r <= 4.1) {
          g.set(mx + dx, my + dy, zFront + 1, trimStone(mx + dx, my + dy, zFront + 1), 'ashlar');
        } else if (r < 1.8) {
          g.set(mx + dx, my + dy, zFront, 0x9e9583, 'stone');
        }
      }
    }
  }

  // 7. Molded stringcourse (y = 70..72), dentil frieze (y = 73..76), cornice (y = 77..80)
  for (let z = zBack - 2; z <= zFront + 2; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 70; y <= 72; y++) {
        if (y === 70 && (z === zBack - 2 || z === zFront + 2)) continue;
        g.set(x, y, z, trimStone(x, y, z), 'ashlar');
      }
      if (z >= zBack && z <= zFront) {
        for (let y = 73; y <= 76; y++) {
          g.set(x, y, z, limeAshlarXY(x, y, z), 'ashlar');
        }
      }
      // Dentil blocks projecting along front & rear frieze
      if (z === zBack - 1 || z === zFront + 1) {
        if ((x % 4) < 2) {
          g.set(x, 75, z, 0xd8d0be, 'ashlar');
          g.set(x, 76, z, 0xd8d0be, 'ashlar');
        }
      }
      // Overhanging cornice slab
      for (let y = 77; y <= 79; y++) {
        if (y === 77 && (z === zBack - 2 || z === zFront + 2)) continue;
        g.set(x, y, z, y === 79 ? limeAshlarXZ(x, y, z) : trimStone(x, y, z), 'ashlar');
      }
    }
  }

  // 8. Low parapet wall with sloped dark tile coping cap (y = 80..86)
  for (let x = 0; x < W; x++) {
    for (let y = 80; y <= 84; y++) {
      for (let z = zBack + 2; z <= zFront - 2; z++) {
        g.set(x, y, z, limeAshlarXY(x, y, z), 'ashlar');
      }
    }
    // Slight gable-pitched coping cap
    for (let z = zBack; z <= zFront; z++) {
      const distEdge = Math.min(z - zBack, zFront - z);
      const capY = distEdge <= 2 ? 84 : (distEdge <= 5 ? 85 : 86);
      g.set(x, capY, z, roofTile(x, capY, z), 'tile');
      if (capY >= 85) {
        g.set(x, capY - 1, z, 0x8f8674, 'stone');
      }
    }
  }

  // 9. Forged-iron tie-rod anchor plates on spandrels
  for (const ax of [5, 58]) {
    const ay = 61;
    g.set(ax, ay, zFront + 1, 0x2c3138, 'forged_metal');
    g.set(ax, ay - 1, zFront + 1, 0x2c3138, 'forged_metal');
    g.set(ax, ay + 1, zFront + 1, 0x2c3138, 'forged_metal');
    g.set(ax - 1, ay + 1, zFront + 1, 0x353b42, 'iron');
    g.set(ax + 1, ay - 1, zFront + 1, 0x353b42, 'iron');
  }

  // 10. Wrought-iron bracket wall lanterns on both pier faces (enclosed glass + emissive_rune core)
  addWallLantern(g, 5, 47, zFront);
  addWallLantern(g, 58, 47, zFront);

  // 11. Subtle mossy tufts along the upper cornice ledge
  for (let x = 2; x < W - 2; x += 5) {
    if (hash2(x, 79, 55) > 0.62) {
      g.set(x, 80, zFront, MOSS_PALETTE[Math.floor(hash2(x, 80, 9) * MOSS_PALETTE.length)], 'foliage');
    }
  }

  return finish(id, g, opts, {
    name,
    nameZh,
    category,
    subGroup,
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  build,
};

export default entry;
