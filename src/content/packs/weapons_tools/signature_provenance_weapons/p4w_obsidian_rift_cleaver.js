/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_obsidian_rift_cleaver.js
 * Phase 4 Part B Craft - c9_wpn_obsidian_rift_cleaver (黑曜裂斩刀 / Obsidian Rift Cleaver).
 * High-precision portable provenance cleaver sculpted at 1/80m (0.0125m) grain for 1.75m human
 * scale (~1.13m tall): thick forged-iron slotted back-spine (`metallic_forged`) with 6 breaker
 * serrations and modular retention rivets, 6 interlocking knapped volcanic-obsidian blade plates
 * with conchoidal facets and violet-silver honed serrated cutting teeth, recessed glowing violet
 * rift-quartz seam vein (`translucent_crystal` + `emissive_rune`), carved pale beast-bone
 * cross-bolster with riveted iron clamp and rift-quartz crest, swamp-green alligator-hide wrapped
 * grip with marsh-cord lashings, and grounded carved beast-bone pommel (minY = 0, groundOffsetY = 0,
 * zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_obsidian_rift_cleaver';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 36;
const DIM_Y = 94;
const DIM_Z = 16;

const CX = 15;
const CZ = 8;

const SIZE_M = Object.freeze([0.2876, 1.125, 0.1125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'cleaver', 'saber', 'obsidian', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'cleaver',
  style: 'provenance_mistfen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '黑曜裂斩刀',
  nameEn: 'Obsidian Rift Cleaver',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Knapped volcanic obsidian & honed serrated edge
  edgeBright: 0xb8c4e0,
  edgeSilver: 0x8c97b8,
  obsidianHighlight: 0x525873,
  obsidianMid: 0x2d3044,
  obsidianDeep: 0x161724,
  obsidianViolet: 0x3d2f5c,

  // Forged wrought-iron slotted spine, rivets & clamp (metallic_forged)
  ironBright: 0x8d95a1,
  ironMid: 0x5a606b,
  ironDark: 0x32363e,

  // Carved pale beast-bone pommel, grip ring & cross-bolster
  boneLight: 0xf2ebda,
  boneMid: 0xd9ceb5,
  boneShadow: 0xa89b7e,

  // Swamp-green alligator-hide grip & dark marsh-cord bindings
  gatorLight: 0x4c6644,
  gatorMid: 0x364a30,
  gatorDark: 0x22301e,
  cordDark: 0x1a2117,

  // Violet rift-quartz seam vein & bolster crest (translucent_crystal + emissive_rune)
  riftDeep: 0x6b28b8,
  riftMid: 0x9b5de5,
  riftGlow: 0xd4adff,
});

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  // =========================================================================
  // 1. GROUNDED CARVED BEAST-BONE POMMEL & IRON COLLAR (y = 0..7, minY = 0)
  // =========================================================================
  const pommelRadii = [
    { y: 0, rx: 2.4, rz: 2.0 },
    { y: 1, rx: 3.1, rz: 2.6 },
    { y: 2, rx: 3.8, rz: 3.1 },
    { y: 3, rx: 4.1, rz: 3.2 },
    { y: 4, rx: 3.7, rz: 2.9 },
    { y: 5, rx: 3.1, rz: 2.5 },
    { y: 6, rx: 2.7, rz: 2.2 },
    { y: 7, rx: 2.8, rz: 2.3 },
  ];
  for (const row of pommelRadii) {
    const { y, rx, rz } = row;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        if (y === 6 || y === 7) {
          // Forged iron pommel retaining collar
          const col = d2 > 0.72 ? PAL.ironBright : (y === 6 ? PAL.ironDark : PAL.ironMid);
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Carved pale beast-bone with subtle flutes
          const isFlute = ((Math.abs(dx) + Math.abs(dz)) & 1) === 0 && d2 > 0.65;
          const col = y === 0 ? PAL.boneShadow : (isFlute ? PAL.boneMid : PAL.boneLight);
          g.set(CX + dx, y, CZ + dz, col, 'plaster');
        }
      }
    }
  }
  // Tiny violet rift-quartz inlay pips on pommel cheeks
  for (const sz of [-3, 3]) {
    g.set(CX, 3, CZ + sz, PAL.riftMid, 'glass');
  }

  // =========================================================================
  // 2. SWAMP-GREEN ALLIGATOR-HIDE GRIP & BONE RING (y = 8..25)
  // =========================================================================
  for (let y = 8; y <= 25; y += 1) {
    const isBoneRing = y === 16 || y === 17;
    const rx = isBoneRing ? 3.1 : 2.6;
    const rz = isBoneRing ? 2.5 : 2.1;
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        if (isBoneRing) {
          g.set(CX + dx, y, CZ + dz, y === 16 ? PAL.boneLight : PAL.boneMid, 'plaster');
          continue;
        }
        // Diagonal marsh-cord wrapping bands over bumpy gator-hide scales
        const spiralA = (y + dx + dz + 16) % 5 === 0;
        const spiralB = (y - dx + dz + 16) % 5 === 0;
        if (spiralA || spiralB) {
          g.set(CX + dx, y, CZ + dz, PAL.cordDark, 'fabric');
        } else {
          const scaleBump = ((y * 3 + dx * 2 + dz) & 3) === 0;
          const col = scaleBump ? PAL.gatorLight : ((y & 1) === 0 ? PAL.gatorMid : PAL.gatorDark);
          g.set(CX + dx, y, CZ + dz, col, 'scale');
        }
      }
    }
  }

  // =========================================================================
  // 3. CARVED BEAST-BONE CROSS-BOLSTER & IRON CLAMP (y = 26..31)
  // =========================================================================
  for (let y = 26; y <= 31; y += 1) {
    const taper = y === 26 || y === 31 ? 1 : 0;
    const minX = -6 + taper;
    const maxX = 9 - taper;
    const maxZ = y === 26 || y === 31 ? 3 : 4;
    for (let dx = minX; dx <= maxX; dx += 1) {
      for (let dz = -maxZ; dz <= maxZ; dz += 1) {
        // Chamfer bolster outer corners
        if ((dx === minX || dx === maxX) && Math.abs(dz) === maxZ) continue;
        // Central forged iron clamping sleeve wrapping the bone bolster
        const isIronClamp = dx >= -3 && dx <= 3 && y >= 27 && y <= 30;
        if (isIronClamp && (Math.abs(dz) === maxZ || y === 27 || y === 30)) {
          const isEdge = Math.abs(dx) === 3 || y === 27 || y === 30;
          g.set(CX + dx, y, CZ + dz, isEdge ? PAL.ironBright : PAL.ironMid, 'forged_metal');
        } else {
          const isCarvedGroove = (dx === -5 || dx === 7) && Math.abs(dz) === maxZ;
          const col = isCarvedGroove
            ? PAL.boneShadow
            : (y === 26 || y === 31 ? PAL.boneMid : PAL.boneLight);
          g.set(CX + dx, y, CZ + dz, col, 'plaster');
        }
      }
    }
  }
  // Forward bone quill-hook & back bone spur on bolster
  g.box(CX + 8, 28, CZ - 1, CX + 10, 30, CZ + 1, PAL.boneLight, 'plaster');
  g.box(CX + 10, 30, CZ - 1, CX + 11, 32, CZ + 1, PAL.boneMid, 'plaster');
  g.box(CX - 7, 27, CZ - 1, CX - 6, 29, CZ + 1, PAL.boneMid, 'plaster');

  // Faceted violet rift-quartz crest mounted in iron bezel on front & back of bolster
  for (const sz of [-4, 4]) {
    g.box(CX - 2, 27, CZ + sz, CX + 2, 30, CZ + sz, PAL.ironDark, 'forged_metal');
    g.box(CX - 1, 28, CZ + sz, CX + 1, 29, CZ + sz, PAL.riftMid, 'glass');
    g.set(CX, 28, CZ + sz, PAL.riftGlow, 'emissive_rune');
    g.set(CX, 29, CZ + sz, PAL.riftGlow, 'emissive_rune');
  }

  // =========================================================================
  // 4. FORGED-IRON SLOTTED SPINE, SERRATED BACK-TEETH & MODULAR OBSIDIAN BLADE (y = 32..89)
  // =========================================================================
  for (let y = 32; y <= 89; y += 1) {
    const t = (y - 32) / 57; // 0..1 along blade length
    // Gentle volcanic cleaver spine curve
    const spineX = CX - 5 - Math.round(Math.sin(t * Math.PI * 0.65) * 2.2);

    // Cleaver blade width profile: sturdy heel, broad chopping belly, clipped chisel-hook tip
    let totalW;
    if (t < 0.78) {
      totalW = Math.round(14 + t * 6.5);
    } else {
      const tipT = (t - 0.78) / 0.22;
      totalW = Math.max(5, Math.round(19.5 * (1 - tipT * 0.72)));
    }

    // 6 serrated forged-iron breaker teeth along the back-spine (-X)
    let backSaw = 0;
    if (y >= 38 && y <= 82) {
      const phase = (y - 38) % 8;
      if (phase === 0) backSaw = 1;
      else if (phase === 1) backSaw = 2;
      else if (phase === 2) backSaw = 3;
      else if (phase === 3) backSaw = 2;
    }

    // --- 4A. Thick forged-iron slotted back-spine (x = spineX - backSaw .. spineX + 4) ---
    for (let x = spineX - backSaw; x <= spineX + 4; x += 1) {
      const isBackTooth = x < spineX;
      const halfZ = isBackTooth ? 1 : (x <= spineX + 2 ? 2 : 2);
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        // Taper top tip slightly
        if (y >= 86 && Math.abs(dz) > 1) continue;
        // Modular slot cheek bevels
        if (x === spineX && Math.abs(dz) === 2 && (y % 4 === 0)) {
          g.set(x, y, CZ + dz, PAL.ironDark, 'forged_metal');
          continue;
        }
        let col = PAL.ironMid;
        if (isBackTooth && x === spineX - backSaw) {
          col = PAL.ironBright;
        } else if (x === spineX + 4) {
          col = PAL.ironDark;
        } else if (Math.abs(dz) === 2 && x === spineX + 1) {
          col = PAL.ironBright;
        }
        g.set(x, y, CZ + dz, col, 'forged_metal');
      }
    }

    // Modular retention rivets & bone-lacquer seal dots along iron channel (every 9 voxels)
    if (y >= 37 && y <= 82 && (y - 37) % 9 === 0) {
      for (const sz of [-2, 2]) {
        g.set(spineX + 2, y, CZ + sz, PAL.boneLight, 'plaster');
        g.set(spineX + 2, y + 1, CZ + sz, PAL.ironBright, 'forged_metal');
      }
    }

    // --- 4B. Recessed glowing violet rift-quartz seam vein (x = spineX + 4..5) ---
    if (y >= 34 && y <= 84) {
      const wave = Math.round(Math.sin((y - 34) * 0.25));
      const veinX = spineX + 4 + (wave > 0 ? 1 : 0);
      const isNode = (y - 34) % 6 === 0 || (y - 34) % 6 === 1;
      for (const sz of [-2, 2]) {
        if (isNode) {
          g.set(veinX, y, CZ + sz, PAL.riftGlow, 'emissive_rune');
        } else {
          g.set(veinX, y, CZ + sz, (y & 1) === 0 ? PAL.riftMid : PAL.riftDeep, 'glass');
        }
      }
    }

    // --- 4C. Modular knapped volcanic-obsidian serrated cleaver blade (+X) ---
    // 6 replaceable obsidian tooth-plates with subtle notch seams every 9 voxels
    const platePhase = (y - 33) % 9;
    const isPlateSeam = y > 35 && y < 85 && platePhase === 0;
    const edgeToothNotch = (y >= 36 && y <= 84 && platePhase === 0) ? 1 : 0;
    const edgeToothFlare = (y >= 36 && y <= 84 && (platePhase === 4 || platePhase === 5)) ? 1 : 0;
    const effW = totalW - edgeToothNotch + edgeToothFlare;

    for (let i = 5; i < effW; i += 1) {
      const px = spineX + i;
      const fromEdge = effW - 1 - i;

      // Conchoidal knapped obsidian flake pattern
      const flakeBand = Math.floor((y + (i * 2)) / 5) + Math.floor(i / 3);
      const facetA = (flakeBand % 3) === 0;
      const facetB = (flakeBand % 3) === 1;

      if (fromEdge === 0) {
        // Razor volcanic glass cutting edge (1-voxel central plane)
        const edgeCol = (platePhase === 4 || platePhase === 5 || y >= 85) ? PAL.edgeBright : PAL.edgeSilver;
        g.set(px, y, CZ, edgeCol, 'forged_metal');
      } else if (fromEdge === 1) {
        // Honed bevel shoulder (3 voxels thick in Z)
        g.set(px, y, CZ, PAL.obsidianMid, 'stone');
        const bevelCol = isPlateSeam
          ? PAL.obsidianDeep
          : (facetA ? PAL.edgeSilver : PAL.obsidianHighlight);
        g.set(px, y, CZ - 1, bevelCol, 'stone');
        g.set(px, y, CZ + 1, bevelCol, 'stone');
      } else if (fromEdge <= 3) {
        // Flaked conchoidal hollow (3 voxels thick in Z)
        const flakeCol = isPlateSeam
          ? PAL.obsidianDeep
          : (facetA ? PAL.obsidianViolet : (facetB ? PAL.obsidianHighlight : PAL.obsidianMid));
        g.box(px, y, CZ - 1, px, y, CZ + 1, flakeCol, 'stone');
      } else {
        // Thick volcanic glass core seated into the iron spine (3-5 voxels thick)
        const halfZ = (i <= 7 && y < 84) ? 2 : 1;
        const bodyCol = isPlateSeam
          ? PAL.ironDark
          : (facetA ? PAL.obsidianDeep : (facetB ? PAL.obsidianMid : PAL.obsidianViolet));
        g.box(px, y, CZ - halfZ, px, y, CZ + halfZ, bodyCol, isPlateSeam ? 'forged_metal' : 'stone');
      }
    }
  }

  // Reinforced clipped cleaver crown cap (y = 89)
  const tipSpineX = CX - 7;
  g.box(tipSpineX, 89, CZ - 1, tipSpineX + 4, 89, CZ + 1, PAL.ironBright, 'forged_metal');
  g.set(tipSpineX + 5, 89, CZ, PAL.edgeBright, 'forged_metal');

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  return finish(resolvedId, g, ctx, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
