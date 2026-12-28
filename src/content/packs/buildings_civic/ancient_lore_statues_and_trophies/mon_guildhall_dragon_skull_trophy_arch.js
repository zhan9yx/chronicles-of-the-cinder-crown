/**
 * @file src/content/packs/buildings_civic/ancient_lore_statues_and_trophies/mon_guildhall_dragon_skull_trophy_arch.js
 * Adventurer Guild Dragon Skull Trophy Arch (`pilot_port_hydro_megacity` / Freeport Guildhall).
 *
 * Sculpted at VS = 0.04m (~4.2m W x 2.4m D x 4.2m H):
 * - Grand heavy-timber & forged-iron guildhall gallery frame rising from stepped ashlar piers
 *   joined by a low ceremonial threshold dais, diagonal curved knee braces, forged iron straps,
 *   flanking torch sconces, and a gilded brass compass-crest crowning the arched lintel.
 * - Massive bleached ancient bone horned wyvern skull mounted proud forward (+Z) in iron cradle
 *   clamps: broad cranium, jagged brow & cheek ridges, deep dark sockets housing glowing
 *   ruby/amber eye-braziers, flared nasal cavities, roaring hinged jaw with sharp curved bone
 *   fangs, and monumental backward-upward sweeping ridged horns (>= 2 vox thick for LOD1!).
 * - Draped deep crimson velvet victory banner (`fabric`, RGB <= 0xf0) with gold swallowtail hem,
 *   framed by two grand crossed forged-steel slayer greatswords mounted across the gallery arch
 *   above a bronze trophy nameplate pedestal.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static water.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mon_guildhall_dragon_skull_trophy_arch';
export const VOXEL_SIZE_METERS = 0.04;
export const POLITY_ID = 'kingdom_greyharbor_south';

export const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 101) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 255) * mul), 0, 255);
  const g = clamp(Math.round(((hex >>> 8) & 255) * mul), 0, 255);
  const b = clamp(Math.round((hex & 255) * mul), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function makeHelpers(g) {
  const set = (x, y, z, col, mat, t = 0) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, evalCol(col, ix, iy, iz, t), mat);
  };
  const clear = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.clear(ix, iy, iz);
  };
  const box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const ax = Math.max(0, Math.round(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
    const ay = Math.max(0, Math.round(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
    const az = Math.max(0, Math.round(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        for (let x = ax; x <= bx; x += 1) {
          g.set(x, y, z, evalCol(col, x, y, z), mat);
        }
      }
    }
  };
  const ellip = (cx, cy, cz, rx, ry, rz, col, mat) => {
    const ix = Math.ceil(rx + 0.5);
    const iy = Math.ceil(ry + 0.5);
    const iz = Math.ceil(rz + 0.5);
    const arx = Math.max(0.5, rx);
    const ary = Math.max(0.5, ry);
    const arz = Math.max(0.5, rz);
    for (let dy = -iy; dy <= iy; dy += 1) {
      for (let dz = -iz; dz <= iz; dz += 1) {
        for (let dx = -ix; dx <= ix; dx += 1) {
          if ((dx * dx) / (arx * arx) + (dy * dy) / (ary * ary) + (dz * dz) / (arz * arz) <= 1.0) {
            set(cx + dx, cy + dy, cz + dz, col, mat);
          }
        }
      }
    }
  };
  const beam = (p0, p1, r0, r1, col, mat) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2.0));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = lerp(r0, r1, t);
      const cur = [Math.round(px), Math.round(py), Math.round(pz)];
      if (prev && r < 1.35) {
        let [qx, qy, qz] = prev;
        while (qx !== cur[0] || qy !== cur[1] || qz !== cur[2]) {
          if (qx !== cur[0]) qx += Math.sign(cur[0] - qx);
          else if (qy !== cur[1]) qy += Math.sign(cur[1] - qy);
          else if (qz !== cur[2]) qz += Math.sign(cur[2] - qz);
          set(qx, qy, qz, col, mat, t);
        }
      }
      if (r <= 0.6) {
        set(cur[0], cur[1], cur[2], col, mat, t);
      } else {
        const ir = Math.ceil(r + 0.3);
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            for (let ox = -ir; ox <= ir; ox += 1) {
              if (Math.hypot(ox, oy, oz) <= r + 0.14) set(cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat, t);
            }
          }
        }
      }
      prev = cur;
    }
  };
  const polyline = (pts, col, mat) => {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      beam([a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], col, mat);
    }
  };
  return { set, clear, box, ellip, beam, polyline };
}

function buildGrid() {
  const dimX = 114;
  const dimY = 112;
  const dimZ = 68;
  const cx = 57;
  const cz = 22; // Gallery wall sits back so massive wyvern skull projects forward (+Z) inside 2.4m depth!

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, clear, box, ellip, beam, polyline } = makeHelpers(g);

  // Canonical material palettes
  const oakXY = paint('timber', 0x5d3d24, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 });
  const oakZY = paint('timber', 0x52351f, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.08 });
  const oakDark = paint('timber', 0x3b2617, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const endOak = paint('endgrain', 0x9b7047, { variance: 0.07 });
  const stoneXY = paint('ashlar', 0x625e57, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 });
  const stoneXZ = paint('ashlar', 0x736f67, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 });
  const iron = paint('metal', 0x343840, { variance: 0.07 });
  const ironDark = paint('metal', 0x202328, { variance: 0.06 });
  const steelBlade = paint('metal', 0xb4bfcc, { variance: 0.05 });
  const steelEdge = paint('metal', 0xd6dfe8, { variance: 0.04 });
  const brass = paint('metal', 0xc89a3c, { variance: 0.06 });
  const brassBright = paint('metal', 0xe2ba58, { variance: 0.05 });
  const velvetCrimson = paint('silk', 0x961c26, { variance: 0.06 });
  const velvetDeep = paint('silk', 0x6c1118, { variance: 0.06 });
  const boneIvory = (x, y, z) => {
    const grain = Math.sin(x * 0.24 + y * 0.12 - z * 0.19) * 0.05;
    const base = mixHex(0xd4c8ae, 0xe8e0cd, 0.55 + (hash3(x, y, z, 43) - 0.5) * 0.5);
    return shadeHex(base, 0.98 + grain);
  };
  const boneDark = (x, y, z) => shadeHex(0xa89b81, 0.92 + hash3(x, y, z, 59) * 0.14);
  const hornCol = (x, y, z, t = 0) => shadeHex(mixHex(0xc8baa0, 0x453a30, clamp(t * 1.15, 0, 1)), 0.94 + hash3(x, y, z, 71) * 0.12);
  const fangIvory = (x, y, z) => shadeHex(0xeee8d8, 0.96 + hash3(x, y, z, 83) * 0.06);
  const rubyEmber = (x, y, z) => {
    const n = hash3(x, y, z, 97);
    if (n > 0.72) return 0xffcc48;
    if (n > 0.35) return 0xff461c;
    return 0xc91a16;
  };
  const torchGlow = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9e2c : 0xffd668;

  // =========================================================================
  // 1. Grand Timber-and-Iron Guild Gallery Frame & Dais (y = 0..104)
  // =========================================================================
  // Stepped ceremonial ashlar stone dais threshold spanning entire arch width (y = 0..5)
  box(cx - 52, 0, cz - 14, cx + 52, 2, cz + 26, stoneXZ, 'stone');
  box(cx - 48, 3, cz - 12, cx + 48, 5, cz + 21, stoneXZ, 'ashlar');

  // Twin heavy ashlar & iron-banded side plinth piers (y = 6..18)
  for (const sx of [-1, 1]) {
    const px = cx + sx * 40;
    box(px - 10, 3, cz - 11, px + 10, 16, cz + 14, stoneXY, 'ashlar');
    box(px - 11, 17, cz - 12, px + 11, 18, cz + 15, brass, 'brass');
    // Heavy oak gallery pillar rising to arch beam (y = 19..86)
    box(px - 7, 19, cz - 8, px + 7, 86, cz + 9, (x, y, z) => (
      Math.abs(x - px) === 7 ? oakZY(x, y, z) : oakXY(x, y, z)
    ), 'timber');
    // Exposing dark-oak corner bevel trim + heavy forged black-iron reinforcing collars
    for (const cy of [24, 42, 60, 78]) {
      box(px - 8, cy, cz - 9, px + 8, cy + 3, cz + 10, ironDark, 'iron');
      box(px - 8, cy + 1, cz + 10, px + 8, cy + 2, cz + 11, brass, 'brass');
    }
    // Outer wall-mounted forged-iron guild torch sconces
    const tx = px + sx * 10;
    beam([px + sx * 7, 46, cz + 4], [tx, 50, cz + 7], 1.5, 1.4, ironDark, 'iron');
    box(tx - 2, 50, cz + 5, tx + 2, 53, cz + 9, ironDark, 'iron');
    ellip(tx, 56, cz + 7, 2.2, 3.5, 2.2, torchGlow, 'emissive_rune');
    // Pier endgrain timber finial caps above eaves
    box(px - 8, 87, cz - 9, px + 8, 92, cz + 10, endOak, 'endgrain');
    box(px - 6, 93, cz - 7, px + 6, 96, cz + 8, ironDark, 'iron');
    ellip(px, 99, cz + 1, 3.2, 3.4, 3.2, brassBright, 'brass');
  }

  // Sweeping heavy arched timber lintel beam crowning the trophy gallery (y = 78..97)
  for (let dx = -47; dx <= 47; dx += 1) {
    const u = dx / 47;
    const archRise = Math.round(Math.cos(u * Math.PI * 0.5) * 9);
    const botY = 78 + Math.round(Math.cos(u * Math.PI * 0.5) * 5);
    const topY = 89 + archRise;
    box(cx + dx, botY, cz - 9, cx + dx, topY, cz + 11, oakXY, 'timber');
    // Molded dark-iron upper arch coping + gilded inner arch molding
    box(cx + dx, topY + 1, cz - 10, cx + dx, topY + 2, cz + 12, ironDark, 'iron');
    box(cx + dx, botY - 1, cz - 8, cx + dx, botY, cz + 11, brass, 'brass');
  }
  // Curved diagonal knee braces reinforcing pillar-to-lintel corners
  for (const sx of [-1, 1]) {
    beam([cx + sx * 33, 62, cz], [cx + sx * 18, 81, cz], 3.2, 3.2, oakDark, 'timber');
    beam([cx + sx * 33, 64, cz + 5], [cx + sx * 19, 82, cz + 5], 1.6, 1.6, ironDark, 'iron');
  }

  // Centerpiece Gilded Brass Adventurer Guild Compass-Crest crowning arch peak!
  const crestY = 98;
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ellip(cx + Math.cos(a) * 6.5, crestY + Math.sin(a) * 5.2, cz + 11, 1.5, 1.5, 1.4, brassBright, 'brass');
  }
  beam([cx - 8, crestY, cz + 11], [cx + 8, crestY, cz + 11], 1.4, 1.4, steelEdge, 'forged_metal');
  beam([cx, crestY - 6, cz + 11], [cx, crestY + 6.5, cz + 11], 1.6, 1.4, brassBright, 'brass');
  ellip(cx, crestY, cz + 12, 2.4, 2.4, 1.4, rubyEmber, 'emissive_rune');

  // Heavy dark timber rear gallery backing panel framing banner & skull mount + rear X-bracing
  box(cx - 33, 18, cz - 7, cx + 33, 82, cz - 2, oakDark, 'timber');
  box(cx - 33, 14, cz - 9, cx + 33, 18, cz - 1, stoneXY, 'ashlar');
  // Architectural rear diagonal cross-braces & iron tie-bands for rich 360-degree plaza finish
  for (const sx of [-1, 1]) {
    beam([cx - sx * 32, 20, cz - 8], [cx + sx * 32, 79, cz - 8], 2.2, 2.2, oakXY, 'timber');
  }
  for (const ry of [36, 56, 74]) {
    box(cx - 33, ry, cz - 9, cx + 33, ry + 2, cz - 7, ironDark, 'iron');
    box(cx - 26, ry, cz - 10, cx - 22, ry + 2, cz - 9, brass, 'brass');
    box(cx + 22, ry, cz - 10, cx + 26, ry + 2, cz - 9, brass, 'brass');
  }
  box(cx - 3, 18, cz - 9, cx + 3, 80, cz - 7, oakXY, 'timber');
  ellip(cx, 50, cz - 9, 4.5, 4.5, 1.8, brass, 'brass');

  // Ceremonial low stone-and-brass Trophy Nameplate Pedestal centered cleanly on dais
  box(cx - 12, 6, cz + 8, cx + 12, 13, cz + 15, stoneXY, 'ashlar');
  box(cx - 13, 14, cz + 7, cx + 13, 16, cz + 16, brass, 'brass');
  box(cx - 9, 10, cz + 16, cx + 9, 13, cz + 16, brassBright, 'brass');

  // =========================================================================
  // 2. Draped Crimson Velvet Victory Banner & Mounted Crossed Greatswords
  // =========================================================================
  // Brass hanger rod spanning inner pillars
  box(cx - 33, 74, cz + 1, cx + 33, 76, cz + 3, brass, 'brass');
  // Rich fluted crimson velvet banner (RGB <= 0xf0) with gold swallowtail trim
  for (let y = 19; y <= 73; y += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      if (y < 29 && Math.abs(dx) < (29 - y) * 2.1) continue;
      const flute = Math.round(Math.sin(dx * 0.36) * 1.1);
      const isBorder = Math.abs(dx) >= 22 || (y < 31 && Math.abs(dx) <= (31 - y) * 2.1);
      const isChevron = Math.abs(Math.abs(dx) - (y - 26) * 0.52) < 1.6 && y >= 28 && y <= 58;
      const col = (isBorder || isChevron) ? brassBright : (flute < 0 ? velvetDeep : velvetCrimson);
      const mat = isBorder ? 'brass' : 'fabric';
      set(cx + dx, y, cz + 1 + flute, col, mat);
      set(cx + dx, y, cz + flute, velvetDeep, 'fabric');
      set(cx + dx, y, cz - 1, velvetDeep, 'fabric');
    }
  }

  // Two Grand Crossed Silver-Steel Slayer Greatswords mounted cleanly across the gallery!
  for (const sx of [-1, 1]) {
    const hilt = [cx - sx * 29, 25, cz + 6];
    const tip = [cx + sx * 29, 71, cz + 5];
    const guardC = [cx - sx * 22, 31, cz + 6];
    // Pommel, grip & sweeping brass quillons
    ellip(hilt[0] - sx * 2, hilt[1] - 1.5, hilt[2], 2.2, 2.2, 2.0, brassBright, 'brass');
    beam(hilt, guardC, 1.4, 1.4, ironDark, 'iron');
    beam([guardC[0] - sx * 4, guardC[1] + 5, cz + 6], [guardC[0] + sx * 4, guardC[1] - 5, cz + 6], 1.5, 1.3, brassBright, 'brass');
    // Broad gleaming forged-steel greatsword blade (thick for LOD1 survival!)
    beam(guardC, tip, 2.3, 1.25, steelEdge, 'forged_metal');
    // Anchor hilt/mid-blade firmly into timber wall behind via iron trophy clamps
    beam(guardC, [guardC[0], guardC[1], cz - 1], 1.6, 1.6, ironDark, 'iron');
    const midX = lerp(guardC[0], tip[0], 0.52);
    const midY = lerp(guardC[1], tip[1], 0.52);
    beam([midX, midY, cz + 5], [midX, midY, cz - 1], 1.6, 1.6, ironDark, 'iron');
  }

  // =========================================================================
  // 3. Massive Bleached Horned Wyvern Skull with Glowing Ruby/Amber Eye-Braziers
  //    Mounted boldly forward (+Z = cz + 6 .. cz + 42, y = 44..102)
  // =========================================================================
  // Heavy black-iron trophy mounting cradle bolted straight into the timber backing beam!
  box(cx - 12, 54, cz - 2, cx + 12, 74, cz + 9, ironDark, 'iron');
  box(cx - 10, 56, cz + 9, cx + 10, 72, cz + 12, iron, 'iron');

  // Broad Sculpted Wyvern Cranium (cz + 8 .. cz + 24, y = 58..82)
  ellip(cx, 70, cz + 15, 13.5, 11.2, 10.5, boneIvory, 'ashlar');
  // Prominent flaring cheekbones (zygomatic arches)
  for (const sx of [-1, 1]) {
    beam([cx + sx * 9, 64, cz + 14], [cx + sx * 15, 62, cz + 23], 3.6, 3.0, boneIvory, 'ashlar');
    beam([cx + sx * 14, 62, cz + 22], [cx + sx * 9, 60, cz + 30], 2.8, 2.2, boneDark, 'ashlar');
    // Fierce spiky brow ridge overhanging eye socket
    beam([cx + sx * 5, 76, cz + 17], [cx + sx * 13, 74, cz + 25], 2.8, 1.8, boneIvory, 'ashlar');
  }
  // Raised jagged skull crest ridge down midline
  beam([cx, 81, cz + 11], [cx, 72, cz + 31], 3.2, 1.8, boneIvory, 'ashlar');
  for (let i = 0; i < 4; i += 1) {
    beam([cx, 80 - i * 2.2, cz + 13 + i * 4.5], [cx, 85 - i * 2.2, cz + 10 + i * 4.5], 1.8, 1.1, boneDark, 'ashlar');
  }

  // Long Tapering Wyvern Upper Snout & Nasal Ridges (cz + 22 .. cz + 42)
  beam([cx, 66, cz + 21], [cx, 62, cz + 39], 9.2, 5.2, boneIvory, 'ashlar');
  // Flatten snout underside slightly & carve dark hollow nostrils
  box(cx - 5, 59, cz + 34, cx + 5, 61, cz + 41, boneDark, 'ashlar');
  clear(cx - 2, 63, cz + 39);
  clear(cx + 2, 63, cz + 39);
  // Horned nasal bone spike crowning tip of wyvern snout!
  beam([cx, 65, cz + 37], [cx, 73, cz + 41], 2.2, 1.1, boneIvory, 'ashlar');

  // Deep Dark Orbital Eye-Sockets housing Glowing Ruby/Amber Eye-Braziers!
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 9;
    const ey = 69.5;
    const ez = cz + 21;
    // Hollow dark socket backing
    ellip(ex, ey, ez, 4.2, 4.0, 3.8, ironDark, 'iron');
    // Glowing blazing ruby/amber brazier ember core (2+ vox thick so LOD1 burns brightly!)
    ellip(ex + sx * 1.2, ey, ez + 1.8, 2.8, 2.6, 2.5, rubyEmber, 'emissive_rune');
    // Forged-iron eye brazier rim claw accents
    box(ex - 2, ey - 3, ez + 3, ex + 2, ey - 2, ez + 4, brass, 'brass');
  }

  // Roaring Slightly-Hinged Wyvern Lower Mandible (supported cleanly via iron trophy brackets!)
  for (const sx of [-1, 1]) {
    beam([cx + sx * 10, 56, cz + 13], [cx + sx * 8, 50, cz + 24], 2.8, 2.4, boneDark, 'ashlar');
    beam([cx + sx * 8, 50, cz + 24], [cx + sx * 2.5, 48, cz + 37], 2.4, 2.0, boneIvory, 'ashlar');
    // Heavy black-iron jaw hanger bracket securing mandible solidly into cradle
    beam([cx + sx * 10, 56, cz + 12], [cx + sx * 10, 56, cz + 7], 2.0, 2.0, ironDark, 'iron');
    // Upper jaw jagged fang row pointing downward
    for (let i = 0; i < 4; i += 1) {
      const fx = cx + sx * lerp(7.0, 3.2, i / 3);
      const fz = cz + 25 + i * 3.8;
      beam([fx, 61, fz], [fx, 56.5 + (i % 2) * 1.5, fz + 0.5], 1.25, 0.85, fangIvory, 'ashlar');
    }
    // Lower jaw roaring fangs pointing upward
    for (let i = 0; i < 3; i += 1) {
      const fx = cx + sx * lerp(6.2, 3.0, i / 2);
      const fz = cz + 26 + i * 4.2;
      beam([fx, 51, fz], [fx, 55.5, fz + 0.3], 1.2, 0.85, fangIvory, 'ashlar');
    }
  }
  ellip(cx, 48, cz + 37, 3.2, 2.0, 2.4, boneIvory, 'ashlar'); // Symphysis chin bone

  // Monumental Sweeping Ridged Wyvern Horns curving boldly IN FRONT of the arch frame!
  // (r = 3.5 -> 1.5 ensures dramatic full-horn silhouette at BOTH LOD0 & LOD1!)
  for (const sx of [-1, 1]) {
    const hornPts = [
      [cx + sx * 9, 75, cz + 14, 3.5],
      [cx + sx * 20, 81, cz + 17, 3.1],
      [cx + sx * 33, 87, cz + 18, 2.6],
      [cx + sx * 45, 95, cz + 19, 2.1],
      [cx + sx * 51, 105, cz + 22, 1.5],
    ];
    polyline(hornPts, hornCol, 'ashlar');
    // Trophy gilded bronze victory rings riveted around base & mid-curve of each horn
    ellip(cx + sx * 15, 78, cz + 15.5, 2.9, 3.8, 3.8, brassBright, 'brass');
    ellip(cx + sx * 26, 84, cz + 17.5, 2.5, 3.3, 3.3, iron, 'iron');
    // Secondary swept lower brow-horn spur framing cheekbones
    beam([cx + sx * 13, 72, cz + 15], [cx + sx * 25, 69, cz + 17], 2.2, 1.4, hornCol, 'ashlar');
    // Anchor horn base firmly back into the heavy timber arch beam via iron bracket
    beam([cx + sx * 20, 81, cz + 17], [cx + sx * 20, 81, cz + 9], 2.2, 2.2, ironDark, 'iron');
  }

  return g;
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const before = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupiedCells(g);
  const rawPruned = Math.max(0, typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? (before - after)));
  const handle = finish(entryId, g, ctx, {
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: after,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
  }
  return handle;
}

export const build = buildVisual;
export default { entryId, VOXEL_SIZE_METERS, POLITY_ID, MATERIAL_KEYS, buildVisual, build };
