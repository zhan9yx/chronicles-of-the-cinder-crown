/**
 * @file src/content/packs/biomes/submerged_and_abyssal_wonders/wondersA.js
 * Two monumental pure-data geological and crystalline biome wonders (vs = 0.05m):
 *   1. `wnd_coastal_giant_coral_amphitheater` (coastal_saltmarsh_harbor)
 *   2. `wnd_deepwell_split_amethyst_geode` (underdark_mycelium_cavern)
 *
 * Zero Three.js imports, zero static fluids, zero fallback solid types,
 * zero spaced middots, zero emoji.
 */

import {
  BLOCK_Q,
  ID_AMETHYST_GEODE,
  ID_CORAL_AMPHITHEATER,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  buildWonderHandle,
  clamp,
  drawCoralFan,
  drawCrystalSpire,
  drawEllipticalArch,
  drawTube,
  fbm2,
  lerp,
  lerpColorHex,
  paint,
  pick,
  qHash2,
  qHash3,
  safeSet,
  smoothstep,
  stampAligned2x2Node,
  stampEllipsoid,
} from './wonderPrimitives.js';

export const CORAL_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'coastal_coral_tidal_basin_upper',
    kind: 'tidepool_basin',
    initialMass: 0,
    dryShell: true,
    forbidStaticWater: true,
    closedShell: true,
    rimY: 0.7,
    floorY: 0.5,
    innerRadiusM: 0.92,
  }),
  Object.freeze({
    id: 'coastal_coral_tidal_basin_lower',
    kind: 'tidepool_basin',
    initialMass: 0,
    dryShell: true,
    forbidStaticWater: true,
    closedShell: true,
    rimY: 0.4,
    floorY: 0.2,
    innerRadiusM: 1.15,
  }),
]);

// ============================================================================
// 1. wnd_coastal_giant_coral_amphitheater (~5.40 x 3.90 x 4.60m, vs = 0.05m)
//    Target biome: coastal_saltmarsh_harbor
//    Sweeping tide-carved limestone reef crescent, terraced DRY tidal shell
//    basins, giant scalloped clam-shell altar, branching rose-coral fans,
//    and glowing sea-jade barnacle pearl nodes (even 2x2x2 aligned).
// ============================================================================

export function buildCoastalGiantCoralAmphitheater(ctx = {}) {
  const dimX = 108;
  const dimY = 82;
  const dimZ = 96;
  const cx = 54;
  const cz = 48;
  const matKeys = ['stone', 'ashlar', 'plaster', 'glaze', 'foliage', 'sand', 'emissive_rune'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const darkTideStone = [0x24303a, 0x2f3d48, 0x3b4b57, 0x485865];
  const limestoneStrata = [0x8d8f88, 0xa2a094, 0xb5b0a0, 0xc7c0ae, 0xd4cbb8];
  const chalkSaltPal = [0xc2c4be, 0xd2d3cd, 0xe1e0d9];
  const shellSandPal = [0xb2a58c, 0xc6b99e, 0xd7ccb3];
  const dryBasinGlaze = [0x1c4b52, 0x256268, 0x307a7e, 0x419492];
  const upperBasinGlaze = [0x215c64, 0x2d777c, 0x3c9192, 0x56aca8];
  const coralRosePal = [0x761e3c, 0x9f2e50, 0xc94967, 0xe47488, 0xf2a7b4];
  const coralPeachPal = [0x92352b, 0xb94d3c, 0xd96e52, 0xeb9875, 0xf4be9e];
  const kelpPal = [0x1a5136, 0x276d44, 0x3a8c53, 0x55aa64];
  const mossRimPal = [0x2e6638, 0x428141, 0x5c9a4d, 0x77b05c];
  const clamExtPal = [0xb8b2a6, 0xcbc4b8, 0xddd6c9, 0xeae3d7];
  const clamNacrePal = [0xc8dbe0, 0xd9eceb, 0xe8d9e4, 0xd4e6f0];
  const jadePearlCore = [0x2fe2b8, 0x56f5cf, 0x8cffdf];

  const paintLimestone = paint('ashlar', 0xb6b0a0, { courseH: 5, blockW: 16, blockD: 14, mortar: true, variance: 0.08 });
  const paintWetStone = paint('ashlar', 0x3a4854, { courseH: 4, blockW: 14, blockD: 12, mortar: false, variance: 0.08 });
  const paintGlaze = paint('glaze', 0x2d7278, { variance: 0.08 });
  const paintChalk = paint('plaster', 0xd6d4cc, { variance: 0.06 });

  // 1) Broad wave-scoured reef apron and stepped dry tidal shell basins
  for (let z = 4; z < dimZ - 4; z += 1) {
    for (let x = 6; x < dimX - 6; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = dx / 46.5;
      const nz = dz / 41.5;
      const ang = Math.atan2(nz, nx); // +PI/2 = front (+Z), -PI/2 = rear (-Z)
      const lobe = 1.0
        + Math.sin(ang * 3 + 0.4) * 0.08
        + Math.cos(ang * 5 - 0.6) * 0.05
        + Math.sin(ang * 7 + 1.1) * 0.03;
      const r = Math.hypot(nx, nz) / lobe;
      if (r > 1.0) continue;

      const frontOpen = clamp(Math.sin(ang), -1, 1); // +1 front, -1 rear
      const crescentWeight = clamp((0.68 - frontOpen) / 1.48, 0, 1); // 0 front opening, 1 rear cliff
      const dist = Math.hypot(dx, dz + 2);
      const ridgeNoise = (fbm2(x, z, 10, 41) - 0.5) * 9.5;

      // Determine sweeping crescent reef height profile with natural stepped rear karst slope
      let h = 3;
      if (r > 0.85) {
        const rearTalus = frontOpen < -0.15 ? (1.0 - r) * 34 * (0.65 + fbm2(x, z, 7, 19) * 0.7) : (1.0 - r) * 20;
        h = Math.max(2, Math.round(2 + rearTalus));
      } else {
        // Outer horseshoe amphitheater wall with sloping stepped rear buttresses (zero flat drum!)
        const wallBand = smoothstep(0.42, 0.70, r) * (1 - smoothstep(0.76, 0.96, r));
        const backTower = Math.pow(crescentWeight, 1.3);
        const wingButtress = Math.exp(-Math.pow((Math.abs(ang + 0.35) - 0.95) * 2.2, 2)) * 12
          + Math.exp(-Math.pow((Math.abs(ang + 2.79) - 0.95) * 2.2, 2)) * 12;
        const karstRib = Math.sin(ang * 11 + fbm2(x, z, 9, 61) * 1.8) * 5.0 * crescentWeight;
        const stepWall = wallBand * (8 + backTower * 36 + wingButtress * 0.48 + ridgeNoise + karstRib);

        // Stepped terraced bowl interior (zero static water — glazed dry stone basins!)
        const inUpperBasin = dist < 19.5 && z < cz + 9;
        const inLowerBasin = dist >= 18.0 && dist < 32.5 && z > cz - 4 && z < cz + 30;
        if (wallBand > 0.18 && backTower > 0.12) {
          h = Math.max(6, Math.round(6 + Math.floor(stepWall / 3) * 3));
        } else if (inUpperBasin) {
          const rim = dist > 16.5;
          h = rim ? 14 : 10;
        } else if (inLowerBasin) {
          const rim = dist > 29.0 || z > cz + 26.5;
          h = rim ? 8 : 4;
        } else {
          h = Math.max(3, Math.round(4 + (1 - r) * 6 + ridgeNoise * 0.22));
        }
      }

      const isRearFoot = z < cz - 24 && Math.abs(dx) < 20;
      const maxH = clamp(Math.round(h), 2, 54);
      const q = qHash2(x, z, 307, BLOCK_Q);

      for (let y = 0; y <= maxH; y += 1) {
        if (y <= 1) {
          g.set(x, y, z, y === 0 ? darkTideStone[0] : paintWetStone(x, y, z), 'stone');
        } else if (y < 7 && (r > 0.72 || isRearFoot)) {
          const tBand = clamp(y / 8 + q * 0.2, 0, 0.99);
          g.set(x, y, z, lerpColorHex(paintWetStone(x, y, z), pick(darkTideStone, tBand), 0.4), 'stone');
        } else if (y === maxH && dist < 16.5 && z < cz + 9 && maxH === 10) {
          const gTone = lerpColorHex(paintGlaze(x, y, z), pick(upperBasinGlaze, clamp(1 - dist / 18, 0, 0.99)), 0.58);
          g.set(x, y, z, gTone, 'glaze');
        } else if (y === maxH && dist < 29.2 && dist >= 18.0 && z > cz - 4 && z < cz + 26.8 && maxH === 4) {
          const gTone = lerpColorHex(paintGlaze(x, y, z), pick(dryBasinGlaze, clamp(0.25 + q * 0.6, 0, 0.99)), 0.62);
          g.set(x, y, z, gTone, 'glaze');
        } else if (y === maxH && ((maxH === 14 && dist >= 16.2 && dist < 20.5) || (maxH === 8 && dist >= 28.8 && dist < 33.2))) {
          g.set(x, y, z, lerpColorHex(paintChalk(x, y, z), pick(chalkSaltPal, q), 0.45), 'plaster');
        } else if (y === maxH && r > 0.72 && frontOpen > 0.15) {
          g.set(x, y, z, pick(shellSandPal, clamp(0.25 + q * 0.7, 0, 0.99)), 'sand');
        } else if (y === maxH && maxH >= 15 && q > 0.34 && z < cz + 8) {
          g.set(x, y, z, pick(mossRimPal, clamp(q * 0.9, 0, 0.99)), 'foliage');
        } else {
          const band = Math.sin(y * 0.44 + fbm2(x, z, 15, 73) * 2.2);
          const tone = band > 0.32
            ? lerpColorHex(paintLimestone(x, y, z), limestoneStrata[4], 0.35)
            : lerpColorHex(paintLimestone(x, y, z), limestoneStrata[0], band < -0.3 ? 0.38 : 0.08);
          g.set(x, y, z, tone, band < -0.45 && y < 22 ? 'stone' : 'ashlar');
        }
      }

      if (maxH <= 4 && frontOpen > 0.35 && r > 0.56 && r < 0.86 && q > 0.38) {
        g.set(x, maxH, z, pick(shellSandPal, q), 'sand');
      }
    }
  }

  // Sculpted organic karst erosion buttress ribs breaking up the rear exterior wall
  const rearButtresses = [
    [[cx - 21, 2, cz - 37], [cx - 19, 16, cz - 33], [cx - 17, 32, cz - 28], [cx - 15, 44, cz - 23]],
    [[cx - 7, 2, cz - 39], [cx - 6, 18, cz - 35], [cx - 5, 30, cz - 30], [cx - 3, 40, cz - 25]],
    [[cx + 7, 2, cz - 39], [cx + 6, 17, cz - 35], [cx + 5, 31, cz - 29], [cx + 4, 41, cz - 25]],
    [[cx + 21, 2, cz - 36], [cx + 19, 16, cz - 32], [cx + 17, 31, cz - 27], [cx + 15, 43, cz - 23]],
  ];
  rearButtresses.forEach((pts, idx) => {
    drawTube(g, pts, 6.2, 3.6, (vx, vy, vz) => {
      const band = Math.sin(vy * 0.48 + idx);
      if (vy > 28 && qHash3(vx, vy, vz, 303 + idx, 3) > 0.55) {
        return { color: pick(mossRimPal, 0.55), mat: 'foliage' };
      }
      return {
        color: vy < 9
          ? paintWetStone(vx, vy, vz)
          : lerpColorHex(paintLimestone(vx, vy, vz), band > 0.2 ? limestoneStrata[4] : limestoneStrata[0], 0.3),
        mat: vy < 9 || band < -0.5 ? 'stone' : 'ashlar',
      };
    }, { steps: 26, minR: 2.8, fluteAmp: 1.0, fluteFreq: 5, fluteTwist: 0.08 });
  });

  // 2) Dramatic sweeping rear reef-wall cliff terraces and proud fossil ammonite reliefs
  for (let i = 0; i < 2; i += 1) {
    const side = i === 0 ? -1 : 1;
    const pts = [
      [cx + side * 34, 4, cz + 14],
      [cx + side * 36, 18, cz + 2],
      [cx + side * 31, 34, cz - 14],
      [cx + side * 20, 48, cz - 24],
    ];
    drawTube(g, pts, 9.2, 5.4, (vx, vy, vz, t) => {
      const band = Math.sin(vy * 0.52 + t * 2.5);
      const col = vy < 9
        ? paintWetStone(vx, vy, vz)
        : lerpColorHex(paintLimestone(vx, vy, vz), band > 0.25 ? limestoneStrata[4] : limestoneStrata[1], 0.35);
      return { color: col, mat: vy < 9 ? 'stone' : 'ashlar' };
    }, { steps: 32, minR: 3.5, fluteAmp: 1.2, fluteFreq: 5, fluteTwist: 0.08 });
  }

  // Towering central-rear limestone reef arch bridge soaring over the clam-shell altar!
  drawEllipticalArch(g, [
    [cx - 29, 32, cz - 16],
    [cx - 18, 57, cz - 20],
    [cx, 69, cz - 21],
    [cx + 18, 58, cz - 20],
    [cx + 29, 32, cz - 16],
  ], {
    steps: 48,
    rxFn: (t) => 4.4 + Math.sin(t * Math.PI) * 1.4,
    ryFn: (t) => 4.0 + Math.sin(t * Math.PI) * 1.6,
    upRef: [0, 0, 1],
    grooveAmp: 0.14,
    sampleFn: (vx, vy, vz, t, u, v) => {
      const strata = Math.sin(vy * 0.48 + vx * 0.08);
      if (v > 0.45 && Math.abs(u) < 0.72 && qHash3(vx, vy, vz, 88, 3) > 0.32) {
        return { color: pick(mossRimPal, clamp(0.35 + strata * 0.3, 0, 0.99)), mat: 'foliage' };
      }
      if (u < -0.55) {
        return { color: lerpColorHex(paintChalk(vx, vy, vz), limestoneStrata[3], 0.3), mat: 'plaster' };
      }
      return {
        color: lerpColorHex(paintLimestone(vx, vy, vz), strata > 0.2 ? limestoneStrata[4] : limestoneStrata[0], 0.28),
        mat: strata < -0.4 ? 'stone' : 'ashlar',
      };
    },
  });

  // Ensure crisp even/odd crown cap at arch apex for LOD1 drift <= 1%
  for (let x = cx - 4; x <= cx + 3; x += 1) {
    for (let z = cz - 23; z <= cz - 19; z += 1) {
      safeSet(g, x, 72, z, pick(mossRimPal, 0.6), 'foliage');
      safeSet(g, x, 73, z, pick(mossRimPal, 0.8), 'foliage');
    }
  }

  // Proud spiral ammonite fossil reliefs etched right on the outer rear karst face
  const drawAmmonite = (ax, ay, azBase, rMax) => {
    for (let a = 0; a < 11.2; a += 0.14) {
      const rr = rMax * (a / 11.2);
      const px = Math.round(ax + Math.cos(a) * rr);
      const py = Math.round(ay + Math.sin(a) * rr);
      // Sample actual rear wall exterior Z so spiral relief always protrudes visibly!
      let outerZ = azBase;
      for (let z = 4; z <= cz - 18; z += 1) {
        if (g.inBounds(px, py, z) && g.get(px, py, z) !== 0) {
          outerZ = z;
          break;
        }
      }
      const thick = 1.05 + (a / 11.2) * 0.72;
      stampEllipsoid(g, px, py, outerZ + 0.35, thick, thick, 1.15, () => ({
        color: pick(chalkSaltPal, clamp(0.28 + (Math.sin(a * 3.5) * 0.5 + 0.5) * 0.62, 0, 0.99)),
        mat: 'plaster',
      }));
    }
  };
  drawAmmonite(cx - 14, 21, cz - 30, 5.6);
  drawAmmonite(cx + 13, 24, cz - 30, 5.4);

  // Rear cliff cascade kelp & sea-grass ribbons draped over outer buttresses
  const kelpAnchors = [
    [cx - 33, 33, cz - 16, -2, -1],
    [cx - 22, 46, cz - 26, -1, -2.5],
    [cx - 4, 39, cz - 32, 0, -2.8],
    [cx + 19, 48, cz - 25, 1, -2.5],
    [cx + 32, 34, cz - 15, 2, -1],
  ];
  for (const [kx, ky, kz, ox, oz] of kelpAnchors) {
    drawTube(g, [
      [kx, ky, kz],
      [kx + ox * 1.4, ky - 7, kz + oz * 1.6],
      [kx + ox * 2.0, ky - 16, kz + oz * 1.8],
      [kx + ox * 1.6, ky - 23, kz + oz * 1.2],
    ], 1.7, 1.2, (vx, vy, vz, t) => ({
      color: pick(kelpPal, clamp(0.2 + (1 - t) * 0.72, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 18, minR: 1.2 });
  }

  // Rear coral plumes peeking off the back karst ledges so Back 3/4 feels alive
  drawCoralFan(g, [cx - 15, 36, cz - 28], { yaw: Math.PI + 0.3, height: 14, spread: 8, branches: 4, palette: coralRosePal, tiltZ: -2 });
  drawCoralFan(g, [cx + 16, 35, cz - 28], { yaw: Math.PI - 0.3, height: 13, spread: 8, branches: 4, palette: coralPeachPal, tiltZ: -2 });

  // 3) Giant Scalloped Clam-Shell Altar centered in the upper terraced basin facing +Z
  const altarX = cx;
  const altarY = 12;
  const altarZ = cz - 4;

  // Raised circular limestone altar pedestal
  stampEllipsoid(g, altarX, altarY - 1, altarZ, 13.5, 4.5, 11.5, (vx, vy, vz) => ({
    color: vy <= altarY - 2 ? paintWetStone(vx, vy, vz) : paintLimestone(vx, vy, vz),
    mat: vy <= altarY - 2 ? 'stone' : 'ashlar',
  }));

  // Lower fluted giant clam valve cradling the glowing pearl cluster
  for (let iz = -9; iz <= 12; iz += 1) {
    for (let ix = -14; ix <= 14; ix += 1) {
      const rx = ix / 13.5;
      const rz = (iz - 1.5) / 10.5;
      const r = Math.hypot(rx, rz);
      if (r > 1.0) continue;
      const fanAng = Math.atan2(ix, iz + 8);
      const flute = Math.cos(fanAng * 11) * 1.15 * smoothstep(0.2, 0.92, r);
      const bowlY = altarY + 2 + Math.pow(r, 1.6) * 5.4 + flute;
      const topY = Math.round(bowlY);
      const botY = altarY + 1;
      for (let y = botY; y <= topY; y += 1) {
        const isInner = y >= topY - 1 && r < 0.88;
        g.set(
          altarX + ix,
          y,
          altarZ + iz,
          isInner
            ? pick(clamNacrePal, clamp(0.2 + Math.sin(fanAng * 11) * 0.35 + r * 0.35, 0, 0.99))
            : pick(clamExtPal, clamp(0.25 + (y - botY) / 7, 0, 0.99)),
          isInner ? 'glaze' : 'plaster'
        );
      }
    }
  }

  // Towering upper fluted clam-shell valve arching behind & above the pearl like an apse
  for (let angleDeg = -76; angleDeg <= 76; angleDeg += 1.5) {
    const rad = (angleDeg * Math.PI) / 180;
    const scallopRib = Math.cos(rad * 7.5);
    const maxLen = 22.8 + scallopRib * 2.2 - Math.abs(angleDeg) * 0.04;
    for (let d = 0; d <= maxLen; d += 0.8) {
      const frac = d / maxLen;
      const sx = altarX + Math.sin(rad) * d * 0.96;
      const sy = altarY + 4 + Math.cos(rad) * d * 0.98 + Math.sin(frac * Math.PI) * 3.0;
      const sz = altarZ - 6 - Math.pow(frac, 1.2) * 4.2 + scallopRib * 1.55 * smoothstep(0.18, 0.92, frac);
      for (let dz = -1; dz <= 1; dz += 1) {
        const vx = Math.round(sx);
        const vy = Math.round(sy);
        const vz = Math.round(sz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        const isInner = dz >= 0;
        const nacreT = clamp(0.15 + frac * 0.5 + (scallopRib * 0.5 + 0.5) * 0.3, 0, 0.99);
        g.set(
          vx,
          vy,
          vz,
          isInner ? pick(clamNacrePal, nacreT) : pick(clamExtPal, clamp(0.25 + frac * 0.65, 0, 0.99)),
          isInner ? 'glaze' : 'plaster'
        );
      }
    }
  }

  // Giant glowing sea-jade altar pearl (aligned on even 2x2x2 blocks!) surrounded by nacre halo
  stampEllipsoid(g, altarX, altarY + 7, altarZ + 1, 5.4, 5.2, 5.4, (vx, vy, vz, nx, ny, nz, d2) => ({
    color: lerpColorHex(clamNacrePal[1], jadePearlCore[1], clamp(0.25 + (1 - d2) * 0.55, 0, 1)),
    mat: 'glaze',
  }));
  // Exposed radiant pearl heart crown visible straight from front 3/4!
  stampAligned2x2Node(g, altarX - 1, altarY + 8, altarZ + 2, (vx, vy, vz, lx, ly) =>
    pick(jadePearlCore, clamp(0.4 + ly * 0.5, 0, 0.99)), 'emissive_rune', 1);

  // 4) Sculptural Branching Rose-Coral & Peach-Coral Fans framing the amphitheater
  drawCoralFan(g, [cx - 28, 22, cz - 8], { yaw: 0.45, height: 22, spread: 13, branches: 5, palette: coralRosePal, tiltX: 3, tiltZ: 2 });
  drawCoralFan(g, [cx + 28, 22, cz - 8], { yaw: -0.45, height: 22, spread: 13, branches: 5, palette: coralRosePal, tiltX: -3, tiltZ: 2 });
  drawCoralFan(g, [cx - 33, 14, cz + 8], { yaw: 1.05, height: 16, spread: 10, branches: 4, palette: coralPeachPal, tiltX: 2, tiltZ: 3 });
  drawCoralFan(g, [cx + 33, 14, cz + 8], { yaw: -1.05, height: 16, spread: 10, branches: 4, palette: coralPeachPal, tiltX: -2, tiltZ: 3 });
  drawCoralFan(g, [cx - 16, 48, cz - 20], { yaw: 0.15, height: 17, spread: 11, branches: 5, palette: coralRosePal, tiltZ: 1 });
  drawCoralFan(g, [cx + 16, 49, cz - 20], { yaw: -0.15, height: 17, spread: 11, branches: 5, palette: coralRosePal, tiltZ: 1 });
  drawCoralFan(g, [cx - 18, 12, cz + 14], { yaw: 0.85, height: 11, spread: 7, branches: 3, palette: coralPeachPal });
  drawCoralFan(g, [cx + 18, 12, cz + 14], { yaw: -0.85, height: 11, spread: 7, branches: 3, palette: coralPeachPal });

  // 5) Glowing Sea-Jade Barnacle Pearl Nodes seated firmly along basin rims & front altar apron
  const barnacleNodes = [
    [cx - 20, 14, cz + 6],
    [cx + 20, 14, cz + 6],
    [cx - 14, 14, cz + 10],
    [cx + 14, 14, cz + 10],
    [cx - 26, 8, cz + 22],
    [cx + 26, 8, cz + 22],
    [cx - 10, 8, cz + 26],
    [cx + 10, 8, cz + 26],
  ];
  for (const [bx, by, bz] of barnacleNodes) {
    stampEllipsoid(g, bx, by - 1, bz, 3.3, 2.8, 3.3, (vx, vy, vz) => ({
      color: pick(chalkSaltPal, clamp((vy - (by - 3)) / 5, 0, 0.99)),
      mat: 'plaster',
    }));
    stampAligned2x2Node(g, bx, by + 1, bz, jadePearlCore[1], 'emissive_rune', 0);
  }

  return buildWonderHandle(ID_CORAL_AMPHITHEATER, g, ctx, {
    subBiomeId: 'coastal_saltmarsh_harbor',
    fluidContainers: CORAL_FLUID_CONTAINERS,
  });
}

// ============================================================================
// 2. wnd_deepwell_split_amethyst_geode (~5.00 x 4.50 x 4.60m, vs = 0.05m)
//    Target biome: underdark_mycelium_cavern
//    Massive cracked dark-basalt volcanic boulder split wide open exposing
//    layered agate rind and a glowing cavern lined with amethyst spires.
// ============================================================================

export function buildDeepwellSplitAmethystGeode(ctx = {}) {
  const dimX = 108;
  const dimY = 92;
  const dimZ = 96;
  const cx = 54;
  const cz = 48;
  const matKeys = ['stone', 'ashlar', 'plaster', 'glaze', 'emissive_rune', 'soil'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  // Lifted cool blue-slate basalt highlights so volcanic facets read sharply in AO!
  const basaltOuter = [0x262530, 0x353342, 0x454354, 0x575469];
  const agateSlate = [0x5d5770, 0x766f8d, 0x9189a8];
  const agateCream = [0xc9c2d1, 0xdcd5e3, 0xebe6f0];
  const agateVioletRim = [0x5b3b82, 0x724aa3, 0x8b5ec4];
  const amethystRoot = [0x36145f, 0x481e7c, 0x5c299c];
  const amethystShaft = [0x7430c2, 0x8d42de, 0xa55cf0];
  const amethystTip = [0xc58cf9, 0xdcb4fc, 0xf0e3ff];
  const runeHeart = [0xd67aff, 0xe8a3ff, 0xf7d4ff];
  const screeSoil = [0x2b242d, 0x39303c, 0x483c4b];

  const paintBasalt = paint('ashlar', 0x3f3c4e, { courseH: 6, blockW: 12, blockD: 12, mortar: false, variance: 0.09 });
  const paintAgate = paint('plaster', 0xdbd4e2, { variance: 0.05 });
  const paintCrystal = paint('glaze', 0x883ed9, { variance: 0.09 });

  // 1) Broad volcanic scree & dark cavern soil apron grounded solidly at y = 0..1
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 8; x < dimX - 8; x += 1) {
      const nx = (x - cx) / 45.5;
      const nz = (z - cz) / 40.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.3) * 0.08 + Math.cos(ang * 6 - 0.5) * 0.05;
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const edge = clamp(1 - r2, 0, 1);
      const n = (fbm2(x, z, 9, 131) - 0.5) * 4.0;
      const h = Math.max(2, Math.round(2 + Math.pow(edge, 0.85) * 10 + n * edge));
      const q = qHash2(x, z, 409, BLOCK_Q);
      for (let y = 0; y <= h; y += 1) {
        if (y <= 1 || y === h) {
          g.set(x, y, z, pick(screeSoil, clamp(0.2 + q * 0.72, 0, 0.99)), 'soil');
        } else {
          g.set(x, y, z, paintBasalt(x, y, z), 'stone');
        }
      }
    }
  }

  // 2) Massive cracked basalt boulder split into two angled open jaws fused at rear/floor cradle
  const geodeCenterY = 43;
  const geodeCenterZ = cz - 3;
  const rxOut = 37.5;
  const ryOut = 39.5;
  const rzOut = 33.5;

  for (let y = 2; y < dimY - 4; y += 1) {
    for (let z = 8; z < dimZ - 10; z += 1) {
      for (let x = 8; x < dimX - 8; x += 1) {
        const rawX = x - cx;
        const rawY = y - geodeCenterY;
        const rawZ = z - geodeCenterZ;

        // Bold columnar volcanic facets breaking up spherical egg contour
        const angXZ = Math.atan2(rawZ, rawX);
        const facetFlare = smoothstep(10, -28, rawY) * 0.14;
        const crag = (Math.sin(angXZ * 7 + y * 0.08) * 0.065 + Math.cos(y * 0.15 - angXZ * 4) * 0.045) - facetFlare;
        const dNorm = Math.hypot(rawX / rxOut, rawY / ryOut, rawZ / rzOut) + crag;
        if (dNorm > 1.0) continue;

        const openFront = smoothstep(-2, 22, rawZ);
        const cleftHalfWidth = openFront * (20.5 - Math.max(0, -rawY - 12) * 0.35);
        const yArchLim = 31.5 - Math.pow(rawX / 28.5, 2) * 9.0;

        const isFrontSplit = rawZ > -2 && Math.abs(rawX) < cleftHalfWidth && rawY > -28 && rawY < yArchLim;
        const dIn = Math.hypot(rawX / 26.8, rawY / 28.8, (rawZ - 3.5) / 23.5);
        const isHollow = dIn < 1.0 && rawY > -29;

        if (isFrontSplit || isHollow) continue;

        const splitRimDist = Math.abs(rawZ - (2 - Math.abs(rawX) * 0.16));
        const nearFrontCut = rawZ > -6 && (dIn < 1.32 || splitRimDist < 7.0);
        const isOuterCrust = dNorm > 0.87;
        const isInnerVug = dIn < 1.10 && rawY > -31;

        if (isOuterCrust && !nearFrontCut) {
          const ridge = Math.sin(angXZ * 8 + y * 0.15);
          const col = ridge > 0.45
            ? lerpColorHex(paintBasalt(x, y, z), basaltOuter[3], 0.52)
            : pick(basaltOuter, clamp(0.18 + qHash3(x, y, z, 55, 3) * 0.72, 0, 0.99));
          g.set(x, y, z, col, ridge > 0.62 ? 'ashlar' : 'stone');
        } else if (isInnerVug) {
          g.set(x, y, z, pick(amethystRoot, clamp(0.2 + qHash3(x, y, z, 91, 2) * 0.72, 0, 0.99)), 'glaze');
        } else if (nearFrontCut && dNorm < 0.96) {
          // Wide, unmistakable concentric multi-band agate & chalcedony fracture cross-section!
          const band = (dNorm - 0.62) / 0.34;
          if (band > 0.78) {
            g.set(x, y, z, pick(agateSlate, clamp(0.35 + qHash3(x, y, z, 19, 3) * 0.6, 0, 0.99)), 'ashlar');
          } else if (band > 0.46) {
            g.set(x, y, z, lerpColorHex(paintAgate(x, y, z), pick(agateCream, band), 0.55), 'plaster');
          } else if (band > 0.24) {
            g.set(x, y, z, pick(agateSlate, 0.72), 'ashlar');
          } else {
            g.set(x, y, z, pick(agateVioletRim, clamp(0.25 + qHash3(x, y, z, 77, 2) * 0.65, 0, 0.99)), 'glaze');
          }
        } else {
          g.set(x, y, z, paintBasalt(x, y, z), 'stone');
        }
      }
    }
  }

  // Angular volcanic cooling buttresses flanking the boulder base so rear/sides read monumental
  const basaltButtresses = [
    [[cx - 33, 2, geodeCenterZ - 14], [cx - 29, 19, geodeCenterZ - 12], [cx - 24, 34, geodeCenterZ - 10]],
    [[cx + 33, 2, geodeCenterZ - 14], [cx + 29, 19, geodeCenterZ - 12], [cx + 24, 34, geodeCenterZ - 10]],
    [[cx - 19, 2, geodeCenterZ - 32], [cx - 17, 22, geodeCenterZ - 26], [cx - 14, 41, geodeCenterZ - 22]],
    [[cx + 19, 2, geodeCenterZ - 32], [cx + 17, 22, geodeCenterZ - 26], [cx + 14, 41, geodeCenterZ - 22]],
  ];
  for (const pts of basaltButtresses) {
    drawTube(g, pts, 7.6, 4.8, (vx, vy, vz) => ({
      color: lerpColorHex(paintBasalt(vx, vy, vz), basaltOuter[3], 0.28),
      mat: vy > 18 && qHash3(vx, vy, vz, 61, 3) > 0.65 ? 'ashlar' : 'stone',
    }), { steps: 20, minR: 3.5, fluteAmp: 1.4, fluteFreq: 6, fluteTwist: 0.04 });
  }

  // Sculptural basalt crack crown crest (even/odd aligned for near-zero LOD1 drift)
  stampEllipsoid(g, cx - 12, 82, geodeCenterZ - 4, 8, 3.8, 7, (vx, vy, vz) => ({
    color: pick(basaltOuter, clamp(0.4 + qHash3(vx, vy, vz, 11, 2) * 0.5, 0, 0.99)),
    mat: 'stone',
  }));
  stampEllipsoid(g, cx + 11, 80, geodeCenterZ - 5, 7, 3.4, 6.5, (vx, vy, vz) => ({
    color: pick(basaltOuter, clamp(0.4 + qHash3(vx, vy, vz, 13, 2) * 0.5, 0, 0.99)),
    mat: 'stone',
  }));

  // 3) Radiating violet-indigo crystalline amethyst spires lining the entire cavern vault
  const spireSample = (seed) => (vx, vy, vz, t, sector, isEdge, isCore) => {
    const baseHue = t < 0.34
      ? pick(amethystRoot, clamp(t * 2.5, 0, 0.99))
      : t < 0.78
        ? pick(amethystShaft, clamp((t - 0.34) / 0.44, 0, 0.99))
        : pick(amethystTip, clamp((t - 0.78) / 0.22, 0, 0.99));
    const sectorTint = sector % 2 === 0 ? 0.16 : -0.08;
    let col = lerpColorHex(paintCrystal(vx, vy, vz), baseHue, 0.74);
    if (isEdge) col = lerpColorHex(col, amethystTip[2], 0.48);
    if (isCore && t > 0.25 && t < 0.85) col = lerpColorHex(col, runeHeart[0], 0.28 + sectorTint);
    if (qHash3(vx, vy, vz, seed, 2) > 0.86 && t > 0.55) col = amethystTip[2];
    return { color: col, mat: 'glaze' };
  };

  const heroSpires = [
    [[cx - 3, 14, geodeCenterZ - 8], [cx - 2, 54, geodeCenterZ + 1], 5.6],
    [[cx + 7, 14, geodeCenterZ - 11], [cx + 12, 46, geodeCenterZ + 2], 4.8],
    [[cx - 12, 15, geodeCenterZ - 7], [cx - 9, 41, geodeCenterZ + 4], 4.2],
    [[cx + 1, 14, geodeCenterZ - 15], [cx - 4, 62, geodeCenterZ - 4], 5.0],
    [[cx - 16, 17, geodeCenterZ - 1], [cx - 6, 33, geodeCenterZ + 9], 3.8],
    [[cx + 16, 17, geodeCenterZ - 1], [cx + 7, 31, geodeCenterZ + 9], 3.8],
    [[cx + 2, 13, geodeCenterZ + 2], [cx + 3, 27, geodeCenterZ + 12], 3.5],
    [[cx + 5, 14, geodeCenterZ - 10], [cx + 8, 44, geodeCenterZ - 2], 4.0],
  ];
  heroSpires.forEach(([base, tip, r], idx) => {
    drawCrystalSpire(g, base, tip, r, { rot: idx * 0.42, tipStart: 0.62, minTipR: 1.45, sampleFn: spireSample(600 + idx) });
  });

  const radialClusters = [
    [[-24, 30, -10], [-11, 35, 3], 3.8],
    [[-25, 42, -8], [-11, 43, 4], 4.1],
    [[-23, 55, -6], [-9, 51, 3], 3.6],
    [[-18, 63, -4], [-7, 54, 4], 3.4],
    [[-24, 36, 4], [-13, 39, 10], 3.2],
    [[-23, 49, 4], [-12, 48, 10], 3.1],
    [[24, 30, -10], [11, 35, 3], 3.8],
    [[25, 42, -8], [11, 43, 4], 4.1],
    [[23, 55, -6], [9, 51, 3], 3.6],
    [[18, 63, -4], [7, 54, 4], 3.4],
    [[24, 36, 4], [13, 39, 10], 3.2],
    [[23, 49, 4], [12, 48, 10], 3.1],
    [[-10, 68, -10], [-5, 53, 0], 3.6],
    [[0, 70, -12], [0, 52, 0], 4.0],
    [[10, 68, -10], [5, 53, 0], 3.6],
    [[-14, 52, -20], [-6, 47, -7], 3.6],
    [[0, 55, -21], [0, 46, -6], 3.9],
    [[14, 52, -20], [6, 47, -7], 3.6],
    [[-14, 34, -20], [-6, 36, -6], 3.5],
    [[14, 34, -20], [6, 36, -6], 3.5],
  ];
  radialClusters.forEach(([b, t, r], idx) => {
    drawCrystalSpire(
      g,
      [cx + b[0], b[1], geodeCenterZ + b[2]],
      [cx + t[0], t[1], geodeCenterZ + t[2]],
      r,
      { rot: idx * 0.57, tipStart: 0.58, minTipR: 1.4, sampleFn: spireSample(800 + idx) }
    );
  });

  // Even 2x2x2-aligned glowing amethyst crystal heart cores seated solidly inside spires!
  const heartNodes = [
    [cx - 2, 32, geodeCenterZ - 2, 1],
    [cx - 2, 42, geodeCenterZ + 0, 0],
    [cx + 8, 28, geodeCenterZ - 4, 0],
    [cx - 10, 26, geodeCenterZ - 2, 0],
    [cx - 1, 50, geodeCenterZ - 6, 0],
    [cx - 18, 36, geodeCenterZ - 2, 0],
    [cx + 16, 36, geodeCenterZ - 2, 0],
    [cx, 56, geodeCenterZ - 6, 0],
    [cx + 2, 22, geodeCenterZ + 6, 0],
  ];
  for (const [hx, hy, hz, rad] of heartNodes) {
    stampAligned2x2Node(g, hx, hy, hz, (vx, vy, vz, lx, ly) =>
      pick(runeHeart, clamp(0.32 + ly * 0.55, 0, 0.99)), 'emissive_rune', rad);
  }

  // 4) Secondary amethyst druze blisters bursting through cooling cracks in rear & side basalt shell
  const rearBlisters = [
    [[cx - 18, 38, geodeCenterZ - 25], [cx - 24, 45, geodeCenterZ - 34], 3.4],
    [[cx + 16, 46, geodeCenterZ - 24], [cx + 22, 53, geodeCenterZ - 33], 3.2],
    [[cx - 1, 60, geodeCenterZ - 23], [cx - 2, 68, geodeCenterZ - 31], 3.0],
    [[cx - 33, 34, geodeCenterZ - 6], [cx - 41, 41, geodeCenterZ - 9], 3.0],
    [[cx + 33, 36, geodeCenterZ - 5], [cx + 41, 44, geodeCenterZ - 8], 3.0],
  ];
  rearBlisters.forEach(([b, t, r], idx) => {
    drawCrystalSpire(g, b, t, r, { rot: idx * 0.9, tipStart: 0.55, sampleFn: spireSample(950 + idx) });
    stampAligned2x2Node(g, Math.round((b[0] + t[0]) * 0.5), Math.round((b[1] + t[1]) * 0.5), Math.round((b[2] + t[2]) * 0.5), runeHeart[1], 'emissive_rune', 0);
  });

  // 5) Fallen split basalt-and-amethyst shard fragments anchored in front scree
  const shards = [
    [cx - 22, 5, cz + 23, 7.2, 5.2, 6.2, [cx - 18, 15, cz + 20]],
    [cx + 20, 4, cz + 24, 6.8, 4.8, 5.8, [cx + 15, 13, cz + 20]],
    [cx + 2, 4, cz + 28, 5.8, 3.8, 4.8, [cx + 5, 11, cz + 25]],
  ];
  shards.forEach(([sx, sy, sz, rx, ry, rz, tip], idx) => {
    stampEllipsoid(g, sx, sy, sz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      if (ny > 0.35) return { color: pick(agateCream, 0.7), mat: 'plaster' };
      return { color: paintBasalt(vx, vy, vz), mat: 'stone' };
    });
    drawCrystalSpire(g, [sx, sy + 2, sz], tip, 2.5, { rot: idx * 0.6, sampleFn: spireSample(1100 + idx) });
    stampAligned2x2Node(g, sx, sy + 4, sz, runeHeart[0], 'emissive_rune', 0);
  });

  return buildWonderHandle(ID_AMETHYST_GEODE, g, ctx, {
    subBiomeId: 'underdark_mycelium_cavern',
    fluidContainers: Object.freeze([]),
  });
}
