/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_prism_refraction_shell.js
 * Phase 5 Wave P5A24 - c9_dws_rel_prism_refraction_shell (棱镜折射壳 / Prism Refraction Shell).
 * Hard-surface micro-voxel Deepwell secret-floor boss relic sculpted at VS = 0.008m:
 * dark basalt rimmed specimen pedestal grounded flat at y = 0 with forged-steel bevel inlays
 * (metallic_forged), cradling a multi-layered stepped and spiraled mineral beetle carapace
 * hollowed along its underside via g.clear(), inlaid with diamond-cut quartz refraction facets
 * (translucent_crystal) and spectral iridescent crystal ridges (emissive_rune).
 * Pure hard-surface sculpture: zero water, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_dws_rel_prism_refraction_shell';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 68;
const DIM_Z = 54;

const CX = 34;
const CZ = 27;

const SIZE_M = Object.freeze([0.52, 0.52, 0.40]);

export const spec = Object.freeze({
  id: entryId,
  name: '棱镜折射壳',
  nameEn: 'Prism Refraction Shell',
  category: 'small_prop',
  subCategory: 'deepwell_boss_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'boss_relic',
      'deepwell_secret',
      'prism_refraction_shell',
      'relic',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'deepwell_boss_relic',
  subcategory: 'prism_refraction_shell',
  functionalSlotType: 'boss_relic_trophy',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_prism_shell_inspect',
      kind: 'inspect',
      role: 'inspect_boss_relic',
      actionId: 'collect_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.52 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.24, z: 0.18 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'stone';
const MAT_SCALE = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Dark basalt rimmed pedestal & inner shell substrate (stone)
  basaltAbyss: 0x14171f,
  basaltDeep: 0x1e2330,
  basaltMid: 0x2d3445,
  basaltEdge: 0x424c63,

  // Stepped mineral carapace strata (stone)
  shellSlate: 0x263147,
  shellCobalt: 0x364766,
  shellSteel: 0x4e638a,
  shellPale: 0x738bb3,

  // Forged gunmetal-silver trim & bezel clasps (metallic_forged)
  metalDark: 0x28303d,
  metalMid: 0x4c586e,
  metalBright: 0x7d8da8,
  metalRivet: 0xb7c6de,

  // Cut mirror-quartz refraction facets (translucent_crystal)
  quartzDeep: 0x3b6ea8,
  quartzSky: 0x60a5fa,
  quartzAqua: 0x67e8f9,
  quartzIce: 0xdbeafe,
  quartzLilac: 0xc4b5fd,

  // Iridescent prismatic crystal ridges & spectral core edges (emissive_rune)
  prismIndigo: 0x6366f1,
  prismCyan: 0x22d3ee,
  prismMint: 0x34d399,
  prismGold: 0xfbbf24,
  prismRose: 0xf43f5e,
  prismOrchid: 0xe879f9,
  prismWhite: 0xf0fdff,
});

const SPECTRAL_BANDS = Object.freeze([
  PAL.prismIndigo,
  PAL.prismCyan,
  PAL.prismMint,
  PAL.prismGold,
  PAL.prismRose,
  PAL.prismOrchid,
]);

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, colorEval, mat = MAT_SOLID) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const irx = 1 / Math.max(0.25, rx);
  const iry = 1 / Math.max(0.25, ry);
  const irz = 1 / Math.max(0.25, rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) * iry;
    const dy2 = dy * dy;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) * irz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) * irx;
        if (dx * dx + dyz2 <= 1) {
          const hex = typeof colorEval === 'function' ? colorEval(x, y, z) : colorEval;
          setV(g, x, y, z, hex, mat);
        }
      }
    }
  }
}

function carveEllipsoid(g, cx, cy, cz, rx, ry, rz) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const irx = 1 / Math.max(0.25, rx);
  const iry = 1 / Math.max(0.25, ry);
  const irz = 1 / Math.max(0.25, rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) * iry;
    const dy2 = dy * dy;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) * irz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) * irx;
        if (dx * dx + dyz2 <= 1) {
          clearV(g, x, y, z);
        }
      }
    }
  }
}

/**
 * Builds the dark hexagonal basalt rimmed specimen base grounded flat at y = 0,
 * accented with forged-metal corner trim strips and dual slanted cradle chocks.
 */
function buildBasaltRimmedBase(g, basaltPaint, metalPaint, isLod1) {
  const baseTiers = [
    { y: 0, rx: 19.5, rz: 15.0, rimMetal: false },
    { y: 1, rx: 19.0, rz: 14.6, rimMetal: false },
    { y: 2, rx: 17.6, rz: 13.5, rimMetal: true },
    { y: 3, rx: 16.4, rz: 12.6, rimMetal: false },
    { y: 4, rx: 15.2, rz: 11.6, rimMetal: false },
    { y: 5, rx: 13.8, rz: 10.6, rimMetal: true },
    { y: 6, rx: 12.2, rz: 9.4, rimMetal: false },
  ];

  for (const tier of baseTiers) {
    const xSpan = Math.ceil(tier.rx) + 1;
    const zSpan = Math.ceil(tier.rz) + 1;
    for (let dz = -zSpan; dz <= zSpan; dz += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        const ax = Math.abs(dx) / tier.rx;
        const az = Math.abs(dz) / tier.rz;
        // Crisp chamfered hexagonal-octagonal plinth footprint
        const hexDist = Math.max(ax, az, (ax + az) * 0.71);
        if (hexDist > 1) continue;
        const isEdge = hexDist > 0.87;
        const px = CX + dx;
        const pz = CZ + dz;
        if (tier.rimMetal && isEdge) {
          const mCol = hexDist > 0.94 ? PAL.metalBright : metalPaint(px, tier.y, pz);
          setV(g, px, tier.y, pz, mCol, MAT_FORGED);
        } else {
          const bCol = isEdge ? PAL.basaltEdge : basaltPaint(px, tier.y, pz);
          setV(g, px, tier.y, pz, bCol, MAT_SOLID);
        }
      }
    }
  }

  // Four corner forged-metal anchor brackets gripping the basalt plinth down to y = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = CX + sx * 15;
      const bz = CZ + sz * 11;
      for (let py = 0; py <= 5; py += 1) {
        const inset = py * 0.55;
        setV(g, bx - sx * inset, py, bz - sz * inset, PAL.metalMid, MAT_FORGED);
        setV(g, bx - sx * (inset - 1), py, bz - sz * inset, PAL.metalDark, MAT_FORGED);
      }
      if (!isLod1) {
        setV(g, bx - sx * 1, 2, bz - sz * 1 + sz, PAL.metalRivet, MAT_FORGED);
        setV(g, bx - sx * 2.5, 5, bz - sz * 2.5, PAL.prismCyan, MAT_EMISSIVE);
      }
    }
  }

  // Twin rear & lateral basalt-and-forged-steel specimen cradle arms supporting the tilted shell
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [CX + side * 9.5, 5, CZ - 2],
        [CX + side * 12.5, 11, CZ - 3],
        [CX + side * 15.0, 19, CZ - 2],
        [CX + side * 14.5, 25, CZ + 0.5],
      ],
      PAL.metalMid,
      1.3,
      MAT_FORGED
    );
    // Clamping forged jaw tip
    stampEllipsoid(g, CX + side * 14.5, 25.5, CZ + 0.8, 1.5, 1.4, 1.8, PAL.metalBright, MAT_FORGED);
    if (!isLod1) {
      setV(g, CX + side * 15.4, 25.5, CZ + 1.8, PAL.metalRivet, MAT_FORGED);
    }
  }

  // Rear heavy basalt buttress rising cleanly from y = 5 to y = 26 behind the carapace
  for (let py = 5; py <= 26; py += 1) {
    const u = (py - 5) / 21;
    const w = 6.2 - u * 2.8;
    const zBack = CZ - 7.5 + u * 2.5;
    for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const col = Math.abs(dx) >= Math.floor(w) ? PAL.metalDark : basaltPaint(CX + dx, py, Math.round(zBack + dz));
        const mat = Math.abs(dx) >= Math.floor(w) ? MAT_FORGED : MAT_SOLID;
        setV(g, CX + dx, py, zBack + dz, col, mat);
      }
    }
  }
}

/**
 * Sculpts the multi-layered stepped & spiraled mineral carapace shell, hollows
 * its concave anatomical underside with g.clear(), and mounts the diamond-cut
 * quartz refraction facets and spectral iridescent crystal ridges.
 */
function buildSteppedPrismCarapace(g, basaltPaint, shellPaint, metalPaint, isLod1) {
  // 1. Five overlapping terraced/stepped spiral mineral shell tiers rising y = 9..58
  const strata = [
    { yc: 15, zc: CZ + 1.5, rx: 16.5, ry: 7.2, rz: 7.5, twist: -0.22, col: PAL.shellSlate },
    { yc: 24, zc: CZ + 2.4, rx: 19.2, ry: 8.0, rz: 8.4, twist: -0.10, col: PAL.shellCobalt },
    { yc: 34, zc: CZ + 2.8, rx: 18.4, ry: 8.2, rz: 8.2, twist: 0.04, col: PAL.shellSteel },
    { yc: 44, zc: CZ + 2.0, rx: 14.8, ry: 7.4, rz: 7.2, twist: 0.16, col: PAL.shellCobalt },
    { yc: 53, zc: CZ + 0.4, rx: 9.6, ry: 6.2, rz: 5.8, twist: 0.28, col: PAL.shellPale },
  ];

  for (let sIdx = 0; sIdx < strata.length; sIdx += 1) {
    const st = strata[sIdx];
    const x0 = Math.max(2, Math.floor(CX - st.rx - 2));
    const x1 = Math.min(DIM_X - 3, Math.ceil(CX + st.rx + 2));
    const y0 = Math.max(7, Math.floor(st.yc - st.ry));
    const y1 = Math.min(DIM_Y - 3, Math.ceil(st.yc + st.ry));
    const z0 = Math.max(4, Math.floor(st.zc - st.rz));
    const z1 = Math.min(DIM_Z - 3, Math.ceil(st.zc + st.rz));

    const cosT = Math.cos(st.twist);
    const sinT = Math.sin(st.twist);

    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - st.yc) / st.ry;
      for (let x = x0; x <= x1; x += 1) {
        const dxRaw = x - CX;
        // Subtle spiral skew between consecutive mineral carapace plates
        const rxLocal = (dxRaw * cosT + (y - st.yc) * sinT * 0.35) / st.rx;
        const chevron = 0.14 * Math.abs(rxLocal);
        const yAdj = dy + chevron;
        const plan2 = rxLocal * rxLocal + yAdj * yAdj;
        if (plan2 > 1) continue;

        // Convex polygonal dome profile with terraced step bevels
        const domeDepth = Math.sqrt(Math.max(0, 1 - plan2)) * st.rz;
        const zFront = Math.round(st.zc + domeDepth);
        const zBack = Math.round(st.zc - 3.6 + plan2 * 2.2);

        for (let z = Math.max(z0, zBack); z <= Math.min(z1, zFront); z += 1) {
          const isFrontSkin = z >= zFront - 1;
          const isRimFlange = plan2 > 0.78;
          let col = shellPaint(x, y, z);
          let mat = MAT_SCALE;
          if (isRimFlange && isFrontSkin) {
            col = sIdx % 2 === 0 ? PAL.basaltEdge : metalPaint(x, y, z);
            mat = sIdx % 2 === 0 ? MAT_SOLID : MAT_FORGED;
          } else if (isFrontSkin && Math.abs(dxRaw) < 2.2) {
            col = PAL.shellPale;
          } else if (z <= zBack + 1) {
            col = basaltPaint(x, y, z);
          } else if (sIdx === 0 || sIdx === 4) {
            col = st.col;
          }
          setV(g, x, y, z, col, mat);
        }
      }
    }
  }

  // 2. Genuinely hollow the concave anatomical rear underside of the shell via g.clear()
  carveEllipsoid(g, CX, 31, CZ - 5.2, 13.8, 18.5, 5.4);
  carveEllipsoid(g, CX, 20, CZ - 4.8, 11.5, 9.5, 4.8);
  carveEllipsoid(g, CX, 44, CZ - 4.6, 9.5, 8.5, 4.4);

  // Subtle internal mineralized structural ribs inside the hollowed back cavity (LOD0 only)
  if (!isLod1) {
    for (const ry of [19, 28, 37, 45]) {
      const span = ry === 28 || ry === 37 ? 11.5 : 8.2;
      strand(
        g,
        [
          [CX - span, ry, CZ - 1.5],
          [CX, ry + 1.5, CZ - 3.2],
          [CX + span, ry, CZ - 1.5],
        ],
        PAL.basaltDeep,
        0,
        MAT_SOLID
      );
    }
  }

  // 3. Diamond-cut quartz refraction facets (translucent_crystal) framed by forged bezels
  const facets = [
    // Central grand prism mirror diamond
    { x: CX, y: 33, z: CZ + 10.6, rx: 5.4, ry: 7.4, depth: 3.4, tint: PAL.quartzAqua, edge: PAL.prismCyan },
    // Upper crown prism facet
    { x: CX, y: 47, z: CZ + 8.6, rx: 4.2, ry: 5.4, depth: 3.0, tint: PAL.quartzLilac, edge: PAL.prismOrchid },
    // Lower keel prism facet
    { x: CX, y: 19, z: CZ + 9.0, rx: 4.4, ry: 4.8, depth: 2.8, tint: PAL.quartzSky, edge: PAL.prismIndigo },
    // Symmetrical left & right wing-mirror facets (mid tier)
    { x: CX - 10.5, y: 31, z: CZ + 8.2, rx: 4.2, ry: 6.2, depth: 2.8, tint: PAL.quartzSky, edge: PAL.prismMint },
    { x: CX + 10.5, y: 31, z: CZ + 8.2, rx: 4.2, ry: 6.2, depth: 2.8, tint: PAL.quartzLilac, edge: PAL.prismRose },
    // Upper lateral facets
    { x: CX - 7.8, y: 43, z: CZ + 6.8, rx: 3.2, ry: 4.2, depth: 2.4, tint: PAL.quartzAqua, edge: PAL.prismGold },
    { x: CX + 7.8, y: 43, z: CZ + 6.8, rx: 3.2, ry: 4.2, depth: 2.4, tint: PAL.quartzAqua, edge: PAL.prismCyan },
    // Lower lateral facets
    { x: CX - 8.6, y: 19, z: CZ + 7.0, rx: 3.2, ry: 4.0, depth: 2.4, tint: PAL.quartzDeep, edge: PAL.prismIndigo },
    { x: CX + 8.6, y: 19, z: CZ + 7.0, rx: 3.2, ry: 4.0, depth: 2.4, tint: PAL.quartzDeep, edge: PAL.prismOrchid },
  ];

  for (let fIdx = 0; fIdx < facets.length; fIdx += 1) {
    const f = facets[fIdx];
    const xSpan = Math.ceil(f.rx) + 1;
    const ySpan = Math.ceil(f.ry) + 1;
    for (let dy = -ySpan; dy <= ySpan; dy += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        // Sharp diamond / octahedral cut facet metric
        const manhattan = Math.abs(dx) / f.rx + Math.abs(dy) / f.ry;
        if (manhattan > 1.15) continue;
        const px = Math.round(f.x + dx);
        const py = Math.round(f.y + dy);

        // Forged gunmetal-silver bezel border around each cut facet
        if (manhattan > 0.92) {
          const bezelZ = Math.round(f.z - 0.6);
          setV(g, px, py, bezelZ, PAL.metalMid, MAT_FORGED);
          continue;
        }

        // Stepped pyramidal quartz crystal face protruding outward (+Z)
        const rise = Math.round((1 - manhattan) * f.depth);
        for (let step = 0; step <= rise; step += 1) {
          const pz = Math.round(f.z - 0.5 + step);
          let col = f.tint;
          let mat = MAT_CRYSTAL;
          if (manhattan < 0.24 && step === rise) {
            col = PAL.quartzIce;
          } else if (manhattan > 0.72 && step === rise) {
            col = f.edge;
            mat = MAT_EMISSIVE;
          } else if (((dx + dy) & 3) === 0 && step === rise) {
            col = PAL.quartzIce;
          }
          setV(g, px, py, pz, col, mat);
        }
      }
    }
  }

  // 4. Sweeping iridescent dorsal prism keel & crowned spire crest (y = 10..64)
  const keelSteps = isLod1 ? 34 : 52;
  for (let i = 0; i <= keelSteps; i += 1) {
    const u = i / keelSteps;
    const ky = 10 + u * 54;
    const kz = CZ + 7.2 + Math.sin(u * Math.PI) * 5.6 - Math.pow(u, 2.2) * 3.8;
    const spectral = SPECTRAL_BANDS[i % SPECTRAL_BANDS.length];
    const peakCol = i % 3 === 0 ? PAL.prismWhite : spectral;

    setV(g, CX, ky, kz, peakCol, MAT_EMISSIVE);
    setV(g, CX, ky, kz - 1, spectral, MAT_CRYSTAL);
    if (u > 0.15 && u < 0.88) {
      setV(g, CX - 1, ky, kz - 1, PAL.quartzAqua, MAT_CRYSTAL);
      setV(g, CX + 1, ky, kz - 1, PAL.quartzLilac, MAT_CRYSTAL);
    }
  }

  // Towering apical tri-prism crystal crown at the top of the carapace (y = 56..65)
  const crownSpikes = [
    { x0: CX, y0: 55, z0: CZ + 2.5, x1: CX, y1: 65, z1: CZ + 3.2, col: PAL.prismCyan },
    { x0: CX - 4.5, y0: 52, z0: CZ + 2.0, x1: CX - 8.5, y1: 61, z1: CZ + 2.6, col: PAL.prismMint },
    { x0: CX + 4.5, y0: 52, z0: CZ + 2.0, x1: CX + 8.5, y1: 61, z1: CZ + 2.6, col: PAL.prismOrchid },
  ];
  for (const sp of crownSpikes) {
    strand(
      g,
      [
        [sp.x0, sp.y0, sp.z0],
        [sp.x1, sp.y1, sp.z1],
      ],
      sp.col,
      0.75,
      MAT_CRYSTAL
    );
    setV(g, sp.x1, sp.y1, sp.z1, PAL.prismWhite, MAT_EMISSIVE);
    setV(g, sp.x1, sp.y1 - 1, sp.z1 + 1, sp.col, MAT_EMISSIVE);
  }

  // 5. Fine radiating iridescent edge-prism barbs along the stepped lateral margins (LOD0 only)
  if (!isLod1) {
    const marginAnchors = [
      [15.8, 16, CZ + 2.0, PAL.prismIndigo],
      [19.0, 24, CZ + 3.0, PAL.prismCyan],
      [19.4, 33, CZ + 3.4, PAL.prismMint],
      [17.4, 41, CZ + 2.8, PAL.prismGold],
      [13.4, 49, CZ + 1.8, PAL.prismRose],
    ];
    for (let m = 0; m < marginAnchors.length; m += 1) {
      const [dx, my, mz, col] = marginAnchors[m];
      for (const side of [-1, 1]) {
        strand(
          g,
          [
            [CX + side * dx, my, mz],
            [CX + side * (dx + 3.4), my + 2.2, mz + 1.4],
          ],
          col,
          0.45,
          MAT_EMISSIVE
        );
        setV(g, CX + side * (dx + 3.6), my + 2.4, mz + 1.6, PAL.prismWhite, MAT_EMISSIVE);
        setV(g, CX + side * (dx - 0.5), my, mz + 1.0, PAL.metalRivet, MAT_FORGED);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const basaltPaint = paint('ashlar', PAL.basaltMid);
  const shellPaint = paint('scale', PAL.shellCobalt);
  const metalPaint = paint('metal', PAL.metalMid);

  buildBasaltRimmedBase(g, basaltPaint, metalPaint, isLod1);
  buildSteppedPrismCarapace(g, basaltPaint, shellPaint, metalPaint, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
