import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_skybridge_bastion_pair';
export const entryId = id;
export const category = 'buildings_civic';

const VS = 0.0625;
const DIM_X = 248;
const DIM_Y = 188;
const DIM_Z = 104;
const CZ = 52;

const TL_X = 52;
const TR_X = 196;
const HALF_W = 28;
const HALF_D = 28;
const MID_X = (TL_X + TR_X) / 2;

const MATERIAL_KEYS = [
  'stone',
  'ashlar',
  'roof',
  'brass',
  'iron',
  'timber',
  'glass',
  'emissive_rune',
  'fabric',
  'foliage',
];

function hash3(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(ctx = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal masonry paints with clean greedy-merge block runs (zero diagonal/barcode stripes)
  const paintLimeXY = paint('ashlar', 0xc9c0b1, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.03, mortar: false });
  const paintLimeZY = paint('ashlar', 0xc3b9aa, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.03, mortar: false });
  const paintLimeXZ = 0xbdb3a3;
  const paintBasalt = 0x3f434b;
  const paintBasaltAlt = 0x484c55;
  const paintQuoin = 0x525660;
  const paintSlate = paint('tile', 0x434a55, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.025, mortar: false });
  const paintVerdigris = paint('tile', 0x4d8a7c, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.03, mortar: false });
  const paintTimber = paint('timber', 0x735032, { plane: 'xy', plankW: 5, plankLen: 16, variance: 0.03, mortar: false });
  const paintBrass = 0xb58d3e;
  const paintBrassBright = 0xdcb65a;
  const paintIron = 0x2e3138;
  const paintTrim = 0xd8d0c0;
  const paintTrimBright = 0xdfd7c8;

  // Deep recessed lancet window with iron mullions and selective warm emissive glow
  function carveLancetWindow(axis, sign, wallCoord, uCenter, yBot, halfW, height, lit) {
    const recess = 4;
    const archStart = yBot + Math.floor(height * 0.64);
    const archH = Math.max(3, height - Math.floor(height * 0.64));

    for (let y = yBot; y <= yBot + height + 1; y += 1) {
      let openHW = halfW;
      if (y > archStart) {
        const t = (y - archStart) / archH;
        openHW = Math.max(0, Math.round(halfW * (1 - t * t)));
      }
      const frameHW = openHW + 1;

      for (let du = -frameHW; du <= frameHW; du += 1) {
        const u = uCenter + du;
        const isJamb = Math.abs(du) > openHW || y > yBot + height;
        const isMullion = !isJamb && (du === 0 || y === yBot + Math.floor(height * 0.42));

        for (let d = 0; d <= recess; d += 1) {
          const wCoord = wallCoord - sign * d;
          const x = axis === 'z' ? u : wCoord;
          const z = axis === 'z' ? wCoord : u;

          if (isJamb) {
            if (d === 0) {
              g.set(x, y, z, y > archStart ? paintTrim : 0x565a64, 'ashlar');
            }
          } else if (d < recess - 1) {
            g.clear(x, y, z);
            if (isMullion && d === recess - 2) {
              g.set(x, y, z, paintIron, 'iron');
            }
          } else if (d === recess - 1) {
            if (isMullion) {
              g.set(x, y, z, paintIron, 'iron');
            } else {
              g.set(x, y, z, lit ? 0x5c482e : 0x2c3c46, 'glass');
            }
          } else {
            g.set(x, y, z, lit ? 0xf0ab48 : 0x1e2228, lit ? 'emissive_rune' : 'stone');
          }
        }
      }
    }
    // Projecting stone sill beneath window
    for (let du = -(halfW + 2); du <= halfW + 2; du += 1) {
      const u = uCenter + du;
      const wx = axis === 'z' ? u : wallCoord + sign;
      const wz = axis === 'z' ? wallCoord + sign : u;
      const wx0 = axis === 'z' ? u : wallCoord;
      const wz0 = axis === 'z' ? wallCoord : u;
      g.set(wx, yBot - 1, wz, 0xdcd4c6, 'ashlar');
      g.set(wx0, yBot - 1, wz0, paintQuoin, 'ashlar');
    }
  }

  // Grand arched bastion ground portal on front/back faces
  function carveGroundPortal(tcx, signZ) {
    const faceZ = CZ + signZ * (HALF_D + 5);
    const halfW = 8;
    const y0 = 2;
    const yImp = 16;
    const yTop = 25;

    for (let y = y0; y <= yTop + 3; y += 1) {
      const inArch = y > yImp;
      const archT = inArch ? (y - yImp) / (yTop - yImp) : 0;
      const openHW = inArch ? Math.round(halfW * Math.sqrt(Math.max(0, 1 - archT * archT))) : halfW;

      for (let dx = -(halfW + 3); dx <= halfW + 3; dx += 1) {
        const x = tcx + dx;
        const adx = Math.abs(dx);
        const isVoussoir = adx >= openHW && adx <= openHW + 2 && y <= yTop + 2;

        if (isVoussoir) {
          const isKey = inArch && adx <= 1 && y >= yTop;
          const col = isKey ? 0xe0d8c8 : ((Math.round(dx + y) & 1) === 0 ? 0xcac2b4 : paintQuoin);
          g.set(x, y, faceZ, col, 'ashlar');
          g.set(x, y, faceZ - signZ, col, 'ashlar');
          g.set(x, y, faceZ + signZ, isKey ? 0xe0d8c8 : 0xbab1a1, 'ashlar');
        } else if (adx < openHW && y <= yTop) {
          for (let d = -2; d <= 10; d += 1) {
            const z = faceZ - signZ * d;
            if (d === 9) {
              g.set(x, y, z, paintTimber(x, y, z), 'timber');
            } else if (d === 10) {
              g.set(x, y, z, 0x262930, 'stone');
            } else {
              g.clear(x, y, z);
            }
          }
          if (y >= 13 && (adx % 3 === 0 || y % 4 === 0)) {
            g.set(x, y, faceZ - signZ * 4, paintIron, 'iron');
          }
        }
      }
    }
    for (const side of [-1, 1]) {
      const lx = tcx + side * (halfW + 4);
      const lz = faceZ + signZ * 2;
      g.box(lx, 17, faceZ + signZ, lx, 17, lz, paintIron, 'iron');
      g.box(lx, 15, lz, lx, 16, lz, 0xf2b04c, 'emissive_rune');
      g.set(lx, 18, lz, 0x383b44, 'iron');
    }
  }

  function buildBastionTower(tcx, isLeft) {
    const outerSign = isLeft ? -1 : 1;

    // 1) SOLID battered basalt & limestone foundation plinth (y = 0..25)
    for (let y = 0; y <= 25; y += 1) {
      const t = y / 25;
      const batter = Math.round((1 - t) * 9);
      const hw = HALF_W + 2 + batter;
      const hd = HALF_D + 2 + batter;
      const col = (y === 25 || y === 24) ? 0xd2cab8
        : (y < 14 ? paintBasalt : (y % 5 === 0 ? paintBasaltAlt : 0xc5bbb0));
      g.box(tcx - hw, y, CZ - hd, tcx + hw, y, CZ + hd, col, 'ashlar');
    }

    // 2) Main fortified weathered limestone shaft (y = 26..118)
    for (let y = 26; y <= 118; y += 1) {
      const isBelt = (y === 52 || y === 53 || y === 82 || y === 83 || y === 111 || y === 112);
      const x0 = tcx - HALF_W;
      const x1 = tcx + HALF_W;
      const z0 = CZ - HALF_D;
      const z1 = CZ + HALF_D;
      const thick = 7;

      for (let z = z0; z <= z1; z += 1) {
        const isZWall = (z < z0 + thick || z > z1 - thick);
        for (let x = x0; x <= x1; x += 1) {
          const isXWall = (x < x0 + thick || x > x1 - thick);
          if (!isZWall && !isXWall) continue;
          const isCorner = (x < x0 + 5 || x > x1 - 5) && (z < z0 + 5 || z > z1 - 5);
          let col;
          if (isBelt) {
            col = paintTrimBright;
          } else if (isCorner && ((Math.floor(y / 6) & 1) === 0)) {
            col = paintQuoin;
          } else {
            col = isXWall && !isZWall ? paintLimeZY(x, y, z) : paintLimeXY(x, y, z);
          }
          g.set(x, y, z, col, 'ashlar');
        }
      }

      if (isBelt) {
        g.box(x0 - 1, y, z0 - 1, x1 + 1, y, z0 - 1, paintTrim, 'ashlar');
        g.box(x0 - 1, y, z1 + 1, x1 + 1, y, z1 + 1, paintTrim, 'ashlar');
        g.box(x0 - 1, y, z0, x0 - 1, y, z1, paintTrim, 'ashlar');
        g.box(x1 + 1, y, z0, x1 + 1, y, z1, paintTrim, 'ashlar');
      }
    }

    g.box(tcx - HALF_W, 114, CZ - HALF_D, tcx + HALF_W, 118, CZ + HALF_D, paintLimeXZ, 'ashlar');

    // 3) Four monumental corner stair-turrets / octagonal buttresses (y = 0..130)
    for (const [ox, oz] of [
      [-HALF_W, -HALF_D],
      [HALF_W, -HALF_D],
      [-HALF_W, HALF_D],
      [HALF_W, HALF_D],
    ]) {
      const tx = tcx + ox;
      const tz = CZ + oz;
      for (let y = 0; y <= 128; y += 1) {
        const rad = y < 18 ? 10 : (y < 26 ? 9 : (y >= 117 && y <= 122 ? 9 : 8));
        const r2 = rad * rad;
        for (let dz = -rad; dz <= rad; dz += 1) {
          for (let dx = -rad; dx <= rad; dx += 1) {
            if (dx * dx + dz * dz > r2 + 1) continue;
            if (Math.abs(dx) + Math.abs(dz) > rad + Math.floor(rad * 0.42)) continue;
            const col = y < 24 ? paintBasalt
              : (y === 117 || y === 122 || y === 128 ? paintTrimBright : 0xc6bdb0);
            g.set(tx + dx, y, tz + dz, col, 'ashlar');
          }
        }
      }
      // Turret crenellation cap ring
      for (let y = 129; y <= 132; y += 1) {
        for (let dz = -9; dz <= 9; dz += 1) {
          for (let dx = -9; dx <= 9; dx += 1) {
            const d2 = dx * dx + dz * dz;
            if (d2 > 82 || d2 < 50) continue;
            if (y >= 130 && ((Math.round(Math.atan2(dz, dx) * 4) & 1) === 0)) continue;
            g.set(tx + dx, y, tz + dz, paintTrim, 'ashlar');
          }
        }
      }
      // Conical verdigris-copper turret roof
      for (let y = 131; y <= 158; y += 1) {
        const t = (y - 131) / 27;
        const rad = Math.max(0.8, 8.2 * (1 - t));
        const r2 = rad * rad;
        for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
            if (dx * dx + dz * dz > r2) continue;
            const col = (y % 4 === 0) ? 0x3b7063 : 0x4d8a7c;
            g.set(tx + dx, y, tz + dz, col, 'roof');
          }
        }
      }
      // Bronze spire finial
      g.box(tx, 159, tz, tx, 165, tz, paintBrass, 'brass');
      g.set(tx, 166, tz, paintBrassBright, 'brass');
      g.set(tx, 163, tz - 1, paintBrass, 'brass');
      g.set(tx, 163, tz + 1, paintBrass, 'brass');
    }

    // 4) Corbeled machicolations & crenellated main tower parapet (y = 113..126)
    for (let i = -HALF_W + 8; i <= HALF_W - 8; i += 1) {
      const isCorbel = Math.abs(i) % 5 <= 1;
      for (const s of [-1, 1]) {
        if (isCorbel) {
          g.box(tcx + i, 114, CZ + s * (HALF_D + 1), tcx + i, 116, CZ + s * (HALF_D + 1), 0xc7bfb0, 'ashlar');
          g.box(tcx + i, 116, CZ + s * (HALF_D + 2), tcx + i, 118, CZ + s * (HALF_D + 2), paintTrim, 'ashlar');
        }
        g.box(tcx + i, 118, CZ + s * (HALF_D + 1), tcx + i, 121, CZ + s * (HALF_D + 3), 0xcfc7b8, 'ashlar');
        if (Math.floor((i + HALF_W) / 4) % 2 === 0) {
          g.box(tcx + i, 122, CZ + s * (HALF_D + 2), tcx + i, 125, CZ + s * (HALF_D + 3), paintTrim, 'ashlar');
          g.box(tcx + i, 126, CZ + s * (HALF_D + 2), tcx + i, 126, CZ + s * (HALF_D + 3), 0x4c525c, 'ashlar');
        }
        if (isCorbel) {
          g.box(tcx + s * (HALF_W + 1), 114, CZ + i, tcx + s * (HALF_W + 1), 116, CZ + i, 0xc7bfb0, 'ashlar');
          g.box(tcx + s * (HALF_W + 2), 116, CZ + i, tcx + s * (HALF_W + 2), 118, CZ + i, paintTrim, 'ashlar');
        }
        g.box(tcx + s * (HALF_W + 1), 118, CZ + i, tcx + s * (HALF_W + 3), 121, CZ + i, 0xcfc7b8, 'ashlar');
        if (Math.floor((i + HALF_D) / 4) % 2 === 0) {
          g.box(tcx + s * (HALF_W + 2), 122, CZ + i, tcx + s * (HALF_W + 3), 125, CZ + i, paintTrim, 'ashlar');
          g.box(tcx + s * (HALF_W + 2), 126, CZ + i, tcx + s * (HALF_W + 3), 126, CZ + i, 0x4c525c, 'ashlar');
        }
      }
    }

    // 5) Steep hipped slate & verdigris-copper central roof + bronze main spire
    for (let y = 122; y <= 168; y += 1) {
      const t = (y - 122) / 46;
      const hw = Math.max(1, Math.round((HALF_W - 2) * (1 - t * 0.94)));
      const hd = Math.max(1, Math.round((HALF_D - 2) * (1 - t * 0.94)));
      const isCopperBand = y >= 150 || (y >= 122 && y <= 125);
      for (let z = CZ - hd; z <= CZ + hd; z += 1) {
        const isEdgeZ = Math.abs(z - CZ) >= hd - 1;
        for (let x = tcx - hw; x <= tcx + hw; x += 1) {
          const isEdgeX = Math.abs(x - tcx) >= hw - 1;
          if (!isEdgeX && !isEdgeZ && y < 166) continue;
          const isHip = isEdgeX && isEdgeZ;
          let col;
          let mat = 'roof';
          if (isHip) {
            col = paintBrass;
            mat = 'brass';
          } else if (isCopperBand) {
            col = (y % 4 === 0) ? 0x3b7265 : paintVerdigris(x, y, z);
          } else {
            col = (y % 5 === 0) ? 0x383e48 : paintSlate(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
    g.box(tcx - 2, 166, CZ - 2, tcx + 2, 170, CZ + 2, paintBrass, 'brass');
    g.box(tcx - 1, 171, CZ - 1, tcx + 1, 176, CZ + 1, paintBrass, 'brass');
    g.box(tcx, 177, CZ, tcx, 183, CZ, paintBrassBright, 'brass');
    g.box(tcx - 3, 179, CZ, tcx + 3, 179, CZ, paintBrassBright, 'brass');
    g.box(tcx, 179, CZ - 3, tcx, 179, CZ + 3, paintBrassBright, 'brass');

    // Warm dormer windows on steep slate roof slopes
    for (const s of [-1, 1]) {
      const dz = CZ + s * 19;
      g.box(tcx - 4, 130, dz - s * 2, tcx + 4, 138, dz + s * 1, 0xd2cab8, 'ashlar');
      g.box(tcx - 2, 131, dz + s * 1, tcx + 2, 136, dz + s * 1, 0xf2b04c, 'emissive_rune');
      g.box(tcx, 131, dz + s * 1, tcx, 136, dz + s * 1, paintIron, 'iron');
      g.box(tcx - 5, 139, dz - s * 2, tcx + 5, 140, dz + s * 2, 0x4d8a7c, 'roof');
      g.box(tcx - 2, 141, dz - s * 2, tcx + 2, 142, dz + s * 2, 0x4d8a7c, 'roof');
    }

    // 6) Deep recessed lancet windows on all exposed tower walls
    for (const s of [-1, 1]) {
      const wz = CZ + s * HALF_D;
      carveLancetWindow('z', s, wz, tcx - 10, 56, 3, 18, true);
      carveLancetWindow('z', s, wz, tcx + 10, 56, 3, 18, !isLeft);
      carveLancetWindow('z', s, wz, tcx - 11, 88, 2, 16, false);
      carveLancetWindow('z', s, wz, tcx, 87, 3, 19, true);
      carveLancetWindow('z', s, wz, tcx + 11, 88, 2, 16, false);
      carveLancetWindow('z', s, wz, tcx - 13, 30, 2, 14, false);
      carveLancetWindow('z', s, wz, tcx + 13, 30, 2, 14, isLeft);
    }
    const outerX = tcx + outerSign * HALF_W;
    carveLancetWindow('x', outerSign, outerX, CZ - 10, 56, 3, 18, false);
    carveLancetWindow('x', outerSign, outerX, CZ + 10, 56, 3, 18, true);
    carveLancetWindow('x', outerSign, outerX, CZ, 87, 4, 20, true);
    carveLancetWindow('x', outerSign, outerX, CZ, 30, 3, 15, false);

    // 7) Grand fortified arched portals
    carveGroundPortal(tcx, 1);
    carveGroundPortal(tcx, -1);

    // 8) Subtle mossy ivy foliage clinging organically around battered plinth base
    for (let z = CZ - HALF_D - 10; z <= CZ + HALF_D + 10; z += 1) {
      for (let x = tcx - HALF_W - 10; x <= tcx + HALF_W + 10; x += 1) {
        const edge = Math.abs(x - tcx) >= HALF_W + 6 || Math.abs(z - CZ) >= HALF_D + 6;
        if (!edge || Math.abs(x - tcx) <= 10) continue;
        const h = hash3(x, 1, z);
        if (h > 0.74) {
          const topY = 2 + Math.floor((h - 0.74) * 30);
          for (let y = 0; y <= topY; y += 1) {
            if (!g.isSolid(x, y, z)) {
              g.set(x, y, z, y % 2 === 0 ? 0x3e6935 : 0x518245, 'foliage');
            }
          }
        }
      }
    }
  }

  buildBastionTower(TL_X, true);
  buildBastionTower(TR_X, false);

  // 9) TRUE VAULTED ARCHED & TRUSSED STONE-AND-IRON SKYBRIDGE (x = 78..170)
  const bridgeX0 = TL_X + HALF_W - 2;
  const bridgeX1 = TR_X - HALF_W + 2;
  const bridgeHalfSpan = (bridgeX1 - bridgeX0) * 0.5;
  const bridgeZ0 = CZ - 16;
  const bridgeZ1 = CZ + 16;
  const deckY = 85;
  const archSpringY = 48;
  const archCrownY = 78;

  // Massive carved stone corbel piers / flying buttress haunches anchoring arch into towers
  for (const [bx, dir] of [[TL_X + HALF_W, 1], [TR_X - HALF_W, -1]]) {
    for (let step = 0; step < 18; step += 1) {
      const x = bx + dir * step;
      const yBot = 30 + Math.round((step / 17) * 26);
      const yTop = Math.min(deckY, yBot + 24);
      g.box(x, yBot, bridgeZ0 - 2, x, yTop, bridgeZ1 + 2, paintBasaltAlt, 'ashlar');
    }
  }

  for (let x = bridgeX0; x <= bridgeX1; x += 1) {
    const u = (x - MID_X) / bridgeHalfSpan;
    const archY = Math.round(archCrownY - (archCrownY - archSpringY) * (u * u));
    const isKeystone = Math.abs(x - MID_X) <= 2;
    const isVoussoirAlt = (Math.floor(Math.abs(x - MID_X) / 3) & 1) === 0;
    const isStrut = (Math.abs(x - MID_X) % 10 === 0);

    for (let z = bridgeZ0; z <= bridgeZ1; z += 1) {
      const isOuterZ = (z <= bridgeZ0 + 3 || z >= bridgeZ1 - 3);
      const isRimZ = (z === bridgeZ0 || z === bridgeZ1);

      for (let y = archY; y <= archY + 5; y += 1) {
        const col = (isKeystone && isRimZ) ? 0xe3dbca
          : (isRimZ ? (isVoussoirAlt ? 0xd2cab9 : 0x4b5059) : 0xc5bbb0);
        g.set(x, y, z, col, 'ashlar');
      }
      if (isKeystone && isRimZ) {
        g.box(x, archY - 1, z + (z === bridgeZ0 ? -1 : 1), x, archY + 6, z + (z === bridgeZ0 ? -1 : 1), 0xe6dfd0, 'ashlar');
      }
      if (isOuterZ) {
        if (isStrut) {
          g.box(x, archY + 6, z, x, deckY - 1, z, paintIron, 'iron');
        }
        const midBrace = Math.round((archY + 6 + deckY) * 0.5);
        if (isRimZ && Math.abs(x - MID_X) > 6) {
          const diag = Math.abs((x - MID_X) % 10);
          const diagY = archY + 6 + Math.round((diag / 10) * Math.max(1, deckY - archY - 7));
          g.set(x, Math.min(deckY - 1, diagY), z, paintIron, 'iron');
          g.set(x, Math.min(deckY - 1, midBrace), z, 0x3b3f48, 'iron');
        }
      }
      g.box(x, deckY, z, x, deckY + 2, z, isRimZ ? paintTrim : paintLimeXZ, 'ashlar');
      if (isRimZ) {
        const dzOut = z === bridgeZ0 ? -1 : 1;
        g.box(x, deckY + 1, z + dzOut, x, deckY + 2, z + dzOut, 0xe2dac9, 'ashlar');
        g.box(x, deckY - 1, z + dzOut, x, deckY - 1, z + dzOut, paintIron, 'iron');
      }
    }
  }

  // 10) Covered Skybridge Gallery Arcade (y = 88..106) with 7 recessed arched windows per side
  const galZ0 = bridgeZ0 + 2;
  const galZ1 = bridgeZ1 - 2;
  const nGalBays = 7;
  const bayW = (bridgeX1 - bridgeX0) / nGalBays;

  for (let x = bridgeX0; x <= bridgeX1; x += 1) {
    const localBay = ((x - bridgeX0) % bayW) / bayW;
    const isPilaster = localBay < 0.16 || localBay > 0.84;
    const uArch = Math.abs(localBay - 0.5) / 0.34;
    const archH = uArch <= 1.0 ? Math.round(Math.sqrt(Math.max(0, 1 - uArch * uArch)) * 5) : 0;

    for (let z = galZ0; z <= galZ1; z += 1) {
      const isWall = (z <= galZ0 + 2 || z >= galZ1 - 2);
      const isOuter = (z === galZ0 || z === galZ1);
      if (!isWall) {
        g.set(x, 88, z, 0x735032, 'timber');
        g.box(x, 106, z, x, 108, z, paintLimeXZ, 'ashlar');
        continue;
      }

      for (let y = 88; y <= 108; y += 1) {
        if (y >= 106) {
          g.set(x, y, z, isOuter ? paintTrim : paintLimeXZ, 'ashlar');
          continue;
        }
        if (isPilaster || y <= 92) {
          g.set(x, y, z, isOuter && isPilaster ? paintTrim : 0xc6bdb0, 'ashlar');
          continue;
        }
        if (y <= 98 + archH) {
          if (isOuter) continue;
          const isMull = Math.abs(localBay - 0.5) < 0.05 || y === 97;
          if (isMull) {
            g.set(x, y, z, paintIron, 'iron');
          } else {
            const isLit = (Math.floor((x - bridgeX0) / bayW) % 2 === 1);
            g.set(x, y, z, isLit ? 0x5c4a30 : 0x2c3c46, 'glass');
            if (isLit && z === galZ0 + 2) g.set(x, y, z + 1, 0xf2b04c, 'emissive_rune');
            if (isLit && z === galZ1 - 2) g.set(x, y, z - 1, 0xf2b04c, 'emissive_rune');
          }
        } else {
          g.set(x, y, z, 0xc6bdb0, 'ashlar');
        }
      }
    }
  }

  // 11) Crenellated Upper Walkway Parapets + Brass Lantern Stanchions (y = 109..116)
  for (let x = bridgeX0; x <= bridgeX1; x += 1) {
    const isMerlon = (Math.floor((x - bridgeX0) / 4) % 2 === 0);
    for (const pz of [galZ0 - 1, galZ1 + 1]) {
      g.box(x, 108, pz, x, 111, pz, paintTrim, 'ashlar');
      if (isMerlon) {
        g.box(x, 112, pz, x, 115, pz, 0xcfc7b8, 'ashlar');
        g.set(x, 116, pz, 0x4c525c, 'ashlar');
      }
    }
    if ((x - bridgeX0) % 16 === 8) {
      for (const pz of [galZ0 - 1, galZ1 + 1]) {
        g.box(x, 116, pz, x, 120, pz, paintIron, 'iron');
        g.set(x, 121, pz, 0xf2b04c, 'emissive_rune');
        g.set(x, 122, pz, 0x3b3f48, 'iron');
      }
    }
  }

  // 12) Central Verdigris-Copper Watch Cupola & Bronze Spire
  const cupR = 7;
  for (let y = 109; y <= 118; y += 1) {
    for (let dz = -cupR; dz <= cupR; dz += 1) {
      for (let dx = -cupR; dx <= cupR; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > cupR + 0.3 || d < cupR - 1.5) continue;
        const isPost = (Math.abs(dx) >= 5 && Math.abs(dz) >= 5) || y <= 111 || y >= 117;
        g.set(MID_X + dx, y, CZ + dz, isPost ? paintTrim : 0xf2b04c, isPost ? 'ashlar' : 'emissive_rune');
      }
    }
  }
  for (let y = 119; y <= 132; y += 1) {
    const t = (y - 119) / 13;
    const rad = Math.max(0.8, 7.6 * (1 - t));
    for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        g.set(MID_X + dx, y, CZ + dz, 0x4d8a7c, 'roof');
      }
    }
  }
  g.box(MID_X, 133, CZ, MID_X, 140, CZ, paintBrass, 'brass');
  g.set(MID_X, 141, CZ, paintBrassBright, 'brass');

  return buildCraftAssetHandle(id, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

// Tight bounds matching actual rendered geometry extent at VS = 0.0625
export const bounds = Object.freeze({
  min: Object.freeze({ x: -6.9688, y: 0, z: -2.4688 }),
  max: Object.freeze({ x: 6.9688, y: 11.5, z: 2.4688 }),
});

export const entry = {
  id,
  entryId,
  name: 'Skybridge Bastion Pair',
  category,
  voxelSizeMeters: VS,
  bounds,
  plinth: Object.freeze({
    enabled: true,
    heightMeters: 1.5625,
    material: 'ashlar',
    shape: 'twin_battered_bastion',
  }),
  slopeBearing: Object.freeze({
    maxGrade: 0.12,
    foundationStyle: 'battered_basalt_plinth',
  }),
  fluidContainers: [],
  atomicSpec: Object.freeze({
    tier: 'megacity_epic_new',
    wave: 'w25d',
    section: 10,
    initialVolumeLiters: 0,
    initialMass: 0,
    dry: true,
  }),
  megacitySpec: Object.freeze({
    landmarkType: 'skybridge_bastion_pair',
    towers: 2,
    hasVaultedSkybridge: true,
    hasCornerTurrets: true,
    hasCoveredGallery: true,
    hasCrenellatedWalkway: true,
  }),
  buildVisual,
  build,
};

export const entries = [entry];
export default build;
