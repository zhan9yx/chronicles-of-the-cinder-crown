/**
 * @file src/content/packs/buildings_civic/alpine_pass_and_glacier_forts/alp_ironthorn_pass_gatehouse_arch.js
 * Ironthorn Pass Gatehouse Arch (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 6.40m H x 4.40m D -> 136 x 128 x 88 vox):
 * - Snow-drifted alpine pass apron & cleared running-bond granite carriageway
 * - Heavy battered twin granite bastions with alternating corner quoins, arrow slits,
 *   forged-iron banding & arched carriageway (>= 2.00m clear road arch width, 2.75m height)
 * - Raised forged-iron portcullis grid with spiked lower teeth suspended beneath arch voussoirs
 * - Upper dark-pine hoarding/parapet gallery draped with wolf-fur windbreak pelts & brass studs
 * - Steep twin snow-laden slate gable roofs framing the central bridgehouse with rafters & icicles
 * - Twin Ironthorn blue-flame signal braziers (`emissive_rune`) on stepped iron-ringed stone plinths
 * - Frosted evergreen pass wreath over arch keystone
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawIcicle,
  drawLine6,
  finishAlpineHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './alpine_helpers.js';

export const entryId = 'alp_ironthorn_pass_gatehouse_arch';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 voxels clear mountain road arch

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'fur',
  'snow',
  'ice',
  'foliage',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 144;
  const dimY = 136;
  const dimZ = 96;
  const cx = 72;
  const cz = 48;

  // Exact occupied bounds: 136 x 128 x 88 voxels = 6.80m W x 6.40m H x 4.40m D
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 91;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x626b76,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x323842,
    variation: 0.08,
    seed: 601,
  });
  const graniteZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x59626d,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x2f353f,
    variation: 0.08,
    seed: 607,
  });
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x707985,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x3b414c,
    variation: 0.07,
    seed: 613,
  });
  const quoinStone = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 619);
    return n > 0.65 ? 0x8893a0 : n > 0.32 ? 0x747e8b : 0x616b77;
  };
  const roughGranite = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 631);
    return n > 0.66 ? 0x6a727d : n > 0.33 ? 0x4f5661 : 0x3a404a;
  };
  const darkPine = paint('timber', 0x453123, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.08 });
  const floorPine = paint('timber', 0x59402c, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.07 });
  const slateTile = paint('tile', 0x303a45, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.06 });
  const ironForged = paint('metal', 0x292f38, { variance: 0.07 });
  const bronzeTrim = (x, y, z) => {
    const s = Math.sin(x * 0.22 + y * 0.28 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x886933, 0xd4ad56, s * 0.7 + 0.2);
  };
  const wolfFur = (x, y, z) => {
    const tuft = hash3(x >> 1, y, z >> 1, 641);
    const wave = Math.sin(x * 0.4 + y * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x4b423b, 0x8f8377, clamp(tuft * 0.6 + wave * 0.4, 0, 1));
  };
  const snowCol = (x, y, z) => {
    const drift = Math.sin(x * 0.14 + z * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0xcfe1f0, 0xf0f6fc, drift * 0.68 + 0.24);
  };
  const iceCol = (x, y, z) => {
    const sheen = Math.sin(x * 0.35 + y * 0.26 + z * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x7ac3e6, 0xd8f3ff, sheen * 0.72 + 0.2);
  };
  const pineNeedle = (x, y, z) => {
    const w = Math.sin(x * 0.25 + y * 0.22 + z * 0.2);
    return w > 0.35 ? 0x3a6b43 : w > -0.3 ? 0x264c2d : 0x1a3520;
  };
  const blueFlame = (x, y, z) => {
    const p = Math.sin(x * 0.48 + y * 0.42 + z * 0.44) * 0.5 + 0.5;
    if (p > 0.74) return 0xe4fcff;
    if (p > 0.38) return 0x45c8ff;
    return 0x1c79d6;
  };

  // ---------------------------------------------------------------------------
  // 1. Alpine Pass Foundation Apron, Roadway & Banked Snow Drifts (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 7 && edgeZ < 7 && (7 - edgeX) + (7 - edgeZ) > 9) continue;

      if (dx <= 20) {
        // Cleared granite carriageway running straight through the pass (-Z .. +Z)
        g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
        g.set(x, 1, z, roughGranite(x, 1, z), 'stone');
        const wheelRut = Math.abs(dx - 11) <= 2;
        g.set(x, 2, z, wheelRut ? shadeColorHex(graniteXZ(x, 2, z), 0.84) : graniteXZ(x, 2, z), 'ashlar');
        // Light snow shoulder hugging the inner arch plinth curbs
        if (dx >= 17 && dz > 16) {
          g.set(x, 3, z, snowCol(x, 3, z), 'snow');
        }
      } else {
        // Rugged mountain apron beneath bastions with leeward snow drifts
        g.set(x, 0, z, roughGranite(x, 0, z), 'stone');
        g.set(x, 1, z, roughGranite(x, 1, z), 'stone');
        const drift = Math.sin(x * 0.13 + z * 0.17) + Math.cos(x * 0.09 - z * 0.14);
        const outerSnow = dx > 52 || dz > 30;
        if (outerSnow && drift > -0.75) {
          const sh = Math.min(4, Math.max(2, Math.round(2.4 + drift * 1.1)));
          for (let y = 2; y <= sh; y += 1) {
            g.set(x, y, z, snowCol(x, y, z), 'snow');
          }
        } else {
          g.set(x, 2, z, graniteXZ(x, 2, z), 'ashlar');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughGranite, 'stone');

  // Heavy road curb bolsters along carriageway sides inside arch
  for (const sx of [-1, 1]) {
    const kx = cx + sx * 22;
    g.box(kx - 2, 2, cz - 28, kx + 2, 4, cz + 28, quoinStone, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Battered Granite Bastion Towers (x: 11..51 & 93..133, z: 22..74)
  // ---------------------------------------------------------------------------
  const archHalfW = 20; // 40 vox = 2.00m clear road arch width!
  const archSpringY = 36;
  const archCrownY = 56; // 2.80m clear interior crown!
  const parapetFloorY = 76; // 3.80m deck top
  const parapetWallTop = 88;
  const towerZ0 = cz - 24;
  const towerZ1 = cz + 24;

  // Build battered solid masonry bastions flanking carriageway
  for (const sx of [-1, 1]) {
    const innerX = cx + sx * (archHalfW + 1);
    const outerX0 = sx < 0 ? cx - 60 : cx + 21;
    const outerX1 = sx < 0 ? cx - 21 : cx + 60;

    for (let y = 3; y <= parapetFloorY; y += 1) {
      // Dramatic alpine batter flare below y = 30
      const batter = y < 30 ? Math.round(((30 - y) / 27) * 5) : 0;
      const bx0 = sx < 0 ? outerX0 - batter : outerX0;
      const bx1 = sx < 0 ? outerX1 : outerX1 + batter;
      const bz0 = towerZ0 - batter;
      const bz1 = towerZ1 + batter;

      for (let z = bz0; z <= bz1; z += 1) {
        for (let x = bx0; x <= bx1; x += 1) {
          const isOuterX = x === bx0 || x === bx1;
          const isOuterZ = z === bz0 || z === bz1;
          const isCorner = (Math.abs(x - bx0) < 4 || Math.abs(x - bx1) < 4) &&
                           (Math.abs(z - bz0) < 4 || Math.abs(z - bz1) < 4);
          const isBand = y === 30 || y === 31 || y === 58 || y === 59 || y === 75 || y === 76;

          if (!isOuterX && !isOuterZ && y < parapetFloorY - 1 && y > 4) {
            // Keep interior solid enough for deep arrow slits without massive wasted cost
            const nearShell = x <= bx0 + 3 || x >= bx1 - 3 || z <= bz0 + 3 || z >= bz1 - 3;
            if (!nearShell) {
              g.set(x, y, z, roughGranite(x, y, z), 'stone');
              continue;
            }
          }

          if (isBand) {
            g.set(x, y, z, shadeColorHex(quoinStone(x, y, z), 0.9), 'ashlar');
          } else if (isCorner && Math.floor(y / 6) % 2 === 0) {
            g.set(x, y, z, quoinStone(x, y, z), 'ashlar');
          } else if (isOuterX) {
            g.set(x, y, z, graniteZY(x, y, z), y < 18 ? 'stone' : 'ashlar');
          } else if (isOuterZ) {
            g.set(x, y, z, graniteXY(x, y, z), y < 18 ? 'stone' : 'ashlar');
          } else {
            g.set(x, y, z, roughGranite(x, y, z), 'stone');
          }
        }
      }
      // Subtle iron belt strap with bronze rivets at y = 46..48
      if (y >= 46 && y <= 48) {
        g.box(bx0 - 1, y, bz0 - 1, bx1 + 1, y, bz0 - 1, ironForged, 'iron');
        g.box(bx0 - 1, y, bz1 + 1, bx1 + 1, y, bz1 + 1, ironForged, 'iron');
        const outerFaceX = sx < 0 ? bx0 - 1 : bx1 + 1;
        g.box(outerFaceX, y, bz0, outerFaceX, y, bz1, ironForged, 'iron');
      }
    }

    // Carved projecting stone cornice corbels supporting upper timber hoarding
    const cxMid0 = sx < 0 ? outerX0 : outerX0;
    const cxMid1 = outerX1;
    for (let z = towerZ0 - 1; z <= towerZ1 + 1; z += 7) {
      g.box(cxMid0 - 2, parapetFloorY - 4, z, cxMid1 + 2, parapetFloorY - 1, z + 2, quoinStone, 'ashlar');
    }
    for (let x = cxMid0 - 1; x <= cxMid1 + 1; x += 7) {
      g.box(x, parapetFloorY - 4, towerZ0 - 2, x + 2, parapetFloorY - 1, towerZ1 + 2, quoinStone, 'ashlar');
    }

    // Bronze rivets along iron belt band
    const oxFace = sx < 0 ? outerX0 - 2 : outerX1 + 2;
    for (const rz of [towerZ0 + 8, towerZ0 + 24, towerZ0 + 40]) {
      g.box(oxFace, 46, rz, oxFace, 48, rz + 1, bronzeTrim, 'brass');
    }

    // Deeply recessed defensive arrow slits on front (+Z), rear (-Z), and outer flank
    const tcX = Math.round((outerX0 + outerX1) * 0.5);
    for (const sy of [38, 52]) {
      // Front & rear slits (flush full-height backing seated against rear cavity wall)
      g.clearBox(tcX - 2, sy, towerZ0 - 1, tcX + 2, sy + 11, towerZ0 + 3);
      g.clearBox(tcX - 2, sy, towerZ1 - 3, tcX + 2, sy + 11, towerZ1 + 1);
      g.box(tcX - 2, sy, towerZ0 + 3, tcX + 2, sy + 11, towerZ0 + 4, 0x1a2029, 'stone');
      g.box(tcX - 2, sy, towerZ1 - 4, tcX + 2, sy + 11, towerZ1 - 3, 0x1a2029, 'stone');
      // Subtle stone lintel & sill framing
      g.box(tcX - 3, sy - 1, towerZ1 - 1, tcX + 3, sy, towerZ1 + 1, quoinStone, 'ashlar');
      g.box(tcX - 3, sy + 12, towerZ1 - 1, tcX + 3, sy + 13, towerZ1 + 1, quoinStone, 'ashlar');
      g.box(tcX - 3, sy - 1, towerZ0 - 1, tcX + 3, sy, towerZ0 + 1, quoinStone, 'ashlar');
      g.box(tcX - 3, sy + 12, towerZ0 - 1, tcX + 3, sy + 13, towerZ0 + 1, quoinStone, 'ashlar');
      // Outer flank slit (flush full-height dark backing anchored into interior masonry)
      const slX = sx < 0 ? outerX0 : outerX1;
      const inDir = sx < 0 ? 1 : -1;
      g.clearBox(slX, sy, cz - 2, slX + inDir * 4, sy + 11, cz + 2);
      g.box(slX + inDir * 4, sy, cz - 2, slX + inDir * 5, sy + 11, cz + 2, 0x1a2029, 'stone');
    }

    // Ironthorn forged-iron & bronze heraldic wall shields mounted flanking the arch
    const shX = sx < 0 ? outerX1 - 9 : outerX0 + 9;
    g.box(shX - 3, 52, towerZ1 + 1, shX + 3, 60, towerZ1 + 2, ironForged, 'iron');
    g.box(shX - 2, 50, towerZ1 + 1, shX + 2, 52, towerZ1 + 2, ironForged, 'iron');
    g.box(shX - 1, 53, towerZ1 + 2, shX + 1, 59, towerZ1 + 2, bronzeTrim, 'brass');
    g.box(shX - 2, 55, towerZ1 + 2, shX + 2, 57, towerZ1 + 2, bronzeTrim, 'brass');

    // Inner-wall bronze tie rings near ground edge
    g.box(innerX, 20, cz - 10, innerX, 23, cz - 7, bronzeTrim, 'brass');
    g.box(innerX, 20, cz + 7, innerX, 23, cz + 10, bronzeTrim, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 3. Monumental Granite Gatehouse Arch Span & Raised Iron Portcullis
  // ---------------------------------------------------------------------------
  // Solid spandrel bridge masonry spanning across road from y = archSpringY to parapetFloorY
  for (let y = archSpringY; y <= parapetFloorY; y += 1) {
    for (let z = towerZ0; z <= towerZ1; z += 1) {
      for (let x = cx - archHalfW - 1; x <= cx + archHalfW + 1; x += 1) {
        const dx = x - cx;
        const dy = y - archSpringY;
        const archR = Math.hypot(dx, dy);
        // Carve crisp vaulted stone carriageway arch (clear width 40 vox = 2.00m, crown y = 56)
        if (y < archCrownY && archR < archHalfW) continue;
        // Raised stone voussoir ring molding on front (+Z) & rear (-Z)
        const isVoussoir = (z <= towerZ0 + 2 || z >= towerZ1 - 2) && archR >= archHalfW && archR <= archHalfW + 5;
        const isFace = z === towerZ0 || z === towerZ1;
        if (isVoussoir) {
          const isKeystone = Math.abs(dx) <= 3 && dy > archHalfW - 4;
          const col = isKeystone ? shadeColorHex(quoinStone(x, y, z), 1.12) : (Math.floor(Math.atan2(dy, dx) * 5) % 2 === 0 ? quoinStone(x, y, z) : graniteXY(x, y, z));
          g.set(x, y, z, col, 'ashlar');
          // Project keystone and voussoirs 1 voxel proud on front/rear facades
          if (z === towerZ0) g.set(x, y, towerZ0 - 1, col, 'ashlar');
          if (z === towerZ1) g.set(x, y, towerZ1 + 1, col, 'ashlar');
        } else if (isFace) {
          g.set(x, y, z, y >= 74 ? quoinStone(x, y, z) : graniteXY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, roughGranite(x, y, z), 'stone');
        }
      }
    }
  }
  // Ensure clean road arch clearance all the way through (-Z .. +Z)
  g.clearBox(cx - archHalfW + 1, 3, towerZ0 - 2, cx + archHalfW - 1, archSpringY - 1, towerZ1 + 2);
  for (let y = archSpringY; y < archCrownY; y += 1) {
    const dy = y - archSpringY;
    const hw = Math.floor(Math.sqrt(Math.max(0, (archHalfW - 0.5) * (archHalfW - 0.5) - dy * dy)));
    if (hw > 1) {
      g.clearBox(cx - hw, y, towerZ0 - 2, cx + hw, y, towerZ1 + 2);
    }
  }

  // Front Ironthorn frosted evergreen wreath mounted above arch keystone (+Z)
  const wrY = archCrownY + 10;
  for (let a = 0; a < 20; a += 1) {
    const th = (a / 20) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(th) * 5.2, wrY + Math.sin(th) * 5.2, towerZ1 + 2, 1.5, 1.5, 1.3, pineNeedle, 'foliage');
    if (a % 5 === 0) {
      g.set(Math.round(cx + Math.cos(th) * 5.2), Math.round(wrY + Math.sin(th) * 5.2 + 1), towerZ1 + 3, snowCol(cx, wrY, towerZ1), 'snow');
    }
  }
  g.ellipsoid(cx, wrY + 5.2, towerZ1 + 3, 1.7, 1.4, 1.3, bronzeTrim, 'brass');
  g.ellipsoid(cx, wrY, towerZ1 + 1, 2.2, 2.2, 1.4, bronzeTrim, 'brass');

  // Raised Forged-Iron Portcullis with spiked lower teeth (anchored solidly into arch soffit!)
  const portZ = towerZ1 - 6;
  const barBottomY = 42; // Leaves 2.10m crisp headroom under portcullis tips!
  for (let bx = cx - 16; bx <= cx + 16; bx += 6) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, archHalfW * archHalfW - (bx - cx) * (bx - cx))));
    const topY = archSpringY + dyMax + 2;
    if (topY <= barBottomY + 2) continue;
    // 2-vox thick iron vertical grate bars so LOD1 keeps portcullis crisp
    g.box(bx, barBottomY + 2, portZ, bx + 1, topY, portZ + 1, ironForged, 'iron');
    // Tapered forged iron portcullis teeth spikes pointing menacingly downward
    g.box(bx, barBottomY, portZ, bx + 1, barBottomY + 1, portZ + 1, shadeColorHex(0x3a4352, 0.95), 'iron');
    // Short frost glaze hanging right off tips
    if (Math.abs(bx - cx) === 6) {
      drawIcicle(g, bx, barBottomY - 1, portZ, 4, iceCol, 0);
    }
  }
  // Horizontal iron portcullis tie crossbars riveted cleanly into jamb piers
  for (const hy of [barBottomY + 5, barBottomY + 11]) {
    const span = Math.floor(Math.sqrt(Math.max(0, archHalfW * archHalfW - (hy - archSpringY) * (hy - archSpringY))));
    if (span > 4) {
      g.box(cx - span - 2, hy, portZ, cx + span + 2, hy + 1, portZ + 1, ironForged, 'iron');
      for (let bx = cx - 16; bx <= cx + 16; bx += 6) {
        if (Math.abs(bx - cx) <= span) {
          g.box(bx, hy, portZ + 2, bx + 1, hy + 1, portZ + 2, bronzeTrim, 'brass');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Timber Hoarding Parapet Gallery, Fur-Lined Rails & Snow-Laden Roofs
  // ---------------------------------------------------------------------------
  // Solid planked walkway deck across bastions & arch bridge
  g.box(cx - 62, parapetFloorY, towerZ0 - 4, cx + 62, parapetFloorY + 2, towerZ1 + 4, floorPine, 'timber');

  // Heavy cantilevered timber joists protruding under front (+Z) & rear (-Z) hoarding
  for (let x = cx - 58; x <= cx + 58; x += 8) {
    g.box(x, parapetFloorY - 3, towerZ0 - 6, x + 2, parapetFloorY, towerZ1 + 6, darkPine, 'timber');
  }

  // Battlement timber parapet walls + fur-lined watch rails wrapping full perimeter
  const galX0 = cx - 62;
  const galX1 = cx + 62;
  const galZ0 = towerZ0 - 4;
  const galZ1 = towerZ1 + 4;

  // Front & rear parapet walls with crenellated openings
  for (let x = galX0; x <= galX1; x += 1) {
    const isCentralGap = Math.abs(x - cx) < 16;
    const isMerlon = !isCentralGap && (Math.floor((x - galX0) / 8) % 2 === 0);
    const wH = isMerlon ? parapetWallTop + 4 : parapetWallTop;
    g.box(x, parapetFloorY + 3, galZ0, x, wH, galZ0 + 2, darkPine, 'timber');
    g.box(x, parapetFloorY + 3, galZ1 - 2, x, wH, galZ1, darkPine, 'timber');
    // Cap rails with snow pillows where exposed
    g.box(x, wH + 1, galZ0 - 1, x, wH + 2, galZ0 + 2, darkPine, 'timber');
    g.box(x, wH + 1, galZ1 - 2, x, wH + 2, galZ1 + 1, darkPine, 'timber');
    // Wolf-fur draped pelts along front & rear parapet watch rails!
    const furBand = Math.abs(x - cx) < 15 || (Math.abs(x - cx) > 25 && Math.abs(x - cx) < 55);
    if (furBand) {
      const drapeDrop = Math.round(2.5 + Math.sin(x * 0.35) * 1.5);
      g.box(x, wH - drapeDrop, galZ1 + 1, x, wH + 1, galZ1 + 2, wolfFur, 'fur');
      g.box(x, wH - drapeDrop, galZ0 - 2, x, wH + 1, galZ0 - 1, wolfFur, 'fur');
      if (x % 6 === 0) {
        g.set(x, wH + 1, galZ1 + 2, bronzeTrim(x, wH, galZ1), 'brass');
      }
    }
    // Thin snow cushion sitting naturally along exposed merlons
    if (isMerlon || isCentralGap) {
      g.box(x, wH + 3, galZ0, x, wH + 4, galZ0 + 2, snowCol, 'snow');
      g.box(x, wH + 3, galZ1 - 2, x, wH + 4, galZ1, snowCol, 'snow');
    }
  }
  // Side parapet walls (west & east)
  for (let z = galZ0; z <= galZ1; z += 1) {
    const isMerlon = Math.floor((z - galZ0) / 8) % 2 === 0;
    const wH = isMerlon ? parapetWallTop + 4 : parapetWallTop;
    g.box(galX0, parapetFloorY + 3, z, galX0 + 2, wH, z, darkPine, 'timber');
    g.box(galX1 - 2, parapetFloorY + 3, z, galX1, wH, z, darkPine, 'timber');
    g.box(galX0 - 1, wH + 1, z, galX0 + 2, wH + 2, z, darkPine, 'timber');
    g.box(galX1 - 2, wH + 1, z, galX1 + 1, wH + 2, z, darkPine, 'timber');
    if (Math.abs(z - cz) < 16) {
      const drapeDrop = Math.round(2.5 + Math.cos(z * 0.38) * 1.5);
      g.box(galX0 - 2, wH - drapeDrop, z, galX0 - 1, wH + 1, z, wolfFur, 'fur');
      g.box(galX1 + 1, wH - drapeDrop, z, galX1 + 2, wH + 1, z, wolfFur, 'fur');
    }
  }

  // Twin towering corner bastion posts supporting steep snow-laden alpine roofs
  const roofBaseY = parapetWallTop + 1; // 89
  const peakY = 126; // Finials touch exact y = 127 (6.40m!)
  const roofRise = peakY - roofBaseY;

  for (const sx of [-1, 1]) {
    const bxCenter = cx + sx * 42;
    const rwHalf = 22;
    const rz0 = towerZ0 - 6;
    const rz1 = towerZ1 + 6;
    // Four heavy corner timber posts grounded solidly into parapet deck
    for (const [ox, oz] of [[-17, -21], [17, -21], [-17, 21], [17, 21]]) {
      g.box(bxCenter + ox - 2, parapetFloorY + 2, cz + oz - 2, bxCenter + ox + 2, roofBaseY + 2, cz + oz + 2, darkPine, 'timber');
      g.box(bxCenter + ox - 2, parapetFloorY + 12, cz + oz - 2, bxCenter + ox + 2, parapetFloorY + 14, cz + oz + 2, ironForged, 'iron');
    }
    // Gable front & rear infill walls (timber planked with dark shutters)
    for (let y = roofBaseY; y <= peakY - 4; y += 1) {
      const t = (y - roofBaseY) / roofRise;
      const hw = Math.max(0, Math.round(rwHalf * (1 - t)) - 3);
      if (hw > 1) {
        g.box(bxCenter - hw, y, towerZ0, bxCenter + hw, y, towerZ0 + 2, darkPine, 'timber');
        g.box(bxCenter - hw, y, towerZ1 - 2, bxCenter + hw, y, towerZ1, darkPine, 'timber');
      }
    }
    // Small glowing slit lookout window in front gable of each bastion
    g.box(bxCenter - 2, roofBaseY + 8, towerZ1 - 2, bxCenter + 2, roofBaseY + 17, towerZ1, ironForged, 'iron');
    g.box(bxCenter - 1, roofBaseY + 10, towerZ1 - 1, bxCenter + 1, roofBaseY + 15, towerZ1, 0x3ebeff, 'emissive_rune');
    // Steep snow-laden slate gable roof over each flanking bastion
    for (let y = roofBaseY; y <= peakY - 3; y += 1) {
      const t = (y - roofBaseY) / (roofRise - 3);
      const hw = Math.max(0, Math.round(rwHalf * (1 - t)));
      const xL = bxCenter - hw;
      const xR = bxCenter + hw;
      for (let z = rz0; z <= rz1; z += 1) {
        g.box(xL, y, z, Math.min(xL + 3, xR), y, z, slateTile, 'tile');
        g.box(Math.max(xR - 3, xL), y, z, xR, y, z, slateTile, 'tile');
        // Exposed rafter tips under eaves
        if (y <= roofBaseY + 5 && z % 8 === 0) {
          g.box(xL - 1, y - 2, z, xL + 1, y - 1, z + 1, darkPine, 'timber');
          g.box(xR - 1, y - 2, z, xR + 1, y - 1, z + 1, darkPine, 'timber');
        }
        // Natural wind-packed snow blanket draping steep alpine roof with organic drift variation
        const edgeMelt = y < roofBaseY + hash2(z >> 2, sx + 3, 661) * 4.0 + hash2(z >> 1, y >> 2, 667) * 1.5;
        if (!edgeMelt) {
          const driftBump = hash2(z >> 2, y >> 2, 671) > 0.62 ? 1 : 0;
          const sThick = (y > peakY - 12 ? 3 : 2) + driftBump;
          g.box(xL, y + 1, z, Math.min(xL + 2, xR), y + sThick, z, snowCol, 'snow');
          g.box(Math.max(xR - 2, xL), y + 1, z, xR, y + sThick, z, snowCol, 'snow');
        }
      }
      if (hw <= 2) {
        g.box(bxCenter - 2, y, rz0, bxCenter + 2, y + 2, rz1, darkPine, 'timber');
        g.box(bxCenter - 2, y + 3, rz0, bxCenter + 2, y + 4, rz1, snowCol, 'snow');
      }
    }
    // Exposed front & rear timber bargeboards
    drawBeam6(g, bxCenter - rwHalf, roofBaseY, rz1, bxCenter, peakY - 3, rz1, darkPine, 'timber', 1, 1, 1);
    drawBeam6(g, bxCenter + rwHalf, roofBaseY, rz1, bxCenter, peakY - 3, rz1, darkPine, 'timber', 1, 1, 1);
    drawBeam6(g, bxCenter - rwHalf, roofBaseY, rz0, bxCenter, peakY - 3, rz0, darkPine, 'timber', 1, 1, 1);
    drawBeam6(g, bxCenter + rwHalf, roofBaseY, rz0, bxCenter, peakY - 3, rz0, darkPine, 'timber', 1, 1, 1);

    // Wrought-iron ridge cresting finials peaking at exact y = 127 (6.40m!)
    g.box(bxCenter - 1, peakY - 2, rz1 - 2, bxCenter + 1, peakY + 1, rz1, ironForged, 'iron');
    g.box(bxCenter - 2, peakY - 1, rz1 - 2, bxCenter + 2, peakY, rz1, bronzeTrim, 'brass');
    g.box(bxCenter - 1, peakY - 2, rz0, bxCenter + 1, peakY + 1, rz0 + 2, ironForged, 'iron');
    g.box(bxCenter - 2, peakY - 1, rz0, bxCenter + 2, peakY, rz0 + 2, bronzeTrim, 'brass');

    // Dramatic hanging icicles under front & rear outer eaves
    for (let z = rz0 + 4; z <= rz1 - 4; z += 11) {
      drawIcicle(g, bxCenter - rwHalf, roofBaseY - 1, z, 5 + Math.round(hash2(z, 1, 673) * 4), iceCol, 1);
      drawIcicle(g, bxCenter + rwHalf, roofBaseY - 1, z, 5 + Math.round(hash2(z, 2, 677) * 4), iceCol, 1);
    }
  }

  // Central lower saddle bridge gallery roof tying twin bastions together cleanly
  const brBaseY = parapetWallTop + 1;
  const brPeakY = 109;
  const brRise = brPeakY - brBaseY;
  for (let y = brBaseY; y <= brPeakY; y += 1) {
    const t = (y - brBaseY) / brRise;
    const hz = Math.max(0, Math.round(22 * (1 - t)));
    const zL = cz - hz;
    const zR = cz + hz;
    for (let x = cx - 26; x <= cx + 26; x += 1) {
      g.box(x, y, zL, x, y, Math.min(zL + 3, zR), slateTile, 'tile');
      g.box(x, y, Math.max(zR - 3, zL), x, y, zR, slateTile, 'tile');
      if (y > brBaseY + 2) {
        g.box(x, y + 1, zL, x, y + 2, Math.min(zL + 2, zR), snowCol, 'snow');
        g.box(x, y + 1, Math.max(zR - 2, zL), x, y + 2, zR, snowCol, 'snow');
      }
    }
    if (hz <= 2) {
      g.box(cx - 26, y, cz - 2, cx + 26, y + 2, cz + 2, darkPine, 'timber');
      g.box(cx - 26, y + 3, cz - 2, cx + 26, y + 4, cz + 2, snowCol, 'snow');
    }
  }
  // Timber end support struts framing central covered parapet walkway
  for (const bx of [cx - 16, cx + 16]) {
    g.box(bx - 1, parapetFloorY + 2, cz - 14, bx + 1, brBaseY + 6, cz - 12, darkPine, 'timber');
    g.box(bx - 1, parapetFloorY + 2, cz + 12, bx + 1, brBaseY + 6, cz + 14, darkPine, 'timber');
  }
  // Icicles hanging cleanly along central bridge front/rear eaves
  for (let x = cx - 18; x <= cx + 18; x += 9) {
    drawIcicle(g, x, brBaseY - 1, cz + 22, 4 + Math.round(hash2(x, 3, 683) * 3), iceCol, 1);
    drawIcicle(g, x, brBaseY - 1, cz - 22, 4 + Math.round(hash2(x, 4, 691) * 3), iceCol, 1);
  }

  // ---------------------------------------------------------------------------
  // 5. Twin Blue-Flame Ironthorn Signal Braziers Flanking Approach (+Z)
  // ---------------------------------------------------------------------------
  const brazierZ = towerZ1 + 11; // Well forward at z = 83 (inside zMax = 91)
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 30;
    // Stepped octagonal granite brazier pedestal
    g.box(bx - 6, 0, brazierZ - 6, bx + 6, 4, brazierZ + 6, roughGranite, 'stone');
    g.box(bx - 5, 5, brazierZ - 5, bx + 5, 9, brazierZ + 5, quoinStone, 'ashlar');
    g.box(bx - 4, 10, brazierZ - 4, bx + 4, 15, brazierZ + 4, graniteXY, 'ashlar');
    // Iron strap collar & forged cradle bowl
    g.box(bx - 5, 16, brazierZ - 5, bx + 5, 17, brazierZ + 5, ironForged, 'iron');
    for (let dy = 0; dy <= 7; dy += 1) {
      const r = 4 + dy * 0.55;
      for (let dz = -8; dz <= 8; dz += 1) {
        for (let dx = -8; dx <= 8; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= r && d >= r - 1.7) {
            g.set(bx + dx, 18 + dy, brazierZ + dz, ironForged(bx + dx, 18 + dy, brazierZ + dz), 'iron');
          } else if (dy <= 2 && d < r - 1.5) {
            g.set(bx + dx, 18 + dy, brazierZ + dz, 0x222830, 'stone');
          }
        }
      }
    }
    // Bronze rim bosses around iron brazier lip
    for (const [ox, oz] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) {
      g.box(bx + ox - 1, 24, brazierZ + oz - 1, bx + ox + 1, 25, brazierZ + oz + 1, bronzeTrim, 'brass');
    }
    // Blazing icy blue-white Ironthorn signal flame (`emissive_rune`, thick core for LOD1!)
    g.ellipsoid(bx, 23, brazierZ, 5.2, 2.5, 5.2, blueFlame, 'emissive_rune');
    g.sculptTaperedSpine([
      { x: bx, y: 24, z: brazierZ, rx: 4.0, ry: 2.2, rz: 4.0 },
      { x: bx + sx, y: 31, z: brazierZ, rx: 2.7, ry: 2.2, rz: 2.7 },
      { x: bx, y: 37, z: brazierZ - 1, rx: 1.5, ry: 1.8, rz: 1.5 },
    ], { matKey: 'emissive_rune', colorFn: blueFlame, stepsPerSeg: 6 });

    // Snow cushions drifted around brazier base stone
    g.ellipsoid(bx + sx * 6, 3, brazierZ + 2, 3.5, 2.0, 4.0, snowCol, 'snow');
    g.ellipsoid(bx + sx * 6, 0, brazierZ + 2, 3.2, 1.5, 3.6, roughGranite, 'stone');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_roadway_pass`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -2.15,
      maxZ: 2.15,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_bastion_parapet`,
      minX: -3.0,
      maxX: -1.1,
      minZ: -1.35,
      maxZ: 1.35,
      topY: 3.9,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_bastion_parapet`,
      minX: 1.1,
      maxX: 3.0,
      minZ: -1.35,
      maxZ: 1.35,
      topY: 3.9,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_arch_bridge_walk`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 3.9,
      bottomY: 2.8,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishAlpineHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.12,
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
  name: '铁棘隘口雪顶关城拱门',
  nameEn: 'Ironthorn Pass Gatehouse Arch',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
