import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_arcade_timber_overhang_bay';
export const name = 'Half-Timbered Overhang Arcade Bay';
export const nameZh = '半木构悬挑二层连廊跨';
export const category = 'building';
export const subGroup = 'arcade';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;

function hash2(a, b, seed = 53) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const limeAshlarXY = paint('ashlar', 0xc4baa3, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.07 });
const limeAshlarZY = paint('ashlar', 0xbfb49c, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.07 });
const plinthStoneXY = paint('ashlar', 0x747068, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.08 });
const vaultStone = paint('ashlar', 0xa29986, { courseH: 4, blockW: 8, variance: 0.07 });
const trimStone = paint('ashlar', 0xd5ccb9, { courseH: 4, blockW: 9, variance: 0.04, mortar: false });
const oakBeam = paint('timber', 0x4b382a, { plankW: 4, plankLen: 24, variance: 0.08 });
const oakDark = paint('timber', 0x3b2c21, { plankW: 4, plankLen: 18, variance: 0.07 });
const shutterPaint = paint('timber', 0x495b63, { plankW: 3, plankLen: 16, variance: 0.06 });
const plasterXY = paint('plaster', 0xdcd3bf, { plane: 'xy', variance: 0.06 });
const plasterZY = paint('plaster', 0xd4cbb6, { plane: 'zy', variance: 0.06 });
const tileRoof = paint('tile', 0x7a4b38, { courseH: 4, blockW: 7, variance: 0.09 });
const ironPaint = paint('metal', 0x2e3339, { variance: 0.05 });

const MOSS_PALETTE = [0x455d34, 0x516a3d, 0x3a4d2c, 0x5d7545];
const MORTAR_DARK = 0x554f46;
const VOUSSOIR_LIGHT = 0xd4cbb5;
const VOUSSOIR_ALT = 0xc3b79f;
const GLASS_TINT = 0xb5d3e0;

function addWallLantern(g, anchorX, baseY, faceZ) {
  for (let dy = -2; dy <= 2; dy++) {
    g.set(anchorX, baseY + dy, faceZ + 1, ironPaint(anchorX, baseY + dy, faceZ + 1), 'iron');
  }
  for (let dz = 2; dz <= 6; dz++) {
    g.set(anchorX, baseY + 2, faceZ + dz, ironPaint(anchorX, baseY + 2, faceZ + dz), 'iron');
  }
  g.set(anchorX, baseY - 1, faceZ + 2, 0x2c3037, 'forged_metal');
  g.set(anchorX, baseY, faceZ + 3, 0x2c3037, 'forged_metal');
  g.set(anchorX, baseY + 1, faceZ + 4, 0x2c3037, 'forged_metal');

  const lx = anchorX;
  const lz = faceZ + 6;
  const capY = baseY + 1;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(lx + dx, capY - 1, lz + dz, ironPaint(lx + dx, capY - 1, lz + dz), 'iron');
    }
  }
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      g.set(lx + dx, capY, lz + dz, 0x3b4047, 'forged_metal');
    }
  }
  for (let y = capY - 6; y <= capY - 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const ex = Math.abs(dx) === 2;
        const ez = Math.abs(dz) === 2;
        if (ex && ez) g.set(lx + dx, y, lz + dz, 0x292e34, 'iron');
        else if (ex || ez) g.set(lx + dx, y, lz + dz, 0xc8dce3, 'glass');
        else if (dx === 0 && dz === 0 && y >= capY - 5 && y <= capY - 3) {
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

function addCorbelBracket(g, x0, x1, topY, zWall, reach) {
  for (let x = x0; x <= x1; x++) {
    for (let dy = 0; dy < 11; dy++) {
      const y = topY - dy;
      // Stepped carved oak console profile
      const span = dy <= 1 ? reach : (dy <= 3 ? reach - 1 : (dy <= 5 ? reach - 2 : (dy <= 7 ? reach - 3 : (dy <= 9 ? 2 : 1))));
      for (let dz = 1; dz <= span; dz++) {
        g.set(x, y, zWall + dz, oakDark(x, y, zWall + dz), 'timber');
      }
    }
    // Forged iron pin on the side of the upper corbel
    g.set(x, topY - 2, zWall + reach - 1, 0x2c3137, 'forged_metal');
  }
}

function addGlazedWindow(g, x0, x1, y0, y1, wallZFront, wallZBack, outerDir = 1) {
  const mx = Math.floor((x0 + x1) / 2);
  const my = Math.floor((y0 + y1) / 2);
  const outerZ = outerDir > 0 ? wallZFront : wallZBack;
  const glassZ = outerDir > 0 ? wallZFront - 1 : wallZBack + 1;

  // Carve hollow window opening right through the upper overhang wall
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = wallZBack; z <= wallZFront; z++) {
        g.set(x, y, z, 0, 0);
      }
    }
  }

  // Timber outer frame & projecting bevelled window sill
  for (let x = x0 - 1; x <= x1 + 1; x++) {
    for (let z = wallZBack; z <= wallZFront; z++) {
      g.set(x, y1 + 1, z, oakDark(x, y1 + 1, z), 'timber');
      g.set(x, y0 - 1, z, oakBeam(x, y0 - 1, z), 'timber');
    }
    g.set(x, y1 + 1, outerZ + outerDir, oakDark(x, y1 + 1, outerZ + outerDir), 'timber');
    g.set(x, y0 - 1, outerZ + outerDir, oakBeam(x, y0 - 1, outerZ + outerDir), 'timber');
    g.set(x, y0 - 1, outerZ + outerDir * 2, oakBeam(x, y0 - 1, outerZ + outerDir * 2), 'timber');
    if (x >= x0 && x <= x1) {
      g.set(x, y0 - 2, outerZ + outerDir, oakDark(x, y0 - 2, outerZ + outerDir), 'timber');
    }
  }
  for (let y = y0; y <= y1; y++) {
    for (let z = wallZBack; z <= wallZFront; z++) {
      g.set(x0 - 1, y, z, oakDark(x0 - 1, y, z), 'timber');
      g.set(x1 + 1, y, z, oakDark(x1 + 1, y, z), 'timber');
    }
    g.set(x0 - 1, y, outerZ + outerDir, oakDark(x0 - 1, y, outerZ + outerDir), 'timber');
    g.set(x1 + 1, y, outerZ + outerDir, oakDark(x1 + 1, y, outerZ + outerDir), 'timber');
  }

  // Recessed translucent glass pane + dark timber cross-mullions & leaded cames
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const isCenterMullion = x === mx || x === mx + 1;
      const isTransom = y === my || y === my + 3;
      const isSubBar = ((x - x0) % 4 === 0) || ((y - y0) % 5 === 0);
      if (isCenterMullion || isTransom) {
        g.set(x, y, glassZ, oakDark(x, y, glassZ), 'timber');
        g.set(x, y, outerZ, oakDark(x, y, outerZ), 'timber');
      } else if (isSubBar) {
        g.set(x, y, glassZ, 0x3b4047, 'iron');
      } else {
        g.set(x, y, glassZ, GLASS_TINT, 'glass');
      }
    }
  }

  // Flanking open wooden shutters with iron strap hinges on exterior face
  const shutterZ = outerZ + outerDir;
  for (let y = y0; y <= y1; y++) {
    const isHinge = y === y0 + 3 || y === y1 - 3;
    for (let dx = 2; dx <= 4; dx++) {
      const lx = x0 - dx;
      const rx = x1 + dx;
      const isFrame = y === y0 || y === y1 || dx === 2 || dx === 4;
      if (lx >= 1) {
        g.set(lx, y, shutterZ, isHinge ? 0x2f343a : (isFrame ? oakDark(lx, y, shutterZ) : shutterPaint(lx, y, shutterZ)), isHinge ? 'iron' : 'timber');
      }
      if (rx <= 62) {
        g.set(rx, y, shutterZ, isHinge ? 0x2f343a : (isFrame ? oakDark(rx, y, shutterZ) : shutterPaint(rx, y, shutterZ)), isHinge ? 'iron' : 'timber');
      }
    }
  }
}

export function build(opts = {}) {
  const W = 64;  // 4.00m wide
  const H = 124; // 7.75m tall
  const D = 36;  // 2.25m deep (room for jettied overhang + roof eaves)
  const g = grid(W, H, D, voxelSizeMeters);

  // Lower arcade wall band: z = 4..23 (outer face at z = 23)
  // Hollow walkable opening: x = 12..51 (40 vox = 2.50m wide)
  // Springer y = 35, radius R = 20 -> crown y = 55 (3.44m tall)
  const zBack = 4;
  const zFront = 23;
  const pierLMax = 11;
  const pierRMin = 52;
  const archCx = 31.5;
  const archCy = 35;
  const archR = 20;

  // 1. Lower limestone arcade (y = 0..69)
  for (let y = 0; y <= 69; y++) {
    for (let z = zBack; z <= zFront; z++) {
      for (let x = 0; x < W; x++) {
        const inL = x <= pierLMax;
        const inR = x >= pierRMin;
        let insideOpening = false;
        if (!inL && !inR) {
          if (y < archCy) insideOpening = true;
          else {
            const dx = x - archCx;
            const dy = y - archCy;
            if (dx * dx + dy * dy < archR * archR) insideOpening = true;
          }
        }
        if (insideOpening) continue;

        if (y <= 9) {
          g.set(x, y, z, plinthStoneXY(x, y, z), 'stone');
          if (y <= 5 && (z === zFront || z === zBack) && (inL || inR)) {
            const pz = z === zFront ? zFront + 1 : zBack - 1;
            const useMoss = y <= 2 && hash2(x, pz, 19) > 0.72;
            g.set(x, y, pz, useMoss ? MOSS_PALETTE[Math.floor(hash2(x, pz, 5) * MOSS_PALETTE.length)] : plinthStoneXY(x, y, pz), useMoss ? 'foliage' : 'stone');
          }
        } else {
          const dx = x - archCx;
          const dy = y - archCy;
          const dist = Math.hypot(dx, dy);
          let col = (x === 0 || x === W - 1) ? limeAshlarZY(x, y, z) : limeAshlarXY(x, y, z);
          if (!inL && !inR && y >= archCy && dist >= archR && dist <= archR + 4.2) {
            const ang = Math.atan2(dy, dx);
            const vStep = (ang / Math.PI) * 15;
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

  // Molded springer capitals (y = 32..36)
  for (const side of ['L', 'R']) {
    const x0 = side === 'L' ? 0 : pierRMin;
    const x1 = side === 'L' ? pierLMax : W - 1;
    for (let y = 32; y <= 36; y++) {
      const pad = y >= 34 ? 2 : 1;
      for (let z = zBack - pad; z <= zFront + pad; z++) {
        for (let x = Math.max(0, x0 - (side === 'R' && y >= 34 ? 1 : 0)); x <= Math.min(W - 1, x1 + (side === 'L' && y >= 34 ? 1 : 0)); x++) {
          g.set(x, y, z, trimStone(x, y, z), 'ashlar');
        }
      }
    }
  }

  // Proud voussoirs + keystone on front & rear
  for (const faceZ of [zFront + 1, zBack - 1]) {
    for (let y = archCy; y <= archCy + archR + 7; y++) {
      for (let x = 8; x <= 55; x++) {
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR && dist <= archR + 3.9) {
          const ang = Math.atan2(dy, dx);
          const vStep = (ang / Math.PI) * 15;
          if (Math.abs(vStep - Math.round(vStep)) < 0.08 && dist > archR + 0.5) continue;
          g.set(x, y, faceZ, (Math.round(vStep) & 1) === 0 ? VOUSSOIR_LIGHT : VOUSSOIR_ALT, 'ashlar');
        }
      }
    }
    const keyZ = faceZ === zFront + 1 ? zFront + 2 : zBack - 2;
    for (let y = archCy + archR - 1; y <= archCy + archR + 6; y++) {
      for (let x = 29; x <= 34; x++) {
        g.set(x, y, faceZ, 0xddd5c3, 'ashlar');
        if (y >= archCy + archR + 1 && y <= archCy + archR + 5) {
          g.set(x, y, keyZ, 0xe4dccb, 'ashlar');
        }
      }
    }
  }

  // Vault ribs underneath arch
  for (const rz of [zBack + 2, 13, zFront - 2]) {
    for (let y = archCy; y <= archCy + archR; y++) {
      for (let x = pierLMax; x <= pierRMin; x++) {
        const dx = x - archCx;
        const dy = y - archCy;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR - 1.5 && dist <= archR + 0.5) {
          g.set(x, y, rz, 0xb4ab96, 'ashlar');
        }
      }
    }
  }

  // 2. Heavy carved oak corbel brackets supporting the jettied upper story
  for (const cx of [3, 17, 30, 44, 58]) {
    addCorbelBracket(g, cx, cx + 2, 68, zFront, 6);
  }

  // 3. Jettied upper half-timbered story (y = 69..110, front projects to z = 29)
  const jZBack = 4;
  const jZFront = 29;

  // Heavy horizontal bressummer beam slab (y = 69..72)
  for (let y = 69; y <= 72; y++) {
    for (let z = jZBack - 1; z <= jZFront + 1; z++) {
      for (let x = 0; x < W; x++) {
        const isEdge = y === 69 || y === 72 || z === jZFront + 1 || z === jZBack - 1;
        g.set(x, y, z, isEdge ? oakDark(x, y, z) : oakBeam(x, y, z), 'timber');
      }
    }
  }

  // Plaster shell walls with hollow interior cavity (y = 73..109)
  for (let y = 73; y <= 109; y++) {
    for (let z = jZBack; z <= jZFront; z++) {
      for (let x = 0; x < W; x++) {
        const onFront = z >= jZFront - 3;
        const onBack = z <= jZBack + 2;
        const onSide = x <= 2 || x >= W - 3;
        if (!onFront && !onBack && !onSide) continue;
        const isWeather = y <= 76 && hash2(x, z, 21) > 0.72;
        const col = isWeather ? 0xb4aa96 : (onSide ? plasterZY(x, y, z) : plasterXY(x, y, z));
        g.set(x, y, z, col, 'plaster');
      }
    }
  }

  // Exposed half-timber framing proud on front (+Z = 30), rear (+Z = 3), and sides
  // Vertical posts
  for (const px0 of [0, 9, 29, 52, 61]) {
    const px1 = Math.min(W - 1, px0 + 2);
    for (let y = 73; y <= 109; y++) {
      for (let x = px0; x <= px1; x++) {
        g.set(x, y, jZFront + 1, oakBeam(x, y, jZFront + 1), 'timber');
        g.set(x, y, jZBack - 1, oakBeam(x, y, jZBack - 1), 'timber');
      }
    }
  }
  // Mid-rails & top plate
  for (const ry of [79, 102, 108]) {
    for (let y = ry; y <= ry + 1; y++) {
      for (let x = 0; x < W; x++) {
        g.set(x, y, jZFront + 1, oakDark(x, y, jZFront + 1), 'timber');
        g.set(x, y, jZBack - 1, oakDark(x, y, jZBack - 1), 'timber');
      }
      for (let z = jZBack - 1; z <= jZFront + 1; z++) {
        g.set(0, y, z, oakDark(0, y, z), 'timber');
        g.set(W - 1, y, z, oakDark(W - 1, y, z), 'timber');
      }
    }
  }
  // Diagonal timber knee-braces in corner bays
  for (let i = 0; i <= 7; i++) {
    // Left lower brace
    g.set(2 + i, 73 + i, jZFront + 1, oakDark(2 + i, 73 + i, jZFront + 1), 'timber');
    g.set(3 + i, 73 + i, jZFront + 1, oakDark(3 + i, 73 + i, jZFront + 1), 'timber');
    // Right lower brace
    g.set(61 - i, 73 + i, jZFront + 1, oakDark(61 - i, 73 + i, jZFront + 1), 'timber');
    g.set(60 - i, 73 + i, jZFront + 1, oakDark(60 - i, 73 + i, jZFront + 1), 'timber');
    // Upper corner braces
    g.set(2 + i, 103 + Math.floor(i * 0.7), jZFront + 1, oakDark(2 + i, 103 + i, jZFront + 1), 'timber');
    g.set(61 - i, 103 + Math.floor(i * 0.7), jZFront + 1, oakDark(61 - i, 103 + i, jZFront + 1), 'timber');
  }
  // Continuous diagonal timber tension braces in left & right outer plaster panels
  for (let dy = 0; dy <= 21; dy++) {
    const y = 81 + dy;
    const t = dy / 21;
    const lx = Math.round(2 + t * 7);
    const rx = Math.round(61 - t * 7);
    g.set(lx, y, jZFront + 1, oakDark(lx, y, jZFront + 1), 'timber');
    if (lx + 1 <= 9) g.set(lx + 1, y, jZFront + 1, oakDark(lx + 1, y, jZFront + 1), 'timber');
    g.set(rx, y, jZFront + 1, oakDark(rx, y, jZFront + 1), 'timber');
    if (rx - 1 >= 54) g.set(rx - 1, y, jZFront + 1, oakDark(rx - 1, y, jZFront + 1), 'timber');
  }

  // 4. Two recessed translucent glazed casement windows with mullions & shutters
  addGlazedWindow(g, 13, 25, 82, 100, jZFront, jZFront - 3, 1);
  addGlazedWindow(g, 36, 48, 82, 100, jZFront, jZFront - 3, 1);

  // Rear arcade gallery glazed opening (matching transparency so light passes through)
  addGlazedWindow(g, 20, 42, 84, 100, jZBack + 2, jZBack, -1);

  // 5. Floor & ceiling closure for upper jettied story + pitched terracotta eaves roof (y = 110..122)
  for (let x = 0; x < W; x++) {
    const isGableEnd = x <= 2 || x >= W - 3;
    for (let z = jZBack - 2; z <= jZFront + 4; z++) {
      // Exposed timber rafter tails along front & rear eaves
      if ((x % 6) < 2 && (z >= jZFront + 1 || z <= jZBack)) {
        g.set(x, 109, z, oakDark(x, 109, z), 'timber');
      }
      // Pitched roof slope (ridge centered at z = 17)
      const distRidge = Math.abs(z - 17);
      const ry = Math.max(110, 121 - Math.floor(distRidge * 0.62));
      for (let y = 110; y <= ry; y++) {
        if (y === ry) {
          g.set(x, y, z, tileRoof(x, y, z), 'tile');
        } else if (isGableEnd && z >= jZBack && z <= jZFront) {
          const isKingPost = Math.abs(z - 17) <= 1;
          const isTieBeam = y === 110;
          if (isKingPost || isTieBeam || y === ry - 1) {
            g.set(x, y, z, oakDark(x, y, z), 'timber');
          } else {
            g.set(x, y, z, plasterZY(x, y, z), 'plaster');
          }
        } else if (y < ry - 1 && z >= jZBack + 1 && z <= jZFront - 1) {
          continue; // hollow attic pocket
        } else {
          g.set(x, y, z, oakDark(x, y, z), 'timber');
        }
      }
    }
    // Ridge cap tiles
    g.set(x, 122, 17, 0x8d5740, 'tile');
    g.set(x, 122, 16, 0x764734, 'tile');
    g.set(x, 122, 18, 0x764734, 'tile');
  }

  // 6. Wrought-iron bracket lantern on the lower left stone pier (glass + emissive_rune)
  addWallLantern(g, 5, 47, zFront);

  // 7. Mossy tufts at plinth corners and lower stone ledge
  for (let x = 2; x < W - 2; x += 6) {
    if (hash2(x, 68, 77) > 0.6) {
      g.set(x, 68, zFront, MOSS_PALETTE[Math.floor(hash2(x, 68, 13) * MOSS_PALETTE.length)], 'foliage');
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
