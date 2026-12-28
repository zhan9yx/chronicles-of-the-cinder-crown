/**
 * @file src/content/packs/buildings_rural/regional_folk_dwellings/dwl_mar_greyharbor_slate_fishercot.js
 * Greyharbor Salt-Weathered Slate Fishercot (`coastal_saltmarsh_harbor`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.80m x 5.40m x 5.60m tall):
 * - Grounded coastal fieldstone plinth with granite cobble apron, threshold steps & corner quoins
 * - Salt-weathered warm ivory-chalk limewash walls with subtle damp banding above the sockle
 * - Deep-recessed mullioned coastal casement windows framed by sea-teal louvered shutters
 * - Recessed arched slate-teal plank front door with iron strap hinges, brass handle & rain hood
 * - Steep dark-slate gable roof with overlapping courses, exposed timber rafters & ridge tiles
 * - Tapered coastal granite hearth chimney rising cleanly to 5.60m with spark cage & clay pot
 * - Draped hemp fishing net drying frame with catenary rope mesh, cork floats & wooden fish barrel
 * - Hanging maritime brass sea-lantern on forged-iron scroll bracket beside entrance & net yard
 * - Detailed rear elevation with service plank door, lean-to crates, rain barrel & downspout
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

export const entryId = 'dwl_mar_greyharbor_slate_fishercot';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const MACRO_BIOME_ID = 'coastal_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'fabric',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.6) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.15) {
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

function drawBrassSeaLantern(g, lx, yHook, lz, brassFn, ironFn, glassFn, glowFn) {
  // Grounded vertical iron chain drop straight from bracket arm into lantern bail ring
  drawLine6(g, lx, yHook, lz, lx, yHook - 4, lz, ironFn, 'iron', 0.45);
  const capY = yHook - 5;
  const botY = capY - 9;

  // Maritime tiered brass storm cap
  g.box(lx - 1, capY + 1, lz - 1, lx + 1, capY + 2, lz + 1, brassFn, 'brass');
  g.box(lx - 3, capY, lz - 3, lx + 3, capY, lz + 3, brassFn, 'brass');
  g.box(lx - 4, capY - 1, lz - 4, lx + 4, capY - 1, lz + 4, ironFn, 'iron');

  // Four corner iron lantern cage posts spanning cap to base pan
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    drawLine6(g, lx + ox, capY - 1, lz + oz, lx + ox, botY + 1, lz + oz, ironFn, 'iron', 0.35);
  }

  // Faceted pale-sea glass panes surrounding warm lantern wick core
  for (let y = botY + 1; y <= capY - 2; y += 1) {
    for (let d = -1; d <= 1; d += 1) {
      g.set(lx + d, y, lz + 2, glassFn(lx + d, y, lz + 2), 'glass');
      g.set(lx + d, y, lz - 2, glassFn(lx + d, y, lz - 2), 'glass');
      g.set(lx + 2, y, lz + d, glassFn(lx + 2, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, glassFn(lx - 2, y, lz + d), 'glass');
    }
  }

  // Glowing golden oil-wick core seated firmly on brass base pan
  g.box(lx - 1, botY + 1, lz - 1, lx + 1, capY - 2, lz + 1, glowFn, 'emissive_rune');

  // Heavy brass base saucer & lower finial
  g.box(lx - 3, botY, lz - 3, lx + 3, botY, lz + 3, brassFn, 'brass');
  g.box(lx - 2, botY - 1, lz - 2, lx + 2, botY - 1, lz + 2, brassFn, 'brass');
  g.set(lx, botY - 2, lz, ironFn(lx, botY - 2, lz), 'iron');
}

function buildGrid() {
  // Occupied target bounds: X = 4..139 (136 vox = 6.80m), Z = 4..111 (108 vox = 5.40m), Y = 0..111 (112 vox = 5.60m)
  const dimX = 144;
  const dimY = 116;
  const dimZ = 116;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Regional coastal painters: orthogonal face-tangent planes eliminate striping
  const cobbleXZ = paint('ashlar', 0x767f85, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const plinthXY = paint('ashlar', 0x626b72, { plane: 'xy', courseH: 4, blockW: 9, mortar: true, variance: 0.08 });
  const plinthZY = paint('ashlar', 0x5c656c, { plane: 'zy', courseH: 4, blockW: 9, mortar: true, variance: 0.08 });
  const quoinStone = paint('ashlar', 0x868d92, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.06 });
  const chimneyXY = paint('ashlar', 0x697178, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.08 });
  const chimneyZY = paint('ashlar', 0x616970, { plane: 'zy', courseH: 4, blockW: 8, mortar: true, variance: 0.08 });

  const whitewashBaseXY = paint('plaster', 0xdcd7cb, { plane: 'xy', variance: 0.05 });
  const whitewashBaseZY = paint('plaster', 0xd3cec1, { plane: 'zy', variance: 0.05 });
  const saltWashXY = (x, y, z) => {
    const base = whitewashBaseXY(x, y, z);
    if (y < 24) return lerpColorHex(0xb8bdb8, base, clamp((y - 14) / 10, 0, 1));
    if (y > 54) return shadeColorHex(base, 0.94);
    return base;
  };
  const saltWashZY = (x, y, z) => {
    const base = whitewashBaseZY(x, y, z);
    if (y < 24) return lerpColorHex(0xb0b6b2, base, clamp((y - 14) / 10, 0, 1));
    if (y > 54) return shadeColorHex(base, 0.94);
    return base;
  };

  const driftwoodBeam = paint('timber', 0x5b4a3c, { plane: 'xy', plankW: 3, plankLen: 22, variance: 0.06 });
  const driftwoodZY = paint('timber', 0x534336, { plane: 'zy', plankW: 3, plankLen: 22, variance: 0.06 });
  const crateOak = paint('timber', 0x7b5c3e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 });
  const cutEndgrain = paint('endgrain', 0x9b7955, { variance: 0.07 });
  const tealShutter = (x, y, z) => {
    // Crisp horizontal louver slat shading every 3rd voxel
    const slat = ((y % 3) === 0) ? 0.80 : 1.04;
    return shadeColorHex(0x2d7b80, slat + (hash2(x >> 2, z >> 2, 13) - 0.5) * 0.06);
  };
  const tealDoor = paint('timber', 0x26656c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.05 });

  const slateRoof = (x, y, z) => {
    const row = Math.floor(y / 2);
    const col = Math.floor((x + (row & 1) * 4) / 7);
    const h = hash2(col, row, 59);
    const isEdge = (y % 2 === 0);
    const tone = lerpColorHex(0x2f3843, 0x4b5866, h);
    return isEdge ? shadeColorHex(tone, 0.83) : tone;
  };
  const slateRidge = paint('tile', 0x28303a, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.05 });
  const terracottaPot = paint('tile', 0xa6593d, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.05 });

  const hempNet = (x, y, z) => lerpColorHex(0x8d7b5d, 0xbaa682, hash2(x >> 1, y + z, 97));
  const coastalBrass = paint('metal', 0xd1a84e, { variance: 0.06 });
  const darkIron = paint('metal', 0x313840, { variance: 0.06 });
  const seaGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd9edf2 : 0xaad0db;
  const warmLamp = (x, y, z) => {
    const pulse = 0.5 + 0.5 * Math.sin(y * 0.5 + x * 0.3);
    return pulse > 0.55 ? 0xffe49c : 0xffb84d;
  };

  // Cottage core footprint: X = 18..98 (4.05m), Z = 16..88 (3.65m)
  // Chimney projects out to X = 4..18 (-X gable)
  // Drying net yard & cobble apron occupy X = 98..139 (+X side yard)
  // Front cobble apron & threshold reach Z = 111 (+Z), rear yard edge reaches Z = 4 (-Z)
  const hX0 = 18;
  const hX1 = 98;
  const hZ0 = 16;
  const hZ1 = 88;
  const houseCz = 52; // ridge center in Z
  const floorY = 6;
  const eaveY = 58;
  const ridgeY = 104;

  // 1. Grounded coastal cobble apron wrapping entire 6.80m x 5.40m footprint
  for (let z = 4; z <= 111; z += 1) {
    for (let x = 4; x <= 139; x += 1) {
      const inCore = x >= hX0 - 4 && x <= hX1 + 4 && z >= hZ0 - 4 && z <= hZ1 + 4;
      const inSideYard = x >= hX1 && x <= 139 && z >= 10 && z <= 96;
      const inFrontPath = x >= 40 && x <= 84 && z >= hZ1 && z <= 111;
      const inRearStrip = x >= 14 && x <= 104 && z >= 4 && z <= hZ0;
      const isCornerAnchor =
        (x >= 4 && x <= 18 && z >= 4 && z <= 96) ||
        (x >= 122 && x <= 139 && z >= 10 && z <= 96) ||
        (z >= 4 && z <= 18 && x >= 18 && x <= 112) ||
        (z >= 96 && z <= 111 && x >= 34 && x <= 90);
      if (!inCore && !inSideYard && !inFrontPath && !inRearStrip && !isCornerAnchor) continue;

      const topH = inCore ? floorY - 1 : 2;
      for (let y = 0; y <= topH; y += 1) {
        if (y === topH) {
          g.set(x, y, z, cobbleXZ(x, y, z), inCore ? 'ashlar' : 'stone');
        } else {
          g.set(x, y, z, plinthXY(x, y, z), 'stone');
        }
      }
    }
  }
  // Exact outer edge curb stones anchoring strict bounds X: 4..139, Z: 4..111
  g.box(4, 0, 4, 14, 3, 14, plinthXY, 'stone');
  g.box(128, 0, 10, 139, 3, 24, plinthXY, 'stone');
  g.box(128, 0, 82, 139, 3, 96, plinthXY, 'stone');
  g.box(40, 0, 107, 84, 3, 111, cobbleXZ, 'ashlar');
  g.box(38, 0, 4, 78, 3, 9, cobbleXZ, 'ashlar');

  // 2. Main Cottage Walls: heavy salt-weathered fieldstone plinth + limewashed plaster + corner quoins
  for (let y = floorY; y <= eaveY; y += 1) {
    const isPlinth = y <= 17;
    for (let x = hX0; x <= hX1; x += 1) {
      for (const wz of [hZ0, hZ0 + 1, hZ0 + 2, hZ1 - 2, hZ1 - 1, hZ1]) {
        const col = isPlinth ? plinthXY(x, y, wz) : saltWashXY(x, y, wz);
        g.set(x, y, wz, col, isPlinth ? 'stone' : 'plaster');
      }
    }
    for (let z = hZ0; z <= hZ1; z += 1) {
      for (const wx of [hX0, hX0 + 1, hX0 + 2, hX1 - 2, hX1 - 1, hX1]) {
        const col = isPlinth ? plinthZY(wx, y, z) : saltWashZY(wx, y, z);
        g.set(wx, y, z, col, isPlinth ? 'stone' : 'plaster');
      }
    }
  }
  // Solid interior ground floor slab (walkable surface)
  g.box(hX0 + 2, floorY, hZ0 + 2, hX1 - 2, floorY + 2, hZ1 - 2, driftwoodBeam, 'timber');
  // Molded ashlar water-table cap ledge ringing the top of the stone plinth
  g.box(hX0 - 1, 17, hZ0 - 1, hX1 + 1, 18, hZ0 + 1, quoinStone, 'ashlar');
  g.box(hX0 - 1, 17, hZ1 - 1, hX1 + 1, 18, hZ1 + 1, quoinStone, 'ashlar');
  g.box(hX0 - 1, 17, hZ0 - 1, hX0 + 1, 18, hZ1 + 1, quoinStone, 'ashlar');
  g.box(hX1 - 1, 17, hZ0 - 1, hX1 + 1, 18, hZ1 + 1, quoinStone, 'ashlar');

  // Alternating dressed-granite corner quoins rising from plinth to eave plate
  for (let y = 19; y <= eaveY - 2; y += 5) {
    const isLong = ((Math.floor((y - 19) / 5)) & 1) === 0;
    const lenX = isLong ? 7 : 4;
    const lenZ = isLong ? 4 : 7;
    for (const cx of [hX0, hX1]) {
      const sx = cx === hX0 ? 1 : -1;
      for (const cz of [hZ0, hZ1]) {
        const sz = cz === hZ0 ? 1 : -1;
        g.box(
          Math.min(cx - sx, cx + sx * lenX), y, Math.min(cz - sz, cz + sz * 2),
          Math.max(cx - sx, cx + sx * lenX), y + 4, Math.max(cz - sz, cz + sz * 2),
          quoinStone, 'ashlar'
        );
        g.box(
          Math.min(cx - sx, cx + sx * 2), y, Math.min(cz - sz, cz + sz * lenZ),
          Math.max(cx - sx, cx + sx * 2), y + 4, Math.max(cz - sz, cz + sz * lenZ),
          quoinStone, 'ashlar'
        );
      }
    }
  }

  // Gable triangular plaster walls on -X (hX0) and +X (hX1)
  const gableHalfZ = houseCz - hZ0; // 36 vox
  for (let y = eaveY + 1; y <= ridgeY; y += 1) {
    const t = (y - eaveY) / (ridgeY - eaveY);
    const halfSpan = Math.max(0, Math.round((1 - t) * gableHalfZ));
    for (let z = houseCz - halfSpan; z <= houseCz + halfSpan; z += 1) {
      for (const wx of [hX0, hX0 + 1, hX0 + 2, hX1 - 2, hX1 - 1, hX1]) {
        g.set(wx, y, z, saltWashZY(wx, y, z), 'plaster');
      }
    }
  }

  // 3. Recessed Arched Front Door (+Z) with stone surround, teal plank door, rain hood & brass sea-lantern
  const doorCx = 58;
  // Front stone landing steps reaching cleanly into door threshold
  g.box(doorCx - 14, 3, hZ1, doorCx + 14, 5, hZ1 + 10, cobbleXZ, 'ashlar');
  g.box(doorCx - 12, 6, hZ1, doorCx + 12, 8, hZ1 + 5, quoinStone, 'ashlar');
  // Dressed stone door jambs & arched lintel (19 vox = 0.95m clear door width)
  g.box(doorCx - 12, floorY + 2, hZ1 - 2, doorCx + 12, 48, hZ1 + 2, quoinStone, 'ashlar');
  g.clearBox(doorCx - 9, floorY + 3, hZ1 - 2, doorCx + 9, 43, hZ1 + 3);
  // Recessed sea-teal plank door
  g.box(doorCx - 9, floorY + 3, hZ1 - 2, doorCx + 9, 43, hZ1 - 1, tealDoor, 'timber');
  // Subtle rounded arch top inset
  g.box(doorCx - 7, 44, hZ1 - 2, doorCx + 7, 46, hZ1 - 1, tealDoor, 'timber');
  // Iron strap hinges, door studs & brass ship-ring latch
  g.box(doorCx - 9, 18, hZ1, doorCx + 1, 19, hZ1, darkIron, 'iron');
  g.box(doorCx - 9, 36, hZ1, doorCx + 1, 37, hZ1, darkIron, 'iron');
  g.box(doorCx + 5, 25, hZ1, doorCx + 6, 29, hZ1, coastalBrass, 'brass');
  // Small glazed nautical diamond window in upper door panel
  g.box(doorCx - 2, 31, hZ1 - 1, doorCx + 2, 35, hZ1 - 1, seaGlass, 'glass');
  g.box(doorCx - 1, 32, hZ1 - 2, doorCx + 1, 34, hZ1 - 2, warmLamp, 'emissive_rune');
  // Pitched slate rain hood supported by carved coastal timber brackets
  for (let s = 0; s < 6; s += 1) {
    g.box(doorCx - 15, 52 - s, hZ1 + 1 + s * 2, doorCx + 15, 53 - s, hZ1 + 3 + s * 2, slateRoof, 'tile');
  }
  g.box(doorCx - 14, 44, hZ1 + 1, doorCx - 12, 50, hZ1 + 9, driftwoodBeam, 'timber');
  g.box(doorCx + 12, 44, hZ1 + 1, doorCx + 14, 50, hZ1 + 9, driftwoodBeam, 'timber');
  // Forged-iron scroll bracket & hanging brass sea-lantern right of front door!
  g.box(doorCx + 14, 38, hZ1 + 1, doorCx + 16, 40, hZ1 + 9, darkIron, 'iron');
  drawLine6(g, doorCx + 15, 33, hZ1 + 1, doorCx + 15, 39, hZ1 + 8, darkIron, 'iron', 0.55);
  drawBrassSeaLantern(g, doorCx + 15, 38, hZ1 + 8, coastalBrass, darkIron, seaGlass, warmLamp);

  // Helper: deeply recessed coastal casement window with glowing core, glass, mullions & sea-teal louvered shutters
  const addCoastalWindowZ = (wx, wy, wz, sign, wHalf = 6, h = 14, withShutters = true) => {
    const backZ = wz - sign * 2;
    // Dressed stone frame & projecting sill/lintel
    g.box(wx - wHalf - 2, wy - 2, backZ, wx + wHalf + 2, wy + h + 2, wz + sign * 1, quoinStone, 'ashlar');
    g.box(wx - wHalf - 3, wy - 2, backZ, wx + wHalf + 3, wy - 1, wz + sign * 3, quoinStone, 'ashlar');
    g.box(wx - wHalf - 3, wy + h + 1, backZ, wx + wHalf + 3, wy + h + 2, wz + sign * 2, quoinStone, 'ashlar');
    // Carve recess strictly after outer frame
    g.clearBox(wx - wHalf, wy, wz - sign * 1, wx + wHalf, wy + h, wz + sign * 2);
    // Seated warm hearth emissive backing (6-connected on sill) + glass glazing plane
    for (let yy = wy; yy <= wy + h; yy += 1) {
      for (let xx = wx - wHalf; xx <= wx + wHalf; xx += 1) {
        const band = yy < wy + 5 ? 0xf2a03c : yy < wy + 10 ? 0xffcc62 : 0xffe49c;
        g.set(xx, yy, backZ, shadeColorHex(band, (xx === wx - wHalf || xx === wx + wHalf) ? 0.88 : 1.0), 'emissive_rune');
        g.set(xx, yy, wz - sign * 1, seaGlass(xx, yy, wz), 'glass');
      }
    }
    // Crisp dark timber sash & cross mullions
    g.box(wx, wy, wz, wx, wy + h, wz, driftwoodBeam, 'timber');
    g.box(wx - wHalf, wy + Math.floor(h * 0.5), wz, wx + wHalf, wy + Math.floor(h * 0.5), wz, driftwoodBeam, 'timber');
    // Signature sea-teal louvered shutters pinned open on left & right of frame!
    if (withShutters) {
      const shW = 5;
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? wx - wHalf - 2 - shW : wx + wHalf + 3;
        const x1 = x0 + shW - 1;
        g.box(x0, wy, wz + sign * 1, x1, wy + h, wz + sign * 2, tealShutter, 'timber');
        // Shutter stiles & iron strap hinges
        g.box(x0, wy + 2, wz + sign * 2, x1, wy + 3, wz + sign * 2, darkIron, 'iron');
        g.box(x0, wy + h - 3, wz + sign * 2, x1, wy + h - 2, wz + sign * 2, darkIron, 'iron');
      }
    }
  };

  // Front windows flanking door (+Z)
  addCoastalWindowZ(34, 26, hZ1, 1, 6, 15, true);
  addCoastalWindowZ(82, 26, hZ1, 1, 6, 15, true);
  // Rear windows (-Z) + rear plank service door
  addCoastalWindowZ(36, 26, hZ0, -1, 5, 14, true);
  addCoastalWindowZ(82, 28, hZ0, -1, 5, 13, true);
  // Rear oak service door centered cleanly between rear windows
  const rDoorX = 59;
  g.box(rDoorX - 8, floorY, hZ0 - 1, rDoorX + 8, 42, hZ0 + 2, quoinStone, 'ashlar');
  g.clearBox(rDoorX - 5, floorY + 2, hZ0 - 1, rDoorX + 5, 39, hZ0 + 2);
  g.box(rDoorX - 5, floorY + 2, hZ0 + 1, rDoorX + 5, 39, hZ0 + 2, crateOak, 'timber');
  g.box(rDoorX - 5, 14, hZ0, rDoorX + 2, 15, hZ0, darkIron, 'iron');
  g.box(rDoorX - 5, 31, hZ0, rDoorX + 2, 32, hZ0, darkIron, 'iron');
  g.box(rDoorX + 3, 21, hZ0, rDoorX + 4, 23, hZ0, coastalBrass, 'brass');
  g.box(rDoorX - 8, 2, hZ0 - 6, rDoorX + 8, 5, hZ0, cobbleXZ, 'ashlar');

  // Side (+X) ground & attic gable windows with teal shutters
  const addCoastalWindowX = (wx, wy, wz, sign, zHalf = 5, h = 13, withShutters = true) => {
    const backX = wx - sign * 2;
    g.box(backX, wy - 2, wz - zHalf - 2, wx + sign * 1, wy + h + 2, wz + zHalf + 2, quoinStone, 'ashlar');
    g.box(backX, wy - 2, wz - zHalf - 3, wx + sign * 3, wy - 1, wz + zHalf + 3, quoinStone, 'ashlar');
    g.box(backX, wy + h + 1, wz - zHalf - 3, wx + sign * 2, wy + h + 2, wz + zHalf + 3, quoinStone, 'ashlar');
    g.clearBox(wx - sign * 1, wy, wz - zHalf, wx + sign * 2, wy + h, wz + zHalf);
    for (let yy = wy; yy <= wy + h; yy += 1) {
      for (let zz = wz - zHalf; zz <= wz + zHalf; zz += 1) {
        g.set(backX, yy, zz, yy < wy + 5 ? 0xf2a03c : 0xffd06a, 'emissive_rune');
        g.set(wx - sign * 1, yy, zz, seaGlass(wx, yy, zz), 'glass');
      }
    }
    g.box(wx, wy, wz, wx, wy + h, wz, driftwoodZY, 'timber');
    g.box(wx, wy + Math.floor(h * 0.5), wz - zHalf, wx, wy + Math.floor(h * 0.5), wz + zHalf, driftwoodZY, 'timber');
    if (withShutters) {
      const shW = 4;
      for (const side of [-1, 1]) {
        const z0 = side < 0 ? wz - zHalf - 2 - shW : wz + zHalf + 3;
        const z1 = z0 + shW - 1;
        g.box(wx + sign * 1, wy, z0, wx + sign * 2, wy + h, z1, tealShutter, 'timber');
      }
    }
  };
  addCoastalWindowX(hX1, 28, houseCz, 1, 5, 14, true);
  addCoastalWindowX(hX1, 66, houseCz, 1, 4, 12, false);

  // 4. Steep Dark-Slate Gable Roof with exposed rafters, timber bargeboards & ridge tiles
  const roofX0 = hX0 - 3;
  const roofX1 = hX1 + 7;
  const roofHalfZ = gableHalfZ + 9; // overhangs 9 vox beyond walls

  for (let step = 0; step <= ridgeY - eaveY + 6; step += 1) {
    const t = step / (ridgeY - eaveY);
    const y = ridgeY + 2 - step;
    const zOff = Math.round(t * roofHalfZ);
    if (zOff > roofHalfZ || y < eaveY - 6) break;
    for (let x = roofX0; x <= roofX1; x += 1) {
      const isBarge = x <= roofX0 + 1 || x >= roofX1 - 1;
      const mat = isBarge ? 'timber' : 'tile';
      const colFn = isBarge ? driftwoodBeam : slateRoof;
      // Thick 4-vox stepped slate deck (zero light leaks, crisp LOD1 silhouette)
      for (let off = 0; off < 4; off += 1) {
        const zN = houseCz - zOff + off;
        const zS = houseCz + zOff - off;
        if (zN <= houseCz && g.inBounds(x, y, zN)) g.set(x, y, zN, colFn(x, y, zN), mat);
        if (zS >= houseCz && g.inBounds(x, y, zS)) g.set(x, y, zS, colFn(x, y, zS), mat);
      }
    }
  }
  // Exposed carved timber rafters peeking cleanly beneath front & rear eaves
  for (let x = hX0 + 2; x <= hX1 - 2; x += 8) {
    g.box(x, eaveY - 3, hZ1 + 1, x + 2, eaveY - 1, houseCz + roofHalfZ - 1, driftwoodBeam, 'timber');
    g.box(x, eaveY - 3, houseCz - roofHalfZ + 1, x + 2, eaveY - 1, hZ0 - 1, driftwoodBeam, 'timber');
  }
  // Solid ridge timber & overlapping dark-slate cap beam
  g.box(roofX0 + 2, ridgeY + 1, houseCz - 2, roofX1, ridgeY + 4, houseCz + 2, slateRidge, 'tile');
  // Subtle coastal brass weather finial on east gable peak (west ridge abuts stone chimney cleanly)
  g.box(roofX1 - 2, ridgeY + 4, houseCz - 1, roofX1, ridgeY + 7, houseCz + 1, coastalBrass, 'brass');
  // Slate rain downspout on rear-east corner leading to dry wooden rain barrel
  g.box(hX1 + 1, 14, hZ0 - 2, hX1 + 2, eaveY - 3, hZ0 - 1, darkIron, 'iron');
  g.box(hX1 + 1, 14, hZ0 - 4, hX1 + 2, 16, hZ0 - 1, darkIron, 'iron');
  // Dry wooden oak rain barrel seated under downspout (hollow interior, zero static water!)
  for (let y = 2; y <= 13; y += 1) {
    const r = y === 2 || y === 13 ? 4.2 : 4.8;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r || (y > 4 && d < r - 1.3)) continue;
        const isHoop = y === 4 || y === 11;
        g.set(hX1 + 4 + dx, y, hZ0 - 7 + dz, isHoop ? darkIron(dx, y, dz) : crateOak(dx, y, dz), isHoop ? 'iron' : 'timber');
      }
    }
  }

  // 5. Coastal Tapered Granite Hearth Chimney (-X gable wall, reaching exact y = 111 = 5.60m!)
  const chCx = 12;
  const chCz = houseCz;
  for (let y = 0; y <= 104; y += 1) {
    const halfX = y < 32 ? 8 : y < 68 ? 7 : 6;
    const halfZ = y < 32 ? 12 : y < 68 ? 10 : 8;
    g.box(chCx - halfX, y, chCz - halfZ, Math.min(hX0 + 2, chCx + halfX), y, chCz + halfZ, (y % 6 < 3 ? chimneyXY : chimneyZY), 'ashlar');
  }
  // Corbeled dressed chimney crown & terracotta flue pot hitting exact y = 111
  g.box(chCx - 7, 102, chCz - 9, chCx + 7, 104, chCz + 9, quoinStone, 'ashlar');
  g.box(chCx - 6, 105, chCz - 8, chCx + 6, 106, chCz + 8, slateRidge, 'tile');
  g.box(chCx - 4, 107, chCz - 4, chCx + 4, 111, chCz + 4, terracottaPot, 'tile');
  g.clearBox(chCx - 2, 108, chCz - 2, chCx + 2, 111, chCz + 2);
  g.box(chCx - 5, 110, chCz - 5, chCx + 5, 111, chCz - 4, terracottaPot, 'tile');
  g.box(chCx - 5, 110, chCz + 4, chCx + 5, 111, chCz + 5, terracottaPot, 'tile');

  // 6. Draped Fishing Net Drying Frame (+X coastal side yard, x = 106..135, z = 24..84)
  const fx = 122;
  const fz0 = 26;
  const fz1 = 80;
  // Twin heavy A-frame driftwood legs grounded cleanly onto cobble yard (y = 2)
  for (const pz of [fz0, fz1]) {
    drawLine6(g, fx - 10, 2, pz, fx, 54, pz, driftwoodZY, 'timber', 1.55);
    drawLine6(g, fx + 10, 2, pz, fx, 54, pz, driftwoodZY, 'timber', 1.55);
    // Horizontal cross-ties bracing A-frame legs
    g.box(fx - 7, 18, pz - 1, fx + 7, 20, pz + 1, driftwoodBeam, 'timber');
    // Grounded stone collar blocks securing post feet
    g.box(fx - 12, 2, pz - 2, fx - 8, 5, pz + 2, plinthXY, 'stone');
    g.box(fx + 8, 2, pz - 2, fx + 12, 5, pz + 2, plinthXY, 'stone');
  }
  // Upper ridge drying spar & lower stretcher spar joining both A-frame cross-ties
  g.box(fx - 1, 52, fz0 - 5, fx + 1, 55, fz1 + 5, driftwoodZY, 'timber');
  g.box(fx - 1, 18, fz0, fx + 1, 20, fz1, driftwoodZY, 'timber');
  // Secondary yard lantern hung from front (+Z) drying frame spar arm!
  g.box(fx - 1, 46, fz1 + 2, fx + 1, 48, fz1 + 8, darkIron, 'iron');
  drawBrassSeaLantern(g, fx, 46, fz1 + 7, coastalBrass, darkIron, seaGlass, warmLamp);

  // Draped catenary fishing net woven with 6-connected hemp cords & cork floats anchored to both spars
  const netZ0 = fz0 + 2;
  const netZ1 = fz1 - 2;
  const numVerticalStrands = 11;
  for (let i = 0; i <= numVerticalStrands; i += 1) {
    const t = i / numVerticalStrands;
    const nz = Math.round(netZ0 + t * (netZ1 - netZ0));
    for (let step = 0; step <= 16; step += 1) {
      const s = step / 16;
      const ny = Math.round(52 - s * 32);
      const nx = Math.round(fx + Math.sin(s * Math.PI) * 3.5);
      const prevY = step === 0 ? 53 : Math.round(52 - ((step - 1) / 16) * 32);
      const prevX = step === 0 ? fx : Math.round(fx + Math.sin(((step - 1) / 16) * Math.PI) * 3.5);
      drawLine6(g, prevX, prevY, nz, nx, ny, nz, hempNet, 'fabric', 0.72);
      // Warm cork net floats knotted solidly along lower stretcher hem
      if (step === 15 && i % 2 === 0) {
        g.box(nx - 1, ny - 1, nz - 1, nx + 1, ny + 1, nz + 1, cutEndgrain, 'endgrain');
      }
    }
  }
  // Cross-woven catenary horizontal net cords connecting all vertical strands
  for (const rowS of [0.22, 0.48, 0.74]) {
    let prev = null;
    for (let nz = netZ0; nz <= netZ1; nz += 2) {
      const ny = Math.round(52 - rowS * 32);
      const nx = Math.round(fx + Math.sin(rowS * Math.PI) * 3.5);
      if (prev) drawLine6(g, prev[0], prev[1], prev[2], nx, ny, nz, hempNet, 'fabric', 0.65);
      prev = [nx, ny, nz];
    }
  }

  // Grounded stacked wooden fish crates, coiled hemp rope & overturned skiff bench under net frame
  g.box(106, 2, 34, 118, 12, 46, crateOak, 'timber');
  g.box(107, 12, 35, 117, 20, 45, shadeColorHex(0x886747, 0.96), 'timber');
  g.box(105, 2, 52, 116, 10, 62, crateOak, 'timber');
  // Coiled hemp dock rope beside front doorstep
  for (let y = 2; y <= 6; y += 1) {
    g.ellipsoid(32, y, hZ1 + 9, 4.4 - (y - 2) * 0.3, 0.65, 4.4 - (y - 2) * 0.3, hempNet, 'fabric');
  }
  // Cut endgrain timber chopping stool / wharf bollard by net yard
  g.ellipsoid(132, 5, 58, 3.6, 3.6, 3.6, cutEndgrain, 'endgrain');
  g.box(129, 2, 55, 135, 6, 61, driftwoodBeam, 'timber');

  // Front wooden sea-bench beside window (+Z left of door)
  g.box(24, 2, hZ1 + 2, 26, 9, hZ1 + 7, driftwoodBeam, 'timber');
  g.box(40, 2, hZ1 + 2, 42, 9, hZ1 + 7, driftwoodBeam, 'timber');
  g.box(22, 9, hZ1 + 1, 44, 10, hZ1 + 8, crateOak, 'timber');

  // Small timber planter shelf with maritime rope coils along rear (-Z) wall
  g.box(26, 2, hZ0 - 5, 42, 8, hZ0 - 1, crateOak, 'timber');
  g.box(78, 2, hZ0 - 6, 90, 9, hZ0 - 1, crateOak, 'timber');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_apron`,
      minX: -1.5,
      maxX: 0.9,
      minZ: 1.6,
      maxZ: 2.7,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_cottage_floor`,
      minX: -2.6,
      maxX: 1.2,
      minZ: -1.9,
      maxZ: 1.5,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_net_yard`,
      minX: 1.3,
      maxX: 3.3,
      minZ: -2.2,
      maxZ: 2.0,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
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
    heightGroundShade: 0.11,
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
      handle.object3D.userData.macroBiomeId = MACRO_BIOME_ID;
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
  name: '灰港岩板渔夫石屋',
  nameEn: 'Greyharbor Slate Fishercot',
  biomeId: BIOME_ID,
  macroBiomeId: MACRO_BIOME_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
