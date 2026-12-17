/**
 * c4_as_inst_hanging_meteoric_tubular_chimes — 陨铁悬吊管钟 (Hanging Meteoric Tubular Chimes)
 * Phase 3 Wave P3A31 (neon04) Part B portable Astral Order percussion instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m portable handheld scale (VS = 0.007m) with slender ebony arch-legs and zero heavy plinth
 * - Astral Order dark-ebony hand-carried arched frame with carved grip arch and indigo-lacquered
 *   crossbar inlaid with glowing azure star-runes (emissive_rune) and silver clasps
 * - Nine graduated silver-grey meteoric-iron tubular chimes (metallic_forged) with diagonal
 *   Widmanstatten metallic mottling, silver suspension cords, and genuinely hollowed bottom bores (g.clear)
 * - Accompanying turned ebony percussion mallet with silver-capped cream wool felt striker head
 *   resting cleanly at Y = 0
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.007;
const W = 68;
const H = 84;
const D = 28;

const CZ = 10;

export const id = 'c4_as_inst_hanging_meteoric_tubular_chimes';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.392, 0.553, 0.133]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'tubular_chimes',
      'percussion',
      'astral_order',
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
  ebonyDeep: 0x15141a,
  ebonyMid: 0x24222e,
  ebonySheen: 0x353345,
  indigoLacquer: 0x1c2847,
  meteorDeep: 0x454d59,
  meteorDark: 0x5d6775,
  meteorMid: 0x7e8a9c,
  meteorBright: 0xa6b3c7,
  meteorSpecular: 0xcfd9e8,
  silverMid: 0xadb8c9,
  silverBright: 0xe2eaf5,
  runeAzure: 0x3d8eff,
  runeCyan: 0x6ecbff,
  runePale: 0xc2eeff,
  feltShadow: 0xaba393,
  feltMid: 0xd4ccbc,
  feltLight: 0xede7da,
});

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function setRune(g, x, y, z, col) {
  g.set(x, y, z, col, 'emissive_rune');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

function pickEbony(x, y, z) {
  const g = Math.abs(x * 3 + y + z * 2) % 5;
  if (g === 0) return PALETTE.ebonySheen;
  return g <= 2 ? PALETTE.ebonyMid : PALETTE.ebonyDeep;
}

function pickMeteorIron(x, y, z, tubeIdx) {
  // Subtle diagonal Widmanstatten crystalline hatch on forged meteoric iron
  const hatch = Math.abs((x * 3 + y * 2 + z * 5 + tubeIdx * 7) % 11);
  if (hatch === 0) return PALETTE.meteorSpecular;
  if (hatch <= 2) return PALETTE.meteorBright;
  if (hatch <= 6) return PALETTE.meteorMid;
  if (hatch <= 8) return PALETTE.meteorDark;
  return PALETTE.meteorDeep;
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
          if (inBounds(x, y, z)) {
            painter(g, x, y, z, dx, dy, dz);
          }
        }
      }
    }
  }
}

function buildEbonyArchFrame(g) {
  const leftX = 8;
  const rightX = 59;

  // 1. Two slender ebony side stiles (y = 0..56) with graceful curved arch-feet resting at Y = 0
  for (const sx of [leftX, rightX]) {
    // Vertical carved ebony pillars
    for (let y = 2; y <= 56; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && y > 4 && y < 52) continue;
          setMatte(g, sx + dx, y, CZ + dz, pickEbony(sx + dx, y, CZ + dz));
        }
      }
    }
    // Slender arched crescent foot runners (z = CZ-5..CZ+5, y = 0..2) with silver end-caps (no slab/plinth)
    for (let dz = -5; dz <= 5; dz++) {
      const archY = Math.abs(dz) <= 2 ? 1 : 0;
      for (let dx = -1; dx <= 1; dx++) {
        const isTip = Math.abs(dz) === 5;
        if (isTip) {
          setMetal(g, sx + dx, archY, CZ + dz, PALETTE.silverBright);
          setMetal(g, sx + dx, archY + 1, CZ + dz, PALETTE.silverMid);
        } else {
          setMatte(g, sx + dx, archY, CZ + dz, pickEbony(sx + dx, archY, CZ + dz));
          setMatte(g, sx + dx, archY + 1, CZ + dz, pickEbony(sx + dx, archY + 1, CZ + dz));
        }
      }
    }
    // Silver decorative collar rings along side pillars
    for (const cy of [12, 34, 51]) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          setMetal(g, sx + dx, cy, CZ + dz, PALETTE.silverMid);
        }
      }
    }
  }

  // 2. Top astral rune crossbar (x = 6..61, y = 54..61, z = CZ-2..CZ+2)
  for (let x = leftX - 2; x <= rightX + 2; x++) {
    for (let y = 54; y <= 61; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        const isBevel = (y === 54 || y === 61) && Math.abs(dz) === 2;
        if (isBevel) continue;
        // Indigo lacquer recessed center panel on front & back faces (y = 56..59)
        const isPanel = Math.abs(dz) === 2 && y >= 56 && y <= 59 && x >= leftX + 2 && x <= rightX - 2;
        const isCap = x <= leftX + 1 || x >= rightX - 1;
        if (isCap && (y === 55 || y === 60 || Math.abs(dz) === 2)) {
          setMetal(g, x, y, CZ + dz, y === 57 || y === 58 ? PALETTE.silverBright : PALETTE.silverMid);
        } else if (isPanel) {
          setMatte(g, x, y, CZ + dz, PALETTE.indigoLacquer);
        } else {
          setMatte(g, x, y, CZ + dz, pickEbony(x, y, CZ + dz));
        }
      }
    }
  }

  // Glowing azure astral star-runes inlaid along front & back of the crossbar (y = 56..59)
  const runeCenters = [14, 21, 28, 34, 40, 47, 54];
  for (let i = 0; i < runeCenters.length; i++) {
    const rx = runeCenters[i];
    const isCenterStar = i === 3;
    for (const faceZ of [CZ + 2, CZ - 2]) {
      // Star diamond core
      setRune(g, rx, 58, faceZ, isCenterStar ? PALETTE.runePale : PALETTE.runeCyan);
      setRune(g, rx, 57, faceZ, PALETTE.runeAzure);
      setRune(g, rx - 1, 58, faceZ, PALETTE.runeAzure);
      setRune(g, rx + 1, 58, faceZ, PALETTE.runeAzure);
      if (isCenterStar) {
        setRune(g, rx, 59, faceZ, PALETTE.runeCyan);
        setRune(g, rx, 56, faceZ, PALETTE.runeCyan);
        setRune(g, rx - 2, 58, faceZ, PALETTE.runeAzure);
        setRune(g, rx + 2, 58, faceZ, PALETTE.runeAzure);
      }
    }
  }
  // Glowing thin astral line connecting runes along crossbar
  for (let x = 15; x <= 53; x++) {
    if (x % 2 === 0 && !runeCenters.includes(x)) {
      setRune(g, x, 57, CZ + 2, PALETTE.runeAzure);
      setRune(g, x, 57, CZ - 2, PALETTE.runeAzure);
    }
  }

  // 3. Sculpted ebony arched hand-carry handle rising above crossbar (x = 18..49, y = 61..77)
  const handleSteps = 64;
  for (let i = 0; i <= handleSteps; i++) {
    const t = i / handleSteps;
    const angle = Math.PI * t;
    const hx = 33.5 - Math.cos(angle) * 16.0;
    const hy = 60.5 + Math.sin(angle) * 15.5;
    const r = (t > 0.35 && t < 0.65) ? 2.0 : 1.7;
    paintSphere(g, hx, hy, CZ, r, (gr, x, y, z) => {
      if (t > 0.42 && t < 0.58 && (Math.round(x) % 2 === 0)) {
        setMetal(gr, x, y, z, PALETTE.silverMid);
      } else {
        setMatte(gr, x, y, z, pickEbony(x, y, z));
      }
    });
  }
  // Silver finial star crest at apex of carrying arch (x = 33..34, y = 76..78)
  setMetal(g, 33, 77, CZ, PALETTE.silverBright);
  setMetal(g, 34, 77, CZ, PALETTE.silverBright);
  setRune(g, 33, 78, CZ, PALETTE.runePale);
  setRune(g, 34, 78, CZ, PALETTE.runeCyan);
}

function buildMeteoricTubularChimes(g) {
  // 9 graduated hollow silver-grey meteoric iron tubular chimes suspended cleanly beneath the crossbar
  const chimeCount = 9;
  const startX = 14;
  const spacing = 5;
  const topY = 48;

  for (let i = 0; i < chimeCount; i++) {
    const cx = startX + i * spacing;
    // Smoothly graduated lengths from longest (y = 6..48) to shortest (y = 26..48)
    const bottomY = Math.round(6 + i * 2.5);

    // Silver suspension eyelet under crossbar (y = 53) & twin fine silver cords down to tube top (y = 48..53)
    setMetal(g, cx, 53, CZ, PALETTE.silverBright);
    for (let y = topY; y <= 52; y++) {
      setMetal(g, cx, y, CZ, y % 2 === 0 ? PALETTE.silverBright : PALETTE.silverMid);
    }

    // Hollow meteoric-iron chime tube (outer radius 1.75)
    for (let y = bottomY; y <= topY; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          const r2 = dx * dx + dz * dz;
          if (r2 <= 3.1) {
            const x = cx + dx;
            const z = CZ + dz;
            if (!inBounds(x, y, z)) continue;
            // Subtle astral-blue etched resonance node ring near top of each chime
            if (y === topY - 4 && r2 >= 1.5) {
              setRune(g, x, y, z, i % 2 === 0 ? PALETTE.runeCyan : PALETTE.runeAzure);
            } else if (y === topY || y === bottomY) {
              setMetal(g, x, y, z, PALETTE.meteorSpecular);
            } else {
              setMetal(g, x, y, z, pickMeteorIron(x, y, z, i));
            }
          }
        }
      }
    }

    // Genuinely hollow interior bore of every tubular chime from open bottom up toward the suspension cap (g.clear)
    for (let y = bottomY; y <= topY - 2; y++) {
      g.clear(cx, y, CZ);
    }
  }
}

function buildSilverFeltMallet(g) {
  // Turned ebony percussion mallet with silver-capped cream felt head resting naturally on Y = 0 in front
  const mz = CZ + 11; // z = 21

  // Slender turned ebony shaft (x = 15..45, y = 1..2)
  for (let x = 15; x <= 45; x++) {
    const isEndCap = x <= 17 || x === 24 || x === 44 || x === 45;
    for (let dy = 0; dy <= 1; dy++) {
      for (let dz = -1; dz <= 0; dz++) {
        if (isEndCap) {
          setMetal(g, x, 1 + dy, mz + dz, x === 15 || x === 45 ? PALETTE.silverBright : PALETTE.silverMid);
        } else {
          setMatte(g, x, 1 + dy, mz + dz, pickEbony(x, 1 + dy, mz + dz));
        }
      }
    }
  }

  // Plush cream wool felt striking cylinder head (x = 46..51, radius 2.5, centered at y = 2.5 so bottom rests at Y = 0)
  for (let x = 46; x <= 51; x++) {
    const isCap = x === 46 || x === 51;
    for (let y = 0; y <= 5; y++) {
      for (let z = mz - 3; z <= mz + 2; z++) {
        const dy = y - 2.5;
        const dz = z - (mz - 0.5);
        const r = Math.hypot(dy, dz);
        if (r <= (isCap ? 2.1 : 2.65)) {
          if (isCap) {
            if (r <= 0.9 && x === 51) {
              setRune(g, x, y, z, PALETTE.runeCyan);
            } else {
              setMetal(g, x, y, z, r > 1.5 ? PALETTE.silverBright : PALETTE.silverMid);
            }
          } else {
            const col = y >= 4 ? PALETTE.feltLight : y <= 1 ? PALETTE.feltShadow : PALETTE.feltMid;
            setMatte(g, x, y, z, col);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildEbonyArchFrame(g);
  buildMeteoricTubularChimes(g);
  buildSilverFeltMallet(g);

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
  name: '陨铁悬吊管钟',
  nameEn: 'Hanging Meteoric Tubular Chimes',
  category: 'instrument',
  culture: 'astral_order_scriptorium_sanctuary',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
