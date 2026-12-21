/**
 * @file src/content/packs/furnishings/at4_03_expedition_two_wheel_cart.js
 * Stage 2 Atomic Asset Session 4 AT4-03 #6: `c11_trp_expedition_two_wheel_cart` (远征双轮补车).
 * Expedition two-wheeled hand/draft supply cart (`VS = 0.02`, grounded cleanly at `minY = 0`)
 * featuring twin large iron-tired spoked wooden wheels, a heavy iron-strapped timber axle, twin
 * forward pull shafts with grounded front prop legs, a slatted oak cargo bed with removable rear
 * tailgate and open interior cargo bay aligned to `expedition_cart_cargo`, forged-iron corner
 * reinforcements, coiled expedition rope, and hanging rainproof canvas side curtains
 * (`clothParts >= 2`, `pin: 'top'`), with zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_trp_expedition_two_wheel_cart';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 84;
const H = 64;
const D = 116;

export const spec = Object.freeze({
  id: entryId,
  name: '远征双轮补车',
  category: 'prop',
  voxelSizeMeters: VS,
  signals: Object.freeze(['cargo']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'cargo_cart',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_trp_expedition_two_wheel_cart_cargo',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.32 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec({
  id: 'expedition_cart_cargo',
  kind: 'cargo',
  socket: 'sock_c11_trp_expedition_two_wheel_cart_cargo',
  at: [0, 0.54, 0],
  clearanceM: [0.92, 0.72, 1.24],
  accepts: ['supply_crate', 'camp_pack', 'water_cask', 'provisions_sack'],
});

function cartPlanks(baseHex, darkHex) {
  const hi = shadeColorHex(baseHex, 1.07);
  return (x, y, z) => {
    const plank = ((x >> 2) + (z >> 3)) & 1;
    if ((z & 3) === 0 && (y & 3) === 0) return darkHex;
    return plank ? baseHex : hi;
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

export function build(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // Expedition Supply Cart Palette (2 voxel materials: default oak/hemp + forged_metal iron/brass)
  const OAK_MID = 0x735234;
  const OAK_DARK = 0x4f3621;
  const OAK_LIGHT = 0x8c6743;
  const ROPE_HEMP = 0xa89268;
  const IRON_FORGED = 0x333840;
  const IRON_DARK = 0x24282e;
  const BRASS_PIN = 0xb89344;

  const wood = cartPlanks(OAK_MID, OAK_DARK);

  const MIDX = 42;
  const WHEEL_CZ = 44;
  const WHEEL_CY = 20;
  const WHEEL_R = 20; // Diameter = 0.80m, touches gy = 0 cleanly!
  const BOX_X0 = 21;
  const BOX_X1 = 63;
  const BOX_Z0 = 14;
  const BOX_Z1 = 74;
  const BED_Y = 26;   // 0.54m cargo bed floor (aligned to expedition_cart_cargo)

  // =========================================================================
  // 1. TWIN LARGE IRON-TIRED SPOKED WOODEN WHEELS (grounded cleanly at gy = 0)
  // =========================================================================
  for (const wx of [14, 68]) {
    for (let dy = -WHEEL_R; dy <= WHEEL_R; dy += 1) {
      for (let dz = -WHEEL_R; dz <= WHEEL_R; dz += 1) {
        const r2 = dy * dy + dz * dz;
        if (r2 > WHEEL_R * WHEEL_R + 4) continue;
        const r = Math.sqrt(r2);
        const isTire = r >= WHEEL_R - 1.4;
        const isFelloe = r >= WHEEL_R - 3.6 && r < WHEEL_R - 1.4;
        const isHub = r <= 4.2;
        const isSpoke = !isTire && !isFelloe && !isHub && (
          Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1
        );
        if (!isTire && !isFelloe && !isHub && !isSpoke) continue;
        const xSpan = isHub ? [-1, 0, 1, 2, 3] : [0, 1, 2];
        for (const dx of xSpan) {
          const isHubBand = isHub && (dx === -1 || dx === 3);
          const hex = isTire ? IRON_FORGED : isHubBand ? IRON_DARK : isHub ? OAK_DARK : isFelloe ? OAK_MID : OAK_LIGHT;
          const mat = (isTire || isHubBand) ? 'forged_metal' : undefined;
          g.set(wx + dx, WHEEL_CY + dy, WHEEL_CZ + dz, hex, mat);
        }
      }
    }
    // Brass axle linchpin cap on outer wheel hub
    const outerX = wx < MIDX ? wx - 2 : wx + 4;
    g.set(outerX, WHEEL_CY, WHEEL_CZ, BRASS_PIN, 'forged_metal');
    g.set(outerX, WHEEL_CY + 1, WHEEL_CZ, BRASS_PIN, 'forged_metal');
  }

  // =========================================================================
  // 2. HEAVY IRON-STRAPPED TIMBER AXLE, FORWARD PULL SHAFTS & GROUNDED PROP LEGS
  // =========================================================================
  // Main timber axle spanning between wheels (y = 19..22, z = 42..46)
  for (let x = 13; x <= 71; x += 1) {
    const isAxleEnd = x <= 18 || x >= 66;
    const isStrap = x === 24 || x === 42 || x === 60;
    for (let y = 19; y <= 22; y += 1) {
      for (let z = WHEEL_CZ - 2; z <= WHEEL_CZ + 2; z += 1) {
        if (isAxleEnd && (y === 19 || y === 22 || z === WHEEL_CZ - 2 || z === WHEEL_CZ + 2)) continue;
        g.set(x, y, z, isAxleEnd || isStrap ? IRON_FORGED : OAK_DARK, isAxleEnd || isStrap ? 'forged_metal' : undefined);
      }
    }
  }
  // Twin long forward-extending oak pull shafts (z = BOX_Z0..102, y = 22..24)
  for (const sx of [25, 57]) {
    for (let z = BOX_Z0; z <= 102; z += 1) {
      for (let y = 22; y <= 24; y += 1) {
        for (let dx = 0; dx <= 2; dx += 1) {
          const isTipRing = z >= 100;
          g.set(sx + dx, y, z, isTipRing ? IRON_FORGED : OAK_DARK, isTipRing ? 'forged_metal' : undefined);
        }
      }
    }
    // Grounded front wooden prop legs with iron shoes (z = 79..81, gy = 0..22)
    for (let y = 0; y <= 22; y += 1) {
      const isShoe = y <= 2;
      for (let dz = 0; dz <= 2; dz += 1) {
        for (let dx = 0; dx <= 2; dx += 1) {
          g.set(sx + dx, y, 79 + dz, isShoe ? IRON_FORGED : OAK_DARK, isShoe ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Front shaft spreader crossbar at z = 80 & z = 96
  for (const cz of [80, 96]) {
    for (let x = 25; x <= 59; x += 1) {
      g.set(x, 23, cz, OAK_MID);
      g.set(x, 24, cz, OAK_DARK);
    }
  }

  // =========================================================================
  // 3. SLATTED OAK CARGO BOX, OPEN INTERIOR BAY & REMOVABLE REAR TAILGATE
  // =========================================================================
  // Cargo bed floor planks (x = BOX_X0..BOX_X1, z = BOX_Z0..BOX_Z1, y = 25..26 -> 0.54m)
  for (let z = BOX_Z0; z <= BOX_Z1; z += 1) {
    for (let x = BOX_X0; x <= BOX_X1; x += 1) {
      g.set(x, BED_Y - 1, z, OAK_DARK);
      g.set(x, BED_Y, z, wood(x, BED_Y, z));
    }
  }
  // Vertical corner & mid-side oak stanchion posts (y = 26..46)
  for (const pz of [BOX_Z0, BOX_Z0 + 20, BOX_Z1 - 20, BOX_Z1]) {
    for (const px of [BOX_X0, BOX_X1]) {
      for (let y = BED_Y; y <= 46; y += 1) {
        const isCornerIron = (pz === BOX_Z0 || pz === BOX_Z1) && (y <= BED_Y + 3 || y >= 43);
        for (let dx = 0; dx <= 1; dx += 1) {
          for (let dz = 0; dz <= 1; dz += 1) {
            const x = px === BOX_X0 ? px + dx : px - dx;
            const z = pz === BOX_Z0 ? pz + dz : pz - dz;
            g.set(x, y, z, isCornerIron ? IRON_FORGED : OAK_DARK, isCornerIron ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }
  // Slatted oak side cargo rails (3 horizontal plank courses leaving crisp slatted gaps)
  for (const [ry0, ry1] of [[28, 32], [35, 39], [42, 45]]) {
    for (let y = ry0; y <= ry1; y += 1) {
      for (let z = BOX_Z0 + 1; z <= BOX_Z1 - 1; z += 1) {
        g.set(BOX_X0, y, z, wood(BOX_X0, y, z));
        g.set(BOX_X0 + 1, y, z, OAK_DARK);
        g.set(BOX_X1, y, z, wood(BOX_X1, y, z));
        g.set(BOX_X1 - 1, y, z, OAK_DARK);
      }
    }
  }
  // Front solid bulkhead (z = BOX_Z1) & removable rear slatted tailgate (z = BOX_Z0) with iron drop-pins
  for (let y = BED_Y + 1; y <= 45; y += 1) {
    for (let x = BOX_X0 + 2; x <= BOX_X1 - 2; x += 1) {
      g.set(x, y, BOX_Z1, wood(x, y, BOX_Z1));
      g.set(x, y, BOX_Z1 - 1, OAK_DARK);
      if (y <= 40 && (y <= 32 || y >= 35)) {
        g.set(x, y, BOX_Z0, wood(x, y, BOX_Z0));
        g.set(x, y, BOX_Z0 + 1, OAK_DARK);
      }
    }
  }
  // Rear tailgate iron drop-pins & straps
  for (const tx of [BOX_X0 + 3, BOX_X1 - 3]) {
    for (let y = BED_Y + 2; y <= 42; y += 1) {
      g.set(tx, y, BOX_Z0 - 1, y >= 41 ? BRASS_PIN : IRON_FORGED, 'forged_metal');
    }
  }

  // Arched wood/iron rain-canopy side bows rising at front & rear corners (y = 46..54)
  for (const bz of [BOX_Z0 + 2, BOX_Z1 - 2]) {
    for (let y = 46; y <= 52; y += 1) {
      g.set(BOX_X0, y, bz, IRON_FORGED, 'forged_metal');
      g.set(BOX_X1, y, bz, IRON_FORGED, 'forged_metal');
    }
    for (let x = BOX_X0; x <= BOX_X1; x += 1) {
      const dx = Math.abs(x - MIDX);
      const archY = 54 - Math.floor((dx * dx) / 180);
      g.set(x, archY, bz, IRON_FORGED, 'forged_metal');
    }
  }
  // Side longitudinal canvas-curtain iron rails (x = BOX_X0-1 & BOX_X1+1, y = 45)
  for (let z = BOX_Z0 + 4; z <= BOX_Z1 - 4; z += 1) {
    g.set(BOX_X0 - 1, 45, z, IRON_FORGED, 'forged_metal');
    g.set(BOX_X1 + 1, 45, z, IRON_FORGED, 'forged_metal');
  }

  // Fine detail props (coiled expedition hemp rope & exterior iron hooks) gated on detail
  if (detail) {
    // Coiled expedition hemp rope strapped to exterior front bulkhead (z = BOX_Z1+1..BOX_Z1+2)
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 18 && d2 >= 5) {
          g.set(MIDX - 10 + dx, 36 + dy, BOX_Z1 + 1, ROPE_HEMP);
          g.set(MIDX - 10 + dx, 36 + dy, BOX_Z1 + 2, ROPE_HEMP);
        }
      }
    }
    // Iron lashing tie-rings along side rails
    for (const rz of [BOX_Z0 + 12, WHEEL_CZ, BOX_Z1 - 12]) {
      g.set(BOX_X0 - 1, 34, rz, BRASS_PIN, 'forged_metal');
      g.set(BOX_X1 + 1, 34, rz, BRASS_PIN, 'forged_metal');
    }
  }

  // =========================================================================
  // 4. HANGING RAINPROOF CANVAS SIDE CURTAINS & REAR FLAP (3 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Left rainproof canvas cargo curtain draped along left side rail
    Object.freeze({
      position: Object.freeze([toX(BOX_X0 - 1.4), toY(36.0), toZ((BOX_Z0 + BOX_Z1) * 0.5)]),
      size: Object.freeze([+(44 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8c8168,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.3,
    }),
    // Right rainproof canvas cargo curtain draped along right side rail
    Object.freeze({
      position: Object.freeze([toX(BOX_X1 + 1.4), toY(36.0), toZ((BOX_Z0 + BOX_Z1) * 0.5)]),
      size: Object.freeze([+(44 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8c8168,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.4,
    }),
    // Rear weatherproof tarp valence hanging from rear canopy bow
    Object.freeze({
      position: Object.freeze([toX(MIDX), toY(45.5), toZ(BOX_Z0 + 1.0)]),
      size: Object.freeze([+(32 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      tint: 0x6b624f,
      pin: 'top',
      amplitude: 0.03,
      phase: 2.2,
    }),
  ]);

  const h = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    clothParts,
    kineticParts: Object.freeze([]),
  });
  h.groundOffsetY = 0;
  return h;
}

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
