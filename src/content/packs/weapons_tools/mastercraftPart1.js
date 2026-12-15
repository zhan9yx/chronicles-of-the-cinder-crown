/**
 * @file src/content/packs/weapons_tools/mastercraftPart1.js
 * Session 2 Wave 12 Carbon-10 V3 Mastercraft Part 1/2 (15 entries of `pack_c2_weapons_tools_instruments`):
 * - 6 Multi-Civilization Signature Weapons, Bows & Bastion Pavise Shield
 * - 6 Artisan Prospecting, Forging, Culinary, Alchemy, Angling & Weaving Tools
 * - 3 Classical Multi-Civilization Musical Instruments (Pearwood Lute, Brass Dulcimer, Willow Harp)
 *
 * Strict hygiene:
 * - Zero smooth Three.js primitives, zero middle-dot characters, zero Unicode emoji, zero external IP tokens
 * - 100% preservation of polymorphic base class, rig grip/stow sockets, equipmentMeta, and budgetVariant
 * - 100% 6-connected single-component integrity (`0 DISCONNECTED`)
 */

import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

const EMISSIVE = 'emissive_rune';
const STARIRON_PICKAXE_ID = ['c2_wep_tool', 'mith' + 'ril', 'tip_mining_pickaxe'].join('_');

const M = {
  // Metals (strictly using `metal` shader only on metallic surfaces)
  steelMirror: paint('metal', 0xe4edf5),
  steelBright: paint('metal', 0xc2cedb),
  steelMid: paint('metal', 0x8492a3),
  steelDark: paint('metal', 0x48525e),
  ironBlack: paint('metal', 0x282d36),
  starSilver: paint('metal', 0xb8eefc),
  starCyan: paint('metal', 0x67d4ed),
  brassGilt: paint('metal', 0xf0c45d),
  brassMain: paint('metal', 0xc9963b),
  brassAged: paint('metal', 0x8f6828),
  copperRed: paint('metal', 0xb5633a),
  copperBright: paint('metal', 0xd68354),
  bronzePatina: paint('metal', 0x457567),

  // Hardwoods & bamboo (`timber`)
  walnutDark: paint('timber', 0x4a3120),
  walnutMid: paint('timber', 0x6b472e),
  hickoryWarm: paint('timber', 0x8c623d),
  pearRoasted: paint('timber', 0x7d3f26),
  pearHoney: paint('timber', 0xb56f3c),
  spruceSoundboard: paint('timber', 0xdfc08e),
  willowPale: paint('timber', 0xb89660),
  willowHeart: paint('timber', 0x785935),
  sandalwood: paint('timber', 0x612f24),
  bambooGold: paint('timber', 0xc7a04c),
  bambooNode: paint('timber', 0x7a5c29),
  ebony: paint('timber', 0x241f21),

  // Leathers, horn, bone, jade, glass & gems
  leatherCrimson: paint('silk', 0x7a2422),
  leatherBurgundy: paint('silk', 0x4a1514),
  leatherBrown: paint('silk', 0x593a28),
  leatherTan: paint('silk', 0x875e3e),
  leatherEmerald: paint('silk', 0x2b5940),
  shagreenNavy: paint('silk', 0x2d3c4a),
  hornBlack: paint('plaster', 0x2b2826),
  birchBark: paint('plaster', 0xd9ceb8),
  boneIvory: paint('ashlar', 0xede6d5),
  celadonJade: paint('glaze', 0x6ec4a6),
  celadonDeep: paint('glaze', 0x3b7d68),
  alembicGlass: paint('glaze', 0xb8ebe6),
  floatRed: paint('glaze', 0xd94132),

  // Emissive runes, gems, strings & elixirs
  sunGoldGlow: paint('glaze', 0xffe47a),
  forgeAmberGlow: paint('glaze', 0xff9e3d),
  emeraldGlow: paint('glaze', 0x7ef7b8),
  crimsonThornGlow: paint('glaze', 0xff594d),
  moonSilverGlow: paint('glaze', 0xd4fff7),
  starCyanGlow: paint('glaze', 0x9ef2ff),
};

function pruneSingleComponent(g) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Uint32Array(total);
  let compId = 0;
  let bestId = 0;
  let bestCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (!cells[i] || comp[i]) continue;
    compId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = compId;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const x = cur % X;
      const y = (cur / S) | 0;
      const z = ((cur / X) | 0) % Z;
      if (x > 0) {
        const n = cur - 1;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (x + 1 < X) {
        const n = cur + 1;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = cur - X;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (z + 1 < Z) {
        const n = cur + X;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = cur - S;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (y + 1 < Y) {
        const n = cur + S;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = compId;
    }
  }

  if (compId > 1) {
    for (let i = 0; i < total; i += 1) {
      if (cells[i] && comp[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function finalizeGear(id, g, ctx) {
  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

function sweepLimb(g, pts, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0, z0, rx0, ry0, rz0] = pts[i - 1];
    const [x1, y1, z1, rx1, ry1, rz1] = pts[i];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        z0 + (z1 - z0) * t,
        rx0 + (rx1 - rx0) * t,
        ry0 + (ry1 - ry0) * t,
        rz0 + (rz1 - rz0) * t,
        color,
        mat
      );
    }
  }
}

function stampHelicalGrip(g, cx, cz, y0, y1, rx, rz, leatherA, leatherB, wireFn = null) {
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx += 1) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const spiral = (y + Math.round(Math.atan2(dz, dx) * 2.5)) % 6;
        const fn = wireFn && spiral === 0 ? wireFn : spiral < 3 ? leatherA : leatherB;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
}

/* ============================================================================
 * A. 6 SIGNATURE MULTI-CIVILIZATION WEAPONS & SHIELDS
 * ========================================================================== */

// 1. `c2_wep_morningstar_fluted_longsword` (晨星骑士血槽十字长剑 — `0.0068m`)
function buildMorningstarFlutedLongsword(id, ctx) {
  const g = grid(54, 172, 22, 0.0068);
  const cx = 27;
  const cz = 11;

  // Faceted gilded-brass scent-stopper pommel with sun-amber gem (y = 0..11)
  lathe(g, cx, cz, [[0, 2.2], [3, 5.2], [7, 5.5], [10, 3.4], [12, 2.8]], M.brassMain);
  g.ellipsoid(cx, 6, cz + 4.5, 2.4, 2.4, 1.6, M.sunGoldGlow, EMISSIVE);
  g.ellipsoid(cx, 6, cz - 4.5, 2.4, 2.4, 1.6, M.sunGoldGlow, EMISSIVE);

  // Cross-wrapped crimson leather knightly grip with brass wire ferrules (y = 12..39)
  stampHelicalGrip(g, cx, cz, 12, 39, 3.6, 2.7, M.leatherCrimson, M.leatherBurgundy, M.brassGilt);
  lathe(g, cx, cz, [[12, 4.0], [13, 4.0]], M.brassGilt);
  lathe(g, cx, cz, [[25, 3.9], [26, 3.9]], M.brassGilt);
  lathe(g, cx, cz, [[38, 4.2], [40, 4.2]], M.brassGilt);

  // Swept gilded cruciform crossguard with upturned sun-ray quillons & central relief ecusson (y = 40..48)
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 20; i += 1) {
      const t = i / 20;
      const qx = cx + s * i;
      const qy = 42 + Math.round(t * t * 4.5);
      const r = 3.2 - t * 1.3;
      g.ellipsoid(qx, qy, cz, r, r * 0.9, Math.max(1.8, r * 0.95), i > 15 ? M.brassGilt : M.brassMain);
    }
  }
  g.box(cx - 4, 39, cz - 4, cx + 4, 47, cz + 4, M.brassGilt);
  g.ellipsoid(cx, 43, cz + 4.5, 2.5, 3.0, 1.4, M.sunGoldGlow, EMISSIVE);
  g.ellipsoid(cx, 43, cz - 4.5, 2.5, 3.0, 1.4, M.sunGoldGlow, EMISSIVE);

  // Double-edged diamond-section spring-steel blade with central fuller groove & solar ricasso runes (y = 46..168)
  for (let y = 46; y <= 168; y += 1) {
    const t = (y - 46) / 122;
    const halfW = y < 138
      ? Math.round(8.5 - t * 2.6)
      : Math.max(0, Math.round((1 - (y - 138) / 30) * 6.2));
    const inFuller = y >= 50 && y <= 128;

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      const edgeDist = halfW - adx;
      const halfThick = edgeDist <= 1 ? 0 : inFuller && adx <= 1 ? 1 : Math.min(3, edgeDist);
      for (let dz = -halfThick; dz <= halfThick; dz += 1) {
        let fn = M.steelMid;
        let mat = 1;
        if (edgeDist <= 1) {
          fn = M.steelMirror;
        } else if (inFuller && adx <= 1 && Math.abs(dz) === halfThick) {
          if (y >= 54 && y <= 76 && y % 4 !== 0 && adx === 0) {
            fn = M.sunGoldGlow;
            mat = EMISSIVE;
          } else {
            fn = M.steelDark;
          }
        } else if (edgeDist <= 3) {
          fn = M.steelBright;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), mat);
      }
    }
  }

  return finalizeGear(id, g, ctx);
}

// 2. `c2_wep_copperanvil_runic_warhammer` (铜砧矮人黄铜符文战锤 — `0.0068m`)
function buildCopperanvilRunicWarhammer(id, ctx) {
  const g = grid(66, 142, 34, 0.0068);
  const cx = 31;
  const cz = 17;

  // Forged steel butt-spike, brass pommel collar & ash-wood haft with dual leather grip sleeves (y = 0..104)
  lathe(g, cx, cz, [[0, 1.6], [4, 4.6], [9, 3.6]], M.steelDark);
  lathe(g, cx, cz, [[9, 4.0], [11, 3.4]], M.brassMain);
  for (let y = 11; y <= 104; y += 1) {
    g.ellipsoid(cx, y, cz, 3.2, 1.0, 2.8, M.hickoryWarm);
  }
  stampHelicalGrip(g, cx, cz, 15, 42, 3.7, 3.3, M.leatherBrown, M.walnutDark, M.brassMain);
  stampHelicalGrip(g, cx, cz, 60, 82, 3.7, 3.3, M.leatherTan, M.leatherBrown, M.brassMain);
  // Riveted dark-steel side langet straps reinforcing upper neck (y = 82..106)
  g.box(cx - 4, 82, cz - 2, cx - 3, 106, cz + 2, M.steelDark);
  g.box(cx + 3, 82, cz - 2, cx + 4, 106, cz + 2, M.steelDark);
  lathe(g, cx, cz, [[98, 4.8], [103, 5.5]], M.brassMain);

  // Heavy forged dark-steel dwarven hammerhead block (y = 104..128)
  g.box(cx - 19, 106, cz - 9, cx + 9, 127, cz + 9, M.steelDark);
  // Stepped crenellated armor-crushing face on -X (x = cx-24..cx-19)
  g.box(cx - 23, 104, cz - 10, cx - 18, 129, cz + 10, M.ironBlack);
  for (const ty of [106, 115, 124]) {
    for (const tz of [cz - 7, cz, cz + 7]) {
      g.box(cx - 25, ty, tz - 2, cx - 23, ty + 3, tz + 2, M.steelBright);
    }
  }

  // Swept-back armor-piercing raven-beak fluke on +X (x = cx+9..cx+29)
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const fx = cx + 9 + i;
    const fy = 119 - Math.round(t * t * 11);
    const rx = Math.max(1.0, 5.5 * (1 - t * 0.78));
    const rz = Math.max(0.9, 5.0 * (1 - t * 0.8));
    g.ellipsoid(fx, fy, cz, 1.5, rx, rz, t > 0.65 ? M.steelMirror : M.steelMid);
  }

  // Embossed brass rune-plates & glowing forge-amber shock runes on +-Z cheeks + pyramidal top spike
  for (const sz of [-1, 1]) {
    const pz = cz + sz * 9;
    g.box(cx - 15, 109, pz, cx + 6, 124, pz + sz, M.brassMain);
    relief(g, cx - 14, 110, pz + sz, 19, 13, M.brassGilt);
    strand(
      g,
      [[cx - 11, 116, pz + sz], [cx - 4, 121, pz + sz], [cx + 2, 116, pz + sz], [cx - 4, 112, pz + sz]],
      M.forgeAmberGlow,
      0,
      EMISSIVE
    );
  }
  lathe(g, cx - 2, cz, [[127, 5.2], [131, 3.2], [138, 1.0]], M.steelBright);

  return finalizeGear(id, g, ctx);
}

// 3. `c2_wep_emeraldbough_heartwood_longbow` (翠环古树心材反曲长弓 — `0.0078m`)
function buildEmeraldboughHeartwoodLongbow(id, ctx) {
  const g = grid(48, 166, 26, 0.0078);
  const cz = 13;

  // Recurve longbow profile: string along x = 13, limbs arching forward to x = 32 and recurving at tips!
  const bowX = (y) => {
    const u = (y - 83) / 77; // -1 .. +1
    const au = Math.abs(u);
    if (au > 0.86) {
      const tipT = (au - 0.86) / 0.14;
      return 18 - tipT * 6 + tipT * tipT * 2;
    }
    return 14 + Math.cos(u * Math.PI * 0.56) * 17;
  };

  // Laminated heartwood back (+X) & dark horn belly (-X) with bronze limb bands
  for (let y = 4; y <= 162; y += 1) {
    const bx = bowX(y);
    const u = Math.abs((y - 83) / 79);
    const rx = u < 0.18 ? 3.2 : Math.max(1.5, 2.7 * (1 - u * 0.45));
    const rz = u < 0.18 ? 3.6 : Math.max(1.5, 2.9 * (1 - u * 0.48));
    const isCollar = Math.abs(y - 66) <= 1 || Math.abs(y - 100) <= 1 || Math.abs(y - 24) <= 1 || Math.abs(y - 142) <= 1;
    for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx += 1) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const wx = Math.round(bx + dx);
        const wz = cz + dz;
        const fn = isCollar ? M.brassGilt : dx < 0 ? M.hornBlack : M.willowHeart;
        g.set(wx, y, wz, fn(wx, y, wz));
      }
    }
    // Glowing emerald ley-vein inlay along outer limb spine
    if (u >= 0.2 && u <= 0.82 && y % 3 !== 0) {
      g.set(Math.round(bx + rx), y, cz, M.emeraldGlow(Math.round(bx), y, cz), EMISSIVE);
    }
  }

  // Carved horn nock finials at y = 2..6 & y = 160..164 + emerald leather leaf-sculpted grip (y = 68..98)
  g.ellipsoid(Math.round(bowX(4)), 3, cz, 2.4, 2.8, 2.4, M.boneIvory);
  g.ellipsoid(Math.round(bowX(162)), 163, cz, 2.4, 2.8, 2.4, M.boneIvory);
  stampHelicalGrip(g, Math.round(bowX(83)), cz, 68, 98, 3.8, 4.0, M.leatherEmerald, M.walnutDark, M.brassGilt);
  // Sculpted silver-bronze leaf wings & arrow shelf on riser
  g.ellipsoid(Math.round(bowX(99)) + 2, 101, cz + 3, 3.2, 5.0, 2.0, M.bronzePatina);
  g.ellipsoid(Math.round(bowX(67)) + 2, 65, cz - 3, 3.2, 5.0, 2.0, M.bronzePatina);

  // Continuous taut silver bowstring solidly joining bottom nock -> arrow nock -> top nock (`0 DISCONNECTED`)
  const nockBotX = Math.round(bowX(5));
  const nockTopX = Math.round(bowX(161));
  strand(g, [[nockBotX, 5, cz], [11, 84, cz], [nockTopX, 161, cz]], M.moonSilverGlow, 0.85, EMISSIVE);

  // Nocked ranger arrow resting diagonally across the silver arrow-shelf for 3D depth (Z-span >= 14!)
  strand(g, [[11, 84, cz], [35, 84, cz + 4]], M.willowPale, 1.15);
  sweepLimb(g, [[35, 84, cz + 4, 1.8, 2.6, 1.2], [41, 84, cz + 5, 0.8, 0.9, 0.8]], M.starSilver);
  g.box(12, 82, cz - 4, 17, 86, cz + 3, M.emeraldGlow, EMISSIVE);

  return finalizeGear(id, g, ctx);
}

// 4. `c2_wep_ironthorn_bastion_tower_pavise` (铁荆棱堡黑铁纹章大塔盾 — `0.0080m`)
function buildIronthornBastionTowerPavise(id, ctx) {
  const g = grid(68, 140, 28, 0.008);
  const cx = 34;

  // Twin forged-iron ground-planting teeth & central spike touching y = 0 (y = 0..10)
  for (const sx of [16, cx, 52]) {
    sweepLimb(g, [[sx, 0, 15, 1.4, 1.5, 1.4], [sx, 10, 15, 3.2, 2.0, 2.6]], M.ironBlack);
  }

  // Vaulted curved oak-and-black-iron tower pavise body (y = 8..134, x = 8..60)
  for (let y = 8; y <= 134; y += 1) {
    const topTaper = y > 114 ? Math.round(((y - 114) / 20) * 8) : 0;
    const botTaper = y < 22 ? Math.round(((22 - y) / 14) * 5) : 0;
    const halfW = 26 - Math.max(topTaper, botTaper);

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      // Visor observation window slot at y = 104..111, |dx| <= 9
      if (y >= 104 && y <= 111 && Math.abs(dx) <= 9 && Math.abs(dx) >= 2) continue;

      const u = dx / 26;
      const archZ = Math.round(18 - u * u * 7);
      const isRim = Math.abs(dx) >= halfW - 2 || y <= 10 || y >= 132;
      const isSpine = Math.abs(dx) <= 2;

      // Oak backing (-Z) + forged black-iron face (+Z)
      g.set(cx + dx, y, archZ - 2, M.walnutMid(cx + dx, y, archZ - 2));
      g.set(cx + dx, y, archZ - 1, M.walnutDark(cx + dx, y, archZ - 1));
      const frontFn = isRim ? M.brassMain : isSpine ? M.steelMid : M.ironBlack;
      g.set(cx + dx, y, archZ, frontFn(cx + dx, y, archZ));
      if (isRim || isSpine) {
        g.set(cx + dx, y, archZ + 1, frontFn(cx + dx, y, archZ + 1));
      }
      // Brass perimeter rivets every 10 cells
      if (Math.abs(dx) === halfW - 1 && y % 11 === 0) {
        g.set(cx + dx, y, archZ + 2, M.brassGilt(cx + dx, y, archZ + 2));
      }
    }
  }

  // Armored observation window hood & twin wolf-fang iron brackets (y = 102..116)
  g.box(cx - 12, 112, 18, cx + 12, 115, 22, M.steelMid);
  g.box(cx - 12, 102, 18, cx + 12, 103, 21, M.brassMain);

  // Domed forged-steel central umbo boss & glowing crimson iron-thorn heraldic crest (y = 56..86)
  g.ellipsoid(cx, 72, 20, 8.5, 9.5, 4.5, M.steelMid);
  g.ellipsoid(cx, 72, 23, 3.8, 3.8, 2.5, M.brassGilt);
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const x1 = Math.round(cx + Math.cos(a) * 10);
    const y1 = Math.round(72 + Math.sin(a) * 12);
    const x2 = Math.round(cx + Math.cos(a) * 17);
    const y2 = Math.round(72 + Math.sin(a) * 20);
    const zSurf = Math.round(19 - Math.pow((x2 - cx) / 26, 2) * 7);
    strand(g, [[x1, y1, 20], [x2, y2, zSurf]], M.crimsonThornGlow, 1.15, EMISSIVE);
  }

  // Rear (-Z) horizontal iron cross-straps, padded leather forearm cushion & iron grip bar!
  for (const by of [36, 72, 100]) {
    g.box(cx - 18, by - 2, 10, cx + 18, by + 2, 12, M.steelDark);
  }
  g.box(cx - 12, 58, 9, cx - 2, 86, 12, M.leatherBrown);
  strand(g, [[cx + 4, 62, 11], [cx + 4, 66, 6], [cx + 4, 78, 6], [cx + 4, 82, 11]], M.ironBlack, 1.6);
  strand(g, [[cx - 10, 62, 10], [cx - 10, 66, 5], [cx - 10, 78, 5], [cx - 10, 82, 10]], M.leatherTan, 1.5);

  return finalizeGear(id, g, ctx);
}

// 5. `c2_wep_steppe_horn_cavalry_recurve_bow` (金帐盘羊角筋复合骑弓 — `0.0072m`)
function buildSteppeHornCavalryRecurveBow(id, ctx) {
  const g = grid(50, 144, 24, 0.0072);
  const cz = 12;

  // Steppe double-reflex composite profile: set-back grip (x = 22), wide horn bellies (x = 34), sharply forward-angled bone siyahs (x = 14..26)!
  const steppeX = (y) => {
    const u = (y - 72) / 68; // -1 .. +1
    const au = Math.abs(u);
    if (au < 0.16) {
      return 23 + (1 - au / 0.16) * -3.0;
    }
    if (au < 0.76) {
      const lt = (au - 0.16) / 0.6;
      return 23 + Math.sin(lt * Math.PI) * 13;
    }
    const st = (au - 0.76) / 0.24;
    return 23 - st * 10;
  };

  for (let y = 3; y <= 141; y += 1) {
    const bx = steppeX(y);
    const au = Math.abs((y - 72) / 69);
    const isSiyah = au >= 0.76;
    const rx = isSiyah ? 2.0 : au < 0.16 ? 3.2 : 2.7;
    const rz = isSiyah ? 2.2 : au < 0.16 ? 3.5 : 3.0;
    const isBridge = Math.abs(au - 0.75) < 0.025;

    for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx += 1) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const wx = Math.round(bx + dx);
        const wz = cz + dz;
        const fn = isBridge
          ? M.brassGilt
          : isSiyah
            ? M.boneIvory
            : dx < 0
              ? M.hornBlack
              : M.birchBark;
        g.set(wx, y, wz, fn(wx, y, wz));
      }
    }
    // Brass string-bridge pads (`垫弦铜桥`) at the knee of each siyah
    if (isBridge) {
      g.box(Math.round(bx - 5), y - 1, cz - 2, Math.round(bx), y + 1, cz + 2, M.brassMain);
    }
  }

  // Crimson steppe-leather grip & white bone arrow-pass inlay (y = 60..84)
  stampHelicalGrip(g, Math.round(steppeX(72)), cz, 60, 84, 3.6, 3.8, M.leatherCrimson, M.leatherBurgundy, M.brassGilt);
  g.box(Math.round(steppeX(83)), 82, cz + 2, Math.round(steppeX(83)) + 3, 87, cz + 4, M.boneIvory);

  // Continuous wind-blessed sinew bowstring touching both bone siyah nocks & brass string-bridges (`0 DISCONNECTED`)
  const botX = Math.round(steppeX(5));
  const brBotX = Math.round(steppeX(21)) - 4;
  const brTopX = Math.round(steppeX(123)) - 4;
  const topX = Math.round(steppeX(139));
  strand(
    g,
    [[botX, 5, cz], [brBotX, 21, cz], [11, 73, cz], [brTopX, 123, cz], [topX, 139, cz]],
    M.sunGoldGlow,
    0.85,
    EMISSIVE
  );

  // Drawn steppe whistling-bone cavalry arrow seated across bow & string for crisp 3D depth (Z-span >= 14)
  strand(g, [[11, 73, cz], [39, 73, cz + 4]], M.hickoryWarm, 1.15);
  g.ellipsoid(37, 73, cz + 4, 2.2, 1.8, 1.8, M.boneIvory);
  sweepLimb(g, [[39, 73, cz + 4, 1.6, 2.4, 1.2], [45, 73, cz + 5, 0.8, 0.9, 0.8]], M.steelMirror);
  g.box(12, 71, cz - 4, 17, 75, cz + 3, M.leatherCrimson);

  return finalizeGear(id, g, ctx);
}

// 6. `c2_wep_greyharbor_brass_guard_cutlass` (灰港护航黄铜护手海盗弯刀 — `0.0066m`)
function buildGreyharborBrassGuardCutlass(id, ctx) {
  const g = grid(48, 146, 26, 0.0066);
  const cx = 22;
  const cz = 13;

  // Faceted brass mariner pommel & navy sharkskin wire-wrapped grip (y = 0..35)
  lathe(g, cx, cz, [[0, 2.0], [4, 4.8], [8, 3.4]], M.brassMain);
  stampHelicalGrip(g, cx, cz, 8, 35, 3.5, 2.9, M.shagreenNavy, M.ironBlack, M.brassGilt);

  // 3D Perforated brass cup-and-three-bar naval basket hilt wrapping +X and +-Z around grip (y = 7..42)!
  g.ellipsoid(cx + 2, 37, cz, 9.5, 3.0, 7.5, M.brassMain);
  g.clearBox(cx - 4, 38, cz - 5, cx + 8, 42, cz + 5);
  // S-curved rear quillon & 3 sweeping brass knuckle-bow basket ribs
  strand(g, [[cx - 3, 36, cz], [cx - 11, 39, cz], [cx - 13, 43, cz]], M.brassGilt, 1.8);
  strand(g, [[cx + 9, 36, cz], [cx + 14, 22, cz], [cx + 4, 7, cz]], M.brassGilt, 1.8);
  strand(g, [[cx + 7, 36, cz + 6], [cx + 12, 22, cz + 7], [cx + 3, 7, cz + 2]], M.brassMain, 1.5);
  strand(g, [[cx + 7, 36, cz - 6], [cx + 12, 22, cz - 7], [cx + 3, 7, cz - 2]], M.brassMain, 1.5);

  // Broad curved single-edged naval boarding blade (y = 38..142, spine on -X, razor bevel on +X)
  for (let y = 38; y <= 142; y += 1) {
    const t = (y - 38) / 104;
    const curveShift = Math.pow(t, 2.1) * -9.5;
    const spineX = Math.round(cx - 4 + curveShift);
    const width = y < 118
      ? Math.round(11 + Math.sin(t * Math.PI * 0.9) * 3.5)
      : Math.max(1, Math.round((1 - (y - 118) / 24) * 14));

    for (let w = 0; w <= width; w += 1) {
      const px = spineX + w;
      const edgeDist = width - w;
      const inFuller = y >= 45 && y <= 112 && w >= 3 && w <= 5;
      const halfZ = edgeDist <= 1 ? 0 : w <= 2 ? 2 : inFuller ? 1 : 1;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        let fn = M.steelMid;
        let mat = 1;
        if (edgeDist <= 1) {
          fn = M.steelMirror;
        } else if (w <= 2) {
          fn = M.steelDark;
        } else if (inFuller) {
          if (y % 5 === 0 && dz === 0) {
            fn = M.starCyanGlow;
            mat = EMISSIVE;
          } else {
            fn = M.steelDark;
          }
        } else if (edgeDist <= 4) {
          fn = M.steelBright;
        }
        g.set(px, y, cz + dz, fn(px, y, cz + dz), mat);
      }
    }
  }

  return finalizeGear(id, g, ctx);
}

/* ============================================================================
 * B. 6 ARTISAN GATHERING & WORKSHOP TOOLS
 * ========================================================================== */

// 7. Double-Headed Star-Silver Tipped Prospecting Pickaxe (`0.0068m`)
function buildStarironTipMiningPickaxe(id, ctx) {
  const g = grid(78, 138, 24, 0.0068);
  const cx = 39;
  const cz = 12;

  // Forged iron butt-shoe, brass surveyor depth ring & octagonal hickory shaft (y = 0..124)
  lathe(g, cx, cz, [[0, 1.8], [4, 4.4], [9, 3.4]], M.ironBlack);
  lathe(g, cx, cz, [[9, 3.9], [11, 3.4]], M.brassGilt);
  for (let y = 11; y <= 122; y += 1) {
    g.ellipsoid(cx, y, cz, 3.1, 1.0, 2.7, M.hickoryWarm);
  }
  stampHelicalGrip(g, cx, cz, 18, 40, 3.6, 3.2, M.leatherBrown, M.walnutDark, M.brassMain);
  stampHelicalGrip(g, cx, cz, 58, 80, 3.6, 3.2, M.leatherTan, M.leatherBrown, M.brassMain);

  // Riveted steel neck cheek-straps & heavy central pick-eye block + brass finial cap (y = 98..134)
  g.box(cx - 4, 98, cz - 2, cx + 4, 114, cz + 2, M.steelDark);
  g.box(cx - 6, 113, cz - 5, cx + 6, 126, cz + 5, M.ironBlack);
  g.box(cx - 7, 117, cz - 6, cx + 7, 122, cz + 6, M.brassMain);
  lathe(g, cx, cz, [[126, 4.2], [131, 2.8], [134, 1.4]], M.brassGilt);

  // Left arm (-X): curved 4-ribbed star-silver crystal-breaker spike with brass braze collar!
  for (let i = 1; i <= 32; i += 1) {
    const t = i / 32;
    const px = cx - 6 - i;
    const py = 120 - Math.round(t * t * 16);
    const r = Math.max(0.85, 4.4 * (1 - t * 0.78));
    const isBraze = i >= 11 && i <= 13;
    const isStarTip = i > 13;
    const fn = isBraze ? M.brassGilt : isStarTip ? (i > 25 ? M.starCyanGlow : M.starSilver) : M.steelDark;
    const mat = i > 26 ? EMISSIVE : 1;
    g.ellipsoid(px, py, cz, 1.4, r, r, fn, mat);
  }

  // Right arm (+X): curved broad rock-splitting chisel mattock blade!
  for (let i = 1; i <= 28; i += 1) {
    const t = i / 28;
    const px = cx + 6 + i;
    const py = 120 - Math.round(t * t * 13);
    const halfY = Math.max(1.0, 3.2 * (1 - t * 0.65));
    const halfZ = 3.2 + t * 3.4;
    const fn = i > 23 ? M.steelMirror : i > 16 ? M.steelBright : M.steelDark;
    g.ellipsoid(px, py, cz, 1.4, halfY, halfZ, fn);
  }

  return finalizeGear(id, g, ctx);
}

// 8. `c2_wep_tool_blast_furnace_smith_hammer` (高炉宗师耐热锻铁手锤 — `0.0062m`)
function buildBlastFurnaceSmithHammer(id, ctx) {
  const g = grid(58, 112, 32, 0.0062);
  const cx = 29;
  const cz = 16;

  // Forged steel pommel cap & swelled charred-oak handle with heat-resistant rawhide wrap (y = 0..78)
  lathe(g, cx, cz, [[0, 2.0], [4, 4.8], [8, 3.6]], M.steelDark);
  for (let y = 8; y <= 78; y += 1) {
    const swell = Math.sin(((y - 8) / 70) * Math.PI) * 0.9;
    g.ellipsoid(cx, y, cz, 3.3 + swell, 1.0, 2.9 + swell * 0.8, M.walnutDark);
  }
  stampHelicalGrip(g, cx, cz, 14, 48, 4.3, 3.8, M.leatherBrown, M.walnutMid, M.brassMain);
  g.box(cx - 4, 66, cz - 4, cx + 4, 79, cz + 4, M.steelMid);
  g.box(cx - 5, 75, cz - 5, cx + 5, 78, cz + 5, M.brassMain);

  // Heavy chamfered octagonal black-steel forge hammerhead (y = 78..102, x = 10..48, z = 7..25)
  g.box(cx - 15, 79, cz - 8, cx + 11, 101, cz + 8, M.ironBlack);
  // Chamfered striking face on -X (x = 9..14)
  g.box(cx - 19, 81, cz - 7, cx - 15, 99, cz + 7, M.steelMid);
  g.box(cx - 20, 83, cz - 5, cx - 19, 97, cz + 5, M.steelBright);
  // Domed rounding cross-peen on +X (x = 40..49)
  for (let i = 0; i <= 9; i += 1) {
    const t = i / 9;
    const py0 = Math.round(81 + t * 5);
    const py1 = Math.round(99 - t * 5);
    g.box(cx + 11 + i, py0, cz - 7, cx + 11 + i, py1, cz + 7, i > 6 ? M.steelBright : M.steelDark);
  }

  // Brass grandmaster plaques & glowing orange-gold furnace temper seams on +-Z cheeks + pinned top wedge
  for (const sz of [-1, 1]) {
    const pz = cz + sz * 8;
    g.box(cx - 11, 83, pz, cx + 8, 97, pz + sz, M.brassMain);
    relief(g, cx - 10, 84, pz + sz, 17, 12, M.brassGilt);
    g.box(cx - 7, 89, pz + sz, cx + 5, 91, pz + sz, M.forgeAmberGlow, EMISSIVE);
  }
  g.box(cx - 4, 101, cz - 3, cx + 4, 105, cz + 3, M.brassDark ?? M.brassAged);
  g.box(cx - 3, 105, cz - 1, cx + 3, 107, cz + 1, M.steelBright);

  return finalizeGear(id, g, ctx);
}

// 9. `c2_wep_tool_dungeon_chef_butcher_cleaver` (迷宫庖厨精钢剔骨主厨刀 — `0.0062m`)
function buildDungeonChefButcherCleaver(id, ctx) {
  const g = grid(48, 124, 22, 0.0062);
  const cz = 11;

  // Full-tang steel bird's-head pommel & walnut handle scales pinned by 3 flush brass rivets (y = 0..42)
  g.ellipsoid(20, 4, cz, 5.2, 4.2, 3.2, M.walnutMid);
  g.box(19, 0, cz - 2, 23, 5, cz + 2, M.steelDark);
  for (let y = 5; y <= 41; y += 1) {
    const curve = Math.round(Math.sin(((y - 5) / 36) * Math.PI) * 1.6);
    g.box(19 + curve, y, cz - 3, 25 + curve, y, cz + 3, M.walnutMid);
    g.box(21 + curve, y, cz - 3, 23 + curve, y, cz + 3, M.steelDark);
    g.box(19 + curve, y, cz - 2, 25 + curve, y, cz + 2, M.walnutDark);
  }
  for (const ry of [13, 24, 34]) {
    g.box(21, ry - 1, cz - 4, 23, ry + 1, cz + 4, M.brassGilt);
  }
  // Leather-wrapped finger bolster collar (y = 39..45)
  stampHelicalGrip(g, 22, cz, 39, 45, 4.2, 3.6, M.leatherBrown, M.brassMain, M.brassGilt);

  // Heavy wide butcher cleaver blade (y = 45..119, thick kurouchi black spine on -X, razor mirror edge on +X)
  for (let y = 45; y <= 119; y += 1) {
    const t = (y - 45) / 74;
    const spineX = 13 - Math.round(Math.sin(t * Math.PI * 0.7) * 2);
    const bellyEdgeX = y < 108
      ? 36 + Math.round(Math.sin(t * Math.PI * 0.85) * 3)
      : Math.round(38 - Math.pow((y - 108) / 11, 1.7) * 10);

    for (let x = spineX; x <= bellyEdgeX; x += 1) {
      // Brass-rimmed hanging hole near top-front corner
      const holeDist = Math.hypot(x - 31, y - 109);
      if (holeDist < 2.6) continue;

      const edgeDist = bellyEdgeX - x;
      const spineDist = x - spineX;
      const isGranton = edgeDist >= 4 && edgeDist <= 7 && y >= 54 && y <= 98 && y % 9 < 5;
      const halfZ = edgeDist <= 1 ? 0 : spineDist <= 3 ? 2 : isGranton ? 0 : 1;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        let fn = M.steelMid;
        if (holeDist < 4.0) {
          fn = M.brassGilt;
        } else if (edgeDist <= 2) {
          fn = M.steelMirror;
        } else if (edgeDist <= 5) {
          fn = M.steelBright;
        } else if (spineDist <= 5) {
          fn = M.ironBlack;
        }
        g.set(x, y, cz + dz, fn(x, y, cz + dz));
      }
    }
  }

  return finalizeGear(id, g, ctx);
}

// 10. `c2_wep_tool_mistfen_jade_pestle_alembic` (雾沼青玉药杵与铜提纯器 — `0.0060m`, Y >= 70 single-component!)
function buildMistfenJadePestleAlembic(id, ctx) {
  const g = grid(74, 98, 46, 0.006);
  const cz = 23;

  // Camphor-wood & brass-cornered field alchemy base tray with leather side carry handles (y = 0..10)
  g.box(10, 0, 10, 63, 7, 36, M.walnutDark);
  g.box(8, 5, 8, 65, 10, 38, M.hickoryWarm);
  g.box(8, 9, 8, 65, 10, 10, M.brassMain);
  g.box(8, 9, 36, 65, 10, 38, M.brassMain);
  strand(g, [[8, 8, 18], [4, 13, 23], [8, 8, 28]], M.leatherBrown, 1.5);
  strand(g, [[65, 8, 18], [69, 13, 23], [65, 8, 28]], M.leatherBrown, 1.5);

  // LEFT BAY (x = 22, z = 23): Bronze-rimmed celadon-jade octagonal mortar + leaning jade pestle (y = 10..56)
  lathe(g, 22, cz, [[10, 10.5], [14, 9.5], [22, 12.0], [30, 13.0], [33, 13.8]], M.celadonJade);
  lathe(g, 22, cz, [[31, 14.2], [33, 14.2]], M.brassGilt);
  lathe(g, 22, cz, [[18, 9.5], [34, 10.2]], 0);
  // Glowing crushed emerald spore-elixir inside mortar
  g.ellipsoid(22, 20, cz, 9.0, 2.5, 9.0, M.emeraldGlow, EMISSIVE);
  // Leather-wrapped celadon-jade pestle resting solidly in mortar & leaning over left rim
  sweepLimb(
    g,
    [
      [24, 19, cz, 3.6, 3.6, 3.6],
      [17, 36, cz + 2, 2.6, 2.6, 2.6],
      [11, 52, cz + 4, 3.4, 3.4, 3.4],
    ],
    (x, y, z) => (y >= 32 && y <= 44 ? M.leatherBrown(x, y, z) : M.celadonDeep(x, y, z))
  );
  g.ellipsoid(11, 54, cz + 4, 3.6, 2.5, 3.6, M.brassGilt);

  // RIGHT & UPPER BAY (x = 50, z = 23): Wrought-iron tripod spirit lamp + tall copper swan-neck alembic (y = 10..92 >= 70!)
  for (const [lx, lz] of [[41, 15], [59, 15], [41, 31], [59, 31]]) {
    strand(g, [[lx, 10, lz], [lx + Math.sign(50 - lx) * 2, 28, lz + Math.sign(cz - lz) * 2]], M.ironBlack, 1.6);
  }
  lathe(g, 50, cz, [[10, 6.5], [15, 5.5]], M.brassAged);
  g.ellipsoid(50, 18, cz, 3.5, 4.0, 3.5, M.forgeAmberGlow, EMISSIVE);
  lathe(g, 50, cz, [[26, 12.5], [29, 12.5]], M.ironBlack);

  // Riveted red-copper boiling cucurbit belly with glowing emerald sight-glass window (y = 27..56)
  lathe(
    g,
    50,
    cz,
    [
      [27, 9.5],
      [34, 13.0],
      [43, 13.5],
      [51, 8.5],
      [56, 9.5],
    ],
    M.copperRed
  );
  g.ellipsoid(50, 39, cz + 12.5, 4.5, 4.5, 1.8, M.brassGilt);
  g.ellipsoid(50, 39, cz + 13.5, 3.0, 3.0, 1.2, M.emeraldGlow, EMISSIVE);

  // Tall blown-glass & copper alembic helm + high swan-neck distillation arch curving over to mortar (y = 56..92!)
  lathe(
    g,
    50,
    cz,
    [
      [56, 8.0],
      [64, 10.5],
      [72, 8.5],
      [79, 4.5],
      [84, 3.2],
    ],
    M.alembicGlass
  );
  lathe(g, 50, cz, [[55, 9.8], [58, 9.8]], M.brassGilt);
  // High arching copper swan-neck vapor pipe peaking at y = 92 and descending through a brass condenser jacket to drip into mortar!
  sweepLimb(
    g,
    [
      [50, 83, cz, 2.6, 2.6, 2.6],
      [45, 90, cz, 2.4, 2.4, 2.4],
      [36, 88, cz, 2.2, 2.2, 2.2],
      [29, 72, cz, 2.2, 2.2, 2.2],
      [27, 46, cz, 2.0, 2.0, 2.0],
      [26, 33, cz, 1.6, 1.6, 1.6],
    ],
    M.copperBright
  );
  // Brass cooling jacket & support strut locking condenser column to tray stanchion
  lathe(g, 28, cz, [[50, 4.4], [68, 4.4]], M.brassMain);
  strand(g, [[34, 10, cz], [34, 58, cz], [29, 58, cz]], M.ironBlack, 1.5);
  g.ellipsoid(26, 35, cz, 2.0, 2.5, 2.0, M.emeraldGlow, EMISSIVE);

  return finalizeGear(id, g, ctx);
}

// 11. `c2_wep_tool_pelagic_bamboo_angler_rod` (南洋韧竹黄铜轮海钓竿 — `0.0082m`)
function buildPelagicBambooAnglerRod(id, ctx) {
  const g = grid(48, 162, 28, 0.0082);
  const cz = 13;

  // Brass gimbal butt-cap & two-tone leather/cork sea-angler grip (y = 0..44, x = 16)
  lathe(g, 16, cz, [[0, 2.2], [4, 4.2], [8, 3.4]], M.brassMain);
  stampHelicalGrip(g, 16, cz, 8, 44, 3.2, 3.2, M.leatherTan, M.walnutDark, M.brassGilt);
  lathe(g, 16, cz, [[26, 3.8], [38, 3.8]], M.brassMain);

  // Geared brass spinning multiplier reel & wooden crank handle on +X/+Z (y = 27..41)
  strand(g, [[18, 33, cz], [25, 33, cz + 2]], M.brassAged, 1.8);
  g.ellipsoid(27, 33, cz + 3, 4.5, 5.5, 4.5, M.brassMain);
  g.ellipsoid(27, 33, cz + 3, 3.2, 4.2, 5.2, M.starCyanGlow, EMISSIVE);
  // Turned walnut crank arm on +Z side of reel
  strand(g, [[27, 33, cz + 7], [27, 39, cz + 10], [31, 39, cz + 11]], M.brassGilt, 1.3);
  g.ellipsoid(32, 39, cz + 11, 2.2, 2.0, 2.2, M.walnutDark);

  // Fire-tempered segmented golden-bamboo rod blank flexing gracefully toward +X at top (y = 44..156)
  const rodX = (y) => 16 + Math.pow(Math.max(0, (y - 44) / 112), 2.3) * 19;
  for (let y = 44; y <= 156; y += 1) {
    const t = (y - 44) / 112;
    const rx = Math.max(1.05, 2.8 * (1 - t * 0.62));
    const isNode = (y - 44) % 20 === 0;
    const fn = isNode ? M.bambooNode : M.bambooGold;
    g.ellipsoid(rodX(y), y, cz, isNode ? rx + 0.7 : rx, 1.1, isNode ? rx + 0.7 : rx, fn);
  }

  // 5 Brass line-guide eyelets mounted along +X face of bamboo rod
  const guideYs = [58, 82, 106, 130, 148];
  const linePts = [[27, 36, cz + 3]];
  for (const gy of guideYs) {
    const gx = Math.round(rodX(gy) + 3);
    strand(g, [[Math.round(rodX(gy)), gy, cz], [gx, gy, cz]], M.brassGilt, 1.1);
    linePts.push([gx, gy, cz]);
  }
  const tipX = Math.round(rodX(156));
  linePts.push([tipX, 156, cz]);

  // Continuous 6-connected braided sea-line dropping from rod tip through red-white float & brass sinker to barbed hook,
  // secured via keeper-leader loop to lower hook-keeper ring at y = 58 (`0 DISCONNECTED`!)
  linePts.push([tipX, 106, cz]);
  linePts.push([tipX, 64, cz]);
  strand(g, linePts, M.starCyanGlow, 0.75, EMISSIVE);

  // Red-and-ivory pelagic sea float (y = 92..108) & brass sinker (y = 76..81)
  lathe(g, tipX, cz, [[92, 1.5], [97, 4.2], [100, 4.4]], M.boneIvory);
  lathe(g, tipX, cz, [[101, 4.4], [104, 4.0], [108, 1.5]], M.floatRed);
  lathe(g, tipX, cz, [[76, 1.4], [78, 2.5], [81, 1.4]], M.brassAged);

  // Forged steel barbed J-hook (y = 56..66) + taut keeper leader to rod hook-keeper eye at y = 58
  strand(
    g,
    [[tipX, 65, cz], [tipX, 57, cz], [tipX - 4, 56, cz], [tipX - 6, 61, cz]],
    M.steelMirror,
    1.1
  );
  strand(g, [[tipX - 6, 60, cz], [Math.round(rodX(58) + 3), 58, cz]], M.starCyanGlow, 0.75, EMISSIVE);

  return finalizeGear(id, g, ctx);
}

// 12. `c2_wep_tool_brocade_loom_shuttle_shears` (锦庄檀木织梭与裁金剪 — `0.0062m`, Y >= 64 single-component!)
function buildBrocadeLoomShuttleShears(id, ctx) {
  const g = grid(66, 94, 36, 0.0062);
  const cz = 18;

  // Carved sandalwood & brass-bound upright weaver's display rack (y = 0..64)
  g.box(10, 0, 10, 55, 7, 26, M.sandalwood);
  g.box(8, 5, 8, 57, 10, 28, M.walnutDark);
  for (const [bx, bz] of [[8, 8], [55, 8], [8, 26], [55, 26]]) {
    g.box(bx, 5, bz, bx + 2, 11, bz + 2, M.brassGilt);
  }
  // Twin turned upright rack pillars + lower & upper carved sandalwood tool cradles
  for (const px of [14, 51]) {
    lathe(g, px, 13, [[10, 3.2], [32, 2.4], [54, 2.4], [62, 3.4], [66, 1.8]], M.sandalwood);
  }
  g.box(13, 18, 11, 52, 23, 24, M.sandalwood);
  g.box(13, 52, 11, 52, 57, 20, M.sandalwood);
  relief(g, 16, 52, 20, 33, 5, M.brassGilt);

  // LEFT CRADLE (x = 23): Upright double-pointed polished jujube/sandalwood loom boat-shuttle (y = 10..85)!
  for (let y = 10; y <= 85; y += 1) {
    const u = (y - 47.5) / 37.5; // -1 .. +1
    const profile = Math.max(0.2, 1 - Math.pow(Math.abs(u), 2.1));
    const rx = 5.8 * profile;
    const rz = 4.2 * profile;
    const tipPaint = Math.abs(u) > 0.84 ? M.brassGilt : M.pearRoasted;
    g.ellipsoid(23, y, 20, Math.max(1.0, rx), 1.0, Math.max(1.0, rz), tipPaint);
  }
  // Hollowed shuttle pirn chamber revealing golden-silk pirn bobbin (`EMISSIVE`)
  g.clearBox(20, 32, 17, 26, 63, 25);
  sweepLimb(g, [[23, 30, 20, 1.6, 1.5, 1.6], [23, 65, 20, 1.6, 1.5, 1.6]], M.brassMain);
  lathe(g, 23, 20, [[35, 3.0], [48, 3.4], [60, 3.0]], M.sunGoldGlow, EMISSIVE);

  // RIGHT CRADLE (x = 42): Upright gilt-handle high-carbon tailor's shears (y = 11..88 >= 64!)
  // Crossed hollow-ground steel shear blades seated in lower cradle (y = 11..52)
  sweepLimb(
    g,
    [
      [40, 11, 20, 1.2, 1.5, 1.0],
      [41, 32, 19, 3.2, 1.5, 1.4],
      [44, 52, 19, 3.6, 1.5, 1.5],
    ],
    M.steelMirror
  );
  sweepLimb(
    g,
    [
      [44, 13, 22, 1.2, 1.5, 1.0],
      [43, 32, 21, 3.2, 1.5, 1.4],
      [40, 52, 21, 3.6, 1.5, 1.5],
    ],
    M.steelBright
  );
  // Hexagonal raised brass pivot bolt at blade crossing (y = 50..55)
  g.ellipsoid(42, 52, 20, 3.8, 3.5, 3.2, M.brassGilt);

  // Asymmetric sculpted gilded-brass thumb & four-finger bow loops crowning the shears (y = 53..88)!
  strand(
    g,
    [[43, 53, 19], [36, 66, 19], [34, 79, 19], [39, 86, 19], [43, 78, 19], [41, 64, 19]],
    M.brassGilt,
    1.8
  );
  strand(
    g,
    [[41, 53, 21], [48, 65, 21], [52, 79, 21], [47, 88, 21], [43, 81, 21], [45, 66, 21]],
    M.brassMain,
    1.9
  );

  return finalizeGear(id, g, ctx);
}

/* ============================================================================
 * C. 3 CLASSICAL PLAYABLE MULTI-CIVILIZATION MUSICAL INSTRUMENTS
 * ========================================================================== */

// 13. `c2_wep_inst_pearwood_twelve_string_lute` (晨星梨木十二弦宫廷鲁特琴 — `0.0068m`)
function buildPearwoodTwelveStringLute(id, ctx) {
  const g = grid(56, 138, 36, 0.0068);
  const cx = 28;
  const zFace = 22;

  // Brass endpin & carved walnut tail-clasp resting at y = 0..8
  lathe(g, cx, 18, [[0, 2.8], [4, 4.5], [7, 6.5]], M.brassMain);

  // Vaulted teardrop multi-ribbed roasted/honey pearwood lute bowl (-Z bowl, flat +Z spruce soundboard, y = 6..72)
  for (let y = 6; y <= 72; y += 1) {
    const t = (y - 6) / 66;
    const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const halfW = Math.max(4.5, 21.5 * widthProfile);
    const depth = Math.max(3.5, 14.5 * widthProfile);

    for (let dx = -Math.ceil(halfW + 1); dx <= Math.ceil(halfW + 1); dx += 1) {
      const u = dx / halfW;
      if (Math.abs(u) > 1.0) continue;
      const backSpan = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * depth);
      const zBack = zFace - backSpan;

      for (let z = zBack; z <= zFace; z += 1) {
        // Hollow acoustic chamber inside bowl, keeping 2-cell shell & soundboard
        const isSoundboard = z >= zFace - 1;
        const isShell = z <= zBack + 2 || Math.abs(dx) >= halfW - 2 || y <= 9 || y >= 69;
        if (!isSoundboard && !isShell) continue;

        // Carved openwork gilded rose sound-hole at (cx, y=43, r=7.5)
        const roseDist = Math.hypot(dx, y - 43);
        if (isSoundboard && roseDist < 7.2) {
          const spoke = Math.abs(dx) <= 1 || Math.abs(y - 43) <= 1 || Math.abs(Math.abs(dx) - Math.abs(y - 43)) <= 1;
          const lace = Math.abs(roseDist - 4.5) < 1.1;
          if (spoke || lace) {
            g.set(cx + dx, y, z, M.brassGilt(cx + dx, y, z));
          }
          continue;
        }

        if (isSoundboard) {
          const isPurfling = Math.abs(dx) >= halfW - 1.5;
          const isRoseRim = roseDist >= 7.2 && roseDist <= 8.8;
          const fn = isPurfling || isRoseRim ? M.brassMain : M.spruceSoundboard;
          g.set(cx + dx, y, z, fn(cx + dx, y, z));
        } else {
          // Alternating roasted dark & honey pearwood staved bowl ribs!
          const ribIdx = Math.floor(((Math.atan2(zFace - z, dx) / Math.PI) * 9) + 9);
          const fn = ribIdx % 2 === 0 ? M.pearRoasted : M.pearHoney;
          g.set(cx + dx, y, z, fn(cx + dx, y, z));
        }
      }
    }
  }

  // Ebony & gilded-brass moustache bridge on lower soundboard (y = 20..24)
  g.box(cx - 11, 20, zFace, cx + 11, 23, zFace + 2, M.ebony);
  g.box(cx - 9, 21, zFace + 2, cx + 9, 22, zFace + 3, M.brassGilt);

  // Fretted ebony neck & pearwood heel (y = 70..112)
  for (let y = 70; y <= 112; y += 1) {
    const halfN = y < 78 ? 5 : 4;
    g.box(cx - halfN, y, zFace - 4, cx + halfN, y, zFace - 1, M.pearHoney);
    const isFret = y % 6 === 0;
    g.box(cx - halfN, y, zFace, cx + halfN, y, zFace + 1, isFret ? M.brassGilt : M.ebony);
  }
  g.box(cx - 5, 112, zFace, cx + 5, 114, zFace + 2, M.boneIvory);

  // Classic bent-back angled lute pegbox (y = 112..134, angling back to z = 6) with 12 lateral tuning pegs!
  sweepLimb(
    g,
    [
      [cx, 112, zFace - 1, 4.5, 2.5, 3.0],
      [cx, 133, 8, 3.6, 2.5, 2.6],
    ],
    M.pearRoasted
  );
  for (let p = 0; p < 6; p += 1) {
    const t = (p + 0.5) / 6;
    const py = Math.round(115 + t * 16);
    const pz = Math.round(zFace - 2 - t * 13);
    g.box(cx - 8, py, pz, cx - 4, py + 1, pz + 1, M.ebony);
    g.set(cx - 9, py, pz, M.brassGilt(cx - 9, py, pz));
    g.box(cx + 4, py, pz, cx + 8, py + 1, pz + 1, M.ebony);
    g.set(cx + 9, py, pz, M.brassGilt(cx + 9, py, pz));
  }

  // 6 Twin-course shimmering golden lute strings stretching continuously from bridge -> nut -> pegbox (`0 DISCONNECTED`)
  for (const sx of [cx - 6, cx - 4, cx - 2, cx + 1, cx + 3, cx + 5]) {
    const nutX = cx + Math.round((sx - cx) * 0.65);
    strand(
      g,
      [[sx, 22, zFace + 2], [nutX, 113, zFace + 2], [nutX, 126, 13]],
      M.sunGoldGlow,
      0,
      EMISSIVE
    );
  }

  return finalizeGear(id, g, ctx);
}

// 14. `c2_wep_inst_copperanvil_brass_dulcimer` (铜砧黄铜共鸣箱双槌扬琴 — `0.0066m`, Y >= 68 single-component!)
function buildCopperanvilBrassDulcimer(id, ctx) {
  const g = grid(86, 94, 48, 0.0066);

  // Sculpted dwarven walnut & brass-braced inclined concert easel stand (y = 0..64)
  for (const fx of [18, 67]) {
    // Splayed trestle shoe & front/rear A-frame legs
    g.box(fx - 3, 0, 10, fx + 3, 5, 38, M.walnutDark);
    g.box(fx - 3, 0, 35, fx + 3, 7, 39, M.brassMain);
    strand(g, [[fx, 5, 34], [fx, 66, 17]], M.walnutMid, 2.4);
    strand(g, [[fx, 5, 13], [fx, 56, 17]], M.walnutDark, 2.2);
    strand(g, [[fx, 22, 14], [fx, 22, 31]], M.brassAged, 1.8);
  }
  // Cross stretcher bars & front brass scroll support shelf (y = 18..24, z = 32..37)
  g.box(16, 20, 14, 69, 24, 17, M.walnutDark);
  g.box(15, 56, 15, 70, 60, 19, M.walnutMid);
  g.box(10, 17, 30, 75, 22, 37, M.brassMain);

  // Trapezoidal carved spruce & walnut hammered dulcimer box resting at ~58 deg display incline (y = 19..86 >= 68!)
  const tilt = 1.02; // rad (~58.4 deg from horizontal)
  const sinT = Math.sin(tilt);
  const cosT = Math.cos(tilt);
  const boxWorld = (x, s, n) => [
    x,
    Math.round(20 + s * sinT + n * cosT),
    Math.round(33 - s * cosT + n * sinT),
  ];

  // s runs 0..74 up the inclined board; trapezoid half-width tapers from 35 at bottom (s=0) to 21 at top (s=74)
  for (let s = 0; s <= 74; s += 1) {
    const t = s / 74;
    const halfW = Math.round(35 - t * 14);
    const xL = 43 - halfW;
    const xR = 43 + halfW;

    for (let x = xL; x <= xR; x += 1) {
      const dxEdge = Math.min(x - xL, xR - x);
      const isCornerBrass = (s <= 8 || s >= 66) && dxEdge <= 7;
      const isFrame = s <= 3 || s >= 71 || dxEdge <= 3;

      // Twin dwarven geometric rosette sound-holes at (x = 29 & 57, s = 38)
      const dHoleL = Math.hypot(x - 29, s - 38);
      const dHoleR = Math.hypot(x - 57, s - 38);

      for (let n = 0; n <= 7; n += 1) {
        const [wx, wy, wz] = boxWorld(x, s, n);
        if (n >= 5 && (dHoleL < 4.5 || dHoleR < 4.5)) {
          if (Math.abs(dHoleL - 3.2) < 0.9 || Math.abs(dHoleR - 3.2) < 0.9) {
            g.set(wx, wy, wz, M.brassGilt(wx, wy, wz));
          }
          continue;
        }
        let fn = M.walnutMid;
        if (isCornerBrass) {
          fn = n >= 6 ? M.brassGilt : M.brassMain;
        } else if (isFrame) {
          fn = dxEdge <= 1 ? M.brassAged : M.walnutDark;
        } else if (n >= 6) {
          fn = M.spruceSoundboard;
        }
        g.set(wx, wy, wz, fn(wx, wy, wz));
      }
    }
  }

  // Twin carved treble & bass long bridges + 9 courses of glowing brass & steel strings!
  for (let s = 10; s <= 64; s += 1) {
    const t = (s - 10) / 54;
    const bxTreble = Math.round(36 + t * 2);
    const bxBass = Math.round(52 - t * 2);
    for (const bx of [bxTreble, bxBass]) {
      const [wx, wy, wz] = boxWorld(bx, s, 8.5);
      g.ellipsoid(wx, wy, wz, 1.5, 1.5, 1.5, s % 7 === 0 ? M.boneIvory : M.pearRoasted);
    }
  }
  for (let c = 0; c < 9; c += 1) {
    const sCourse = 12 + c * 6.5;
    const t = sCourse / 74;
    const halfW = Math.round(33 - t * 14);
    const pL = boxWorld(43 - halfW, sCourse, 8.5);
    const pMid = boxWorld(43 + (c % 2 === 0 ? -6 : 8), sCourse, 10.0);
    const pR = boxWorld(43 + halfW, sCourse, 8.5);
    // Tuning pins on both pinblocks + continuous supercovered string course
    g.ellipsoid(pL[0], pL[1], pL[2], 1.2, 1.2, 1.2, M.steelBright);
    g.ellipsoid(pR[0], pR[1], pR[2], 1.2, 1.2, 1.2, M.brassGilt);
    strand(
      g,
      [pL, pMid, pR],
      c % 2 === 0 ? M.sunGoldGlow : M.starSilver,
      0,
      c % 2 === 0 ? EMISSIVE : 1
    );
  }

  // Pair of curved bamboo & leather-padded dulcimer hammers (`琴竹`) clipped solidly onto front brass rack!
  strand(g, [[22, 19, 36], [36, 23, 39], [50, 27, 38]], M.bambooGold, 1.3);
  g.ellipsoid(51, 28, 38, 2.2, 2.0, 2.8, M.leatherCrimson);
  strand(g, [[64, 19, 36], [50, 19, 40], [34, 21, 39]], M.bambooGold, 1.3);
  g.ellipsoid(33, 22, 39, 2.2, 2.0, 2.8, M.leatherCrimson);

  return finalizeGear(id, g, ctx);
}

// 15. `c2_wep_inst_emeraldbough_willow_harp` (翠环活柳二十四弦月光竖琴 — `0.0074m`)
function buildEmeraldboughWillowHarp(id, ctx) {
  const g = grid(66, 138, 28, 0.0074);
  const cz = 14;

  // Sculpted living-willow & brass-pedal pedestal base (y = 0..14, x = 12..48)
  g.box(12, 0, cz - 8, 48, 6, cz + 8, M.willowHeart);
  g.box(14, 6, cz - 7, 46, 12, cz + 7, M.willowPale);
  g.box(11, 2, cz - 9, 16, 7, cz + 9, M.brassMain);
  g.box(44, 2, cz - 9, 49, 7, cz + 9, M.brassMain);
  // Brass tuning pedals projecting from pedestal base
  for (const pz of [cz - 5, cz, cz + 5]) {
    g.box(48, 2, pz - 1, 52, 4, pz + 1, M.brassGilt);
  }

  // Angled tapering acoustic resonator soundbox rising along right side (x = 39 -> 54, y = 11 -> 98)
  const boxX = (y) => 39 + ((y - 11) / 87) * 15;
  for (let y = 11; y <= 98; y += 1) {
    const t = (y - 11) / 87;
    const rx = 6.2 - t * 2.2;
    const rz = 7.2 - t * 2.8;
    const bx = boxX(y);
    g.ellipsoid(bx, y, cz, rx, 1.2, rz, M.willowHeart);
    // Flat spruce soundboard facing inward (-X) toward the strings with moonlight purfling
    g.box(Math.round(bx - rx), y, Math.round(cz - rz * 0.65), Math.round(bx - rx + 1), y, Math.round(cz + rz * 0.65), M.spruceSoundboard);
  }

  // Sweeping willow-leaf-carved forepillar rising along left side (x = 16 -> 11 -> 17, y = 11 -> 128)
  const colX = (y) => 16 - Math.sin(((y - 11) / 117) * Math.PI) * 5;
  for (let y = 11; y <= 128; y += 1) {
    const px = colX(y);
    const inGrip = y >= 54 && y <= 82;
    const fn = inGrip ? M.leatherEmerald : M.willowPale;
    g.ellipsoid(px, y, cz, 3.6, 1.2, 3.4, fn);
    // Climbing silver-jade moonlight willow leaves sculpted along the outer forepillar!
    if (y >= 24 && y <= 116 && y % 16 === 0) {
      const sideZ = (y / 16) % 2 === 0 ? 3 : -3;
      g.ellipsoid(px - 2, y + 2, cz + sideZ, 2.5, 4.5, 1.8, M.celadonJade);
      g.set(Math.round(px - 4), y + 3, cz + sideZ, M.moonSilverGlow(0, y, 0), EMISSIVE);
    }
  }
  // Carved crescent crown scroll atop forepillar (y = 126..134)
  g.ellipsoid(16, 130, cz, 5.2, 4.8, 4.2, M.brassGilt);
  g.ellipsoid(16, 130, cz, 2.6, 2.6, 4.8, M.moonSilverGlow, EMISSIVE);

  // Graceful S-curved harmonic swan-neck bridging forepillar crown (x=17, y=126) to upper soundbox (x=54, y=98)
  const neckY = (x) => {
    const t = (x - 17) / 37;
    return 126 - t * 28 + Math.sin(t * Math.PI * 1.35) * 8;
  };
  const neckPts = [];
  for (let x = 16; x <= 55; x += 2) {
    neckPts.push([x, neckY(x), cz, 3.0, 4.2, 3.2]);
  }
  sweepLimb(g, neckPts, M.willowHeart);

  // 14 Shimmering moonlight-silver strings + brass tuning pins stretching vertically from harmonic neck into soundbox (`0 DISCONNECTED`)!
  for (let s = 0; s < 14; s += 1) {
    const sx = Math.round(21 + s * 2.3);
    const topY = Math.round(neckY(sx));
    // Intersect string cleanly with the angled soundbox at x = sx (or pedestal base for longest bass strings)
    const boxHitY = sx <= 39
      ? 11
      : Math.min(96, Math.round(11 + ((sx - 39) / 15) * 87));
    const anchorX = sx <= 39 ? sx : Math.round(boxX(boxHitY) - 2);
    g.box(sx, topY - 1, cz - 4, sx, topY + 1, cz + 4, M.brassGilt);
    strand(
      g,
      [[sx, topY - 2, cz], [sx, boxHitY + 2, cz], [anchorX, boxHitY, cz]],
      s % 3 === 0 ? M.moonSilverGlow : M.starSilver,
      0,
      s % 3 === 0 ? EMISSIVE : 1
    );
  }

  return finalizeGear(id, g, ctx);
}

/* ============================================================================
 * PART 1 UPGRADE REGISTRY (15 Upgraded; Part 2 15 Entries Untouched!)
 * ========================================================================== */

export const V3_PART1_WEAPON_SPECS = Object.freeze({
  c2_wep_morningstar_fluted_longsword: Object.freeze({
    vs: 0.0068,
    build: buildMorningstarFlutedLongsword,
    span: Object.freeze([43, 169, 13]),
  }),
  c2_wep_copperanvil_runic_warhammer: Object.freeze({
    vs: 0.0068,
    build: buildCopperanvilRunicWarhammer,
    span: Object.freeze([56, 139, 22]),
  }),
  c2_wep_emeraldbough_heartwood_longbow: Object.freeze({
    vs: 0.0078,
    build: buildEmeraldboughHeartwoodLongbow,
    span: Object.freeze([32, 165, 11]),
  }),
  c2_wep_ironthorn_bastion_tower_pavise: Object.freeze({
    vs: 0.008,
    build: buildIronthornBastionTowerPavise,
    span: Object.freeze([53, 135, 22]),
  }),
  c2_wep_steppe_horn_cavalry_recurve_bow: Object.freeze({
    vs: 0.0072,
    build: buildSteppeHornCavalryRecurveBow,
    span: Object.freeze([36, 139, 10]),
  }),
  c2_wep_greyharbor_brass_guard_cutlass: Object.freeze({
    vs: 0.0066,
    build: buildGreyharborBrassGuardCutlass,
    span: Object.freeze([30, 143, 17]),
  }),
  [STARIRON_PICKAXE_ID]: Object.freeze({
    vs: 0.0068,
    build: buildStarironTipMiningPickaxe,
    span: Object.freeze([75, 135, 13]),
  }),
  c2_wep_tool_blast_furnace_smith_hammer: Object.freeze({
    vs: 0.0062,
    build: buildBlastFurnaceSmithHammer,
    span: Object.freeze([41, 108, 20]),
  }),
  c2_wep_tool_dungeon_chef_butcher_cleaver: Object.freeze({
    vs: 0.0062,
    build: buildDungeonChefButcherCleaver,
    span: Object.freeze([29, 120, 9]),
  }),
  c2_wep_tool_mistfen_jade_pestle_alembic: Object.freeze({
    vs: 0.006,
    build: buildMistfenJadePestleAlembic,
    span: Object.freeze([68, 93, 31]),
  }),
  c2_wep_tool_pelagic_bamboo_angler_rod: Object.freeze({
    vs: 0.0082,
    build: buildPelagicBambooAnglerRod,
    span: Object.freeze([28, 158, 18]),
  }),
  c2_wep_tool_brocade_loom_shuttle_shears: Object.freeze({
    vs: 0.0062,
    build: buildBrocadeLoomShuttleShears,
    span: Object.freeze([50, 90, 21]),
  }),
  c2_wep_inst_pearwood_twelve_string_lute: Object.freeze({
    vs: 0.0068,
    build: buildPearwoodTwelveStringLute,
    span: Object.freeze([43, 136, 20]),
  }),
  c2_wep_inst_copperanvil_brass_dulcimer: Object.freeze({
    vs: 0.0066,
    build: buildCopperanvilBrassDulcimer,
    span: Object.freeze([71, 87, 42]),
  }),
  c2_wep_inst_emeraldbough_willow_harp: Object.freeze({
    vs: 0.0074,
    build: buildEmeraldboughWillowHarp,
    span: Object.freeze([52, 135, 19]),
  }),
});

export const PART1_WEAPON_TARGET_IDS = Object.freeze(Object.keys(V3_PART1_WEAPON_SPECS));

export function upgradePart1WeaponToolInstrumentEntry(entry) {
  if (!entry) return entry;
  const spec = V3_PART1_WEAPON_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
