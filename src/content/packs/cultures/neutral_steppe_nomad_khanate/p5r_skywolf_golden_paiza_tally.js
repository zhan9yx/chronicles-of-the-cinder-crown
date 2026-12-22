/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p5r_skywolf_golden_paiza_tally.js
 * Session 5 Phase 5 - Final Wave P5F35 Seat 4 (Golden Horde Skywolf Imperial Paiza Tally).
 *
 * Implements the V3.2 Mastercraft relic prop
 * `c3_sk_relic_skywolf_golden_paiza_tally`
 * (`pack_c3_culture_steppe_nomad_khanate`):
 * - Stepped upright steppe-walnut and saddle-leather display stand grounded strictly
 *   flush at y = 0 across both LOD0 and LOD1 (`matte_voxel`), featuring a hollowed
 *   under-arch (`g.clear()`), twin cradle uprights, rear brace strut, and a crimson
 *   braided imperial tassel cord looped through the paiza suspension eyelet.
 * - Octagonal pure-gold imperial paiza tablet (`metallic_forged`) with stepped
 *   double-bezel borders, pierced top suspension eyelet (`g.clear()`), high-relief
 *   roaring skywolf head with open fanged jaws on the front face, archaic steppe
 *   edict script columns below, and a raised khanate tamga crest on the reverse.
 * - Vivid turquoise cabochon corner inlays, braided collar bead, and lupine eye
 *   settings (`glazed_ceramic`).
 * - Subtle turquoise-gold khanate authority glint inside the skywolf's twin eyes
 *   and central imperial script glyphs (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_sk_relic_skywolf_golden_paiza_tally';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_steppe_nomad_khanate';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 50;
const GRID_H = 58;
const GRID_D = 42;
const CX = 25;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '金帐大汗苍狼金牌通行符',
  nameEn: 'Golden Horde Skywolf Imperial Paiza Tally',
  category: 'relic',
  subCategory: 'steppe_khanate_imperial_paiza',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'golden_horde_skywolf_relay_authority_paiza' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['paiza', 'skywolf', 'golden_tally', 'turquoise', 'khanate', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.21, 0.26, 0.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.21, 0.26, 0.16]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_skywolf_golden_paiza',
      kind: 'inspect',
      offset: Object.freeze([0, 0.15, 0.17]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'crimson_imperial_tassel_cord',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.055, 0.21, 0]),
    description: 'Crimson braided imperial tassel cord swaying gently beside the octagonal gold paiza',
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the stepped upright steppe-walnut and saddle-leather display stand
 * grounded strictly flush at gy = 0..10 (`matte_voxel`), carving a crisp under-arch
 * via `g.clear()`, adding brass corner studs (`metallic_forged`), twin slotted
 * cradle uprights, and a rear angled walnut support strut.
 */
function buildSteppeDisplayStand(g, pal) {
  // Lower stepped walnut plinth (gy = 0..6)
  for (let y = 0; y <= 6; y++) {
    const hw = y <= 1 ? 18 : y <= 4 ? 16 : 14;
    const hd = y <= 1 ? 12 : y <= 4 ? 10 : 8;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        // Chamfered corners for traditional steppe woodwork silhouette
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 3) continue;
        const isEdge = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1;
        const isLeatherPad = y === 6 && Math.abs(dx) <= 11 && Math.abs(dz) <= 5;
        if (isLeatherPad) {
          setV(g, CX + dx, y, CZ + dz, (dx + dz) % 2 === 0 ? pal.leatherMid : pal.leatherDark, 'leather_dark');
        } else {
          const col = y === 0 ? pal.walnutDark : isEdge ? pal.walnutLight : pal.walnutMid;
          setV(g, CX + dx, y, CZ + dz, col, 'timber_walnut');
        }
      }
    }
  }

  // Hollowed stepped under-arch along the front and back of the plinth via g.clear()
  for (let y = 0; y <= 3; y++) {
    const archHw = 9 - y * 2;
    for (let dx = -archHw; dx <= archHw; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        if (y <= 2 || Math.abs(dz) <= 10) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Saddle-leather cushioned cradle ridge & brass rivets (gy = 7..9)
  for (let y = 7; y <= 9; y++) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const isCenterSlot = y >= 8 && Math.abs(dx) <= 8 && Math.abs(dz) <= 2;
        if (isCenterSlot) continue;
        const isLeather = y >= 8 && Math.abs(dx) <= 9;
        setV(g, CX + dx, y, CZ + dz, isLeather ? pal.leatherHi : pal.walnutMid, isLeather ? 'leather_dark' : 'timber_walnut');
      }
    }
  }

  // Twin side walnut cradle arms gripping the lower bevels of the octagonal paiza (gy = 7..16)
  for (const side of [-1, 1]) {
    for (let y = 7; y <= 16; y++) {
      const armX = CX + side * (11 + Math.round((y - 7) * 0.25));
      for (let ox = -1; ox <= 1; ox++) {
        for (let dz = -3; dz <= 3; dz++) {
          const isSlot = y >= 10 && Math.abs(dz) <= 1 && ox === -side;
          if (isSlot) continue;
          const isBrassPin = y === 13 && Math.abs(dz) === 3 && ox === 0;
          setV(
            g,
            armX + ox,
            y,
            CZ + dz,
            isBrassPin ? pal.goldMid : y >= 15 ? pal.walnutLight : pal.walnutDark,
            isBrassPin ? 'metallic_forged' : 'timber_walnut'
          );
        }
      }
    }
  }

  // Rear angled walnut support brace propping the upright paiza (gy = 5..21)
  for (let s = 0; s <= 15; s++) {
    const y = 5 + s;
    const z = CZ - 9 + Math.round(s * 0.42);
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) === 3 && s > 10) continue;
      setV(g, CX + dx, y, z, Math.abs(dx) <= 1 ? pal.walnutMid : pal.walnutDark, 'timber_walnut');
      setV(g, CX + dx, y, z - 1, pal.walnutDark, 'timber_walnut');
    }
  }

  // Front inlaid gold-and-crimson nomadic trim bar on the plinth face (gy = 3..5)
  for (let dx = -12; dx <= 12; dx++) {
    const isStud = Math.abs(dx) === 11 || Math.abs(dx) === 6 || dx === 0;
    setV(
      g,
      CX + dx,
      4,
      CZ + 10,
      isStud ? pal.goldBright : pal.crimsonDark,
      isStud ? 'metallic_forged' : 'cloth_velvet'
    );
  }
}

/**
 * Helper checking whether (dx, dyFromCenter) lies inside the elongated octagonal
 * paiza tablet profile (half-width 13, half-height 19, corner chamfer 6).
 */
function paizaOctagonMetric(dx, dy) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const chamfer = ax + ay * 0.72;
  return {
    inside: ax <= 13 && ay <= 19 && chamfer <= 21.5,
    onOuterRim: ax >= 11.5 || ay >= 17.5 || chamfer >= 19.6,
    onInnerBevel: ax >= 10 && ax < 11.5 || ay >= 16 && ay < 17.5 || (chamfer >= 17.8 && chamfer < 19.6),
  };
}

/**
 * 2. Builds the octagonal pure-gold imperial paiza tablet (`metallic_forged`)
 * seated upright in the cradle (gy = 9..47), with a pierced top suspension lug
 * (`g.clear()`), stepped double-bezel borders, turquoise corner cabochons
 * (`glazed_ceramic`), archaic steppe script relief, and rear khanate tamga crest.
 */
function buildOctagonalGoldPaiza(g, pal) {
  const midY = 28;

  // Main octagonal gold tablet body (gy = 9..47, z = CZ-2..CZ+2)
  for (let y = 9; y <= 47; y++) {
    const dy = y - midY;
    for (let dx = -13; dx <= 13; dx++) {
      const m = paizaOctagonMetric(dx, dy);
      if (!m.inside) continue;

      // Stepped thickness: outer raised rim is 5 voxels deep, recessed inner field is 3 voxels deep
      const zMin = m.onOuterRim ? CZ - 2 : CZ - 1;
      const zMax = m.onOuterRim ? CZ + 2 : CZ + 1;

      for (let z = zMin; z <= zMax; z++) {
        let col = pal.goldMid;
        if (m.onOuterRim) {
          col = (dx + y) % 3 === 0 ? pal.goldBright : pal.goldMid;
        } else if (m.onInnerBevel) {
          col = pal.goldDeep;
        } else {
          col = z === CZ + 1 ? pal.goldMid : pal.goldDeep;
        }
        setV(g, CX + dx, y, z, col, 'metallic_forged');
      }
    }
  }

  // Top imperial suspension crown lug (gy = 47..53) with pierced eyelet hollowed via g.clear()
  for (let y = 47; y <= 53; y++) {
    const hw = y <= 49 ? 5 : y <= 51 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx++) {
      if (Math.abs(dx) + (y - 47) > 8) continue;
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && (Math.abs(dx) >= hw || y >= 52)) continue;
        setV(g, CX + dx, y, CZ + dz, y >= 51 ? pal.goldBright : pal.goldMid, 'metallic_forged');
      }
    }
  }
  // Pierce the suspension eyelet cleanly via g.clear()
  for (let y = 48; y <= 50; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        g.clear(CX + dx, y, CZ + dz);
      }
    }
  }

  // Four vivid turquoise cabochon inlays set in the octagonal chamfer corners (`glazed_ceramic`)
  const cornerInlays = [
    [-9, 41], [9, 41],
    [-9, 15], [9, 15],
  ];
  for (const [cxOff, cyPos] of cornerInlays) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 1) continue;
        const isCenter = dx === 0 && dy === 0;
        setV(
          g,
          CX + cxOff + dx,
          cyPos + dy,
          CZ + 2,
          isCenter ? pal.turquoiseHi : pal.turquoiseMid,
          'glazed_ceramic'
        );
      }
    }
  }

  // Horizontal steppe cloud-scroll divider separating skywolf relief & archaic script (gy = 25..26)
  for (let dx = -9; dx <= 9; dx++) {
    const wave = Math.abs(dx) % 3 === 0 ? 1 : 0;
    setV(g, CX + dx, 25 + wave, CZ + 2, pal.goldBright, 'metallic_forged');
    if (dx === 0 || Math.abs(dx) === 6) {
      setV(g, CX + dx, 25, CZ + 2, pal.turquoiseMid, 'glazed_ceramic');
    }
  }

  // Archaic Old-Turkic / steppe imperial edict script carved in three vertical columns (gy = 13..23)
  const scriptCols = [-5, 0, 5];
  for (let cIdx = 0; cIdx < scriptCols.length; cIdx++) {
    const sx = CX + scriptCols[cIdx];
    for (let y = 13; y <= 23; y++) {
      const bit = ((y * 7 + cIdx * 5) % 4);
      const isCenterGlow = cIdx === 1 && (y === 21 || y === 18 || y === 15);
      if (isCenterGlow) {
        setV(g, sx, y, CZ + 2, pal.authorityGlow, 'emissive_glow');
      } else if (bit !== 3) {
        setV(g, sx, y, CZ + 2, pal.goldBright, 'metallic_forged');
      }
      // Crisp runic side strokes
      if (bit === 0 && y % 2 === 0) {
        setV(g, sx + 1, y, CZ + 2, pal.goldMid, 'metallic_forged');
      } else if (bit === 1 && y % 2 === 1) {
        setV(g, sx - 1, y, CZ + 2, pal.goldMid, 'metallic_forged');
      }
    }
  }

  // Reverse face (-Z): raised Golden Horde trident-crescent tamga crest (gy = 20..36)
  for (let y = 20; y <= 36; y++) {
    setV(g, CX, y, CZ - 2, pal.goldBright, 'metallic_forged');
    if (y >= 27 && y <= 34) {
      const spread = Math.min(5, y - 25);
      setV(g, CX - spread, y, CZ - 2, pal.goldMid, 'metallic_forged');
      setV(g, CX + spread, y, CZ - 2, pal.goldMid, 'metallic_forged');
    }
    if (y === 24 || y === 31) {
      for (let dx = -4; dx <= 4; dx++) {
        setV(g, CX + dx, y, CZ - 2, pal.goldBright, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Sculpts the high-relief roaring Skywolf head on the upper front face of the
 * golden paiza (`gy = 27..44`, projecting to `CZ + 5`) with flared mane ruff,
 * pointed lupine ears, snarling fanged jaws (mouth cavity hollowed via `g.clear()`),
 * turquoise eye bezels (`glazed_ceramic`), and faintly glowing turquoise-gold
 * khanate eyes (`emissive_glow`).
 */
function buildRoaringSkywolfRelief(g, pal) {
  const wy = 35;

  // Flared radial wolf mane ruff framing the head (gy = 28..42, z = CZ+2)
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      const r = Math.hypot(dx, dy * 1.05);
      if (r <= 7.8 && r >= 4.2) {
        const tuft = Math.abs(Math.sin(Math.atan2(dy, dx) * 6)) > 0.35;
        if (tuft) {
          setV(g, CX + dx, wy + dy, CZ + 2, r > 6.2 ? pal.goldDeep : pal.goldMid, 'metallic_forged');
        }
      }
    }
  }

  // Sculpted cranium, brow ridge, and cheekbones (gy = 30..41, z = CZ+2..CZ+4)
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const r = Math.hypot(dx * 1.1, dy);
      if (r <= 5.2) {
        const proj = r <= 3.0 ? 4 : 3;
        for (let oz = 2; oz <= proj; oz++) {
          const col = oz === 4 ? pal.goldBright : oz === 3 ? pal.goldMid : pal.goldDeep;
          setV(g, CX + dx, wy + dy, CZ + oz, col, 'metallic_forged');
        }
      }
    }
  }

  // Twin pointed lupine ears rising proudly to gy = 44
  for (const side of [-1, 1]) {
    for (let h = 0; h <= 4; h++) {
      const ex = CX + side * (4 + (h < 2 ? 0 : 1));
      const ey = 40 + h;
      setV(g, ex, ey, CZ + 3, h >= 3 ? pal.goldBright : pal.goldMid, 'metallic_forged');
      setV(g, ex - side, ey, CZ + 2, pal.goldDeep, 'metallic_forged');
    }
  }

  // Projecting lupine snout & bridge of nose (gy = 32..36, z = CZ+4..CZ+5)
  for (let dy = -2; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) === 2 && dy === 1) continue;
      setV(g, CX + dx, wy + dy, CZ + 5, dy === -1 && dx === 0 ? pal.goldBright : pal.goldMid, 'metallic_forged');
    }
  }
  // Darkened nose tip accent
  setV(g, CX, wy - 1, CZ + 6, pal.goldDeep, 'metallic_forged');

  // Snarling open jaws: carve recessed mouth cavity via g.clear(), then set upper & lower fangs
  for (let dx = -2; dx <= 2; dx++) {
    g.clear(CX + dx, wy - 3, CZ + 4);
    g.clear(CX + dx, wy - 3, CZ + 5);
    g.clear(CX + dx, wy - 4, CZ + 4);
  }
  // Lower jaw chin & tongue rim (gy = 29..30)
  for (let dx = -3; dx <= 3; dx++) {
    setV(g, CX + dx, wy - 5, CZ + 3, pal.goldMid, 'metallic_forged');
    if (Math.abs(dx) <= 2) {
      setV(g, CX + dx, wy - 5, CZ + 4, pal.goldBright, 'metallic_forged');
    }
  }
  // Twin upper & lower canine fangs
  for (const side of [-1, 1]) {
    setV(g, CX + side * 2, wy - 3, CZ + 5, pal.goldBright, 'metallic_forged');
    setV(g, CX + side * 2, wy - 4, CZ + 4, pal.goldBright, 'metallic_forged');
  }

  // Twin turquoise-rimmed roaring skywolf eyes with glowing khanate pupils
  for (const side of [-1, 1]) {
    const ex = CX + side * 3;
    const ey = wy + 2;
    setV(g, ex + side, ey, CZ + 4, pal.turquoiseMid, 'glazed_ceramic');
    setV(g, ex, ey + 1, CZ + 4, pal.turquoiseHi, 'glazed_ceramic');
    setV(g, ex, ey, CZ + 4, pal.authorityGlowBright, 'emissive_glow');
  }
}

/**
 * 4. Weaves the crimson braided imperial tassel cord (`matte_voxel`) through the
 * pierced top eyelet, locks it with a vivid turquoise bead (`glazed_ceramic`),
 * and drapes it cleanly down the right flank of the paiza into a gold-capped
 * crimson tassel (`gy = 13..50`).
 */
function buildCrimsonImperialTassel(g, pal) {
  // Cord loop passing through the top eyelet (gy = 49..50, dx = 0..5)
  for (let dx = 0; dx <= 6; dx++) {
    const y = dx <= 2 ? 49 : dx <= 4 ? 48 : 46;
    setV(g, CX + dx, y, CZ, pal.crimsonMid, 'cord_hemp');
    setV(g, CX + dx, y, CZ + 1, pal.crimsonHi, 'cord_hemp');
  }

  // Draping braided cord descending along the right side of the paiza (gy = 23..45)
  for (let y = 23; y <= 45; y++) {
    const t = (45 - y) / 22;
    const tx = CX + Math.round(7 + Math.sin(t * Math.PI * 0.85) * 8.5);
    const tz = CZ + Math.round(Math.sin(t * Math.PI) * 2.0);
    setV(g, tx, y, tz, y % 2 === 0 ? pal.crimsonHi : pal.crimsonMid, 'cord_hemp');
    setV(g, tx + 1, y, tz, pal.crimsonDark, 'cord_hemp');
  }

  // Turquoise knot bead & gold tassel bell cap at gy = 20..23
  const knotX = CX + 15;
  const knotZ = CZ + 1;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        setV(g, knotX + dx, 23, knotZ + dz, pal.turquoiseHi, 'glazed_ceramic');
        setV(g, knotX + dx, 22, knotZ + dz, pal.turquoiseMid, 'glazed_ceramic');
        setV(g, knotX + dx, 21, knotZ + dz, pal.goldBright, 'metallic_forged');
      }
    }
  }

  // Flared crimson fringe tassel hanging gracefully at gy = 12..20
  for (let y = 12; y <= 20; y++) {
    const spread = y >= 18 ? 1 : 2;
    for (let dx = -spread; dx <= spread; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
        // Ribbed fringe tips at bottom
        if (y === 12 && (dx + dz) % 2 !== 0) continue;
        const col = (dx + y) % 2 === 0 ? pal.crimsonHi : pal.crimsonDark;
        setV(g, knotX + dx, y, knotZ + dz, col, 'cord_hemp');
      }
    }
  }
}

function populatePaizaGrid(g) {
  const pal = {
    // Steppe-walnut stand, saddle leather & crimson imperial tassel cord (`matte_voxel`)
    walnutDark: paint('timber', 0x2c1b12),
    walnutMid: paint('timber', 0x4c301f),
    walnutLight: paint('timber', 0x6c462e),
    leatherDark: paint('fur', 0x4a2514),
    leatherMid: paint('fur', 0x6b381e),
    leatherHi: paint('fur', 0x8a4d2b),
    crimsonDark: paint('silk', 0x6e1418),
    crimsonMid: paint('silk', 0xa21e24),
    crimsonHi: paint('silk', 0xc93036),

    // Pure-gold octagonal imperial paiza & roaring skywolf relief (`metallic_forged`)
    goldDeep: paint('metal', 0x9c6e18),
    goldMid: paint('metal', 0xd6a432),
    goldBright: paint('metal', 0xf7d56a),

    // Vivid turquoise inlays & wolf eye bezels (`glazed_ceramic`)
    turquoiseMid: paint('glaze', 0x1d9c9c),
    turquoiseHi: paint('glaze', 0x48d1cc),

    // Subtle turquoise-gold khanate authority glint (`emissive_glow`)
    authorityGlow: paint('glaze', 0x68e3cc),
    authorityGlowBright: paint('glaze', 0xa8f7dc),
  };

  buildSteppeDisplayStand(g, pal);
  buildOctagonalGoldPaiza(g, pal);
  buildRoaringSkywolfRelief(g, pal);
  buildCrimsonImperialTassel(g, pal);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  populatePaizaGrid(g);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.095, y: 0, z: -0.065 }),
  max: Object.freeze({ x: 0.095, y: 0.27, z: 0.065 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '金帐大汗苍狼金牌通行符',
  nameEn: 'Golden Horde Skywolf Imperial Paiza Tally',
  lore: '敕勒金帐大汗亲赐的八角纯金苍狼虎符牌，正面高浮雕绿松石双目咆哮苍狼与古突厥敕令，持牌者可于草原全境驿站免费换乘千里驿马并获怯薛护卫。',
  category: 'relic',
  domain: 'cultures_steppe_nomad_khanate',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'paiza', 'skywolf', 'golden_tally', 'turquoise', 'khanate']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 60000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['timber_walnut', 'metallic_forged', 'leather_dark', 'glazed_ceramic', 'emissive_glow', 'cord_hemp', 'cloth_velvet']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
