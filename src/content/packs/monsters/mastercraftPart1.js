/**
 * @file src/content/packs/monsters/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 09 (Carbon-03) full-pack V3 Mastercraft builders for
 * `pack_c2_monsters_isekai_ecology` (14 / 14 entries -> 100% V3 closure):
 *   - 10 Articulated Isekai Labyrinth Ecology Monsters (`04_SKILL`, 5-clip motion)
 *   - 4 Articulated Abyssal & Overworld Colossus Bosses (`04_SKILL`, <= 320,000v, <= 36 DC)
 */

import { paint, strand, upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';

/* ==========================================================================
 * SHARED DIRECTIONAL SURFACE PALETTES (100% NON-SMOOTH MICRO-VOXEL)
 * ========================================================================== */

// Metals, armor, bronze, gold & iron
const gothicSilver = paint('metal', 0xbcc8d6);
const darkSteel = paint('metal', 0x4b5563);
const abyssIron = paint('metal', 0x262d38);
const gildedGold = paint('metal', 0xe5a922);
const brightBrass = paint('metal', 0xf6c94c);
const antiqueBronze = paint('metal', 0x9c6228);
const verdigrisPatina = paint('ashlar', 0x2a9d8f);
const deepVerdigris = paint('ashlar', 0x165b56);

// Stone, basalt, oak & bone
const belfryGranite = paint('ashlar', 0x6e6a66);
const darkSlate = paint('ashlar', 0x3e3b39);
const mossyStone = paint('fur', 0x4f772d);
const basaltBlack = paint('ashlar', 0x231f20);
const camphorOak = paint('timber', 0x633d22);
const darkOak = paint('timber', 0x3f2513);
const paleBone = paint('plaster', 0xe6e1d3);
const agedIvory = paint('plaster', 0xcfc5ad);

// Organic scales, hides, plumage, roots & fungi
const soulViolet = paint('glaze', 0x9d4edd);
const soulMagenta = paint('glaze', 0xe0aaff);
const molluskCoral = paint('glaze', 0xf46036);

const rootOchre = paint('timber', 0xb86b28);
const rootUmber = paint('timber', 0x7c4218);
const lushLeaf = paint('scale', 0x2d9c42);
const limeLeaf = paint('scale', 0x7ae548);
const toxicViolet = paint('silk', 0x8b2fc9);

const cockatriceCrimson = paint('feather', 0xc91e2c);
const cockatricePlum = paint('feather', 0x5e2750);
const serpentEmerald = paint('scale', 0x1f7a3f);
const serpentLime = paint('scale', 0x6ede55);
const raptorTalon = paint('scale', 0xd98a1e);

const mimicScarlet = paint('scale', 0xc82333);
const mimicOrange = paint('glaze', 0xf06543);

const amberHoney = paint('glaze', 0xf59e0b);
const amberGold = paint('glaze', 0xfcd34d);
const amberDeep = paint('glaze', 0xb45309);

const myconidIvory = paint('plaster', 0xede9df);
const myconidIndigo = paint('scale', 0x233876);
const myconidViolet = paint('silk', 0x5b3fa8);
const sporeCyan = paint('glaze', 0x22d3ee);
const sporeIce = paint('glaze', 0xa5f3fc);

const glacierBlue = paint('scale', 0x0369a1);
const frostAzure = paint('scale', 0x0ea5e9);
const rimeWhite = paint('plaster', 0xe0f2fe);
const crystalIce = paint('glaze', 0x7dd3fc);

const magmaCrimson = paint('scale', 0x8c1d18);
const moltenOrange = paint('glaze', 0xf97316);
const blazingYellow = paint('glaze', 0xfef08a);

const rocCrimson = paint('feather', 0x7f1d1d);
const rocCharcoal = paint('feather', 0x2d333b);
const rocAshRuff = paint('fur', 0xcbc5b9);

const behemothShag = paint('fur', 0x475569);
const frostIron = paint('metal', 0x334155);

const hydraAbyssGreen = paint('scale', 0x134e4a);
const hydraTeal = paint('scale', 0x0f766e);
const hydraVenomPurple = paint('scale', 0x581c87);
const hydraAcidLime = paint('glaze', 0xa3e635);

/* ==========================================================================
 * RIGGING & CONNECTEDNESS HELPERS
 * ========================================================================== */

function addBone(boneFn, name, parent, origin, dims, anchor, sculptFn) {
  boneFn(name, parent, origin, dims, anchor, (g, ax, ay, az) => {
    sculptFn(g, ax, ay, az);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });
}

function finalizeRig(completeFn) {
  const h = completeFn();
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

import { axialProfile } from '../../../core/creature_motion/AnatomyLoft.js';

// Oral cavity & dressed block-quantized boss surface helpers (W05 V3.2 upgrade)
const pharynxDark = paint('glaze', 0x3b1018);
const palateCrimson = paint('glaze', 0x992638);
const tongueRose = paint('glaze', 0xd1495b);
const frostPalate = paint('glaze', 0x1d4e6e);
const frostPharynx = paint('glaze', 0x0d2538);

function dressedBoss(fn, qx = 6, qy = 4, qz = 6) {
  return (x, y, z) =>
    fn(Math.floor(x / qx) * qx, Math.floor(y / qy) * qy, Math.floor(z / qz) * qz);
}

function stampFourFoldWingPair(bone, {
  parent = 'torso',
  cuts,
  ridgeY,
  leadZ,
  chordAt,
  sparPaint,
  covertPaint,
  membranePaint,
  clawPaint = null,
  thickness = 2,
}) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let idx = 0; idx < 4; idx += 1) {
      const u0 = cuts[idx];
      const u1 = cuts[idx + 1];
      const bName = `wing_${side}_${names[idx]}`;
      const pName = idx === 0 ? parent : `wing_${side}_${names[idx - 1]}`;
      const piv = [s * u0, ridgeY(u0), leadZ(u0)];

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (let u = Math.max(0, u0 - 3); u <= u1 + 3; u += 1) {
        const y = ridgeY(u);
        const zf = leadZ(u);
        const ch = chordAt(u, idx);
        minX = Math.min(minX, s * u - 4, s * u + 4);
        maxX = Math.max(maxX, s * u - 4, s * u + 4);
        minY = Math.min(minY, y - 10);
        maxY = Math.max(maxY, y + 10);
        minZ = Math.min(minZ, zf - ch - 4);
        maxZ = Math.max(maxZ, zf + 8);
      }
      const lo = [Math.floor(minX), Math.floor(minY), Math.floor(minZ)];
      const hi = [Math.ceil(maxX), Math.ceil(maxY), Math.ceil(maxZ)];
      const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
      const anchor = [piv[0] - lo[0], piv[1] - lo[1], piv[2] - lo[2]];

      addBone(bone, bName, pName, piv, dims, anchor, (g, ax, ay, az) => {
        const toL = (wx, wy, wz) => [wx - piv[0] + ax, wy - piv[1] + ay, wz - piv[2] + az];
        // Overlapping spherical hinge socket at joint pivot prevents gap-tearing under concertina fold
        g.ellipsoid(ax, ay, az, 3.2 - idx * 0.3, 2.8 - idx * 0.25, 3.2 - idx * 0.3, sparPaint);
        const pEnd = toL(s * u1, ridgeY(u1), leadZ(u1));
        strand(g, [[ax, ay, az], pEnd], sparPaint, Math.max(1.4, 2.7 - idx * 0.35));

        if (clawPaint && idx === 2) {
          const cTip = toL(s * (u0 + 3), ridgeY(u0) + 5, leadZ(u0) + 5);
          strand(g, [[ax, ay, az], cTip], clawPaint, 1.3);
        }

        for (let u = Math.max(1, u0 - 1); u <= u1; u += 1) {
          const along = (u - u0) / Math.max(1, u1 - u0);
          const ch = chordAt(u, idx);
          const topY = ridgeY(u);
          const frontZ = leadZ(u);
          let prevY = topY;
          for (let dz = 0; dz <= ch; dz += 1) {
            const frac = dz / Math.max(1, ch);
            const camber = Math.sin(Math.PI * along) * (2.5 * frac + 1.5 * Math.sin(Math.PI * frac));
            const curY = Math.round(topY - camber);
            const [lx, ly, lz] = toL(s * u, curY, frontZ - dz);
            const yLo = Math.min(prevY - piv[1] + ay, ly) - (thickness > 1 ? 1 : 0);
            const yHi = Math.max(prevY - piv[1] + ay, ly);
            const col = dz <= Math.max(3, Math.round(ch * 0.28)) ? covertPaint : membranePaint;
            g.box(lx, yLo, lz, lx, yHi, lz, col);
            prevY = curY;
          }
        }
      });
    }
  }
}

function loftWorldIntoGrid(g, piv, ax, ay, az, sections, zStart, zEnd, shadeFn) {
  for (let wz = zStart; wz <= zEnd; wz += 1) {
    const [cy, rx, ry] = sections(wz);
    const maxX = Math.floor(rx);
    for (let wx = -maxX; wx <= maxX; wx += 1) {
      const ratioX = rx > 0 ? wx / rx : 0;
      const dy = ry * Math.sqrt(Math.max(0, 1 - ratioX * ratioX));
      const y0 = Math.ceil(cy - dy);
      const y1 = Math.floor(cy + dy);
      for (let wy = y0; wy <= y1; wy += 1) {
        const vNorm = ry > 0 ? (wy - cy) / ry : 0;
        const col = shadeFn(wx, wy, wz, vNorm, ratioX);
        if (col != null) {
          const lx = wx - piv[0] + ax;
          const ly = wy - piv[1] + ay;
          const lz = wz - piv[2] + az;
          g.set(lx, ly, lz, typeof col === 'function' ? col(lx, ly, lz) : col);
        }
      }
    }
  }
}

/* ==========================================================================
 * GROUP A: 10 ISEKAI LABYRINTH ECOLOGY MONSTERS
 * ========================================================================== */

/**
 * 1. 群体寄生活动板甲 (`c2_mon_colonial_living_plate_armor`, `biped` 17 bones `roar`, vs = 0.016m)
 * Gothic fluted silver plate knight with glowing violet soulfire & colonial mollusk tendrils in gaps,
 * articulated visored greathelm, ornate pauldrons, heraldic tower-shield & broadsword.
 */
const W13_PLATE_ARMOR_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.05,
  sway: 0.042,
  lateral: 0.016,
  counter: 0.085,
  tailLag: 0.42,
  crestLag: 0.28,
  breathHz: 0.32,
  breath: 0.01,
  curiosity: 0.14,
  idle: 'guard',
  windup: 0.48,
  strike: 0.2,
  recovery: 0.54,
});

const W13_PLATE_ARMOR_ACTIONS = Object.freeze([
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildColonialLivingPlateArmor(id, ctx) {
  const vs = 0.016;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    motionProfile: W13_PLATE_ARMOR_MOTION_PROFILE,
    availableActions: W13_PLATE_ARMOR_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 0.85 + 0.18 * Math.sin(t * 5);
        if (n.name === 'arm_L_upper') n.rotation.y += 0.35;
      } else if (clip === 'attack') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 1.05 * Math.sin(t * 5);
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.45;
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Pelvis & gothic fauld tassets + symbiotic soulfire/mollusk tendrils
  addBone(bone, 'pelvis', 'root', [0, 48, 0], [34, 22, 26], [17, 10, 13], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 11, 6, 8, darkSteel);
    g.ellipsoid(ax, ay + 4, az, 9, 5, 7, (x, y, z) => ((x + z) % 3 === 0 ? soulViolet(x, y, z) : molluskCoral(x, y, z)));
    // Fluted tasset skirts left/right
    for (const s of [-1, 1]) {
      g.box(ax + s * 6 - 4, ay - 6, az - 6, ax + s * 6 + 4, ay + 1, az + 6, gothicSilver);
      g.box(ax + s * 6 - 3, ay - 7, az + 5, ax + s * 6 + 3, ay - 5, az + 7, gildedGold);
    }
  });

  // Torso: Gothic fluted cuirass with glowing purple soulfire & colonial mollusk seams
  addBone(bone, 'torso', 'pelvis', [0, 54, 0], [42, 34, 30], [21, 5, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 3, az, 10, 6, 8, soulViolet);
    g.ellipsoid(ax, ay + 12, az + 1, 14, 11, 10, (x, y, z) =>
      Math.abs(x - ax) <= 1 && z > az + 6
        ? gildedGold(x, y, z)
        : (x + y) % 5 === 0
          ? darkSteel(x, y, z)
          : gothicSilver(x, y, z)
    );
    // Symbiotic colonial tendrils emerging from rib/waist cuirass gaps
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 8, ay + 5, az + 6], [ax + s * 12, ay + 2, az + 9]], molluskCoral, 1.4);
      strand(g, [[ax + s * 7, ay + 8, az - 6], [ax + s * 11, ay + 5, az - 9]], soulMagenta, 1.3);
    }
    // Gorget collar rim
    g.ellipsoid(ax, ay + 22, az, 10, 4, 8, gildedGold);
  });

  addBone(bone, 'neck_0', 'torso', [0, 77, 0], [20, 14, 20], [10, 4, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 3, az, 6, 5, 6, (x, y, z) => (y % 2 === 0 ? soulViolet(x, y, z) : molluskCoral(x, y, z)));
  });

  // Head: Gothic sallet/greathelm with crest plume & glowing violet visor eye-slits
  addBone(bone, 'head', 'neck_0', [0, 83, 0], [30, 34, 34], [15, 5, 16], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 8, az + 1, 9, 10, 10, gothicSilver);
    // Brow visor plate & glowing violet soulfire slit
    g.box(ax - 7, ay + 7, az + 8, ax + 7, ay + 11, az + 12, darkSteel);
    g.box(ax - 5, ay + 7, az + 12, ax + 5, ay + 8, az + 12, soulMagenta);
    g.box(ax - 1, ay + 6, az + 11, ax + 1, ay + 14, az + 13, gildedGold);
    // Sweeping crimson-violet crest plume
    strand(
      g,
      [
        [ax, ay + 16, az + 4],
        [ax, ay + 24, az - 2],
        [ax, ay + 19, az - 12],
        [ax, ay + 10, az - 14],
      ],
      cockatriceCrimson,
      2.6
    );
  });

  // Jaw: Articulated lower bevor/chin visor with ball-socket overlap + closed dark helm throat + peeking colonial tendrils
  addBone(bone, 'jaw', 'head', [0, 85, 4], [22, 14, 22], [11, 6, 6], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 5.2, 3.8, 4.4, abyssIron);
    g.box(ax - 6, ay - 3, az, ax + 6, ay + 2, az + 8, gothicSilver);
    g.box(ax - 4, ay - 1, az + 7, ax + 4, ay + 1, az + 9, gildedGold);
    g.ellipsoid(ax, ay + 1, az + 3, 3.2, 2.2, 3.0, soulMagenta);
    strand(g, [[ax - 3, ay + 1, az + 5], [ax - 5, ay - 3, az + 10]], soulViolet, 1.2);
    strand(g, [[ax + 3, ay + 1, az + 5], [ax + 5, ay - 3, az + 10]], molluskCoral, 1.2);
  });

  // Ear_L / Ear_R: Fluted gothic winged helm side-fin ornaments
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 8, 91, 0], [16, 20, 18], [s < 0 ? 12 : 3, 5, 9], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 6, ay + 9, az - 5]], gildedGold, 1.8);
      g.box(ax + (s < 0 ? -5 : 1), ay + 2, az - 4, ax + (s < 0 ? -1 : 5), ay + 11, az - 1, gothicSilver);
    });
  }

  // Arms: Gothic tiered pauldrons + Left Tower Shield + Right Broadsword
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 15, 72, 0], [24, 30, 24], [s < 0 ? 17 : 6, 20, 12], (g, ax, ay, az) => {
      // Tiered gothic pauldron with gilded trim
      g.ellipsoid(ax + s * 2, ay + 1, az, 7, 6, 7, gothicSilver);
      g.box(ax + (s < 0 ? -8 : 1), ay - 2, az - 6, ax + (s < 0 ? -1 : 8), ay, az + 6, gildedGold);
      strand(g, [[ax, ay, az], [ax + s * 3, ay - 15, az + 2]], darkSteel, 3.4);
      g.ellipsoid(ax + s * 3, ay - 9, az + 1, 3.8, 2.5, 3.8, soulViolet);
    });

    if (s < 0) {
      // Left gauntlet + large gothic heraldic heater shield
      addBone(bone, 'arm_L_lower', 'arm_L_upper', [-18, 57, 2], [28, 46, 42], [18, 24, 10], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax - 1, ay - 10, az + 10]], gothicSilver, 3.0);
        // Heater shield body
        for (let dy = -18; dy <= 16; dy += 1) {
          const zHalf = dy < -4 ? Math.max(2, Math.round(12 * (1 - (-4 - dy) / 16))) : 12;
          g.box(ax - 7, ay - 6 + dy, az + 10 - zHalf, ax - 5, ay - 6 + dy, az + 10 + zHalf, darkSteel);
          if (Math.abs(dy) === 15 || zHalf <= 4) {
            g.box(ax - 8, ay - 6 + dy, az + 10 - zHalf, ax - 5, ay - 6 + dy, az + 10 + zHalf, gildedGold);
          }
        }
        // Raised golden cross & glowing violet soul-gem boss on shield face
        g.box(ax - 8, ay - 16, az + 9, ax - 7, ay + 6, az + 11, gildedGold);
        g.box(ax - 8, ay - 4, az + 2, ax - 7, ay - 2, az + 18, gildedGold);
        g.ellipsoid(ax - 8, ay - 3, az + 10, 2, 3, 3, soulMagenta);
      });
    } else {
      // Right gauntlet + fullered gothic knight broadsword
      addBone(bone, 'arm_R_lower', 'arm_R_upper', [18, 57, 2], [24, 62, 46], [8, 16, 8], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + 1, ay - 8, az + 11]], gothicSilver, 3.0);
        // Pommel, grip & winged crossguard
        g.ellipsoid(ax + 1, ay - 12, az + 11, 2.4, 2.4, 2.4, gildedGold);
        g.box(ax, ay - 10, az + 10, ax + 2, ay - 3, az + 12, darkOak);
        g.box(ax - 5, ay - 3, az + 9, ax + 7, ay - 1, az + 13, gildedGold);
        // Fullered steel broadsword blade rising diagonally forward
        for (let b = 0; b <= 40; b += 1) {
          const by = ay + b;
          const bz = az + 11 + Math.round(b * 0.55);
          const hw = b > 33 ? Math.max(0, Math.round((40 - b) * 0.45)) : 3;
          g.box(ax + 1 - hw, by, bz - 1, ax + 1 + hw, by, bz + 1, hw <= 1 ? gothicSilver : darkSteel);
          if (b < 30) g.set(ax + 1, by, bz, soulViolet);
        }
      });
    }
  }

  // Legs: Cuisses, winged knee poleyns, fluted greaves & articulated sabatons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 7, 46, 0], [20, 28, 22], [10, 22, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.6, 4.4, 4.6, darkSteel);
      strand(g, [[ax, ay, az], [ax + s, ay - 19, az + 1]], gothicSilver, 4.2);
      g.ellipsoid(ax + s, ay - 18, az + 3, 4.5, 3.5, 3.5, gildedGold);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 8, 27, 1], [20, 28, 22], [10, 22, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.4, 3.8, 4.4, soulViolet);
      strand(g, [[ax, ay, az], [ax, ay - 20, az - 1]], darkSteel, 3.8);
    });
    addBone(bone, `foot_${side}`, `leg_${side}_lower`, [s * 8, 7, 0], [18, 12, 26], [9, 7, 9], (g, ax, ay, az) => {
      g.box(ax - 4, ay - 7, az - 5, ax + 4, ay - 3, az + 10, abyssIron);
      g.box(ax - 4, ay - 3, az - 4, ax + 4, ay + 1, az + 7, gothicSilver);
      g.box(ax - 2, ay - 6, az + 9, ax + 2, ay - 4, az + 13, gildedGold);
    });
  }

  return finalizeRig(complete);
}

/**
 * 2. 深窟尖叫曼德拉草怪 (`c2_mon_shrieking_abyss_mandrake`, `biped` 16 bones `roar`, vs = 0.014m)
 * Twisted bulbous humanoid ginseng-root trunk, gaping shrieking burl face, blooming toxic-violet
 * umbel flower & broad pinnate emerald leaf crown, forked rootlet hands & feet.
 */
const W13_MANDRAKE_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.55,
  sway: 0.062,
  lateral: 0.022,
  counter: 0.095,
  tailLag: 0.4,
  crestLag: 0.34,
  breathHz: 0.48,
  breath: 0.012,
  curiosity: 0.22,
  idle: 'forage',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
});

const W13_MANDRAKE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildShriekingAbyssMandrake(id, ctx) {
  const vs = 0.014;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    motionProfile: W13_MANDRAKE_MOTION_PROFILE,
    availableActions: W13_MANDRAKE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name.startsWith('arm_')) n.rotation.z += n.side * (0.65 + 0.2 * Math.sin(t * 7));
        if (n.name === 'head') n.rotation.x -= 0.22;
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 28, 0], [34, 22, 30], [17, 10, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 12, 8, 11, (x, y, z) => (y % 3 === 0 ? rootUmber(x, y, z) : rootOchre(x, y, z)));
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 10, ay, az + 4], [ax + s * 14, ay - 6, az + 8]], rootUmber, 1.3);
    }
  });

  addBone(bone, 'torso', 'pelvis', [0, 34, 0], [38, 28, 34], [19, 5, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 10, az, 14, 12, 12, (x, y, z) =>
      (y + Math.round(Math.sin(x * 0.5) * 2)) % 4 === 0 ? rootUmber(x, y, z) : rootOchre(x, y, z)
    );
    // Coiled rootlet whiskers wrapping bulbous torso
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 12, ay + 12, az + 3], [ax + s * 16, ay + 7, az + 8]], darkOak, 1.3);
      strand(g, [[ax + s * 11, ay + 15, az - 5], [ax + s * 15, ay + 9, az - 10]], rootUmber, 1.2);
    }
  });

  addBone(bone, 'neck_0', 'torso', [0, 52, 0], [24, 12, 24], [12, 4, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 3, az, 9, 4, 9, rootUmber);
  });

  // Head: Gnarled shrieking burl cranium + 6 broad pinnate emerald crown leaves + toxic-purple umbel flower!
  addBone(bone, 'head', 'neck_0', [0, 57, 0], [64, 52, 62], [32, 5, 31], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 9, az, 12, 10, 11, rootOchre);
    // Recessed screaming upper mouth cavern + closed posterior pharyngeal throat wall + ribbed palate + upper fangs
    g.clearBox(ax - 6, ay + 2, az + 6, ax + 6, ay + 8, az + 13);
    g.box(ax - 6, ay + 1, az + 3, ax + 6, ay + 9, az + 5, pharynxDark);
    for (let pz = az + 6; pz <= az + 10; pz += 1) {
      g.box(ax - 5, ay + 8, pz, ax + 5, ay + 9, pz, pz % 2 === 0 ? palateCrimson : rootUmber);
    }
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 5, ay + 12, az + 9, 2.4, 2.2, 2.0, blazingYellow);
      g.box(ax + s * 4, ay + 6, az + 9, ax + s * 4, ay + 8, az + 10, paleBone);
      g.set(ax + s * 2, ay + 7, az + 10, paleBone);
    }
    // Central green flower stalk rising from head crown
    strand(g, [[ax, ay + 17, az], [ax, ay + 30, az]], lushLeaf, 3.0);
    // 6 sweeping pinnate emerald-lime mandrake leaves radiating outward
    for (let k = 0; k < 6; k += 1) {
      const ang = (k / 6) * Math.PI * 2 + 0.25;
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      for (let r = 3; r <= 24; r += 1) {
        const lx = ax + Math.round(dx * r);
        const lz = az + Math.round(dz * r);
        const ly = ay + 24 + Math.round(Math.sin((r / 24) * Math.PI) * 8 - r * 0.15);
        const lobeW = Math.max(1, Math.round(Math.sin((r / 25) * Math.PI) * 5));
        g.ellipsoid(lx, ly, lz, lobeW, 1.3, lobeW, r % 3 === 0 ? limeLeaf : lushLeaf);
      }
    }
    // Blooming toxic-purple & magenta bell-umbel blossom at crown apex (y up to ay + 44)
    g.ellipsoid(ax, ay + 35, az, 8, 5, 8, toxicViolet);
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      strand(
        g,
        [
          [ax, ay + 34, az],
          [ax + Math.round(Math.cos(a) * 10), ay + 41, az + Math.round(Math.sin(a) * 10)],
        ],
        soulMagenta,
        2.2
      );
    }
    g.ellipsoid(ax, ay + 40, az, 3, 4, 3, blazingYellow);
  });

  // Jaw: Wide-dropped shrieking root-mandible with ball-socket overlap, sculpted tongue & lower root-fangs
  addBone(bone, 'jaw', 'head', [0, 59, 4], [24, 14, 22], [12, 6, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 1, 5.2, 3.2, 4.0, rootUmber);
    g.ellipsoid(ax, ay - 2, az + 4, 7, 3.5, 6, rootUmber);
    g.clearBox(ax - 4, ay, az + 2, ax + 4, ay + 3, az + 7);
    g.box(ax - 3, ay - 1, az + 1, ax + 3, ay, az + 7, tongueRose);
    g.box(ax - 1, ay, az + 2, ax + 1, ay, az + 8, toxicViolet);
    for (const sx of [-4, -2, 0, 2, 4]) {
      g.box(ax + sx, ay - 1, az + 8, ax + sx, ay + 1, az + 9, paleBone);
    }
  });

  // Ear_L / Ear_R: Sprouting side-shoot leaflets
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 11, 67, 0], [18, 16, 16], [s < 0 ? 14 : 3, 5, 8], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 9, ay + 6, az - 2]], lushLeaf, 2.0);
      g.ellipsoid(ax + s * 8, ay + 6, az - 2, 3.5, 1.5, 2.5, limeLeaf);
    });
  }

  // Forked root-branch arms & multi-tendril hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 13, 48, 0], [22, 22, 20], [s < 0 ? 16 : 5, 10, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 9, ay + 3, az + 2]], rootOchre, 2.8);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 22, 51, 2], [24, 24, 24], [s < 0 ? 18 : 5, 10, 8], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 6, ay + 4, az + 6]], rootUmber, 2.2);
      // 3 splayed rootlet fingers
      strand(g, [[ax + s * 6, ay + 4, az + 6], [ax + s * 11, ay + 9, az + 10]], darkOak, 1.3);
      strand(g, [[ax + s * 6, ay + 4, az + 6], [ax + s * 12, ay + 3, az + 11]], rootOchre, 1.3);
      strand(g, [[ax + s * 6, ay + 4, az + 6], [ax + s * 9, ay - 3, az + 10]], darkOak, 1.2);
    });
  }

  // Forked rootlet legs grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 7, 25, 0], [20, 20, 20], [10, 15, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 2, ay - 12, az + 1]], rootOchre, 3.6);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 13, 1], [24, 18, 26], [12, 13, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s, ay - 11, az]], rootUmber, 3.0);
      // Forked grounding root toes at y = 0 (ay - 13)
      strand(g, [[ax + s, ay - 10, az], [ax + s * 5, ay - 12, az + 7]], darkOak, 1.8);
      strand(g, [[ax + s, ay - 10, az], [ax - s * 2, ay - 12, az + 7]], darkOak, 1.7);
      strand(g, [[ax + s, ay - 10, az], [ax + s * 3, ay - 12, az - 6]], darkOak, 1.7);
    });
  }

  return finalizeRig(complete);
}

const W05_COCKATRICE_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 2.32,
  sway: 0.058,
  lateral: 0.018,
  counter: 0.05,
  wingAsymmetry: 0.08,
  glideRatio: 0.38,
  wingLag: 0.56,
  tailLag: 0.62,
  crestLag: 0.32,
  breathHz: 0.45,
  breath: 0.009,
  curiosity: 0.24,
  idle: 'preen',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.44,
});

const W05_COCKATRICE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_pounce',
  'attack_wing_gust',
  'attack_tail_sweep',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/**
 * 3. 红冠石化鸡蛇兽 (c2_mon_petrifying_crest_cockatrice, avian 21 bones, 4-fold wings=[4,4], vs = 0.016m)
 */
function buildPetrifyingCrestCockatrice(id, ctx) {
  const vs = 0.016;
  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    motionProfile: W05_COCKATRICE_MOTION_PROFILE,
    availableActions: W05_COCKATRICE_ACTIONS,
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 32, -4], [32, 24, 28], [16, 12, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 11, 9, 11, (x, y, z) => (y < ay ? cockatricePlum(x, y, z) : serpentEmerald(x, y, z)));
  });

  addBone(bone, 'torso', 'pelvis', [0, 36, 6], [36, 30, 34], [18, 14, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 2, az - 8, 8.5, 7.5, 5.5, serpentEmerald);
    g.ellipsoid(ax, ay + 1, az + 1, 13, 11, 13, (x, y, z) =>
      z > az + 4 ? cockatriceCrimson(x, y, z) : (x + y) % 3 === 0 ? serpentEmerald(x, y, z) : cockatricePlum(x, y, z)
    );
  });

  addBone(bone, 'neck_0', 'torso', [0, 46, 15], [22, 28, 24], [11, 6, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.5, 5.5, 5.5, cockatriceCrimson);
    strand(g, [[ax, ay, az], [ax, ay + 16, az + 7]], cockatriceCrimson, 5.2);
    g.ellipsoid(ax, ay + 10, az + 10, 2.2, 4.5, 2.5, molluskCoral);
  });

  addBone(bone, 'head', 'neck_0', [0, 62, 22], [26, 32, 34], [13, 8, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.0, 5.0, 5.0, cockatriceCrimson);
    g.ellipsoid(ax, ay + 4, az + 3, 6.8, 6.2, 7.8, cockatriceCrimson);
    // Closed pharyngeal throat back-wall + ribbed upper palate + hooked dark-steel upper beak
    g.box(ax - 3, ay - 1, az + 6, ax + 3, ay + 4, az + 9, pharynxDark);
    for (let pz = az + 9; pz <= az + 15; pz += 1) {
      g.box(ax - 2, ay + 2, pz, ax + 2, ay + 3, pz, pz % 2 === 0 ? palateCrimson : toxicViolet);
    }
    strand(g, [[ax, ay + 5, az + 9], [ax, ay + 4, az + 16], [ax, ay, az + 19]], darkSteel, 2.3);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 5, ay + 6, az + 6, 2.0, 2.2, 2.4, blazingYellow);
      g.set(ax + s * 2, ay + 1, az + 12, paleBone);
      g.set(ax + s * 2, ay + 1, az + 15, paleBone);
    }
    for (let k = 0; k < 4; k += 1) {
      strand(
        g,
        [
          [ax, ay + 9, az + k * 3 - 2],
          [ax, ay + 19 + (k === 1 || k === 2 ? 3 : 0), az + k * 3 - 4],
        ],
        k % 2 === 0 ? cockatriceCrimson : molluskCoral,
        1.8
      );
    }
  });

  addBone(bone, 'jaw', 'head', [0, 61, 28], [18, 14, 22], [9, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 3.4, 2.8, 3.2, cockatriceCrimson);
    strand(g, [[ax, ay - 1, az], [ax, ay - 3, az + 10]], darkSteel, 1.9);
    // Forked venomous basilisk tongue inside lower beak floor
    g.box(ax - 1, ay, az + 1, ax + 1, ay, az + 7, tongueRose);
    g.set(ax - 1, ay, az + 8, serpentLime);
    g.set(ax + 1, ay, az + 8, serpentLime);
    g.ellipsoid(ax, ay - 3, az + 2, 2.0, 3.0, 2.5, cockatriceCrimson);
  });

  // 4-Fold clawed hybrid bat-feather wings (wing_L/R_{shoulder,inner,wrist,tip} -> wings=[4,4])
  stampFourFoldWingPair(bone, {
    parent: 'torso',
    cuts: [11, 23, 36, 48, 59],
    ridgeY: (u) => 43 + Math.round(9 * Math.sin(((u - 11) / 36) * Math.PI * 0.72)),
    leadZ: (u) => 8 + Math.round(3 * Math.sin(((u - 11) / 48) * Math.PI) - (u - 11) * 0.14),
    chordAt: (u) => Math.max(5, Math.round(16 + 5 * Math.sin(((u - 11) / 48) * Math.PI) - Math.max(0, u - 38) * 0.55)),
    sparPaint: cockatricePlum,
    covertPaint: cockatriceCrimson,
    membranePaint: (x, y, z) => ((x + z) % 5 === 0 ? serpentEmerald(x, y, z) : cockatricePlum(x, y, z)),
    clawPaint: paleBone,
    thickness: 2,
  });

  // Scaled golden raptor legs & talons grounded cleanly at y = 0 (footGap = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 8, 30, 0], [18, 22, 22], [9, 17, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.0, 4.0, 4.0, cockatricePlum);
      strand(g, [[ax, ay, az], [ax + s, ay - 14, az - 4]], cockatricePlum, 3.8);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 16, -4], [20, 22, 28], [10, 16, 10], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.2, 3.2, 3.2, raptorTalon);
      strand(g, [[ax, ay, az], [ax, ay - 14, az + 5]], raptorTalon, 2.4);
      for (const tx of [-3, 0, 3]) {
        strand(g, [[ax, ay - 14, az + 5], [ax + tx, ay - 15, az + 13]], raptorTalon, 1.4);
        g.set(ax + tx, ay - 16, az + 13, abyssIron);
      }
      strand(g, [[ax, ay - 14, az + 4], [ax, ay - 15, az - 3]], raptorTalon, 1.3);
      g.set(ax, ay - 16, az - 3, abyssIron);
    });
  }

  // S-coiled emerald-scaled venomous serpent tail with overlapping sockets
  addBone(bone, 'tail_0', 'pelvis', [0, 31, -14], [24, 20, 28], [12, 10, 22], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 4.8, 4.6, 4.8, serpentEmerald);
    strand(g, [[ax, ay, az], [ax + 4, ay - 5, az - 17]], serpentEmerald, 4.5);
    strand(g, [[ax + 2, ay + 4, az - 4], [ax + 4, ay, az - 15]], serpentLime, 1.5);
  });
  addBone(bone, 'tail_1', 'tail_0', [4, 26, -31], [24, 20, 28], [14, 10, 22], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 3.8, 3.6, 3.8, serpentEmerald);
    strand(g, [[ax, ay, az], [ax - 7, ay - 3, az - 17]], serpentEmerald, 3.4);
    strand(g, [[ax - 3, ay + 3, az - 5], [ax - 6, ay + 1, az - 15]], serpentLime, 1.3);
  });
  addBone(bone, 'tail_2', 'tail_1', [-3, 23, -48], [22, 24, 26], [11, 8, 20], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 2.8, 2.8, 2.8, serpentEmerald);
    strand(g, [[ax, ay, az], [ax + 3, ay + 8, az - 13]], serpentEmerald, 2.4);
    g.ellipsoid(ax + 3, ay + 10, az - 14, 3.5, 2.5, 4.0, serpentLime);
    strand(g, [[ax + 3, ay + 11, az - 16], [ax + 3, ay + 14, az - 19]], toxicViolet, 1.2);
  });

  return finalizeRig(complete);
}

/**
 * 4. 晶壳拟态宝箱寄居蟹 (`c2_mon_treasure_chest_hermit_mimic`, `arachnid` 19 bones `scuttle`, vs = 0.016m)
 * Gold-riveted oak treasure chest hinged open into a fanged mimic maw with multi-eyed tongue cluster,
 * giant crustacean crusher chelipeds & 8 segmented crab-spider walking legs!
 */
const W13_MIMIC_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  strideHz: 1.72,
  sway: 0.056,
  lateral: 0.042,
  counter: 0.06,
  tailLag: 0.46,
  crestLag: 0.3,
  breathHz: 0.44,
  breath: 0.01,
  curiosity: 0.24,
  idle: 'forage',
  windup: 0.36,
  strike: 0.15,
  recovery: 0.44,
});

const W13_MIMIC_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildTreasureChestHermitMimic(id, ctx) {
  const vs = 0.016;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx, {
    motionProfile: W13_MIMIC_MOTION_PROFILE,
    availableActions: W13_MIMIC_ACTIONS,
    solve(n, t, clip) {
      if (n.name === 'head') {
        n.rotation.x -= (clip === 'attack' ? 0.45 : 0.18) + 0.12 * Math.sin(t * 4);
      } else if (clip === 'attack' && n.name.startsWith('arm_')) {
        n.rotation.x -= 0.42 * Math.sin(t * 6);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Torso: Iron-and-gold-banded oak treasure chest lower coffer + inner scarlet crab thorax
  addBone(bone, 'torso', 'root', [0, 18, 0], [48, 24, 38], [24, 9, 19], (g, ax, ay, az) => {
    // Oak chest box
    g.box(ax - 17, ay - 3, az - 13, ax + 17, ay + 10, az + 12, camphorOak);
    // Gilded brass & dark-iron vertical binding straps + rivets
    for (const bx of [-17, -9, 9, 17]) {
      g.box(ax + bx - (bx === 17 ? 1 : 0), ay - 3, az - 13, ax + bx + (bx === -17 ? 1 : 0), ay + 10, az + 12, gildedGold);
    }
    g.box(ax - 18, ay + 8, az - 14, ax + 18, ay + 10, az + 13, brightBrass);
    // Recessed oral coffer floor + closed posterior pharyngeal gullet wall + lower gum ridge & jagged fangs
    g.clearBox(ax - 14, ay + 5, az - 8, ax + 14, ay + 10, az + 10);
    g.box(ax - 14, ay + 2, az - 11, ax + 14, ay + 11, az - 8, pharynxDark);
    g.ellipsoid(ax, ay + 5, az + 1, 13, 4.5, 9, palateCrimson);
    g.box(ax - 14, ay + 8, az + 9, ax + 14, ay + 10, az + 11, mimicScarlet);
    for (let tx = -13; tx <= 13; tx += 4) {
      strand(g, [[ax + tx, ay + 10, az + 11], [ax + tx, ay + 14, az + 12]], paleBone, 1.3);
    }
  });

  // Head: Vaulted oak upper chest lid tilted back at rear hinge, lined with ribbed crimson upper palate & upper fangs!
  addBone(bone, 'head', 'torso', [0, 28, -11], [48, 34, 38], [24, 5, 6], (g, ax, ay, az) => {
    g.box(ax - 15, ay - 1, az - 1, ax + 15, ay + 2, az + 2, darkOak);
    for (let dz = 0; dz <= 23; dz += 1) {
      const liftY = Math.round(dz * 0.55);
      const archH = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((dz - 11.5) / 12.5, 2))) * 7);
      g.box(ax - 17, ay + liftY, az + dz, ax + 17, ay + liftY + 3 + archH, az + dz, dz % 7 === 0 ? gildedGold : darkOak);
      if (dz >= 3 && dz <= 20) {
        g.box(ax - 13, ay + liftY, az + dz, ax + 13, ay + liftY + 1, az + dz, dz % 2 === 0 ? palateCrimson : pharynxDark);
      }
    }
    // Ornate golden lock escutcheon at front lid rim + upper mimic fangs
    g.box(ax - 3, ay + 10, az + 23, ax + 3, ay + 16, az + 25, brightBrass);
    for (let tx = -13; tx <= 13; tx += 4) {
      strand(g, [[ax + tx, ay + 13, az + 22], [ax + tx, ay + 8, az + 23]], paleBone, 1.3);
    }
  });

  // Jaw: Multi-eyed writhing fleshy rose-violet mimic tongue anchored solidly into closed gullet!
  addBone(bone, 'jaw', 'torso', [0, 24, 4], [28, 20, 32], [14, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 1, 6.2, 4.2, 4.8, pharynxDark);
    strand(
      g,
      [
        [ax, ay, az],
        [ax + 2, ay + 3, az + 10],
        [ax - 2, ay + 1, az + 19],
        [ax, ay - 3, az + 24],
      ],
      (x, y, z) => (y > ay + 1 ? soulViolet(x, y, z) : tongueRose(x, y, z)),
      3.4
    );
    // Multiple glowing golden eyes embedded along tongue & inner maw
    for (const [ex, ey, ez] of [[-4, 3, 9], [4, 3, 9], [0, 4, 15], [-2, 1, 20]]) {
      g.ellipsoid(ax + ex, ay + ey, az + ez, 1.8, 1.8, 1.8, blazingYellow);
    }
  });

  // Ear_L / Ear_R: Protruding crustacean golden eye-stalks
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 8, 29, 2], [14, 18, 16], [7, 4, 6], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 2, ay + 8, az + 5]], mimicScarlet, 1.5);
      g.ellipsoid(ax + s * 2, ay + 9, az + 6, 2.2, 2.2, 2.2, blazingYellow);
    });
  }

  // Rear hermit shell telson peeking beneath rear coffer
  addBone(bone, 'tail_0', 'torso', [0, 15, -13], [22, 14, 16], [11, 7, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 1, az - 2, 7, 4, 5, mimicScarlet);
  });

  // Giant serrated crustacean crusher chelipeds (arm_L/R_{upper,lower})
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 14, 21, 10], [22, 20, 24], [s < 0 ? 15 : 6, 9, 5], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 7, ay + 2, az + 11]], mimicScarlet, 3.4);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 21, 23, 21], [26, 22, 30], [s < 0 ? 13 : 12, 10, 5], (g, ax, ay, az) => {
      // Heavy bulbous crab pincer palm + serrated upper/lower crusher dactyls
      g.ellipsoid(ax - s * 2, ay, az + 7, 5.5, 4.8, 7.5, mimicOrange);
      strand(g, [[ax - s * 2, ay + 2, az + 11], [ax - s * 7, ay + 3, az + 21]], mimicScarlet, 2.5);
      strand(g, [[ax - s * 2, ay - 2, az + 11], [ax - s * 7, ay - 2, az + 20]], paleBone, 2.0);
    });
  }

  // 8 Segmented crab-arachnid walking legs grounded at y = 0 (4 per side)
  const legZ = [8, 3, -3, -8];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const zSpread = (1.5 - k) * 3;
      addBone(bone, `leg_${side}_${k + 1}`, 'torso', [s * 17, 16, legZ[k]], [28, 26, 24], [s < 0 ? 22 : 5, 16, 12], (g, ax, ay, az) => {
        strand(
          g,
          [
            [ax, ay, az],
            [ax + s * 9, ay + 5, az + Math.round(zSpread * 0.5)],
            [ax + s * 15, ay - 15, az + Math.round(zSpread)],
          ],
          k % 2 === 0 ? mimicScarlet : mimicOrange,
          2.2
        );
        g.ellipsoid(ax + s * 15, ay - 15, az + Math.round(zSpread), 2.0, 1.2, 2.2, abyssIron);
      });
    }
  }

  return finalizeRig(complete);
}

/**
 * 5. 钟乳琥珀凝胶史莱姆 (`c2_mon_stalactite_amber_gel_slime`, `slime_elemental` 7 bones `pulse`, vs = 0.015m)
 * Multi-layered translucent honey-gold amber gel body with front window cavity revealing a pulsing
 * glowing violet magic-stone core & suspended crystal/skull/sword-hilt adventurer remains!
 */
const W13_AMBER_SLIME_MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  strideHz: 0.62,
  sway: 0.085,
  lateral: 0.045,
  counter: 0.04,
  tailLag: 0.58,
  crestLag: 0.32,
  breathHz: 0.48,
  breath: 0.036,
  curiosity: 0.16,
  idle: 'perch',
  windup: 0.42,
  strike: 0.18,
  recovery: 0.48,
});

const W13_AMBER_SLIME_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_charge',
  'attack_pounce',
  'attack_tail_sweep',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildStalactiteAmberGelSlime(id, ctx) {
  const vs = 0.015;
  const { bone, complete } = rig(id, vs, 'slime_elemental', ctx, {
    motionProfile: W13_AMBER_SLIME_MOTION_PROFILE,
    availableActions: W13_AMBER_SLIME_ACTIONS,
    solve(n, t, clip) {
      const rate = clip === 'pulse' ? 6 : 3;
      if (n.name === 'head') {
        n.rotation.y += 0.35 * Math.sin(t * rate);
        n.position.y += vs * 1.8 * Math.cos(t * rate);
      } else if (n.name === 'jaw') {
        n.rotation.z += 0.22 * Math.sin(t * rate + 1.1);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Torso: Layered honey-gold & deep-amber gel dome with basal pseudopods & recessed front viewing cavity
  addBone(bone, 'torso', 'root', [0, 18, 0], [68, 56, 66], [34, 18, 33], (g, ax, ay, az) => {
    // Spreading basal amber gel skirt at y = 0 (ay - 18)
    g.ellipsoid(ax, ay - 12, az, 26, 6, 25, amberDeep);
    for (let k = 0; k < 7; k += 1) {
      const a = (k / 7) * Math.PI * 2;
      g.ellipsoid(ax + Math.round(Math.cos(a) * 23), ay - 15, az + Math.round(Math.sin(a) * 22), 7, 3.2, 7, amberHoney);
    }
    // Main layered translucent-look stepped amber dome
    g.ellipsoid(ax, ay + 1, az, 22, 18, 21, (x, y, z) =>
      y > ay + 10 ? amberGold(x, y, z) : y > ay - 3 ? amberHoney(x, y, z) : amberDeep(x, y, z)
    );
    // Stalactite drip spire crowning the apex
    strand(g, [[ax, ay + 16, az], [ax + 2, ay + 31, az - 1]], amberGold, 3.2);
    g.ellipsoid(ax + 2, ay + 33, az - 1, 2.5, 3.2, 2.5, blazingYellow);
    // Carve concave front-upper viewing pocket with solid deep-amber posterior backing wall (zero hollow tear!)
    g.clearBox(ax - 11, ay - 4, az + 6, ax + 11, ay + 11, az + 24);
    g.box(ax - 12, ay - 5, az + 2, ax + 12, ay + 12, az + 5, amberDeep);
  });

  // Head: Pulsing glowing violet-magenta crystal magic-stone nucleus with overlapping ball-socket anchor
  addBone(bone, 'head', 'torso', [0, 20, 4], [24, 24, 22], [12, 12, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 4.8, 5.2, 4.8, amberDeep);
    g.ellipsoid(ax, ay, az + 2, 5.5, 6.5, 5.0, (x, y, z) => ((x + y + z) % 2 === 0 ? soulViolet(x, y, z) : soulMagenta(x, y, z)));
    // Radiant crystal spikes protruding from core
    strand(g, [[ax, ay, az + 2], [ax - 5, ay + 6, az + 6]], sporeCyan, 1.5);
    strand(g, [[ax, ay, az + 2], [ax + 5, ay - 5, az + 6]], blazingYellow, 1.5);
  });

  // Jaw: Suspended adventurer skull + broken bronze-hilted sword & mineral crystal cluster trapped in gel!
  addBone(bone, 'jaw', 'torso', [-7, 17, 3], [28, 28, 26], [14, 12, 8], (g, ax, ay, az) => {
    // Bleached skull anchored into amber wall at [ax, ay, az]
    g.ellipsoid(ax, ay, az + 3, 4.2, 4.5, 4.5, paleBone);
    g.clearBox(ax - 2, ay, az + 6, ax - 1, ay + 1, az + 8);
    g.clearBox(ax + 1, ay, az + 6, ax + 2, ay + 1, az + 8);
    // Broken sword hilt & steel blade fragment piercing diagonally across gel
    strand(g, [[ax + 3, ay - 3, az + 2], [ax + 11, ay + 11, az + 7]], gothicSilver, 1.5);
    g.box(ax + 7, ay + 5, az + 4, ax + 13, ay + 7, az + 7, gildedGold);
    strand(g, [[ax + 10, ay + 7, az + 6], [ax + 12, ay + 13, az + 8]], antiqueBronze, 1.4);
  });

  // Whipping amber gel pseudopod tendrils left & right + rear mineral tail lobe
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 20, 18, 3], [26, 30, 26], [s < 0 ? 20 : 5, 10, 8], (g, ax, ay, az) => {
      strand(
        g,
        [
          [ax, ay, az],
          [ax + s * 9, ay + 8, az + 6],
          [ax + s * 13, ay + 16, az + 11],
        ],
        amberHoney,
        3.2
      );
      g.ellipsoid(ax + s * 13, ay + 17, az + 11, 3.8, 3.8, 3.8, amberGold);
    });
  }

  addBone(bone, 'tail_0', 'torso', [0, 8, -22], [26, 16, 22], [13, 8, 16], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 2, az - 4, 9, 5, 7, amberDeep);
    strand(g, [[ax, ay, az - 3], [ax, ay + 5, az - 10]], crystalIce, 2.0);
  });

  return finalizeRig(complete);
}

/**
 * 6. 巨蕈孢子步行菇卫 (`c2_mon_sporelight_walking_myconid_guard`, `biped` 16 bones `roar`, vs = 0.017m)
 * Wide dappled cyan-violet bioluminescent gilled mushroom cap, stout white mycelial stipe torso,
 * sturdy mushroom arms holding a spore-wood shield & vine-lashed crystal spear.
 */
const W13_MYCONID_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.08,
  sway: 0.055,
  lateral: 0.02,
  counter: 0.075,
  tailLag: 0.45,
  crestLag: 0.34,
  breathHz: 0.36,
  breath: 0.012,
  curiosity: 0.18,
  idle: 'guard',
  windup: 0.44,
  strike: 0.19,
  recovery: 0.5,
});

const W13_MYCONID_ACTIONS = Object.freeze([
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_stomp',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildSporelightWalkingMyconidGuard(id, ctx) {
  const vs = 0.017;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    motionProfile: W13_MYCONID_MOTION_PROFILE,
    availableActions: W13_MYCONID_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'attack' && n.name === 'arm_R_upper') {
        n.rotation.x -= 0.9 * Math.sin(t * 5);
      } else if (clip === 'roar' && n.name === 'head') {
        n.rotation.x -= 0.25 + 0.1 * Math.sin(t * 6);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 28, 0], [38, 22, 34], [19, 10, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 14, 8, 12, myconidIvory);
    // Shelf-fungi skirt brackets around waist
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2;
      g.ellipsoid(ax + Math.round(Math.cos(a) * 13), ay + 3, az + Math.round(Math.sin(a) * 11), 4, 1.8, 4, myconidViolet);
    }
  });

  addBone(bone, 'torso', 'pelvis', [0, 34, 0], [40, 32, 36], [20, 5, 18], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 12, az, 13, 13, 11, (x, y, z) => ((x + z) % 7 === 0 ? sporeIce(x, y, z) : myconidIvory(x, y, z)));
    // Glowing cyan mycelial vein cords crisscrossing chest + spore eyes on upper stipe
    strand(g, [[ax - 8, ay + 4, az + 9], [ax + 7, ay + 18, az + 9]], sporeCyan, 1.3);
    strand(g, [[ax + 8, ay + 4, az + 9], [ax - 7, ay + 18, az + 9]], myconidViolet, 1.3);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 4, ay + 19, az + 10, 2.2, 2.4, 1.8, sporeCyan);
    }
  });

  addBone(bone, 'neck_0', 'torso', [0, 56, 0], [28, 14, 28], [14, 4, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az, 10, 5, 10, myconidIvory);
    // Frilled spore-collar annulus
    g.ellipsoid(ax, ay + 5, az, 12, 2, 12, sporeIce);
  });

  // Head: Broad dappled indigo-violet umbrella cap with glowing cyan pleated gills underneath!
  addBone(bone, 'head', 'neck_0', [0, 62, 0], [74, 38, 74], [37, 5, 37], (g, ax, ay, az) => {
    // Radial glowing cyan pleated gills on underside
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r <= 28) {
          const gill = Math.cos(Math.atan2(dz, dx) * 18) > 0;
          g.box(ax + dx, ay + 3, az + dz, ax + dx, ay + 5, az + dz, gill ? sporeCyan : sporeIce);
        }
      }
    }
    // Domed dappled indigo-violet mushroom cap with bioluminescent cyan & magenta spots
    g.ellipsoid(ax, ay + 10, az, 32, 10, 32, (x, y, z) =>
      y > ay + 16 ? myconidViolet(x, y, z) : myconidIndigo(x, y, z)
    );
    g.ellipsoid(ax, ay + 19, az, 18, 8, 18, myconidViolet);
    const spots = [
      [14, 15, 14], [-15, 14, 12], [16, 14, -13], [-14, 15, -15],
      [0, 17, 21], [21, 13, 0], [-21, 13, -2], [6, 23, 6], [-7, 22, -5],
    ];
    for (const [sx, sy, sz] of spots) {
      g.ellipsoid(ax + sx, ay + sy, az + sz, 4.2, 2.4, 4.2, (sx + sz) % 2 === 0 ? sporeCyan : soulMagenta);
    }
  });

  // Jaw: Articulated stipe spore-vent bellows with closed dark spore chamber & glowing cyan emitter core
  addBone(bone, 'jaw', 'head', [0, 65, 8], [20, 14, 18], [10, 8, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 1, 4.5, 3.2, 3.8, myconidIvory);
    strand(g, [[ax, ay, az], [ax, ay - 3, az + 3]], myconidViolet, 2.5);
    g.ellipsoid(ax, ay - 3, az + 3, 5, 2.5, 4, myconidViolet);
    g.box(ax - 3, ay - 3, az + 2, ax + 3, ay - 1, az + 4, pharynxDark);
    g.ellipsoid(ax, ay - 2, az + 6, 3, 1.5, 2, sporeCyan);
  });

  // Ear_L / Ear_R: Bioluminescent lateral shelf-mushroom ears
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 11, 61, 2], [18, 12, 18], [s < 0 ? 14 : 3, 5, 9], (g, ax, ay, az) => {
      g.ellipsoid(ax + s * 5, ay, az, 5, 2.2, 5, sporeCyan);
    });
  }

  // Arms: Left spore-wood buckler shield + Right vine-lashed spore-crystal spear
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 14, 49, 0], [22, 24, 22], [s < 0 ? 16 : 5, 16, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 6, ay - 11, az + 3]], myconidIvory, 4.0);
      g.ellipsoid(ax + s * 3, ay - 2, az, 4.8, 2.5, 4.8, myconidViolet);
    });

    if (s < 0) {
      addBone(bone, 'arm_L_lower', 'arm_L_upper', [-20, 38, 3], [26, 34, 34], [16, 17, 8], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax - 2, ay - 5, az + 9]], myconidIvory, 3.4);
        // Round bark-and-mushroom-cap buckler shield
        g.ellipsoid(ax - 6, ay - 4, az + 11, 3.0, 13, 13, camphorOak);
        g.ellipsoid(ax - 8, ay - 4, az + 11, 2.0, 9, 9, myconidIndigo);
        g.ellipsoid(ax - 9, ay - 4, az + 11, 2.0, 4, 4, sporeCyan);
      });
    } else {
      addBone(bone, 'arm_R_lower', 'arm_R_upper', [20, 38, 3], [24, 66, 38], [8, 22, 10], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + 2, ay - 4, az + 9]], myconidIvory, 3.4);
        // Long gnarled wood spear shaft + vine wraps + glowing cyan crystal spearhead
        strand(g, [[ax + 2, ay - 18, az + 3], [ax + 2, ay + 28, az + 18]], camphorOak, 1.8);
        strand(g, [[ax + 2, ay + 18, az + 15], [ax + 2, ay + 28, az + 18]], lushLeaf, 2.5);
        strand(g, [[ax + 2, ay + 28, az + 18], [ax + 2, ay + 40, az + 22]], sporeCyan, 2.6);
        strand(g, [[ax + 2, ay + 38, az + 21], [ax + 2, ay + 43, az + 23]], sporeIce, 1.4);
      });
    }
  }

  // Stout mycelial legs with ball-socket overlaps grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 8, 25, 0], [22, 20, 22], [11, 14, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 5.2, 4.6, 5.2, myconidIvory);
      strand(g, [[ax, ay, az], [ax + s, ay - 11, az + 1]], myconidIvory, 4.8);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 14, 1], [24, 20, 26], [12, 14, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.8, 4.2, 4.8, sporeIce);
      strand(g, [[ax, ay, az], [ax, ay - 12, az]], myconidIvory, 4.4);
      // Rooted mushroom foot pad grounded at y = 0 (ay - 14)
      g.ellipsoid(ax, ay - 12, az + 2, 5.5, 2.4, 7.0, rootUmber);
    });
  }

  return finalizeRig(complete);
}

const W05_GARGOYLE_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.32,
  sway: 0.052,
  lateral: 0.018,
  counter: 0.082,
  wingAsymmetry: 0.06,
  glideRatio: 0.34,
  wingLag: 0.58,
  tailLag: 0.52,
  crestLag: 0.28,
  breathHz: 0.3,
  breath: 0.008,
  curiosity: 0.16,
  idle: 'perch',
  windup: 0.46,
  strike: 0.19,
  recovery: 0.52,
});

const W05_GARGOYLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_claw_l',
  'attack_claw_r',
  'attack_bite',
  'attack_pounce',
  'attack_wing_gust',
  'attack_stomp',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/**
 * 7. 黄金乡钟楼石像鬼哨卫 (c2_mon_golden_belfry_gargoyle_sentry, biped 24 bones / 23 DC, 4-fold wings=[4,4], vs = 0.018m)
 */
function buildGoldenBelfryGargoyleSentry(id, ctx) {
  const vs = 0.018;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    motionProfile: W05_GARGOYLE_MOTION_PROFILE,
    availableActions: W05_GARGOYLE_ACTIONS,
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 34, -2], [34, 22, 28], [17, 10, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 11, 7, 9, belfryGranite);
    g.box(ax - 7, ay - 1, az + 6, ax + 7, ay + 3, az + 9, gildedGold);
  });

  addBone(bone, 'torso', 'pelvis', [0, 40, 0], [44, 34, 34], [22, 6, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 1, 9, 6, 7, belfryGranite);
    g.ellipsoid(ax, ay + 12, az + 2, 15, 12, 11, (x, y, z) =>
      y > ay + 18 && z < az ? mossyStone(x, y, z) : (x + y) % 6 === 0 ? darkSlate(x, y, z) : belfryGranite(x, y, z)
    );
    g.box(ax - 6, ay + 8, az + 10, ax + 6, ay + 18, az + 12, gildedGold);
    g.ellipsoid(ax, ay + 13, az + 12, 4.0, 4.5, 2.5, blazingYellow);
  });

  addBone(bone, 'neck_0', 'torso', [0, 60, 4], [24, 16, 24], [12, 5, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 6.2, 5.5, 6.2, belfryGranite);
    strand(g, [[ax, ay, az], [ax, ay + 6, az + 4]], belfryGranite, 6.2);
  });

  // Head: Fanged gothic gargoyle skull with swept granite horns, carved pointed stone ears & open oral cavity
  addBone(bone, 'head', 'neck_0', [0, 66, 8], [40, 32, 34], [20, 6, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.8, 5.2, 5.8, belfryGranite);
    g.ellipsoid(ax, ay + 6, az + 3, 9, 8, 9, belfryGranite);
    g.box(ax - 6, ay + 2, az + 7, ax + 6, ay + 7, az + 16, darkSlate);
    // Open upper maw recess + closed pharyngeal stone-rune throat wall + ribbed palate
    g.clearBox(ax - 4, ay + 1, az + 10, ax + 4, ay + 3, az + 16);
    g.box(ax - 5, ay, az + 7, ax + 5, ay + 5, az + 9, pharynxDark);
    for (let pz = az + 10; pz <= az + 15; pz += 1) {
      g.box(ax - 3, ay + 4, pz, ax + 3, ay + 4, pz, pz % 2 === 0 ? palateCrimson : gildedGold);
    }
    g.box(ax - 7, ay + 10, az + 2, ax + 7, ay + 12, az + 10, gildedGold);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 4, ay + 7, az + 11, 2.0, 2.0, 2.2, amberGold);
      strand(
        g,
        [
          [ax + s * 6, ay + 11, az + 3],
          [ax + s * 12, ay + 18, az - 3],
          [ax + s * 15, ay + 23, az - 9],
        ],
        agedIvory,
        2.5
      );
      // Pointed gothic gargoyle ears sculpted onto skull sides
      strand(g, [[ax + s * 8, ay + 6, az + 1], [ax + s * 15, ay + 11, az - 3]], belfryGranite, 1.8);
      // Upper fangs & incisors
      strand(g, [[ax + s * 4, ay + 3, az + 14], [ax + s * 4, ay - 1, az + 15]], paleBone, 1.2);
      g.set(ax + s * 2, ay + 2, az + 15, paleBone);
    }
  });

  addBone(bone, 'jaw', 'head', [0, 65, 14], [22, 14, 22], [11, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 4.4, 3.4, 4.0, darkSlate);
    g.box(ax - 5, ay - 2, az, ax + 5, ay, az + 10, darkSlate);
    // Runic glowing amber-crimson gargoyle tongue on lower jaw floor
    g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 1, az + 8, tongueRose);
    g.box(ax - 1, ay + 1, az + 3, ax + 1, ay + 2, az + 7, amberGold);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 3, ay + 1, az + 9], [ax + s * 3, ay + 4, az + 10]], paleBone, 1.1);
    }
  });

  // Clawed stone arms with gilded bracers & overlapping shoulder/elbow sockets
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 15, 56, 2], [24, 26, 24], [s < 0 ? 17 : 6, 17, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax + s * 2, ay + 1, az, 6, 5, 6, mossyStone);
      strand(g, [[ax, ay, az], [ax + s * 5, ay - 13, az + 4]], belfryGranite, 4.0);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 20, 43, 6], [22, 26, 26], [s < 0 ? 13 : 8, 16, 7], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.8, 3.8, 3.8, belfryGranite);
      strand(g, [[ax, ay, az], [ax - s, ay - 10, az + 8]], darkSlate, 3.5);
      g.box(ax - s - 3, ay - 6, az + 3, ax - s + 3, ay - 3, az + 7, gildedGold);
      for (const cx of [-2, 0, 2]) {
        strand(g, [[ax - s + cx, ay - 10, az + 9], [ax - s + cx, ay - 13, az + 14]], abyssIron, 1.2);
      }
    });
  }

  // 4-Fold carved stone bat-wings with gilded belfry wing-spars (wings=[4,4])
  stampFourFoldWingPair(bone, {
    parent: 'torso',
    cuts: [10, 24, 39, 52, 64],
    ridgeY: (u) => 56 + Math.round(16 * Math.sin(((u - 10) / 42) * Math.PI * 0.72)),
    leadZ: (u) => -3 - Math.round((u - 10) * 0.14),
    chordAt: (u) => Math.max(5, Math.round(16 + 6 * Math.sin(((u - 10) / 54) * Math.PI) - Math.max(0, u - 44) * 0.5)),
    sparPaint: gildedGold,
    covertPaint: belfryGranite,
    membranePaint: (x, y, z) => ((x + z) % 8 === 0 ? gildedGold(x, y, z) : darkSlate(x, y, z)),
    clawPaint: agedIvory,
    thickness: 2,
  });

  // Digitigrade stone talons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 9, 32, -1], [20, 24, 24], [10, 18, 12], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.6, 4.6, 4.6, belfryGranite);
      strand(g, [[ax, ay, az], [ax + s * 2, ay - 14, az - 4]], belfryGranite, 4.4);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 11, 18, -5], [22, 24, 28], [11, 18, 10], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.8, 3.8, 3.8, darkSlate);
      strand(g, [[ax, ay, az], [ax, ay - 16, az + 6]], darkSlate, 3.5);
      for (const tx of [-3, 0, 3]) {
        strand(g, [[ax, ay - 16, az + 6], [ax + tx, ay - 17, az + 13]], abyssIron, 1.5);
      }
    });
  }

  // Barbed stone gargoyle tail
  addBone(bone, 'tail_0', 'pelvis', [0, 32, -10], [20, 20, 26], [10, 12, 20], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 3.6, 3.6, 3.6, belfryGranite);
    strand(g, [[ax, ay, az], [ax, ay - 7, az - 15]], belfryGranite, 3.2);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 25, -25], [20, 20, 26], [10, 10, 20], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 2.8, 2.8, 2.8, darkSlate);
    strand(g, [[ax, ay, az], [ax, ay + 4, az - 14]], darkSlate, 2.2);
    g.box(ax - 4, ay + 3, az - 17, ax + 4, ay + 6, az - 12, gildedGold);
  });

  return finalizeRig(complete);
}

const W05_SERPENT_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  strideHz: 1.05,
  sway: 0.22,
  lateral: 0.032,
  counter: 0.05,
  tailLag: 0.78,
  crestLag: 0.34,
  breathHz: 0.38,
  breath: 0.012,
  curiosity: 0.18,
  idle: 'prowl',
  windup: 0.36,
  strike: 0.17,
  recovery: 0.44,
});

const W05_SERPENT_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'backstep',
  'attack_bite',
  'attack_breath',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breach_slam',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const W05_FROST_SERPENT_SECTIONS = axialProfile([
  [-68, 7, 2.2, 2.2],
  [-52, 8, 4.0, 4.2],
  [-36, 9, 5.8, 6.0],
  [-18, 10, 7.6, 8.0],
  [0, 11, 9.2, 10.2],
  [16, 15, 8.8, 10.6],
  [30, 23, 7.8, 9.6],
  [44, 32, 7.2, 8.8],
  [56, 36, 7.5, 8.2],
  [68, 35, 5.2, 5.8],
  [74, 34, 3.0, 3.2],
]);

/**
 * 8. 蓄水层霜颚晶鳞水蛇 (c2_mon_aquifer_frostjaw_sea_serpent, serpentine_aquatic 14 bones, pinches=[], vs = 0.020m)
 */
function buildAquiferFrostjawSeaSerpent(id, ctx) {
  const vs = 0.02;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: W05_SERPENT_MOTION_PROFILE,
    availableActions: W05_SERPENT_ACTIONS,
  });

  bone('root', null, [0, 0, 0]);

  const serpentShade = (wx, wy, wz, vNorm) =>
    vNorm < -0.52
      ? rimeWhite(wx + 80, wy + 40, wz + 80)
      : (wx + wz) % 4 === 0
        ? frostAzure(wx + 80, wy + 40, wz + 80)
        : glacierBlue(wx + 80, wy + 40, wz + 80);

  // Continuous unimodal dorsal crystal fin height function bridging smoothly into head crown -> pinches = []
  const finHeightAt = (wz) => {
    const t = (wz + 58) / 118;
    if (t <= 0 || t >= 1) return 0;
    return Math.round(7 * Math.sin(Math.PI * t));
  };

  function sculptSerpentAxialSegment(g, piv, ax, ay, az, z0, z1) {
    loftWorldIntoGrid(g, piv, ax, ay, az, W05_FROST_SERPENT_SECTIONS, z0, z1, serpentShade);
    for (let wz = z0; wz <= z1; wz += 1) {
      const fh = finHeightAt(wz);
      if (fh <= 0) continue;
      const [cy, , ry] = W05_FROST_SERPENT_SECTIONS(wz);
      const yBase = Math.floor(cy + ry) - 1;
      const ly0 = yBase - piv[1] + ay;
      const ly1 = yBase + fh - piv[1] + ay;
      const lz = wz - piv[2] + az;
      g.box(ax - 1, ly0, lz, ax, ly1, lz, wz % 3 === 0 ? rimeWhite : crystalIce);
    }
  }

  // Torso (z = -6..18, grounded cleanly at y = 0 since cy(0) - ry(0) = 11 - 10.2 -> y = 1..0)
  addBone(bone, 'torso', 'root', [0, 11, 6], [26, 36, 30], [13, 11, 14], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 11, 6], ax, ay, az, -7, 19);
    g.box(ax - 4, 0, az - 6, ax + 4, 1, az + 6, rimeWhite);
  });

  // Lateral pectoral ice-fins (arm_L, arm_R) with overlapping shoulder sockets
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [s * 8, 13, 14], [28, 20, 26], [s < 0 ? 22 : 5, 10, 8], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.0, 2.6, 3.0, glacierBlue);
      for (let i = 0; i <= 15; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round(i * 0.22);
        const w = Math.max(2, 11 - Math.round(i * 0.45));
        g.box(u, h - 1, az - w, u, h, az + 2, i % 3 === 0 ? sporeCyan : crystalIce);
      }
    });
  }

  // Smoothly rising S-arched serpent neck (neck_0: z=17..32, neck_1: z=30..45) sharing the exact same axialProfile!
  addBone(bone, 'neck_0', 'torso', [0, 16, 18], [24, 34, 22], [12, 12, 4], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 16, 18], ax, ay, az, 16, 32);
  });

  addBone(bone, 'neck_1', 'neck_0', [0, 24, 31], [24, 34, 22], [12, 12, 4], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 24, 31], ax, ay, az, 29, 45);
  });

  // Frostjaw dragon-serpent head (z = 43..74: upper skull + closed throat back-wall + frost palate + icicle fangs)
  addBone(bone, 'head', 'neck_1', [0, 33, 44], [28, 28, 38], [14, 10, 5], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 33, 44], ax, ay, az, W05_FROST_SERPENT_SECTIONS, 43, 74, (wx, wy, wz, vNorm) =>
      wy < 34 && wz > 49 ? null : serpentShade(wx, wy, wz, vNorm)
    );
    // Closed pharyngeal frost-throat back-wall + ribbed upper palate vault
    g.box(ax - 4, ay - 3, az + 4, ax + 4, ay + 4, az + 7, frostPharynx);
    for (let pz = az + 8; pz <= az + 24; pz += 1) {
      const hw = pz > az + 18 ? 2 : 3;
      g.box(ax - hw, ay + 1, pz, ax + hw, ay + 2, pz, pz % 2 === 0 ? frostPalate : sporeCyan);
    }
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 6, ay + 5, az + 11, 2.0, 2.2, 2.6, sporeCyan);
      for (let f = 0; f < 4; f += 1) {
        const fz = az + 11 + f * 4;
        strand(g, [[ax + s * (f > 2 ? 3 : 4), ay + 1, fz], [ax + s * (f > 2 ? 3 : 4), ay - 3, fz]], rimeWhite, 1.0);
      }
    }
    strand(g, [[ax, ay + 8, az + 8], [ax, ay + 11, az - 1]], sporeCyan, 1.7);
  });

  // Lower frostjaw mandible (z = 46..72: open gape + forked bioluminescent frost tongue + lower fangs + rime beard)
  addBone(bone, 'jaw', 'head', [0, 31, 48], [22, 18, 32], [11, 9, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 4.8, 3.6, 4.2, glacierBlue);
    loftWorldIntoGrid(g, [0, 31, 48], ax, ay, az, W05_FROST_SERPENT_SECTIONS, 47, 72, (wx, wy, wz) =>
      wy >= 32 ? null : rimeWhite(wx + 80, wy + 40, wz + 80)
    );
    // Sculpted forked frost-serpent tongue along oral floor
    g.box(ax - 2, ay, az + 2, ax + 2, ay + 1, az + 14, frostPalate);
    g.box(ax - 1, ay + 1, az + 4, ax + 1, ay + 1, az + 16, sporeCyan);
    g.set(ax - 2, ay + 1, az + 18, sporeIce);
    g.set(ax + 2, ay + 1, az + 18, sporeIce);
    for (let f = 0; f < 4; f += 1) {
      const fz = az + 5 + f * 4;
      g.box(ax - 3, ay, fz, ax - 3, ay + 3, fz, crystalIce);
      g.box(ax + 3, ay, fz, ax + 3, ay + 3, fz, crystalIce);
      strand(g, [[ax, ay - 3, fz], [ax, ay - 6, fz - 1]], sporeIce, 1.0);
    }
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 7, 38, 52], [20, 18, 22], [s < 0 ? 15 : 4, 5, 14], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 2.4, 2.4, 2.4, glacierBlue);
      strand(g, [[ax, ay, az], [ax + s * 9, ay + 8, az - 9]], crystalIce, 1.8);
    });
  }

  // Continuous tapering posterior body & caudal tail fan (segment_0 -> tail_0 -> tail_1 -> tail_2)
  addBone(bone, 'segment_0', 'torso', [0, 10, -6], [24, 28, 22], [12, 11, 17], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 10, -6], ax, ay, az, -21, -4);
  });
  addBone(bone, 'tail_0', 'segment_0', [0, 9, -20], [22, 24, 22], [11, 10, 17], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 9, -20], ax, ay, az, -35, -18);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 8, -35], [20, 20, 22], [10, 9, 17], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 8, -35], ax, ay, az, -50, -33);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, 7, -50], [36, 18, 24], [18, 8, 20], (g, ax, ay, az) => {
    sculptSerpentAxialSegment(g, [0, 7, -50], ax, ay, az, -68, -48);
    for (const s of [-1, 1]) {
      for (let i = 1; i <= 14; i += 1) {
        const fx = ax + s * i;
        const fz = az - 6 - Math.round(i * 0.8);
        g.box(fx, ay - 1, fz - 3, fx, ay + 3, fz + 2, i % 3 === 0 ? sporeCyan : crystalIce);
      }
    }
  });

  return finalizeRig(complete);
}

/**
 * 9. 熔岩坩埚焰纹火蜥蜴 (`c2_mon_magma_crucible_salamander`, `quadruped` 23 bones `graze`, vs = 0.019m)
 * Full 18-joint quadruped + 4 clawed lava feet + neck_1: cracked basalt-black armor surging with
 * bright gold-orange magma veins, symmetric flame-feathered external gill crests on `ear_L/ear_R`,
 * stout volcanic limbs & flame-finned flat rudder tail!
 */
const W13_SALAMANDER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.38,
  sway: 0.095,
  lateral: 0.028,
  counter: 0.075,
  tailLag: 0.68,
  crestLag: 0.34,
  breathHz: 0.42,
  breath: 0.014,
  curiosity: 0.18,
  idle: 'prowl',
  windup: 0.4,
  strike: 0.17,
  recovery: 0.46,
});

const W13_SALAMANDER_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_breath',
  'attack_tail_sweep',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildMagmaCrucibleSalamander(id, ctx) {
  const vs = 0.019;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx, {
    motionProfile: W13_SALAMANDER_MOTION_PROFILE,
    availableActions: W13_SALAMANDER_ACTIONS,
  });

  bone('root', null, [0, 0, 0]);

  const lavaHide = (x, y, z, cy) => {
    if (y < cy - 5) return moltenOrange(x, y, z);
    const crack = (Math.floor(x * 0.7) + Math.floor(z * 0.6) + Math.floor(y * 0.5)) % 6 === 0;
    return crack ? ((x + z) % 2 === 0 ? blazingYellow(x, y, z) : moltenOrange(x, y, z)) : (y > cy + 2 ? basaltBlack(x, y, z) : magmaCrimson(x, y, z));
  };

  const bodyY = 20;
  addBone(bone, 'pelvis', 'root', [0, bodyY, -16], [38, 28, 36], [19, 12, 18], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 13, 9, 15, (x, y, z) => lavaHide(x, y, z, ay));
    for (const dz of [-8, 0, 8]) {
      g.ellipsoid(ax, ay + 9, az + dz, 3.2, 3.5, 2.8, moltenOrange);
      g.set(ax, ay + 12, az + dz, blazingYellow);
    }
  });

  addBone(bone, 'torso', 'pelvis', [0, bodyY + 1, 10], [42, 30, 42], [21, 12, 18], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 2, 15, 10, 18, (x, y, z) => lavaHide(x, y, z, ay));
    for (const dz of [-8, 0, 8, 15]) {
      g.ellipsoid(ax, ay + 10, az + dz, 3.5, 3.8, 3.0, moltenOrange);
      g.ellipsoid(ax, ay + 12, az + dz, 1.8, 2.0, 1.8, blazingYellow);
    }
  });

  addBone(bone, 'neck_0', 'torso', [0, bodyY + 2, 27], [30, 24, 22], [15, 10, 6], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 1, az + 10]], (x, y, z) => lavaHide(x, y, z, ay), 10);
  });

  addBone(bone, 'head', 'neck_0', [0, bodyY + 3, 37], [36, 24, 34], [18, 10, 6], (g, ax, ay, az) => {
    // Broad flattened salamander skull with neck ball-socket, sculpted open maw, closed pharynx wall, ribbed palate & fangs
    g.ellipsoid(ax, ay, az, 8.5, 6.0, 6.0, magmaCrimson);
    g.ellipsoid(ax, ay + 1, az + 11, 13, 7, 13, (x, y, z) => (y > ay + 3 ? basaltBlack(x, y, z) : magmaCrimson(x, y, z)));
    g.clearBox(ax - 8, ay - 5, az + 9, ax + 8, ay - 1, az + 24);
    g.box(ax - 9, ay - 6, az + 5, ax + 9, ay + 2, az + 8, pharynxDark);
    g.ellipsoid(ax, ay - 2, az + 7, 4.0, 2.5, 2.0, moltenOrange);
    for (let pz = az + 9; pz <= az + 21; pz += 2) {
      const hw = pz > az + 17 ? 5 : 7;
      g.box(ax - hw, ay, pz, ax + hw, ay + 1, pz, pz % 4 === 0 ? moltenOrange : palateCrimson);
    }
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 9, ay + 4, az + 14, 2.5, 2.5, 3.0, blazingYellow);
      g.box(ax + s * 6 - 1, ay - 2, az + 10, ax + s * 6 + 1, ay, az + 20, moltenOrange);
      // Upper fiery-ivory fangs along snout arcade
      g.box(ax + s * 7, ay - 3, az + 18, ax + s * 7, ay - 1, az + 19, paleBone);
      g.box(ax + s * 5, ay - 3, az + 21, ax + s * 5, ay - 1, az + 22, paleBone);
      g.set(ax + s * 2, ay - 2, az + 22, paleBone);
    }
  });

  addBone(bone, 'jaw', 'head', [0, bodyY - 2, 41], [28, 14, 28], [14, 7, 4], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 6.2, 3.6, 4.4, basaltBlack);
    g.ellipsoid(ax, ay, az + 9, 10, 3.5, 11, moltenOrange);
    g.ellipsoid(ax, ay - 1, az + 9, 9, 2.5, 10, basaltBlack);
    // Sculpted crimson-magma forked salamander tongue & lower fangs
    g.box(ax - 4, ay + 2, az + 2, ax + 4, ay + 3, az + 14, tongueRose);
    g.box(ax - 1, ay + 3, az + 4, ax + 1, ay + 3, az + 15, moltenOrange);
    g.box(ax - 3, ay + 3, az + 15, ax - 2, ay + 3, az + 17, blazingYellow);
    g.box(ax + 2, ay + 3, az + 15, ax + 3, ay + 3, az + 17, blazingYellow);
    for (const s of [-1, 1]) {
      g.box(ax + s * 6, ay + 2, az + 14, ax + s * 6, ay + 4, az + 15, paleBone);
      g.box(ax + s * 4, ay + 2, az + 17, ax + s * 4, ay + 4, az + 18, paleBone);
    }
  });

  // Ear_L / Ear_R: Symmetric 3-branched fiery flame-feathered external salamander gill crests!
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 11, bodyY + 5, 41], [26, 26, 24], [s < 0 ? 20 : 5, 6, 14], (g, ax, ay, az) => {
      for (let b = 0; b < 3; b += 1) {
        strand(
          g,
          [
            [ax, ay, az],
            [ax + s * (10 + b * 2), ay + 5 + b * 4, az - 5 - b * 2],
          ],
          b === 2 ? blazingYellow : moltenOrange,
          2.2 - b * 0.3
        );
      }
    });
  }

  // 4 splayed volcanic limbs (`leg_FL/FR/BL/BR_{upper,lower}` + `foot_*`) grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = `leg_${front ? 'F' : 'B'}${side}`;
      const parent = front ? 'torso' : 'pelvis';
      const hz = front ? 18 : -16;
      const hx = s * (front ? 13 : 11);
      addBone(bone, `${prefix}_upper`, parent, [hx, bodyY - 1, hz], [24, 22, 22], [s < 0 ? 17 : 6, 13, 11], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * 8, ay - 7, az + (front ? 2 : -2)]], basaltBlack, 4.6);
        g.ellipsoid(ax + s * 4, ay - 3, az, 4.8, 4.0, 4.5, moltenOrange);
      });
      addBone(bone, `${prefix}_lower`, `${prefix}_upper`, [hx + s * 8, 12, hz + (front ? 2 : -2)], [22, 20, 26], [s < 0 ? 13 : 8, 13, 10], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * 2, ay - 10, az + 3]], magmaCrimson, 3.8);
        // 4 splayed glowing lava claws grounded at y = 0 (ay - 12)
        for (const cx of [-3, 0, 3]) {
          strand(g, [[ax + s * 2, ay - 10, az + 3], [ax + s * 2 + cx, ay - 11, az + 10]], basaltBlack, 1.6);
          g.set(ax + s * 2 + cx, ay - 11, az + 11, moltenOrange);
        }
      });
    }
  }

  // Laterally-compressed flame-crested paddle tail (`tail_0 -> tail_1 -> tail_2`)
  addBone(bone, 'tail_0', 'pelvis', [0, bodyY - 1, -30], [26, 26, 28], [13, 10, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 3, ay - 3, az - 17]], (x, y, z) => lavaHide(x, y, z, ay), 6.5);
    g.box(ax + 1, ay + 4, az - 16, ax + 3, ay + 11, az - 2, moltenOrange);
  });
  addBone(bone, 'tail_1', 'tail_0', [3, bodyY - 4, -47], [24, 26, 28], [13, 10, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 5, ay - 2, az - 17]], magmaCrimson, 4.8);
    g.box(ax - 3, ay + 3, az - 16, ax - 1, ay + 11, az - 2, moltenOrange);
    g.box(ax - 2, ay + 9, az - 15, ax - 2, ay + 13, az - 3, blazingYellow);
  });
  addBone(bone, 'tail_2', 'tail_1', [-2, bodyY - 6, -64], [22, 26, 28], [11, 10, 22], (g, ax, ay, az) => {
    // Broad vertical flame-paddle rudder fin
    for (let dz = 0; dz >= -18; dz -= 1) {
      const h = Math.max(2, Math.round(9 * Math.sin(((19 + dz) / 19) * Math.PI)));
      g.box(ax - 2, ay - Math.round(h * 0.5), az + dz, ax + 1, ay + h, az + dz, dz % 3 === 0 ? blazingYellow : moltenOrange);
    }
  });

  return finalizeRig(complete);
}

const W05_ROC_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 1.82,
  sway: 0.052,
  lateral: 0.02,
  counter: 0.055,
  wingAsymmetry: 0.07,
  glideRatio: 0.52,
  wingLag: 0.64,
  tailLag: 0.48,
  crestLag: 0.28,
  breathHz: 0.4,
  breath: 0.01,
  curiosity: 0.2,
  idle: 'perch',
  windup: 0.44,
  strike: 0.18,
  recovery: 0.5,
});

const W05_ROC_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_pounce',
  'attack_wing_gust',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/**
 * 10. 绯瘴裂谷铁喙妖鹫 (c2_mon_crimson_miasma_carrion_roc, avian 20 bones / 19 DC, 4-fold wings=[4,4], vs = 0.021m)
 */
function buildCrimsonMiasmaCarrionRoc(id, ctx) {
  const vs = 0.021;
  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    motionProfile: W05_ROC_MOTION_PROFILE,
    availableActions: W05_ROC_ACTIONS,
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 34, -5], [36, 26, 30], [18, 13, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 13, 10, 12, rocCharcoal);
  });

  addBone(bone, 'torso', 'pelvis', [0, 40, 6], [42, 34, 38], [21, 15, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 3, az - 8, 10, 8.5, 6.5, rocCharcoal);
    g.ellipsoid(ax, ay + 2, az + 2, 16, 13, 15, (x, y, z) =>
      y > ay + 6 ? rocCharcoal(x, y, z) : (x + z) % 3 === 0 ? cockatriceCrimson(x, y, z) : rocCrimson(x, y, z)
    );
    g.ellipsoid(ax, ay + 12, az + 10, 14, 6, 10, (x, y, z) => ((x + y) % 3 === 0 ? cockatricePlum(x, y, z) : rocAshRuff(x, y, z)));
  });

  addBone(bone, 'neck_0', 'torso', [0, 53, 16], [24, 24, 24], [12, 6, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 6.0, 5.5, 6.0, rocAshRuff);
    strand(g, [[ax, ay, az], [ax, ay + 12, az + 8]], rocCrimson, 5.5);
    g.ellipsoid(ax, ay + 3, az + 2, 9, 4, 8, rocAshRuff);
  });

  // Head: Armored carrion-roc skull + hooked steel beak + sculpted oral cavity (closed throat wall + palatal ridge)
  addBone(bone, 'head', 'neck_0', [0, 65, 24], [28, 30, 38], [14, 7, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.4, 5.2, 5.4, rocCrimson);
    g.ellipsoid(ax, ay + 4, az + 4, 7.5, 6.5, 8.5, rocCrimson);
    g.ellipsoid(ax, ay + 8, az + 4, 6.0, 3.5, 7.5, paleBone);
    strand(g, [[ax, ay + 10, az + 3], [ax, ay + 20, az - 6]], paleBone, 2.2);
    // Closed pharyngeal throat back-wall + ribbed crimson palatal ridge inside hooked upper beak
    g.box(ax - 3, ay, az + 8, ax + 3, ay + 5, az + 11, pharynxDark);
    for (let pz = az + 11; pz <= az + 19; pz += 1) {
      g.box(ax - 2, ay + 2, pz, ax + 2, ay + 3, pz, pz % 2 === 0 ? palateCrimson : tongueRose);
    }
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 4, ay + 9, az + 2], [ax + s * 6, ay + 16, az - 5]], agedIvory, 1.6);
      g.ellipsoid(ax + s * 6, ay + 5, az + 7, 2.0, 2.2, 2.4, cockatriceCrimson);
      g.set(ax + s * 7, ay + 6, az + 8, blazingYellow);
      g.box(ax + s * 2, ay + 1, az + 13, ax + s * 3, ay + 2, az + 19, gothicSilver);
    }
    strand(g, [[ax, ay + 5, az + 11], [ax, ay + 4, az + 20], [ax, ay - 2, az + 24]], gothicSilver, 3.0);
  });

  addBone(bone, 'jaw', 'head', [0, 63, 32], [18, 14, 24], [9, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 3.8, 3.0, 3.6, rocCrimson);
    strand(g, [[ax, ay - 1, az], [ax, ay - 3, az + 12]], darkSteel, 2.2);
    // Pointed fleshy raptor tongue along lower mandible trough
    g.box(ax - 1, ay, az + 1, ax + 1, ay + 1, az + 9, tongueRose);
  });

  // 4-Fold soaring carrion-roc wings (wing_L/R_{shoulder,inner,wrist,tip} -> wings=[4,4], ~3.5m wingspan)
  stampFourFoldWingPair(bone, {
    parent: 'torso',
    cuts: [13, 30, 50, 67, 83],
    ridgeY: (u) => 48 + Math.round(16 * Math.sin(((u - 13) / 56) * Math.PI * 0.76)),
    leadZ: (u) => 8 + Math.round(4 * Math.sin(((u - 13) / 70) * Math.PI) - (u - 13) * 0.14),
    chordAt: (u, idx) => {
      const base = Math.max(5, Math.round(21 + 6 * Math.sin(((u - 13) / 70) * Math.PI) - Math.max(0, u - 50) * 0.52));
      const notch = idx === 3 && u % 4 === 0 ? 4 : 0;
      return Math.max(4, base - notch);
    },
    sparPaint: rocCharcoal,
    covertPaint: rocCharcoal,
    membranePaint: (x, y, z) => ((x + z) % 3 === 0 ? cockatriceCrimson(x, y, z) : rocCrimson(x, y, z)),
    clawPaint: null,
    thickness: 2,
  });

  // Heavy iron-hooked raptor legs & talons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 9, 32, 0], [20, 24, 22], [10, 18, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.8, 4.8, 4.8, rocCrimson);
      strand(g, [[ax, ay, az], [ax + s, ay - 15, az - 3]], rocCrimson, 4.6);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 10, 17, -3], [22, 24, 30], [11, 17, 10], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.6, 3.6, 3.6, darkSteel);
      strand(g, [[ax, ay, az], [ax, ay - 15, az + 5]], darkSteel, 3.0);
      for (const tx of [-4, 0, 4]) {
        strand(g, [[ax, ay - 15, az + 5], [ax + tx, ay - 16, az + 14]], gothicSilver, 1.7);
        g.box(ax + tx - 1, ay - 17, az + 14, ax + tx + 1, ay - 15, az + 16, abyssIron);
      }
      strand(g, [[ax, ay - 15, az + 4], [ax, ay - 16, az - 4]], gothicSilver, 1.6);
      g.set(ax, ay - 17, az - 4, abyssIron);
    });
  }

  // Broad fanned wedge tail feathers (tail_0 -> tail_1)
  addBone(bone, 'tail_0', 'pelvis', [0, 33, -15], [34, 18, 26], [17, 9, 20], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.0, 3.5, 4.5, rocCharcoal);
    for (let dz = 0; dz >= -16; dz -= 1) {
      const hw = 6 + Math.round((-dz) * 0.45);
      g.box(ax - hw, ay - 1, az + dz, ax + hw, ay + 1, az + dz, rocCharcoal);
    }
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 32, -31], [42, 16, 24], [21, 8, 18], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.0, 2.5, 3.5, rocCrimson);
    for (let dz = 0; dz >= -14; dz -= 1) {
      const hw = 12 + Math.round((-dz) * 0.4);
      g.box(ax - hw, ay - 1, az + dz, ax + hw, ay, az + dz, dz < -9 ? cockatriceCrimson : rocCrimson);
    }
  });

  return finalizeRig(complete);
}

/* ==========================================================================
 * GROUP B: 4 ABYSSAL & OVERWORLD COLOSSUS BOSSES (LOD0 <= 320,000v, <= 36 DC)
 * ========================================================================== */

/**
 * 11. 【Boss】沉冠古钟楼青铜守望巨像 (`c2_mon_boss_sunken_belfry_bronze_colossus`, `biped` 19 bones `roar`, vs = 0.024m)
 * Monumental verdigris-patinated & gilded temple-bronze colossus, hollow rib-arch chest housing a swinging
 * golden clockwork pendulum bell & azure sacred-fire furnace core, twin ruined bell-tower shoulder pauldrons,
 * colossal bronze warhammer-halberd arm & fluted temple-pillar greaves!
 */
const W13_COLOSSUS_MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  strideHz: 0.56,
  sway: 0.048,
  lateral: 0.055,
  counter: 0.07,
  tailLag: 0.52,
  crestLag: 0.26,
  breathHz: 0.28,
  breath: 0.026,
  curiosity: 0.12,
  idle: 'guard',
  windup: 0.92,
  strike: 0.24,
  recovery: 0.78,
});

const W13_COLOSSUS_ACTIONS = Object.freeze([
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_stomp',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildBossSunkenBelfryBronzeColossus(id, ctx) {
  const vs = 0.024;
  const dBronze = dressedBoss(antiqueBronze, 6, 4, 6);
  const dVerdigris = dressedBoss(verdigrisPatina, 6, 4, 6);
  const dDeepVerd = dressedBoss(deepVerdigris, 6, 4, 6);
  const dGold = dressedBoss(gildedGold, 6, 4, 6);
  const dBrass = dressedBoss(brightBrass, 6, 4, 6);
  const dOak = dressedBoss(darkOak, 6, 4, 6);

  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    motionProfile: W13_COLOSSUS_MOTION_PROFILE,
    availableActions: W13_COLOSSUS_ACTIONS,
    solve(n, t, clip) {
      if (n.name === 'bell_pendulum') {
        n.rotation.z = (clip === 'roar' || clip === 'attack' ? 0.48 : 0.22) * Math.sin(t * 4.5);
      } else if (clip === 'roar' && n.name === 'arm_R_upper') {
        n.rotation.x -= 0.75 + 0.2 * Math.sin(t * 4);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const bronzePatina = (x, y, z) => {
    const bx = Math.floor(x / 6);
    const by = Math.floor(y / 4);
    const bz = Math.floor(z / 6);
    if ((bx + by + bz) % 7 === 0) return dVerdigris(x, y, z);
    if ((bx + by) % 6 === 0) return dGold(x, y, z);
    return dBronze(x, y, z);
  };

  // Pelvis: Temple plinth waist girdle & hanging bronze clockwork pteruges
  addBone(bone, 'pelvis', 'root', [0, 68, 0], [56, 30, 42], [28, 14, 21], (g, ax, ay, az) => {
    g.box(ax - 18, ay - 2, az - 13, ax + 18, ay + 10, az + 13, bronzePatina);
    g.box(ax - 20, ay + 6, az - 14, ax + 20, ay + 11, az + 14, dGold);
    for (let px = -15; px <= 15; px += 6) {
      g.box(ax + px - 2, ay - 12, az + 11, ax + px + 2, ay - 1, az + 13, dVerdigris);
    }
  });

  // Torso: Cathedral-arch bronze chest with hollowed sanctuary housing azure sacred-fire furnace core!
  addBone(bone, 'torso', 'pelvis', [0, 78, 0], [68, 52, 48], [34, 6, 24], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 16, 8, 13, dDeepVerd);
    g.ellipsoid(ax, ay + 20, az, 26, 22, 18, bronzePatina);
    // Gilded temple arch frame on chest front & back
    g.box(ax - 16, ay + 6, az - 15, ax + 16, ay + 36, az + 15, dBronze);
    // Hollow through-chest belfry arch window!
    g.clearBox(ax - 10, ay + 10, az - 18, ax + 10, ay + 31, az + 19);
    // Gilded arch pillars & azure sacred-fire furnace core burning at the bottom of the chest sanctuary
    for (const s of [-1, 1]) {
      g.box(ax + s * 11 - 1, ay + 8, az + 12, ax + s * 11 + 1, ay + 33, az + 16, dGold);
    }
    g.box(ax - 12, ay + 32, az + 12, ax + 12, ay + 35, az + 16, dBrass);
    g.ellipsoid(ax, ay + 12, az, 7, 4, 7, sporeCyan);
    g.ellipsoid(ax, ay + 15, az, 4.5, 4, 4.5, sporeIce);
    // Rear clockwork gear wheel relief on colossus back
    g.ellipsoid(ax, ay + 22, az - 16, 13, 13, 2.5, dGold);
    g.clearBox(ax - 5, ay + 17, az - 19, ax + 5, ay + 27, az - 15);
  });

  // Swinging golden belfry bell & pendulum suspended inside the hollow chest cavity!
  addBone(bone, 'bell_pendulum', 'torso', [0, 108, 2], [24, 26, 24], [12, 20, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 4.2, 3.2, 4.2, dGold);
    strand(g, [[ax, ay, az], [ax, ay - 7, az]], dGold, 1.8);
    g.ellipsoid(ax, ay - 10, az, 6, 5, 6, dBrass);
    g.box(ax - 7, ay - 15, az - 7, ax + 7, ay - 12, az + 7, dGold);
    g.ellipsoid(ax, ay - 17, az, 2.5, 2.5, 2.5, sporeCyan);
  });

  addBone(bone, 'neck_0', 'torso', [0, 118, 0], [32, 16, 32], [16, 4, 16], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 5, az, 11, 6, 11, dDeepVerd);
  });

  // Head: Astral-crowned bronze colossus helm with glowing turquoise sanctuary visor
  addBone(bone, 'head', 'neck_0', [0, 126, 0], [44, 44, 42], [22, 5, 21], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 12, az + 1, 13, 14, 13, bronzePatina);
    g.box(ax - 10, ay + 10, az + 11, ax + 10, ay + 15, az + 15, dGold);
    g.box(ax - 8, ay + 12, az + 15, ax + 8, ay + 13, az + 16, sporeCyan);
    // Tall sunken-crown belfry spires atop head
    g.box(ax - 13, ay + 21, az - 11, ax + 13, ay + 24, az + 12, dGold);
    for (const sx of [-11, -4, 4, 11]) {
      strand(g, [[ax + sx, ay + 24, az + 8], [ax + sx, ay + 35, az + 9]], dBrass, 1.8);
    }
    strand(g, [[ax, ay + 24, az], [ax, ay + 37, az]], dGold, 2.4);
  });

  addBone(bone, 'jaw', 'head', [0, 128, 6], [28, 16, 26], [14, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 6.2, 4.2, 4.6, dDeepVerd);
    g.box(ax - 8, ay - 4, az, ax + 8, ay + 2, az + 10, dBronze);
    g.box(ax - 5, ay - 3, az + 9, ax + 5, ay + 1, az + 11, dVerdigris);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 13, 138, 0], [18, 22, 18], [s < 0 ? 14 : 3, 6, 9], (g, ax, ay, az) => {
      g.box(ax + (s < 0 ? -7 : 1), ay, az - 4, ax + (s < 0 ? -1 : 7), ay + 13, az + 4, dVerdigris);
      g.box(ax + (s < 0 ? -8 : 1), ay + 4, az - 2, ax + (s < 0 ? -1 : 8), ay + 8, az + 2, dGold);
    });
  }

  // Twin Ruined Bell-Tower Shoulder Pauldrons (`arm_L/R_upper`) + Aegis Shield & Colossal Bronze Warhammer!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 26, 110, 0], [36, 48, 36], [s < 0 ? 24 : 11, 24, 18], (g, ax, ay, az) => {
      const tx = ax + s * 4;
      g.ellipsoid(ax, ay, az, 6.8, 6.2, 6.8, dDeepVerd);
      g.box(tx - 10, ay - 2, az - 10, tx + 10, ay + 16, az + 10, bronzePatina);
      g.box(tx - 12, ay - 3, az - 12, tx + 12, ay, az + 12, dGold);
      g.clearBox(tx - 4, ay + 3, az - 12, tx + 4, ay + 12, az + 12);
      g.ellipsoid(tx, ay + 9, az, 3, 3.5, 3, dBrass);
      g.box(tx - 9, ay + 16, az - 9, tx + 6, ay + 21, az + 8, dVerdigris);
      // Massive bronze upper arm column
      strand(g, [[ax, ay - 2, az], [ax + s * 5, ay - 21, az + 3]], dBronze, 6.0);
    });

    if (s < 0) {
      // Left forearm + colossal verdigris-and-gold temple doorway tower shield
      addBone(bone, 'arm_L_lower', 'arm_L_upper', [-31, 89, 3], [36, 68, 50], [22, 34, 12], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 5.8, 5.5, 5.8, dDeepVerd);
        strand(g, [[ax, ay, az], [ax - 2, ay - 14, az + 14]], bronzePatina, 5.2);
        // Monumental arched belfry bulwark shield
        g.box(ax - 11, ay - 30, az + 4, ax - 7, ay + 24, az + 32, bronzePatina);
        g.box(ax - 12, ay - 31, az + 3, ax - 10, ay + 25, az + 6, dGold);
        g.box(ax - 12, ay - 31, az + 30, ax - 10, ay + 25, az + 33, dGold);
        g.box(ax - 12, ay + 22, az + 3, ax - 10, ay + 26, az + 33, dGold);
        g.ellipsoid(ax - 12, ay - 2, az + 18, 2.5, 8, 8, dBrass);
        g.ellipsoid(ax - 13, ay - 2, az + 18, 2.0, 4, 4, sporeCyan);
      });
    } else {
      // Right forearm + colossal bronze temple warhammer-halberd!
      addBone(bone, 'arm_R_lower', 'arm_R_upper', [31, 89, 3], [38, 108, 62], [14, 44, 14], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 5.8, 5.5, 5.8, dDeepVerd);
        strand(g, [[ax, ay, az], [ax + 2, ay - 14, az + 15]], bronzePatina, 5.2);
        // Thick bronze-shod timber haft running vertically through grip
        g.box(ax, ay - 40, az + 14, ax + 4, ay + 58, az + 18, dOak);
        for (const ry of [-36, -18, 0, 18, 36]) {
          g.box(ax - 1, ay + ry, az + 13, ax + 5, ay + ry + 3, az + 19, dGold);
        }
        // Colossal bell-shaped bronze warhammer block + back crescent halberd fluke + top spire!
        g.box(ax - 7, ay + 36, az + 4, ax + 11, ay + 50, az + 32, bronzePatina);
        g.box(ax - 8, ay + 38, az + 28, ax + 12, ay + 48, az + 35, dGold);
        g.ellipsoid(ax + 2, ay + 43, az + 16, 10, 4, 4, sporeCyan);
        strand(g, [[ax + 2, ay + 50, az + 16], [ax + 2, ay + 61, az + 16]], dBrass, 2.6);
      });
    }
  }

  // Rear bronze counterweight tail-skirt (`tail_0`)
  addBone(bone, 'tail_0', 'pelvis', [0, 67, -12], [36, 28, 20], [18, 22, 12], (g, ax, ay, az) => {
    g.box(ax - 13, ay - 18, az - 4, ax + 13, ay, az + 2, dDeepVerd);
    g.box(ax - 14, ay - 19, az - 5, ax + 14, ay - 15, az + 2, dGold);
  });

  // Heavy fluted architectural temple-pillar legs & stepped plinth sabatons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 12, 64, 0], [28, 38, 28], [14, 32, 14], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 7.6, 7.0, 7.6, dDeepVerd);
      strand(g, [[ax, ay, az], [ax + s, ay - 28, az + 1]], bronzePatina, 7.2);
      g.box(ax + s - 6, ay - 30, az + 4, ax + s + 6, ay - 22, az + 9, dGold);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 13, 36, 1], [30, 36, 30], [15, 30, 15], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 7.2, 6.4, 7.2, dBronze);
      strand(g, [[ax, ay, az], [ax, ay - 26, az - 1]], dDeepVerd, 6.8);
      g.box(ax - 7, ay - 6, az - 7, ax + 7, ay - 2, az + 7, dGold);
    });
    addBone(bone, `foot_${side}`, `leg_${side}_lower`, [s * 13, 10, 0], [30, 16, 38], [15, 10, 14], (g, ax, ay, az) => {
      g.box(ax - 9, ay - 10, az - 10, ax + 9, ay - 5, az + 17, dGold);
      g.box(ax - 8, ay - 5, az - 8, ax + 8, ay + 1, az + 14, bronzePatina);
    });
  }

  return finalizeRig(complete);
}

const W05_CHIMERA_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 1.18,
  sway: 0.06,
  lateral: 0.032,
  counter: 0.065,
  wingAsymmetry: 0.06,
  glideRatio: 0.44,
  wingLag: 0.65,
  tailLag: 0.72,
  crestLag: 0.3,
  breathHz: 0.34,
  breath: 0.02,
  curiosity: 0.14,
  idle: 'guard',
  windup: 0.62,
  strike: 0.21,
  recovery: 0.64,
});

const W05_CHIMERA_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_wing_gust',
  'attack_breath',
  'attack_tail_sweep',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/**
 * 12. 【Boss】烬冠双首炎狮奇美拉领主 (c2_mon_boss_cinder_crown_chimera_lord, 25 bones / 24 DC <= 24, wings=[4,4], vs = 0.025m)
 */
function buildBossCinderCrownChimeraLord(id, ctx) {
  const vs = 0.025;
  const dCrimson = dressedBoss(magmaCrimson);
  const dBasalt = dressedBoss(basaltBlack);
  const dOrange = dressedBoss(moltenOrange);
  const dGold = dressedBoss(gildedGold);
  const dYellow = dressedBoss(blazingYellow);
  const dAmber = dressedBoss(amberHoney);
  const dEmerald = dressedBoss(serpentEmerald);
  const dLime = dressedBoss(serpentLime);

  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    lodStep: 3,
    motionProfile: W05_CHIMERA_MOTION_PROFILE,
    availableActions: W05_CHIMERA_ACTIONS,
    solve(n, t, clip) {
      if (n.name === 'head_aux') {
        n.rotation.y += 0.24 * Math.sin(t * 3.5 + 1.2);
        n.rotation.x += clip === 'attack' ? 0.36 * Math.sin(t * 5) : 0.1 * Math.cos(t * 2.5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const chimeraBodyPaint = (x, y, z, cy) =>
    y < cy - 8
      ? dAmber(x, y, z)
      : y > cy + 5
        ? dBasalt(x, y, z)
        : (Math.floor(x / 3) + Math.floor(z / 3)) % 5 === 0
          ? dOrange(x, y, z)
          : dCrimson(x, y, z);

  const Y = 38;
  const Z = 20;

  // 1. Pelvis
  addBone(bone, 'pelvis', 'root', [0, Y, -Z], [36, 36, 42], [18, 16, 19], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 2, 13, 12, 17, (x, y, z) => chimeraBodyPaint(x, y, z, ay));
    for (const dz of [-8, 2]) {
      g.box(ax - 1, ay + 11, az + dz - 2, ax + 1, ay + 16, az + dz + 2, dOrange);
    }
  });

  // 2. Torso with blazing solar-gold lion mane
  addBone(bone, 'torso', 'pelvis', [0, Y + 3, Z - 6], [46, 42, 50], [23, 17, 23], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 2, az - 17, 11, 10, 7, (x, y, z) => chimeraBodyPaint(x, y, z, ay));
    g.ellipsoid(ax, ay, az, 15, 13.5, 20, (x, y, z) => chimeraBodyPaint(x, y, z, ay));
    g.ellipsoid(ax, ay + 3, az + 14, 17, 15, 9, (x, y, z) =>
      (Math.floor(x / 4) + Math.floor(y / 4)) % 3 === 0 ? dYellow(x, y, z) : y > ay + 6 ? dOrange(x, y, z) : dGold(x, y, z)
    );
  });

  // 3. Primary Neck (neck_0)
  addBone(bone, 'neck_0', 'torso', [3, Y + 9, Z + 12], [30, 30, 26], [15, 11, 7], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 7.5, 7.5, 7, dGold);
    strand(g, [[ax, ay, az], [ax, ay + 8, az + 11]], dOrange, 7.8);
  });

  // 4. Primary Cinder-Crown Solar Lion Head (head) with sculpted fanged oral cavity + closed throat wall
  addBone(bone, 'head', 'neck_0', [3, Y + 17, Z + 23], [40, 40, 40], [20, 12, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 8, 8, 8, dCrimson);
    g.ellipsoid(ax, ay + 3, az + 8, 11, 10, 11, dCrimson);
    g.box(ax - 7, ay - 1, az + 12, ax + 7, ay + 5, az + 24, dGold);
    // Open roaring lion maw cavity + closed throat back-wall + ribbed crimson palate
    g.clearBox(ax - 5, ay - 1, az + 15, ax + 5, ay + 1, az + 24);
    g.box(ax - 6, ay - 2, az + 12, ax + 6, ay + 4, az + 14, pharynxDark);
    for (let pz = az + 15; pz <= az + 23; pz += 1) {
      g.box(ax - 4, ay + 2, pz, ax + 4, ay + 2, pz, pz % 2 === 0 ? palateCrimson : dOrange);
    }
    g.ellipsoid(ax, ay + 4, az + 24, 3.5, 2.2, 2.5, dBasalt);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 7, ay + 5, az + 14, 2.2, 2.2, 2.4, dYellow);
      // Lion ears + Burning Obsidian Cinder Crown horns
      strand(g, [[ax + s * 9, ay + 8, az + 6], [ax + s * 13, ay + 14, az + 2]], dGold, 2.2);
      strand(g, [[ax + s * 5, ay + 1, az + 21], [ax + s * 5, ay - 4, az + 22]], paleBone, 1.5);
      g.set(ax + s * 2, ay, az + 23, paleBone);
      strand(
        g,
        [
          [ax + s * 6, ay + 10, az + 8],
          [ax + s * 12, ay + 19, az],
          [ax + s * 15, ay + 26, az - 7],
        ],
        dBasalt,
        2.5
      );
      g.ellipsoid(ax + s * 15, ay + 27, az - 7, 2.4, 2.8, 2.4, dYellow);
    }
    for (const cx of [-4, 0, 4]) {
      strand(g, [[ax + cx, ay + 11, az + 10], [ax + cx, ay + 20 + (cx === 0 ? 4 : 0), az + 8]], cx === 0 ? dOrange : dBasalt, 1.9);
    }
  });

  // 5. Primary Jaw (jaw) with blazing tongue & lower canines
  addBone(bone, 'jaw', 'head', [3, Y + 12, Z + 31], [24, 16, 24], [12, 8, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az - 1, 5.5, 4.0, 5.0, dCrimson);
    g.box(ax - 6, ay - 2, az, ax + 6, ay, az + 13, dCrimson);
    g.box(ax - 4, ay + 1, az + 2, ax + 4, ay + 1, az + 11, tongueRose);
    g.box(ax - 2, ay + 1, az + 4, ax + 2, ay + 2, az + 9, dOrange);
    strand(g, [[ax, ay - 3, az + 6], [ax, ay - 7, az + 3]], dGold, 2.2);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 4, ay + 1, az + 12], [ax + s * 4, ay + 4, az + 13]], paleBone, 1.3);
    }
  });

  // 6. Secondary Articulated Horned Obsidian Daemon-Ram/Wyrm Head on Left Shoulder (head_aux) with open oral cavity
  addBone(bone, 'head_aux', 'torso', [-11, Y + 10, Z + 8], [36, 36, 40], [21, 8, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 6.2, 6.0, 6.2, dBasalt);
    strand(g, [[ax, ay, az], [ax - 6, ay + 11, az + 11]], dBasalt, 5.8);
    const hx = ax - 6;
    const hy = ay + 12;
    const hz = az + 12;
    g.ellipsoid(hx, hy + 2, hz + 5, 7.2, 6.2, 8.5, dBasalt);
    // Open daemon-ram upper/lower jaws with closed throat wall, glowing molten palate & fangs
    g.box(hx - 4, hy + 1, hz + 8, hx + 4, hy + 4, hz + 17, dBasalt);
    g.box(hx - 4, hy - 3, hz + 8, hx + 4, hy - 2, hz + 16, dCrimson);
    g.box(hx - 4, hy - 2, hz + 7, hx + 4, hy + 3, hz + 9, pharynxDark);
    g.box(hx - 2, hy - 1, hz + 10, hx + 2, hy - 1, hz + 15, tongueRose);
    for (const s of [-1, 1]) {
      g.ellipsoid(hx + s * 5, hy + 4, hz + 9, 1.8, 1.8, 2.0, dOrange);
      g.box(hx + s * 3, hy - 1, hz + 15, hx + s * 3, hy + 1, hz + 16, paleBone);
      strand(
        g,
        [
          [hx + s * 5, hy + 6, hz + 4],
          [hx + s * 10, hy + 13, hz - 3],
          [hx + s * 12, hy + 7, hz - 8],
        ],
        agedIvory,
        2.2
      );
    }
  });

  // 7..14. Four-Fold Blazing Dragon Wings (wing_L/R_{shoulder,inner,wrist,tip} -> 8 bones, wings=[4,4], ~4.5m wingspan!)
  stampFourFoldWingPair(bone, {
    parent: 'torso',
    cuts: [12, 32, 53, 71, 86],
    ridgeY: (u) => Y + 10 + Math.round(16 * Math.sin(((u - 12) / 56) * Math.PI * 0.74)),
    leadZ: (u) => Z - 3 + Math.round(4 * Math.sin(((u - 12) / 74) * Math.PI) - (u - 12) * 0.14),
    chordAt: (u) => Math.max(5, Math.round(18 + 6 * Math.sin(((u - 12) / 74) * Math.PI) - Math.max(0, u - 53) * 0.45)),
    sparPaint: dBasalt,
    covertPaint: dCrimson,
    membranePaint: (x, y, z) => ((Math.floor(x / 6) + Math.floor(z / 6)) % 4 === 0 ? dOrange(x, y, z) : dCrimson(x, y, z)),
    clawPaint: dGold,
    thickness: 1,
  });

  // 15..22. Four Muscular Lion-Drake Limbs (leg_FL/FR/BL/BR_{upper,lower} with integrated clawed paws grounded at y = 0 -> 8 bones)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hx = s * (front ? 13 : 11);
      const hz = front ? Z + 4 : -Z;
      const bend = (front ? -1 : 1) * 7;
      addBone(bone, `${key}_upper`, front ? 'torso' : 'pelvis', [hx, Y - 2, hz], [22, 28, 26], [11, 20, 13], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay - 2, az, 5.8, 6.5, 5.8, front ? dOrange : dCrimson);
        strand(g, [[ax, ay, az], [ax, ay - 16, az + bend]], dCrimson, 4.8);
      });
      addBone(bone, `${key}_lower`, `${key}_upper`, [hx, 20, hz + bend], [22, 26, 30], [11, 20, 15], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 4.6, 4.6, 4.6, dCrimson);
        strand(g, [[ax, ay, az], [ax, ay - 17, az - bend]], dBasalt, 3.8);
        const pz = az - bend + 2;
        g.box(ax - 5, 0, pz - 4, ax + 5, 4, pz + 5, dBasalt);
        for (const cx of [-3, 0, 3]) {
          g.box(ax + cx - 1, 0, pz + 5, ax + cx + 1, 2, pz + 9, dGold);
        }
      });
    }
  }

  // 23..24. Two-Segment Venomous Scorpion-Serpent Stinger Tail (tail_0 -> tail_1 -> total 24 draw calls <= 24!)
  addBone(bone, 'tail_0', 'pelvis', [0, Y + 2, -Z - 14], [22, 26, 32], [11, 10, 25], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5.0, 4.8, 5.0, dEmerald);
    strand(g, [[ax, ay, az], [ax, ay + 7, az - 20]], dEmerald, 4.4);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, Y + 9, -Z - 34], [22, 34, 34], [11, 8, 24], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 4.4, 4.4, 4.4, dEmerald);
    strand(g, [[ax, ay, az], [ax, ay + 13, az - 15], [ax, ay + 20, az - 6]], dLime, 3.5);
    g.ellipsoid(ax, ay + 19, az - 9, 4.6, 4.2, 5.0, toxicViolet);
    strand(g, [[ax, ay + 21, az - 6], [ax, ay + 17, az + 2]], hydraAcidLime, 1.6);
  });

  return finalizeRig(complete);
}

const W05_BEHEMOTH_MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  strideHz: 0.62,
  sway: 0.055,
  lateral: 0.048,
  counter: 0.06,
  tailLag: 0.58,
  crestLag: 0.26,
  breathHz: 0.28,
  breath: 0.028,
  curiosity: 0.1,
  idle: 'guard',
  windup: 0.92,
  strike: 0.26,
  recovery: 0.72,
});

const W05_BEHEMOTH_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'attack_tail_sweep',
  'attack_breath',
  'roar',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/**
 * 13. 【Boss】霜脊寒铁披甲古战犸 (c2_mon_boss_frostspine_ironclad_behemoth, quadruped 24 bones / 23 DC, vs = 0.025m)
 */
function buildBossFrostspineIroncladBehemoth(id, ctx) {
  const vs = 0.025;
  const dShag = dressedBoss(behemothShag);
  const dFrostIron = dressedBoss(frostIron);
  const dAbyssIron = dressedBoss(abyssIron);
  const dSilver = dressedBoss(gothicSilver);
  const dGold = dressedBoss(gildedGold);
  const dRime = dressedBoss(rimeWhite);
  const dGlacier = dressedBoss(glacierBlue);
  const dCrystal = dressedBoss(crystalIce);
  const dCyan = dressedBoss(sporeCyan);

  const { bone, complete } = rig(id, vs, 'quadruped', ctx, {
    lodStep: 3,
    motionProfile: W05_BEHEMOTH_MOTION_PROFILE,
    availableActions: W05_BEHEMOTH_ACTIONS,
    solve(n, t, clip) {
      if (n.name === 'trunk_0') {
        n.rotation.x += (clip === 'attack' ? -0.55 : 0.22) * Math.sin(t * 3.5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const Y = 42;
  const Z = 21;

  // Pelvis: Shaggy frost-furred hindquarters clad in riveted iron barding & glacier obelisk spires
  addBone(bone, 'pelvis', 'root', [0, Y, -Z], [46, 52, 46], [23, 18, 22], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 2, 16, 14.5, 18, (x, y, z) => (y > ay + 3 ? dFrostIron(x, y, z) : dShag(x, y, z)));
    for (const s of [-1, 1]) {
      g.box(ax + s * 15 - 2, ay - 7, az - 11, ax + s * 15 + 2, ay + 5, az + 11, dAbyssIron);
      g.box(ax + s * 17, ay - 9, az - 7, ax + s * 18, ay + 2, az - 5, dSilver);
      g.box(ax + s * 17, ay - 9, az + 5, ax + s * 18, ay + 2, az + 7, dSilver);
    }
    g.box(ax - 3, ay + 12, az - 7, ax + 1, ay + 27, az - 2, dGlacier);
    g.box(ax - 1, ay + 12, az + 2, ax + 3, ay + 29, az + 7, dCrystal);
  });

  // Torso: Mountainous armored war-behemoth hump crowned with glacier crystal peaks & siege barding
  addBone(bone, 'torso', 'pelvis', [0, Y + 4, -4 + Z], [52, 68, 52], [26, 18, 25], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 2, az - 17, 13, 12, 7, dShag);
    g.ellipsoid(ax, ay, az, 18, 16, 21, (x, y, z) => (y > ay + 4 ? dFrostIron(x, y, z) : dShag(x, y, z)));
    g.box(ax - 19, ay - 4, az - 12, ax + 19, ay + 8, az + 14, dFrostIron);
    g.box(ax - 20, ay + 5, az - 11, ax + 20, ay + 8, az + 13, dGold);
    const spires = [
      [-3, 3, 13, 44, -2, 4, dCyan],
      [-9, -3, 12, 36, -8, -2, dGlacier],
      [3, 9, 12, 38, -6, 0, dCrystal],
      [-8, -2, 12, 33, 5, 10, dCrystal],
      [2, 8, 12, 35, 6, 11, dGlacier],
    ];
    for (const [x0, x1, y0, y1, z0, z1, mat] of spires) {
      g.box(ax + x0, ay + y0, az + z0, ax + x1, ay + y1, az + z1, mat);
      g.box(ax + x0 + 1, ay + y1, az + z0 + 1, ax + x1 - 1, ay + y1 + 3, az + z1 - 1, dRime);
    }
  });

  addBone(bone, 'neck_0', 'torso', [0, Y + 2, Z + 14], [32, 28, 20], [16, 13, 6], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 10.5, 10.5, 6, dFrostIron);
    strand(g, [[ax, ay, az], [ax, ay - 1, az + 8]], dFrostIron, 10.0);
  });

  // Head: Siege-armored war-mammoth skull + twin frost-iron tusks + sculpted open oral cavity & closed throat back-wall
  addBone(bone, 'head', 'neck_0', [0, Y + 1, Z + 22], [62, 44, 56], [31, 20, 9], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 9.5, 9.5, 6, dShag);
    g.ellipsoid(ax, ay + 3, az + 9, 12.5, 12, 12, dShag);
    g.box(ax - 11, ay + 2, az + 11, ax + 11, ay + 15, az + 20, dAbyssIron);
    g.box(ax - 3, ay + 4, az + 19, ax + 3, ay + 17, az + 22, dGold);
    g.clearBox(ax - 5, ay - 6, az + 9, ax + 5, ay - 2, az + 17);
    g.box(ax - 6, ay - 6, az + 6, ax + 6, ay - 1, az + 9, pharynxDark);
    for (let pz = az + 10; pz <= az + 16; pz += 1) {
      g.box(ax - 4, ay - 2, pz, ax + 4, ay - 2, pz, pz % 2 === 0 ? palateCrimson : tongueRose);
    }
    for (const s of [-1, 1]) {
      g.box(ax + s * 4, ay - 3, az + 11, ax + s * 5, ay - 3, az + 15, dRime);
      g.ellipsoid(ax + s * 11, ay + 6, az + 14, 2.0, 2.0, 2.2, dCyan);
      strand(
        g,
        [
          [ax + s * 9, ay - 4, az + 15],
          [ax + s * 16, ay - 11, az + 28],
          [ax + s * 19, ay - 4, az + 39],
          [ax + s * 15, ay + 10, az + 43],
        ],
        dRime,
        3.1
      );
      g.box(ax + s * 16 - 3, ay - 14, az + 26, ax + s * 16 + 3, ay - 7, az + 30, dAbyssIron);
      g.box(ax + s * 18 - 3, ay - 7, az + 37, ax + s * 18 + 3, ay, az + 41, dGold);
    }
  });

  // Articulated armored war-trunk (trunk_0)
  addBone(bone, 'trunk_0', 'head', [0, Y - 2, Z + 40], [18, 38, 20], [9, 31, 7], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 4.2, 4.2, 4.2, dShag);
    strand(
      g,
      [
        [ax, ay, az],
        [ax, ay - 13, az + 4],
        [ax, ay - 24, az + 2],
      ],
      dShag,
      3.8
    );
    for (const ry of [-5, -12, -19]) {
      g.box(ax - 4, ay + ry - 1, az + 2, ax + 4, ay + ry + 1, az + 6, dFrostIron);
    }
  });

  // Jaw: Articulated lower iron-plated mandible with fleshy tongue & lower molar ridges
  addBone(bone, 'jaw', 'head', [0, Y - 7, Z + 30], [20, 14, 20], [10, 8, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az - 1, 5.0, 3.6, 4.0, dFrostIron);
    g.box(ax - 5, ay - 2, az, ax + 5, ay + 1, az + 11, dFrostIron);
    g.box(ax - 3, ay + 2, az + 2, ax + 3, ay + 2, az + 8, tongueRose);
    for (const s of [-1, 1]) {
      g.box(ax + s * 4, ay + 2, az + 3, ax + s * 4, ay + 2, az + 7, dRime);
    }
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 12, Y + 5, Z + 28], [16, 20, 14], [s < 0 ? 12 : 3, 13, 7], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.0, 3.0, 3.0, dShag);
      g.box(ax + (s < 0 ? -7 : 1), ay - 8, az - 2, ax + (s < 0 ? -1 : 7), ay + 3, az + 2, dShag);
      g.box(ax + (s < 0 ? -8 : 1), ay - 9, az - 2, ax + (s < 0 ? -1 : 8), ay - 6, az + 2, dFrostIron);
    });
  }

  // 4 Seismic Iron-Shackled Pillar Legs (leg_FL/FR/BL/BR_{upper,lower} + hoof_*) grounded cleanly at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hx = s * (front ? 15 : 13);
      const hz = front ? Z + 4 : -Z;
      addBone(bone, `${key}_upper`, front ? 'torso' : 'pelvis', [hx, Y - 3, hz], [22, 26, 22], [11, 20, 11], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 6.6, 6.2, 6.6, dShag);
        g.box(ax - 5, ay - 18, az - 5, ax + 5, ay, az + 5, dShag);
        g.box(ax - 6, ay - 14, az + 3, ax + 6, ay - 6, az + 7, dFrostIron);
      });
      addBone(bone, `${key}_lower`, `${key}_upper`, [hx, 21, hz], [20, 24, 20], [10, 18, 10], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 6.0, 5.5, 6.0, dFrostIron);
        g.box(ax - 5, ay - 15, az - 5, ax + 5, ay, az + 5, dFrostIron);
        g.box(ax - 6, ay - 11, az - 6, ax + 6, ay - 8, az + 6, dGold);
      });
      addBone(bone, `hoof_${front ? 'F' : 'B'}${side}`, `${key}_lower`, [hx, 6, hz], [20, 12, 22], [10, 6, 9], (g, ax, ay, az) => {
        g.box(ax - 6, 0, az - 6, ax + 6, 6, az + 8, dAbyssIron);
        for (const tx of [-4, 0, 4]) {
          g.box(ax + tx - 1, 0, az + 7, ax + tx + 1, 3, az + 10, dRime);
        }
      });
    }
  }

  // Heavy Spiked Iron-Flail Tail (tail_0 -> tail_1 -> tail_2)
  addBone(bone, 'tail_0', 'pelvis', [0, Y - 2, -Z - 16], [18, 18, 20], [9, 9, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 4.0, 4.0, 4.0, dShag);
    strand(g, [[ax, ay, az], [ax, ay - 5, az - 9]], dShag, 3.6);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, Y - 7, -Z - 25], [16, 18, 18], [8, 9, 13], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 3.2, 3.2, 3.2, dFrostIron);
    strand(g, [[ax, ay, az], [ax, ay - 5, az - 8]], dFrostIron, 2.8);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, Y - 12, -Z - 33], [20, 20, 20], [10, 10, 13], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 2.8, 2.8, 2.8, dSilver);
    strand(g, [[ax, ay, az], [ax, ay - 3, az - 7]], dSilver, 2.2);
    g.box(ax - 5, ay - 9, az - 12, ax + 5, ay - 1, az - 4, dAbyssIron);
    for (const sx of [-6, 6]) g.box(ax + sx, ay - 6, az - 9, ax + sx, ay - 4, az - 7, dCrystal);
  });

  return finalizeRig(complete);
}

const W05_HYDRA_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  strideHz: 0.76,
  sway: 0.2,
  lateral: 0.045,
  counter: 0.06,
  tailLag: 0.82,
  crestLag: 0.38,
  breathHz: 0.3,
  breath: 0.024,
  curiosity: 0.16,
  idle: 'coil',
  windup: 0.78,
  strike: 0.22,
  recovery: 0.64,
});

const W05_HYDRA_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_breath',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breach_slam',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const W05_HYDRA_AXIAL_SECTIONS = axialProfile([
  [-92, 9, 3.5, 3.5],
  [-72, 11, 6.2, 6.4],
  [-52, 13, 9.2, 9.5],
  [-30, 16, 13.5, 13.8],
  [-8, 20, 21.0, 18.5],
  [12, 23, 21.5, 19.5],
  [28, 33, 14.5, 16.5],
  [42, 48, 11.2, 13.5],
  [56, 61, 10.5, 11.8],
  [72, 63, 10.8, 10.8],
  [84, 61, 6.5, 6.2],
  [88, 60, 3.6, 3.4],
]);

/**
 * 14. 【Boss】暗河深渊五首潮汐水蛇母 (c2_mon_boss_karst_abyss_hydra_matriarch, serpentine_aquatic 22 bones / 21 DC, pinches=[], vs = 0.024m)
 */
function buildBossKarstAbyssHydraMatriarch(id, ctx) {
  const vs = 0.024;
  const dAbyssGreen = dressedBoss(hydraAbyssGreen);
  const dTeal = dressedBoss(hydraTeal);
  const dVenomPurple = dressedBoss(hydraVenomPurple);
  const dVerdigris = dressedBoss(verdigrisPatina);
  const dSlate = dressedBoss(darkSlate);
  const dCyan = dressedBoss(sporeCyan);
  const dAcidLime = dressedBoss(hydraAcidLime);
  const dGold = dressedBoss(gildedGold);

  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    lodStep: 3,
    motionProfile: W05_HYDRA_MOTION_PROFILE,
    availableActions: W05_HYDRA_ACTIONS,
    solve(n, t, clip) {
      if (n.name.startsWith('aux_neck_') || n.name.startsWith('aux_head_')) {
        const idx = Number(n.name.slice(-1)) || 1;
        const speed = clip === 'attack' ? 5.5 : clip === 'swim' ? 4.0 : 2.2;
        n.rotation.y += 0.26 * Math.sin(t * speed + idx * 1.4);
        n.rotation.x += (clip === 'attack' ? 0.38 : 0.14) * Math.cos(t * speed + idx * 0.9);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const hydraBodyShade = (wx, wy, wz, vNorm) =>
    vNorm < -0.52
      ? dVerdigris(wx + 90, wy + 40, wz + 100)
      : (Math.floor(wx / 3) + Math.floor(wz / 3)) % 6 === 0
        ? dVenomPurple(wx + 90, wy + 40, wz + 100)
        : (Math.floor(wx / 2) + Math.floor(wy / 2)) % 4 === 0
          ? dTeal(wx + 90, wy + 40, wz + 100)
          : dAbyssGreen(wx + 90, wy + 40, wz + 100);

  // Sculpt open fanged hydra serpent head with closed pharyngeal throat back-wall, ribbed palate & forked acid tongue
  function sculptAuxHydraHead(g, ax, ay, az, scale) {
    const rx = Math.max(6, Math.round(8 * scale));
    const ry = Math.max(5, Math.round(6 * scale));
    const rz = Math.max(8, Math.round(10 * scale));
    g.ellipsoid(ax, ay, az, rx * 0.75, ry * 0.75, rx * 0.75, dTeal);
    g.ellipsoid(ax, ay + 2, az + rz - 2, rx, ry, rz, (x, y, z) =>
      y > ay + 3 ? dVenomPurple(x, y, z) : dAbyssGreen(x, y, z)
    );
    // Carve open venomous mouth gape + seal rear throat back-wall + add upper palate & lower forked tongue
    g.clearBox(ax - (rx - 3), ay - 2, az + 7, ax + (rx - 3), ay, az + 2 * rz - 2);
    g.box(ax - (rx - 2), ay - 4, az + 4, ax + (rx - 2), ay + 3, az + 6, pharynxDark);
    g.box(ax - (rx - 3), ay - 4, az + 6, ax + (rx - 3), ay - 3, az + 2 * rz - 4, dTeal);
    g.box(ax - 2, ay - 2, az + 7, ax + 2, ay - 2, az + 2 * rz - 5, tongueRose);
    g.set(ax - 2, ay - 2, az + 2 * rz - 4, dAcidLime);
    g.set(ax + 2, ay - 2, az + 2 * rz - 4, dAcidLime);
    for (let pz = az + 7; pz <= az + 2 * rz - 5; pz += 2) {
      g.box(ax - (rx - 4), ay + 1, pz, ax + (rx - 4), ay + 1, pz, palateCrimson);
    }
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * (rx - 2), ay + 4, az + rz, 1.9, 1.9, 2.2, dAcidLime);
      g.box(ax + s * Math.max(2, rx - 4), ay - 2, az + 2 * rz - 6, ax + s * Math.max(2, rx - 4), ay + 1, az + 2 * rz - 5, paleBone);
      strand(g, [[ax + s * (rx - 1), ay + 3, az + 4], [ax + s * (rx + 4), ay + 7, az - 3]], dCyan, 1.6);
    }
  }

  // Torso (z = -24..22): grounded on karst reef plinth at y = 0, continuous loft with neck_0 & segment_0 (pinches=[])
  addBone(bone, 'torso', 'root', [0, 21, 0], [64, 46, 56], [32, 21, 28], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 16, az, 26, 5.2, 22, dSlate);
    g.box(ax - 12, 0, az - 10, ax + 12, 2, az + 10, dSlate);
    loftWorldIntoGrid(g, [0, 21, 0], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, -24, 22, hydraBodyShade);
    for (const [bx, by, bz] of [[0, 17, -10], [0, 18, 2], [-10, 13, -4], [10, 13, -4]]) {
      g.ellipsoid(ax + bx, ay + by, az + bz, 3.6, 3.8, 3.6, dVenomPurple);
      g.ellipsoid(ax + bx, ay + by + 2, az + bz, 2.2, 2.8, 2.2, dAcidLime);
    }
  });

  // Lateral amphibious reef-stabilizing flippers (leg_L, leg_R) touching y = 0
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'leg_L' : 'leg_R', 'torso', [s * 20, 10, -2], [32, 18, 34], [s < 0 ? 26 : 5, 10, 15], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.2, 3.6, 4.2, dTeal);
      for (let i = 0; i <= 19; i += 1) {
        const u = ax + s * i;
        const h = Math.max(1, ay - Math.round(i * 0.45));
        const w = Math.max(4, 13 - Math.round(i * 0.35));
        g.box(u, Math.max(0, h - 1), az - w, u, h + 1, az + 3, i % 4 === 0 ? dCyan : dTeal);
      }
    });
  }

  // Prime Center Hydra Neck & Head (neck_0: z=20..40, neck_1: z=38..58, head: z=56..88, jaw: z=58..85)
  addBone(bone, 'neck_0', 'torso', [0, 31, 22], [34, 42, 26], [17, 14, 4], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 31, 22], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, 20, 40, hydraBodyShade);
  });
  addBone(bone, 'neck_1', 'neck_0', [0, 46, 40], [28, 38, 24], [14, 15, 4], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 46, 40], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, 38, 58, hydraBodyShade);
  });
  addBone(bone, 'head', 'neck_1', [0, 61, 57], [34, 34, 38], [17, 13, 4], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 61, 57], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, 56, 88, (wx, wy, wz, vNorm) =>
      wy < 61 && wz > 63 ? null : hydraBodyShade(wx, wy, wz, vNorm)
    );
    // Closed pharyngeal throat wall + ribbed venom-crimson upper palate + fangs + tidal crown
    g.box(ax - 5, ay - 4, az + 4, ax + 5, ay + 4, az + 7, pharynxDark);
    for (let pz = az + 8; pz <= az + 24; pz += 2) {
      const hw = pz > az + 19 ? 2 : 4;
      g.box(ax - hw, ay + 1, pz, ax + hw, ay + 2, pz, palateCrimson);
    }
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 7, ay + 5, az + 13, 2.2, 2.2, 2.5, dYellowOrLime(true));
      strand(g, [[ax + s * 5, ay + 1, az + 21], [ax + s * 5, ay - 4, az + 22]], paleBone, 1.3);
      g.set(ax + s * 3, ay, az + 25, paleBone);
    }
    g.box(ax - 1, ay + 8, az + 1, ax + 1, ay + 10, az + 12, dGold);
    for (const s of [-1, 1]) {
      g.box(ax + s * 4 - 1, ay + 7, az + 2, ax + s * 4 + 1, ay + 9, az + 10, dCyan);
    }
  });
  function dYellowOrLime(prime) {
    return prime ? blazingYellow : dAcidLime;
  }
  addBone(bone, 'jaw', 'head', [0, 58, 62], [24, 18, 30], [12, 9, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az - 1, 5.5, 4.0, 4.5, dVerdigris);
    loftWorldIntoGrid(g, [0, 58, 62], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, 61, 85, (wx, wy, wz) =>
      wy >= 59 ? null : dVerdigris(wx + 90, wy + 40, wz + 100)
    );
    g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 1, az + 15, tongueRose);
    g.box(ax - 1, ay + 1, az + 4, ax + 1, ay + 2, az + 17, dAcidLime);
    g.set(ax - 2, ay + 2, az + 19, dCyan);
    g.set(ax + 2, ay + 2, az + 19, dCyan);
    for (const s of [-1, 1]) {
      g.box(ax + s * 4, ay + 1, az + 16, ax + s * 4, ay + 4, az + 17, paleBone);
    }
  });
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 9, 66, 64], [20, 20, 20], [s < 0 ? 15 : 4, 5, 13], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 2.6, 2.6, 2.6, dTeal);
      strand(g, [[ax, ay, az], [ax + s * 9, ay + 8, az - 7]], dAcidLime, 1.8);
    });
  }

  // Heads 2, 3, 4, 5: Four flanking articulated auxiliary hydra necks & open-mouthed fanged heads!
  const auxConfigs = [
    { idx: 1, ox: -13, oy: 30, oz: 14, dx: -11, dy: 28, dz: 16, scale: 0.88 },
    { idx: 2, ox: 13, oy: 30, oz: 14, dx: 11, dy: 28, dz: 16, scale: 0.88 },
    { idx: 3, ox: -20, oy: 24, oz: 6, dx: -16, dy: 22, dz: 14, scale: 0.8 },
    { idx: 4, ox: 20, oy: 24, oz: 6, dx: 16, dy: 22, dz: 14, scale: 0.8 },
  ];
  for (const c of auxConfigs) {
    addBone(
      bone,
      `aux_neck_${c.idx}`,
      'torso',
      [c.ox, c.oy, c.oz],
      [36, 42, 30],
      [c.dx < 0 ? 26 : 9, 6, 7],
      (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 5.5 * c.scale, 5.5 * c.scale, 5.5 * c.scale, dTeal);
        strand(
          g,
          [
            [ax, ay, az],
            [ax + Math.round(c.dx * 0.5), ay + Math.round(c.dy * 0.5), az + Math.round(c.dz * 0.5)],
            [ax + c.dx, ay + c.dy, az + c.dz],
          ],
          dTeal,
          5.2 * c.scale
        );
      }
    );
    addBone(
      bone,
      `aux_head_${c.idx}`,
      `aux_neck_${c.idx}`,
      [c.ox + c.dx, c.oy + c.dy, c.oz + c.dz],
      [30, 26, 32],
      [15, 9, 6],
      (g, ax, ay, az) => {
        sculptAuxHydraHead(g, ax, ay, az, c.scale);
      }
    );
  }

  // Continuous tapering sea-python posterior segments (segment_0 -> tail_0 -> tail_1 -> tail_2)
  addBone(bone, 'segment_0', 'torso', [0, 17, -23], [32, 32, 26], [16, 16, 21], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 17, -23], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, -41, -21, hydraBodyShade);
  });
  addBone(bone, 'tail_0', 'segment_0', [0, 14, -40], [26, 26, 24], [13, 13, 20], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 14, -40], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, -58, -38, hydraBodyShade);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 12, -57], [22, 20, 24], [11, 10, 20], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 12, -57], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, -75, -55, hydraBodyShade);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, 10, -74], [42, 18, 26], [21, 9, 21], (g, ax, ay, az) => {
    loftWorldIntoGrid(g, [0, 10, -74], ax, ay, az, W05_HYDRA_AXIAL_SECTIONS, -92, -72, hydraBodyShade);
    for (const s of [-1, 1]) {
      for (let i = 1; i <= 16; i += 1) {
        const fx = ax + s * i;
        const fz = az - 6 - Math.round(i * 0.8);
        g.box(fx, ay - 1, fz - 3, fx, ay + 3, fz + 2, i % 4 === 0 ? dAcidLime : dCyan);
      }
    }
  });

  return finalizeRig(complete);
}

/* ==========================================================================
 * FULL-PACK V3 REGISTRY & UPGRADE ENTRYPOINT (14 / 14 ASSETS)
 * ========================================================================== */

export const PART1_MONSTER_SPECS = Object.freeze({
  // A. 10 Isekai Labyrinth Ecology Monsters
  c2_mon_colonial_living_plate_armor: {
    build: buildColonialLivingPlateArmor,
    vs: 0.016,
    span: [54, 110, 53],
    overrides: Object.freeze({
      motionProfile: W13_PLATE_ARMOR_MOTION_PROFILE,
      availableActions: W13_PLATE_ARMOR_ACTIONS,
    }),
  },
  c2_mon_shrieking_abyss_mandrake: {
    build: buildShriekingAbyssMandrake,
    vs: 0.014,
    span: [71, 102, 49],
    overrides: Object.freeze({
      motionProfile: W13_MANDRAKE_MOTION_PROFILE,
      availableActions: W13_MANDRAKE_ACTIONS,
    }),
  },
  c2_mon_petrifying_crest_cockatrice: {
    build: buildPetrifyingCrestCockatrice,
    vs: 0.016,
    span: [121, 86, 112],
    overrides: Object.freeze({
      motionProfile: W05_COCKATRICE_MOTION_PROFILE,
      availableActions: W05_COCKATRICE_ACTIONS,
    }),
  },
  c2_mon_treasure_chest_hermit_mimic: {
    build: buildTreasureChestHermitMimic,
    vs: 0.016,
    span: [69, 49, 65],
    overrides: Object.freeze({
      motionProfile: W13_MIMIC_MOTION_PROFILE,
      availableActions: W13_MIMIC_ACTIONS,
    }),
  },
  c2_mon_stalactite_amber_gel_slime: {
    build: buildStalactiteAmberGelSlime,
    vs: 0.015,
    span: [73, 55, 63],
    overrides: Object.freeze({
      motionProfile: W13_AMBER_SLIME_MOTION_PROFILE,
      availableActions: W13_AMBER_SLIME_ACTIONS,
    }),
  },
  c2_mon_sporelight_walking_myconid_guard: {
    build: buildSporelightWalkingMyconidGuard,
    vs: 0.017,
    span: [65, 90, 65],
    overrides: Object.freeze({
      motionProfile: W13_MYCONID_MOTION_PROFILE,
      availableActions: W13_MYCONID_ACTIONS,
    }),
  },
  c2_mon_golden_belfry_gargoyle_sentry: {
    build: buildGoldenBelfryGargoyleSentry,
    vs: 0.018,
    span: [131, 92, 68],
    overrides: Object.freeze({
      motionProfile: W05_GARGOYLE_MOTION_PROFILE,
      availableActions: W05_GARGOYLE_ACTIONS,
    }),
  },
  c2_mon_aquifer_frostjaw_sea_serpent: {
    build: buildAquiferFrostjawSeaSerpent,
    vs: 0.02,
    span: [47, 48, 145],
    overrides: Object.freeze({
      motionProfile: W05_SERPENT_MOTION_PROFILE,
      availableActions: W05_SERPENT_ACTIONS,
    }),
  },
  c2_mon_magma_crucible_salamander: {
    build: buildMagmaCrucibleSalamander,
    vs: 0.019,
    span: [55, 41, 144],
    overrides: Object.freeze({
      motionProfile: W13_SALAMANDER_MOTION_PROFILE,
      availableActions: W13_SALAMANDER_ACTIONS,
    }),
  },
  c2_mon_crimson_miasma_carrion_roc: {
    build: buildCrimsonMiasmaCarrionRoc,
    vs: 0.021,
    span: [169, 88, 97],
    overrides: Object.freeze({
      motionProfile: W05_ROC_MOTION_PROFILE,
      availableActions: W05_ROC_ACTIONS,
    }),
  },

  // B. 4 Abyssal & Overworld Colossus Bosses
  c2_mon_boss_sunken_belfry_bronze_colossus: {
    build: buildBossSunkenBelfryBronzeColossus,
    vs: 0.024,
    span: [90, 165, 57],
    overrides: Object.freeze({
      motionProfile: W13_COLOSSUS_MOTION_PROFILE,
      availableActions: W13_COLOSSUS_ACTIONS,
    }),
  },
  c2_mon_boss_cinder_crown_chimera_lord: {
    build: buildBossCinderCrownChimeraLord,
    vs: 0.025,
    span: [175, 83, 142],
    overrides: Object.freeze({
      motionProfile: W05_CHIMERA_MOTION_PROFILE,
      availableActions: W05_CHIMERA_ACTIONS,
    }),
  },
  c2_mon_boss_frostspine_ironclad_behemoth: {
    build: buildBossFrostspineIroncladBehemoth,
    vs: 0.025,
    span: [45, 94, 156],
    overrides: Object.freeze({
      motionProfile: W05_BEHEMOTH_MOTION_PROFILE,
      availableActions: W05_BEHEMOTH_ACTIONS,
    }),
  },
  c2_mon_boss_karst_abyss_hydra_matriarch: {
    build: buildBossKarstAbyssHydraMatriarch,
    vs: 0.024,
    span: [95, 76, 184],
    overrides: Object.freeze({
      motionProfile: W05_HYDRA_MOTION_PROFILE,
      availableActions: W05_HYDRA_ACTIONS,
    }),
  },
});

export function upgradeIsekaiEcologyMonsterEntry(entry) {
  const cfg = PART1_MONSTER_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, cfg.overrides || {});
}
