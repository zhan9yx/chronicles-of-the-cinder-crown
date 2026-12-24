import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_arcade_corner_pier_chamfer';
export const name = 'Chamfered Dual-Face Arcade Corner Pier';
export const nameZh = '切角双面商街转角拱廊墩';
export const category = 'building';
export const subGroup = 'arcade';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;

function hash2(a, b, seed = 41) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const limeAshlarXY = paint('ashlar', 0xc9c0aa, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 });
const limeAshlarZY = paint('ashlar', 0xc3b9a2, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.07 });
const limeAshlarXZ = paint('ashlar', 0xb9af99, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.06 });
const plinthStoneXY = paint('ashlar', 0x76726a, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.08 });
const plinthStoneZY = paint('ashlar', 0x726e66, { plane: 'zy', courseH: 4, blockW: 9, variance: 0.08 });
const vaultStone = paint('ashlar', 0xa49b89, { courseH: 4, blockW: 8, variance: 0.07 });
const trimStone = paint('ashlar', 0xd8d0be, { courseH: 4, blockW: 9, variance: 0.04, mortar: false });
const ironPaint = paint('metal', 0x2e3339, { variance: 0.05 });
const roofTile = paint('tile', 0x5c4f49, { courseH: 4, blockW: 7, variance: 0.08 });

const MOSS_PALETTE = [0x455d34, 0x516a3d, 0x3a4d2c, 0x5d7545];
const MORTAR_DARK = 0x575148;
const VOUSSOIR_LIGHT = 0xd6ceb9;
const VOUSSOIR_ALT = 0xc5baa1;

function isCornerChamfered(x, z, cx, cz, cut) {
  return (x + z) > (cx + cz - cut);
}

function addCornerLantern(g, lx, baseY, lz) {
  // Diagonal forged-iron mount arm from corner pier to lantern
  for (let d = 0; d <= 3; d++) {
    g.set(lx - d, baseY + 2, lz - d, 0x2e333a, 'iron');
  }
  g.set(lx - 2, baseY + 1, lz - 2, 0x2e333a, 'forged_metal');
  g.set(lx - 3, baseY, lz - 3, 0x2e333a, 'forged_metal');

  const capY = baseY + 1;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 1, lz + dz, ironPaint(lx + dx, capY - 1, lz + dz), 'iron');
    }
  }
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      g.set(lx + dx, capY, lz + dz, 0x3d4249, 'forged_metal');
    }
  }

  for (let y = capY - 6; y <= capY - 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const ex = Math.abs(dx) === 2;
        const ez = Math.abs(dz) === 2;
        if (ex && ez) {
          g.set(lx + dx, y, lz + dz, 0x292e34, 'iron');
        } else if (ex || ez) {
          g.set(lx + dx, y, lz + dz, 0xc8dce3, 'glass');
        } else if (dx === 0 && dz === 0 && y >= capY - 5 && y <= capY - 3) {
          g.set(lx, y, lz, y === capY - 4 ? 0xffe09c : 0xf4b95e, 'emissive_rune');
        }
      }
    }
  }
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 7, lz + dz, 0x2c3138, 'forged_metal');
    }
  }
  g.set(lx, capY - 8, lz, 0x8e7345, 'brass');
}

export function build(opts = {}) {
  const W = 68; // 4.25m wide
  const D = 68; // 4.25m deep
  const H = 88; // 5.50m tall
  const g = grid(W, H, D, voxelSizeMeters);

  // Two perpendicular walkable arches facing +Z (front) and +X (right)
  // Front wall band: z = 48..63 (outer face at z = 63)
  // Right wall band: x = 48..63 (outer face at x = 63)
  // Heavy chamfered corner pier: x = 50..63, z = 50..63 (chamfered at +X/+Z corner)
  // Left end pier (+Z wall): x = 0..11, z = 48..63
  // Rear end pier (+X wall): x = 48..63, z = 0..11
  // Front +Z opening: x = 12..49 (38 vox = 2.375m wide)
  // Right +X opening: z = 12..49 (38 vox = 2.375m wide)
  const wMax = 63;
  const wMin = 48;
  const cornerMax = 63;
  const chamferCut = 8;

  const archCy = 36; // 2.25m springer height
  const archR = 19;  // 1.1875m radius -> crown y = 55 (3.44m tall)
  const frontCx = 30.5;
  const rightCz = 30.5;

  // 1. Corner pier + two facade walls + arch openings (y = 0..70)
  for (let y = 0; y <= 70; y++) {
    // 1a. Heavy chamfered corner pier (x = 50..63, z = 50..63)
    for (let z = 50; z <= cornerMax; z++) {
      for (let x = 50; x <= cornerMax; x++) {
        if (isCornerChamfered(x, z, cornerMax, cornerMax, chamferCut)) continue;
        // Slight inward recess on main corner shaft y = 10..69 vs plinth y = 0..9
        if (y <= 9) {
          const isMoss = y <= 2 && hash2(x, z, 37) > 0.72;
          g.set(x, y, z, isMoss ? MOSS_PALETTE[Math.floor(hash2(x, z, 13) * MOSS_PALETTE.length)] : plinthStoneXY(x, y, z), isMoss ? 'foliage' : 'stone');
        } else {
          const isChamferFace = (x + z) === (cornerMax + cornerMax - chamferCut);
          const col = isChamferFace ? trimStone(x, y, z) : (x >= z ? limeAshlarZY(x, y, z) : limeAshlarXY(x, y, z));
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }

    // 1b. Front (+Z) facade wall (x = 0..49, z = wMin..wMax)
    for (let z = wMin; z <= wMax; z++) {
      for (let x = 0; x <= 49; x++) {
        const inLeftPier = x <= 11;
        let insideOpening = false;
        if (!inLeftPier) {
          if (y < archCy) {
            insideOpening = true;
          } else {
            const dx = x - frontCx;
            const dy = y - archCy;
            if (dx * dx + dy * dy < archR * archR) insideOpening = true;
          }
        }
        if (insideOpening) continue;

        if (y <= 9) {
          g.set(x, y, z, plinthStoneXY(x, y, z), 'stone');
          if (y <= 5 && inLeftPier && (z === wMax || z === wMin)) {
            const pz = z === wMax ? wMax + 1 : wMin - 1;
            const useMoss = y <= 2 && hash2(x, pz, 17) > 0.74;
            g.set(x, y, pz, useMoss ? MOSS_PALETTE[0] : plinthStoneXY(x, y, pz), useMoss ? 'foliage' : 'stone');
          }
        } else {
          const dx = x - frontCx;
          const dy = y - archCy;
          const dist = Math.hypot(dx, dy);
          let col = limeAshlarXY(x, y, z);
          if (!inLeftPier && y >= archCy && dist >= archR && dist <= archR + 4.2) {
            const ang = Math.atan2(dy, dx);
            const vStep = (ang / Math.PI) * 14;
            const isJoint = Math.abs(vStep - Math.round(vStep)) < 0.09;
            col = isJoint ? MORTAR_DARK : ((Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT);
          } else if (y > archCy && dist < archR + 2.0) {
            col = vaultStone(x, y, z);
          }
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }

    // 1c. Right (+X) facade wall (x = wMin..wMax, z = 0..49)
    for (let x = wMin; x <= wMax; x++) {
      for (let z = 0; z <= 49; z++) {
        const inRearPier = z <= 11;
        let insideOpening = false;
        if (!inRearPier) {
          if (y < archCy) {
            insideOpening = true;
          } else {
            const dz = z - rightCz;
            const dy = y - archCy;
            if (dz * dz + dy * dy < archR * archR) insideOpening = true;
          }
        }
        if (insideOpening) continue;

        if (y <= 9) {
          g.set(x, y, z, plinthStoneZY(x, y, z), 'stone');
          if (y <= 5 && inRearPier && (x === wMax || x === wMin)) {
            const px = x === wMax ? wMax + 1 : wMin - 1;
            const useMoss = y <= 2 && hash2(px, z, 29) > 0.74;
            g.set(px, y, z, useMoss ? MOSS_PALETTE[1] : plinthStoneZY(px, y, z), useMoss ? 'foliage' : 'stone');
          }
        } else {
          const dz = z - rightCz;
          const dy = y - archCy;
          const dist = Math.hypot(dz, dy);
          let col = limeAshlarZY(x, y, z);
          if (!inRearPier && y >= archCy && dist >= archR && dist <= archR + 4.2) {
            const ang = Math.atan2(dy, dz);
            const vStep = (ang / Math.PI) * 14;
            const isJoint = Math.abs(vStep - Math.round(vStep)) < 0.09;
            col = isJoint ? MORTAR_DARK : ((Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT);
          } else if (y > archCy && dist < archR + 2.0) {
            col = vaultStone(x, y, z);
          }
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // 2. Stepped chamfered corner plinth apron + forged-iron wagon wheel rub-guard
  for (let y = 0; y <= 5; y++) {
    for (let z = 49; z <= cornerMax + 1; z++) {
      for (let x = 49; x <= cornerMax + 1; x++) {
        if (isCornerChamfered(x, z, cornerMax + 1, cornerMax + 1, chamferCut)) continue;
        if (x < 50 || z < 50 || x > cornerMax || z > cornerMax || (x + z) === (cornerMax + cornerMax + 2 - chamferCut)) {
          const useMoss = y <= 1 && hash2(x, z, 61) > 0.65;
          g.set(x, y, z, useMoss ? MOSS_PALETTE[2] : plinthStoneXY(x, y, z), useMoss ? 'foliage' : 'stone');
        }
      }
    }
  }
  // Curved iron wheel guard at the chamfered corner base
  for (let y = 1; y <= 8; y++) {
    const gx = 59;
    const gz = 59;
    g.set(gx, y, gz, ironPaint(gx, y, gz), 'forged_metal');
    if (y <= 6) {
      g.set(gx - 1, y, gz + 1, 0x353b42, 'iron');
      g.set(gx + 1, y, gz - 1, 0x353b42, 'iron');
    }
  }

  // 3. Molded springer capitals wrapping piers at y = 33..37
  // Corner pier capital
  for (let y = 33; y <= 37; y++) {
    const pad = y >= 35 ? 2 : 1;
    for (let z = 50 - pad; z <= cornerMax + pad; z++) {
      for (let x = 50 - pad; x <= cornerMax + pad; x++) {
        if (isCornerChamfered(x, z, cornerMax + pad, cornerMax + pad, chamferCut + 1)) continue;
        if (x >= 50 && x <= cornerMax && z >= 50 && z <= cornerMax && !isCornerChamfered(x, z, cornerMax, cornerMax, chamferCut)) continue;
        g.set(x, y, z, trimStone(x, y, z), 'ashlar');
      }
    }
  }
  // Left & rear pier capitals
  for (let y = 33; y <= 37; y++) {
    const pad = y >= 35 ? 2 : 1;
    for (let z = wMin - pad; z <= wMax + pad; z++) {
      for (let x = 0; x <= 11 + (y >= 35 ? 1 : 0); x++) {
        if (z < wMin || z > wMax || x > 11) {
          g.set(x, y, z, trimStone(x, y, z), 'ashlar');
        }
      }
    }
    for (let x = wMin - pad; x <= wMax + pad; x++) {
      for (let z = 0; z <= 11 + (y >= 35 ? 1 : 0); z++) {
        if (x < wMin || x > wMax || z > 11) {
          g.set(x, y, z, trimStone(x, y, z), 'ashlar');
        }
      }
    }
  }

  // 4. Proud radial voussoirs + carved keystones on both outer facades
  for (let y = archCy; y <= archCy + archR + 7; y++) {
    // Front (+Z) face at z = wMax + 1
    for (let x = 8; x <= 53; x++) {
      const dx = x - frontCx;
      const dy = y - archCy;
      const dist = Math.hypot(dx, dy);
      if (dist >= archR && dist <= archR + 3.9) {
        const ang = Math.atan2(dy, dx);
        const vStep = (ang / Math.PI) * 14;
        if (Math.abs(vStep - Math.round(vStep)) < 0.08 && dist > archR + 0.5) continue;
        g.set(x, y, wMax + 1, (Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT, 'ashlar');
      }
    }
    // Right (+X) face at x = wMax + 1
    for (let z = 8; z <= 53; z++) {
      const dz = z - rightCz;
      const dy = y - archCy;
      const dist = Math.hypot(dz, dy);
      if (dist >= archR && dist <= archR + 3.9) {
        const ang = Math.atan2(dy, dz);
        const vStep = (ang / Math.PI) * 14;
        if (Math.abs(vStep - Math.round(vStep)) < 0.08 && dist > archR + 0.5) continue;
        g.set(wMax + 1, y, z, (Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT, 'ashlar');
      }
    }
  }
  // Keystones
  for (let y = archCy + archR - 1; y <= archCy + archR + 7; y++) {
    const hw = y >= archCy + archR + 5 ? 3 : 2;
    for (let d = -hw; d <= hw; d++) {
      const fx = Math.round(frontCx + d);
      g.set(fx, y, wMax + 1, 0xded6c4, 'ashlar');
      if (y >= archCy + archR + 1 && y <= archCy + archR + 6) g.set(fx, y, wMax + 2, 0xe5ddcc, 'ashlar');
      const rz = Math.round(rightCz + d);
      g.set(wMax + 1, y, rz, 0xded6c4, 'ashlar');
      if (y >= archCy + archR + 1 && y <= archCy + archR + 6) g.set(wMax + 2, y, rz, 0xe5ddcc, 'ashlar');
    }
  }

  // 5. Continuous L-shaped horizontal stringcourse, dentil frieze, cornice & parapet (y = 70..86)
  for (let z = 0; z <= wMax + 2; z++) {
    for (let x = 0; x <= wMax + 2; x++) {
      const inFrontBand = z >= wMin - 2 && z <= wMax + 2;
      const inRightBand = x >= wMin - 2 && x <= wMax + 2;
      if (!inFrontBand && !inRightBand) continue;
      if (isCornerChamfered(x, z, wMax + 2, wMax + 2, chamferCut + 1)) continue;

      const coreBand = (z >= wMin && z <= wMax) || (x >= wMin && x <= wMax);
      const onOuterRim = (z === wMax + 1) || (x === wMax + 1) || (z === wMin - 1 && x < wMin) || (x === wMin - 1 && z < wMin);

      // Stringcourse y = 70..72
      for (let y = 70; y <= 72; y++) {
        if (y === 70 && !coreBand && !onOuterRim) continue;
        g.set(x, y, z, trimStone(x, y, z), 'ashlar');
      }
      // Frieze y = 73..76
      if (coreBand) {
        for (let y = 73; y <= 76; y++) {
          g.set(x, y, z, x >= z ? limeAshlarZY(x, y, z) : limeAshlarXY(x, y, z), 'ashlar');
        }
      } else if (onOuterRim && (((x + z) % 4) < 2)) {
        g.set(x, 75, z, 0xd8d0be, 'ashlar');
        g.set(x, 76, z, 0xd8d0be, 'ashlar');
      }
      // Cornice slab y = 77..79
      for (let y = 77; y <= 79; y++) {
        if (y === 77 && !coreBand && !onOuterRim) continue;
        g.set(x, y, z, y === 79 ? limeAshlarXZ(x, y, z) : trimStone(x, y, z), 'ashlar');
      }
    }
  }

  // Sloped tile-capped parapet along the L-shape (y = 80..86)
  for (let z = 0; z <= wMax; z++) {
    for (let x = 0; x <= wMax; x++) {
      const inFront = z >= wMin + 2 && z <= wMax - 2;
      const inRight = x >= wMin + 2 && x <= wMax - 2;
      if (isCornerChamfered(x, z, wMax - 1, wMax - 1, chamferCut)) continue;
      if (inFront || inRight) {
        for (let y = 80; y <= 84; y++) {
          g.set(x, y, z, x >= z ? limeAshlarZY(x, y, z) : limeAshlarXY(x, y, z), 'ashlar');
        }
      }
      const inCapFront = z >= wMin && z <= wMax;
      const inCapRight = x >= wMin && x <= wMax;
      if ((inCapFront || inCapRight) && !isCornerChamfered(x, z, wMax, wMax, chamferCut)) {
        const dFront = Math.min(Math.abs(z - wMin), Math.abs(wMax - z));
        const dRight = Math.min(Math.abs(x - wMin), Math.abs(wMax - x));
        const dEdge = Math.max(inCapFront ? dFront : 0, inCapRight ? dRight : 0);
        const capY = dEdge <= 2 ? 84 : (dEdge <= 5 ? 85 : 86);
        g.set(x, capY, z, roofTile(x, capY, z), 'tile');
        if (capY >= 85) g.set(x, capY - 1, z, 0x8f8674, 'stone');
      }
    }
  }

  // 6. Prominent diagonal corner lantern mounted on the 45-degree chamfer
  addCornerLantern(g, 62, 49, 62);

  // 7. Decorative carved brass crest boss above the chamfer corner (y = 60..64)
  for (let dy = -2; dy <= 2; dy++) {
    for (let d = -2; d <= 2; d++) {
      if (Math.abs(dy) + Math.abs(d) > 3) continue;
      g.set(59 + d, 62 + dy, 59 - d, 0x9c7f49, 'brass');
    }
  }

  // 8. Corner mossy tufts on upper parapet ledges
  for (let i = 4; i < wMax - 12; i += 8) {
    if (hash2(i, 79, 88) > 0.58) {
      g.set(i, 80, wMax, MOSS_PALETTE[Math.floor(hash2(i, 80, 12) * MOSS_PALETTE.length)], 'foliage');
      g.set(wMax, 80, i, MOSS_PALETTE[Math.floor(hash2(i, 80, 34) * MOSS_PALETTE.length)], 'foliage');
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
