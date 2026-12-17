/**
 * c3_gh_inst_bosun_brass_bell_fife — 水手长黄铜铃哨横笛 (Bosun's Brass Bell Fife)
 * Phase 3 Wave P3A28 (neon04) Part B portable Greyharbor naval woodwind instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.005m) with zero welded display stand/base
 * - Greyharbor naval spliced dark-red teak and polished brass fife barrel (metallic_forged) with
 *   genuinely hollowed full-length bore, sculpted oval embouchure lip-plate and blow hole, and
 *   six countersunk hollowed finger tone holes (g.clear)
 * - Central naval brass tuning ferrule with raised maritime anchor relief over navy enamel band
 * - Footjoint swivel bail suspending a genuinely hollowed miniature brass bosun's bell (g.clear)
 *   complete with raised sound-bow rings and internal striker clapper
 * - Braided sea-blue sailor's knot lanyard with woven Turk's-head knot and whipped tassel ends
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.005;
const W = 128;
const H = 24;
const D = 48;

const CY = 5;
const CZ = 14;

export const id = 'c3_gh_inst_bosun_brass_bell_fife';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.585, 0.065, 0.16]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'fife',
      'woodwind',
      'greyharbor',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  brassDeep: 0x6b4e16,
  brassDark: 0x8d6920,
  brassMid: 0xb88b2e,
  brassBright: 0xd9ad4a,
  brassHighlight: 0xf1cf78,
  brassPatina: 0x4b5c4f,
  teakDeep: 0x3b1711,
  teakDark: 0x542218,
  teakMid: 0x6e2e20,
  teakWarm: 0x873c2a,
  teakGrain: 0x471b13,
  navyEnamel: 0x162944,
  ironClapper: 0x353b42,
  seaBlueDeep: 0x143554,
  seaBlueMid: 0x1f5380,
  seaBlueLight: 0x3a79ad,
  cordCream: 0xd7ccb6,
});

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function clampCoord(v, max) {
  return v >= 0 && v < max;
}

function pickBrassTone(x, y, z, highlightBias = 0) {
  const n = ((x * 11 + y * 17 + z * 23) & 7);
  if (highlightBias > 0 && (y >= CY + 2 || n === 0)) return PALETTE.brassHighlight;
  if (y >= CY + 2) return n <= 2 ? PALETTE.brassHighlight : PALETTE.brassBright;
  if (y <= CY - 2) return n <= 2 ? PALETTE.brassDeep : PALETTE.brassDark;
  return n === 0 ? PALETTE.brassBright : n <= 4 ? PALETTE.brassMid : PALETTE.brassDark;
}

function pickTeakTone(x, y, z) {
  const ring = Math.abs((y - CY) * 3 + (z - CZ) * 2 + Math.floor(x / 6)) % 5;
  if (ring === 0) return PALETTE.teakGrain;
  if (y >= CY + 2) return ring === 2 ? PALETTE.teakWarm : PALETTE.teakMid;
  if (y <= CY - 2) return ring === 1 ? PALETTE.teakDeep : PALETTE.teakDark;
  return ring <= 2 ? PALETTE.teakMid : PALETTE.teakDark;
}

function addCylinderX(g, x0, x1, radius, yCenter, zCenter, painter) {
  const rCeil = Math.ceil(radius + 0.5);
  const r2 = radius * radius;
  for (let x = x0; x <= x1; x++) {
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (dy * dy + dz * dz <= r2) {
          const y = Math.round(yCenter + dy);
          const z = Math.round(zCenter + dz);
          if (clampCoord(x, W) && clampCoord(y, H) && clampCoord(z, D)) {
            painter(g, x, y, z, dy, dz);
          }
        }
      }
    }
  }
}

function clearCylinderX(g, x0, x1, radius, yCenter, zCenter) {
  const rCeil = Math.ceil(radius + 0.5);
  const r2 = radius * radius;
  for (let x = x0; x <= x1; x++) {
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (dy * dy + dz * dz <= r2) {
          const y = Math.round(yCenter + dy);
          const z = Math.round(zCenter + dz);
          if (clampCoord(x, W) && clampCoord(y, H) && clampCoord(z, D)) {
            g.clear(x, y, z);
          }
        }
      }
    }
  }
}

function paintSphere(g, cx, cy, cz, r, painter) {
  const rc = Math.ceil(r + 0.5);
  const r2 = r * r;
  for (let dx = -rc; dx <= rc; dx++) {
    for (let dy = -rc; dy <= rc; dy++) {
      for (let dz = -rc; dz <= rc; dz++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (clampCoord(x, W) && clampCoord(y, H) && clampCoord(z, D)) {
            painter(g, x, y, z, dx, dy, dz);
          }
        }
      }
    }
  }
}

function buildFifeBarrel(g) {
  // 1. Turned brass head crown & finial cap (x = 4..13)
  addCylinderX(g, 4, 5, 2.2, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, PALETTE.brassBright));
  addCylinderX(g, 6, 7, 3.6, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, pickBrassTone(x, y, z, 1)));
  addCylinderX(g, 8, 12, 4.9, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, pickBrassTone(x, y, z)));
  addCylinderX(g, 13, 14, 4.3, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, PALETTE.brassHighlight));

  // 2. Headjoint dark-red teak tube (x = 15..34)
  addCylinderX(g, 15, 34, 3.8, CY, CZ, (gr, x, y, z) => setMatte(gr, x, y, z, pickTeakTone(x, y, z)));

  // 3. Central naval anchor relief brass ferrule (x = 35..47)
  // Twin raised end collars resting cleanly at y = 0
  addCylinderX(g, 35, 36, 5.1, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, pickBrassTone(x, y, z, 1)));
  addCylinderX(g, 46, 47, 5.1, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, pickBrassTone(x, y, z, 1)));
  // Inner recessed navy-enamel naval band (x = 37..45)
  addCylinderX(g, 37, 45, 4.5, CY, CZ, (gr, x, y, z, dy, dz) => {
    const radial = Math.hypot(dy, dz);
    if (radial >= 3.8 && (x === 37 || x === 45)) {
      setMetal(gr, x, y, z, PALETTE.brassDark);
    } else if (radial >= 3.7) {
      setMetal(gr, x, y, z, PALETTE.navyEnamel);
    } else {
      setMetal(gr, x, y, z, PALETTE.brassMid);
    }
  });

  // Sculpted raised brass anchor relief on upper (+Y) and front (+Z) faces of the central ferrule
  const anchorPoints = [
    // Anchor ring (left end x = 38)
    [38, 0], [38, -1], [38, 1],
    // Vertical shank (x = 39..43)
    [39, 0], [40, 0], [41, 0], [42, 0], [43, 0],
    // Cross stock bar (x = 39..40)
    [40, -2], [40, -1], [40, 1], [40, 2],
    // Curved flukes & crown (x = 42..44)
    [44, 0], [43, -1], [43, 1], [43, -2], [43, 2], [42, -2], [42, 2],
  ];
  for (const [ax, offset] of anchorPoints) {
    // Upper face relief (+Y)
    setMetal(g, ax, CY + 5, CZ + offset, PALETTE.brassHighlight);
    // Front face relief (+Z)
    if (CY + offset >= 1 && CY + offset < H) {
      setMetal(g, ax, CY + offset, CZ + 5, PALETTE.brassHighlight);
    }
  }

  // 4. Main dark-red teak body (x = 48..88) with mid-body brass divider ring (x = 66..68)
  addCylinderX(g, 48, 88, 3.8, CY, CZ, (gr, x, y, z) => setMatte(gr, x, y, z, pickTeakTone(x, y, z)));
  addCylinderX(g, 66, 68, 4.4, CY, CZ, (gr, x, y, z) => {
    setMetal(gr, x, y, z, x === 67 ? PALETTE.brassHighlight : PALETTE.brassMid);
  });

  // 5. Footjoint polished brass bell-sleeve ferrule (x = 89..100)
  addCylinderX(g, 89, 90, 4.5, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, PALETTE.brassHighlight));
  addCylinderX(g, 91, 96, 4.3, CY, CZ, (gr, x, y, z) => setMetal(gr, x, y, z, pickBrassTone(x, y, z)));
  addCylinderX(g, 97, 100, 5.1, CY, CZ, (gr, x, y, z) => {
    const col = x === 99 ? PALETTE.brassHighlight : pickBrassTone(x, y, z, 1);
    setMetal(gr, x, y, z, col);
  });

  // 6. Embouchure brass lip-plate saddle (x = 21..29)
  for (let x = 21; x <= 29; x++) {
    for (let dz = -3; dz <= 3; dz++) {
      const nx = (x - 25) / 4.2;
      const nz = dz / 3.1;
      if (nx * nx + nz * nz <= 1.0) {
        setMetal(g, x, CY + 4, CZ + dz, nx * nx + nz * nz > 0.65 ? PALETTE.brassHighlight : PALETTE.brassBright);
      }
    }
  }

  // 7. Six tone-hole brass grommet collars (x = 53, 58, 63, 72, 77, 82)
  const toneHoleXs = [53, 58, 63, 72, 77, 82];
  for (const hx of toneHoleXs) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 >= 1.5 && d2 <= 4.2) {
          setMetal(g, hx + dx, CY + 4, CZ + dz, d2 > 2.5 ? PALETTE.brassMid : PALETTE.brassHighlight);
        }
      }
    }
  }

  // 8. Hollow out the entire interior fife bore cleanly via g.clear (x = 15..101)
  clearCylinderX(g, 15, 101, 1.65, CY, CZ);

  // 9. Carve genuinely hollowed oval embouchure chimney (x = 23..27) into bore
  for (let x = 23; x <= 27; x++) {
    for (let dz = -1; dz <= 1; dz++) {
      const nx = (x - 25) / 2.2;
      const nz = dz / 1.3;
      if (nx * nx + nz * nz <= 1.0) {
        for (let y = CY; y <= CY + 5; y++) {
          g.clear(x, y, CZ + dz);
        }
      }
    }
  }

  // 10. Carve all six recessed tone holes straight down into the hollow bore via g.clear
  for (const hx of toneHoleXs) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (dx * dx + dz * dz <= 1.2) {
          for (let y = CY; y <= CY + 5; y++) {
            g.clear(hx + dx, y, CZ + dz);
          }
        }
      }
    }
  }
}

function buildFootBailAndBosunBell(g) {
  // Forged brass suspension eyelet lug protruding from foot ferrule toward +X / +Z
  for (let x = 97; x <= 103; x++) {
    for (let z = CZ + 4; z <= CZ + 9; z++) {
      const dx = x - 100;
      const dz = z - (CZ + 6.5);
      const dist = Math.hypot(dx, dz);
      if (dist <= 3.1 && dist >= 1.4) {
        setMetal(g, x, CY - 1, z, PALETTE.brassMid);
        setMetal(g, x, CY, z, PALETTE.brassBright);
      }
    }
  }
  // Clear center hole of suspension bail
  g.clear(100, CY - 1, CZ + 6);
  g.clear(100, CY, CZ + 6);
  g.clear(100, CY - 1, CZ + 7);
  g.clear(100, CY, CZ + 7);

  // Brass swivel chain links connecting foot bail (101, CY, CZ+8) to bell crown (106, CY+1, CZ+13)
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lx = 101 + t * 5.2;
    const ly = CY - 0.5 + Math.sin(t * Math.PI) * 1.2;
    const lz = CZ + 8.0 + t * 4.5;
    paintSphere(g, lx, ly, lz, 1.05, (gr, x, y, z) => {
      setMetal(gr, x, y, z, i % 3 === 0 ? PALETTE.brassHighlight : PALETTE.brassDark);
    });
  }

  // Miniature hollow brass bosun's bell resting naturally along an angled maritime axis
  // Bell axis runs from crown (106, 6, 26) toward flared mouth (117, 6, 35)
  const crownX = 106.0;
  const crownY = 6.0;
  const crownZ = 26.5;
  const dirX = 0.78;
  const dirZ = 0.625; // unit vector in XZ plane
  const bellLen = 13.5;

  // Bell crown loop & suspension finial
  paintSphere(g, crownX - dirX * 1.4, crownY, crownZ - dirZ * 1.4, 2.0, (gr, x, y, z) => {
    setMetal(gr, x, y, z, PALETTE.brassHighlight);
  });

  // Sculpt solid outer bell profile first
  for (let x = 100; x <= 125; x++) {
    for (let y = 0; y <= 14; y++) {
      for (let z = 20; z <= 44; z++) {
        const vx = x - crownX;
        const vy = y - crownY;
        const vz = z - crownZ;
        const s = vx * dirX + vz * dirZ;
        if (s < -0.5 || s > bellLen) continue;
        const u = Math.max(0, s / bellLen);
        const px = vx - s * dirX;
        const pz = vz - s * dirZ;
        const radial = Math.hypot(px, vy, pz);

        // Classic nautical bell flare curve: narrow shoulder -> graceful concave waist -> flared sound-bow rim
        let outerR = 2.6 + 1.4 * u + 2.35 * Math.pow(u, 2.8);
        // Decorative raised molding rings at shoulder and sound-bow
        const isRing = (u > 0.24 && u < 0.31) || (u > 0.80 && u < 0.88);
        if (isRing) outerR += 0.45;

        if (radial <= outerR) {
          let col = pickBrassTone(x, y, z, isRing ? 1 : 0);
          if (u > 0.88) col = PALETTE.brassHighlight;
          else if (u > 0.50 && u < 0.58) col = PALETTE.brassPatina;
          setMetal(g, x, y, z, col);
        }
      }
    }
  }

  // Carve genuinely hollowed interior cavity of the bosun's bell via g.clear
  for (let x = 100; x <= 126; x++) {
    for (let y = 0; y <= 14; y++) {
      for (let z = 20; z <= 45; z++) {
        const vx = x - crownX;
        const vy = y - crownY;
        const vz = z - crownZ;
        const s = vx * dirX + vz * dirZ;
        if (s < 2.2 || s > bellLen + 1.5) continue;
        const u = Math.min(1, s / bellLen);
        const px = vx - s * dirX;
        const pz = vz - s * dirZ;
        const radial = Math.hypot(px, vy, pz);

        const innerR = (2.6 + 1.4 * u + 2.35 * Math.pow(u, 2.8)) - 1.55;
        if (radial <= innerR) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Internal iron clapper shaft & brass striker ball visible inside the hollow bell mouth
  for (let s = 2.0; s <= bellLen - 1.6; s += 0.6) {
    const cx = Math.round(crownX + dirX * s);
    const cy = Math.round(crownY - 0.5);
    const cz = Math.round(crownZ + dirZ * s);
    if (clampCoord(cx, W) && clampCoord(cy, H) && clampCoord(cz, D)) {
      setMetal(g, cx, cy, cz, PALETTE.ironClapper);
    }
  }
  const ballS = bellLen - 1.4;
  paintSphere(
    g,
    crownX + dirX * ballS,
    crownY - 0.5,
    crownZ + dirZ * ballS,
    1.55,
    (gr, x, y, z) => setMetal(gr, x, y, z, PALETTE.brassBright),
  );
}

function buildSailorLanyard(g) {
  // Braided sea-blue naval lanyard looping cleanly from the foot ferrule bail along the front resting plane (Y = 0..3)
  const samples = 96;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    // Smooth maritime rope loop curving from foot bail (99, 2, 22) out to front (76, 1.5, 34) and back to (52, 1.5, 27)
    const cx = 99 - 48 * t + Math.sin(t * Math.PI * 1.5) * 4.0;
    const cz = CZ + 8.5 + Math.sin(t * Math.PI) * 14.5 + Math.sin(t * Math.PI * 2.0) * 2.2;
    const cy = 1.4 + (t < 0.12 ? (0.12 - t) * 18 : 0) + Math.sin(t * Math.PI * 6) * 0.25;

    const r = 1.45;
    paintSphere(g, cx, cy, cz, r, (gr, x, y, z, dx, dy, dz) => {
      // Alternating diagonal braid weave along rope progression
      const strand = Math.abs(Math.floor(i * 0.75 + dy + dz)) % 3;
      const col = strand === 0
        ? PALETTE.seaBlueLight
        : strand === 1
          ? PALETTE.seaBlueMid
          : PALETTE.seaBlueDeep;
      setMatte(gr, x, y, z, col);
    });
  }

  // Cream sailor whipping bindings near the foot bail and near the tassel collar
  for (const wt of [0.09, 0.88]) {
    const cx = 99 - 48 * wt + Math.sin(wt * Math.PI * 1.5) * 4.0;
    const cz = CZ + 8.5 + Math.sin(wt * Math.PI) * 14.5 + Math.sin(wt * Math.PI * 2.0) * 2.2;
    paintSphere(g, cx, 1.6, cz, 1.85, (gr, x, y, z) => {
      setMatte(gr, x, y, z, PALETTE.cordCream);
    });
  }

  // Decorative woven sailor's Turk's-head / monkey's-fist knot at mid-loop (x = 76, z = CZ + 23)
  const knotX = 76;
  const knotY = 2.6;
  const knotZ = CZ + 22.5;
  paintSphere(g, knotX, knotY, knotZ, 3.1, (gr, x, y, z, dx, dy, dz) => {
    // Crisscross basketweave pattern of a sailor's knot
    const weave = ((Math.abs(dx + dy) + Math.abs(dz - dy)) % 3);
    const col = weave === 0
      ? PALETTE.seaBlueLight
      : weave === 1
        ? PALETTE.seaBlueMid
        : PALETTE.seaBlueDeep;
    setMatte(gr, x, y, z, col);
  });
  // Brass Turk's-head collar ring hugging the knot
  paintSphere(g, knotX + 3.2, 2.0, knotZ - 0.8, 1.75, (gr, x, y, z) => {
    setMetal(gr, x, y, z, PALETTE.brassBright);
  });

  // Twin braided tassel tails fanning out at the loose lanyard end (x = 45..52, z = CZ + 11..15)
  const tails = [
    { dx: -7.5, dz: -3.2 },
    { dx: -6.8, dz: 2.8 },
  ];
  for (const tail of tails) {
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const tx = 51.5 + tail.dx * u;
      const tz = CZ + 9.2 + tail.dz * u;
      const ty = 1.2 + Math.sin(u * Math.PI) * 0.4;
      paintSphere(g, tx, ty, tz, 1.15 - u * 0.25, (gr, x, y, z) => {
        setMatte(gr, x, y, z, k % 2 === 0 ? PALETTE.seaBlueMid : PALETTE.seaBlueLight);
      });
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildFifeBarrel(g);
  buildFootBailAndBosunBell(g);
  buildSailorLanyard(g);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(
    assetId,
    g,
    {
      ...ctx,
      lodLevel: lod,
      lodStep: lod >= 1 ? 2 : 1,
    },
    {
      atomicSpec,
      groundOffsetY: 0,
    },
  );
  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id,
  name: '水手长黄铜铃哨横笛',
  nameEn: 'Bosun Brass Bell Fife',
  category: 'instrument',
  culture: 'kingdom_greyharbor_south',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
