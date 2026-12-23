/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_wild_deepwell_dungeon_gate.js
 * Wave-25C2 rebuild of mc_wild_deepwell_dungeon_gate at VS = 0.04 m.
 * Hero dungeon entrance with stepped mossy basalt buttress piers, deeply recessed
 * multi-order pointed stone arch with radiating voussoirs & teal-rune keystone, raised
 * iron portcullis bars & heavy hinges, twin iron wall braziers with glowing embers,
 * and carved emissive rune channels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_deepwell_dungeon_gate';
const VS = 0.04;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'emissive_rune',
  'foliage',
  'soil',
  'timber',
]);

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function archHeightAt(dx, halfSpan, rise) {
  // Gothic pointed arch curve (two-centered ogive profile)
  const ad = Math.abs(dx);
  if (ad >= halfSpan) return -1;
  const u = ad / halfSpan;
  return rise * Math.pow(Math.max(0, 1 - u * u * 0.85), 0.72) * (1 - 0.14 * u);
}

function buildGrid() {
  const dimX = 160;
  const dimY = 148;
  const dimZ = 96;
  const cx = 80;
  const zBack = 18;
  const zFront = 68;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const basaltAshlar = paint('ashlar', 0x4b535c, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.032 });
  const basaltSide = paint('ashlar', 0x434a52, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.032 });
  const deckStone = paint('ashlar', 0x5c6269, { plane: 'xz', blockW: 12, blockD: 12, mortar: true, variance: 0.03 });
  const mossPaint = paint('tile', 0x3b5c31, { plane: 'xz', courseH: 3, blockW: 3, mortar: false });
  const trimStone = paint('ashlar', 0x67707a, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.028 });
  const runeTeal = 0x34eadf;
  const runeDeep = 0x1aaeb0;

  // 1. Stepped basalt flagstone threshold apron & approach steps
  for (let z = 14; z <= 88; z += 1) {
    for (let x = 14; x <= 146; x += 1) {
      // Slightly wider apron near piers, recessed front step lip
      const edgeX = Math.abs(x - cx);
      if (z > 82 && edgeX > 52) continue;
      if (z > 76 && edgeX > 60) continue;

      const stepH = z <= 64 ? 4 : z <= 73 ? 2 : 0;
      for (let y = 0; y <= stepH; y += 1) {
        const isEdgeTrim = (z === 65 && y === 4) || (z === 74 && y === 2);
        const col = isEdgeTrim ? 0x6d757e : deckStone(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
      // Low mossy soil skirts on outer corners
      if (edgeX > 58 && z > 66 && z <= 78 && hash3(x >> 1, 0, z >> 1, 13) > 0.55) {
        g.set(x, 1, z, mossPaint(x, 1, z), 'foliage');
      }
    }
  }

  // Iron floor threshold grate strip inside doorway passage
  for (let x = cx - 22; x <= cx + 22; x += 1) {
    for (let z = 44; z <= 49; z += 1) {
      const isBar = (x % 4 === 0) || z === 44 || z === 49;
      g.set(x, 4, z, isBar ? 0x2c3138 : 0x15181c, isBar ? 'iron' : 'stone');
    }
  }

  // 2. Deep main masonry facade wall behind the arch orders (y = 4..122, z = zBack..zFront-14)
  const archHalfSpan = 26;
  const archSpringY = 48;
  const archRise = 36;
  const wallTopY = 120;

  for (let y = 4; y <= wallTopY; y += 1) {
    for (let z = zBack; z <= zFront - 14; z += 1) {
      for (let x = 28; x <= 132; x += 1) {
        const dx = x - cx;
        // Cut out pointed archway opening through the wall
        let inOpening = false;
        if (Math.abs(dx) < archHalfSpan) {
          if (y < archSpringY) {
            inOpening = true;
          } else {
            const ah = archHeightAt(dx, archHalfSpan, archRise);
            if (y - archSpringY < ah) inOpening = true;
          }
        }
        if (inOpening) continue;

        const isFront = z === zFront - 14;
        const isRear = z === zBack;
        const col = isFront || isRear ? basaltAshlar(x, y, z) : 0x3b4148;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Dark deeply recessed rear tunnel chamber backing so portal has ominous depth
  for (let y = 4; y <= archSpringY + archRise + 4; y += 1) {
    for (let x = cx - archHalfSpan - 2; x <= cx + archHalfSpan + 2; x += 1) {
      g.set(x, y, zBack - 2, 0x14171c, 'stone');
      g.set(x, y, zBack - 1, 0x191d24, 'stone');
    }
  }
  // Faint deepwell mystical teal floor glow inside the dark recess
  for (let x = cx - 10; x <= cx + 10; x += 1) {
    for (let z = zBack; z <= zBack + 6; z += 1) {
      const dist = Math.hypot((x - cx) / 10, (z - zBack) / 6);
      if (dist < 1 && ((x + z) % 3 === 0)) {
        g.set(x, 5, z, dist < 0.5 ? runeTeal : runeDeep, 'emissive_rune');
      }
    }
  }

  // 3. Multi-order deeply recessed pointed stone arch with radiating voussoirs & teal-rune keystone
  const orders = [
    { z0: zFront - 13, z1: zFront - 8, span: archHalfSpan + 2, rise: archRise + 2, bandW: 6, proud: 0 },
    { z0: zFront - 7, z1: zFront - 2, span: archHalfSpan + 8, rise: archRise + 8, bandW: 7, proud: 1 },
    { z0: zFront - 1, z1: zFront + 4, span: archHalfSpan + 14, rise: archRise + 13, bandW: 8, proud: 2 },
  ];

  for (const ord of orders) {
    for (let z = ord.z0; z <= ord.z1; z += 1) {
      for (let y = 4; y <= archSpringY + ord.rise + ord.bandW + 2; y += 1) {
        for (let x = cx - ord.span - ord.bandW; x <= cx + ord.span + ord.bandW; x += 1) {
          const dx = x - cx;
          const ad = Math.abs(dx);
          if (y < archSpringY) {
            // Vertical stepped jamb columns flanking opening
            if (ad >= ord.span && ad <= ord.span + ord.bandW - 1) {
              const isInnerBevel = ad === ord.span && z === ord.z1;
              const isCourse = (y % 6) === 0;
              const col = isCourse ? 0x2d3238 : isInnerBevel ? 0x767f89 : trimStone(x, y, z);
              g.set(x, y, z, col, 'ashlar');
            }
          } else {
            // Curved pointed archivolt ring with radiating voussoir blocks
            const innerH = archHeightAt(dx, ord.span, ord.rise);
            const outerH = archHeightAt(dx, ord.span + ord.bandW, ord.rise + ord.bandW);
            const dy = y - archSpringY;
            if (dy >= innerH && dy <= outerH) {
              const ang = Math.atan2(dy, dx);
              const voussoirIdx = Math.floor((ang / Math.PI) * 15);
              const seamAngle = Math.abs(((ang / Math.PI) * 15) - voussoirIdx - 0.5);
              const isMortar = seamAngle > 0.44;
              const isAlt = (voussoirIdx & 1) === 0;
              const col = isMortar
                ? 0x282d33
                : isAlt
                  ? 0x6c7580
                  : 0x545d66;
              g.set(x, y, z, col, 'ashlar');
            }
          }
        }
      }
    }
  }

  // Hero protruding carved keystone with glowing teal emissive rune sigil at arch apex
  const ksY0 = archSpringY + archRise + 10;
  const ksY1 = ksY0 + 18;
  for (let y = ksY0; y <= ksY1; y += 1) {
    const t = (y - ksY0) / (ksY1 - ksY0);
    const halfW = Math.round(4 + t * 3.5);
    for (let x = cx - halfW; x <= cx + halfW; x += 1) {
      for (let z = zFront - 1; z <= zFront + 9; z += 1) {
        const isFront = z === zFront + 9;
        const isBevel = Math.abs(x - cx) === halfW || y === ksY0 || y === ksY1;
        g.set(x, y, z, isBevel ? 0x828c96 : 0x5b646e, 'ashlar');
        if (isFront) {
          // Carved recessed rune diamond / vertical bar on keystone face
          const rx = Math.abs(x - cx);
          const ry = Math.abs(y - (ksY0 + 9));
          const isRune = (rx === 0 && ry <= 6) || (rx + ry === 4 && ry <= 4) || (rx === 1 && ry === 5);
          if (isRune) {
            g.set(x, y, z, rx === 0 && ry <= 4 ? runeTeal : runeDeep, 'emissive_rune');
          }
        }
      }
    }
  }

  // 4. Stepped Mossy Basalt Buttress Piers (Left & Right)
  for (const side of [-1, 1]) {
    const innerX = cx + side * 40;
    const outerX = cx + side * 66;
    const x0 = Math.min(innerX, outerX);
    const x1 = Math.max(innerX, outerX);

    const tiers = [
      { y0: 0, y1: 30, zMin: zBack - 4, zMax: zFront + 18, padX: 4 },
      { y0: 31, y1: 68, zMin: zBack - 2, zMax: zFront + 13, padX: 2 },
      { y0: 69, y1: 108, zMin: zBack, zMax: zFront + 8, padX: 0 },
      { y0: 109, y1: 132, zMin: zBack + 2, zMax: zFront + 4, padX: -2 },
    ];

    for (const tr of tiers) {
      const tx0 = x0 - (side < 0 ? tr.padX : 0);
      const tx1 = x1 + (side > 0 ? tr.padX : 0);
      for (let y = tr.y0; y <= tr.y1; y += 1) {
        const isCap = y === tr.y1;
        for (let z = tr.zMin; z <= tr.zMax; z += 1) {
          for (let x = tx0; x <= tx1; x += 1) {
            const isFront = z === tr.zMax;
            const isOuter = side < 0 ? x === tx0 : x === tx1;
            const isQuoin = (isFront || isOuter) && Math.floor(y / 8) % 2 === 0 && (x <= tx0 + 3 || x >= tx1 - 3 || z >= tr.zMax - 3);
            let col = isCap
              ? 0x727b84
              : isQuoin
                ? 0x565f68
                : isFront
                  ? basaltAshlar(x, y, z)
                  : basaltSide(x, y, z);
            if (y < 14 && hash3(x >> 2, y >> 1, z >> 2, 61) > 0.72) {
              col = 0x3c4b3f;
            }
            g.set(x, y, z, col, 'ashlar');
          }
        }
      }

      // Moss cushion sitting along the horizontal weathering step ledge of each tier
      if (tr.y1 < 120) {
        for (let z = tr.zMax - 4; z <= tr.zMax; z += 1) {
          for (let x = tx0; x <= tx1; x += 1) {
            const h = hash3(x >> 1, tr.y1, z >> 1, 88);
            if (h > 0.42) {
              g.set(x, tr.y1 + 1, z, h > 0.74 ? 0x4b7035 : 0x37542a, 'foliage');
            }
          }
        }
      }
    }

    // Carved stepped spirelet finial crowning each buttress pier
    const pCx = Math.round((x0 + x1) * 0.5);
    const pCz = zFront - 6;
    for (let dy = 0; dy <= 11; dy += 1) {
      const r = Math.max(1, Math.round(6 - dy * 0.45));
      g.box(pCx - r, 132 + dy, pCz - r, pCx + r, 132 + dy, pCz + r, dy % 3 === 0 ? 0x7a838c : 0x525a63, 'stone');
    }

    // Carved vertical emissive rune channel recessed up the front face of each buttress pier
    const runeX = pCx;
    const runeZ = zFront + 13;
    for (let y = 36; y <= 66; y += 1) {
      // Recessed dark trough
      g.clear(runeX - 1, y, runeZ);
      g.clear(runeX, y, runeZ);
      g.clear(runeX + 1, y, runeZ);
      g.set(runeX, y, runeZ - 1, (y % 4 === 0) ? runeTeal : runeDeep, 'emissive_rune');
      if (y === 42 || y === 54 || y === 64) {
        g.set(runeX - 2, y, runeZ - 1, runeDeep, 'emissive_rune');
        g.set(runeX + 2, y, runeZ - 1, runeDeep, 'emissive_rune');
      }
    }
    const runeZUp = zFront + 8;
    for (let y = 74; y <= 102; y += 1) {
      g.clear(runeX, y, runeZUp);
      g.set(runeX, y, runeZUp - 1, (y % 5 === 0) ? runeTeal : runeDeep, 'emissive_rune');
    }
  }

  // 5. Stepped Battlemented Crown Parapet & Gabled Pediment over the Archway
  for (let x = 28; x <= 132; x += 1) {
    const ad = Math.abs(x - cx);
    const gableY = Math.round(121 + Math.max(0, 14 - ad * 0.34));
    for (let y = 119; y <= gableY; y += 1) {
      const isCornice = y === 120 || y === gableY;
      for (let z = zFront - 14; z <= zFront + 4; z += 1) {
        if (y > 120 && z < zFront - 10) continue;
        g.set(x, y, z, isCornice ? 0x7b848e : basaltAshlar(x, y, z), 'ashlar');
      }
    }
  }
  // Crenellated merlons across the parapet flanks
  for (const mx of [36, 48, 60, 100, 112, 124]) {
    g.box(mx - 4, 122, zFront - 6, mx + 4, 130, zFront + 4, 0x5c646d, 'ashlar');
    g.box(mx - 5, 130, zFront - 7, mx + 5, 131, zFront + 5, 0x7c858f, 'stone');
  }

  // Horizontal glowing emissive rune frieze line linking pier shafts across arch spandrels
  for (let x = 32; x <= 128; x += 1) {
    const ad = Math.abs(x - cx);
    if (ad < 18) continue;
    g.set(x, 114, zFront + 3, (x % 3 === 0) ? runeTeal : runeDeep, 'emissive_rune');
  }

  // 6. Raised Iron Portcullis Bars & Heavy Hinges inside the arch recess
  const portZ = zFront - 11;
  const portBotY = 34; // Raised dramatically so the dungeon passage is open beneath!
  const portTopY = 78;

  // Vertical forged-iron bars with sharp spear tips at the bottom
  for (let x = cx - 22; x <= cx + 22; x += 6) {
    const topLim = archSpringY + Math.floor(archHeightAt(x - cx, archHalfSpan + 1, archRise + 1));
    const yEnd = Math.min(portTopY, topLim);
    for (let y = portBotY; y <= yEnd; y += 1) {
      g.set(x, y, portZ, 0x262b32, 'forged_metal');
      g.set(x, y, portZ + 1, 0x353c45, 'iron');
    }
    // Sharp tapered spear point hanging below bottom crossbar
    g.set(x, portBotY - 1, portZ, 0x454d58, 'iron');
    g.set(x, portBotY - 2, portZ, 0x5a6370, 'iron');
    g.set(x, portBotY - 3, portZ, 0x6f7986, 'iron');
  }

  // Horizontal crossbars with brass-tinted rivets at every bar intersection
  for (const hy of [portBotY + 2, portBotY + 14, portBotY + 26, portBotY + 38]) {
    for (let x = cx - 24; x <= cx + 24; x += 1) {
      if (hy >= archSpringY && Math.abs(x - cx) >= archHalfSpan - 1) {
        if (hy - archSpringY > archHeightAt(x - cx, archHalfSpan, archRise)) continue;
      }
      g.set(x, hy, portZ, 0x20252b, 'forged_metal');
      g.set(x, hy, portZ + 1, 0x30363e, 'iron');
      if (Math.abs(x - cx) % 6 === 4) {
        g.set(x, hy, portZ + 2, 0xb88f3d, 'brass');
      }
    }
  }

  // Heavy forged strap-hinges & hoist pivot brackets anchored on both inner stone jambs
  for (const side of [-1, 1]) {
    const jx = cx + side * 26;
    for (const hy of [22, 42]) {
      g.box(jx - side * 2, hy - 2, portZ - 2, jx + side * 6, hy + 2, portZ + 3, 0x23282e, 'forged_metal');
      g.ellipsoid(jx - side * 1, hy, portZ + 2, 1.5, 2.5, 1.5, 0xc09542, 'brass');
    }
  }

  // 7. Twin Iron Wall Braziers with glowing embers on scrolled brackets (Left & Right piers)
  for (const side of [-1, 1]) {
    const bx = cx + side * 38;
    const bz = zFront + 12;
    const by = 48;

    // Wall anchor plate bolted to pier side
    g.box(bx - side * 2, by - 7, bz - 5, bx + side * 1, by + 5, bz + 1, 0x24282f, 'forged_metal');
    // Curved scrolled iron support arm
    g.sculptCapsule(
      { x: bx, y: by - 5, z: bz - 2 },
      { x: bx - side * 2, y: by + 2, z: bz + 10 },
      1.3,
      1.1,
      { matKey: 'forged_metal', color: 0x2c3138 }
    );
    g.sculptCapsule(
      { x: bx, y: by + 2, z: bz - 2 },
      { x: bx - side * 2, y: by + 2, z: bz + 10 },
      1.1,
      1.1,
      { matKey: 'iron', color: 0x353b44 }
    );

    // Flared ribbed iron brazier basket
    const potCx = bx - side * 2;
    const potCz = bz + 10;
    for (let dy = 0; dy <= 7; dy += 1) {
      const rOut = 3.2 + dy * 0.62;
      const rIn = dy <= 1 ? 0 : rOut - 1.4;
      for (let dz = -8; dz <= 8; dz += 1) {
        for (let dx = -8; dx <= 8; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= rOut && d >= rIn) {
            const isRim = dy === 7;
            g.set(potCx + dx, by + 2 + dy, potCz + dz, isRim ? 0xc29743 : 0x252a30, isRim ? 'brass' : 'forged_metal');
          }
        }
      }
    }
    // Glowing embers piled in brazier bowl
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 5.0) continue;
        const h = Math.round(3.5 * (1 - d / 5.5));
        for (let dy = 0; dy <= h; dy += 1) {
          const n = hash3(potCx + dx, dy, potCz + dz, 93 + side);
          const col = dy === h && n > 0.25
            ? (n > 0.68 ? 0xffd154 : n > 0.45 ? 0xff761a : 0xd93812)
            : 0x1e1b1a;
          g.set(potCx + dx, by + 8 + dy, potCz + dz, col, dy === h && n > 0.25 ? 'emissive_rune' : 'soil');
        }
      }
    }
  }

  // Hanging climbing ivy clusters draping down over the upper right & left arch shoulders
  const ivySpots = [
    { x: 46, y: 98, z: zFront + 9, len: 18 },
    { x: 52, y: 106, z: zFront + 5, len: 14 },
    { x: 112, y: 96, z: zFront + 9, len: 22 },
    { x: 118, y: 108, z: zFront + 6, len: 16 },
    { x: 34, y: 69, z: zFront + 14, len: 14 },
    { x: 126, y: 69, z: zFront + 14, len: 16 },
  ];
  for (let i = 0; i < ivySpots.length; i += 1) {
    const sp = ivySpots[i];
    for (let dy = 0; dy < sp.len; dy += 1) {
      const sway = Math.round(Math.sin(dy * 0.45 + i) * 1.4);
      g.ellipsoid(
        sp.x + sway,
        sp.y - dy,
        sp.z,
        1.5 + (dy % 3 === 0 ? 0.8 : 0),
        1.2,
        1.2,
        (dy % 2 === 0) ? 0x3b632f : 0x4f7d38,
        'foliage'
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export const entry = {
  id: entryId,
  name: 'Deepwell Dungeon Gate',
  category: 'buildings_civic',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    paletteStyle: 'mossy_basalt_dungeon',
    archType: 'pointed_gothic_multi_order',
    portcullisState: 'raised',
    emissiveRuneColor: 0x34eadf,
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;
export const entries = [entry];
export default build;
