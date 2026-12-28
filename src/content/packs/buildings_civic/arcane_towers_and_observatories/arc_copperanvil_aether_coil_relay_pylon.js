/**
 * @file src/content/packs/buildings_civic/arcane_towers_and_observatories/arc_copperanvil_aether_coil_relay_pylon.js
 * Copperanvil Aether Coil Relay Pylon (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (5.00m W x 6.80m H x 5.00m D -> 100 x 136 x 100 vox):
 * - Red terracotta canyon gravel border & stepped octagonal dark basalt plinth with splayed iron piers
 * - Armored riveted dark-iron lower induction chamber with honest 20-vox (1.00m) +Z access doorway
 * - Twin brass pressure dials with glazed faces & glass covers flanking the entrance + copper conduits
 * - Stacked flared bone-ivory & slate-teal glazed ceramic insulator bells wrapping thick coiled-copper
 *   induction helices & 4 diagonal forged-iron lattice tie-rods
 * - Glowing amber-cyan `emissive_rune` capacitor crown orb suspended inside copper discharge horns
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  finishArcaneHandle,
  hash2,
  octNorm,
  pinFootprintBounds,
} from './arcane_helpers.js';

export const entryId = 'arc_copperanvil_aether_coil_relay_pylon';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.0; // 20 voxels clear dwarven doorway

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'glaze',
  'glass',
  'sand',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 108;
  const dimY = 144;
  const dimZ = 108;
  const cx = 54;
  const cz = 54;

  // Target occupied bounds: 100 x 136 x 100 voxels = 5.00m W x 6.80m H x 5.00m D
  const xMin = 4;
  const xMax = 103;
  const zMin = 4;
  const zMax = 103;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const basalt = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3b3d46,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x1d1f26,
    variation: 0.08,
    seed: 501,
  });
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x4b4c57,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x262830,
    variation: 0.07,
    seed: 509,
  });
  const ironPlate = (x, y, z) => {
    const rivet = (y % 8 === 1 && (Math.abs(x - cx) % 4 === 0 || Math.abs(z - cz) % 4 === 0));
    if (rivet) return 0x626b7c;
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x343a47,
      plane: 'xy',
      courseH: 8,
      blockW: 12,
      mortarHex: 0x1a1e26,
      variation: 0.06,
      seed: 517,
    });
    return base;
  };
  const forgedBeam = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.18 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x232730, 0x485061, s * 0.7 + 0.15);
  };
  const copperCoil = (x, y, z) => {
    const s = Math.sin(x * 0.3 + y * 0.25 + z * 0.3) * 0.5 + 0.5;
    const patina = hash2(x >> 2, (y >> 2) + z, 523) > 0.90;
    if (patina) return 0x4e8c7d;
    return lerpColorHex(0x9a4822, 0xe2834b, s * 0.72 + 0.18);
  };
  const dwarvenBrass = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.24 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x8f6b29, 0xe4be62, s * 0.7 + 0.2);
  };
  const ceramicBell = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const edgeBand = r > 18.0 || y % 14 === 0;
    return edgeBand ? 0x265969 : lerpColorHex(0xd4e0de, 0xf0f4f2, (Math.sin(y * 0.35) * 0.5 + 0.5) * 0.7);
  };
  const dialFace = 0xe8e1cf;
  const canyonSand = (x, y, z) => {
    const w = Math.sin(x * 0.16 + z * 0.19) * 0.5 + 0.5;
    return lerpColorHex(0x9b5134, 0xc7774a, w * 0.7 + 0.15);
  };
  const aetherGlow = (x, y, z) => {
    const band = Math.sin(y * 0.45 + Math.atan2(z - cz, x - cx) * 3) * 0.5 + 0.5;
    return band > 0.52 ? 0x62f4ff : band > 0.2 ? 0xffb845 : 0xff7722;
  };
  const glassDome = 0xaadbe8;

  // ---------------------------------------------------------------------------
  // 1. Terracotta Canyon Apron & Stepped Octagonal Basalt Plinth (y = 0..18)
  // ---------------------------------------------------------------------------
  const floorY = 18;
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const o = octNorm(dx, dz, 49);
      const keepCardinal = (Math.abs(dx) >= 48 && Math.abs(dz) <= 9) || (Math.abs(dz) >= 48 && Math.abs(dx) <= 9);
      if (o > 1.02 && !keepCardinal) continue;
      if (o > 0.88 && !(dz >= 36 && Math.abs(dx) <= 15)) {
        g.set(x, 0, z, canyonSand(x, 0, z), 'sand');
        g.set(x, 1, z, canyonSand(x, 1, z), 'sand');
      } else {
        g.set(x, 0, z, basalt(x, 0, z), 'stone');
        g.set(x, 1, z, basalt(x, 1, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basalt, 'stone');

  // Lower basalt step (y = 2..9) & upper bastion deck (y = 10..18)
  for (let z = cz - 44; z <= cz + 44; z += 1) {
    for (let x = cx - 44; x <= cx + 44; x += 1) {
      const o = octNorm(x - cx, z - cz, 41);
      if (o <= 1.0) {
        for (let y = 2; y <= 9; y += 1) {
          g.set(x, y, z, y === 9 || o > 0.90 ? basaltXZ(x, y, z) : basalt(x, y, z), y === 9 || o > 0.90 ? 'ashlar' : 'stone');
        }
      }
      if (o <= 0.84) {
        for (let y = 10; y <= floorY; y += 1) {
          g.set(x, y, z, y === floorY || o > 0.78 ? basaltXZ(x, y, z) : basalt(x, y, z), y === floorY || o > 0.78 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Stepped armored access stairs on +Z leading up to doorway threshold (y = 18)
  g.box(cx - 14, 0, cz + 35, cx + 14, 5, zMax, basaltXZ, 'ashlar');
  g.box(cx - 13, 6, cz + 31, cx + 13, 11, cz + 44, basaltXZ, 'ashlar');
  g.box(cx - 12, 12, cz + 27, cx + 12, 18, cz + 39, basaltXZ, 'ashlar');
  // Brass stair bumper kerbs
  for (const sx of [cx - 13, cx + 13]) {
    g.box(sx - 1, 6, cz + 32, sx + 1, 14, cz + 46, forgedBeam, 'forged_metal');
    g.box(sx - 1, 14, cz + 43, sx + 1, 16, cz + 46, dwarvenBrass, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Riveted Dark-Iron Lower Induction Chamber & Access Doorway (y = 18..58)
  // ---------------------------------------------------------------------------
  for (let y = 19; y <= 58; y += 1) {
    const outerR = y >= 54 ? 29.0 : y <= 23 ? 28.0 : 26.5;
    const innerR = 20.0;
    for (let dz = -31; dz <= 31; dz += 1) {
      for (let dx = -31; dx <= 31; dx += 1) {
        const o = octNorm(dx, dz, outerR);
        if (o > 1.0) continue;
        const oi = octNorm(dx, dz, innerR);
        if (oi < 1.0 && y < 56) continue;
        const px = cx + dx;
        const pz = cz + dz;
        const isTrimBand = (y === 23 || y === 42 || y === 55 || y === 58);
        if (isTrimBand) {
          g.set(px, y, pz, dwarvenBrass(px, y, pz), 'brass');
        } else if (o > 0.94 && (Math.abs(dx) === Math.abs(dz) || y === 56 || y === 57)) {
          g.set(px, y, pz, forgedBeam(px, y, pz), 'forged_metal');
        } else {
          g.set(px, y, pz, ironPlate(px, y, pz), 'iron');
        }
      }
    }
  }

  // Honest 20-vox wide (1.00m) x 32-vox tall dwarven chamfered access doorway on +Z!
  g.clearBox(cx - 10, 19, cz + 15, cx + 9, 49, cz + 33);
  // Chamfered forged-iron door frame & sloped dwarven lintel corners
  g.box(cx - 13, 19, cz + 25, cx - 11, 50, cz + 30, forgedBeam, 'forged_metal');
  g.box(cx + 10, 19, cz + 25, cx + 12, 50, cz + 30, forgedBeam, 'forged_metal');
  g.box(cx - 13, 47, cz + 25, cx + 12, 51, cz + 31, forgedBeam, 'forged_metal');
  for (let i = 0; i < 4; i += 1) {
    g.box(cx - 10, 44 + i, cz + 25, cx - 10 + i, 47, cz + 30, forgedBeam, 'forged_metal');
    g.box(cx + 9 - i, 44 + i, cz + 25, cx + 9, 47, cz + 30, forgedBeam, 'forged_metal');
  }
  // Copper lintel rune nameplate glowing overhead
  g.box(cx - 6, 48, cz + 31, cx + 5, 50, cz + 32, aetherGlow, 'emissive_rune');
  g.box(cx - 7, 51, cz + 31, cx + 6, 51, cz + 32, dwarvenBrass, 'brass');

  // Interior glowing amber aether core dynamo visible straight through the open doorway!
  g.box(cx - 6, 19, cz - 6, cx + 6, 26, cz + 6, forgedBeam, 'forged_metal');
  g.ellipsoid(cx, 33, cz, 4.5, 6.0, 4.5, aetherGlow, 'emissive_rune');
  g.box(cx - 4, 39, cz - 4, cx + 4, 56, cz + 4, copperCoil, 'brass');

  // Twin brass pressure dials seated flush into solid forged-iron brackets on +Z flanks!
  for (const sx of [cx - 16, cx + 15]) {
    const dz = cz + 28;
    const dy = 34;
    // Solid bolted forged-iron backing bracket anchoring dial cleanly into chamber wall (dz-7..dz-1)
    g.box(sx - 3, dy - 3, dz - 7, sx + 3, dy + 3, dz - 1, forgedBeam, 'forged_metal');
    // Brass bezel & housing cylinder
    for (let y = dy - 4; y <= dy + 4; y += 1) {
      for (let x = sx - 4; x <= sx + 4; x += 1) {
        const r = Math.hypot(x - sx, y - dy);
        if (r <= 4.3) {
          g.set(x, y, dz - 1, dwarvenBrass(x, y, dz - 1), 'brass');
          if (r >= 3.0) {
            g.set(x, y, dz, dwarvenBrass(x, y, dz), 'brass');
            g.set(x, y, dz + 1, dwarvenBrass(x, y, dz + 1), 'brass');
          } else {
            // Glazed white dial face + dark needle + glass cover dome
            const isNeedle = Math.abs((y - dy) - (x - sx) * 0.7) <= 0.65 && (x - sx) >= -1;
            g.set(x, y, dz, isNeedle ? 0x1c1e24 : dialFace, isNeedle ? 'iron' : 'glaze');
            g.set(x, y, dz + 1, glassDome, 'glass');
          }
        }
      }
    }
    // Thick copper feed pipe bolted straight down into basalt plinth
    drawBeam6(g, sx, 18, dz - 2, sx, dy - 4, dz - 2, copperCoil, 'brass', 1, 1, 1);
  }

  // Rear (-Z) & side (+X/-X) industrial heat-sink radiator fins with top/bottom manifold headers & bolted mid-clamps
  for (const side of [-1, 1]) {
    const fx = cx + side * 27;
    g.box(fx - 1, 23, cz - 10, fx + 1, 25, cz + 10, forgedBeam, 'forged_metal');
    g.box(fx - 1, 36, cz - 10, fx + 1, 37, cz + 10, forgedBeam, 'forged_metal');
    g.box(fx - 1, 49, cz - 10, fx + 1, 51, cz + 10, forgedBeam, 'forged_metal');
    for (let zOff = -8; zOff <= 8; zOff += 4) {
      g.box(fx - 1, 24, cz + zOff - 1, fx + 1, 50, cz + zOff + 1, copperCoil, 'brass');
    }
    // Side brass pressure dial with protective forged-iron hood brow
    g.box(fx + side * 1, 34, cz - 3, fx + side * 2, 40, cz + 3, dwarvenBrass, 'brass');
    g.box(fx + side * 1, 40, cz - 4, fx + side * 3, 41, cz + 4, forgedBeam, 'forged_metal');
    g.box(fx + side * 2, 35, cz - 2, fx + side * 2, 39, cz + 2, dialFace, 'glaze');
  }
  g.box(cx - 12, 23, cz - 29, cx + 12, 25, cz - 27, forgedBeam, 'forged_metal');
  g.box(cx - 12, 36, cz - 29, cx + 12, 37, cz - 27, forgedBeam, 'forged_metal');
  g.box(cx - 12, 49, cz - 29, cx + 12, 51, cz - 27, forgedBeam, 'forged_metal');
  for (let xOff = -10; xOff <= 10; xOff += 5) {
    g.box(cx + xOff - 1, 24, cz - 29, cx + xOff + 1, 50, cz - 27, copperCoil, 'brass');
  }

  // Four corner battered basalt/iron buttress piers rising to y = 58 with bolted gusset ribs
  const cornerDirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [sx, sz] of cornerDirs) {
    const bx = cx + sx * 24;
    const bz = cz + sz * 24;
    g.box(bx - 5, 10, bz - 5, bx + 5, 22, bz + 5, basalt, 'stone');
    g.box(bx - 6, 10, bz - 6, bx + 6, 14, bz + 6, forgedBeam, 'forged_metal');
    g.box(bx - 4, 22, bz - 4, bx + 4, 57, bz + 4, forgedBeam, 'forged_metal');
    // Raised iron bolted armor bands wrapping each corner pier
    for (const bandY of [28, 38, 48]) {
      g.box(bx - 5, bandY, bz - 5, bx + 5, bandY + 1, bz + 5, dwarvenBrass, 'brass');
    }
    g.box(bx - 5, 54, bz - 5, bx + 5, 58, bz + 5, dwarvenBrass, 'brass');
    // Heavy copper corner bus-pipe running cleanly alongside buttress
    drawBeam6(g, cx + sx * 27, 19, cz + sz * 27, cx + sx * 26, 56, cz + sz * 26, copperCoil, 'brass', 1, 1, 1);
  }

  // ---------------------------------------------------------------------------
  // 3. Coiled-Copper Induction Core, Ceramic Insulator Bells & Iron Lattice (y = 58..105)
  // ---------------------------------------------------------------------------
  // Central dark-iron & glowing amber-cyan aether core spindle
  for (let y = 57; y <= 108; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 9.5) continue;
        const isCoreGlow = r <= 5.5 && (y % 4 !== 0);
        g.set(cx + dx, y, cz + dz, isCoreGlow ? aetherGlow(cx + dx, y, cz + dz) : forgedBeam(cx + dx, y, cz + dz), isCoreGlow ? 'emissive_rune' : 'forged_metal');
      }
    }
  }

  // Thick helical coiled-copper induction winding gleaming boldly between insulator bells (y = 58..102)
  const helixSteps = 160;
  for (let s = 0; s < helixSteps; s += 1) {
    const t0 = s / helixSteps;
    const t1 = (s + 1) / helixSteps;
    const a0 = t0 * Math.PI * 16; // 8 bold copper coils!
    const a1 = t1 * Math.PI * 16;
    const y0 = 58 + t0 * 44;
    const y1 = 58 + t1 * 44;
    const rCoil = 14.0;
    drawLine6(
      g,
      cx + Math.cos(a0) * rCoil, y0, cz + Math.sin(a0) * rCoil,
      cx + Math.cos(a1) * rCoil, y1, cz + Math.sin(a1) * rCoil,
      copperCoil,
      'brass',
      1.8
    );
  }

  // Three wide flared glazed ceramic insulator bells stacked cleanly at y = 66, 80, 94
  // with recessed inner porcelain drip-skirt rings beneath each shed!
  for (const bellY of [66, 80, 94]) {
    for (let dy = -3; dy <= 2; dy += 1) {
      const flare = dy === -3 ? 19.8 : dy <= 0 ? (19.6 - dy * 1.1) : (18.2 - dy * 2.5);
      const y = bellY + dy;
      for (let dz = -24; dz <= 24; dz += 1) {
        for (let dx = -24; dx <= 24; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (dy === -3) {
            if ((r >= 17.5 && r <= 19.8) || (r >= 12.2 && r <= 14.2)) {
              g.set(cx + dx, y, cz + dz, ceramicBell(cx + dx, y, cz + dz), 'glaze');
            }
          } else if (r <= flare && r >= 8.8) {
            g.set(cx + dx, y, cz + dz, ceramicBell(cx + dx, y, cz + dz), 'glaze');
          }
        }
      }
    }
    // Thin brass clamping band at ceramic bell neck
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r <= 16.0 && r >= 13.0) {
          g.set(cx + dx, bellY + 3, cz + dz, dwarvenBrass(cx + dx, bellY + 3, cz + dz), 'brass');
        }
      }
    }
  }

  // Four diagonal outer forged-iron lattice tie-rods bracing plinth piers -> upper collector ring!
  for (const [sx, sz] of cornerDirs) {
    drawBeam6(g, cx + sx * 24, 56, cz + sz * 24, cx + sx * 19, 104, cz + sz * 19, forgedBeam, 'forged_metal', 2, 2, 2);
    // Horizontal brace struts linking diagonal leg into ceramic bell clamps
    for (const braceY of [69, 83, 97]) {
      const t = (braceY - 56) / 48;
      const lx = cx + sx * (24 - t * 5);
      const lz = cz + sz * (24 - t * 5);
      drawBeam6(g, lx, braceY, lz, cx + sx * 10, braceY, cz + sz * 10, dwarvenBrass, 'brass', 1, 1, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Glowing Amber-Cyan Capacitor Crown & Emitter Horns (y = 104..135 -> 6.80m!)
  // ---------------------------------------------------------------------------
  // Heavy octagonal collector ring deck at y = 102..106
  for (let y = 102; y <= 106; y += 1) {
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r <= 26.0 && r >= 9.0) {
          const isRim = r >= 22.0;
          g.set(cx + dx, y, cz + dz, isRim ? copperCoil(cx + dx, y, cz + dz) : forgedBeam(cx + dx, y, cz + dz), isRim ? 'brass' : 'forged_metal');
        }
      }
    }
  }
  // Ribbed toroidal copper discharge ring hovering solidly on 8 forged-iron risers (y = 109..114)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawBeam6(g, cx + Math.cos(a) * 20, 105, cz + Math.sin(a) * 20, cx + Math.cos(a) * 21, 113, cz + Math.sin(a) * 21, dwarvenBrass, 'brass', 1, 1, 1);
  }
  for (let a = 0; a < 48; a += 1) {
    const th = (a / 48) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(th) * 21.5, 113, cz + Math.sin(th) * 21.5, 3.0, 2.8, 3.0, copperCoil, 'brass');
  }

  // Four curving copper spark-emitter horns arcing up and inward toward capacitor orb
  for (const [sx, sz] of cornerDirs) {
    const steps = 16;
    for (let s = 0; s < steps; s += 1) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const r0 = 21.5 - Math.sin(t0 * Math.PI * 0.65) * 9.5;
      const r1 = 21.5 - Math.sin(t1 * Math.PI * 0.65) * 9.5;
      const y0 = 113 + t0 * 16;
      const y1 = 113 + t1 * 16;
      drawLine6(
        g,
        cx + sx * r0 * 0.7071, y0, cz + sz * r0 * 0.7071,
        cx + sx * r1 * 0.7071, y1, cz + sz * r1 * 0.7071,
        copperCoil,
        'brass',
        1.5
      );
    }
    // Glowing cyan arc-tip nodes pointing inward at capacitor globe
    g.ellipsoid(cx + sx * 9.0, 128, cz + sz * 9.0, 1.6, 1.6, 1.6, aetherGlow, 'emissive_rune');
  }

  // Central luminous amber-cyan capacitor core sphere + upper lightning finial (exact y = 135 -> 6.80m!)
  g.box(cx - 3, 105, cz - 3, cx + 3, 116, cz + 3, forgedBeam, 'forged_metal');
  g.ellipsoid(cx, 121, cz, 7.6, 7.6, 7.6, aetherGlow, 'emissive_rune');
  // Brass equatorial containment cage bands clasping capacitor sphere
  for (let a = 0; a < 32; a += 1) {
    const th = (a / 32) * Math.PI * 2;
    g.box(Math.round(cx + Math.cos(th) * 7.8) - 1, 120, Math.round(cz + Math.sin(th) * 7.8) - 1, Math.round(cx + Math.cos(th) * 7.8) + 1, 122, Math.round(cz + Math.sin(th) * 7.8) + 1, dwarvenBrass, 'brass');
  }
  // Lightning needle spire rising cleanly from capacitor globe to exact y = 135
  g.box(cx - 1, 127, cz - 1, cx + 1, 134, cz + 1, dwarvenBrass, 'brass');
  g.ellipsoid(cx, 134, cz, 1.6, 1.6, 1.6, aetherGlow, 'emissive_rune');
  g.box(cx - 1, 134, cz - 1, cx + 1, 135, cz + 1, dwarvenBrass, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_stairs`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.75,
      maxZ: 2.5,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_plinth_deck`,
      minX: -1.7,
      maxX: 1.7,
      minZ: -1.7,
      maxZ: 1.7,
      topY: 0.95,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_maintenance_catwalk`,
      minX: -1.2,
      maxX: 1.2,
      minZ: -1.2,
      maxZ: 1.2,
      topY: 2.95,
      bottomY: 2.8,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'iron',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishArcaneHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '铜砧以太线圈中继塔',
  nameEn: 'Copperanvil Aether Coil Relay Pylon',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
