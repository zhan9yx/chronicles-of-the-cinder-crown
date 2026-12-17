/**
 * c3_pi_inst_koa_wood_four_string_ukulele — 相思木四弦尤克里里 (Pelagic Koa Four-String Ukulele)
 * Phase 3 Wave P3A30 (neon04) Part B portable Pelagic Eight Isles string instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.006m) resting naturally on its lower bout rim with zero welded stand
 * - Pelagic Eight Isles warm red-amber flamed tiger-stripe koa wood figure-8 soundbox with genuinely
 *   hollowed interior acoustic cavity and circular pierced soundhole (g.clear)
 * - Iridescent mother-of-pearl (iridescent_scale) ocean-wave body binding, concentric wave rosette,
 *   fret position markers, headstock wave crest, and sculpted shell tuning buttons
 * - Ebony fingerboard inlaid with silver fret wires (metallic_forged), carved ebony tie-block bridge
 *   with bone saddle, and four taut strings running to a scalloped four-peg headstock
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.006;
const W = 44;
const H = 108;
const D = 20;

const CX = 22;
const CZ = 8;

export const id = 'c3_pi_inst_koa_wood_four_string_ukulele';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.198, 0.618, 0.078]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'ukulele',
      'string',
      'pelagic_isles',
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
  koaDeep: 0x4a1e11,
  koaDark: 0x6b2c18,
  koaMid: 0x8f3e20,
  koaAmber: 0xb3552b,
  koaGold: 0xd17438,
  koaFlame: 0x5c2313,
  ebonyDeep: 0x1a181c,
  ebonyMid: 0x2c2930,
  boneIvory: 0xebe3cf,
  stringNylon: 0xe6e0d4,
  silverMid: 0xaab4bf,
  silverBright: 0xdce4ed,
  nacrePearl: 0xe2f0f2,
  nacreAqua: 0x8ad4cf,
  nacreTeal: 0x4ca8b5,
});

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function setNacre(g, x, y, z, col) {
  g.set(x, y, z, col, 'iridescent_scale');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

function pickKoaTone(x, y, z) {
  // Flamed tiger-stripe curly koa figure: horizontal shimmer wave + fine vertical grain
  const wave = Math.sin(y * 0.72 + Math.sin(x * 0.25) * 1.4);
  const grain = Math.abs(x * 3 + z * 2 + Math.floor(y / 6)) % 5;
  if (wave > 0.58) return grain === 0 ? PALETTE.koaAmber : PALETTE.koaGold;
  if (wave < -0.58) return grain <= 1 ? PALETTE.koaDeep : PALETTE.koaFlame;
  if (z <= CZ - 4) return grain <= 2 ? PALETTE.koaDark : PALETTE.koaDeep;
  return grain === 0 ? PALETTE.koaAmber : grain <= 3 ? PALETTE.koaMid : PALETTE.koaDark;
}

function pickNacreWave(x, y) {
  const phase = Math.abs(Math.floor(x * 0.8 + Math.sin(y * 0.55) * 2.0) + y) % 3;
  return phase === 0 ? PALETTE.nacrePearl : phase === 1 ? PALETTE.nacreAqua : PALETTE.nacreTeal;
}

/**
 * Smooth figure-8 ukulele half-width profile for y in [0, 48].
 * Returns <= 0 outside the soundbox.
 */
function bodyHalfWidth(y) {
  if (y < 0 || y > 48) return 0;
  // Lower bout circle centered at y = 14.5, rx = 16.6, ry = 14.8
  const dyLow = (y - 14.5) / 14.8;
  const lowW = Math.abs(dyLow) <= 1 ? 16.6 * Math.sqrt(Math.max(0, 1 - dyLow * dyLow)) : 0;

  // Upper bout circle centered at y = 38.0, rx = 12.6, ry = 10.6
  const dyHigh = (y - 38.0) / 10.6;
  const highW = Math.abs(dyHigh) <= 1 ? 12.6 * Math.sqrt(Math.max(0, 1 - dyHigh * dyHigh)) : 0;

  // Smooth waist bridge between y = 15 and y = 39
  let waistW = 0;
  if (y >= 14 && y <= 39) {
    const t = (y - 27.5) / 12.5;
    waistW = 10.6 + 5.0 * t * t;
  }

  let hw = Math.max(lowW, highW, waistW);
  // Gently flatten very bottom rim (y = 0) so the instrument rests solidly on Y = 0
  if (y === 0) hw = Math.min(hw, 7.5);
  return hw;
}

function buildSoundbox(g) {
  const zBack = CZ - 5;  // 3
  const zFront = CZ + 5; // 13

  // 1. Solid figure-8 koa body shell with iridescent mother-of-pearl wave binding on front & back edges
  for (let y = 0; y <= 48; y++) {
    const hw = bodyHalfWidth(y);
    if (hw <= 0.5) continue;
    const xStart = Math.ceil(CX - hw);
    const xEnd = Math.floor(CX + hw);

    for (let x = xStart; x <= xEnd; x++) {
      const distEdge = hw - Math.abs(x - CX);
      const isPerimeter = distEdge < 1.35 || y <= 1 || y >= 47;
      for (let z = zBack; z <= zFront; z++) {
        // Subtle bevel at back rim
        if (z === zBack && distEdge < 0.7) continue;

        if (z === zFront && isPerimeter && y >= 1 && y <= 47) {
          // Ocean-wave mother-of-pearl purfling binding around soundboard
          setNacre(g, x, y, z, pickNacreWave(x, y));
        } else if (z === zFront - 1 && isPerimeter && distEdge < 0.85) {
          setMatte(g, x, y, z, PALETTE.koaDeep);
        } else {
          setMatte(g, x, y, z, pickKoaTone(x, y, z));
        }
      }
    }
  }

  // Silver end-strap button at center of bottom rim (y = 0, z = CZ)
  setMetal(g, CX, 0, CZ, PALETTE.silverBright);
  setMetal(g, CX, 0, CZ + 1, PALETTE.silverMid);

  // 2. Hollow interior acoustic cavity via g.clear
  for (let y = 3; y <= 45; y++) {
    const hw = bodyHalfWidth(y) - 2.3;
    if (hw <= 1.0) continue;
    for (let x = Math.ceil(CX - hw); x <= Math.floor(CX + hw); x++) {
      for (let z = zBack + 2; z <= zFront - 2; z++) {
        g.clear(x, y, z);
      }
    }
  }

  // 3. Concentric iridescent mother-of-pearl ocean-wave rosette around soundhole (CX, 32)
  const shY = 32;
  for (let dx = -8; dx <= 8; dx++) {
    for (let dy = -8; dy <= 8; dy++) {
      const r = Math.hypot(dx, dy);
      const x = CX + dx;
      const y = shY + dy;
      if (!inBounds(x, y, zFront)) continue;
      if (r >= 5.1 && r <= 7.2) {
        // Outer & inner dark purfling rings sandwiching shimmering mother-of-pearl wave band
        if (r < 5.5 || r > 6.75) {
          setMatte(g, x, y, zFront, PALETTE.ebonyDeep);
        } else {
          const angle = Math.atan2(dy, dx);
          const waveCol = Math.sin(angle * 6) > 0.25
            ? PALETTE.nacrePearl
            : Math.sin(angle * 6) < -0.25
              ? PALETTE.nacreTeal
              : PALETTE.nacreAqua;
          setNacre(g, x, y, zFront, waveCol);
        }
      }
    }
  }

  // 4. Carve genuinely hollowed circular soundhole through front soundboard into cavity via g.clear
  for (let dx = -5; dx <= 5; dx++) {
    for (let dy = -5; dy <= 5; dy++) {
      if (dx * dx + dy * dy <= 4.65 * 4.65) {
        g.clear(CX + dx, shY + dy, zFront);
        g.clear(CX + dx, shY + dy, zFront - 1);
      }
    }
  }
}

function buildNeckFretboardAndHeadstock(g) {
  const zFront = CZ + 5; // 13

  // 1. Carved koa neck heel & shaft (y = 46..85)
  for (let y = 46; y <= 85; y++) {
    const t = (y - 46) / 39;
    const halfW = 3.8 - t * 1.1; // tapers smoothly from 3.8 to 2.7
    const zBack = y < 52 ? CZ - 3 + Math.floor((y - 46) * 0.65) : CZ + 1;
    for (let x = Math.round(CX - halfW); x <= Math.round(CX + halfW); x++) {
      for (let z = zBack; z <= zFront - 1; z++) {
        // Rounded C-profile back of neck
        const nx = (x - CX) / (halfW + 0.4);
        const nz = (z - zFront) / (zBack - zFront - 0.5);
        if (z < zFront - 1 && nx * nx + nz * nz > 1.25) continue;
        setMatte(g, x, y, z, pickKoaTone(x, y, z));
      }
    }
  }

  // 2. Ebony fingerboard (y = 38..84, z = zFront..zFront+1)
  for (let y = 38; y <= 84; y++) {
    const t = Math.max(0, (y - 46) / 38);
    const halfW = 3.6 - t * 0.9;
    for (let x = Math.round(CX - halfW); x <= Math.round(CX + halfW); x++) {
      setMatte(g, x, y, zFront, PALETTE.ebonyDeep);
      setMatte(g, x, y, zFront + 1, (x + y) % 4 === 0 ? PALETTE.ebonyMid : PALETTE.ebonyDeep);
    }
  }

  // 3. Twelve inlaid silver fret wires (metallic_forged) & iridescent nacre dot markers
  const fretYs = [80, 76, 72, 68, 64, 60, 56, 53, 50, 47, 44, 41];
  for (let i = 0; i < fretYs.length; i++) {
    const fy = fretYs[i];
    const t = Math.max(0, (fy - 46) / 38);
    const halfW = 3.5 - t * 0.9;
    for (let x = Math.round(CX - halfW); x <= Math.round(CX + halfW); x++) {
      setMetal(g, x, fy, zFront + 1, i % 2 === 0 ? PALETTE.silverBright : PALETTE.silverMid);
    }
  }
  // Mother-of-pearl fret position inlays at frets 5, 7, 10, 12
  for (const my of [62, 54, 45]) {
    setNacre(g, CX, my, zFront + 1, PALETTE.nacrePearl);
  }
  setNacre(g, CX - 1, 42, zFront + 1, PALETTE.nacreAqua);
  setNacre(g, CX + 1, 42, zFront + 1, PALETTE.nacreAqua);

  // 4. Bone nut at top of fingerboard (y = 85)
  for (let x = CX - 3; x <= CX + 3; x++) {
    setMatte(g, x, 85, zFront + 1, PALETTE.boneIvory);
    setMatte(g, x, 85, zFront + 2, PALETTE.boneIvory);
  }

  // 5. Pelagic scalloped koa headstock (y = 86..102), gently angled back
  for (let y = 86; y <= 102; y++) {
    const u = (y - 86) / 16;
    const halfW = 3.1 + Math.sin(u * Math.PI * 0.85) * 2.2;
    const zShift = Math.round(u * 2.2);
    for (let x = Math.round(CX - halfW); x <= Math.round(CX + halfW); x++) {
      // Decorative wave-scallop crown dip at top edge (y = 101..102)
      if (y === 102 && Math.abs(x - CX) <= 1) continue;
      for (let dz = 0; dz <= 2; dz++) {
        const z = zFront - zShift - dz;
        if (inBounds(x, y, z)) {
          setMatte(g, x, y, z, pickKoaTone(x, y, z));
        }
      }
    }
  }

  // Inlaid mother-of-pearl ocean wave emblem on headstock face
  const crestCoords = [
    [CX, 98], [CX - 1, 97], [CX + 1, 97], [CX - 2, 96], [CX, 96], [CX + 2, 96],
    [CX - 1, 94], [CX + 1, 94],
  ];
  for (const [cx, cy] of crestCoords) {
    const u = (cy - 86) / 16;
    const zFace = zFront - Math.round(u * 2.2);
    setNacre(g, cx, cy, zFace, (cx + cy) % 2 === 0 ? PALETTE.nacrePearl : PALETTE.nacreAqua);
  }

  // 6. Four silver tuning posts & sculpted iridescent shell tuner buttons (2 left, 2 right)
  const tunerYs = [90, 96];
  for (const ty of tunerYs) {
    const u = (ty - 86) / 16;
    const zHead = zFront - Math.round(u * 2.2);
    for (const side of [-1, 1]) {
      // Front capstan post (metallic_forged)
      setMetal(g, CX + side * 2, ty, zHead + 1, PALETTE.silverBright);
      setMetal(g, CX + side * 2, ty, zHead + 2, PALETTE.silverMid);

      // Side tuning gear shaft
      setMetal(g, CX + side * 5, ty, zHead - 1, PALETTE.silverMid);
      setMetal(g, CX + side * 6, ty, zHead - 1, PALETTE.silverBright);

      // Sculpted oval seashell tuner button (iridescent_scale)
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dy) + Math.abs(dz) <= 1) {
            setNacre(
              g,
              CX + side * 7,
              ty + dy,
              zHead - 1 + dz,
              dy === 0 ? PALETTE.nacrePearl : PALETTE.nacreAqua,
            );
          }
        }
      }
    }
  }
}

function buildBridgeAndStrings(g) {
  const zFront = CZ + 5; // 13

  // 1. Carved ebony tie-block bridge (y = 13..17, x = CX-6..CX+6)
  for (let x = CX - 6; x <= CX + 6; x++) {
    for (let y = 13; y <= 17; y++) {
      // Tapered wing ends of the bridge
      if (Math.abs(x - CX) >= 5 && (y === 13 || y === 17)) continue;
      setMatte(g, x, y, zFront + 1, y === 15 ? PALETTE.ebonyMid : PALETTE.ebonyDeep);
    }
  }
  // Bone saddle strip & mother-of-pearl bridge tie inlay
  for (let x = CX - 4; x <= CX + 4; x++) {
    setMatte(g, x, 16, zFront + 2, PALETTE.boneIvory);
    if (x % 2 === 0) {
      setNacre(g, x, 14, zFront + 2, PALETTE.nacrePearl);
    }
  }

  // 2. Four taut nylon/wound strings spanning bridge (y=16) -> nut (y=85) -> tuning posts (y=90/96)
  const stringSpecs = [
    { xBridge: CX - 3, xNut: CX - 2, xPost: CX - 2, yPost: 90 },
    { xBridge: CX - 1, xNut: CX - 1, xPost: CX - 2, yPost: 96 },
    { xBridge: CX + 1, xNut: CX + 1, xPost: CX + 2, yPost: 96 },
    { xBridge: CX + 3, xNut: CX + 2, xPost: CX + 2, yPost: 90 },
  ];

  for (let i = 0; i < stringSpecs.length; i++) {
    const s = stringSpecs[i];
    // Bridge to nut
    for (let y = 16; y <= 85; y++) {
      const t = (y - 16) / 69;
      const sx = Math.round(s.xBridge + (s.xNut - s.xBridge) * t);
      const col = i === 0 ? PALETTE.silverBright : PALETTE.stringNylon;
      if (i === 0) {
        setMetal(g, sx, y, zFront + 2, col);
      } else {
        setMatte(g, sx, y, zFront + 2, col);
      }
    }
    // Nut to headstock capstan post
    for (let y = 86; y <= s.yPost; y++) {
      const t = (y - 86) / Math.max(1, s.yPost - 86);
      const sx = Math.round(s.xNut + (s.xPost - s.xNut) * t);
      const u = (y - 86) / 16;
      const sz = zFront + 2 - Math.round(u * 2.0);
      if (inBounds(sx, y, sz)) {
        setMatte(g, sx, y, sz, PALETTE.stringNylon);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildSoundbox(g);
  buildNeckFretboardAndHeadstock(g);
  buildBridgeAndStrings(g);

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
  name: '相思木四弦尤克里里',
  nameEn: 'Pelagic Koa Four-String Ukulele',
  category: 'instrument',
  culture: 'pelagic_eight_isles',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
