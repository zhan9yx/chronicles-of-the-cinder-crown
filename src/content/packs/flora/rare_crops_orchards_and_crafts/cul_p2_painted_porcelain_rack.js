/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/cul_p2_painted_porcelain_rack.js
 * Pack: pack_c9_rare_crops_orchards_and_crafts
 * Painted porcelain curio display rack: rosewood and jujube-wood boguge staggered curio
 * shelf with brass foot caps grounded flat at gy = 0, carved lower cabinet doors with
 * brass ring pulls, and asymmetrical display niches showcasing a blue-and-white plum vase,
 * underglaze-red ewer, famille-rose fruit plate on a wooden easel, celadon tea bowls,
 * sacrificial-blue gilt vase, and blue-and-white lidded jar.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c9_har_painted_porcelain_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '彩绘瓷器展架',
  category: 'furnishing',
  subCategory: 'porcelain_display_rack',
  voxelSizeMeters: 0.015,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'porcelain_display_rack',
  storageProfile: Object.freeze({ kind: 'display_rack', slots: 6 }),
  articulationMetadata: Object.freeze({
    cabinetStyle: 'open_boguge_curio_shelf',
    cabinetDoors: 'closed_carved_base_panels',
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_porcelain_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.90, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    {
      id: 'porcelain_rack_storage',
      kind: 'storage',
      socket: 'sock_porcelain_rack_front',
      at: [0, 0.56, 0],
      slots: 6,
      accepts: ['porcelain', 'vessel', 'bowl', 'plate', 'tea_tray', 'bottle', 'small_prop'],
    },
    displayPort(
      'porcelain_mid_niche',
      'sock_porcelain_rack_front',
      [0.345, 0.795, 0],
      [0.24, 0.24, 0.22],
      ['porcelain', 'vessel', 'bowl', 'plate', 'small_prop'],
      'surface'
    ),
    displayPort(
      'porcelain_upper_niche',
      'sock_porcelain_rack_front',
      [0.045, 1.125, 0],
      [0.22, 0.24, 0.22],
      ['porcelain', 'vessel', 'bottle', 'small_prop'],
      'surface'
    )
  )
);

const VS = 0.015;
const GRID_W = 78;
const GRID_H = 104;
const GRID_D = 32;
const CX = 39;
const CZ = 16;

/**
 * Builds the rosewood/jujube-wood boguge curio rack frame with grounded brass
 * foot caps (gy = 0, bufMinY = 0), lower double-door cabinet, staggered display
 * niches, carved corner frets, and upturned eaves crest.
 */
function buildBogugeWoodFrame(g, pal, isLod1) {
  const legXs = [CX - 34, CX + 31];
  const legZs = [CZ - 12, CZ + 9];

  // 1. Four sturdy legs grounded flat at gy = 0 with gleaming brass foot caps (gy = 0..4)
  for (const lx of legXs) {
    for (const lz of legZs) {
      g.box(lx, 0, lz, lx + 3, 4, lz + 3, pal.brassMid, 'gilded_trim');
      g.box(lx, 4, lz, lx + 3, 4, lz + 3, pal.brassBright, 'gilded_trim');
      g.box(lx, 5, lz, lx + 3, 97, lz + 3, pal.rosewoodDark);
    }
  }

  // Lower stretchers and carved front apron connecting the legs (gy = 5..8)
  g.box(CX - 34, 6, CZ - 12, CX + 34, 8, CZ + 12, pal.rosewoodDark);
  g.box(CX - 30, 5, CZ + 10, CX + 30, 6, CZ + 12, pal.rosewoodMid);

  // 2. Lower rosewood base cabinet with recessed double doors (gy = 9..26)
  g.box(CX - 33, 9, CZ - 11, CX + 33, 25, CZ + 11, pal.rosewoodMid);
  // Subtle recessed door panel frames on the front face
  g.box(CX - 28, 12, CZ + 11, CX - 3, 22, CZ + 11, pal.rosewoodLight);
  g.box(CX + 3, 12, CZ + 11, CX + 28, 22, CZ + 11, pal.rosewoodLight);
  g.box(CX - 1, 10, CZ + 11, CX + 1, 24, CZ + 12, pal.rosewoodDark);
  // Brass circular cabinet escutcheon plates and twin ring pulls
  g.box(CX - 5, 16, CZ + 12, CX - 2, 19, CZ + 12, pal.brassBright, 'gilded_trim');
  g.box(CX + 2, 16, CZ + 12, CX + 5, 19, CZ + 12, pal.brassBright, 'gilded_trim');
  // Cabinet top deck (gy = 26..27)
  g.box(CX - 35, 26, CZ - 12, CX + 35, 27, CZ + 12, pal.rosewoodLight);

  // 3. Staggered asymmetrical boguge shelf dividers and horizontal decks (gy = 28..96)
  // Left-center main vertical mullion (x = CX - 8..-6, gy = 28..96)
  g.box(CX - 8, 28, CZ - 10, CX - 6, 96, CZ + 10, pal.rosewoodDark);
  // Right-lower vertical mullion (x = CX + 14..16, gy = 28..52)
  g.box(CX + 14, 28, CZ - 10, CX + 16, 52, CZ + 10, pal.rosewoodDark);
  // Upper-right vertical accent post (x = CX + 12..14, gy = 74..96)
  g.box(CX + 12, 74, CZ - 10, CX + 14, 96, CZ + 10, pal.rosewoodDark);

  // Staggered horizontal shelves:
  // Mid-right deck at gy = 51..52 (x = CX - 6..CX + 34)
  g.box(CX - 6, 51, CZ - 11, CX + 34, 52, CZ + 11, pal.rosewoodLight);
  // Mid-left high deck at gy = 64..65 (x = CX - 34..CX - 6)
  g.box(CX - 34, 64, CZ - 11, CX - 6, 65, CZ + 11, pal.rosewoodLight);
  // Upper-right deck at gy = 73..74 (x = CX - 6..CX + 34)
  g.box(CX - 6, 73, CZ - 11, CX + 34, 74, CZ + 11, pal.rosewoodLight);

  // Open decorative side lattice rails on left and right ends
  for (const sx of [CX - 33, CX + 32]) {
    for (const ry of [42, 60, 82]) {
      g.box(sx, ry, CZ - 10, sx + 1, ry + 1, CZ + 10, pal.rosewoodMid);
    }
  }

  // Carved key-fret corner brackets tucked inside shelf corners (LOD0 detail)
  if (!isLod1) {
    const corners = [
      [CX - 30, 62, 1],
      [CX - 10, 62, -1],
      [CX - 4, 49, 1],
      [CX + 12, 49, -1],
      [CX - 4, 71, 1],
      [CX + 29, 71, -1],
      [CX - 30, 94, 1],
      [CX + 29, 94, -1],
    ];
    for (const [cx0, cy0, dir] of corners) {
      g.box(cx0, cy0, CZ + 9, cx0 + dir * 3, cy0 + 1, CZ + 10, pal.rosewoodLight);
      g.box(cx0, cy0 - 2, CZ + 9, cx0, cy0, CZ + 10, pal.rosewoodLight);
    }
  }

  // 4. Top carved cornice beam with upturned scroll eaves (gy = 96..101)
  g.box(CX - 36, 96, CZ - 12, CX + 36, 98, CZ + 12, pal.rosewoodDark);
  g.box(CX - 37, 98, CZ - 11, CX + 37, 99, CZ + 11, pal.rosewoodMid);
  // Upturned cloud-scroll eaves tips at both ends (gy = 99..101)
  for (const side of [-1, 1]) {
    const ex = CX + side * 36;
    g.box(ex - 1, 99, CZ - 10, ex + 1, 101, CZ + 10, pal.rosewoodLight);
    g.box(ex - 1, 101, CZ - 9, ex + 1, 101, CZ + 9, pal.brassMid, 'gilded_trim');
  }
  // Small brass corner brackets on the top beam front face
  g.box(CX - 35, 96, CZ + 11, CX - 31, 98, CZ + 12, pal.brassBright, 'gilded_trim');
  g.box(CX + 31, 96, CZ + 11, CX + 35, 98, CZ + 12, pal.brassBright, 'gilded_trim');
}

/**
 * Sculpts the tall blue-and-white plum vase (Meiping) on a carved wooden stand
 * in the large left-middle niche (gy = 28..59).
 */
function buildBlueWhitePlumVase(g, pal, isLod1) {
  const vx = CX - 20;
  const vz = CZ;

  // Low dark rosewood display stand (gy = 28..29)
  lathe(g, vx, vz, [[28, 6.2], [29, 5.8]], pal.rosewoodDark);

  // Classic Meiping silhouette: narrow foot, swelling high shoulder, tiny neck
  const profile = [
    [30, 4.4],
    [34, 4.8],
    [40, 6.2],
    [46, 7.6],
    [50, 7.9],
    [53, 6.6],
    [55, 3.6],
    [57, 2.2],
    [59, 2.6],
  ];

  const vasePaint = (x, y, z) => {
    const theta = Math.atan2(z - vz, x - vx);
    // Decorative cobalt-blue collar band, scrolling lotus belly vines & foot petals
    if (y >= 55 && y <= 58) return pal.cobaltDeep(x, y, z);
    if (y === 31 || y === 53) return pal.cobaltMid(x, y, z);
    const vine = Math.sin(theta * 4 + y * 0.48) + 0.55 * Math.cos(theta * 8 - y * 0.35);
    if (y >= 38 && y <= 50 && vine > 0.65) {
      return !isLod1 && vine > 1.15 ? pal.cobaltDeep(x, y, z) : pal.cobaltMid(x, y, z);
    }
    if (y >= 33 && y <= 36 && Math.cos(theta * 8) > 0.35) {
      return pal.cobaltLight(x, y, z);
    }
    return pal.porcelainWhite(x, y, z);
  };

  lathe(g, vx, vz, profile, vasePaint, 'glazed_ceramic');
}

/**
 * Sculpts the underglaze-red ceramic ewer (Youlihong Zhihu) in the lower-center
 * niche (gy = 28..48) with curved spout, handle, and gilt rim.
 */
function buildUnderglazeRedEwer(g, pal, isLod1) {
  const ex = CX + 4;
  const ez = CZ;

  // Wooden base pad
  lathe(g, ex, ez, [[28, 4.6]], pal.rosewoodDark);

  // Pear-shaped ewer body with underglaze-red floral clouds
  const profile = [
    [29, 3.6],
    [32, 5.2],
    [36, 5.8],
    [40, 4.4],
    [43, 2.8],
    [45, 2.6],
    [46, 3.0],
  ];

  const ewerPaint = (x, y, z) => {
    const theta = Math.atan2(z - ez, x - ex);
    const motif = Math.sin(theta * 3 + y * 0.55) * Math.cos(y * 0.35);
    if (y === 45) return pal.redGlazeDeep(x, y, z);
    if (y >= 32 && y <= 40 && motif > 0.32) {
      return !isLod1 && motif > 0.68 ? pal.redGlazeBright(x, y, z) : pal.redGlazeMid(x, y, z);
    }
    return pal.porcelainCream(x, y, z);
  };

  lathe(g, ex, ez, profile, ewerPaint, 'glazed_ceramic');

  // Gilt lid rim & pearl finial knob (gy = 46..48)
  g.ellipsoid(ex, 46.8, ez, 2.2, 0.8, 2.2, pal.porcelainCream, 'glazed_ceramic');
  g.ellipsoid(ex, 48.0, ez, 1.0, 0.9, 1.0, pal.brassBright, 'gilded_trim');

  // Graceful S-curved pouring spout on the left (-X)
  strand(
    g,
    [
      [ex - 5, 35, ez],
      [ex - 7, 38, ez],
      [ex - 8, 43, ez],
      [ex - 9, 46, ez],
    ],
    pal.porcelainCream,
    0.8,
    'glazed_ceramic'
  );
  // Arched ceramic strap handle on the right (+X)
  strand(
    g,
    [
      [ex + 3, 44, ez],
      [ex + 7, 43, ez],
      [ex + 8, 38, ez],
      [ex + 5, 33, ez],
    ],
    pal.redGlazeMid,
    0.75,
    'glazed_ceramic'
  );
}

/**
 * Sculpts nested Longquan celadon tea bowls in the lower-right niche and
 * a lidded celadon cup on the mid-right deck.
 */
function buildCeladonTeaBowls(g, pal) {
  // Lower-right niche: pair of nested jade-green Longquan celadon bowls (gy = 28..42)
  const bx = CX + 24;
  const bz = CZ;
  lathe(
    g,
    bx,
    bz,
    [
      [28, 3.4],
      [30, 5.2],
      [33, 6.2],
      [35, 6.6],
    ],
    (x, y, z) => (y === 28 ? pal.ironFoot(x, y, z) : y === 35 ? pal.celadonLight(x, y, z) : pal.celadonMid(x, y, z)),
    'glazed_ceramic'
  );
  // Hollow bowl interior
  g.clearBox(bx - 4, 33, bz - 4, bx + 4, 35, bz + 4);

  // Second smaller celadon tea cup perched slightly offset beside/above (gy = 35..41)
  lathe(
    g,
    bx + 1,
    bz - 1,
    [
      [35, 2.8],
      [37, 4.2],
      [40, 4.8],
    ],
    (x, y, z) => (y === 40 ? pal.celadonLight(x, y, z) : pal.celadonDeep(x, y, z)),
    'glazed_ceramic'
  );
  g.clearBox(bx - 2, 39, bz - 4, bx + 4, 40, bz + 2);

  // Right half of mid-right deck (gy = 53..72) intentionally kept clear for porcelain_mid_niche
}

/**
 * Sculpts a standing famille-rose (Fencai) floral fruit plate propped on a
 * rosewood easel in the mid-center niche, plus an upper sacrificial-blue gilt
 * vase and a blue-and-white lidded ginger jar.
 */
function buildPlateAndUpperPorcelains(g, pal, isLod1) {
  // 1. Standing famille-rose fruit plate on a wooden easel (x = CX + 4, gy = 53..70)
  const px = CX + 5;
  const py = 62;
  const pz = CZ - 1;
  // Wooden display easel behind plate
  strand(g, [[px - 4, 53, pz + 3], [px - 3, 62, pz - 2]], pal.rosewoodDark, 0.7);
  strand(g, [[px + 4, 53, pz + 3], [px + 3, 62, pz - 2]], pal.rosewoodDark, 0.7);
  strand(g, [[px, 53, pz - 6], [px, 65, pz - 2]], pal.rosewoodDark, 0.7);

  // Tilted circular famille-rose painted plate facing +Z
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 8.2) continue;
      const zTilt = Math.round(pz - dy * 0.25);
      const x = px + dx;
      const y = py + dy;

      if (r > 7.2) {
        // Gilt gold rim on the famille-rose plate
        g.set(x, y, zTilt, pal.brassBright(x, y, zTilt), 'gilded_trim');
        g.set(x, y, zTilt - 1, pal.porcelainWhite(x, y, zTilt - 1), 'glazed_ceramic');
      } else {
        // Back thickness
        g.set(x, y, zTilt - 1, pal.porcelainCream(x, y, zTilt - 1), 'glazed_ceramic');
        // Front painted famille-rose peach & peony blossoms
        const dPeach1 = Math.hypot(dx + 2.2, dy - 1.2);
        const dPeach2 = Math.hypot(dx - 2.4, dy + 1.5);
        const isLeaf = Math.hypot(dx - 1.0, dy - 3.0) < 2.2 || Math.hypot(dx + 2.5, dy + 3.0) < 2.0;
        let col = pal.porcelainWhite(x, y, zTilt);
        if (dPeach1 < 2.3 || dPeach2 < 2.1) {
          col = dPeach1 < 1.2 || dPeach2 < 1.1 ? pal.fencaiPink(x, y, zTilt) : pal.fencaiYellow(x, y, zTilt);
        } else if (isLeaf) {
          col = pal.fencaiGreen(x, y, zTilt);
        } else if (!isLod1 && r > 5.8 && Math.abs(Math.sin(Math.atan2(dy, dx) * 6)) > 0.65) {
          col = pal.fencaiPink(x, y, zTilt);
        }
        g.set(x, y, zTilt, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Upper-left niche: sacrificial-blue (Jilan) gilt赏瓶 bottle vase (gy = 66..90)
  const jx = CX - 20;
  const jz = CZ;
  lathe(g, jx, jz, [[66, 5.2]], pal.rosewoodDark);
  lathe(
    g,
    jx,
    jz,
    [
      [67, 4.4],
      [71, 6.8],
      [76, 7.2],
      [81, 5.0],
      [84, 2.8],
      [88, 2.8],
      [90, 4.2],
    ],
    (x, y, z) => (y >= 88 ? pal.jilanBright(x, y, z) : y <= 70 ? pal.jilanDeep(x, y, z) : pal.jilanMid(x, y, z)),
    'glazed_ceramic'
  );
  // Delicate gilded ring bands around neck & shoulder
  for (const gy of [76, 84, 90]) {
    const rRing = gy === 76 ? 7.3 : gy === 84 ? 3.0 : 4.3;
    for (let k = 0; k < (isLod1 ? 16 : 28); k += 1) {
      const a = (k / (isLod1 ? 16 : 28)) * Math.PI * 2;
      const rx = Math.round(jx + Math.cos(a) * rRing);
      const rz = Math.round(jz + Math.sin(a) * rRing);
      g.set(rx, gy, rz, pal.brassBright(rx, gy, rz), 'gilded_trim');
    }
  }

  // 3. Upper-right niche: blue-and-white lidded ginger jar (gy = 75..91)
  const gx = CX + 23;
  const gz = CZ;
  lathe(
    g,
    gx,
    gz,
    [
      [75, 4.0],
      [78, 5.6],
      [83, 6.0],
      [86, 4.8],
      [88, 5.2],
      [90, 3.0],
      [91, 1.4],
    ],
    (x, y, z) => {
      const theta = Math.atan2(z - gz, x - gx);
      if (y === 87 || y === 91) return pal.cobaltDeep(x, y, z);
      if (y >= 78 && y <= 85 && Math.sin(theta * 5 + y * 0.5) > 0.45) {
        return pal.cobaltMid(x, y, z);
      }
      return pal.porcelainWhite(x, y, z);
    },
    'glazed_ceramic'
  );
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    rosewoodDark: paint('timber', 0x451d17),
    rosewoodMid: paint('timber', 0x632b20),
    rosewoodLight: paint('timber', 0x823c2c),

    brassMid: paint('metal', 0xc49438),
    brassBright: paint('metal', 0xedd276),

    porcelainWhite: paint('glaze', 0xf5f4ee),
    porcelainCream: paint('glaze', 0xf0e9d8),
    cobaltDeep: paint('glaze', 0x1b3a7d),
    cobaltMid: paint('glaze', 0x2f5bb0),
    cobaltLight: paint('glaze', 0x5c88d6),

    redGlazeMid: paint('glaze', 0xb8262e),
    redGlazeDeep: paint('glaze', 0x85161e),
    redGlazeBright: paint('glaze', 0xdc444c),

    celadonMid: paint('glaze', 0x7ab5a1),
    celadonLight: paint('glaze', 0x9ed1be),
    celadonDeep: paint('glaze', 0x548c7a),
    ironFoot: paint('ashlar', 0x544438),

    fencaiPink: paint('glaze', 0xe67096),
    fencaiYellow: paint('glaze', 0xf2cb4e),
    fencaiGreen: paint('glaze', 0x4ca360),

    jilanDeep: paint('glaze', 0x152c63),
    jilanMid: paint('glaze', 0x1e3f8c),
    jilanBright: paint('glaze', 0x325db8),
  };

  // 1. Grounded rosewood boguge frame, brass foot caps, base cabinet & cornice
  buildBogugeWoodFrame(g, pal, isLod1);

  // 2. Blue-and-white plum vase (left-middle niche)
  buildBlueWhitePlumVase(g, pal, isLod1);

  // 3. Underglaze-red ewer (lower-center niche)
  buildUnderglazeRedEwer(g, pal, isLod1);

  // 4. Longquan celadon tea bowls & gaiwan
  buildCeladonTeaBowls(g, pal);

  // 5. Famille-rose fruit plate, sacrificial-blue gilt vase & lidded jar
  buildPlateAndUpperPorcelains(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
