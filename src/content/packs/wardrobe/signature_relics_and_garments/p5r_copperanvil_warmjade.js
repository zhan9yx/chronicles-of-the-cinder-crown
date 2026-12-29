/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_copperanvil_warmjade.js
 * Phase 5 Wave P5A28 - c9_sig_relic_copperanvil_warmjade (铜砧暖玉佩 / Copperanvil Warmjade).
 * Hard-surface micro-voxel signature heirloom sculpted at VS = 0.005m:
 * antique hammered-copper miniature blacksmith anvil stand grounded flat at y = 0 with
 * tapered horn, hardy heel, and riveted circular bezel frame (metallic_forged), cradling a
 * mutton-fat and warm honey-jade Bi-disc pendant hollowed at its center via g.clear()
 * (translucent_crystal) with incised astral star grooves radiating warm inner amber light
 * (emissive_glow), crowned by a solid micro-voxel woven crimson-cord knot and flanked by
 * cast-bronze tassel drops.
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_sig_relic_copperanvil_warmjade';
export const id = entryId;

const VS = 0.005;
const DIM_X = 64;
const DIM_Y = 72;
const DIM_Z = 44;

const CX = 32;
const CZ = 22;

const SIZE_M = Object.freeze([0.30, 0.35, 0.20]);

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧暖玉佩',
  nameEn: 'Copperanvil Warmjade',
  category: 'small_prop',
  subCategory: 'signature_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'signature_relic',
      'warmjade_pendant',
      'copperanvil',
      'heirloom',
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
  category: 'signature_relic',
  subcategory: 'copperanvil_warmjade',
  functionalSlotType: 'relic_ornament',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_copperanvil_warmjade_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'inspect_or_equip_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.19, z: 0.10 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'silk';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_GLOW = 'emissive_glow';

const PAL = Object.freeze({
  // Antique hammered copper anvil stand, bezel & bronze tassels (metallic_forged)
  copperAbyss: 0x3b2012,
  copperDeep: 0x69391e,
  copperMid: 0x9c5a30,
  copperWarm: 0xc97b42,
  copperHighlight: 0xe6a66a,
  bronzeTassel: 0x876230,
  bronzeBead: 0xc79b4e,
  copperPatina: 0x3d665c,

  // Mutton-fat & warm honey-amber jade Bi-disc (translucent_crystal)
  jadeHoney: 0xc99a4e,
  jadeWarm: 0xdec07e,
  jadeCream: 0xede0ba,
  jadeIvory: 0xf7f0db,

  // Incised astral star grooves with soft warm inner glow (emissive_glow)
  glowAmber: 0xf59e0b,
  glowGold: 0xfbbf24,
  glowWarm: 0xfef08a,
  glowCore: 0xfffbeb,

  // Solid micro-voxel woven crimson-silk cord knot (matte solid)
  cordDeep: 0x6b1818,
  cordMid: 0x9c2420,
  cordBright: 0xc4362b,
  cordGoldWrap: 0xd9a13b,
});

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

/**
 * Builds the antique hammered-copper miniature blacksmith anvil stand grounded
 * flat at y = 0, with flared feet, arched under-belly hollow, tapered horn (-X),
 * hardy heel (+X), and circular riveted medallion bezel framing the warmjade disc.
 */
function buildCopperAnvilAndBezel(g, copperPaint, isLod1) {
  // 1. Flared stepped miniature anvil base grounded strictly flat at y = 0..4
  const baseTiers = [
    { y: 0, hw: 16, hd: 9 },
    { y: 1, hw: 16, hd: 9 },
    { y: 2, hw: 14, hd: 8 },
    { y: 3, hw: 12, hd: 7 },
    { y: 4, hw: 10, hd: 6 },
  ];
  for (const t of baseTiers) {
    for (let dz = -t.hd; dz <= t.hd; dz += 1) {
      for (let dx = -t.hw; dx <= t.hw; dx += 1) {
        // Chamfered corners
        if (Math.abs(dx) + Math.abs(dz) > t.hw + t.hd - 3) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isEdge = Math.abs(dx) >= t.hw - 1 || Math.abs(dz) >= t.hd - 1;
        const col = isEdge && t.y === 1 ? PAL.copperWarm : copperPaint(px, t.y, pz);
        setV(g, px, t.y, pz, col, MAT_FORGED);
      }
    }
  }

  // Genuine arched under-belly relief cutout on the anvil base (y = 0..2, center x) via g.clear()
  for (let dx = -5; dx <= 5; dx += 1) {
    const archH = Math.round(2.4 * Math.cos((dx / 5.5) * Math.PI * 0.5));
    for (let py = 0; py <= archH; py += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        if (py === 0 && Math.abs(dx) >= 4) continue;
        clearV(g, CX + dx, py, CZ + dz);
      }
    }
  }

  // 2. Concave tapered anvil waist column (y = 5..12)
  for (let py = 5; py <= 12; py += 1) {
    const u = (py - 5) / 7;
    const pinch = 1 - 0.28 * Math.sin(u * Math.PI);
    const hw = Math.round(9.5 * pinch);
    const hd = Math.round(5.8 * pinch);
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isCrevice = py === 8 && Math.abs(dz) === hd && ((dx & 3) === 0);
        const col = isCrevice ? PAL.copperPatina : copperPaint(px, py, pz);
        setV(g, px, py, pz, col, MAT_FORGED);
      }
    }
  }

  // 3. Anvil top face, sweeping tapered horn (-X), and flat hardy heel (+X) (y = 13..19)
  for (let py = 13; py <= 19; py += 1) {
    const u = (py - 13) / 6;
    const hd = Math.round(5.0 + u * 1.4);
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -12; dx <= 19; dx += 1) {
        // Taper the hardy heel (+X > 12) upward on its underside
        if (dx > 11 && py < 13 + (dx - 11) * 0.55) continue;
        if (Math.abs(dz) === hd && (dx < -10 || dx > 17)) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const col = py === 19 ? PAL.copperHighlight : copperPaint(px, py, pz);
        setV(g, px, py, pz, col, MAT_FORGED);
      }
    }
  }
  // Tapered conical blacksmith anvil horn extending cleanly to -X (x = CX-24..CX-11)
  for (let step = 0; step <= 13; step += 1) {
    const t = step / 13;
    const hx = CX - 11 - step;
    const hy = 16.5 + t * 1.5;
    const ry = 3.2 * (1 - t * 0.78);
    const rz = 4.6 * (1 - t * 0.80);
    stampEllipsoid(g, hx, hy, CZ, 1.1, ry, rz, t > 0.7 ? PAL.copperWarm : copperPaint, MAT_FORGED);
  }
  // Miniature square hardy hole punched into the +X anvil heel via g.clear()
  for (let py = 16; py <= 19; py += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = 14; dx <= 16; dx += 1) {
        clearV(g, CX + dx, py, CZ + dz);
      }
    }
  }

  // 4. Forged antique-copper medallion bezel ring rising from the anvil face (center y = 37)
  const discCY = 37;
  const ringSteps = isLod1 ? 72 : 128;
  for (let i = 0; i < ringSteps; i += 1) {
    const a = (i / ringSteps) * Math.PI * 2;
    const rx = CX + Math.cos(a) * 15.6;
    const ry = discCY + Math.sin(a) * 15.6;
    stampEllipsoid(
      g,
      rx,
      ry,
      CZ,
      1.35,
      1.35,
      2.8,
      (x, y, z) => (Math.abs(z - CZ) >= 2 ? PAL.copperHighlight : copperPaint(x, y, z)),
      MAT_FORGED
    );
    // Fine chased copper pearl beading along the outer bezel rim (LOD0 only)
    if (!isLod1 && i % 4 === 0) {
      const bx = CX + Math.cos(a) * 16.8;
      const by = discCY + Math.sin(a) * 16.8;
      setV(g, bx, by, CZ, PAL.copperHighlight, MAT_FORGED);
    }
  }

  // Twin forged copper cradle shoulders anchoring the bezel firmly to the anvil top face
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [CX + side * 9.5, 19, CZ],
        [CX + side * 12.2, 24, CZ],
        [CX + side * 14.5, 29, CZ],
      ],
      PAL.copperMid,
      1.45,
      MAT_FORGED
    );
    // Riveted bezel claw clasps at 4 diagonal points gripping the jade Bi-disc
    for (const yDir of [-1, 1]) {
      const cx = CX + side * 11.0;
      const cy = discCY + yDir * 11.0;
      stampEllipsoid(g, cx, cy, CZ + 2.5, 1.3, 1.3, 1.0, PAL.copperWarm, MAT_FORGED);
      stampEllipsoid(g, cx, cy, CZ - 2.5, 1.3, 1.3, 1.0, PAL.copperWarm, MAT_FORGED);
      if (!isLod1) {
        setV(g, cx, cy, CZ + 3.4, PAL.copperHighlight, MAT_FORGED);
      }
    }
  }
}

/**
 * Sculpts the mutton-fat and warm honey-jade Bi-disc pendant seated inside the
 * copper bezel, hollows its central Bi aperture via g.clear(), and carves
 * glowing incised astral star-pattern grooves on both jade faces.
 */
function buildWarmjadeBiDisc(g, isLod1) {
  const discCY = 37;
  const rOuter = 14.4;
  const rInner = 4.6;

  // 1. Lenticular beveled warmjade Bi-disc body (translucent_crystal)
  for (let dy = -15; dy <= 15; dy += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > rOuter || r < rInner) continue;
      // Smooth convex pillow cross-section thickest mid-band, tapering toward edges
      const bandT = (r - rInner) / (rOuter - rInner);
      const halfThick = Math.max(1.2, 2.8 * Math.sin(0.18 + bandT * (Math.PI - 0.36)));
      const zSpan = Math.round(halfThick);
      for (let dz = -zSpan; dz <= zSpan; dz += 1) {
        let col = PAL.jadeCream;
        if (r > rOuter - 2.2) {
          col = PAL.jadeHoney;
        } else if (r < rInner + 2.0) {
          col = PAL.jadeIvory;
        } else if (Math.abs(dz) === zSpan && (dx + dy) > 4) {
          col = PAL.jadeIvory;
        } else if (bandT > 0.62) {
          col = PAL.jadeWarm;
        }
        setV(g, CX + dx, discCY + dy, CZ + dz, col, MAT_CRYSTAL);
      }
    }
  }

  // Explicitly ensure the central Bi aperture is cleanly hollowed via g.clear()
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx, dy) < rInner - 0.2) {
        for (let dz = -4; dz <= 4; dz += 1) {
          clearV(g, CX + dx, discCY + dy, CZ + dz);
        }
      }
    }
  }

  // Fine antique-copper inner collar lining the central Bi-disc hole
  const innerSteps = isLod1 ? 28 : 44;
  for (let i = 0; i < innerSteps; i += 1) {
    const a = (i / innerSteps) * Math.PI * 2;
    const ix = CX + Math.cos(a) * rInner;
    const iy = discCY + Math.sin(a) * rInner;
    setV(g, ix, iy, CZ, PAL.copperWarm, MAT_FORGED);
    setV(g, ix, iy, CZ + 1, PAL.copperHighlight, MAT_FORGED);
    setV(g, ix, iy, CZ - 1, PAL.copperDeep, MAT_FORGED);
  }

  // 2. Incised 8-pointed astral star motif radiating soft warm inner glow on both faces
  const starRays = 8;
  for (let rIdx = 0; rIdx < starRays; rIdx += 1) {
    const a = (rIdx / starRays) * Math.PI * 2;
    const isMajor = rIdx % 2 === 0;
    const rMax = isMajor ? 12.6 : 10.6;
    const steps = isMajor ? 10 : 8;
    for (let s = 1; s <= steps; s += 1) {
      const rr = rInner + 0.9 + ((rMax - rInner - 0.9) * s) / steps;
      const sx = CX + Math.cos(a) * rr;
      const sy = discCY + Math.sin(a) * rr;
      const bandT = (rr - rInner) / (rOuter - rInner);
      const zSurf = Math.round(Math.max(1.2, 2.8 * Math.sin(0.18 + bandT * (Math.PI - 0.36))));
      const col = s <= 3 ? PAL.glowCore : s <= 6 ? PAL.glowWarm : PAL.glowGold;
      setV(g, sx, sy, CZ + zSurf, col, MAT_GLOW);
      setV(g, sx, sy, CZ - zSurf, col, MAT_GLOW);
    }
  }

  // Inner luminous astral ring & constellation star nodes on jade face (LOD0 adds fine star dots)
  const orbitSteps = isLod1 ? 24 : 40;
  for (let i = 0; i < orbitSteps; i += 1) {
    const a = (i / orbitSteps) * Math.PI * 2;
    const ox = CX + Math.cos(a) * 8.8;
    const oy = discCY + Math.sin(a) * 8.8;
    const col = i % 5 === 0 ? PAL.glowCore : PAL.glowAmber;
    if (i % 2 === 0 || !isLod1) {
      setV(g, ox, oy, CZ + 3, col, MAT_GLOW);
      setV(g, ox, oy, CZ - 3, col, MAT_GLOW);
    }
  }
}

/**
 * Sculpts the solid micro-voxel woven crimson-cord auspicious hanging knot
 * crowning the copper bezel (y = 52..69) and twin cast-bronze tassel drops
 * suspended from the left and right bezel lugs.
 */
function buildWovenKnotAndBronzeTassels(g, isLod1) {
  const discCY = 37;

  // 1. Forged-copper crown bail & suspension bead atop the bezel (y = 52..56)
  stampEllipsoid(g, CX, 53.5, CZ, 2.4, 2.0, 2.4, PAL.copperWarm, MAT_FORGED);
  stampEllipsoid(g, CX, 56.0, CZ, 1.8, 1.4, 1.8, PAL.bronzeBead, MAT_FORGED);

  // 2. Solid micro-voxel woven auspicious pan-chang hanging knot (y = 57..69)
  // Interlaced diagonal diamond-braid core
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dy);
      if (m > 5) continue;
      // Alternating weave parity for authentic braided cord texture
      const weave = ((dx + dy) & 1) === 0;
      const isOuter = m >= 4;
      const col = isOuter ? PAL.cordBright : weave ? PAL.cordMid : PAL.cordDeep;
      setV(g, CX + dx, 62 + dy, CZ, col, MAT_SOLID);
      setV(g, CX + dx, 62 + dy, CZ + (weave ? 1 : -1), isOuter ? PAL.cordMid : PAL.cordBright, MAT_SOLID);
    }
  }
  // Tiny hollowed eyelets inside the woven knot via g.clear()
  for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    clearV(g, CX + ox, 62 + oy, CZ);
    clearV(g, CX + ox, 62 + oy, CZ + 1);
    clearV(g, CX + ox, 62 + oy, CZ - 1);
  }
  // Gold-thread binding collar at base & top of the woven knot
  for (let dx = -2; dx <= 2; dx += 1) {
    setV(g, CX + dx, 57, CZ, PAL.cordGoldWrap, MAT_FORGED);
    setV(g, CX + dx, 57, CZ + 1, PAL.cordGoldWrap, MAT_FORGED);
    setV(g, CX + dx, 57, CZ - 1, PAL.cordGoldWrap, MAT_FORGED);
    setV(g, CX + dx, 67, CZ, PAL.cordGoldWrap, MAT_FORGED);
  }
  // Upper suspension cord loop rising to y = 70
  strand(
    g,
    [
      [CX - 2, 67, CZ],
      [CX - 2.5, 69.5, CZ],
      [CX, 70.5, CZ],
      [CX + 2.5, 69.5, CZ],
      [CX + 2, 67, CZ],
    ],
    PAL.cordBright,
    0,
    MAT_SOLID
  );

  // 3. Symmetrical cast-bronze tassel drops hanging from twin side bezel lugs
  for (const side of [-1, 1]) {
    const lugX = CX + side * 16.5;
    // Scroll lug projecting from bezel
    strand(
      g,
      [
        [CX + side * 15.2, discCY + 1, CZ],
        [lugX + side * 1.8, discCY + 1, CZ],
        [lugX + side * 2.2, discCY - 1.5, CZ],
      ],
      PAL.copperWarm,
      0.75,
      MAT_FORGED
    );

    const tx = lugX + side * 2.2;
    // Fluted bronze tassel bell cap (y = 31..35)
    stampEllipsoid(g, tx, 34.0, CZ, 1.5, 1.3, 1.5, PAL.bronzeBead, MAT_FORGED);
    stampEllipsoid(g, tx, 31.8, CZ, 2.0, 1.5, 2.0, PAL.bronzeTassel, MAT_FORGED);

    // Rigid cast-bronze tassel fringe strands descending cleanly (y = 20..31)
    const strands = isLod1
      ? [[0, 0, 21]]
      : [
          [0, 0, 20],
          [side * 1.2, 1.0, 22],
          [side * 1.2, -1.0, 22],
          [-side * 0.8, 1.2, 23],
          [-side * 0.8, -1.2, 23],
        ];
    for (let s = 0; s < strands.length; s += 1) {
      const [ox, oz, yEnd] = strands[s];
      strand(
        g,
        [
          [tx + ox * 0.5, 31, CZ + oz * 0.5],
          [tx + ox, yEnd, CZ + oz],
        ],
        s === 0 ? PAL.bronzeBead : PAL.bronzeTassel,
        0,
        MAT_FORGED
      );
      setV(g, tx + ox, yEnd, CZ + oz, PAL.copperHighlight, MAT_FORGED);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  const copperPaint = paint('metal', PAL.copperMid);

  buildCopperAnvilAndBezel(g, copperPaint, isLod1);
  buildWarmjadeBiDisc(g, isLod1);
  buildWovenKnotAndBronzeTassels(g, isLod1);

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
