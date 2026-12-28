/**
 * @file src/content/packs/buildings_civic/regional_guild_and_enclaves/reg_enc_copperanvil_foundry_gate.js
 * Dwarven Copperanvil Foundry Gate (`copper_uplands` / `highland_windswept_larch`).
 *
 * Sculpted at VS = 0.0625m (16 voxels per meter, ~8.4m x 5.2m x 6.8m tall):
 * stepped battered granite piers, riveted bronze gear-medallions on front/rear facades,
 * recessed voussoir archway with half-raised wrought-iron portcullis ribs, side
 * blast-furnace chimney stack with warm ember-vent louvres and braced rain hood,
 * and central forged-anvil keystone crest.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_enc_copperanvil_foundry_gate';
export const VOXEL_SIZE_METERS = 0.0625;
export const BIOME_ID = 'highland_windswept_larch';
export const ATLAS_BELT_ID = 'copper_uplands';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'iron',
  'forged_metal',
  'brass',
  'timber',
  'tile',
  'soil',
  'foliage',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0) {
      const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
      g.set(px, py, pz, col, matKey);
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(px + dx, py + dy, pz + dz) : colorOrFn;
          g.set(px + dx, py + dy, pz + dz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  let safety = 512;
  while ((ix !== tx || iy !== ty || iz !== tz) && safety > 0) {
    safety -= 1;
    const dx = tx - ix;
    const dy = ty - iy;
    const dz = tz - iz;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const adz = Math.abs(dz);
    if (ady >= adx && ady >= adz) iy += Math.sign(dy);
    else if (adx >= adz) ix += Math.sign(dx);
    else iz += Math.sign(dz);
    stamp(ix, iy, iz);
  }
}

function drawGearMedallion(g, cx, cy, zWall, dirZ, radius, bronzeFn, ironFn, brassRivetHex) {
  const zBack = zWall + dirZ;
  const zRim = zWall + dirZ * 2;
  const zFace = zWall + dirZ * 3;
  const outerR = radius + 2.2;
  const ri = Math.ceil(outerR);

  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dx = -ri; dx <= ri; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > outerR) continue;
      const ang = Math.atan2(dy, dx);
      const toothPhase = ((ang / (Math.PI * 2)) * 12 + 12) % 1;
      const isTooth = toothPhase < 0.46;

      // Recessed dark iron backing plate flush against granite
      if (dist <= radius + 0.4) {
        g.set(cx + dx, cy + dy, zBack, ironFn(cx + dx, cy + dy, zBack), 'iron');
      }
      // Toothed bronze outer ring
      if (dist >= radius - 2.6 && (dist <= radius + 0.2 || (isTooth && dist <= outerR - 0.1))) {
        g.set(cx + dx, cy + dy, zBack, bronzeFn(cx + dx, cy + dy, zBack), 'brass');
        g.set(cx + dx, cy + dy, zRim, bronzeFn(cx + dx, cy + dy, zRim), 'brass');
        if (dist >= radius - 1.9 && dist <= radius - 0.2) {
          g.set(cx + dx, cy + dy, zFace, shadeColorHex(bronzeFn(cx + dx, cy + dy, zFace), 1.12), 'brass');
        }
      }
      // 6 radiating bronze spokes
      const spokeAng = ((ang / (Math.PI * 2)) * 6 + 6) % 1;
      if (dist <= radius - 1.8 && dist >= 2.8 && (spokeAng < 0.19 || spokeAng > 0.81)) {
        g.set(cx + dx, cy + dy, zRim, bronzeFn(cx + dx, cy + dy, zRim), 'brass');
        if (spokeAng < 0.11 || spokeAng > 0.89) {
          g.set(cx + dx, cy + dy, zFace, shadeColorHex(bronzeFn(cx + dx, cy + dy, zFace), 1.06), 'brass');
        }
      }
      // Central forged-iron hexagonal axle hub + raised brass cap
      if (dist <= 3.6) {
        g.set(cx + dx, cy + dy, zRim, ironFn(cx + dx, cy + dy, zRim), 'forged_metal');
        if (dist <= 2.3) {
          g.set(cx + dx, cy + dy, zFace, bronzeFn(cx + dx, cy + dy, zFace), 'brass');
        }
        if (dist <= 1.2) {
          g.set(cx + dx, cy + dy, zFace + dirZ, brassRivetHex, 'forged_metal');
        }
      }
    }
  }
  // 8 embossed perimeter rivets on the gear rim
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = Math.round(cx + Math.cos(a) * (radius - 1.1));
    const ry = Math.round(cy + Math.sin(a) * (radius - 1.1));
    g.set(rx, ry, zFace + dirZ, brassRivetHex, 'brass');
  }
}

function drawBrazierPillar(g, cx, cz, yBase, stoneFn, ironFn, brassFn, emberFn) {
  // Stepped square granite pedestal grounded at yBase
  g.box(cx - 4, yBase, cz - 4, cx + 4, yBase + 3, cz + 4, stoneFn, 'stone');
  g.box(cx - 3, yBase + 4, cz - 3, cx + 3, yBase + 15, cz + 3, stoneFn, 'ashlar');
  g.box(cx - 4, yBase + 14, cz - 4, cx + 4, yBase + 16, cz + 4, brassFn, 'brass');
  // Iron collar and bowl floor
  g.box(cx - 3, yBase + 17, cz - 3, cx + 3, yBase + 18, cz + 3, ironFn, 'iron');
  g.box(cx - 4, yBase + 19, cz - 4, cx + 4, yBase + 19, cz + 4, ironFn, 'forged_metal');
  // 4 iron cage corners + upper flared rim
  const rimY = yBase + 23;
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      drawLine6(g, cx + sx, yBase + 19, cz + sz, cx + sx, rimY, cz + sz, ironFn, 'iron', 0);
    }
  }
  for (let d = -4; d <= 4; d += 1) {
    g.set(cx + d, rimY, cz - 4, ironFn(cx + d, rimY, cz - 4), 'iron');
    g.set(cx + d, rimY, cz + 4, ironFn(cx + d, rimY, cz + 4), 'iron');
    g.set(cx - 4, rimY, cz + d, ironFn(cx - 4, rimY, cz + d), 'iron');
    g.set(cx + 4, rimY, cz + d, ironFn(cx + 4, rimY, cz + d), 'iron');
  }
  // Glowing ember mound seated directly on solid bowl floor (yBase + 20)
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = dy < 2 ? 2.8 : dy < 4 ? 2.0 : 1.0;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          g.set(cx + dx, yBase + 20 + dy, cz + dz, emberFn(cx + dx, yBase + 20 + dy, cz + dz, dy / 5), 'emissive_rune');
        }
      }
    }
  }
}

function buildGrid() {
  const dimX = 144;
  const dimY = 120;
  const dimZ = 96;
  const cx = 72;
  const cz = 48;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven Dwarven painters
  const graniteXY = paint('ashlar', 0x767470, { plane: 'xy', courseH: 5, blockW: 11, mortar: true, variance: 0.045 });
  const graniteZY = paint('ashlar', 0x6f6d69, { plane: 'zy', courseH: 5, blockW: 11, mortar: true, variance: 0.045 });
  const graniteXZ = paint('ashlar', 0x7a7771, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.045 });
  const basaltXY = paint('ashlar', 0x44454a, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.04 });
  const basaltZY = paint('ashlar', 0x404146, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.04 });
  const basaltXZ = paint('ashlar', 0x424348, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.04 });
  const darkSlateXZ = paint('tile', 0x363d44, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.04 });
  const bronzeFn = paint('metal', 0xb67a42, { variance: 0.05 });
  const copperVerdigris = (x, y, z) => {
    const wave = Math.sin(x * 0.14 + y * 0.1) + Math.cos(z * 0.16 - y * 0.12);
    return wave > 0.75 ? lerpColorHex(bronzeFn(x, y, z), 0x4d7d70, 0.55) : bronzeFn(x, y, z);
  };
  const ironFn = paint('metal', 0x3a3f47, { variance: 0.045 });
  const forgedSteelFn = paint('metal', 0x68707a, { variance: 0.04 });
  const larchTimber = paint('timber', 0x6a492d, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.045 });
  const larchXZ = paint('timber', 0x745032, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.045 });
  const copperSoil = paint('plaster', 0x6f4a32, { plane: 'xz', variance: 0.05 });
  const emberGlow = (x, y, z, t = 0.3) => {
    const flicker = (hash3(x, y, z, 77) * 0.35 + t * 0.45);
    return flicker > 0.48 ? 0xffdf7a : flicker > 0.22 ? 0xff9a2e : 0xe35618;
  };
  const mossTuft = (x, y, z) => (hash3(x, y, z, 91) > 0.5 ? 0x5c6e3b : 0x44562c);

  const stoneBase = (x, y, z, axis = 'xy') => {
    const b = axis === 'zy' ? graniteZY(x, y, z) : axis === 'xz' ? graniteXZ(x, y, z) : graniteXY(x, y, z);
    if (y < 14) return lerpColorHex(b, basaltXY(x, y, z), clamp((14 - y) / 14, 0, 1) * 0.58);
    if (y > 60 && y < 74) return shadeColorHex(b, 0.94);
    return b;
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Roadbed Apron & Copper-Upland Foundation (y = 0..2, 134 x 83 vox)
  // ---------------------------------------------------------------------------
  const apronX0 = 5;
  const apronX1 = 138; // 134 vox = 8.375m
  const apronZ0 = 7;
  const apronZ1 = 89;  // 83 vox = 5.1875m

  for (let z = apronZ0; z <= apronZ1; z += 1) {
    for (let x = apronX0; x <= apronX1; x += 1) {
      const edgeX = Math.min(x - apronX0, apronX1 - x);
      const edgeZ = Math.min(z - apronZ0, apronZ1 - z);
      const edge = Math.min(edgeX, edgeZ);
      // Chamfer outer corners for dwarven geometric apron
      if (edgeX + edgeZ < 9) continue;

      const inRoad = x >= 47 && x <= 97;
      const inOuterScree = edge < 4 && !inRoad;
      const topY = inOuterScree ? 0 : 1;

      for (let y = 0; y <= topY; y += 1) {
        if (inOuterScree) {
          g.set(x, y, z, copperSoil(x, y, z), 'soil');
        } else if (inRoad) {
          // Recessed wheel-rut tracks inside carriage gate
          const inRut = (Math.abs(x - 60) <= 2 || Math.abs(x - 84) <= 2);
          const col = inRut ? shadeColorHex(basaltXY(x, y, z), 0.92) : graniteXZ(x, y, z);
          g.set(x, y, z, col, inRut ? 'stone' : 'ashlar');
          // Flush brass inlay guide stripes bordering road
          if (y === 1 && (x === 48 || x === 96) && z % 6 < 4) {
            g.set(x, y, z, bronzeFn(x, y, z), 'brass');
          }
        } else {
          g.set(x, y, z, stoneBase(x, y, z, 'xz'), y === 0 ? 'stone' : 'ashlar');
        }
      }
      // Subtle highland scree stones & moss tufts along foundation edge
      if (inOuterScree && edge <= 2 && hash3(x >> 1, 0, z >> 1, 13) > 0.87) {
        g.set(x, 1, z, mossTuft(x, 1, z), 'foliage');
      }
    }
  }
  // Raised stepping curb lining the inner edges of the archway roadbed
  for (let z = 14; z <= 82; z += 1) {
    g.box(46, 1, z, 48, 2, z, basaltZY, 'stone');
    g.box(96, 1, z, 98, 2, z, basaltZY, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Stepped Battered Granite Gate Piers (Left x=18..48, Right x=96..126)
  // ---------------------------------------------------------------------------
  const pierDefs = [
    { x0: 18, x1: 48, side: -1 },
    { x0: 96, x1: 126, side: 1 },
  ];

  for (const p of pierDefs) {
    // Broad basalt sockle plinth (y = 0..15)
    for (let y = 0; y <= 15; y += 1) {
      const step = y < 6 ? 3 : y < 12 ? 2 : 1;
      const z0 = 24 - step;
      const z1 = 72 + step;
      const x0 = p.side < 0 ? p.x0 - step : p.x0;
      const x1 = p.side > 0 ? p.x1 + step : p.x1;
      const isBand = y === 12 || y === 15;
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dCorner = Math.min(x - x0, x1 - x) + Math.min(z - z0, z1 - z);
          if (dCorner < 3) continue;
          const isFace = z === z0 || z === z1;
          const col = isBand
            ? bronzeFn(x, y, z)
            : shadeColorHex(isFace ? basaltXY(x, y, z) : basaltZY(x, y, z), 0.92);
          g.set(x, y, z, col, isBand ? 'brass' : 'stone');
        }
      }
    }

    // Main pier shaft (y = 16..62) with chamfered corners and horizontal stone courses
    for (let y = 16; y <= 62; y += 1) {
      const isBelt = y === 24 || y === 51 || y === 58 || y === 62;
      const flare = y === 62 ? 1 : 0;
      const z0 = 25 - flare;
      const z1 = 71 + flare;
      const x0 = p.x0 - (p.side < 0 ? flare : 0);
      const x1 = p.x1 + (p.side > 0 ? flare : 0);
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dxE = Math.min(x - x0, x1 - x);
          const dzE = Math.min(z - z0, z1 - z);
          if (dxE + dzE < 3) continue; // chamfered corners
          // Hollow interior core slightly to stay crisp & lean
          const isShell = dxE <= 3 || dzE <= 3 || y >= 58;
          if (!isShell) continue;
          const axis = dzE <= dxE ? 'xy' : 'zy';
          if (isBelt && (dxE === 0 || dzE === 0)) {
            g.set(x, y, z, y === 58 ? bronzeFn(x, y, z) : basaltXY(x, y, z), y === 58 ? 'brass' : 'stone');
          } else {
            // Alternating quoin highlight on chamfered corner blocks
            const isQuoin = dxE + dzE <= 6 && (Math.floor(y / 5) & 1) === 0;
            const col = isQuoin
              ? shadeColorHex(stoneBase(x, y, z, axis), 1.09)
              : stoneBase(x, y, z, axis);
            g.set(x, y, z, col, 'ashlar');
          }
        }
      }
    }

    // Recessed ember wall-sconces flanking the archway inside face (front & rear)
    const sconceX = p.side < 0 ? p.x1 - 4 : p.x0 + 4;
    for (const dirZ of [1, -1]) {
      const zFace = dirZ > 0 ? 71 : 25;
      // Carve deep stone alcove
      g.clearBox(sconceX - 2, 22, zFace - dirZ * 3, sconceX + 2, 33, zFace + dirZ);
      // Stone backing & sill seated solidly underneath
      g.box(sconceX - 3, 21, zFace - dirZ * 4, sconceX + 3, 22, zFace + dirZ, basaltXY, 'stone');
      g.box(sconceX - 3, 34, zFace - dirZ * 3, sconceX + 3, 35, zFace + dirZ, bronzeFn, 'brass');
      g.box(sconceX - 2, 23, zFace - dirZ * 3, sconceX + 2, 33, zFace - dirZ * 3, basaltXY, 'stone');
      // Brass side frames + iron vertical cage bar
      g.box(sconceX - 3, 22, zFace - dirZ, sconceX - 3, 34, zFace, bronzeFn, 'brass');
      g.box(sconceX + 3, 22, zFace - dirZ, sconceX + 3, 34, zFace, bronzeFn, 'brass');
      g.box(sconceX, 23, zFace, sconceX, 33, zFace, ironFn, 'iron');
      // Grounded ember lantern core resting directly on sill y = 22
      for (let y = 23; y <= 31; y += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          g.set(sconceX + ox, y, zFace - dirZ * 2, emberGlow(sconceX + ox, y, zFace, (y - 23) / 8), 'emissive_rune');
        }
      }
    }

    // Hero embossed riveted bronze gear-medallions on both front (+Z) and rear (-Z) pier faces
    const gearX = Math.round((p.x0 + p.x1) * 0.5) + p.side * -1;
    drawGearMedallion(g, gearX, 40, 71, 1, 9, copperVerdigris, ironFn, 0xd8a85c);
    drawGearMedallion(g, gearX, 40, 25, -1, 9, copperVerdigris, ironFn, 0xd8a85c);

    // Corner vertical iron reinforcement straps riveted up the piers
    for (const zStrap of [29, 67]) {
      const sx = p.side < 0 ? p.x0 + 1 : p.x1 - 1;
      for (let y = 16; y <= 57; y += 1) {
        g.set(sx, y, zStrap, ironFn(sx, y, zStrap), 'iron');
        if (y % 6 === 0) g.set(sx + p.side, y, zStrap, bronzeFn(sx + p.side, y, zStrap), 'brass');
      }
    }
  }

  // Rear heavy iron-banded service door tucked inside right pier flank (Back 3/4 storytelling)
  g.clearBox(105, 2, 23, 117, 21, 29);
  g.box(105, 2, 27, 117, 21, 28, larchTimber, 'timber');
  for (let y = 6; y <= 18; y += 6) {
    g.box(105, y, 26, 117, y + 1, 26, ironFn, 'iron');
  }
  g.box(104, 2, 24, 104, 22, 28, basaltZY, 'stone');
  g.box(118, 2, 24, 118, 22, 28, basaltZY, 'stone');
  g.box(104, 22, 24, 118, 24, 28, basaltXY, 'stone');
  g.box(115, 11, 25, 115, 13, 25, bronzeFn, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Vaulted Segmental Archway & Voussoir Rings (x=49..95, y=40..63)
  // ---------------------------------------------------------------------------
  const archHalfW = 24;
  const springY = 40;
  const archRx = 24;
  const archRy = 22;

  for (let z = 25; z <= 71; z += 1) {
    const isOuterFace = z <= 27 || z >= 69;
    for (let x = cx - archHalfW - 4; x <= cx + archHalfW + 4; x += 1) {
      const dx = (x - cx) / archRx;
      for (let y = springY; y <= 67; y += 1) {
        const dy = (y - springY) / archRy;
        const r = Math.hypot(dx, dy);
        // Solid masonry spandrel fill above arch curve
        if (r >= 0.96 && y <= 66) {
          const isVoussoir = r < 1.24;
          const ang = Math.atan2(dy, dx);
          const blockIdx = Math.floor((ang / Math.PI) * 15);
          if (isOuterFace && isVoussoir) {
            const alt = (blockIdx & 1) === 0;
            g.set(
              x,
              y,
              z,
              alt ? shadeColorHex(stoneBase(x, y, z, 'xy'), 1.07) : basaltXY(x, y, z),
              alt ? 'ashlar' : 'stone'
            );
            // Riveted bronze inner molding ring
            if (r < 1.05 && (z === 25 || z === 71)) {
              g.set(x, y, z + (z === 71 ? 1 : -1), bronzeFn(x, y, z), 'brass');
            }
          } else {
            g.set(x, y, z, stoneBase(x, y, z, 'xy'), 'ashlar');
          }
        }
      }
    }
  }
  // Projecting stone arch voussoir crowns & proud keystones on front and rear
  for (const dirZ of [1, -1]) {
    const zF = dirZ > 0 ? 72 : 24;
    for (let a = 0; a <= 18; a += 1) {
      const ang = (a / 18) * Math.PI;
      const vx = Math.round(cx + Math.cos(ang) * (archRx + 2.5));
      const vy = Math.round(springY + Math.sin(ang) * (archRy + 2.5));
      if (a % 2 === 0) {
        g.box(vx - 1, vy - 1, zF, vx + 1, vy + 1, zF + dirZ, bronzeFn, 'brass');
      } else {
        g.box(vx - 1, vy - 1, zF, vx + 1, vy + 1, zF, basaltXY, 'stone');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Half-Raised Wrought-Iron Portcullis (z = 47..49, clear below y = 35!)
  // ---------------------------------------------------------------------------
  const portBottomY = 36;
  const portTopY = 64;
  // Vertical heavy wrought-iron bars welded solidly up into stone vault ceiling
  for (let x = cx - 22; x <= cx + 22; x += 6) {
    g.box(x, portBottomY, 47, x + 1, portTopY, 49, ironFn, 'forged_metal');
    // Tapered spear tooth hanging below each bar (6-connected!)
    g.box(x, portBottomY - 2, 48, x + 1, portBottomY - 1, 48, forgedSteelFn, 'forged_metal');
    g.set(x, portBottomY - 3, 48, forgedSteelFn(x, portBottomY - 3, 48), 'forged_metal');
  }
  // Horizontal iron lattice crossbars & brass intersection rivets
  for (const hy of [39, 46, 53]) {
    g.box(cx - 24, hy, 47, cx + 24, hy + 1, 49, ironFn, 'iron');
    for (let x = cx - 22; x <= cx + 22; x += 6) {
      g.set(x, hy, 50, bronzeFn(x, hy, 50), 'brass');
      g.set(x, hy, 46, bronzeFn(x, hy, 46), 'brass');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Upper Gatehouse Gallery, Machicolations & Notched Crenelations (y=63..84)
  // ---------------------------------------------------------------------------
  // Stepped corbels carrying cantilevered parapet gallery on front & rear
  for (let x = 20; x <= 124; x += 8) {
    for (const dirZ of [1, -1]) {
      const zWall = dirZ > 0 ? 71 : 25;
      g.box(x - 1, 59, zWall, x + 1, 61, zWall + dirZ * 1, basaltXY, 'stone');
      g.box(x - 1, 61, zWall, x + 1, 63, zWall + dirZ * 2, basaltXY, 'stone');
      g.box(x - 1, 63, zWall, x + 1, 65, zWall + dirZ * 3, basaltXY, 'stone');
    }
  }
  // Gallery floor & walls spanning full gate width (x=18..126, z=22..74)
  g.box(17, 64, 22, 127, 66, 74, basaltXZ, 'stone');
  g.box(18, 66, 22, 126, 77, 74, (x, y, z) => stoneBase(x, y, z, 'xy'), 'ashlar');
  // Hollow walkway interior inside gallery
  g.clearBox(24, 67, 27, 120, 77, 69);
  // Roof deck inside parapet capped in dark slate tile
  g.box(19, 76, 23, 125, 77, 73, darkSlateXZ, 'tile');
  // Brass drip-stringcourse wrapping the gallery perimeter
  g.box(17, 66, 21, 127, 67, 22, bronzeFn, 'brass');
  g.box(17, 66, 74, 127, 67, 75, bronzeFn, 'brass');
  g.box(17, 66, 22, 18, 67, 74, bronzeFn, 'brass');
  g.box(126, 66, 22, 127, 67, 74, bronzeFn, 'brass');

  // Gallery glowing arrow-slit windows (front & rear bays flanking central crest)
  const slitXs = [28, 38, 106, 116];
  for (const sx of slitXs) {
    for (const dirZ of [1, -1]) {
      const zFace = dirZ > 0 ? 74 : 22;
      g.clearBox(sx - 1, 69, zFace - dirZ * 4, sx + 1, 74, zFace + dirZ);
      g.box(sx - 2, 68, zFace - dirZ * 4, sx + 2, 69, zFace, basaltXY, 'stone');
      g.box(sx - 2, 75, zFace - dirZ * 3, sx + 2, 75, zFace, bronzeFn, 'brass');
      // Grounded warm furnace-watch light seated on sill y=69
      g.box(sx - 1, 70, zFace - dirZ * 3, sx + 1, 74, zFace - dirZ * 3, (x, y, z) => emberGlow(x, y, z, 0.4), 'emissive_rune');
      // Iron central bar
      g.box(sx, 70, zFace, sx, 74, zFace, ironFn, 'iron');
    }
  }

  // Dwarven notched stepped merlons around the top parapet (y=78..85)
  const stampMerlon = (x0, x1, z0, z1) => {
    g.box(x0, 78, z0, x1, 82, z1, (x, y, z) => stoneBase(x, y, z, 'xy'), 'ashlar');
    // Stepped notched cap in dark slate + brass tip trim
    const mx = Math.round((x0 + x1) * 0.5);
    const mz = Math.round((z0 + z1) * 0.5);
    if (x1 - x0 >= z1 - z0) {
      g.box(x0 + 1, 83, z0, x1 - 1, 84, z1, darkSlateXZ, 'tile');
      g.box(mx - 2, 85, z0, mx + 2, 85, z1, bronzeFn, 'brass');
    } else {
      g.box(x0, 83, z0 + 1, x1, 84, z1 - 1, darkSlateXZ, 'tile');
      g.box(x0, 85, mz - 2, x1, 85, mz + 2, bronzeFn, 'brass');
    }
  };
  for (let x = 18; x <= 118; x += 13) {
    // Skip central crest slot on front face
    if (x < 56 || x > 82) {
      stampMerlon(x, Math.min(126, x + 8), 72, 74);
    }
    stampMerlon(x, Math.min(126, x + 8), 22, 24);
  }
  for (let z = 25; z <= 64; z += 13) {
    stampMerlon(18, 20, z, Math.min(72, z + 8));
    stampMerlon(124, 126, z, Math.min(72, z + 8));
  }

  // ---------------------------------------------------------------------------
  // 6. Central Forged-Anvil Keystone Crest (Front z=73..81 + Rear echo z=19..23)
  // ---------------------------------------------------------------------------
  // Stepped octagonal bronze-and-iron crest shield rising above the arch
  for (let y = 63; y <= 88; y += 1) {
    const t = (y - 63) / 25;
    const hw = Math.round(t < 0.25 ? 10 + t * 24 : t < 0.72 ? 16 : 16 - (t - 0.72) * 34);
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      const isBorder = Math.abs(x - cx) >= hw - 2 || y <= 65 || y >= 86;
      g.set(x, y, 74, basaltXY(x, y, 74), 'stone');
      g.set(x, y, 75, isBorder ? copperVerdigris(x, y, 75) : basaltXY(x, y, 75), isBorder ? 'brass' : 'stone');
      if (isBorder) {
        g.set(x, y, 76, bronzeFn(x, y, 76), 'brass');
      }
      // Subtle rear shield echo for back 3/4 symmetry
      if (y >= 67 && y <= 84 && Math.abs(x - cx) <= Math.max(4, hw - 3)) {
        g.set(x, y, 21, isBorder ? bronzeFn(x, y, 21) : basaltXY(x, y, 21), isBorder ? 'brass' : 'stone');
      }
    }
  }
  // Glowing ember rune notches flanking the anvil shield
  for (const sx of [-11, 11]) {
    g.box(cx + sx, 72, 75, cx + sx, 79, 75, (x, y, z) => emberGlow(x, y, z, 0.55), 'emissive_rune');
  }
  // Proud sculpted Dwarven Forged-Anvil protruding from shield (z = 75..81)
  // Brass backing archplate so bright steel anvil reads unmistakably from afar
  g.box(cx - 10, 71, 75, cx + 10, 82, 75, copperVerdigris, 'brass');
  g.box(cx - 9, 72, 76, cx + 9, 81, 76, basaltXY, 'stone');
  // Wide base foot seated on riveted brass bracket
  g.box(cx - 8, 68, 75, cx + 8, 70, 80, copperVerdigris, 'brass');
  g.box(cx - 7, 71, 76, cx + 7, 73, 80, forgedSteelFn, 'forged_metal');
  // Narrow forged waist
  g.box(cx - 4, 74, 76, cx + 4, 76, 80, ironFn, 'forged_metal');
  // Broad flat anvil face + overhanging heel (-X)
  g.box(cx - 10, 77, 76, cx + 7, 80, 81, forgedSteelFn, 'forged_metal');
  // Bright burnished top striking surface
  g.box(cx - 9, 80, 76, cx + 6, 80, 81, 0xb8c2ce, 'forged_metal');
  // Tapered smithing horn pointing +X (6-connected!)
  g.box(cx + 8, 77, 77, cx + 10, 79, 80, forgedSteelFn, 'forged_metal');
  g.box(cx + 11, 78, 77, cx + 12, 79, 80, 0x9ca6b2, 'forged_metal');
  g.set(cx + 13, 79, 78, 0xb8c2ce, 'forged_metal');
  g.set(cx + 13, 79, 79, 0xb8c2ce, 'forged_metal');
  // Rear small forged anvil relief
  g.box(cx - 5, 72, 20, cx + 5, 74, 20, forgedSteelFn, 'forged_metal');
  g.box(cx - 3, 75, 20, cx + 3, 76, 20, ironFn, 'forged_metal');
  g.box(cx - 7, 77, 19, cx + 6, 78, 20, forgedSteelFn, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 7. Side Blast-Furnace Chimney Stack (Left wing x=7..25, z=36..58, y=0..108)
  // ---------------------------------------------------------------------------
  const fx = 16;
  const fz = 48;
  // Heavy stone hearth furnace base (y=0..44) welded straight into left pier
  g.box(7, 0, 36, 26, 16, 60, basaltXY, 'stone');
  g.box(8, 17, 37, 25, 44, 59, (x, y, z) => stoneBase(x, y, z, 'zy'), 'ashlar');
  // Brass cornice band around hearth crown
  g.box(7, 43, 36, 26, 45, 60, copperVerdigris, 'brass');
  // Arched blast-furnace stoke mouth on front (+Z) & outer side (-X) with warm ember grate
  g.clearBox(12, 4, 54, 20, 14, 61);
  g.box(12, 3, 53, 20, 4, 60, ironFn, 'iron');
  g.box(12, 5, 54, 20, 13, 54, (x, y, z) => emberGlow(x, y, z, (y - 5) / 8), 'emissive_rune');
  for (let gx = 13; gx <= 19; gx += 2) {
    g.box(gx, 5, 59, gx, 14, 59, ironFn, 'iron');
  }
  g.box(11, 14, 58, 21, 16, 60, ironFn, 'forged_metal');

  // Side furnace ember vent slit facing -X
  g.clearBox(6, 20, 44, 11, 31, 52);
  g.box(7, 19, 44, 11, 20, 52, ironFn, 'iron');
  g.box(10, 21, 45, 10, 30, 51, (x, y, z) => emberGlow(x, y, z, 0.5), 'emissive_rune');
  for (let gz = 45; gz <= 51; gz += 2) {
    g.box(8, 21, gz, 8, 30, gz, ironFn, 'iron');
  }

  // Tapered octagonal stone-and-iron chimney stack (y=45..95)
  for (let y = 45; y <= 95; y += 1) {
    const t = (y - 45) / 50;
    const rad = 9.0 - t * 2.2;
    const ir = Math.ceil(rad);
    const isBand = y === 55 || y === 68 || y === 81 || y === 92;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octDist > rad) continue;
        // Hollow top throat slightly
        if (y >= 88 && octDist < rad - 2.2) continue;
        const col = isBand
          ? copperVerdigris(fx + dx, y, fz + dz)
          : (y > 75 && hash3(fx + dx, y, fz + dz, 41) > 0.72)
            ? shadeColorHex(basaltXY(fx + dx, y, fz + dz), 0.72)
            : basaltXY(fx + dx, y, fz + dz);
        g.set(fx + dx, y, fz + dz, col, isBand ? 'brass' : 'stone');
      }
    }
  }
  // Vertical exterior copper blast-air flue pipe bolted cleanly to stone stack
  for (let y = 18; y <= 76; y += 1) {
    g.box(9, y, 36, 11, y, 38, copperVerdigris, 'brass');
    if (y % 12 === 0) {
      g.box(9, y, 38, 12, y + 1, 41, ironFn, 'iron');
    }
  }

  // Open ember-vent chimney crown (y=93..108, total height 109 vox = 6.8125m!)
  // Solid basalt hearth floor sealing stack bore at y=87..88 so ember core is 100% grounded!
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      if (Math.hypot(dx, dz) <= 5.6) {
        g.set(fx + dx, 87, fz + dz, basaltXY(fx + dx, 87, fz + dz), 'stone');
        g.set(fx + dx, 88, fz + dz, basaltXY(fx + dx, 88, fz + dz), 'stone');
      }
    }
  }
  // Glowing internal throat core seated directly on solid floor y=88!
  for (let y = 89; y <= 98; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= 3.9 - (y - 89) * 0.14) {
          g.set(fx + dx, y, fz + dz, emberGlow(fx + dx, y, fz + dz, (y - 89) / 9), 'emissive_rune');
        }
      }
    }
  }
  // 4 thick 6-connected iron corner struts supporting the rain-hood cap above the glow
  for (const sx of [-5, 5]) {
    for (const sz of [-5, 5]) {
      drawLine6(g, fx + sx, 92, fz + sz, fx + sx, 103, fz + sz, ironFn, 'forged_metal', 1);
    }
  }
  // Iron ember louvre slats framing the glowing crown
  for (const ly of [96, 99]) {
    g.box(fx - 6, ly, fz - 6, fx + 6, ly, fz - 5, ironFn, 'iron');
    g.box(fx - 6, ly, fz + 5, fx + 6, ly, fz + 6, ironFn, 'iron');
    g.box(fx - 6, ly, fz - 6, fx - 5, ly, fz + 6, ironFn, 'iron');
    g.box(fx + 5, ly, fz - 6, fx + 6, ly, fz + 6, ironFn, 'iron');
  }
  // Stepped domed copper-and-iron rain hood cap (y=103..108)
  for (let y = 103; y <= 108; y += 1) {
    const r = 8.4 - (y - 103) * 1.4;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct <= r) {
          g.set(fx + dx, y, fz + dz, y === 108 ? bronzeFn(fx + dx, y, fz + dz) : y % 2 === 0 ? copperVerdigris(fx + dx, y, fz + dz) : ironFn(fx + dx, y, fz + dz), y === 108 || y % 2 === 0 ? 'brass' : 'iron');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Right-Side Ore Hopper, Timber Ingot Pallet & Twin Flanking Braziers
  // ---------------------------------------------------------------------------
  // Copper-clad ore chute bolted onto right pier flank (x=125..135)
  g.box(126, 2, 42, 134, 14, 54, basaltXY, 'stone');
  g.box(127, 15, 43, 135, 29, 53, copperVerdigris, 'brass');
  g.box(126, 28, 42, 136, 30, 54, ironFn, 'iron');
  g.clearBox(129, 25, 44, 134, 30, 52);
  g.box(129, 24, 44, 134, 25, 52, copperSoil, 'soil');
  // Small glowing molten slag seam peek on the ore chute base
  g.box(134, 9, 46, 134, 12, 50, (x, y, z) => emberGlow(x, y, z, 0.3), 'emissive_rune');
  g.box(135, 9, 45, 135, 13, 45, ironFn, 'iron');
  g.box(135, 9, 51, 135, 13, 51, ironFn, 'iron');

  // Timber pallet & stacked bronze/iron ingots on front-right apron
  g.box(106, 2, 76, 122, 3, 84, larchXZ, 'timber');
  g.box(108, 4, 78, 113, 6, 81, bronzeFn, 'brass');
  g.box(115, 4, 78, 120, 6, 81, forgedSteelFn, 'forged_metal');
  g.box(110, 7, 79, 117, 9, 81, bronzeFn, 'brass');

  // Twin flanking foundry entrance braziers seated on granite apron
  drawBrazierPillar(g, 41, 80, 2, basaltXY, ironFn, bronzeFn, emberGlow);
  drawBrazierPillar(g, 103, 80, 2, basaltXY, ironFn, bronzeFn, emberGlow);

  // Side (+X) industrial bronze vent louvre & iron-strapped blind arch on upper right pier
  g.box(126, 36, 41, 127, 50, 55, ironFn, 'iron');
  g.box(127, 37, 42, 127, 49, 54, bronzeFn, 'brass');
  for (let vy = 39; vy <= 47; vy += 3) {
    g.box(128, vy, 43, 128, vy, 53, ironFn, 'iron');
  }
  // Top-down slate deck storytelling: timber/iron access hatch, brass vent grille & coil rack
  g.box(34, 78, 42, 46, 79, 54, ironFn, 'iron');
  g.box(36, 78, 44, 44, 79, 52, larchXZ, 'timber');
  g.box(40, 80, 47, 41, 80, 49, bronzeFn, 'brass');
  g.box(92, 78, 40, 108, 79, 56, basaltXZ, 'stone');
  for (let gx = 94; gx <= 106; gx += 3) {
    g.box(gx, 79, 42, gx + 1, 80, 54, ironFn, 'forged_metal');
  }
  g.box(95, 78, 43, 105, 78, 53, (x, y, z) => emberGlow(x, y, z, 0.25), 'emissive_rune');
  g.box(64, 78, 36, 80, 78, 60, graniteXZ, 'ashlar');
  g.box(68, 79, 44, 76, 79, 52, bronzeFn, 'brass');

  // Subtle side iron chains connecting pier bollards to furnace/hopper
  drawLine6(g, 22, 24, 61, 17, 15, 60, ironFn, 'iron', 0);

  // Prune any orphan voxels (ground policy enforces 100% 6-connected grounding!)
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '铜砧矮人铸造门阙',
  nameEn: 'Copperanvil Foundry Gate',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
