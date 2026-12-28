/**
 * @file src/content/packs/subterranean/subterranean_crossings_and_chasm/sub_cinder_basalt_slag_causeway.js
 * Volcanic Cinder Basalt Slag Causeway (`cinder_charred_thicket` / `copper_uplands`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~8.60m x 3.40m x 3.40m tall):
 * - Heavy charred hexagonal columnar-basalt abutments with cinder talus footings and bolted
 *   forged-iron buttress gussets
 * - Muscular low segmental arch underside braced by riveted diagonal steel ribs and brass bolts
 * - Sintered slag deck featuring recessed glowing ember-vent floor grates (`emissive_rune`,
 *   ZERO fluid materials baked!) visible between heavy dark iron crossbar gratings
 * - Forged-iron riveted crenellated side parapets with vertical I-beam stanchions, brass rivet
 *   rows, and glowing narrow louver vent slits
 * - Four monumental corner skull-caged coal braziers sculpted with outward-facing pale-ash
 *   skull masks, curved iron cage bars, blazing ember-coal mounds, and horned spark hoods
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'sub_cinder_basalt_slag_causeway';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 601) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.1) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

/**
 * Low muscular segmental volcanic arch soffit spanning dx in [-54, +54].
 */
function archSoffitY(dx) {
  const s = clamp(Math.abs(dx) / 54, 0, 1);
  return Math.round(6 + (1 - s * s) * 14); // soffit y=20 at crown (1.0m clear beneath)
}

/**
 * Stamp a stylized forged-iron/ash skull relief facing outward along dirZ (+1/-1).
 */
function drawSkullMaskZ(g, sx, syMid, szFace, dirZ, skullAshFn, ironFn, emberFn) {
  // 5-wide by 6-tall skull cranium & jaw mask protruding 1 vox
  const mask = [
    '.###.',
    '#####',
    '#E#E#',
    '#####',
    '.#.#.',
    '.###.',
  ];
  for (let r = 0; r < mask.length; r += 1) {
    const row = mask[r];
    const wy = syMid + (2 - r);
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      const wx = sx + (c - 2);
      if (ch === '#') {
        g.set(wx, wy, szFace, skullAshFn(wx, wy, szFace), 'ashlar');
      } else if (ch === 'E') {
        g.set(wx, wy, szFace, emberFn(wx, wy, szFace, 0.9), 'emissive_rune');
        g.set(wx, wy, szFace - dirZ, emberFn(wx, wy, szFace - dirZ, 1.0), 'emissive_rune');
      } else if (r === 4 && (c === 2)) {
        g.set(wx, wy, szFace, ironFn(wx, wy, szFace), 'iron');
      }
    }
  }
}

/**
 * Monumental forged-iron skull-caged coal brazier standing atop corner causeway bastions.
 */
function drawSkullCagedBrazier(g, bx, bz, yBase, dirZ, ironFn, forgedFn, brassFn, skullAshFn, emberFn, micaGlassFn, maxY) {
  // Heavy riveted square iron bastion plinth rising from parapet deck
  g.box(bx - 5, yBase, bz - 5, bx + 5, yBase + 4, bz + 5, forgedFn, 'forged_metal');
  g.box(bx - 4, yBase + 5, bz - 4, bx + 4, yBase + 15, bz + 4, ironFn, 'iron');
  // Brass stiffening collars & corner rivet studs
  g.box(bx - 5, yBase + 10, bz - 5, bx + 5, yBase + 11, bz + 5, brassFn, 'brass');
  for (const [rx, rz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    g.set(bx + rx, yBase + 3, bz + rz, 0xd8a852, 'brass');
    g.set(bx + rx, yBase + 13, bz + rz, 0xd8a852, 'brass');
  }

  // Sculpted pale-ash skull mask facing outward (+Z or -Z) on the bastion collar!
  const maskZ = bz + dirZ * 5;
  drawSkullMaskZ(g, bx, yBase + 10, maskZ, dirZ, skullAshFn, ironFn, emberFn);

  // Flared iron brazier cradle bowl (y = yBase+18 .. yBase+23)
  const bowlY = yBase + 18;
  g.box(bx - 4, yBase + 15, bz - 4, bx + 4, bowlY - 1, bz + 4, ironFn, 'iron');
  g.box(bx - 5, bowlY, bz - 5, bx + 5, bowlY + 2, bz + 5, forgedFn, 'forged_metal');
  g.box(bx - 6, bowlY + 3, bz - 6, bx + 6, bowlY + 4, bz + 6, ironFn, 'iron');
  g.box(bx - 6, bowlY + 2, bz - 6, bx + 6, bowlY + 2, bz + 6, brassFn, 'brass');

  // Outward-facing mini skull bosses mounted around upper brazier bowl edges
  for (const [ox, oz] of [[0, dirZ * 6], [0, -dirZ * 6]]) {
    g.box(bx - 1, bowlY + 3, bz + oz, bx + 1, bowlY + 5, bz + oz, skullAshFn, 'ashlar');
    g.set(bx - 1, bowlY + 4, bz + oz, 0xffaa33, 'emissive_rune');
    g.set(bx + 1, bowlY + 4, bz + oz, 0xffaa33, 'emissive_rune');
  }

  // Blazing glowing coal bed mound strictly inside `emissive_rune` (zero fluid materials!)
  const coalMidY = bowlY + 8;
  g.ellipsoid(bx, coalMidY, bz, 3.8, 5.2, 3.8, (x, y, z) => {
    const hT = clamp((y - (bowlY + 3)) / 10, 0, 1);
    return emberFn(x, y, z, hT);
  }, 'emissive_rune');
  // Smoked mica heat-shield corner facets tucked behind outer cage ribs
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    g.box(bx + ox, bowlY + 5, bz + oz, bx + ox, bowlY + 11, bz + oz, micaGlassFn, 'glass');
  }

  // Curved vertical forged-iron cage ribs arching up continuously over the coal mound to hoodY
  const hoodY = maxY - 4; // 63 -> collar 63..64, brass ring 65, horned cap 66..67 (exact 3.40m!)
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5], [-5, 0], [5, 0], [0, -5], [0, 5]]) {
    drawLine6(g, bx + ox, bowlY + 4, bz + oz, bx + ox * 0.72, hoodY, bz + oz * 0.72, ironFn, 'iron', 0.7);
  }
  // Continuous upper crown collar ring, brass flange & horned iron spark-hood hitting exact maxY = 67 (3.40m!)
  g.box(bx - 4, hoodY, bz - 4, bx + 4, hoodY + 1, bz + 4, forgedFn, 'forged_metal');
  g.box(bx - 3, hoodY + 2, bz - 3, bx + 3, hoodY + 2, bz + 3, brassFn, 'brass');
  g.box(bx - 2, hoodY + 3, bz - 2, bx + 2, maxY, bz + 2, ironFn, 'iron');
  // Four forged-iron corner horns framing brazier spark-hood
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    g.box(bx + ox, hoodY + 1, bz + oz, bx + ox, hoodY + 2, bz + oz, forgedFn, 'forged_metal');
    g.set(bx + ox, hoodY + 3, bz + oz, 0xcf9b49, 'brass');
  }
}

function buildGrid() {
  const dimX = 180;
  const dimY = 76;
  const dimZ = 76;
  const cx = 90;
  const cz = 38;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4 .. 175] (172 vox = 8.60m), y: [0 .. 67] (68 vox = 3.40m), z: [4 .. 71] (68 vox = 3.40m)
  const X_MIN = cx - 86;
  const X_MAX = cx + 85;
  const Z_MIN = cz - 34;
  const Z_MAX = cz + 33;
  const Y_MAX = 67;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Heavy volcanic charred-basalt, sintered slag, riveted forged iron & glowing ember palette
  const basaltHexXY = paint('ashlar', 0x2b272a, { plane: 'xy', courseH: 6, blockW: 8, mortar: true, variance: 0.10 });
  const basaltHexZY = paint('ashlar', 0x242124, { plane: 'zy', courseH: 6, blockW: 8, mortar: true, variance: 0.10 });
  const dressedBasaltXZ = paint('ashlar', 0x3b3538, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.09 });
  const sinteredSlagTile = paint('tile', 0x453533, { plane: 'xz', tileW: 6, tileH: 6, variance: 0.11 });
  const skullBoneAsh = paint('ashlar', 0xbab0a2, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 });
  const forgedSteel = paint('metal', 0x34383d, { variance: 0.08 });
  const darkIron = paint('metal', 0x202328, { variance: 0.07 });
  const burnishedBronze = paint('metal', 0xc28a3d, { variance: 0.08 });
  const volcanicAshSoil = paint('plaster', 0x2a2322, { plane: 'xz', variance: 0.10 });
  const micaGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xcc6b2e : 0x87341a;
  const emberGlow = (x, y, z, heat = 0.5) => {
    const flicker = Math.sin(x * 0.45 + y * 0.55 + z * 0.4) * 0.5 + 0.5;
    const h = clamp(heat * 0.72 + flicker * 0.35, 0, 1);
    if (h > 0.78) return 0xffe484;
    if (h > 0.48) return 0xff8a24;
    if (h > 0.22) return 0xd44418;
    return 0x7a2214;
  };

  // ---------------------------------------------------------------------------
  // 1. Charred Columnar-Basalt Abutments & Sloped Causeway Ramps (exact 8.60m x 3.40m)
  // ---------------------------------------------------------------------------
  const DECK_Y = 26; // 1.30m heavy causeway deck
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 54 : cx + 54;
    const xOuter = side < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const distOut = Math.abs(x - xInner);
      const isRamp = distOut > 10;
      const rampT = isRamp ? clamp((32 - distOut) / 22, 0, 1) : 1;
      const topDeckH = isRamp ? Math.round(4 + rampT * (DECK_Y - 4)) : DECK_Y;

      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        const maxZHalf = isRamp ? 24 + Math.round(rampT * 9) : 33.5;
        if (dz > maxZHalf) continue;

        // Hexagonal stepped basalt column rhythm along outer bastion walls
        const colIdx = Math.floor((x - cx) / 5) + Math.floor((z - cz) / 5) * 3;
        const colBump = dz >= maxZHalf - 4 && distOut > 4 ? ((Math.abs(colIdx) % 3) * 2) : 0;
        const maxColY = dz > 24 && isRamp ? Math.min(topDeckH, 10 + colBump + Math.round(rampT * 8)) : topDeckH;

        for (let y = 0; y <= maxColY; y += 1) {
          if (y === 0) {
            g.set(x, y, z, volcanicAshSoil(x, y, z), 'soil');
          } else if (y === topDeckH && dz <= 20) {
            g.set(x, y, z, Math.abs(dz) <= 13 ? sinteredSlagTile(x, y, z) : dressedBasaltXZ(x, y, z), Math.abs(dz) <= 13 ? 'tile' : 'ashlar');
          } else if (y <= 2 && dz >= 26) {
            g.set(x, y, z, volcanicAshSoil(x, y, z), 'soil');
          } else if (Math.abs(x - xInner) <= 1) {
            g.set(x, y, z, basaltHexZY(x, y, z), 'stone');
          } else {
            g.set(x, y, z, basaltHexXY(x, y, z), 'stone');
          }
        }
      }
    }

    // Exact grounded 2-vox edge strips ensuring exact LOD0/LOD1 dimensions
    const ex0 = side < 0 ? X_MIN : X_MAX - 1;
    g.box(ex0, 0, cz - 18, ex0 + 1, 2, cz + 17, volcanicAshSoil, 'soil');
    g.box(ex0, 3, cz - 16, ex0 + 1, 4, cz + 15, dressedBasaltXZ, 'ashlar');
    const zBandX = side < 0 ? cx - 60 : cx + 56;
    g.box(zBandX - 4, 0, Z_MIN, zBandX + 4, 1, Z_MIN + 1, basaltHexXY, 'stone');
    g.box(zBandX - 4, 0, Z_MAX - 1, zBandX + 4, 1, Z_MAX, basaltHexXY, 'stone');

    // Heavy bolted forged-iron corner buttress gussets & brass anchor bolts flanking abutments
    for (const sz of [-1, 1]) {
      const gx = xInner + side * 4;
      const gz = clamp(cz + sz * 30, Z_MIN + 2, Z_MAX - 2);
      g.box(gx - 3, 2, gz - 2, gx + 3, DECK_Y, gz + 2, forgedSteel, 'forged_metal');
      for (const ry of [6, 14, 22]) {
        g.set(gx - 2, ry, clamp(gz + sz * 2, Z_MIN, Z_MAX), 0xd8a650, 'brass');
        g.set(gx + 2, ry, clamp(gz + sz * 2, Z_MIN, Z_MAX), 0xd8a650, 'brass');
      }

      // Low armored forged-iron curb walls along outer ramp aprons
      for (let distOut = 10; distOut <= 28; distOut += 1) {
        const px = xInner + side * distOut;
        const rampT = clamp((32 - distOut) / 22, 0, 1);
        const h = Math.round(4 + rampT * (DECK_Y - 4));
        const rz = cz + sz * 22;
        g.box(px, h, rz - 1, px, h + 9, rz + 1, forgedSteel, 'forged_metal');
        g.set(px, h + 10, rz, burnishedBronze(px, h + 10, rz), 'brass');
      }
      // Heavy end ramp bollard
      const bx = xInner + side * 28;
      g.box(bx - 2, 4, cz + sz * 22 - 2, bx + 2, 16, cz + sz * 22 + 2, darkIron, 'iron');
      g.box(bx - 2, 17, cz + sz * 22 - 2, bx + 2, 17, cz + sz * 22 + 2, burnishedBronze, 'brass');
      g.set(bx, 18, cz + sz * 22, emberGlow(bx, 18, cz + sz * 22, 0.85), 'emissive_rune');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Heavy Segmental Arch Span, Riveted Steel Fascia & Ember-Vent Floor Grates
  // ---------------------------------------------------------------------------
  for (let dx = -54; dx <= 54; dx += 1) {
    const x = cx + dx;
    const soffit = archSoffitY(dx);
    const isCrossVent = Math.abs(dx) === 30 || Math.abs(dx) === 0;
    const isGrateBarX = ((dx + 60) % 3) === 0;

    for (let z = cz - 24; z <= cz + 23; z += 1) {
      const dz = Math.abs(z - (cz - 0.5));
      // Solid segmental forged-iron & charred-basalt arch belly below deck
      for (let y = soffit; y <= DECK_Y - 3; y += 1) {
        if (y <= soffit + 1) {
          g.set(x, y, z, forgedSteel(x, y, z), 'forged_metal');
        } else if (dz >= 21.5) {
          g.set(x, y, z, forgedSteel(x, y, z), 'forged_metal');
        } else {
          g.set(x, y, z, basaltHexXY(x, y, z), 'stone');
        }
      }

      // Recessed ember-vent floor trench channels (strictly emissive_rune, ZERO fluid keys!)
      const inSideTrench = dz >= 8.5 && dz <= 13.5 && Math.abs(dx) <= 44;
      const inCrossTrench = (Math.abs(dx) <= 3 || Math.abs(dx - 30) <= 3 || Math.abs(dx + 30) <= 3) && dz <= 14;
      const inVent = inSideTrench || inCrossTrench;

      if (inVent) {
        // Blazing recessed ember-bed glow sitting safely below the iron grate bars
        const edgeHeat = 1.0 - clamp(Math.min(Math.abs(dz - 11) / 3, 1), 0, 1) * 0.3;
        g.set(x, DECK_Y - 2, z, emberGlow(x, DECK_Y - 2, z, edgeHeat), 'emissive_rune');
        // Dark forged-iron crossbar grating flush across deck level (clear glowing slots!)
        if (isGrateBarX || dz >= 13.0 || dz <= 9.0 && !inCrossTrench) {
          g.set(x, DECK_Y, z, darkIron(x, DECK_Y, z), 'iron');
        }
        // Extra crisp transverse rim frame on cross-vents
        if (isCrossVent && dz < 9) {
          g.set(x, DECK_Y, z, forgedSteel(x, DECK_Y, z), 'forged_metal');
        }
      } else {
        g.set(x, DECK_Y - 2, z, basaltHexXY(x, DECK_Y - 2, z), 'stone');
        g.set(x, DECK_Y - 1, z, basaltHexXY(x, DECK_Y - 1, z), 'stone');
        if (dz >= 17.5 && dz <= 19.5) {
          // Raised forged-iron cart-wheel guide curb strip
          g.set(x, DECK_Y, z, darkIron(x, DECK_Y, z), 'iron');
          if ((dx + 60) % 10 === 0 && dz <= 18.5) {
            g.set(x, DECK_Y, z, 0xd4a04b, 'brass');
          }
        } else if (dz <= 7.5) {
          g.set(x, DECK_Y, z, sinteredSlagTile(x, DECK_Y, z), 'tile');
        } else {
          g.set(x, DECK_Y, z, dressedBasaltXZ(x, DECK_Y, z), 'ashlar');
        }
      }
    }

    // Thick riveted side I-beam fascia girders + burnished bronze rivet lines
    for (const sz of [-1, 1]) {
      const fz = sz > 0 ? cz + 25 : cz - 26;
      const webTop = DECK_Y + 1;
      const webBot = Math.max(soffit, DECK_Y - 6);
      g.box(x, webBot, fz - sz, x, webTop, fz, forgedSteel, 'forged_metal');
      g.set(x, webTop, fz + sz, darkIron(x, webTop, fz + sz), 'iron');
      g.set(x, webBot, fz + sz, darkIron(x, webBot, fz + sz), 'iron');
      if (((dx + 60) % 6) === 0) {
        g.set(x, webTop - 1, fz + sz, 0xd6a34c, 'brass');
        g.set(x, webBot + 1, fz + sz, 0xd6a34c, 'brass');
      }
    }
  }

  // Heavy diagonal riveted iron truss ribs bracing under the low arch belly
  for (const sz of [-1, 1]) {
    const rz = cz + sz * 23;
    for (let dx = -48; dx <= 32; dx += 16) {
      drawLine6(g, cx + dx, archSoffitY(dx), rz, cx + dx + 16, archSoffitY(dx + 16), rz, darkIron, 'iron', 1.15);
      drawLine6(g, cx + dx, archSoffitY(dx) - 2, rz, cx + dx + 8, DECK_Y - 4, rz, forgedSteel, 'forged_metal', 0.85);
      drawLine6(g, cx + dx + 16, archSoffitY(dx + 16) - 2, rz, cx + dx + 8, DECK_Y - 4, rz, forgedSteel, 'forged_metal', 0.85);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Forged-Iron Riveted Crenellated Side Parapets & Ember Louver Slits
  // ---------------------------------------------------------------------------
  for (let dx = -54; dx <= 54; dx += 1) {
    const x = cx + dx;
    const isStanchion = (Math.abs(dx) % 18) === 0;
    const isMerlon = ((dx + 60) % 12) < 7;
    const isLouver = ((Math.abs(dx) % 18) >= 7 && (Math.abs(dx) % 18) <= 11);

    for (const sz of [-1, 1]) {
      const pz = sz > 0 ? cz + 25 : cz - 26;
      const pOuter = pz + sz;

      // Solid armored parapet base & bolted mid rail
      g.box(x, DECK_Y + 1, pz - sz, x, DECK_Y + 12, pz, forgedSteel, 'forged_metal');
      g.box(x, DECK_Y + 13, pz - sz, x, DECK_Y + 15, pOuter, darkIron, 'iron');

      // Raised brass rivet trim row along parapet fascia
      if ((dx + 60) % 4 === 0) {
        g.set(x, DECK_Y + 4, pOuter, 0xd4a14c, 'brass');
        g.set(x, DECK_Y + 11, pOuter, 0xd4a14c, 'brass');
      }

      // Narrow recessed ember-glow louver slits between armor bay stanchions!
      if (isLouver && (Math.abs(dx) % 2 === 1)) {
        g.set(x, DECK_Y + 6, pz, emberGlow(x, DECK_Y + 6, pz, 0.85), 'emissive_rune');
        g.set(x, DECK_Y + 7, pz, emberGlow(x, DECK_Y + 7, pz, 0.92), 'emissive_rune');
        g.set(x, DECK_Y + 8, pz, emberGlow(x, DECK_Y + 8, pz, 0.78), 'emissive_rune');
        g.set(x, DECK_Y + 7, pOuter, 0x202328, 'iron');
      }

      // Heavy chamfered crenellated merlon shields crowning the parapet
      if (isMerlon) {
        g.box(x, DECK_Y + 16, pz - sz, x, DECK_Y + 19, pz, forgedSteel, 'forged_metal');
        g.set(x, DECK_Y + 19, pOuter, burnishedBronze(x, DECK_Y + 19, pOuter), 'brass');
      }

      // Protruding vertical steel I-beam stanchion pilasters
      if (isStanchion) {
        g.box(x - 2, DECK_Y - 2, pz - sz * 2, x + 2, DECK_Y + 20, pOuter, darkIron, 'iron');
        g.box(x - 2, DECK_Y + 20, pz - sz * 2, x + 2, DECK_Y + 21, pOuter, burnishedBronze, 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Four Monumental Corner Skull-Caged Coal Braziers (exact Y_MAX = 67 = 3.40m!)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const bx = cx + side * 54;
    for (const sz of [-1, 1]) {
      const bz = clamp(cz + sz * 27, Z_MIN + 6, Z_MAX - 6);
      drawSkullCagedBrazier(
        g,
        bx,
        bz,
        DECK_Y,
        sz,
        darkIron,
        forgedSteel,
        burnishedBronze,
        skullBoneAsh,
        emberGlow,
        micaGlass,
        Y_MAX
      );
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the approach ramps & flat slag deck.
 */
export function buildSurfaceSpans() {
  const deckTopM = +((26 * VOXEL_SIZE_METERS) + VOXEL_SIZE_METERS).toFixed(4);
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_ramp`,
      minX: -4.3,
      maxX: -2.8,
      minZ: -1.0,
      maxZ: 1.0,
      topY: 0.8,
      bottomY: 0.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck`,
      minX: -2.8,
      maxX: 2.8,
      minZ: -1.0,
      maxZ: 1.0,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'tile',
    }),
    Object.freeze({
      id: `span_${entryId}_east_ramp`,
      minX: 2.8,
      maxX: 4.3,
      minZ: -1.0,
      maxZ: 1.0,
      topY: 0.8,
      bottomY: 0.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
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
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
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
  name: '烬铁玄武岩熔渣栈道',
  nameEn: 'Cinder Basalt Slag Causeway',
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
