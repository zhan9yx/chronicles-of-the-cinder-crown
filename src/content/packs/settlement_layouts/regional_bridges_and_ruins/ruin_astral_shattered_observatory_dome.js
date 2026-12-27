/**
 * @file src/content/packs/settlement_layouts/regional_bridges_and_ruins/ruin_astral_shattered_observatory_dome.js
 * Astral Shattered Observatory Dome Ruin (`silverwoods` / `ancient_dense_pinewood` & `highland_windswept_larch`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~7.80m x 7.80m x 6.40m tall):
 * - Three-tier stepped white-limestone circular sanctuary plinth with worn entrance stairs
 *   and collapsed rubble corners anchored firmly to y = 0
 * - Inlaid brass zodiac star-map mosaic floor set inside midnight-slate sky disc with
 *   12 radiating meridians and glowing constellation star inlays
 * - 10 fluted classical columns transitioning from 5 intact rear-west columns carrying the
 *   curved entablature drum to fractured mid-height columns, stumps, and fallen drum segments
 * - Half-collapsed ribbed observatory dome plated with oxidized verdigris-patina brass and
 *   warm gold-brass trim ribs, jagged masonry fracture rim, and draping ivy vines
 * - Tilted oxidized-brass meridian telescope arc with long brass refractor tube and sapphire lens
 * - Faceted glowing sapphire astral crystal core cradled in a 3-prong forged-iron chalice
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

export const entryId = 'ruin_astral_shattered_observatory_dome';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'neutral_astral_monastic_order';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'brass',
  'iron',
  'forged_metal',
  'glass',
  'foliage',
  'soil',
  'timber',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 113) {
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
 * Normalize angle difference into [-PI, PI].
 */
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Intact rear-west dome arc covers roughly -180..+15 deg around -135 deg (-X, -Z),
 * leaving the front-east (+X, +Z) sky dramatically shattered open!
 */
function domeMaxElevationRad(ang) {
  const intactCenter = -Math.PI * 0.72; // Rear-west northwest quadrant
  const d = Math.abs(angleDiff(ang, intactCenter));
  // Jagged poetic fracture profile stepping across columns
  const jag = Math.sin(ang * 5.0) * 0.14 + Math.cos(ang * 9.0) * 0.08;
  if (d < 1.15) return Math.PI * 0.50; // Full arch reaching oculus apex at back-west
  if (d < 1.75) {
    const t = (d - 1.15) / 0.60;
    return clamp(Math.PI * (0.50 - t * 0.24) + jag, 0.16, Math.PI * 0.50);
  }
  if (d < 2.25) {
    const t = (d - 1.75) / 0.50;
    return clamp(Math.PI * (0.26 - t * 0.26) + jag * 0.75, 0.0, 0.92);
  }
  return 0.0;
}

function buildGrid() {
  const dimX = 164;
  const dimY = 136;
  const dimZ = 164;
  const cx = 82;
  const cz = 82;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // White limestone, weathered fractured rubble, midnight sky slate, oxidized verdigris brass,
  // warm gold brass, forged iron, sapphire glass & luminous astral crystal painters
  const whiteMarbleXZ = paint('ashlar', 0xdfd8ca, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.06 });
  const whiteMarbleXY = paint('ashlar', 0xd5cebf, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.06 });
  const roughRubble = paint('ashlar', 0x8f8c83, { plane: 'xz', blockW: 6, blockD: 6, mortar: true, variance: 0.10 });
  const weatheredPlaster = paint('plaster', 0xc9c2b4, { plane: 'xy', variance: 0.07 });
  const midnightSlate = paint('ashlar', 0x243047, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const goldBrass = paint('metal', 0xd1a954, { variance: 0.07 });
  const verdigrisBrass = (x, y, z) => {
    const streak = Math.sin(Math.atan2(z - cz, x - cx) * 14 + y * 0.04) * 0.55 + Math.cos((y - 79) * 0.14) * 0.35;
    if (streak > 0.45) return 0x67a897;
    if (streak > -0.1) return 0x4b8779;
    if (streak > -0.55) return 0x3b6f63;
    return 0x5c8f73;
  };
  const darkIron = paint('metal', 0x393f47, { variance: 0.07 });
  const forgedMetal = paint('metal', 0x282d33, { variance: 0.07 });
  const sapphireGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x6dd2ff : 0x3393e6;
  const astralSapphire = (x, y, z) => {
    const pulse = Math.sin(x * 0.35 + y * 0.45 + z * 0.35) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xcff4ff;
    if (pulse > 0.34) return 0x52b8ff;
    return 0x1b6ee0;
  };
  const ivyLeaf = (x, y, z) => {
    const w = Math.sin(x * 0.22 + y * 0.16) + Math.cos(z * 0.24 - y * 0.14);
    if (w > 0.7) return 0x689e5a;
    if (w > -0.1) return 0x427540;
    return 0x2b522c;
  };
  const vineWood = paint('timber', 0x523f2c, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.09 });
  const mossSoil = paint('plaster', 0x4a3e30, { plane: 'xz', variance: 0.09 });

  // ---------------------------------------------------------------------------
  // 1. Multi-Tier Circular White-Limestone Sanctuary Plinth (exact 7.80m x 7.80m!)
  // ---------------------------------------------------------------------------
  const tiers = [
    { r: 78, y0: 0, y1: 4 },
    { r: 72, y0: 5, y1: 9 },
    { r: 66, y0: 10, y1: 14 },
  ];
  for (const tier of tiers) {
    const ir = Math.ceil(tier.r + 1);
    for (let z = cz - ir; z <= cz + ir; z += 1) {
      for (let x = cx - ir; x <= cx + ir; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Subtle chipped weathering notches along collapsed front-east rim (+X, +Z)
        const isCollapsedSector = Math.abs(angleDiff(ang, Math.PI * 0.25)) < 0.72;
        const chip = isCollapsedSector ? Math.max(0, Math.sin(ang * 17) * 2.2) : 0;
        // Keep exact cardinal footprint points (dx=+-78, dz=+-78) untouched at bottom tier!
        const keepCardinal = tier.y0 === 0 && (Math.abs(dx) >= 76 && Math.abs(dz) <= 6 || Math.abs(dz) >= 76 && Math.abs(dx) <= 6);
        if (!keepCardinal && dist > tier.r - chip) continue;

        for (let y = tier.y0; y <= tier.y1; y += 1) {
          const isTop = y === tier.y1;
          const isRim = dist > tier.r - 1.8 - chip;
          if (tier.y1 === 14 && isTop && dist <= 56) {
            // Inlaid brass zodiac star-map mosaic floor set in deep midnight slate!
            const onOuterRim = Math.abs(dist - 53) < 1.3;
            const onMidRing = Math.abs(dist - 40) < 1.1;
            const onInnerRing = Math.abs(dist - 26) < 1.1;
            const onCoreRing = Math.abs(dist - 15) < 1.0;
            const ray12 = Math.abs(Math.sin(ang * 6));
            const onMeridian = ray12 < 0.042 && dist > 15 && dist < 53.5;
            // Tiny glowing constellation stars inside zodiac houses
            const houseIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12);
            const starAng = -Math.PI + (houseIdx + 0.5) * (Math.PI * 2 / 12);
            const starR = 33 + (houseIdx % 3) * 4;
            const sx = Math.cos(starAng) * starR;
            const sz = Math.sin(starAng) * starR;
            const nearStar = Math.hypot(dx - sx, dz - sz) < 1.45;
            const nearAltStar = Math.hypot(dx - Math.cos(starAng + 0.14) * (starR - 4), dz - Math.sin(starAng + 0.14) * (starR - 4)) < 1.05;

            if (onOuterRim || onMidRing || onInnerRing || onCoreRing || onMeridian) {
              g.set(x, y, z, goldBrass(x, y, z), 'brass');
            } else if (nearStar) {
              g.set(x, y, z, astralSapphire(x, y, z), 'emissive_rune');
            } else if (nearAltStar) {
              g.set(x, y, z, 0xf0d27a, 'brass');
            } else if (dist > 53.5) {
              g.set(x, y, z, whiteMarbleXZ(x, y, z), 'ashlar');
            } else {
              g.set(x, y, z, midnightSlate(x, y, z), 'stone');
            }
          } else if (isTop && isRim) {
            g.set(x, y, z, shadeColorHex(whiteMarbleXZ(x, y, z), 1.06), 'ashlar');
          } else if (isCollapsedSector && isRim && hash2(x, z, 41) > 0.62) {
            g.set(x, y, z, roughRubble(x, y, z), 'stone');
          } else if (y === tier.y0 && hash2(x, z, 53) > 0.78 && dist > tier.r - 2.2) {
            g.set(x, y, z, mossSoil(x, y, z), 'soil');
          } else {
            g.set(x, y, z, whiteMarbleXY(x, y, z), isTop ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Exact outer cardinal anchor blocks guaranteeing 7.80m x 7.80m footprint
  for (const [ax, az] of [[cx - 78, cz], [cx + 77, cz], [cx, cz - 78], [cx, cz + 77]]) {
    g.box(ax - 1, 0, az - 1, ax + 1, 3, az + 1, whiteMarbleXY, 'ashlar');
  }

  // Subtle mossy turf pillows tucked right against lower plinth seams
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.35;
    const rx = Math.round(cx + Math.cos(a) * 73);
    const rz = Math.round(cz + Math.sin(a) * 73);
    g.ellipsoid(rx, 1, rz, 4.2, 1.4, 4.2, ivyLeaf, 'foliage');
    g.ellipsoid(rx, 0, rz, 4.8, 0.9, 4.8, mossSoil, 'soil');
  }

  // ---------------------------------------------------------------------------
  // 2. Ten Fluted Classical White-Limestone Columns (Intact, Fractured & Stumps)
  // ---------------------------------------------------------------------------
  const colRingR = 54;
  const colFullTopY = 71;
  // Angles around circle; leave front-east entrance (+0.25*PI) clearly framed!
  const colSpecs = [
    { ang: -Math.PI * 0.92, topY: 71, state: 'intact' },
    { ang: -Math.PI * 0.72, topY: 71, state: 'intact' },
    { ang: -Math.PI * 0.52, topY: 71, state: 'intact' },
    { ang: -Math.PI * 0.32, topY: 71, state: 'intact' },
    { ang: -Math.PI * 0.12, topY: 71, state: 'intact' },
    { ang: Math.PI * 0.88, topY: 71, state: 'intact' },
    { ang: Math.PI * 0.68, topY: 44, state: 'fractured' },
    { ang: Math.PI * 0.08, topY: 48, state: 'fractured' },
    { ang: Math.PI * 0.48, topY: 28, state: 'stump' },
    { ang: Math.PI * 0.28, topY: 24, state: 'stump' },
  ];

  for (let ci = 0; ci < colSpecs.length; ci += 1) {
    const c = colSpecs[ci];
    const colX = Math.round(cx + Math.cos(c.ang) * colRingR);
    const colZ = Math.round(cz + Math.sin(c.ang) * colRingR);

    // Molded square plinth pedestal (y = 14..20)
    g.box(colX - 6, 14, colZ - 6, colX + 6, 17, colZ + 6, whiteMarbleXY, 'ashlar');
    g.box(colX - 5, 18, colZ - 5, colX + 5, 19, colZ + 5, whiteMarbleXZ, 'ashlar');
    // Brass astragal torus base ring
    g.ellipsoid(colX, 20, colZ, 5.2, 1.0, 5.2, goldBrass, 'brass');

    // Fluted classical shaft with subtle entasis taper
    for (let y = 21; y <= c.topY; y += 1) {
      const t = clamp((y - 21) / (colFullTopY - 21), 0, 1);
      const baseR = 4.6 - t * 0.55;
      const ir = Math.ceil(baseR + 1);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const dist = Math.hypot(dx, dz);
          const a = Math.atan2(dz, dx);
          // True vertical column fluting (10 concave grooves)
          const flute = Math.cos(a * 10) * 0.42;
          if (dist > baseR + flute) continue;
          // Jagged sloped fracture top on broken columns
          if (c.state !== 'intact') {
            const breakPlane = c.topY - 3.5 + (dx * 0.45 + dz * 0.35) + Math.sin(a * 4) * 1.4;
            if (y > breakPlane) continue;
            if (y > breakPlane - 1.5) {
              g.set(colX + dx, y, colZ + dz, roughRubble(colX + dx, y, colZ + dz), 'stone');
              continue;
            }
          }
          g.set(colX + dx, y, colZ + dz, y % 12 === 0 ? weatheredPlaster(colX + dx, y, colZ + dz) : whiteMarbleXY(colX + dx, y, colZ + dz), 'ashlar');
        }
      }
    }

    // Carved capital & brass astral necking band on intact columns
    if (c.state === 'intact') {
      g.ellipsoid(colX, 66, colZ, 4.9, 1.0, 4.9, goldBrass, 'brass');
      g.box(colX - 5, 67, colZ - 5, colX + 5, 69, colZ + 5, whiteMarbleXZ, 'ashlar');
      g.box(colX - 6, 70, colZ - 6, colX + 6, 71, colZ + 6, whiteMarbleXZ, 'ashlar');
    } else if (c.state === 'fractured' && ci === 6) {
      // Climbing vine hugging one fractured flank column
      drawLine6(g, colX - 4, 15, colZ + 3, colX - 3, 40, colZ + 4, vineWood, 'timber', 0.65);
      for (let vy = 22; vy <= 42; vy += 6) {
        g.ellipsoid(colX - 3, vy, colZ + 4, 2.4, 2.0, 2.2, ivyLeaf, 'foliage');
      }
    }
  }

  // Fallen fluted limestone column drum segments resting flush on the collapsed SE terrace!
  const fallenDrums = [
    { x0: cx + 38, z0: cz + 26, x1: cx + 52, z1: cz + 18, r: 4.1 },
    { x0: cx + 16, z0: cz + 48, x1: cx + 31, z1: cz + 44, r: 3.9 },
  ];
  for (const fd of fallenDrums) {
    drawLine6(g, fd.x0, 18, fd.z0, fd.x1, 18, fd.z1, whiteMarbleXY, 'ashlar', fd.r);
    // Grounded flat base contact directly onto y=14 floor & rubble scatter
    drawLine6(g, fd.x0, 15, fd.z0, fd.x1, 15, fd.z1, roughRubble, 'stone', fd.r * 0.75);
    g.ellipsoid(fd.x0, 16, fd.z0, 4.5, 2.0, 4.5, roughRubble, 'stone');
    g.ellipsoid(fd.x1, 16, fd.z1, 3.0, 1.5, 3.0, ivyLeaf, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 3. Curved Entablature Drum Ring & Half-Collapsed Oxidized-Brass Ribbed Dome
  // ---------------------------------------------------------------------------
  // Entablature drum (y = 71..79) bridging all 6 intact rear-west columns cleanly (including Math.PI * 0.88!)
  const entStart = -Math.PI * 1.14;
  const entEnd = -Math.PI * 0.08;
  for (let a = entStart; a <= entEnd; a += 0.012) {
    for (let y = 71; y <= 79; y += 1) {
      const cornice = y === 78 || y === 79 ? 2.0 : y === 71 ? 1.5 : 0;
      const rIn = colRingR - 4.0 - cornice * 0.4;
      const rOut = colRingR + 4.4 + cornice;
      for (let r = rIn; r <= rOut; r += 0.65) {
        const rx = Math.round(cx + Math.cos(a) * r);
        const rz = Math.round(cz + Math.sin(a) * r);
        if (y === 75 && r >= colRingR + 3.8) {
          g.set(rx, y, rz, goldBrass(rx, y, rz), 'brass');
        } else {
          g.set(rx, y, rz, y >= 78 ? whiteMarbleXZ(rx, y, rz) : whiteMarbleXY(rx, y, rz), 'ashlar');
        }
      }
    }
  }

  // Half-collapsed spherical ribbed dome (y = 79..127 -> exact 128 vox = 6.40m apex!)
  const domeBaseY = 79;
  const domeR = 54.0;
  const domeH = 48.0; // apex at 79 + 48 = 127 (y=0..127 => 128 vox = 6.40m!)

  // Sweeping oxidized-brass dome shell with jagged sky-facing fracture edge
  for (let a = -Math.PI; a <= Math.PI; a += 0.011) {
    const maxPhi = domeMaxElevationRad(a);
    if (maxPhi <= 0.04) continue;
    for (let phi = 0; phi <= maxPhi; phi += 0.013) {
      // Leave small open oculus near absolute zenith (phi > 1.38)
      if (phi > 1.38) continue;
      const ringR = Math.cos(phi) * domeR;
      const py = Math.round(domeBaseY + Math.sin(phi) * domeH);
      const nearFracture = Math.abs(phi - maxPhi) < 0.09 && maxPhi < Math.PI * 0.46;

      // 3-vox thick solid shell so zero light leaks and LOD1 stays razor clean
      for (let dr = -2.4; dr <= 0.6; dr += 0.7) {
        const px = Math.round(cx + Math.cos(a) * (ringR + dr));
        const pz = Math.round(cz + Math.sin(a) * (ringR + dr));
        if (!g.inBounds(px, py, pz)) continue;
        if (nearFracture) {
          // Exposed broken limestone masonry inner edge
          g.set(px, py, pz, roughRubble(px, py, pz), 'stone');
        } else if (dr < -1.0) {
          // Coffered pale-limestone interior vaulting with subtle brass horizontal rings
          const isCofferBand = Math.abs(phi - 0.42) < 0.045 || Math.abs(phi - 0.85) < 0.045 || Math.abs(phi - 1.2) < 0.04;
          const isRibLine = Math.abs(((a / (Math.PI * 2)) * 12 + 12) % 1 - 0.5) > 0.44;
          if (isCofferBand || isRibLine) {
            g.set(px, py, pz, shadeColorHex(whiteMarbleXY(px, py, pz), 0.92), 'ashlar');
          } else {
            g.set(px, py, pz, weatheredPlaster(px, py, pz), 'plaster');
          }
        } else {
          // Aged verdigris oxidized-brass outer cladding
          g.set(px, py, pz, verdigrisBrass(px, py, pz), 'brass');
        }
      }
    }
  }

  // Bold projecting structural dome ribs (12 meridians around dome; extend unbroken back to oculus!)
  for (let ri = 0; ri < 12; ri += 1) {
    const a = -Math.PI + (ri / 12) * Math.PI * 2;
    const maxPhi = domeMaxElevationRad(a);
    if (maxPhi <= 0.14) continue;
    const steps = 22;
    let prev = null;
    for (let s = 0; s <= steps; s += 1) {
      const phi = (s / steps) * Math.min(maxPhi, 1.38);
      const r = Math.cos(phi) * (domeR + 1.2);
      const px = cx + Math.cos(a) * r;
      const py = domeBaseY + Math.sin(phi) * (domeH + 1.0);
      const pz = cz + Math.sin(a) * r;
      if (prev) {
        drawLine6(g, prev[0], prev[1], prev[2], px, py, pz, ri % 2 === 0 ? whiteMarbleXY : goldBrass, ri % 2 === 0 ? 'ashlar' : 'brass', 1.45);
      }
      prev = [px, py, pz];
    }
  }

  // Partial broken oculus collar perched firmly atop intact rear-west ribs (y=124..127 -> exact 6.40m!)
  const oculusR = Math.cos(1.38) * domeR;
  const oculusY = Math.round(domeBaseY + Math.sin(1.38) * domeH);
  for (let a = -Math.PI * 1.15; a <= -Math.PI * 0.28; a += 0.04) {
    const ox = Math.round(cx + Math.cos(a) * oculusR);
    const oz = Math.round(cz + Math.sin(a) * oculusR);
    g.box(ox - 1, oculusY - 1, oz - 1, ox + 1, oculusY + 1, oz + 1, whiteMarbleXZ, 'ashlar');
    if (Math.abs(angleDiff(a, -Math.PI * 0.72)) < 0.35) {
      g.box(ox - 1, oculusY + 1, oz - 1, ox + 1, Math.min(127, oculusY + 3), oz + 1, goldBrass, 'brass');
    }
  }
  // Anchor rear pinnacle apex cleanly to exact y = 127 (6.40m)
  const apexX = Math.round(cx + Math.cos(-Math.PI * 0.72) * oculusR);
  const apexZ = Math.round(cz + Math.sin(-Math.PI * 0.72) * oculusR);
  drawLine6(g, apexX, oculusY - 2, apexZ, apexX, 127, apexZ, goldBrass, 'brass', 1.0);

  // Organic asymmetric ivy clusters draping along the shattered rim edges (never straight center stripes)
  const rimVines = [
    { ang: -Math.PI * 0.16, drop: 13 },
    { ang: -Math.PI * 1.04, drop: 16 },
    { ang: Math.PI * 0.86, drop: 11 },
  ];
  for (const rv of rimVines) {
    const phi = Math.min(domeMaxElevationRad(rv.ang), 0.65);
    if (phi < 0.10) continue;
    const vx = Math.round(cx + Math.cos(rv.ang) * (Math.cos(phi) * domeR + 0.5));
    const vy = Math.round(domeBaseY + Math.sin(phi) * domeH);
    const vz = Math.round(cz + Math.sin(rv.ang) * (Math.cos(phi) * domeR + 0.5));
    // Anchor woody cluster directly on the rim break
    g.ellipsoid(vx, vy + 1, vz, 3.2, 2.2, 3.2, ivyLeaf, 'foliage');
    for (let d = 0; d <= rv.drop; d += 1) {
      const swayX = Math.round(Math.sin(d * 0.55 + rv.ang) * 1.6);
      const swayZ = Math.round(Math.cos(d * 0.45) * 1.2);
      const lx = vx + swayX;
      const lz = vz + swayZ;
      drawLine6(g, d === 0 ? vx : vx + Math.round(Math.sin((d - 1) * 0.55 + rv.ang) * 1.6), vy - d + 1, d === 0 ? vz : vz + Math.round(Math.cos((d - 1) * 0.45) * 1.2), lx, vy - d, lz, d % 3 === 0 ? vineWood : ivyLeaf, d % 3 === 0 ? 'timber' : 'foliage', 0.45);
      if (d % 4 === 2 && d < rv.drop - 1) {
        g.ellipsoid(lx, vy - d, lz, 2.1, 1.5, 2.0, ivyLeaf, 'foliage');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Central Octagonal Gimbal Plinth, Sapphire Astral Crystal & Meridian Telescope
  // ---------------------------------------------------------------------------
  // Stepped octagonal stone-and-iron plinth grounded directly on zodiac mosaic (y = 14..32)
  for (let y = 14; y <= 31; y += 1) {
    const rad = y < 19 ? 13.5 : y < 23 ? 11.0 : y < 29 ? 8.5 : 10.2;
    const ir = Math.ceil(rad);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octDist > rad) continue;
        const isTrim = y === 19 || y === 29 || y === 31;
        if (isTrim && octDist > rad - 1.5) {
          g.set(cx + dx, y, cz + dz, goldBrass(cx + dx, y, cz + dz), 'brass');
        } else if (y >= 23 && y <= 28 && octDist > rad - 1.2) {
          g.set(cx + dx, y, cz + dz, darkIron(cx + dx, y, cz + dz), 'iron');
        } else {
          g.set(cx + dx, y, cz + dz, whiteMarbleXY(cx + dx, y, cz + dz), 'ashlar');
        }
      }
    }
  }

  // Three-prong forged-iron & brass claw chalice cradling the glowing sapphire astral core!
  const crystalCenterY = 44;
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.3;
    const x0 = cx + Math.cos(a) * 7.5;
    const z0 = cz + Math.sin(a) * 7.5;
    const x1 = cx + Math.cos(a) * 9.5;
    const z1 = cz + Math.sin(a) * 9.5;
    const x2 = cx + Math.cos(a) * 5.2;
    const z2 = cz + Math.sin(a) * 5.2;
    drawLine6(g, x0, 31, z0, x1, 40, z1, forgedMetal, 'forged_metal', 1.15);
    drawLine6(g, x1, 40, z1, x2, 48, z2, goldBrass, 'brass', 0.9);
  }
  // Base spindle welcoming the glowing crystal straight down to y=31 (zero floating!)
  drawLine6(g, cx, 31, cz, cx, crystalCenterY - 6, cz, darkIron, 'iron', 1.8);

  // Faceted glowing sapphire astral crystal core (octahedral luminous cluster + glass edges)
  for (let dy = -9; dy <= 9; dy += 1) {
    const rOct = Math.max(0.5, 6.2 * (1 - Math.abs(dy) / 10.2));
    const ir = Math.ceil(rOct);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const manhattan = Math.abs(dx) + Math.abs(dz);
        if (manhattan <= rOct) {
          const isEdge = manhattan > rOct - 1.1 && Math.abs(dy) > 2;
          g.set(cx + dx, crystalCenterY + dy, cz + dz, isEdge ? sapphireGlass(cx + dx, crystalCenterY + dy, cz + dz) : astralSapphire(cx + dx, crystalCenterY + dy, cz + dz), isEdge ? 'glass' : 'emissive_rune');
        }
      }
    }
  }

  // Twin forged-iron gimbal trunnion stanchions rising on -Z/+X axis holding meridian arc
  const tiltYaw = Math.PI * 0.25; // Facing out through shattered front-east dome sky!
  const axisX = -Math.sin(tiltYaw);
  const axisZ = Math.cos(tiltYaw);
  const fwdX = Math.cos(tiltYaw);
  const fwdZ = Math.sin(tiltYaw);

  for (const sgn of [-1, 1]) {
    const sx = cx + axisX * 14 * sgn;
    const sz = cz + axisZ * 14 * sgn;
    drawLine6(g, cx + axisX * 7 * sgn, 30, cz + axisZ * 7 * sgn, sx, 46, sz, forgedMetal, 'forged_metal', 1.45);
    drawLine6(g, sx, 46, sz, sx, 56, sz, darkIron, 'iron', 1.35);
    // Brass trunnion bearing cap
    g.ellipsoid(sx, 56, sz, 2.2, 2.2, 2.2, goldBrass, 'brass');
  }

  // Tilted oxidized-brass meridian telescope arc (sweeping overhead & connected to both trunnions!)
  const arcPivotY = 56;
  const arcR = 23.0;
  let prevArc = null;
  for (let i = 0; i <= 36; i += 1) {
    const theta = -Math.PI * 0.72 + (i / 36) * Math.PI * 1.44;
    // Rotate circle into tilted meridian plane facing shattered sky
    const u = Math.cos(theta) * arcR;
    const v = Math.sin(theta) * arcR;
    const px = cx + fwdX * u * 0.88 + axisX * (v * 0.32);
    const py = arcPivotY + u * 0.45 + v * 0.82;
    const pz = cz + fwdZ * u * 0.88 + axisZ * (v * 0.32);
    if (prevArc) {
      drawLine6(g, prevArc[0], prevArc[1], prevArc[2], px, py, pz, i % 4 === 0 ? goldBrass : verdigrisBrass, 'brass', 1.25);
    }
    prevArc = [px, py, pz];
  }
  // Sturdy cross-ties welding the tilted meridian arc solidly onto both gimbal trunnions!
  for (const sgn of [-1, 1]) {
    const sx = cx + axisX * 14 * sgn;
    const sz = cz + axisZ * 14 * sgn;
    const arcAnchorTheta = sgn > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    const au = Math.cos(arcAnchorTheta) * arcR;
    const av = Math.sin(arcAnchorTheta) * arcR;
    drawLine6(g, sx, arcPivotY, sz, cx + fwdX * au * 0.88 + axisX * av * 0.32, arcPivotY + au * 0.45 + av * 0.82, cz + fwdZ * au * 0.88 + axisZ * av * 0.32, forgedMetal, 'forged_metal', 1.15);
  }
  // Lower brace tying meridian bottom straight down to central pedestal
  drawLine6(g, cx, 30, cz, cx - fwdX * 10, 40, cz - fwdZ * 10, darkIron, 'iron', 1.15);

  // Long tapered oxidized-brass refractor telescope tube aimed up through collapsed dome opening!
  const aimPitch = 0.62; // ~35 deg upward gaze
  const dirX = fwdX * Math.cos(aimPitch);
  const dirY = Math.sin(aimPitch);
  const dirZ = fwdZ * Math.cos(aimPitch);

  const eyeEnd = [cx - dirX * 22, arcPivotY + 4 - dirY * 22, cz - dirZ * 22];
  const lensEnd = [cx + dirX * 36, arcPivotY + 4 + dirY * 36, cz + dirZ * 36];

  // Weld cradle collar straight to both trunnion bearings
  drawLine6(g, cx - axisX * 14, arcPivotY, cz - axisZ * 14, cx + axisX * 14, arcPivotY, cz + axisZ * 14, forgedMetal, 'forged_metal', 1.2);
  drawLine6(g, cx, arcPivotY, cz, cx, arcPivotY + 4, cz, forgedMetal, 'forged_metal', 1.6);

  // Stepped telescope barrel segments (eyepiece -> mid tube -> wide objective bell!)
  const tubeSegs = 24;
  for (let s = 0; s < tubeSegs; s += 1) {
    const t0 = s / tubeSegs;
    const t1 = (s + 1) / tubeSegs;
    const p0x = eyeEnd[0] + (lensEnd[0] - eyeEnd[0]) * t0;
    const p0y = eyeEnd[1] + (lensEnd[1] - eyeEnd[1]) * t0;
    const p0z = eyeEnd[2] + (lensEnd[2] - eyeEnd[2]) * t0;
    const p1x = eyeEnd[0] + (lensEnd[0] - eyeEnd[0]) * t1;
    const p1y = eyeEnd[1] + (lensEnd[1] - eyeEnd[1]) * t1;
    const p1z = eyeEnd[2] + (lensEnd[2] - eyeEnd[2]) * t1;
    const r = 1.6 + t0 * 2.1;
    const isBand = s % 6 === 0 || s === tubeSegs - 1;
    drawLine6(g, p0x, p0y, p0z, p1x, p1y, p1z, isBand ? goldBrass : verdigrisBrass, 'brass', isBand ? r + 0.5 : r);
  }
  // Gleaming sapphire glass objective lens proud of the skyward brass telescope bell
  g.ellipsoid(
    lensEnd[0] + dirX * 2.2,
    lensEnd[1] + dirY * 2.2,
    lensEnd[2] + dirZ * 2.2,
    3.6,
    3.6,
    3.6,
    sapphireGlass,
    'glass'
  );
  // Subtle astral blue core glint behind the sapphire objective glass
  g.ellipsoid(
    lensEnd[0] + dirX * 0.8,
    lensEnd[1] + dirY * 0.8,
    lensEnd[2] + dirZ * 0.8,
    2.1,
    2.1,
    2.1,
    astralSapphire,
    'emissive_rune'
  );

  // Compact stone astrolabe lectern flanking the +Z entrance edge
  const lx = cx - 28;
  const lz = cz + 56;
  g.box(lx - 4, 14, lz - 4, lx + 4, 24, lz + 4, whiteMarbleXY, 'ashlar');
  g.box(lx - 5, 25, lz - 5, lx + 5, 26, lz + 5, goldBrass, 'brass');
  g.set(lx, 27, lz, astralSapphire(lx, 27, lz), 'emissive_rune');

  // Scattered fallen limestone masonry chunks grounded cleanly on the collapsed SE floor
  const rubbleSpots = [
    [cx + 42, cz + 38, 4.2, 2.4, 3.5],
    [cx + 50, cz - 2, 3.5, 2.0, 4.0],
    [cx + 30, cz + 22, 3.0, 1.8, 2.8],
    [cx + 12, cz + 34, 2.8, 1.6, 2.6],
  ];
  for (const [rx, rz, wx, wy, wz] of rubbleSpots) {
    g.ellipsoid(rx, 15, rz, wx, wy, wz, roughRubble, 'stone');
    g.ellipsoid(rx + 2, 16, rz - 1, wx * 0.5, wy * 0.45, wz * 0.5, ivyLeaf, 'foliage');
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the outer stepped terrace & zodiac floor.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_step_outer`,
      minX: -3.9,
      maxX: 3.9,
      minZ: -3.9,
      maxZ: 3.9,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_step_mid`,
      minX: -3.6,
      maxX: 3.6,
      minZ: -3.6,
      maxZ: 3.6,
      topY: 0.5,
      bottomY: 0.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_zodiac_floor`,
      minX: -3.0,
      maxX: 3.0,
      minZ: -3.0,
      maxZ: 3.0,
      topY: 0.75,
      bottomY: 0.5,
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
    heightGroundShade: 0.12,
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
  name: '星修院残破观星穹顶',
  nameEn: 'Astral Shattered Observatory Dome',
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
