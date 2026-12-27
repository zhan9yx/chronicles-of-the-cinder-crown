/**
 * @file src/content/packs/props_wilds/faction_siege_and_fortifications/sg_orc_redfang_bone_catapult.js
 * Heavy Redfang Orc wheeled siege catapult (`orc_rib_palisade_warcamp`, ~3.8m L x 2.6m W x 3.1m H).
 *
 * Sculpted at VS = 0.03125m (32 voxels/meter) using canonical semantic materials only:
 * - Four heavy iron-tired 8-spoke oak siege wheels grounded flat at y = 0..1 (LOD1-safe)
 * - Bolted iron-banded oak chassis, rear stabilizing ground-skids, winch windlass & ballast stones
 * - Curved mammoth-bone torsion arch struts bound in bolted iron socket collars
 * - Heavy twisted hemp rope-skein torsion cylinder & taut cocking ropes (>= 2 vox thick)
 * - Iron-banded throwing arm with leather scoop holding a glowing ember-pitch boulder
 * - Twin tall iron-tipped banner poles flying tattered crimson Redfang war-banners
 *
 * Strict hygiene: zero Three.js imports, zero matte_voxel, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  drawBoneCurve,
  drawCap,
  hash2,
  hash3,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';
import {
  drawCampSkull,
  drawConnectedLashing,
} from '../monster_camp_props/campPropsA.js';

export const entryId = 'sg_orc_redfang_bone_catapult';
export const VOXEL_SIZE_METERS = 0.03125;

export const MATERIAL_KEYS = Object.freeze([
  'brass',
  'emissive_rune',
  'endgrain',
  'fabric',
  'forged_metal',
  'fur',
  'glaze',
  'iron',
  'plaster',
  'stone',
  'thatch',
  'timber',
]);

export const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'catapult_winch_crank',
    label: 'Redfang Winch Operator',
    role: 'operate_siege',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.45 }), yawRad: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.95 }), yawRad: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0, z: -2.55 }), yawRad: 0 }),
  }),
  Object.freeze({
    id: 'catapult_ammo_load',
    label: 'Ember-Pitch Scoop Loader',
    role: 'load_ammo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0, z: -0.6 }), yawRad: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.38, y: 0, z: -0.6 }), yawRad: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.95, y: 0, z: -0.2 }), yawRad: -Math.PI * 0.5 }),
  }),
]);

function drawThickBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.35);
    const rx = Math.round(cx);
    const ry = Math.round(cy);
    const rz = Math.round(cz);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15) {
            const px = rx + ox;
            const py = ry + oy;
            const pz = rz + oz;
            if (g.inBounds(px, py, pz)) {
              const col = typeof colorFn === 'function' ? colorFn(px, py, pz, t) : colorFn;
              g.set(px, py, pz, col, matKey);
            }
          }
        }
      }
    }
  }
}

function drawSpokedWheelX(g, xCenter, yCenter, zCenter, outerR, width, P) {
  const halfW = Math.floor(width * 0.5);
  const x0 = xCenter - halfW;
  const x1 = xCenter + halfW;
  const innerRimR = outerR - 3.6;
  const tireR = outerR - 1.9;
  const hubR = 4.2;

  // Rim, forged-iron tire, strakes & oak felloe
  const ir = Math.ceil(outerR + 0.8);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const y = yCenter + dy;
      const z = zCenter + dz;
      // Ground flat patch at y = 0..1 ensures LOD1 minY === 0 & chunky tread contact
      const isGroundFlat = y >= 0 && y <= 1 && Math.abs(dz) <= 4;
      const effectiveDist = isGroundFlat && dist <= outerR + 0.8 ? outerR - 0.3 : dist;
      if (effectiveDist < innerRimR || effectiveDist > outerR + 0.15) continue;
      if (y < 0) continue;
      const angle = Math.atan2(dy, dz);
      const stud = Math.abs(Math.sin(angle * 8)) > 0.92;
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;
        if (effectiveDist >= tireR) {
          const isBolt = stud && (x === x0 || x === x1) && effectiveDist > outerR - 1.0;
          g.set(x, y, z, isBolt ? P.brass(x, y, z) : P.tire(x, y, z), isBolt ? 'brass' : 'forged_metal');
        } else {
          g.set(x, y, z, P.oakZY(x, y, z), 'timber');
        }
      }
    }
  }
  // Ensure continuous solid contact block at y = 0..1 spanning wheel width for LOD1
  for (let x = x0; x <= x1; x += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      g.set(x, 0, zCenter + dz, P.tire(x, 0, zCenter + dz), 'forged_metal');
      g.set(x, 1, zCenter + dz, P.tire(x, 1, zCenter + dz), 'forged_metal');
    }
  }

  // 8 heavy 2-vox+ radius spokes radiating cleanly from hub into felloe (LOD1-intact!)
  const spokeCount = 8;
  for (let i = 0; i < spokeCount; i += 1) {
    const a = (i / spokeCount) * Math.PI * 2;
    const ey = yCenter + Math.sin(a) * (innerRimR + 1.2);
    const ez = zCenter + Math.cos(a) * (innerRimR + 1.2);
    drawThickBeam(
      g,
      [xCenter, yCenter, zCenter],
      [xCenter, ey, ez],
      1.25,
      1.05,
      i % 2 === 0 ? P.oakDarkZY : P.oakZY,
      'timber'
    );
    // Iron spoke collar halfway to rim on cardinal spokes
    if (i % 2 === 0) {
      const my = Math.round(yCenter + Math.sin(a) * (outerR * 0.54));
      const mz = Math.round(zCenter + Math.cos(a) * (outerR * 0.54));
      g.box(x0 + 1, my - 1, mz - 1, x1 - 1, my + 1, mz + 1, P.iron, 'iron');
    }
  }

  // Heavy banded wheel hub + endgrain face + brass linchpin boss
  for (let x = x0 - 1; x <= x1 + 1; x += 1) {
    const isOuter = x === x0 - 1 || x === x1 + 1;
    const r = isOuter ? hubR - 0.8 : hubR;
    const hr = Math.ceil(r);
    for (let dy = -hr; dy <= hr; dy += 1) {
      for (let dz = -hr; dz <= hr; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r + 0.1) continue;
        const py = yCenter + dy;
        const pz = zCenter + dz;
        if (!g.inBounds(x, py, pz)) continue;
        if (d >= r - 0.95) {
          g.set(x, py, pz, P.iron(x, py, pz), 'iron');
        } else {
          g.set(x, py, pz, P.endgrain(x, py, pz), 'endgrain');
        }
      }
    }
  }
  const outerSide = xCenter < g.dimX * 0.5 ? x0 - 2 : x1 + 2;
  g.ellipsoid(outerSide, yCenter, zCenter, 1.4, 2.0, 2.0, P.brass, 'brass');
  g.box(outerSide - 1, yCenter - 2, zCenter - 1, outerSide + 1, yCenter + 2, zCenter + 1, P.iron, 'iron');
  g.set(outerSide + (xCenter < g.dimX * 0.5 ? -1 : 1), yCenter, zCenter, P.brass(outerSide, yCenter, zCenter), 'brass');
}

function drawIronBandBox(g, x0, y0, z0, x1, y1, z1, P, axis = 'z', interval = 14) {
  const matWood = axis === 'x' ? P.oakXY : P.oakZY;
  g.box(x0, y0, z0, x1, y1, z1, matWood, 'timber');
  if (axis === 'z') {
    for (let z = z0 + 3; z <= z1 - 3; z += interval) {
      g.box(x0 - 1, y0 - 1, z, x1 + 1, y1 + 1, z + 2, P.iron, 'iron');
      // Brass rivets on outer flanks
      g.set(x0 - 1, y0 + 1, z + 1, P.brass(x0 - 1, y0 + 1, z + 1), 'brass');
      g.set(x0 - 1, y1 - 1, z + 1, P.brass(x0 - 1, y1 - 1, z + 1), 'brass');
      g.set(x1 + 1, y0 + 1, z + 1, P.brass(x1 + 1, y0 + 1, z + 1), 'brass');
      g.set(x1 + 1, y1 - 1, z + 1, P.brass(x1 + 1, y1 - 1, z + 1), 'brass');
    }
  } else {
    for (let x = x0 + 3; x <= x1 - 3; x += interval) {
      g.box(x, y0 - 1, z0 - 1, x + 2, y1 + 1, z1 + 1, P.iron, 'iron');
      g.set(x + 1, y0 + 1, z0 - 1, P.brass(x + 1, y0 + 1, z0 - 1), 'brass');
      g.set(x + 1, y1 - 1, z1 + 1, P.brass(x + 1, y1 - 1, z1 + 1), 'brass');
    }
  }
}

function drawRedfangBanner(g, cx, yTop, cz, halfW, len, P, sideSign, seed = 31) {
  // Crossbar protruding from pole + brass collar rings (2 vox thick for LOD1 survival)
  const x0 = cx - halfW - 1;
  const x1 = cx + halfW + 1;
  g.box(x0, yTop - 1, cz - 1, x1, yTop, cz + 1, P.iron, 'iron');
  g.box(x0 - 1, yTop - 1, cz - 1, x0, yTop + 1, cz + 1, P.brass, 'brass');
  g.box(x1, yTop - 1, cz - 1, x1 + 1, yTop + 1, cz + 1, P.brass, 'brass');

  let prevSway = 0;
  for (let dy = 1; dy <= len; dy += 1) {
    const t = dy / len;
    const y = yTop - dy;
    const rawSway = dy <= 3 ? 0 : Math.round(Math.sin((t - 0.08) * Math.PI * 1.5 + seed) * 1.8);
    const sway = prevSway + Math.max(-1, Math.min(1, rawSway - prevSway));
    for (let u = -halfW; u <= halfW; u += 1) {
      const nu = Math.abs(u) / Math.max(1, halfW);
      // Monotonic swallow-tail war-notch & battle trim along lower hem (zero detached cloth specks)
      if (t > 0.72) {
        const notch = (1 - nu) * 0.28 + 0.72 + (Math.abs((u + seed) % 3) - 1) * 0.03;
        if (t > notch) continue;
      }
      const isTrim = Math.abs(u) === halfW || dy === 1 || dy === 2;
      // Redfang tusk-fang emblem painted boldly in bone-white across center
      const ex = (u * sideSign) / Math.max(1, halfW);
      const ey = (t - 0.42) / 0.26;
      const fangA = Math.abs(ex + 0.25 - ey * 0.28) < 0.20 && ey > -0.9 && ey < 0.85;
      const fangB = Math.abs(ex - 0.28 + ey * 0.26) < 0.18 && ey > -0.7 && ey < 0.7;
      const slash = Math.abs(ey + 0.72) < 0.14 && Math.abs(ex) < 0.62;
      const isEmblem = fangA || fangB || slash;

      const sLo = Math.min(prevSway, sway);
      const sHi = Math.max(prevSway, sway);
      for (let sw = sLo; sw <= sHi; sw += 1) {
        const px = cx + u;
        const pz = cz + sw;
        // 2 vox thick along Z so tattered crimson cloth reads solidly from every angle & LOD1
        for (let tz = 0; tz <= 1; tz += 1) {
          const z = pz + tz;
          if (!g.inBounds(px, y, z)) continue;
          if (isEmblem) {
            g.set(px, y, z, P.bone(px, y, z), 'plaster');
          } else if (isTrim) {
            g.set(px, y, z, P.leather(px, y, z), 'fur');
          } else {
            g.set(px, y, z, P.redBanner(px, y, z), 'fabric');
          }
        }
      }
    }
    prevSway = sway;
  }
}

export function buildVisual(ctx = {}) {
  const VS = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(94, 108, 134, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const P = {
    oakXY: paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.11 }),
    oakZY: paint('timber', 0x543822, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.11 }),
    oakXZ: paint('timber', 0x67462b, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.10 }),
    oakDarkXY: paint('timber', 0x3b2617, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 }),
    oakDarkZY: paint('timber', 0x362214, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb28756, { variance: 0.10 }),
    iron: paint('metal', 0x3f434b, { variance: 0.09 }),
    tire: paint('metal', 0x2d3038, { variance: 0.10 }),
    brass: paint('metal', 0xb88b3d, { variance: 0.08 }),
    bone: paint('plaster', 0xd8cbb0, { plane: 'xy', variance: 0.09 }),
    boneAged: paint('plaster', 0xb7a685, { plane: 'xy', variance: 0.11 }),
    rope: paint('thatch', 0xa68550, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    ropeDark: paint('thatch', 0x7c5f34, { plane: 'zy', courseH: 2, blockW: 4, variance: 0.10 }),
    redBanner: paint('silk', 0x992020, { variance: 0.10 }),
    leather: paint('fur', 0x563521, { variance: 0.11 }),
    pitchRock: paint('ashlar', 0x2c282b, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.12 }),
    emberHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff7018 : 0xffb838,
    emberCore: () => 0xffe484,
    ballast: paint('ashlar', 0x625d56, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.11 }),
  };

  const cx = 47;
  const frontZ = 98;
  const rearZ = 30;
  const wheelR = 13;
  const wheelY = 12;

  // 1. Four heavy 8-spoke iron-rimmed siege wheels grounded flat at y = 0..1
  drawSpokedWheelX(g, cx - 29, wheelY, frontZ, wheelR, 5, P);
  drawSpokedWheelX(g, cx + 29, wheelY, frontZ, wheelR, 5, P);
  drawSpokedWheelX(g, cx - 29, wheelY, rearZ, wheelR, 5, P);
  drawSpokedWheelX(g, cx + 29, wheelY, rearZ, wheelR, 5, P);

  // Heavy solid axles spanning wheel-to-wheel with iron retaining collars
  for (const az of [frontZ, rearZ]) {
    g.box(cx - 29, wheelY - 2, az - 2, cx + 29, wheelY + 2, az + 2, P.oakDarkXY, 'timber');
    g.box(cx - 23, wheelY - 3, az - 3, cx - 20, wheelY + 3, az + 3, P.iron, 'iron');
    g.box(cx + 20, wheelY - 3, az - 3, cx + 23, wheelY + 3, az + 3, P.iron, 'iron');
  }

  // 2. Heavy bolted iron-banded oak chassis sills (~3.6m long frame)
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 19;
    drawIronBandBox(g, bx - 4, wheelY + 2, 14, bx + 4, wheelY + 10, 118, P, 'z', 14);
    // Forward iron battering bumper cleat + tooth spike
    g.box(bx - 5, wheelY + 1, 115, bx + 5, wheelY + 11, 120, P.iron, 'iron');
    drawThickBeam(g, [bx, wheelY + 6, 120], [bx, wheelY + 6, 127], 2.2, 0.9, P.tire, 'forged_metal');
    // Rear beam endgrain & iron tow-shackle ring
    g.box(bx - 3, wheelY + 3, 13, bx + 3, wheelY + 9, 13, P.endgrain, 'endgrain');
    // Heavy rear stabilizing anchor skid-legs angled firmly down to y = 0..1 behind wheels
    drawThickBeam(g, [bx, wheelY + 5, 16], [bx + sx * 3, 1, 8], 2.6, 2.2, P.oakDarkZY, 'timber');
    g.box(bx + sx * 3 - 3, 0, 5, bx + sx * 3 + 3, 3, 11, P.iron, 'iron');
  }

  // Transverse bolted oak crossbeams & heavy planked siege deck
  for (const czCross of [18, 36, 56, 78, 96, 111]) {
    drawIronBandBox(g, cx - 23, wheelY + 2, czCross - 3, cx + 23, wheelY + 9, czCross + 3, P, 'x', 16);
  }
  // Thick planked upper siege deck between rails (y = 22..24)
  for (let z = 18; z <= 110; z += 1) {
    const seam = z % 5 === 0;
    for (let x = cx - 16; x <= cx + 16; x += 1) {
      g.set(x, wheelY + 10, z, seam ? P.oakDarkXY(x, wheelY + 10, z) : P.oakXZ(x, wheelY + 10, z), 'timber');
      g.set(x, wheelY + 11, z, seam ? P.oakDarkXY(x, wheelY + 11, z) : P.oakXZ(x, wheelY + 11, z), 'timber');
    }
  }
  // Front iron-sheathed crossbar & heavy oak shield apron
  drawIronBandBox(g, cx - 23, wheelY + 10, 108, cx + 23, wheelY + 17, 115, P, 'x', 12);
  // Central iron tow-ring hook on front apron (+Z)
  g.box(cx - 2, wheelY + 11, 116, cx + 2, wheelY + 15, 118, P.iron, 'iron');
  g.box(cx - 3, wheelY + 12, 118, cx + 3, wheelY + 14, 121, P.tire, 'forged_metal');

  // Corner iron L-brackets and ballast stones resting squarely on deck
  for (let i = 0; i < 6; i += 1) {
    const bx = cx + (i < 3 ? -12 + i * 2 : 8 + (i - 3) * 2);
    const bz = 52 + (i % 3) * 6;
    g.ellipsoid(bx, wheelY + 14, bz, 3.3, 2.8, 3.2, P.ballast, 'stone');
  }

  // 3. Heavy upright torsion A-frame stanchions + crossbar padding + Orc skull trophy
  const stZ = 78;
  for (const sx of [-1, 1]) {
    const ux = cx + sx * 18;
    // Main vertical post (solid oak clad with iron bands)
    drawIronBandBox(g, ux - 4, wheelY + 10, stZ - 5, ux + 4, 62, stZ + 5, P, 'z', 14);
    // Forward diagonal brace into front rail
    drawThickBeam(g, [ux, 52, stZ + 2], [ux, wheelY + 10, 106], 2.9, 3.1, P.oakZY, 'timber');
    // Rear diagonal buttress into mid-rear rail
    drawThickBeam(g, [ux, 50, stZ - 2], [ux, wheelY + 10, 48], 2.7, 3.0, P.oakDarkZY, 'timber');
    // Iron bolt knee straps joining braces to stanchion
    g.box(ux - 5, 48, stZ - 5, ux + 5, 53, stZ + 5, P.iron, 'iron');
    g.box(ux - 5, wheelY + 9, 103, ux + 5, wheelY + 15, 109, P.iron, 'iron');
  }

  // Crossbar stop-beam spanning top of stanchions with thick leather recoil bumper pad
  drawIronBandBox(g, cx - 22, 54, stZ + 1, cx + 22, 62, stZ + 9, P, 'x', 12);
  g.box(cx - 10, 53, stZ - 3, cx + 10, 62, stZ + 1, P.leather, 'fur');
  // Riveted iron framing around leather pad + Orc trophy skull on front (+Z) face!
  g.box(cx - 11, 52, stZ + 9, cx + 11, 63, stZ + 10, P.iron, 'iron');
  drawCampSkull(g, cx, 57, stZ + 12, 1.55, P.bone, { dirZ: 1, warPaintHex: 0x992020 });
  // Swept skull horns tucked right into iron shield plate
  drawBoneCurve(g, [
    [cx - 4, 58, stZ + 11, 1.4],
    [cx - 9, 60, stZ + 13, 1.1],
    [cx - 12, 65, stZ + 15, 0.7],
  ], P.boneAged, P.bone, 'plaster');
  drawBoneCurve(g, [
    [cx + 4, 58, stZ + 11, 1.4],
    [cx + 9, 60, stZ + 13, 1.1],
    [cx + 12, 65, stZ + 15, 0.7],
  ], P.boneAged, P.bone, 'plaster');

  // 4. Sweeping curved mammoth-bone torsion arch struts flanking BOTH sides!
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 22;
    // Heavy iron socket collar mounted to front deck rail
    g.box(bx - 4, wheelY + 9, 98, bx + 4, wheelY + 18, 108, P.iron, 'iron');
    // Massive curved mammoth tusk/rib bone arching up around stanchions and curving menacingly forward
    drawBoneCurve(g, [
      [bx, wheelY + 15, 103, 3.8],
      [bx + sx * 7, 34, 96, 3.5],
      [bx + sx * 10, 51, 86, 3.1],
      [bx + sx * 8, 66, 86, 2.7],
      [bx + sx * 5, 76, 98, 2.2],
      [bx + sx * 3, 81, 111, 1.5],
      [bx + sx * 2, 82, 118, 0.9],
    ], (x, y, z, t) => (t > 0.72 ? P.bone(x, y, z) : P.boneAged(x, y, z)), P.bone, 'plaster');
    // Secondary swept lower rib strut bracing stanchion back to deck
    drawBoneCurve(g, [
      [bx + sx * 2, wheelY + 14, 52, 2.9],
      [bx + sx * 8, 32, 64, 2.5],
      [bx + sx * 6, 48, 76, 2.2],
    ], P.boneAged, P.bone, 'plaster');
    // Iron clamping bands around the mammoth-bone arches (6-connected right onto stanchion!)
    drawThickBeam(g, [cx + sx * 18, 51, 83], [bx + sx * 9, 51, 86], 2.0, 2.0, P.iron, 'iron');
    g.ellipsoid(bx + sx * 7, 34, 96, 3.9, 2.4, 3.9, P.iron, 'iron');
    g.ellipsoid(bx + sx * 8, 66, 86, 3.2, 2.2, 3.2, P.brass, 'brass');
    // Iron spike-cap wrapping bone rear base
    g.box(bx + sx * 2 - 3, wheelY + 10, 48, bx + sx * 2 + 3, wheelY + 17, 56, P.iron, 'iron');
  }

  // 5. Heavy twisted hemp rope-skein torsion bundle (horizontal cylinder across stanchions)
  const skeinY = 29;
  const skeinZ = 78;
  for (let x = cx - 28; x <= cx + 28; x += 1) {
    const isRatchet = Math.abs(x - cx) >= 23 && Math.abs(x - cx) <= 26;
    const isOuterCap = Math.abs(x - cx) >= 27;
    const r = isRatchet ? 6.6 : isOuterCap ? 4.4 : 5.6;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r + 0.1) continue;
        const py = skeinY + dy;
        const pz = skeinZ + dz;
        if (isRatchet) {
          g.set(x, py, pz, d > 5.0 ? P.brass(x, py, pz) : P.iron(x, py, pz), d > 5.0 ? 'brass' : 'iron');
        } else if (isOuterCap) {
          g.set(x, py, pz, P.tire(x, py, pz), 'forged_metal');
        } else {
          // Twisted diagonal helical rope-skein shading
          const twist = Math.sin(Math.atan2(dy, dz) * 4 + x * 0.48);
          const col = twist > 0 ? P.rope(x, py, pz) : P.ropeDark(x, py, pz);
          g.set(x, py, pz, col, 'thatch');
        }
      }
    }
  }
  // Thick wound lashing collars embracing torsion bundle onto stanchion legs
  for (const sx of [-1, 1]) {
    drawConnectedLashing(g, cx + sx * 18, skeinY, skeinZ, 6.4, 4, P.rope, 'thatch', 0.9);
  }

  // 6. Rear winch windlass drum with spoked crank wheels & taut cocking ropes
  const winchY = 26;
  const winchZ = 29;
  for (const sx of [-1, 1]) {
    // Winch upright bracket seated solidly onto rear chassis rail
    g.box(cx + sx * 17 - 2, wheelY + 9, winchZ - 4, cx + sx * 17 + 2, winchY + 9, winchZ + 4, P.oakDarkZY, 'timber');
    g.box(cx + sx * 17 - 3, winchY - 3, winchZ - 3, cx + sx * 17 + 3, winchY + 4, winchZ + 3, P.iron, 'iron');
    // Spoked iron crank handles sticking out laterally past rails
    const hx = cx + sx * 25;
    drawThickBeam(g, [cx + sx * 19, winchY, winchZ], [hx, winchY, winchZ], 1.6, 1.5, P.iron, 'iron');
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + 0.4;
      drawThickBeam(
        g,
        [hx, winchY, winchZ],
        [hx, winchY + Math.sin(a) * 8.5, winchZ + Math.cos(a) * 8.5],
        1.2,
        1.0,
        P.oakXY,
        'timber'
      );
      g.ellipsoid(hx + sx * 1.2, winchY + Math.sin(a) * 8.5, winchZ + Math.cos(a) * 8.5, 1.3, 1.3, 1.3, P.brass, 'brass');
    }
  }
  // Wound rope windlass barrel
  for (let x = cx - 15; x <= cx + 15; x += 1) {
    const r = Math.abs(x - cx) < 11 ? 3.8 : 4.2;
    const isRope = Math.abs(x - cx) < 10;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (Math.hypot(dy, dz) <= r) {
          g.set(
            x,
            winchY + dy,
            winchZ + dz,
            isRope ? ((x + dy) & 1 ? P.rope(x, winchY + dy, winchZ + dz) : P.ropeDark(x, winchY + dy, winchZ + dz)) : P.iron(x, winchY + dy, winchZ + dz),
            isRope ? 'thatch' : 'iron'
          );
        }
      }
    }
  }
  // Iron ratchet wheel beside port winch bracket
  g.ellipsoid(cx - 12, winchY, winchZ, 1.4, 5.8, 5.8, P.tire, 'forged_metal');

  // 7. Heavy iron-banded throwing arm rising from torsion bundle (cocked ready to fire!)
  const armBase = [cx, skeinY, skeinZ];
  const armTip = [cx, 73, 33];
  const armHook = [cx, 57, 48];
  drawThickBeam(g, armBase, armTip, 4.1, 2.8, P.oakZY, 'timber');
  // Iron reinforcing bands & brass rivets wrapped evenly along the throwing arm
  for (const t of [0.22, 0.44, 0.66, 0.84]) {
    const ay = Math.round(armBase[1] + (armTip[1] - armBase[1]) * t);
    const az = Math.round(armBase[2] + (armTip[2] - armBase[2]) * t);
    g.ellipsoid(cx, ay, az, 4.3 - t * 0.8, 3.6, 3.6, P.iron, 'iron');
    g.set(cx - 4, ay, az, P.brass(cx - 4, ay, az), 'brass');
    g.set(cx + 4, ay, az, P.brass(cx + 4, ay, az), 'brass');
  }
  // Heavy iron cocking hook collar on underside of throwing arm
  g.box(cx - 4, armHook[1] - 4, armHook[2] - 2, cx + 4, armHook[1] + 2, armHook[2] + 3, P.tire, 'forged_metal');

  // Taut twin hemp tension ropes from rear winch up to throwing arm hook (>= 2 vox thick -> LOD1-intact!)
  for (const sx of [-1, 1]) {
    strand(g, [[cx + sx * 4, winchY + 3, winchZ + 1], [cx + sx * 3, armHook[1] - 2, armHook[2] - 1]], P.rope, 0.95, 'thatch');
    // Secondary diagonal guide rope anchored from arm side down to rear rail ring
    strand(g, [[cx + sx * 3, armHook[1] + 3, armHook[2] - 4], [cx + sx * 19, wheelY + 11, 24]], P.ropeDark, 0.85, 'thatch');
  }

  // 8. Cupped leather & iron-ribbed throwing scoop cradling a glowing ember-pitch boulder!
  const scoopY = 74;
  const scoopZ = 31;
  // Solid cupped cradle welded directly onto arm tip
  for (let dy = -2; dy <= 7; dy += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        const bowlR = 8.4 + dy * 0.35;
        if (d <= bowlR + 0.5 && (dy <= 0 || d >= bowlR - 2.2)) {
          const isRib = dy > 0 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
          const isLip = dy >= 6;
          const px = cx + dx;
          const py = scoopY + dy;
          const pz = scoopZ + dz;
          if (!g.inBounds(px, py, pz)) continue;
          if (isLip || isRib) {
            g.set(px, py, pz, P.iron(px, py, pz), 'iron');
          } else {
            g.set(px, py, pz, P.leather(px, py, pz), 'fur');
          }
        }
      }
    }
  }
  // Faceted glowing ember-pitch boulder seated squarely INSIDE scoop (y = 75..90)
  const bY = scoopY + 8;
  const bR = 7.4;
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.hypot(dx, dy * 1.05, dz);
        const crag = d > bR - 1.1 ? 0 : (hash3(dx + 19, dy + 13, dz + 29, 71) - 0.5) * 0.65;
        if (d + crag > bR - 0.15) continue;
        const px = cx + dx;
        const py = bY + dy;
        const pz = scoopZ + dz;
        if (!g.inBounds(px, py, pz)) continue;
        // Branching incandescent molten-pitch fissures criss-crossing charred volcanic basalt
        const crackA = Math.abs(Math.sin(dx * 0.45 + dy * 0.35) + Math.cos(dz * 0.48 - dy * 0.28));
        const isFissure = crackA < 0.34 || (dy >= 4 && d > bR - 2.4 && hash3(px, py, pz, 9) > 0.72);
        if (isFissure) {
          g.set(px, py, pz, crackA < 0.14 ? P.emberCore(px, py, pz) : P.emberHot(px, py, pz), 'emissive_rune');
        } else {
          g.set(px, py, pz, mixHex(P.pitchRock(px, py, pz), 0x452218, hash3(px, py, pz, 3) * 0.35), 'stone');
        }
      }
    }
  }
  // Short attached licking pitch flames rising directly off the boulder crown (6-connected!)
  const flames = [
    [cx, bY + 7, scoopZ, 5, 2.2],
    [cx - 3, bY + 6, scoopZ + 2, 4, 1.5],
    [cx + 3, bY + 6, scoopZ - 2, 3, 1.4],
  ];
  for (const [fx, fy, fz, fh, fr] of flames) {
    drawThickBeam(g, [fx, fy - 1, fz], [fx + (fx === cx ? 1 : 0), fy + fh, fz], fr, 0.7, P.emberHot, 'emissive_rune');
    g.set(fx, fy, fz, P.emberCore(fx, fy, fz), 'emissive_rune');
  }

  // 9. Twin tall iron-tipped banner poles rising from outer chassis stanchions (~3.09m tall!)
  for (const sx of [-1, 1]) {
    const px = cx + sx * 29;
    const pz = 56;
    // Heavy bolted timber & iron outrigger bracket attaching pole securely onto chassis rail
    drawIronBandBox(g, Math.min(cx + sx * 20, px), wheelY + 3, pz - 3, Math.max(cx + sx * 20, px), wheelY + 9, pz + 3, P, 'x', 12);
    drawThickBeam(g, [px, wheelY + 5, pz], [px + sx * 3, 93, pz], 1.7, 1.3, P.oakDarkXY, 'timber');
    // Iron finial spearhead crowning pole top
    drawThickBeam(g, [px + sx * 3, 91, pz], [px + sx * 3, 99, pz], 1.9, 0.9, P.tire, 'forged_metal');
    g.ellipsoid(px + sx * 3, 90, pz, 2.0, 1.4, 2.0, P.brass, 'brass');
    // Thick tattered crimson Redfang war-banners hanging outward cleanly beside chassis
    drawRedfangBanner(g, px + sx * 3, 86, pz - 1, 7, 32, P, sx, sx < 0 ? 19 : 47);
  }

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(entryId, g, ctx, {
    pruneStats,
    rawPruned,
    droppedVoxels: rawPruned,
    faction: 'redfang_orc_clan',
    campTemplate: 'orc_rib_palisade_warcamp',
    interactionSockets: INTERACTION_SOCKETS,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

export default buildVisual;
