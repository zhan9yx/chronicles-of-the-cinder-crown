/**
 * @file src/content/packs/settlement_layouts/biome_monster_nests_and_dens/nest_desert_dune_scorpion_burrow_mound.js
 * Desert Dune Scorpion Burrow Mound (`red_mesa` / `amber_canyon_badlands`, `T2_camp`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 5.60m x 3.80m x 5.40m tall):
 * - Sun-baked ochre sandstone & hardened-sand terraced burrow crater rising asymmetrically
 *   toward a wind-sculpted rear caprock fin at exact 3.80m height
 * - Deeply recessed dark burrow entrance facing +Z (`doorClearWidthM = 2.00m`) lined with
 *   shadowed canyon sandstone & radial clawed spoil-sand furrows (ZERO static fluids!)
 * - Bleached canyon rib-bones curving fiercely upward around the crater rim plus a
 *   sun-bleached horned canyon beast skull perched along the northern crest
 * - Shed glossy amber chitin-plate scorpion husks (`scale` + `glaze`): segmented abdominal
 *   tergites, curved hollow pincer shells & an arching articulated telson tail husk
 * - Broken caravan wagon planks, twisted iron straps, dented brass urn & dusty teal-and-cream
 *   tattered awning cloth wedged into the front-left dune shoulder
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'nest_desert_dune_scorpion_burrow_mound';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'soil',
  'plaster',
  'timber',
  'iron',
  'brass',
  'scale',
  'glaze',
  'fabric',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 131) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
          g.set(qx, qy, qz, typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn, matKey);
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

function drawCurvedBone(g, pts, boneFn) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const steps = 16;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      g.ellipsoid(x, y, z, r, r * 0.9, r * 1.15, boneFn, 'plaster');
    }
  }
}

function buildGrid() {
  const dimX = 124;
  const dimY = 84;
  const dimZ = 120;
  const cx = 62;
  const cz = 60;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Sun-baked ochre badlands palette + bleached ivory bones + glossy amber chitin husks + teal caravan rag
  const duneSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.24 + z * 0.12 + Math.sin(z * 0.08) * 1.2) * 0.5 + 0.5;
    return lerpColorHex(0xc88d4f, 0xe8bc7e, ripple);
  };
  const ochreStone = (x, y, z) => {
    const warp = Math.sin(x * 0.09 + z * 0.08) * 1.8;
    const band = Math.floor((y + warp) / 4) % 5;
    const palette = [0x9e5e32, 0xc07a3d, 0x804728, 0xd49656, 0xaa6734];
    const n = (hash2(x >> 1, z >> 1, 601 + band) - 0.5) * 0.08;
    return shadeColorHex(palette[band], 1 + n);
  };
  const capAshlar = (x, y, z) => shadeColorHex(ochreStone(x, y, z), 1.08);
  const burrowDark = (x, y, z) => lerpColorHex(0x231712, 0x3a251c, hash2(x, z, 607));
  const bleachedBone = (x, y, z) => lerpColorHex(0xd6cbb6, 0xf2ead9, Math.sin(x * 0.24 + y * 0.2) * 0.5 + 0.5);
  const chitinAmber = (x, y, z) => {
    const ridge = Math.sin(x * 0.4 + y * 0.35 + z * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x6e3010, 0xb85e1a, ridge);
  };
  const chitinGlaze = (x, y, z) => {
    const gleam = Math.sin(x * 0.3 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0xd67c22, 0xf5b342, gleam);
  };
  const cedarPlank = (x, y, z) => lerpColorHex(0x6e4f35, 0x997351, Math.sin(x * 0.42 + z * 0.3) * 0.5 + 0.5);
  const ironCol = paint('metal', 0x423d3a, { variance: 0.09 });
  const brassCol = paint('metal', 0xc99c3c, { variance: 0.08 });
  const tealCloth = (x, y, z) => ((Math.floor(x / 3) % 2 === 0) ? 0x2c7878 : 0xdccaa4);

  // ---------------------------------------------------------------------------
  // 1. Broad Hardened-Sand & Terraced Sandstone Burrow Crater (5.60m x 5.40m!)
  // ---------------------------------------------------------------------------
  const minX = cx - 56;
  const maxX = cx + 55;
  const minZ = cz - 54;
  const maxZ = cz + 53;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 53, dz / 51);
      const ang = Math.atan2(dz, dx);
      const lobe = Math.sin(ang * 4.0 + 0.6) * 0.07 + Math.cos(ang * 7.0) * 0.04;
      const keepCardinal = (Math.abs(dx) >= 51 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 49 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + lobe) continue;

      // Stepped terraced mesa-crater ring sloping down toward front (+Z) burrow hollow
      const ringBias = Math.exp(-Math.pow((nd - 0.56) / 0.28, 2));
      const northRise = dz < 0 ? clamp(-dz / 44, 0, 1) * 18 : 0;
      const rawH = 3.0 + ringBias * 14.0 + northRise * Math.pow(clamp(1 - nd * 0.65, 0, 1), 0.7);
      const terraced = Math.floor(rawH / 3) * 3 + Math.round(rawH % 3 * 0.5);
      const craterDip = (dz > 2 && nd < 0.42) ? Math.round((0.42 - nd) * 16) : 0;
      const h = Math.max(1, Math.min(44, terraced - craterDip));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const isRockTerrace = (y % 6 >= 4 && y >= 10) || (dz < -16 && nd < 0.78);
          const isDarkMouth = dz > -4 && dz < 28 && Math.abs(dx) < 20 && y <= 6;
          if (isDarkMouth) g.set(x, y, z, burrowDark(x, y, z), 'soil');
          else if (isRockTerrace) g.set(x, y, z, capAshlar(x, y, z), 'ashlar');
          else g.set(x, y, z, duneSand(x, y, z), 'sand');
        } else {
          g.set(x, y, z, (y < h - 3 && nd < 0.85) ? ochreStone(x, y, z) : duneSand(x, y, z), (y < h - 3 && nd < 0.85) ? 'stone' : 'sand');
        }
      }
    }
  }
  // Pin exact 5.60m x 5.40m cardinal sandstone toe anchors (2 vox thick!)
  g.box(minX, 0, cz - 3, minX + 4, 1, cz + 3, ochreStone, 'stone');
  g.box(maxX - 4, 0, cz - 3, maxX, 1, cz + 3, ochreStone, 'stone');
  g.box(cx - 3, 0, minZ, cx + 3, 1, minZ + 4, ochreStone, 'stone');
  g.box(cx - 3, 0, maxZ - 4, cx + 3, 1, maxZ, ochreStone, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Sculpted Ochre Sandstone Overhang Hood & Dark Recessed Burrow Entrance
  // ---------------------------------------------------------------------------
  const hoodCZ = cz - 14;
  for (let z = cz - 46; z <= cz + 14; z += 1) {
    for (let x = cx - 44; x <= cx + 44; x += 1) {
      const dx = x - cx;
      const dz = z - hoodCZ;
      const r = Math.hypot(dx / 42, dz / 30);
      const jag = Math.sin(dx * 0.14 + dz * 0.1) * 0.08;
      if (r > 1.0 + jag) continue;
      // Stepped sandstone brow crest leaning slightly forward over the burrow mouth!
      const rawTop = 58 * Math.pow(clamp(1 - Math.pow(r / (1.0 + jag), 1.75), 0, 1), 0.72) + Math.sin(dx * 0.18) * 2.5;
      const capStep = Math.floor(rawTop / 4) * 4 + (r < 0.45 ? 10 : 0);
      const top = Math.min(72, Math.round(capStep));
      if (top < 8) continue;
      for (let y = 6; y <= top; y += 1) {
        const isCap = y >= top - 3;
        g.set(x, y, z, isCap ? capAshlar(x, y, z) : ochreStone(x, y, z), isCap ? 'ashlar' : 'stone');
      }
    }
  }
  // Wind-carved stepped sandstone mesa fin cresting exact 3.80m (y = 75!) without turret bulb
  g.ellipsoid(cx - 2, 62, cz - 16, 23, 8.5, 13, ochreStone, 'stone');
  g.ellipsoid(cx - 2, 69, cz - 17, 19, 4.2, 9.5, capAshlar, 'ashlar');
  g.ellipsoid(cx - 1, 72.5, cz - 18, 13, 2.8, 6.2, capAshlar, 'ashlar');
  g.clearBox(0, 76, 0, dimX - 1, dimY - 1, dimZ - 1);

  // Side stepped ochre sandstone ledges flanking burrow cheeks
  for (const [bx, by, bz, rx, ry, rz] of [
    [cx - 32, 22, cz - 2, 13, 14, 12],
    [cx + 32, 20, cz - 4, 13, 13, 12],
    [cx - 26, 36, cz - 6, 11, 8, 10],
    [cx + 26, 35, cz - 8, 11, 8, 10],
    [cx - 42, 8, cz + 14, 10, 6.5, 8.5],
    [cx + 42, 7, cz + 18, 9.5, 6.0, 8.5],
  ]) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, ochreStone, 'stone');
    g.ellipsoid(bx, by + ry * 0.68, bz, rx * 0.72, 1.8, rz * 0.68, duneSand, 'sand');
  }

  // Carve wide deep dark horseshoe burrow entrance (+Z, thick 5-vox solid ochre back wall!)
  for (let z = hoodCZ - 10; z <= cz + 18; z += 1) {
    const tDepth = clamp((cz + 14 - z) / 24, 0, 1);
    const hw = 20 - tDepth * 4.5;
    const crown = 39 - tDepth * 8;
    for (let y = 3; y <= Math.ceil(crown); y += 1) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        const dx = (x - cx) / hw;
        const dy = Math.max(0, y - 16) / Math.max(8, crown - 16);
        if (y <= 16 || dx * dx + dy * dy <= 1.0) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Thick 3-vox obsidian-dark burrow lining (survives LOD1 downsample cleanly without rear bleed!)
  for (let z = hoodCZ - 13; z <= cz + 12; z += 1) {
    for (let y = 2; y <= 41; y += 1) {
      for (let x = cx - 22; x <= cx + 22; x += 1) {
        if (g.get(x, y, z) === 0) continue;
        // Never darken the exposed back slope exterior
        if (z < hoodCZ - 11 && g.get(x, y, z - 2) === 0) continue;
        let nearCav = false;
        for (let d = 1; d <= 3 && !nearCav; d += 1) {
          if (
            (z + d <= cz + 14 && g.get(x, y, z + d) === 0) ||
            (y + d <= 41 && g.get(x, y + d, z) === 0) ||
            (Math.abs(x + d - cx) <= 22 && g.get(x + d, y, z) === 0) ||
            (Math.abs(x - d - cx) <= 22 && g.get(x - d, y, z) === 0)
          ) {
            nearCav = true;
          }
        }
        if (nearCav) g.set(x, y, z, burrowDark(x, y, z), 'soil');
      }
    }
  }
  // Deep shadow-floor slab inside tunnel & sloping burrow apron
  g.ellipsoid(cx, 2, cz - 2, 17, 2.2, 22, burrowDark, 'soil');
  g.ellipsoid(cx, 2, cz + 14, 18, 2.2, 16, burrowDark, 'soil');

  // ---------------------------------------------------------------------------
  // 3. Bleached Canyon Rib-Bones Ringing the Crater & Horned Desert Skull
  // ---------------------------------------------------------------------------
  const ribs = [
    // West soaring rib arc
    [[cx - 32, 6, cz + 16, 2.6], [cx - 36, 24, cz + 12, 2.3], [cx - 30, 44, cz + 6, 1.9], [cx - 19, 57, cz + 2, 1.4]],
    // East soaring rib arc
    [[cx + 32, 6, cz + 16, 2.6], [cx + 36, 24, cz + 12, 2.3], [cx + 30, 44, cz + 6, 1.9], [cx + 19, 57, cz + 2, 1.4]],
    // Rear-west rib tine
    [[cx - 36, 10, cz - 14, 2.4], [cx - 41, 28, cz - 18, 2.0], [cx - 33, 46, cz - 22, 1.4]],
    // Rear-east rib tine
    [[cx + 36, 10, cz - 14, 2.4], [cx + 41, 28, cz - 18, 2.0], [cx + 33, 46, cz - 22, 1.4]],
    // Low front-left & front-right fang-like bleached ribs framing crater mouth
    [[cx - 28, 4, cz + 30, 2.0], [cx - 31, 18, cz + 29, 1.7], [cx - 24, 28, cz + 27, 1.25]],
    [[cx + 28, 4, cz + 30, 2.0], [cx + 31, 18, cz + 29, 1.7], [cx + 24, 28, cz + 27, 1.25]],
  ];
  for (const pts of ribs) drawCurvedBone(g, pts, bleachedBone);

  // Fierce sun-bleached horned canyon skull firmly anchored into overhanging sandstone lip!
  g.box(cx - 5, 38, cz - 4, cx + 5, 49, cz + 10, ochreStone, 'stone');
  g.ellipsoid(cx, 51, cz + 8, 5.2, 4.4, 5.2, bleachedBone, 'plaster');
  g.box(cx - 5, 52, cz + 10, cx + 5, 54, cz + 13, bleachedBone, 'plaster');
  g.box(cx - 4, 49, cz + 11, cx - 2, 51, cz + 13, 0x201815, 'stone');
  g.box(cx + 2, 49, cz + 11, cx + 4, 51, cz + 13, 0x201815, 'stone');
  drawLine6(g, cx, 50, cz + 11, cx, 42, cz + 15, bleachedBone, 'plaster', 2.2);
  g.box(cx - 1, 42, cz + 14, cx + 1, 43, cz + 16, 0x201815, 'stone');
  for (const s of [-1, 1]) {
    drawCurvedBone(g, [
      [cx + s * 4.5, 53, cz + 7, 1.8],
      [cx + s * 13, 56, cz + 8, 1.4],
      [cx + s * 19, 62, cz + 10, 0.95],
    ], bleachedBone);
  }

  // ---------------------------------------------------------------------------
  // 4. Shed Amber Chitin-Plate Scorpion Husks (`scale` + `glaze` highlights!)
  // ---------------------------------------------------------------------------
  // Main large shed carapace & segmented abdomen resting on east terrace (+X, +Z)
  const hx = cx + 22;
  const hz = cz + 34;
  for (let seg = 0; seg < 5; seg += 1) {
    const sx = hx - seg * 3.0;
    const sz = hz - seg * 2.2;
    const sy = 5.5 + Math.sin(seg * 0.5) * 1.4;
    const rx = 5.2 - seg * 0.45;
    const ry = 2.8 - seg * 0.2;
    const rz = 4.2 - seg * 0.3;
    g.ellipsoid(sx, sy, sz, rx, ry, rz, chitinAmber, 'scale');
    // Glossy translucent honey-gold ridge rim along dorsal tergite crest
    g.ellipsoid(sx, sy + ry * 0.68, sz, rx * 0.72, 1.1, rz * 0.55, chitinGlaze, 'glaze');
  }
  // Ground carapace pad firmly into sand terrace so zero slivers float
  g.box(hx - 14, 0, hz - 12, hx + 6, 4, hz + 5, duneSand, 'sand');

  // Sweeping articulated hollow amber telson tail husk curling fiercely upward!
  const tailPts = [
    [hx + 4, 6, hz - 1, 3.0],
    [hx + 11, 11, hz - 3, 2.5],
    [hx + 15, 19, hz - 4, 2.1],
    [hx + 13, 27, hz - 2, 1.7],
    [hx + 7, 32, hz + 1, 2.0], // Venom bulb aculeus base
    [hx + 2, 29, hz + 3, 1.0], // Curved stinger tip!
  ];
  for (let i = 0; i < tailPts.length - 1; i += 1) {
    const a = tailPts[i];
    const b = tailPts[i + 1];
    const steps = 12;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      const isBulb = i === 3 && s > 6;
      const isTip = i === 4;
      g.ellipsoid(px, py, pz, r, r, r, (isBulb || isTip || s % 6 < 2) ? chitinGlaze : chitinAmber, (isBulb || isTip) ? 'glaze' : 'scale');
    }
  }
  // Twin shed hollow scorpion pincer claw shells half-buried in sand lip
  for (const [px, pz, yaw] of [[cx + 12, cz + 43, 0.45], [cx - 4, cz + 44, -0.55]]) {
    g.ellipsoid(px, 4.0, pz, 4.2, 2.2, 2.8, chitinAmber, 'scale');
    g.ellipsoid(px, 5.4, pz, 2.8, 1.1, 1.8, chitinGlaze, 'glaze');
    drawLine6(g, px + Math.cos(yaw) * 3, 4.2, pz + Math.sin(yaw) * 3, px + Math.cos(yaw) * 8, 4.8, pz + Math.sin(yaw) * 8 - 1.5, chitinAmber, 'scale', 1.1);
    drawLine6(g, px + Math.cos(yaw) * 3, 4.2, pz + Math.sin(yaw) * 3, px + Math.cos(yaw) * 8, 3.8, pz + Math.sin(yaw) * 8 + 2.0, chitinGlaze, 'glaze', 0.95);
    g.box(px - 3, 0, pz - 2, px + 3, 3, pz + 2, duneSand, 'sand');
  }

  // ---------------------------------------------------------------------------
  // 5. Broken Caravan Planks, Twisted Iron Straps, Brass Urn & Teal Rag (-X, +Z)
  // ---------------------------------------------------------------------------
  const wx = cx - 28;
  const wz = cz + 36;
  // Half-buried splintered cedar wagon bed planks leaning against west dune terrace
  drawLine6(g, wx - 14, 5, wz + 6, wx + 8, 12, wz - 6, cedarPlank, 'timber', 1.4);
  drawLine6(g, wx - 10, 4, wz + 10, wx + 10, 8, wz - 1, cedarPlank, 'timber', 1.2);
  drawLine6(g, wx - 4, 3, wz + 1, wx - 8, 22, wz - 3, cedarPlank, 'timber', 1.15);
  // Twisted forged iron wagon straps nailed across planks
  g.box(wx - 4, 7, wz - 1, wx - 1, 11, wz + 2, ironCol, 'iron');
  g.box(wx + 2, 8, wz - 4, wx + 5, 11, wz - 1, ironCol, 'iron');
  // Dented brass caravan trade urn tipped on its side in sand
  drawLine6(g, wx + 10, 4.5, wz + 5, wx + 16, 4.5, wz + 3, brassCol, 'brass', 2.6);
  g.ellipsoid(wx + 13, 4.8, wz + 4, 3.2, 2.8, 3.2, brassCol, 'brass');
  g.box(wx - 6, 0, wz - 4, wx + 16, 3, wz + 8, duneSand, 'sand');
  // Tattered turquoise-and-cream desert caravan cloth rag draped from broken post!
  for (let u = 0; u <= 13; u += 1) {
    const waveZ = Math.round(Math.sin(u * 0.4) * 2.0);
    const hSpan = Math.round(10 * (1 - u * 0.03));
    for (let v = 0; v < hSpan; v += 1) {
      const px = wx - 8 + u;
      const py = 21 - v;
      const pz = wz - 3 + waveZ;
      g.set(px, py, pz, tealCloth(px, py, pz), 'fabric');
      g.set(px, py, pz + 1, tealCloth(px, py, pz + 1), 'fabric');
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the terraced sand apron, crater funnel, and burrow mouth.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_sand_apron`,
      minX: -1.6,
      maxX: 1.6,
      minZ: 1.1,
      maxZ: 2.35,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_crater_funnel`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 0.25,
      maxZ: 1.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
    Object.freeze({
      id: `span_${entryId}_burrow_tunnel`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -1.15,
      maxZ: 0.25,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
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
  handle.surfaceSpans = SURFACE_SPANS;
  handle.forbidStaticWater = true;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.lairTier = LAIR_TIER;
      handle.object3D.userData.forbidStaticWater = true;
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
  name: '沙丘蝎巢砂岩洞丘',
  nameEn: 'Desert Dune Scorpion Burrow Mound',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
