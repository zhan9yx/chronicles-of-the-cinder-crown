/**
 * @file src/content/packs/props_wilds/faction_siege_and_fortifications/sg_drow_obsidian_web_ballista.js
 * Sleek angular Underdark Drow snare-launcher ballista (`drow_underdark_watch_camp`, ~3.2m L x 2.8m W x 2.2m H).
 *
 * Sculpted at VS = 0.025m (40 voxels/meter) using canonical semantic materials only:
 * - Four splayed spider-leg angular basalt & wrought-silver tripod legs grounded cleanly at y = 0..1
 * - Faceted octagonal dark-basalt/obsidian turret pedestal with glowing violet micro-rune inlay
 * - Inclined angular obsidian rail stock, twin wrought-silver crank winch & spider-silk snare drum
 * - Wide swept segmented plum-obsidian chitin bow-arms (`scale`, ~2.80m wingspan!) with silver thorn-spines
 * - Thick braided glowing-silk bowstring (`emissive_rune` + `silk`, >= 2 vox thick, LOD1-surviving!)
 * - Barbed wrought-silver grapple bolt with 4 recurved flukes & tether linked to underside snare coil
 * - Raised wrought-silver aiming arch framing a radiant faceted violet crystal aiming sight
 *
 * Strict hygiene: zero Three.js imports, zero matte_voxel, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  hash2,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'sg_drow_obsidian_web_ballista';
export const VOXEL_SIZE_METERS = 0.025;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'emissive_rune',
  'forged_metal',
  'glass',
  'glaze',
  'iron',
  'metal',
  'scale',
  'silk',
  'stone',
]);

export const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'ballista_winch_rear',
    label: 'Drow Snare Marksman',
    role: 'operate_siege',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.05 }), yawRad: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.52 }), yawRad: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 0, z: -2.1 }), yawRad: 0 }),
  }),
  Object.freeze({
    id: 'ballista_snare_spool',
    label: 'Silk Snare Drum Loader',
    role: 'load_ammo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0, z: -0.15 }), yawRad: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0, z: -0.15 }), yawRad: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 0.3 }), yawRad: -Math.PI * 0.5 }),
  }),
]);

function drawThickLine(g, p0, p1, r0, r1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t);
    const z = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.35);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15 && g.inBounds(x + ox, y + oy, z + oz)) {
            g.set(x + ox, y + oy, z + oz, colorFn(x + ox, y + oy, z + oz, t), matKey);
          }
        }
      }
    }
  }
}

function drawBraidedSilkCord(g, p0, p1, P) {
  // >= 2 voxel thick intertwined silk + glowing violet filament cord (survives LOD1 intact!)
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(12, Math.ceil(Math.hypot(dx, dy, dz) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const phase = Math.sin(t * Math.PI * 10);
    // Solid 2x2 glowing-silk core + braided outer silver-white spider-silk wrap (6-connected!)
    for (let ox = 0; ox <= 1; ox += 1) {
      for (let oy = 0; oy <= 1; oy += 1) {
        const px = cx + ox;
        const py = cy + oy;
        const pz = cz;
        if (!g.inBounds(px, py, pz)) continue;
        const isGlow = ((ox + oy) === 0) ? phase > -0.35 : phase < 0.35;
        g.set(px, py, pz, isGlow ? P.silkGlow(px, py, pz) : P.silk(px, py, pz), isGlow ? 'emissive_rune' : 'silk');
      }
    }
    const bx = cx + (phase > 0 ? -1 : 2);
    const bz = cz + (phase > 0 ? 1 : 0);
    if (g.inBounds(bx, cy, cz)) {
      g.set(bx, cy, cz, P.silk(bx, cy, cz), 'silk');
    }
    if (bz !== cz && g.inBounds(bx, cy, bz)) {
      g.set(bx, cy, bz, P.silk(bx, cy, bz), 'silk');
    }
  }
}

export function buildVisual(ctx = {}) {
  const VS = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(122, 96, 144, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const P = {
    basalt: paint('ashlar', 0x2a2b34, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.11 }),
    basaltXZ: paint('ashlar', 0x323440, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.10 }),
    basaltDark: paint('ashlar', 0x1e1f26, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.10 }),
    obsidian: paint('glaze', 0x1c1724, { variance: 0.09 }),
    obsidianEdge: paint('glaze', 0x392c4e, { variance: 0.09 }),
    silver: paint('metal', 0xbac3d1, { variance: 0.07 }),
    silverDark: paint('metal', 0x7d8799, { variance: 0.08 }),
    boltSteel: paint('metal', 0x565e6d, { variance: 0.08 }),
    iron: paint('metal', 0x2a2e38, { variance: 0.09 }),
    chitin: paint('scale', 0x361f47, { variance: 0.10 }),
    chitinBright: paint('scale', 0x593473, { variance: 0.10 }),
    silk: paint('silk', 0xcfd6e2, { variance: 0.07 }),
    silkGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa56ef5 : 0xe0c8ff,
    crystalViolet: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9b46f2 : 0xd9a8ff,
    crystalCore: () => 0xf2dcff,
    glassBezel: paint('glaze', 0x7c58a8, { variance: 0.08 }),
  };

  const cx = 61;
  const pedZ = 60;

  // 1. Sleek splayed spider-leg angular basalt & wrought-silver tripod base (grounded y = 0..2!)
  const legAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (let i = 0; i < 4; i += 1) {
    const a = legAngles[i];
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const hip = [cx + ca * 11, 29, pedZ + sa * 11];
    const knee = [cx + ca * 28, 25, pedZ + sa * 28];
    const foot = [cx + ca * 34, 2, pedZ + sa * 34];
    // Upper arched basalt femur
    drawThickLine(g, hip, knee, 3.6, 2.7, P.basaltDark, 'stone');
    // Lower sharp tapered tibia sweeping downward to heavy clawed basalt footpad
    drawThickLine(g, knee, foot, 2.6, 2.9, P.basalt, 'stone');
    // Wrought-silver ridge spines along outer femur edge
    drawThickLine(
      g,
      [hip[0], hip[1] + 2, hip[2]],
      [knee[0] + ca * 2, knee[1] + 3, knee[2] + sa * 2],
      1.2,
      1.0,
      P.silver,
      'metal'
    );
    // Sharp faceted obsidian knee guard plate
    g.ellipsoid(knee[0], knee[1] + 1, knee[2], 3.4, 3.2, 3.4, P.obsidian, 'glaze');
    // Heavy grounded basalt & silver clawed footpad (solid y = 0..2 for LOD1 minY === 0!)
    const fx = Math.round(foot[0]);
    const fz = Math.round(foot[2]);
    g.box(fx - 4, 0, fz - 4, fx + 4, 2, fz + 4, P.basaltDark, 'ashlar');
    g.box(fx - 2, 2, fz - 2, fx + 2, 4, fz + 2, P.silver, 'metal');
    // Outward splayed basalt claw spur
    drawThickLine(g, [fx, 2, fz], [fx + ca * 6, 1, fz + sa * 6], 1.8, 1.0, P.obsidianEdge, 'glaze');
  }

  // Faceted octagonal dark-basalt central turret pedestal & silver filigree rings (y = 14..38)
  for (let y = 14; y <= 37; y += 1) {
    const t = (y - 14) / 23;
    const r = y < 18 ? 6 + (y - 14) * 1.4 : y < 28 ? 11.5 : 14.5 - (y - 28) * 0.15;
    const isSilverBand = y === 21 || y === 30 || y === 36;
    const isRuneBand = y === 25 || y === 26;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Faceted octagonal profile for sharp Drow aesthetic
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > r + 0.1) continue;
        const px = cx + dx;
        const pz = pedZ + dz;
        if (isSilverBand && oct > r - 1.4) {
          g.set(px, y, pz, P.silver(px, y, pz), 'metal');
        } else if (isRuneBand && oct > r - 1.1 && ((Math.abs(dx) + Math.abs(dz)) % 4 === 0)) {
          g.set(px, y, pz, P.crystalViolet(px, y, pz), 'emissive_rune');
        } else {
          g.set(px, y, pz, t > 0.65 ? P.basaltXZ(px, y, pz) : P.basalt(px, y, pz), 'ashlar');
        }
      }
    }
  }
  // Central silver tension plumb shaft anchored down to ground ring strut
  drawThickLine(g, [cx, 3, pedZ], [cx, 16, pedZ], 3.0, 3.0, P.iron, 'iron');
  g.box(cx - 5, 0, pedZ - 5, cx + 5, 3, pedZ + 5, P.basaltDark, 'ashlar');
  g.box(cx - 3, 2, pedZ - 3, cx + 3, 4, pedZ + 3, P.silver, 'metal');

  // 2. Elevated angular obsidian firing rail stock (pitched upward forward +Z, z = 14..112!)
  const slope = 0.17;
  const railBaseY = (z) => 38 + (z - 60) * slope;

  for (let z = 14; z <= 112; z += 1) {
    const yc = Math.round(railBaseY(z));
    const isRear = z < 32;
    const isProd = z >= 80 && z <= 96;
    const halfW = isProd ? 15 - Math.abs(z - 88) * 0.45 : isRear ? 9.5 : 8.0;
    const hw = Math.round(halfW);

    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      const px = cx + dx;
      // Sleek beveled V-hull cross-section under firing rail
      const yBot = yc - (adx > hw - 3 ? 2 : 5);
      for (let y = yBot; y <= yc + 1; y += 1) {
        const isEdge = adx >= hw - 1;
        const isTrack = y >= yc && adx >= 2 && adx <= 4;
        const isGroove = y >= yc && adx < 2;
        if (isGroove) continue; // recessed open bolt channel!
        if (isTrack) {
          g.set(px, y + 1, z, P.silver(px, y + 1, z), 'metal');
          g.set(px, y, z, P.silverDark(px, y, z), 'metal');
        } else if (isEdge) {
          g.set(px, y, z, (z % 8 === 0) ? P.silver(px, y, z) : P.obsidianEdge(px, y, z), (z % 8 === 0) ? 'metal' : 'glaze');
        } else {
          g.set(px, y, z, (y === yBot && adx <= 4) ? P.obsidian(px, y, z) : P.basaltDark(px, y, z), (y === yBot && adx <= 4) ? 'glaze' : 'stone');
        }
      }
    }
    // Raised angled wrought-silver cheek fins flanking mid-stock
    if (z >= 40 && z <= 78 && z % 2 === 0) {
      const finH = Math.round(Math.sin(((z - 40) / 38) * Math.PI) * 5);
      for (const sx of [-1, 1]) {
        if (finH >= 1) {
          g.box(cx + sx * (hw + 1), yc - 2, z, cx + sx * (hw + 1), yc + finH, z, P.obsidian, 'glaze');
          g.set(cx + sx * (hw + 1), yc + finH, z, P.silver(cx, yc + finH, z), 'metal');
        }
      }
    }
  }
  // Forward swept obsidian & silver spider-fang release muzzle prongs
  for (const sx of [-1, 1]) {
    drawThickLine(g, [cx + sx * 6, railBaseY(108) - 1, 108], [cx + sx * 10, railBaseY(117) - 3, 118], 2.0, 1.05, P.obsidian, 'glaze');
    strand(g, [[cx + sx * 6, Math.round(railBaseY(108)) + 1, 108], [cx + sx * 8, Math.round(railBaseY(116)) + 2, 116]], P.silver, 0, 'metal');
  }

  // Rear twin-handled wrought-silver & iron crank winch + spider-silk snare drum (under mid-front stock!)
  const wY = Math.round(railBaseY(22));
  g.box(cx - 12, wY - 4, 15, cx + 12, wY + 5, 23, P.iron, 'iron');
  for (const sx of [-1, 1]) {
    // Ratchet wheels + crank arms sticking outward
    g.ellipsoid(cx + sx * 12, wY + 1, 19, 1.4, 5.2, 5.2, P.silverDark, 'metal');
    drawThickLine(g, [cx + sx * 13, wY + 1, 19], [cx + sx * 19, wY + 4, 19], 1.1, 1.0, P.silver, 'metal');
    drawThickLine(g, [cx + sx * 19, wY + 4, 19], [cx + sx * 19, wY + 9, 14], 1.2, 1.0, P.iron, 'iron');
  }
  // Underside silk snare spool drum loaded neatly with coiled silver-white spider-silk!
  const spoolZ = 82;
  const spoolY = Math.round(railBaseY(spoolZ)) - 9;
  g.box(cx - 9, spoolY + 2, spoolZ - 3, cx - 7, railBaseY(spoolZ) - 2, spoolZ + 3, P.iron, 'iron');
  g.box(cx + 7, spoolY + 2, spoolZ - 3, cx + 9, railBaseY(spoolZ) - 2, spoolZ + 3, P.iron, 'iron');
  for (let x = cx - 7; x <= cx + 7; x += 1) {
    const r = Math.abs(x - cx) === 7 ? 5.2 : 4.2;
    const isFlange = Math.abs(x - cx) >= 6;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (Math.hypot(dy, dz) <= r) {
          g.set(
            x,
            spoolY + dy,
            spoolZ + dz,
            isFlange ? P.silverDark(x, spoolY + dy, spoolZ + dz) : P.silk(x, spoolY + dy, spoolZ + dz),
            isFlange ? 'metal' : 'silk'
          );
        }
      }
    }
  }

  // 3. Wide swept segmented Drow chitin bow-arms (~2.80m wingspan! scale + silver ridge trim)
  const tipL = [cx - 51, 58, 54];
  const tipR = [cx + 51, 58, 54];
  const nock = [cx, Math.round(railBaseY(38)) + 3, 38];

  for (const sx of [-1, 1]) {
    // Vertical iron & silver torsion drum collar housing at bow-head shoulders
    g.ellipsoid(cx + sx * 15, railBaseY(88) + 2, 88, 5.2, 6.2, 5.2, P.iron, 'iron');
    g.ellipsoid(cx + sx * 15, railBaseY(88) + 8, 88, 3.8, 1.8, 3.8, P.silver, 'metal');

    // Dramatic arthropod-inspired 4-joint swept chitin limb curving wide, slightly forward, then boldly aft & up!
    const segPts = [
      [cx + sx * 15, railBaseY(88) + 2, 88, 4.4],
      [cx + sx * 27, 47, 94, 4.0],
      [cx + sx * 38, 51, 86, 3.5],
      [cx + sx * 46, 55, 71, 2.9],
      [cx + sx * 51, 58, 54, 2.3],
    ];
    for (let i = 0; i < segPts.length - 1; i += 1) {
      const a = segPts[i];
      const b = segPts[i + 1];
      drawThickLine(
        g,
        [a[0], a[1], a[2]],
        [b[0], b[1], b[2]],
        a[3],
        b[3],
        (x, y, z, t) => ((Math.floor(t * 4) & 1) === 0 ? P.chitin(x, y, z) : P.chitinBright(x, y, z)),
        'scale'
      );
      // Raised silver carapace joint ridge & sharp swept 6-connected thorn spur on each joint
      if (i > 0) {
        g.ellipsoid(a[0], a[1] + 1, a[2], a[3] * 1.12, a[3] * 0.9, a[3] * 1.12, P.obsidianEdge, 'glaze');
        drawThickLine(
          g,
          [a[0], a[1] + 2, a[2] + 1],
          [a[0] + sx * 3, a[1] + 6, a[2] + 6],
          1.45,
          0.95,
          P.silver,
          'metal'
        );
      }
    }
    // Swept forward-silver bowstring nock claw cradling bowstring tip
    const tip = sx < 0 ? tipL : tipR;
    drawThickLine(g, tip, [tip[0] + sx * 3, tip[1] + 5, tip[2] - 4], 1.6, 0.95, P.silver, 'metal');
    g.ellipsoid(tip[0], tip[1], tip[2], 2.5, 2.5, 2.5, P.crystalViolet, 'emissive_rune');
  }

  // 4. Braided glowing-silk bowstring pulled taut across BOTH bow tips to locked nock!
  drawBraidedSilkCord(g, tipL, nock, P);
  drawBraidedSilkCord(g, tipR, nock, P);

  // 5. Massive barbed wrought-silver grapple bolt resting cleanly in firing groove (z = 36..139!)
  const boltStart = [cx, Math.round(railBaseY(36)) + 3, 36];
  const boltHeadZ = 119;
  const boltTipZ = 139;
  const boltEnd = [cx, Math.round(railBaseY(boltHeadZ)) + 3, boltHeadZ];
  drawThickLine(g, boltStart, boltEnd, 1.45, 1.45, P.boltSteel, 'forged_metal');
  // 3 glowing violet silk binding bands along shaft
  for (const bz of [46, 68, 96]) {
    g.ellipsoid(cx, Math.round(railBaseY(bz)) + 3, bz, 2.0, 2.0, 1.4, P.silkGlow, 'emissive_rune');
  }
  // Swept wrought-silver spider-fang stabilizer vanes near nock
  for (const sx of [-1, 1]) {
    drawThickLine(g, [cx, Math.round(railBaseY(42)) + 3, 42], [cx + sx * 6, Math.round(railBaseY(34)) + 5, 34], 1.25, 0.95, P.silver, 'metal');
  }
  // Tether silk cable looping forward from underside snare drum up to bolt neck collar!
  strand(g, [
    [cx, spoolY + 4, spoolZ + 3],
    [cx + 3, Math.round(railBaseY(98)) - 4, 98],
    [cx, Math.round(railBaseY(108)) + 1, 108],
  ], P.silk, 0.9, 'silk');

  // Quad-barbed wrought-silver grapple warhead projecting dramatically past muzzle (+Z)
  const headBaseY = Math.round(railBaseY(boltHeadZ)) + 3;
  const headTipY = Math.round(railBaseY(boltTipZ)) + 3;
  drawThickLine(g, [cx, headBaseY, boltHeadZ - 4], [cx, headTipY, boltTipZ], 3.2, 0.95, P.silver, 'metal');
  // Glowing violet rune fuller channel down blade flanks
  for (let z = boltHeadZ + 1; z <= boltTipZ - 6; z += 1) {
    const ry = Math.round(railBaseY(z)) + 3;
    g.set(cx, ry + 1, z, P.crystalViolet(cx, ry + 1, z), 'emissive_rune');
    g.set(cx, ry - 1, z, P.crystalViolet(cx, ry - 1, z), 'emissive_rune');
  }
  // Four wicked recurved grapple barbs splayed cleanly at 45-deg diagonals (6-connected!)
  for (const [bx, by] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    drawThickLine(
      g,
      [cx + bx * 2, headBaseY + 2 + by * 1, boltHeadZ + 8],
      [cx + bx * 9, headBaseY - 1 + by * 7, boltHeadZ - 3],
      1.75,
      1.0,
      P.boltSteel,
      'forged_metal'
    );
    strand(
      g,
      [
        [cx + bx * 2, headBaseY + 2 + by * 1, boltHeadZ + 9],
        [cx + bx * 7, headBaseY + by * 5, boltHeadZ + 0],
      ],
      P.silver,
      0,
      'metal'
    );
  }

  // 6. Sleek dark-obsidian & wrought-silver gothic lancet aiming arch & violet crystal sight (~2.20m!)
  const archZ = 76;
  const sightY = 74;
  for (const sx of [-1, 1]) {
    // Slender obsidian inner piers with bright silver outer trim rising cleanly past bolt height
    drawThickLine(g, [cx + sx * 8, railBaseY(archZ) + 1, archZ], [cx + sx * 12, 62, archZ], 1.55, 1.35, P.obsidian, 'glaze');
    drawThickLine(g, [cx + sx * 12, 62, archZ], [cx + sx * 9, 79, archZ], 1.4, 1.15, P.obsidianEdge, 'glaze');
    strand(g, [[cx + sx * 9, Math.round(railBaseY(archZ)) + 2, archZ], [cx + sx * 13, 62, archZ], [cx + sx * 10, 80, archZ]], P.silver, 0, 'metal');
    // Sharp upper gothic lancet horn finials rising cleanly to y = 88 (~2.20m!)
    drawThickLine(g, [cx + sx * 9, 79, archZ], [cx + sx * 11, 87, archZ - 1], 1.25, 0.95, P.silver, 'metal');
  }
  // Pointed gothic silver crown bridge framing the crystal lens bezel
  drawThickLine(g, [cx - 9, 79, archZ], [cx, 86, archZ], 1.35, 1.2, P.silver, 'metal');
  drawThickLine(g, [cx + 9, 79, archZ], [cx, 86, archZ], 1.35, 1.2, P.silver, 'metal');
  drawThickLine(g, [cx - 11, 65, archZ], [cx, 62, archZ], 1.25, 1.2, P.silver, 'metal');
  drawThickLine(g, [cx + 11, 65, archZ], [cx, 62, archZ], 1.25, 1.2, P.silver, 'metal');

  // Continuous 6-connected octagonal glass bezel ring cradling the violet aiming crystal prism
  const bezelPts = [];
  for (let aIdx = 0; aIdx <= 12; aIdx += 1) {
    const a = (aIdx / 12) * Math.PI * 2;
    bezelPts.push([Math.round(cx + Math.cos(a) * 8.0), Math.round(sightY + Math.sin(a) * 8.0), archZ]);
  }
  strand(g, bezelPts, P.glassBezel, 0, 'glass');
  // Radiant faceted bipyramidal violet crystal prism suspended cleanly inside reticle prongs!
  for (let dy = -7; dy <= 7; dy += 1) {
    const cr = Math.max(0.8, (1 - Math.abs(dy) / 7.5) * 4.5);
    const icr = Math.ceil(cr);
    for (let dz = -icr; dz <= icr; dz += 1) {
      for (let dx = -icr; dx <= icr; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cr + 0.35) {
          const isCore = Math.abs(dy) <= 2 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          g.set(
            cx + dx,
            sightY + dy,
            archZ + dz,
            isCore ? P.crystalCore(cx, sightY, archZ) : P.crystalViolet(cx + dx, sightY + dy, archZ + dz),
            'emissive_rune'
          );
        }
      }
    }
  }
  // Crisp horizontal wrought-silver crosshair prongs anchoring crystal solidly inside sight ring
  g.box(cx - 10, sightY, archZ, cx - 4, sightY + 1, archZ + 1, P.silver, 'metal');
  g.box(cx + 4, sightY, archZ, cx + 10, sightY + 1, archZ + 1, P.silver, 'metal');
  g.box(cx, sightY + 6, archZ, cx + 1, sightY + 10, archZ + 1, P.silver, 'metal');
  g.box(cx, sightY - 11, archZ, cx + 1, sightY - 6, archZ + 1, P.silver, 'metal');
  // Forward aiming reticle spike tip
  strand(g, [[cx, sightY - 1, archZ], [cx, sightY - 1, archZ + 7]], P.silver, 0, 'metal');

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(entryId, g, ctx, {
    pruneStats,
    rawPruned,
    droppedVoxels: rawPruned,
    faction: 'drow_underdark_watch',
    campTemplate: 'drow_underdark_watch_camp',
    interactionSockets: INTERACTION_SOCKETS,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

export default buildVisual;
