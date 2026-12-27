/**
 * @file src/content/packs/props_wilds/faction_siege_and_fortifications/sg_copperanvil_steam_drill_bore.js
 * Dwarven Copperanvil subterranean steam tunneling drill-engine (`copper_uplands`, ~3.8m L x 2.3m W x 2.5m H).
 *
 * Sculpted at VS = 0.03125m (32 voxels/meter) using canonical semantic materials only:
 * - Four heavy flanged iron rail-bogie wheels with 6 thick spokes & brass hubcaps grounded flat at y = 0..1
 * - Riveted iron chassis, timber operator foot-deck, coal hopper & side steam piston cylinders
 * - Massive hammered-copper boiler drum with riveted straps, verdigris seam patina & brass gauges
 * - Recessed glowing orange-gold coal firebox behind vertical forged-iron grille bars
 * - Twin flared V-canted brass exhaust smokestacks with dark open throats & steam whistle dome
 * - Monumental triple-helix spiral-fluted forged-steel auger drill cone with bright steel cutting lips
 *
 * Strict hygiene: zero Three.js imports, zero matte_voxel, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  hash2,
  hash3,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'sg_copperanvil_steam_drill_bore';
export const VOXEL_SIZE_METERS = 0.03125;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'forged_metal',
  'glass',
  'iron',
  'metal',
  'stone',
  'timber',
]);

export const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'drill_firebox_cab',
    label: 'Steam Engineer Firebox',
    role: 'operate_siege',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.45 }), yawRad: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.92 }), yawRad: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0, z: -2.5 }), yawRad: 0 }),
  }),
  Object.freeze({
    id: 'drill_pressure_valve',
    label: 'Boiler Pressure Valve',
    role: 'load_ammo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0, z: -0.5 }), yawRad: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0, z: -0.5 }), yawRad: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.85, y: 0, z: -1.0 }), yawRad: Math.PI * 0.5 }),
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

function drawFlangedWheelX(g, xCenter, yCenter, zCenter, outerR, width, inwardSign, P) {
  const hw = Math.floor(width * 0.5);
  const x0 = xCenter - hw;
  const x1 = xCenter + hw;
  const innerRimR = outerR - 3.3;
  const treadR = outerR - 1.6;
  const ir = Math.ceil(outerR + 1.5);

  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const y = yCenter + dy;
      const z = zCenter + dz;
      if (y < 0) continue;
      // Flanged inner rim protrudes slightly farther radially for authentic dwarven rail wheels
      for (let x = x0; x <= x1; x += 1) {
        const isFlange = (inwardSign > 0 ? x === x1 : x === x0);
        const maxR = isFlange ? outerR + 0.8 : outerR;
        if (dist < innerRimR || dist > maxR) continue;
        if (!g.inBounds(x, y, z)) continue;
        if (dist >= treadR) {
          g.set(x, y, pzClamp(z, g.dimZ), P.steelTire(x, y, z), 'forged_metal');
        } else {
          g.set(x, y, z, P.iron(x, y, z), 'iron');
        }
      }
    }
  }
  // Solid bottom contact patch at y = 0..1 guaranteeing LOD1 minY === 0
  for (let x = x0; x <= x1; x += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      g.set(x, 0, zCenter + dz, P.steelTire(x, 0, zCenter + dz), 'forged_metal');
      g.set(x, 1, zCenter + dz, P.steelTire(x, 1, zCenter + dz), 'forged_metal');
    }
  }
  // 6 thick dwarven spokes + forged bolt ring
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    drawThickLine(
      g,
      [xCenter, yCenter, zCenter],
      [xCenter, yCenter + Math.sin(a) * (innerRimR + 1.4), zCenter + Math.cos(a) * (innerRimR + 1.4)],
      1.35,
      1.15,
      P.iron,
      'iron'
    );
  }
  // Massive bolted octagonal brass hubcap
  const ox = inwardSign > 0 ? x0 - 1 : x1 + 1;
  g.ellipsoid(xCenter, yCenter, zCenter, hw + 1.2, 4.2, 4.2, P.iron, 'iron');
  g.ellipsoid(ox, yCenter, zCenter, 1.5, 3.0, 3.0, P.brass, 'brass');
  g.set(ox + (inwardSign > 0 ? -1 : 1), yCenter, zCenter, P.steel(ox, yCenter, zCenter), 'metal');
}

function pzClamp(z, maxZ) {
  return z < 0 ? 0 : z >= maxZ ? maxZ - 1 : z;
}

function drawPressureGauge(g, gx, gy, gz, outSign, P) {
  // Round brass-bezeled pressure gauge protruding cleanly sideways from boiler flank
  g.ellipsoid(gx, gy, gz, 2.2, 4.2, 4.2, P.brass, 'brass');
  const faceX = gx + outSign * 1.4;
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 2.9 && d > 2.2) {
        g.set(faceX, gy + dy, gz + dz, P.glassLens(faceX, gy + dy, gz + dz), 'glass');
      } else if (d <= 2.2) {
        const isNeedle = dy >= 0 && Math.abs(dz - dy) <= 0.6;
        g.set(faceX, gy + dy, gz + dz, isNeedle ? 0x9c2822 : 0xdce4ee, isNeedle ? 'iron' : 'glass');
      }
    }
  }
  g.set(faceX + outSign, gy, gz, P.brass(faceX, gy, gz), 'brass');
}

export function buildVisual(ctx = {}) {
  const VS = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(94, 88, 134, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const P = {
    copper: paint('metal', 0xb86a3a, { variance: 0.10 }),
    copperDark: paint('metal', 0x7a4222, { variance: 0.10 }),
    copperBright: paint('metal', 0xd6894b, { variance: 0.08 }),
    verdigris: paint('metal', 0x4b776a, { variance: 0.11 }),
    brass: paint('metal', 0xc99c3e, { variance: 0.09 }),
    iron: paint('metal', 0x353942, { variance: 0.09 }),
    ironDark: paint('metal', 0x24272e, { variance: 0.09 }),
    steelTire: paint('metal', 0x5d6470, { variance: 0.10 }),
    augerDark: paint('metal', 0x49515e, { variance: 0.09 }),
    steel: paint('metal', 0x9ba6b5, { variance: 0.08 }),
    coal: paint('ashlar', 0x232428, { plane: 'xy', courseH: 3, blockW: 4, variance: 0.11 }),
    runestone: paint('ashlar', 0x61656b, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 }),
    oakXZ: paint('timber', 0x6a492c, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.10 }),
    oakHandle: paint('timber', 0x7a5433, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb88b56, { variance: 0.09 }),
    glassLens: paint('glaze', 0x78c4dc, { variance: 0.06 }),
    coalHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff6b16 : 0xffb838,
    coalCore: () => 0xffec94,
  };

  const cx = 47;
  const fz = 70;
  const bz = 28;
  const wY = 10;
  const wR = 10;

  // 1. Heavy flanged dwarven iron rail-bogie wheels (y = 0..20, wide ~2.25m stance!)
  drawFlangedWheelX(g, cx - 30, wY, fz, wR, 5, 1, P);
  drawFlangedWheelX(g, cx + 30, wY, fz, wR, 5, -1, P);
  drawFlangedWheelX(g, cx - 30, wY, bz, wR, 5, 1, P);
  drawFlangedWheelX(g, cx + 30, wY, bz, wR, 5, -1, P);

  // Solid axles + undercarriage gear box
  g.box(cx - 30, wY - 2, fz - 2, cx + 30, wY + 2, fz + 2, P.ironDark, 'iron');
  g.box(cx - 30, wY - 2, bz - 2, cx + 30, wY + 2, bz + 2, P.ironDark, 'iron');

  // 2. Riveted heavy iron chassis rails, rear operator foot-deck & dwarven stone counterweight
  for (const sx of [-1, 1]) {
    const rx = cx + sx * 22;
    g.box(rx - 4, wY + 2, 10, rx + 4, wY + 9, 82, P.iron, 'iron');
    // Brass chassis rivets every 8 vox along outer face
    for (let z = 14; z <= 78; z += 8) {
      g.set(rx + sx * 4, wY + 5, z, P.brass(rx, wY + 5, z), 'brass');
    }
  }
  // Cross-girders + timber operator footplate at rear (z = 8..28)
  g.box(cx - 25, wY + 2, 10, cx + 25, wY + 7, 80, P.ironDark, 'iron');
  for (let z = 8; z <= 26; z += 1) {
    for (let x = cx - 22; x <= cx + 22; x += 1) {
      g.set(x, wY + 8, z, (x % 4 === 0) ? P.ironDark(x, wY + 8, z) : P.oakXZ(x, wY + 8, z), (x % 4 === 0) ? 'iron' : 'timber');
    }
  }
  // Rear dwarven rune-carved ashlar counterweight bumper block & endgrain buffer pad
  g.box(cx - 26, wY + 2, 7, cx + 26, wY + 7, 11, P.runestone, 'ashlar');
  g.box(cx - 12, wY + 3, 6, cx + 12, wY + 6, 6, P.endgrain, 'endgrain');

  // Rear iron safety handrails & dwarven coal hopper box
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 22, wY + 8, 9, cx + sx * 23, wY + 27, 11, P.iron, 'iron');
    drawThickLine(g, [cx + sx * 22, wY + 26, 10], [cx + sx * 22, wY + 26, 22], 1.1, 1.1, P.brass, 'brass');
  }
  // Side coal bunker heaped with dark coal chunks on port rear footplate
  g.box(cx - 21, wY + 8, 12, cx - 12, wY + 18, 22, P.iron, 'iron');
  g.ellipsoid(cx - 16.5, wY + 18, 17, 4.2, 3.0, 4.2, P.coal, 'stone');
  // Brake lever with endgrain wood handle on starboard side
  drawThickLine(g, [cx + 17, wY + 8, 16], [cx + 17, wY + 26, 13], 1.0, 1.0, P.steel, 'metal');
  g.ellipsoid(cx + 17, wY + 27, 13, 1.5, 1.6, 1.5, P.endgrain, 'endgrain');

  // 3. Riveted hammered-copper horizontal boiler tank (z = 26..74, center y = 37, r = 17.5!)
  const bY = 37;
  const bR = 17.2;
  for (let z = 26; z <= 74; z += 1) {
    const isBand = z === 27 || z === 39 || z === 51 || z === 63 || z === 73;
    const isSmokebox = z >= 68;
    const r = isBand ? bR + 1.0 : bR;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.12) continue;
        // Hollow front smokebox recess behind the forged auger bulkhead later
        const px = cx + dx;
        const py = bY + dy;
        if (!g.inBounds(px, py, z)) continue;
        if (isSmokebox && !isBand) {
          g.set(px, py, z, P.iron(px, py, z), 'iron');
        } else if (isBand) {
          // Alternating rivets standing proud around every boiler strap
          const ang = Math.atan2(dy, dx);
          const rivet = Math.abs(Math.sin(ang * 10)) > 0.90 && d > bR - 0.1;
          g.set(px, py, z, rivet ? P.brass(px, py, z) : P.copperDark(px, py, z), rivet ? 'brass' : 'brass');
        } else {
          // Cause-driven verdigris patina along lower belly seams & hammered warm copper above
          const isBelly = dy < -10 && hash2(px, z, 19) > 0.44;
          const highlight = dy > 9 && Math.abs(dx) < 9 ? 0.35 : 0;
          if (isBelly) {
            g.set(px, py, z, mixHex(P.copperDark(px, py, z), P.verdigris(px, py, z), 0.55), 'brass');
          } else {
            g.set(px, py, z, mixHex(P.copper(px, py, z), P.copperBright(px, py, z), highlight), 'brass');
          }
        }
      }
    }
  }
  // Cradle saddle brackets clasping boiler solidly onto chassis rails (no gap!)
  for (const czSaddle of [34, 52, 68]) {
    g.box(cx - 21, wY + 8, czSaddle - 3, cx + 21, bY - 9, czSaddle + 3, P.ironDark, 'iron');
  }

  // 4. Recessed glowing coal firebox grille integrated seamlessly onto rear face of boiler (z = 19..28)
  const fx0 = cx - 10;
  const fx1 = cx + 10;
  const fy0 = 22;
  const fy1 = 38;
  g.box(fx0 - 2, fy0 - 2, 21, fx1 + 2, fy1 + 2, 29, P.iron, 'iron');
  // Recessed glowing coal chamber cavity (carved 4 vox deep behind grate!)
  g.clearBox(fx0, fy0, 20, fx1, fy1, 24);
  // Blazing glowing orange-amber coal hearth filling right behind the open iron grille bars (z = 23..25)
  for (let y = fy0; y <= fy1; y += 1) {
    for (let x = fx0; x <= fx1; x += 1) {
      const n = hash3(x, y, 24, 41);
      const isDarkCoal = n > 0.84 && y > fy0 + 9;
      if (isDarkCoal) {
        g.set(x, y, 24, P.coal(x, y, 24), 'stone');
        g.set(x, y, 25, P.coal(x, y, 25), 'stone');
      } else {
        const hot = y < fy0 + 10 && Math.abs(x - cx) < 7;
        const col = hot ? P.coalCore(x, y, 24) : P.coalHot(x, y, 24);
        g.set(x, y, 24, col, 'emissive_rune');
        g.set(x, y, 23, col, 'emissive_rune');
      }
    }
  }
  // 3 crisp vertical forged-iron grille bars (spaced widely so blazing fire shines at BOTH LOD0 and LOD1!)
  for (const bx of [fx0 + 5, cx, fx1 - 5]) {
    g.box(bx, fy0, 21, bx, fy1, 21, P.ironDark, 'iron');
  }
  // Brass latched firebox border rivets & angled ashpan lip below
  g.box(fx0 - 2, fy0 - 3, 18, fx1 + 2, fy0 - 1, 22, P.ironDark, 'iron');
  for (const ry of [fy0, fy0 + 8, fy1]) {
    g.set(fx0 - 2, ry, 21, P.brass(fx0 - 2, ry, 21), 'brass');
    g.set(fx1 + 2, ry, 21, P.brass(fx1 + 2, ry, 21), 'brass');
  }

  // 5. Twin side steam manifolds, piston cylinders, steel connecting rods & pressure gauges
  for (const sx of [-1, 1]) {
    const px = cx + sx * 27;
    // Heavy horizontal iron piston cylinder outside widened chassis rail
    drawThickLine(g, [px, wY + 8, 46], [px, wY + 8, 69], 5.2, 5.2, P.iron, 'iron');
    g.ellipsoid(px, wY + 8, 46, 5.5, 5.5, 1.5, P.brass, 'brass');
    g.ellipsoid(px, wY + 8, 69, 5.5, 5.5, 1.5, P.brass, 'brass');
    // Solid iron cylinder mounting bracket anchored straight into chassis rail
    g.box(Math.min(px, cx + sx * 21), wY + 4, 48, Math.max(px, cx + sx * 21), wY + 11, 66, P.ironDark, 'iron');
    // Bright machined steel piston rod linking back to rear & front wheel hubs
    drawThickLine(g, [px + sx * 3, wY + 1, bz], [px + sx * 3, wY + 1, fz], 1.5, 1.5, P.steel, 'metal');
    drawThickLine(g, [px + sx * 2, wY + 8, 46], [px + sx * 3, wY + 3, bz + 12], 1.4, 1.4, P.steel, 'metal');
    // Curved brass steam feed-pipe curving up from piston cylinder straight into copper boiler flank
    strand(g, [
      [px, wY + 12, 56],
      [px, bY - 4, 56],
      [cx + sx * 16, bY, 56],
    ], P.brass, 1.6, 'brass');
    // Side brass pressure gauge perched cleanly on boiler shoulder
    drawPressureGauge(g, cx + sx * 17, bY + 6, 36, sx, P);
  }

  // 6. Twin flared V-canted brass exhaust smokestacks soaring up to y = 79 (~2.47m tall!)
  for (const sx of [-1, 1]) {
    const base = [cx + sx * 7, bY + 14, 57];
    const top = [cx + sx * 12, 77, 57];
    // Cast iron collar ring mounted into copper crown
    g.ellipsoid(base[0], base[1] + 1, base[2], 5.4, 2.5, 5.4, P.iron, 'iron');
    drawThickLine(g, base, top, 3.8, 3.1, P.brass, 'brass');
    // Expansion collar rings mid-stack
    g.ellipsoid(cx + sx * 9.5, 63, 57, 4.4, 1.6, 4.4, P.copperDark, 'brass');
    // Dramatic flared brass tulip crown cowl with recessed dark soot throat
    for (let dy = 0; dy <= 4; dy += 1) {
      const r = 3.6 + dy * 0.78;
      const ir = Math.ceil(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > r + 0.15) continue;
          const x = Math.round(top[0] + dx);
          const y = top[1] + dy;
          const z = top[2] + dz;
          if (!g.inBounds(x, y, z)) continue;
          if (dy >= 2 && d < r - 1.5) {
            if (dy === 2) g.set(x, y, z, 0x16171b, 'stone');
            continue;
          }
          g.set(x, y, z, dy === 4 ? P.copperDark(x, y, z) : P.brass(x, y, z), 'brass');
        }
      }
    }
  }
  // Central brass steam-whistle dome nestled between twin exhaust stacks
  g.ellipsoid(cx, bY + 18, 41, 6.2, 5.4, 6.2, P.copper, 'brass');
  g.ellipsoid(cx, bY + 23, 41, 2.6, 2.2, 2.6, P.brass, 'brass');
  drawThickLine(g, [cx, bY + 23, 41], [cx, bY + 30, 41], 1.2, 1.0, P.steel, 'metal');

  // 7. Heavy circular gear bulkhead housing (z = 72..83) + 12 protruding brass gear teeth!
  const augY = 33;
  const bhR = 20.5;
  for (let z = 72; z <= 82; z += 1) {
    const isTeeth = z >= 76 && z <= 79;
    const ir = Math.ceil(bhR + 2.8);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy);
        const py = augY + dy;
        const px = cx + dx;
        if (py < 12 || !g.inBounds(px, py, z)) continue;
        if (isTeeth) {
          const ang = Math.atan2(dy, dx);
          const tooth = Math.cos(ang * 12) > 0.35;
          if (d <= bhR + (tooth ? 2.4 : 0.0)) {
            g.set(px, py, z, d > bhR - 1.5 ? P.brass(px, py, z) : P.ironDark(px, py, z), d > bhR - 1.5 ? 'brass' : 'iron');
          }
        } else if (d <= bhR) {
          g.set(px, py, z, d > bhR - 2.4 ? P.iron(px, py, z) : P.ironDark(px, py, z), 'iron');
        }
      }
    }
  }
  // Angled forged-iron protective bumper cowcatcher skirt bridging bulkhead to chassis rails
  g.box(cx - 21, 12, 74, cx + 21, 20, 81, P.iron, 'iron');
  g.box(cx - 22, 12, 81, cx + 22, 15, 84, P.steelTire, 'forged_metal');

  // 8. Massive spiral-fluted forged-steel auger drill cone (z = 82..129 -> ~1.5m protruding cone!)
  const augZ0 = 82;
  const augZ1 = 128;
  const augLen = augZ1 - augZ0;
  const baseConeR = 17.0;
  const turns = 2.15;
  const flutes = 3;

  for (let z = augZ0; z <= augZ1; z += 1) {
    const t = (z - augZ0) / augLen;
    // Tapered parabolic forged-steel core cone
    const coreR = Math.max(1.2, (baseConeR * 0.64) * Math.pow(1 - t, 0.88));
    // Flaring cutting helix ridge extending boldly outward beyond core!
    const ridgeAdd = Math.max(1.6, 6.8 * Math.pow(1 - t, 0.68));
    const maxCheckR = Math.ceil(coreR + ridgeAdd + 1.0);
    const twistPhase = t * Math.PI * 2 * turns;

    for (let dy = -maxCheckR; dy <= maxCheckR; dy += 1) {
      for (let dx = -maxCheckR; dx <= maxCheckR; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > coreR + ridgeAdd + 0.15) continue;
        const px = cx + dx;
        const py = augY + dy;
        if (!g.inBounds(px, py, z)) continue;

        if (d <= coreR) {
          g.set(px, py, z, P.augerDark(px, py, z), 'forged_metal');
        } else {
          // Exact signed helical angular wave for 3 thick crisp raised spiral flutes (LOD1-surviving!)
          const ang = Math.atan2(dy, dx);
          let best = -1;
          for (let f = 0; f < flutes; f += 1) {
            const fAng = ang - twistPhase - (f * Math.PI * 2) / flutes;
            const c = Math.cos(fAng);
            if (c > best) best = c;
          }
          // Thick blade profile so even outer spiral crests span >= 2 voxels at LOD0 & survive LOD1 cleanly!
          const ridgeThresh = 0.60 + t * 0.08;
          if (best >= ridgeThresh) {
            const radialT = (d - coreR) / Math.max(1, ridgeAdd);
            const isCuttingLip = best > 0.90 && radialT > 0.45;
            if (isCuttingLip) {
              g.set(px, py, z, P.steel(px, py, z), 'metal');
            } else {
              g.set(px, py, z, radialT > 0.7 ? P.steelTire(px, py, z) : P.augerDark(px, py, z), 'forged_metal');
            }
          }
        }
      }
    }
  }
  // Forward hardened pilot cutter tip welded onto all 3 converging spiral flutes!
  drawThickLine(g, [cx, augY, augZ1 - 2], [cx, augY, augZ1 + 3], 2.2, 0.75, P.steel, 'metal');

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(entryId, g, ctx, {
    pruneStats,
    rawPruned,
    droppedVoxels: rawPruned,
    faction: 'commonwealth_copperanvil',
    atlasBeltId: 'copper_uplands',
    interactionSockets: INTERACTION_SOCKETS,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

export default buildVisual;
