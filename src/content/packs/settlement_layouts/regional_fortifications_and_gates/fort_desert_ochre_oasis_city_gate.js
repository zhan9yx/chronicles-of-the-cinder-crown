/**
 * @file src/content/packs/settlement_layouts/regional_fortifications_and_gates/fort_desert_ochre_oasis_city_gate.js
 * Desert Ochre Sandstone & Mudbrick Oasis Caravan Gatehouse (`red_mesa` / `amber_canyon_badlands`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 8.60m x 4.60m x 7.20m tall):
 * - Dressed warm sandstone caravan roadbed flanked by wind-drifted golden canyon sandbanks
 * - Twin battered ochre mudbrick corner turrets featuring authentic protruding cedar toron
 *   beam-ends, recessed blind lancet alcoves, and glazed turquoise tile frieze bands
 * - Deep horseshoe caravan trade archway (3.50m tall clear vault) framed by alternating
 *   sandstone-and-cream ablaq voussoirs, mosaic turquoise spandrels, and brass-studded
 *   open cedar double doors tucked flush inside the deep gate reveals
 * - Classic 3-tier crow-stepped desert merlon crenellations crowning both the gate bridge
 *   wall and twin turret rims
 * - Pair of sculpted bulbous glazed turquoise ceramic domes ribbed in burnished gold-brass
 *   and topped with crescent-orb finials peaking cleanly at 7.20m
 * - Four wrought-iron bracketed filigree brass gate lanterns glowing warmly beside both
 *   front and rear archways, plus twin approach torch columns and an inner shade awning
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fort_desert_ochre_oasis_city_gate';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'ashlar',
  'plaster',
  'stone',
  'timber',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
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

function isInsideHorseshoeArch(dx, y) {
  const centerY = 44;
  const bulbR = 27;
  if (y < 2) return false;
  if (y <= centerY) {
    // Classic keyhole pinch narrowing gently from bulbR = 27 at y=44 down to 22.5 at base
    const pinY = clamp((centerY - y) / (centerY - 2), 0, 1);
    const pinchHalf = y >= 22 ? Math.sqrt(Math.max(0, bulbR * bulbR - (centerY - y) * (centerY - y))) : 23.0;
    return Math.abs(dx) < Math.max(22.5, pinchHalf - pinY * 2.5);
  }
  // Upper pointed horseshoe crown rising smoothly to y = 71 (3.55m height!)
  const dy = y - centerY;
  if (dy > 27) return false;
  const t = dy / 27;
  const halfW = bulbR * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - t * 0.24);
  return Math.abs(dx) < halfW;
}

function drawBrassGateLantern(g, lx, ly, zWall, dirZ, ironFn, brassFn, glassFn, glowFn) {
  const zHang = zWall + dirZ * 7;
  // Thick scrolled wrought-iron wall bracket anchored solidly inside mudbrick masonry
  g.box(lx - 1, ly + 8, Math.min(zWall, zHang), lx + 1, ly + 10, Math.max(zWall, zHang), ironFn, 'iron');
  drawLine6(g, lx, ly + 1, zWall + dirZ, lx, ly + 8, zHang, ironFn, 'iron', 0.9);
  // Flared brass lantern cap, amber filigree glass body, glowing oil core & lower base pendant
  g.box(lx - 4, ly + 5, zHang - 4, lx + 4, ly + 6, zHang + 4, brassFn, 'brass');
  g.ellipsoid(lx, ly + 7, zHang, 2.8, 1.8, 2.8, brassFn, 'brass');
  g.box(lx - 3, ly - 3, zHang - 3, lx + 3, ly + 4, zHang + 3, glassFn, 'glass');
  g.box(lx - 2, ly - 2, zHang - 2, lx + 2, ly + 3, zHang + 2, glowFn, 'emissive_rune');
  // 4 corner brass filigree frame bars
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    g.box(lx + ox, ly - 3, zHang + oz, lx + ox, ly + 5, zHang + oz, brassFn, 'brass');
  }
  g.box(lx - 4, ly - 4, zHang - 4, lx + 4, ly - 4, zHang + 4, brassFn, 'brass');
  g.ellipsoid(lx, ly - 6, zHang, 2.0, 2.0, 2.0, brassFn, 'brass');
}

function drawSteppedMerlonZ(g, mx, yBase, mz, brassCap = false, ochreFn, trimFn, brassFn) {
  // Iconic 3-tier desert crow-stepped merlon (2 vox thick in Z)
  g.box(mx - 4, yBase, mz, mx + 4, yBase + 3, mz + 1, ochreFn, 'plaster');
  g.box(mx - 3, yBase + 4, mz, mx + 3, yBase + 6, mz + 1, trimFn, 'ashlar');
  g.box(mx - 1, yBase + 7, mz, mx + 1, yBase + 9, mz + 1, brassCap ? brassFn : trimFn, brassCap ? 'brass' : 'ashlar');
}

function buildGrid() {
  const dimX = 180;
  const dimY = 152;
  const dimZ = 100;
  const cx = 90;
  const cz = 50;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Sun-drenched ochre mudbrick, carved warm sandstone, golden sand, terracotta base stone,
  // protruding cedar toron beams, glazed turquoise domes, hammered brass, saffron-indigo awning
  const mudbrickXY = (x, y, z) => {
    const base = paint('plaster', 0xd19457, { plane: 'xy', variance: 0.08 })(x, y, z);
    const strata = Math.sin(y * 0.24) * 0.05;
    return shadeColorHex(base, 1 + strata);
  };
  const sandstoneXY = paint('ashlar', 0xddaa6e, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.07 });
  const sandstoneXZ = paint('ashlar', 0xd8a86f, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const creamAblaq = paint('ashlar', 0xeadac0, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.05 });
  const terracottaBase = paint('ashlar', 0x915636, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const duneSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.42 + z * 0.16) * 0.5 + 0.5;
    if (ripple > 0.72) return 0xeed09a;
    if (ripple > 0.34) return 0xe1b470;
    return 0xcf9b58;
  };
  const cedarTimber = paint('timber', 0x694225, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const turquoiseGlaze = (x, y, z) => {
    const dia = (Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) & 3;
    if (dia === 0) return 0x45cec9;
    if (dia === 1) return 0x1e9fa1;
    if (dia === 2) return 0x18748a;
    return 0x2ab5b2;
  };
  const desertBrass = paint('metal', 0xe0b24f, { variance: 0.07 });
  const darkIron = paint('metal', 0x3a3734, { variance: 0.07 });
  const saffronIndigo = (x, y, z) => ((Math.floor(x / 4) & 1) === 0 ? 0xc76922 : 0x224b6e);
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffd27a : 0xe89c3a;
  const lampGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.45 + z * 0.4) * 0.5 + 0.5;
    if (p > 0.65) return 0xfff5be;
    if (p > 0.3) return 0xffb838;
    return 0xe6731a;
  };

  // Exact bounds: x in [4..175] (172 vox = 8.60m), z in [4..95] (92 vox = 4.60m), y in [0..143] (144 vox = 7.20m)
  const turLeftX = cx - 58;
  const turRightX = cx + 57;

  // 1. Caravan Roadbed, Wind-Drifted Sand Apron & Twin Battered Mudbrick Turrets (y = 0..104)
  for (let z = cz - 46; z <= cz + 45; z += 1) {
    for (let x = cx - 86; x <= cx + 85; x += 1) {
      const dz = Math.abs(z - (cz - 0.5));
      const dx = Math.abs(x - (cx - 0.5));
      // Grounded exact 8.60m x 4.60m roadbed & oasis curb apron
      if (dz <= 45.5) {
        const isRoad = dx <= 31;
        g.set(x, 0, z, isRoad ? sandstoneXZ(x, 0, z) : duneSand(x, 0, z), isRoad ? 'ashlar' : 'sand');
        g.set(x, 1, z, isRoad ? sandstoneXZ(x, 1, z) : terracottaBase(x, 1, z), isRoad ? 'ashlar' : 'stone');
      }
      // Twin massive corner turrets (circular-chamfered desert kasbah bastions)
      const dL = Math.hypot(x - turLeftX, z - cz);
      const dR = Math.hypot(x - turRightX, z - cz);
      const inCentralWall = dx <= 39 && dz <= 23.5;

      for (let y = 2; y <= 98; y += 1) {
        const batter = (y / 98) * 3.8;
        const turR = 28 - batter;
        const inTurret = dL <= turR || dR <= turR;
        const inBridge = inCentralWall && y <= 88;
        if (!inTurret && !inBridge) continue;
        // Carve deep horseshoe caravan trade archway through central wall!
        if (inBridge && !inTurret && isInsideHorseshoeArch(x - (cx - 0.5), y)) continue;
        // Keep interior hollow above parapet floor of central wall (y >= 85)
        if (y >= 85 && inBridge && !inTurret && dz < 19) continue;

        const isPlinth = y <= 12;
        const isMosaicBand = (y >= 78 && y <= 82 && !inTurret) || (y >= 88 && y <= 92 && inTurret);
        const isBrassTrim = y === 77 || y === 83 || y === 87 || y === 93;
        let col;
        let mat;
        if (isPlinth) {
          col = terracottaBase(x, y, z);
          mat = 'stone';
        } else if (isMosaicBand) {
          col = turquoiseGlaze(x, y, z);
          mat = 'glaze';
        } else if (isBrassTrim) {
          col = desertBrass(x, y, z);
          mat = 'brass';
        } else if (y === 88 && !inTurret) {
          col = sandstoneXZ(x, y, z);
          mat = 'ashlar';
        } else {
          col = mudbrickXY(x, y, z);
          mat = 'plaster';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Low wind-swept desert sand drifts banked smoothly upward against outer turret bases, feathering down to slab edges
  for (const tx of [turLeftX, turRightX]) {
    for (const dirZ of [-1, 1]) {
      const zMin = dirZ > 0 ? cz + 8 : cz - 44;
      const zMax = dirZ > 0 ? cz + 43 : cz - 8;
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = tx - 26; x <= tx + 26; x += 1) {
          if (x < cx - 85 || x > cx + 84) continue;
          const dr = Math.hypot(x - tx, z - cz);
          if (dr < 24 || dr > 41) continue;
          const bank = clamp(1 - (dr - 26) / 14, 0, 1);
          const sideBias = clamp((Math.abs(x - tx) - 4) / 18, 0, 1);
          const h = Math.round(bank * bank * sideBias * 9.5 + Math.sin(x * 0.35 + z * 0.25) * 0.55);
          if (h <= 1) continue;
          for (let y = 1; y <= h; y += 1) {
            g.set(x, y, z, duneSand(x, y, z), 'sand');
          }
        }
      }
    }
  }

  // 2. Authentic Protruding Cedar Toron Beam-Ends & Blind Lancet Alcoves on Twin Turrets
  for (const tx of [turLeftX, turRightX]) {
    for (const rowY of [32, 48, 64, 78]) {
      const angStep = rowY % 32 === 0 ? 30 : 45;
      for (let a = 0; a < 360; a += angStep) {
        const rad = (a * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad);
        // Skip interior overlapping wall side
        if (tx === turLeftX && cosA > 0.65 && Math.abs(sinA) < 0.7) continue;
        if (tx === turRightX && cosA < -0.65 && Math.abs(sinA) < 0.7) continue;
        const x0 = tx + cosA * 22;
        const z0 = cz + sinA * 22;
        const x1 = tx + cosA * 28.5;
        const z1 = cz + sinA * 28.5;
        drawLine6(g, x0, rowY, z0, x1, rowY, z1, cedarTimber, 'timber', 1.0);
      }
    }
    // Deep recessed blind lancet lookout slit facing +Z and -Z
    for (const dirZ of [-1, 1]) {
      const az = cz + dirZ * 25;
      for (let y = 38; y <= 62; y += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (y > 55 && Math.hypot(dx, y - 55) > 4.5) continue;
          g.clear(tx + dx, y, az);
          g.clear(tx + dx, y, az - dirZ);
          g.clear(tx + dx, y, az - dirZ * 2);
          g.set(tx + dx, y, az - dirZ * 3, shadeColorHex(terracottaBase(tx + dx, y, az), 0.72), 'stone');
        }
      }
      g.box(tx - 5, 36, az - dirZ * 2, tx + 5, 37, az + dirZ, sandstoneXZ, 'ashlar');
    }
  }

  // 3. Alternating Ablaq Horseshoe Arch Voussoirs, Turquoise Spandrels & Studded Cedar Doors
  for (const dirZ of [-1, 1]) {
    const zFace = dirZ > 0 ? cz + 23 : cz - 24;
    // Alternating ochre-sandstone & cream-plaster radial voussoirs around horseshoe arch
    for (let y = 2; y <= 75; y += 1) {
      for (let x = cx - 34; x <= cx + 33; x += 1) {
        const dx = x - (cx - 0.5);
        if (isInsideHorseshoeArch(dx, y)) continue;
        // Detect rim within ~4 vox of arch curve
        let nearArch = false;
        for (let oy = -4; oy <= 4 && !nearArch; oy += 2) {
          for (let ox = -4; ox <= 4 && !nearArch; ox += 2) {
            if (isInsideHorseshoeArch(dx + ox, y + oy)) nearArch = true;
          }
        }
        if (nearArch) {
          const ang = Math.atan2(y - 44, dx);
          const block = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 22);
          g.set(x, y, zFace, (block & 1) === 0 ? creamAblaq(x, y, zFace) : sandstoneXY(x, y, zFace), 'ashlar');
          g.set(x, y, zFace + dirZ, (block & 1) === 0 ? creamAblaq(x, y, zFace + dirZ) : sandstoneXY(x, y, zFace + dirZ), 'ashlar');
        } else if (y >= 54 && y <= 76 && Math.abs(dx) <= 32) {
          // Glazed turquoise mosaic corner spandrel triangles framing the horseshoe crown!
          const pattern = ((Math.abs(Math.round(dx)) + y) & 3) === 0;
          g.set(x, y, zFace, pattern ? desertBrass(x, y, zFace) : turquoiseGlaze(x, y, zFace), pattern ? 'brass' : 'glaze');
        }
      }
    }
    // Sculpted brass rosette bosses centered on spandrels
    for (const sx of [-24, 23]) {
      g.ellipsoid(cx + sx, 68, zFace + dirZ, 3.0, 3.0, 1.5, desertBrass, 'brass');
    }
  }
  // Heavy brass-studded cedar double doors tucked wide open inside the deep gate reveals
  for (const side of [-1, 1]) {
    const dx = cx - 0.5 + side * 22;
    g.box(Math.round(dx - side * 1.5), 2, cz - 14, Math.round(dx + side * 0.5), 40, cz + 14, cedarTimber, 'timber');
    for (const ry of [10, 22, 34]) {
      for (let rz = cz - 10; rz <= cz + 10; rz += 5) {
        g.set(Math.round(dx - side * 2), ry, rz, 0xe8bc55, 'brass');
      }
    }
  }
  // Twin flanking saffron-and-indigo desert shade canopies over rear caravan flanks (leaving horseshoe arch 100% clear!)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? cx - 44 : cx + 24;
    const x1 = side < 0 ? cx - 24 : cx + 43;
    for (let x = x0; x <= x1; x += 1) {
      for (let z = cz - 40; z <= cz - 24; z += 1) {
        const y = 34 - Math.round((cz - 24 - z) * 0.28);
        g.set(x, y, z, saffronIndigo(x, y, z), 'fabric');
        g.set(x, y + 1, z, saffronIndigo(x, y + 1, z), 'fabric');
      }
    }
    const px = side < 0 ? cx - 42 : cx + 41;
    g.box(px - 1, 1, cz - 40, px + 1, 30, cz - 38, cedarTimber, 'timber');
    g.box(px - 2, 1, cz - 41, px + 2, 5, cz - 37, terracottaBase, 'stone');
    const ix = side < 0 ? cx - 25 : cx + 24;
    g.box(ix - 1, 1, cz - 40, ix + 1, 30, cz - 38, cedarTimber, 'timber');
    g.box(ix - 2, 1, cz - 41, ix + 2, 5, cz - 37, terracottaBase, 'stone');
  }
  // Flagstone paved top deck along the central bridge battlement walkway (y = 84)
  for (let x = cx - 32; x <= cx + 31; x += 1) {
    for (let z = cz - 18; z <= cz + 17; z += 1) {
      g.set(x, 84, z, sandstoneXZ(x, 84, z), 'ashlar');
    }
  }

  // 4. Classic 3-Tier Crow-Stepped Desert Merlon Crenellations (Central Bridge & Turret Rims)
  // Central gate bridge wall crenellations (front & rear)
  for (const dirZ of [-1, 1]) {
    const mz = dirZ > 0 ? cz + 21 : cz - 22;
    for (const mx of [cx - 22, cx - 10, cx + 2, cx + 14, cx + 26]) {
      drawSteppedMerlonZ(g, mx, 89, mz, mx === cx + 2, mudbrickXY, creamAblaq, desertBrass);
    }
  }
  // Circular ring of stepped merlons encircling both twin turret rims (y = 99..107)
  for (const tx of [turLeftX, turRightX]) {
    // Solid circular turret deck cap at y = 98
    for (let z = cz - 26; z <= cz + 26; z += 1) {
      for (let x = tx - 26; x <= tx + 26; x += 1) {
        if (Math.hypot(x - tx, z - cz) <= 24.5) {
          g.set(x, 98, z, sandstoneXZ(x, 98, z), 'ashlar');
        }
      }
    }
    for (let a = 0; a < 360; a += 45) {
      const rad = (a * Math.PI) / 180;
      const mx = Math.round(tx + Math.cos(rad) * 23);
      const mz = Math.round(cz + Math.sin(rad) * 23);
      g.box(mx - 3, 99, mz - 3, mx + 3, 102, mz + 3, mudbrickXY, 'plaster');
      g.box(mx - 2, 103, mz - 2, mx + 2, 105, mz + 2, creamAblaq, 'ashlar');
      g.box(mx - 1, 106, mz - 1, mx + 1, 107, mz + 1, creamAblaq, 'ashlar');
    }
  }

  // 5. Octagonal Drums, Glazed Turquoise Onion Domes & Brass Finials (y = 99..143 = 7.20m!)
  for (const tx of [turLeftX, turRightX]) {
    // Recessed octagonal mudbrick-and-turquoise drum
    for (let y = 99; y <= 112; y += 1) {
      const r = 17.5;
      for (let z = cz - 19; z <= cz + 19; z += 1) {
        for (let x = tx - 19; x <= tx + 19; x += 1) {
          const dx = Math.abs(x - tx);
          const dz = Math.abs(z - cz);
          if (Math.max(dx, dz, (dx + dz) * 0.72) > r) continue;
          const isGlazeBand = y >= 107 && y <= 110;
          const isBrass = y === 111 || y === 112;
          g.set(
            x,
            y,
            z,
            isBrass ? desertBrass(x, y, z) : (isGlazeBand ? turquoiseGlaze(x, y, z) : mudbrickXY(x, y, z)),
            isBrass ? 'brass' : (isGlazeBand ? 'glaze' : 'plaster')
          );
        }
      }
    }
    // Sweeping bulbous glazed turquoise ceramic dome with vertical raised gold-brass ribs (y = 113..133)
    for (let y = 113; y <= 133; y += 1) {
      const t = (y - 113) / 20;
      // Classic desert onion/ogee swell peaking gently wider near t=0.22 then tapering to pointed spire
      const profile = Math.sin(Math.pow(1 - t, 0.85) * Math.PI * 0.54) * (1 + Math.sin(t * Math.PI) * 0.16);
      const r = Math.max(2.0, profile * 18.2);
      for (let z = cz - 22; z <= cz + 22; z += 1) {
        for (let x = tx - 22; x <= tx + 22; x += 1) {
          const d = Math.hypot(x - tx, z - cz);
          if (d <= r && d >= r - 2.9) {
            const ang = ((Math.atan2(z - cz, x - tx) / (Math.PI * 2)) * 8 + 8) % 1;
            const isGoldRib = ang < 0.08 || ang > 0.92;
            g.set(x, y, z, isGoldRib ? desertBrass(x, y, z) : turquoiseGlaze(x, y, z), isGoldRib ? 'brass' : 'glaze');
          }
        }
      }
    }
    // Stacked gleaming desert brass orb-and-spire finial peaking cleanly at y = 143 (144 vox = 7.20m!)
    g.box(tx - 2, 132, cz - 2, tx + 2, 135, cz + 2, desertBrass, 'brass');
    g.ellipsoid(tx, 136, cz, 2.8, 2.5, 2.8, desertBrass, 'brass');
    g.ellipsoid(tx, 140, cz, 1.8, 1.8, 1.8, desertBrass, 'brass');
    g.box(tx - 1, 138, cz - 1, tx + 1, 143, cz + 1, desertBrass, 'brass');
  }

  // 6. Four Glowing Brass Filigree Gate Lanterns + Outer Caravan Brazier Columns
  for (const dirZ of [-1, 1]) {
    const zFace = dirZ > 0 ? cz + 22 : cz - 23;
    drawBrassGateLantern(g, cx - 34, 42, zFace, dirZ, darkIron, desertBrass, amberGlass, lampGlow);
    drawBrassGateLantern(g, cx + 33, 42, zFace, dirZ, darkIron, desertBrass, amberGlass, lampGlow);
  }
  // Twin low carved sandstone oasis lantern pedestals flanking front approach (+Z)
  for (const px of [cx - 32, cx + 31]) {
    const pz = cz + 38;
    g.box(px - 4, 1, pz - 4, px + 4, 4, pz + 4, terracottaBase, 'stone');
    g.box(px - 3, 5, pz - 3, px + 3, 18, pz + 3, sandstoneXY, 'ashlar');
    g.box(px - 4, 19, pz - 4, px + 4, 20, pz + 4, desertBrass, 'brass');
    g.box(px - 3, 21, pz - 3, px + 3, 27, pz + 3, amberGlass, 'glass');
    g.box(px - 2, 22, pz - 2, px + 2, 26, pz + 2, lampGlow, 'emissive_rune');
    g.ellipsoid(px, 29, pz, 4.0, 2.0, 4.0, desertBrass, 'brass');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_caravan_road`,
      minX: -1.55,
      maxX: 1.55,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_bridge_battlement`,
      minX: -1.95,
      maxX: 1.95,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 4.45,
      bottomY: 4.3,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_turret_deck`,
      minX: -4.1,
      maxX: -1.7,
      minZ: -1.25,
      maxZ: 1.25,
      topY: 4.95,
      bottomY: 4.85,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_turret_deck`,
      minX: 1.7,
      maxX: 4.1,
      minZ: -1.25,
      maxZ: 1.25,
      topY: 4.95,
      bottomY: 4.85,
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
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.stats && typeof handle.stats === 'object' && Object.isExtensible(handle.stats)) {
    handle.stats.rawPruned = prunedCount;
  }
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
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
  name: '赭石绿洲商道城门',
  nameEn: 'Desert Ochre Oasis City Gate',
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
