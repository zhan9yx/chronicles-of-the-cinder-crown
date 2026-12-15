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

/* ==========================================================================
 * GROUP A: 10 ISEKAI LABYRINTH ECOLOGY MONSTERS
 * ========================================================================== */

/**
 * 1. 群体寄生活动板甲 (`c2_mon_colonial_living_plate_armor`, `biped` 17 bones `roar`, vs = 0.016m)
 * Gothic fluted silver plate knight with glowing violet soulfire & colonial mollusk tendrils in gaps,
 * articulated visored greathelm, ornate pauldrons, heraldic tower-shield & broadsword.
 */
function buildColonialLivingPlateArmor(id, ctx) {
  const vs = 0.016;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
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

  // Jaw: Articulated lower bevor/chin visor + peeking colonial tendrils
  addBone(bone, 'jaw', 'head', [0, 85, 4], [22, 14, 22], [11, 6, 6], (g, ax, ay, az) => {
    g.box(ax - 6, ay - 3, az, ax + 6, ay + 2, az + 8, gothicSilver);
    g.box(ax - 4, ay - 1, az + 7, ax + 4, ay + 1, az + 9, gildedGold);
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
      strand(g, [[ax, ay, az], [ax + s, ay - 19, az + 1]], gothicSilver, 4.2);
      g.ellipsoid(ax + s, ay - 18, az + 3, 4.5, 3.5, 3.5, gildedGold);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 8, 27, 1], [20, 28, 22], [10, 22, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay - 2, az, 4.2, 2.5, 4.2, soulViolet);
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
function buildShriekingAbyssMandrake(id, ctx) {
  const vs = 0.014;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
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
    // Recessed screaming upper mouth cavern & glowing amber eyes
    g.clearBox(ax - 6, ay + 3, az + 6, ax + 6, ay + 8, az + 13);
    g.box(ax - 5, ay + 4, az + 5, ax + 5, ay + 8, az + 6, darkOak);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 5, ay + 12, az + 9, 2.4, 2.2, 2.0, blazingYellow);
      g.set(ax + s * 4, ay + 8, az + 9, paleBone);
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

  // Jaw: Wide-dropped shrieking root-mandible with wooden root-fangs
  addBone(bone, 'jaw', 'head', [0, 59, 4], [24, 14, 22], [12, 6, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 2, az + 4, 7, 3.5, 6, rootUmber);
    g.clearBox(ax - 4, ay - 1, az + 2, ax + 4, ay + 3, az + 7);
    for (const sx of [-3, 0, 3]) {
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

/**
 * 3. 红冠石化鸡蛇兽 (`c2_mon_petrifying_crest_cockatrice`, `avian` 17 bones `fly`, vs = 0.016m)
 * Bright jagged scarlet cockscomb & hooked venom beak, iridescent emerald-plum scaled breast,
 * clawed hybrid bat-feathered wings & long S-coiled venomous serpent tail.
 */
function buildPetrifyingCrestCockatrice(id, ctx) {
  const vs = 0.016;
  const { bone, complete } = rig(id, vs, 'avian', ctx);

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 32, -4], [32, 24, 28], [16, 12, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 11, 9, 11, (x, y, z) => (y < ay ? cockatricePlum(x, y, z) : serpentEmerald(x, y, z)));
  });

  addBone(bone, 'torso', 'pelvis', [0, 36, 6], [36, 30, 34], [18, 14, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az + 1, 13, 11, 13, (x, y, z) =>
      z > az + 4 ? cockatriceCrimson(x, y, z) : (x + y) % 3 === 0 ? serpentEmerald(x, y, z) : cockatricePlum(x, y, z)
    );
  });

  addBone(bone, 'neck_0', 'torso', [0, 46, 15], [22, 28, 24], [11, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 16, az + 7]], cockatriceCrimson, 5.2);
    // Hanging scarlet throat wattles
    g.ellipsoid(ax, ay + 10, az + 10, 2.2, 4.5, 2.5, molluskCoral);
  });

  addBone(bone, 'head', 'neck_0', [0, 62, 22], [24, 30, 32], [12, 6, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 3, 6.5, 6.0, 7.5, cockatriceCrimson);
    // Hooked dark-steel petrifying upper raptor beak
    strand(g, [[ax, ay + 4, az + 9], [ax, ay + 3, az + 16], [ax, ay - 1, az + 18]], darkSteel, 2.4);
    // Glowing yellow-ruby petrifying eyes
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 5, ay + 6, az + 6, 2.0, 2.2, 2.4, blazingYellow);
    }
    // Tall 4-spiked serrated crimson cockscomb crest!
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

  addBone(bone, 'jaw', 'head', [0, 62, 28], [16, 12, 20], [8, 6, 4], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 1, az + 9]], darkSteel, 1.8);
    g.ellipsoid(ax, ay - 3, az + 2, 2.0, 3.0, 2.5, cockatriceCrimson);
  });

  // Clawed hybrid bat-feather wings (inner + outer per side)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `wing_${side}_inner`, 'torso', [s * 12, 42, 8], [34, 28, 38], [s < 0 ? 28 : 5, 10, 24], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 20, ay + 11, az + 2]], cockatricePlum, 2.6);
      // Curved wing thumb-claw at wrist bend
      strand(g, [[ax + s * 19, ay + 12, az + 3], [ax + s * 21, ay + 15, az + 9]], paleBone, 1.4);
      for (let i = 0; i <= 20; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round((11 * i) / 20);
        const w = 16 + Math.round(i * 0.25);
        g.box(u, h - 1, az - w, u, h, az + 1, i % 4 === 0 ? cockatriceCrimson : cockatricePlum);
      }
    });
    addBone(bone, `wing_${side}_outer`, `wing_${side}_inner`, [s * 32, 53, 10], [36, 26, 40], [s < 0 ? 30 : 5, 16, 26], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 23, ay - 7, az - 6]], darkSteel, 2.0);
      for (let i = 0; i <= 23; i += 1) {
        const u = ax + s * i;
        const h = ay - Math.round((7 * i) / 23);
        const w = Math.max(3, Math.round(20 * (1 - i / 25) - 3 * Math.abs(Math.sin(i * 0.5))));
        g.box(u, h - 1, az - w, u, h, az, i % 3 === 0 ? serpentEmerald : cockatriceCrimson);
      }
    });
  }

  // Scaled golden raptor legs & talons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 8, 30, 0], [18, 22, 22], [9, 17, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s, ay - 14, az - 4]], cockatricePlum, 3.8);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 16, -4], [20, 22, 28], [10, 16, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax, ay - 14, az + 5]], raptorTalon, 2.4);
      // 3 forward talons + rear hallux grounded at y = 0 (ay - 15)
      for (const tx of [-3, 0, 3]) {
        strand(g, [[ax, ay - 14, az + 5], [ax + tx, ay - 15, az + 13]], raptorTalon, 1.4);
        g.set(ax + tx, ay - 15, az + 14, abyssIron);
      }
      strand(g, [[ax, ay - 14, az + 4], [ax, ay - 15, az - 3]], raptorTalon, 1.3);
    });
  }

  // Long S-coiled emerald-scaled venomous serpent tail (3 segments)
  addBone(bone, 'tail_0', 'pelvis', [0, 31, -14], [24, 20, 28], [12, 10, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 4, ay - 5, az - 17]], serpentEmerald, 4.5);
    strand(g, [[ax + 2, ay + 4, az - 4], [ax + 4, ay, az - 15]], serpentLime, 1.5);
  });
  addBone(bone, 'tail_1', 'tail_0', [4, 26, -31], [24, 20, 28], [14, 10, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 7, ay - 3, az - 17]], serpentEmerald, 3.4);
    strand(g, [[ax - 3, ay + 3, az - 5], [ax - 6, ay + 1, az - 15]], serpentLime, 1.3);
  });
  addBone(bone, 'tail_2', 'tail_1', [-3, 23, -48], [22, 24, 26], [11, 8, 20], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 3, ay + 8, az - 13]], serpentEmerald, 2.4);
    // Venomous diamond snake-hood barb at tail tip!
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
function buildTreasureChestHermitMimic(id, ctx) {
  const vs = 0.016;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx, {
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
    // Fleshy crustacean carapace & lower jagged mimic teeth inside open coffer rim
    g.ellipsoid(ax, ay + 6, az + 2, 13, 6, 10, mimicScarlet);
    for (let tx = -13; tx <= 13; tx += 4) {
      strand(g, [[ax + tx, ay + 10, az + 11], [ax + tx, ay + 14, az + 12]], paleBone, 1.3);
    }
  });

  // Head: Vaulted oak upper chest lid tilted back at rear hinge, lined with jagged upper mimic fangs!
  addBone(bone, 'head', 'torso', [0, 28, -11], [48, 34, 38], [24, 5, 6], (g, ax, ay, az) => {
    for (let dz = 0; dz <= 23; dz += 1) {
      const liftY = Math.round(dz * 0.55);
      const archH = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((dz - 11.5) / 12.5, 2))) * 7);
      g.box(ax - 17, ay + liftY, az + dz, ax + 17, ay + liftY + 3 + archH, az + dz, dz % 7 === 0 ? gildedGold : darkOak);
    }
    // Ornate golden lock escutcheon at front lid rim + upper mimic fangs
    g.box(ax - 3, ay + 10, az + 23, ax + 3, ay + 16, az + 25, brightBrass);
    for (let tx = -13; tx <= 13; tx += 4) {
      strand(g, [[ax + tx, ay + 13, az + 22], [ax + tx, ay + 8, az + 23]], paleBone, 1.3);
    }
  });

  // Jaw: Multi-eyed writhing purple-crimson mimic tongue cluster & inner crab mandibles!
  addBone(bone, 'jaw', 'torso', [0, 24, 4], [28, 20, 32], [14, 7, 5], (g, ax, ay, az) => {
    strand(
      g,
      [
        [ax, ay, az],
        [ax + 2, ay + 3, az + 10],
        [ax - 2, ay + 1, az + 19],
        [ax, ay - 3, az + 24],
      ],
      soulViolet,
      3.2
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
function buildStalactiteAmberGelSlime(id, ctx) {
  const vs = 0.015;
  const { bone, complete } = rig(id, vs, 'slime_elemental', ctx, {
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
    // Carve concave front-upper viewing pocket so internal magic core & skull/sword remains gleam clearly!
    g.clearBox(ax - 11, ay - 4, az + 6, ax + 11, ay + 11, az + 24);
  });

  // Head: Pulsing glowing violet-magenta crystal magic-stone nucleus anchored against inner back wall (az + 5)
  addBone(bone, 'head', 'torso', [0, 20, 4], [24, 24, 22], [12, 12, 8], (g, ax, ay, az) => {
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
function buildSporelightWalkingMyconidGuard(id, ctx) {
  const vs = 0.017;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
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

  // Jaw: Lower stipe spore-vent maw
  addBone(bone, 'jaw', 'head', [0, 65, 8], [20, 14, 18], [10, 8, 5], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 3, az + 3]], myconidViolet, 2.5);
    g.ellipsoid(ax, ay - 3, az + 3, 5, 2.5, 4, myconidViolet);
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

  // Stout mycelial legs grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 8, 25, 0], [22, 20, 22], [11, 14, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s, ay - 11, az + 1]], myconidIvory, 4.8);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 14, 1], [24, 20, 26], [12, 14, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax, ay - 12, az]], myconidIvory, 4.4);
      // Rooted mushroom foot pad grounded at y = 0 (ay - 14)
      g.ellipsoid(ax, ay - 12, az + 2, 5.5, 2.4, 7.0, rootUmber);
    });
  }

  return finalizeRig(complete);
}

/**
 * 7. 黄金乡钟楼石像鬼哨卫 (`c2_mon_golden_belfry_gargoyle_sentry`, `winged_drake` -> `biped` 22 bones `roar`, vs = 0.018m)
 * Weathered blue-grey granite gargoyle inlaid with gilded belfry runes & moss, swept stone horns & fangs,
 * wide carved slate bat-wings (`wing_L/R_{inner,outer}`) & barbed stone tail!
 */
function buildGoldenBelfryGargoyleSentry(id, ctx) {
  const vs = 0.018;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    solve(n, t, clip) {
      if (n.name.startsWith('wing_')) {
        const outer = n.name.endsWith('outer');
        const amp = clip === 'roar' || clip === 'attack' ? 0.48 : clip === 'run' ? 0.35 : 0.12;
        n.rotation.z = n.side * (amp * Math.sin(t * 4.5 - (outer ? 0.7 : 0)) + 0.15);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 34, -2], [34, 22, 28], [17, 10, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 11, 7, 9, belfryGranite);
    g.box(ax - 7, ay - 1, az + 6, ax + 7, ay + 3, az + 9, gildedGold);
  });

  // Torso: Muscular stone demon chest with inlaid golden belfry rune-core & mossy back shoulders
  addBone(bone, 'torso', 'pelvis', [0, 40, 0], [44, 34, 34], [22, 6, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 12, az + 2, 15, 12, 11, (x, y, z) =>
      y > ay + 18 && z < az ? mossyStone(x, y, z) : (x + y) % 6 === 0 ? darkSlate(x, y, z) : belfryGranite(x, y, z)
    );
    // Gilded clockwork belfry filigree frame & glowing golden halite salt core on sternum
    g.box(ax - 6, ay + 8, az + 10, ax + 6, ay + 18, az + 12, gildedGold);
    g.ellipsoid(ax, ay + 13, az + 12, 4.0, 4.5, 2.5, blazingYellow);
  });

  addBone(bone, 'neck_0', 'torso', [0, 60, 4], [24, 16, 24], [12, 5, 10], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 6, az + 4]], belfryGranite, 6.2);
  });

  // Head: Fanged gothic gargoyle skull with swept granite horns & gilded crown band
  addBone(bone, 'head', 'neck_0', [0, 66, 8], [38, 32, 34], [19, 6, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 6, az + 3, 9, 8, 9, belfryGranite);
    g.ellipsoid(ax, ay + 4, az + 10, 6.5, 5, 6, darkSlate);
    g.box(ax - 7, ay + 10, az + 2, ax + 7, ay + 12, az + 10, gildedGold);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 4, ay + 7, az + 11, 2.0, 2.0, 2.2, amberGold);
      // Long curved stone ram/demon horns sweeping back & up
      strand(
        g,
        [
          [ax + s * 6, ay + 11, az + 3],
          [ax + s * 12, ay + 18, az - 3],
          [ax + s * 15, ay + 23, az - 9],
        ],
        agedIvory,
        2.6
      );
      // Upper fangs
      strand(g, [[ax + s * 4, ay + 1, az + 13], [ax + s * 4, ay - 3, az + 14]], paleBone, 1.3);
    }
  });

  addBone(bone, 'jaw', 'head', [0, 66, 14], [22, 14, 22], [11, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 1, az + 5, 5.5, 3.0, 6.5, darkSlate);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 3, ay + 1, az + 9], [ax + s * 3, ay + 4, az + 10]], paleBone, 1.2);
    }
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 8, 72, 9], [16, 16, 16], [s < 0 ? 12 : 3, 5, 8], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 7, ay + 5, az - 4]], belfryGranite, 1.8);
    });
  }

  // Clawed stone arms with gilded bracers
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 15, 56, 2], [24, 26, 24], [s < 0 ? 17 : 6, 17, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax + s * 2, ay + 1, az, 6, 5, 6, mossyStone);
      strand(g, [[ax, ay, az], [ax + s * 5, ay - 13, az + 4]], belfryGranite, 4.0);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 20, 43, 6], [22, 26, 26], [s < 0 ? 13 : 8, 16, 7], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax - s, ay - 10, az + 8]], darkSlate, 3.5);
      g.box(ax - s - 3, ay - 6, az + 3, ax - s + 3, ay - 3, az + 7, gildedGold);
      for (const cx of [-2, 0, 2]) {
        strand(g, [[ax - s + cx, ay - 10, az + 9], [ax - s + cx, ay - 13, az + 14]], abyssIron, 1.2);
      }
    });
  }

  // Wide carved stone bat-wings with gilded belfry wing-spars (`wing_L/R_{inner,outer}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `wing_${side}_inner`, 'torso', [s * 10, 56, -4], [38, 36, 38], [s < 0 ? 32 : 5, 10, 26], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 24, ay + 18, az - 4]], gildedGold, 2.5);
      for (let i = 0; i <= 24; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round((18 * i) / 24);
        const w = 15 + Math.round(i * 0.3);
        g.box(u, h - 1, az - w, u, h, az, i % 6 === 0 ? belfryGranite : darkSlate);
      }
    });
    addBone(bone, `wing_${side}_outer`, `wing_${side}_inner`, [s * 34, 74, -8], [42, 34, 42], [s < 0 ? 36 : 5, 22, 28], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 28, ay - 10, az - 6]], belfryGranite, 2.2);
      for (let i = 0; i <= 28; i += 1) {
        const u = ax + s * i;
        const h = ay - Math.round((10 * i) / 28);
        const w = Math.max(3, Math.round(22 * (1 - i / 30) - 3 * Math.abs(Math.sin(i * 0.45))));
        g.box(u, h - 1, az - w, u, h, az, i % 7 === 0 ? gildedGold : darkSlate);
      }
    });
  }

  // Digitigrade stone talons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 9, 32, -1], [20, 24, 24], [10, 18, 12], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 2, ay - 14, az - 4]], belfryGranite, 4.4);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 11, 18, -5], [22, 24, 28], [11, 18, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax, ay - 16, az + 6]], darkSlate, 3.5);
      for (const tx of [-3, 0, 3]) {
        strand(g, [[ax, ay - 16, az + 6], [ax + tx, ay - 17, az + 13]], abyssIron, 1.5);
      }
    });
  }

  // Barbed stone gargoyle tail (`tail_0 -> tail_1`)
  addBone(bone, 'tail_0', 'pelvis', [0, 32, -10], [20, 20, 26], [10, 12, 20], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 7, az - 15]], belfryGranite, 3.2);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 25, -25], [20, 20, 26], [10, 10, 20], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 4, az - 14]], darkSlate, 2.2);
    g.box(ax - 4, ay + 3, az - 17, ax + 4, ay + 6, az - 12, gildedGold);
  });

  return finalizeRig(complete);
}

/**
 * 8. 蓄水层霜颚晶鳞水蛇 (`c2_mon_aquifer_frostjaw_sea_serpent`, `serpentine_aquatic` 13 bones `swim`, vs = 0.020m)
 * Long S-coiled abyssal-blue & frost-white scaled sea-serpent body, dragon-serpent head bristling with
 * icicle fangs, translucent ice-crystal dorsal fin sails, pectoral fins & wide caudal propelling fan!
 */
function buildAquiferFrostjawSeaSerpent(id, ctx) {
  const vs = 0.02;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx);

  bone('root', null, [0, 0, 0]);

  const serpentPaint = (x, y, z, midY) =>
    y < midY - 3 ? rimeWhite(x, y, z) : (x + z) % 4 === 0 ? frostAzure(x, y, z) : glacierBlue(x, y, z);

  // Mid-anterior coiled belly grounded near y = 0 with tall translucent crystal dorsal sail
  addBone(bone, 'torso', 'root', [0, 10, 8], [38, 30, 40], [19, 10, 20], (g, ax, ay, az) => {
    strand(
      g,
      [
        [ax - 5, ay - 2, az - 15],
        [ax + 5, ay - 1, az],
        [ax, ay + 4, az + 14],
      ],
      (x, y, z) => serpentPaint(x, y, z, ay),
      7.5
    );
    // Translucent ice-crystal dorsal fin sail along spine
    for (let dz = -13; dz <= 12; dz += 1) {
      const sx = ax + Math.round(Math.sin((dz / 14) * Math.PI) * 4);
      const sh = 6 + Math.round(Math.sin(((dz + 13) / 25) * Math.PI) * 8);
      g.box(sx - 1, ay + 5, az + dz, sx, ay + 5 + sh, az + dz, dz % 3 === 0 ? rimeWhite : crystalIce);
    }
  });

  // Lateral pectoral ice-fins (`arm_L`, `arm_R`)
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [s * 7, 13, 18], [30, 20, 28], [s < 0 ? 24 : 5, 10, 8], (g, ax, ay, az) => {
      for (let i = 0; i <= 16; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round(i * 0.25);
        const w = Math.max(2, 12 - Math.round(i * 0.45));
        g.box(u, h - 1, az - w, u, h, az + 2, i % 3 === 0 ? sporeCyan : crystalIce);
      }
    });
  }

  // Rising S-arched serpent neck (`neck_0 -> neck_1`)
  addBone(bone, 'neck_0', 'torso', [0, 14, 22], [28, 34, 28], [14, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 20, az + 10]], (x, y, z) => serpentPaint(x, y, z, ay + 10), 6.4);
    for (let k = 0; k <= 16; k += 2) {
      g.box(ax - 1, ay + k + 4, az + Math.round(k * 0.4) - 5, ax, ay + k + 7, az + Math.round(k * 0.4) - 2, crystalIce);
    }
  });

  addBone(bone, 'neck_1', 'neck_0', [0, 34, 32], [26, 30, 28], [13, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 16, az + 10]], (x, y, z) => serpentPaint(x, y, z, ay + 8), 5.6);
    for (let k = 0; k <= 14; k += 2) {
      g.box(ax - 1, ay + k + 4, az + Math.round(k * 0.5) - 5, ax, ay + k + 7, az + Math.round(k * 0.5) - 2, sporeCyan);
    }
  });

  // Frostjaw dragon-serpent head (`head` + icicle-fanged `jaw` + swept ice-fin horns `ear_L/R`)
  addBone(bone, 'head', 'neck_1', [0, 50, 42], [32, 28, 38], [16, 8, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 8, 7.5, 6.0, 10, glacierBlue);
    g.ellipsoid(ax, ay + 3, az + 18, 5.5, 4.2, 8, frostAzure);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 6, ay + 6, az + 11, 2.0, 2.2, 2.6, sporeCyan);
      // Hanging upper icicle fangs!
      for (let f = 0; f < 4; f += 1) {
        strand(g, [[ax + s * 4, ay, az + 11 + f * 4], [ax + s * 4, ay - 5, az + 11 + f * 4]], rimeWhite, 1.1);
      }
    }
    // Crown crystal crest
    strand(g, [[ax, ay + 9, az + 6], [ax, ay + 18, az - 3]], sporeCyan, 2.0);
  });

  addBone(bone, 'jaw', 'head', [0, 47, 48], [24, 18, 32], [12, 9, 5], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 2, az + 16]], rimeWhite, 4.0);
    // Frost-rime icicle beard & lower fangs
    for (let f = 0; f < 4; f += 1) {
      const fz = az + 4 + f * 4;
      strand(g, [[ax - 3, ay, fz], [ax - 3, ay + 3, fz]], crystalIce, 1.0);
      strand(g, [[ax + 3, ay, fz], [ax + 3, ay + 3, fz]], crystalIce, 1.0);
      strand(g, [[ax, ay - 3, fz], [ax, ay - 7, fz - 1]], sporeIce, 1.1);
    }
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 7, 55, 48], [20, 20, 22], [s < 0 ? 15 : 4, 5, 14], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 9, ay + 9, az - 9]], crystalIce, 1.8);
    });
  }

  // Coiling rear serpent segments & broad propelling ice tail fan (`segment_0 -> tail_0 -> tail_1 -> tail_2`)
  addBone(bone, 'segment_0', 'torso', [-5, 8, -7], [30, 24, 30], [18, 8, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 6, ay, az - 16]], (x, y, z) => serpentPaint(x, y, z, ay), 6.2);
    g.box(ax - 4, ay + 5, az - 14, ax - 2, ay + 11, az - 2, crystalIce);
  });
  addBone(bone, 'tail_0', 'segment_0', [-11, 8, -23], [30, 22, 30], [10, 8, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 11, ay - 1, az - 16]], (x, y, z) => serpentPaint(x, y, z, ay), 5.0);
    g.box(ax + 4, ay + 4, az - 13, ax + 6, ay + 9, az - 3, frostAzure);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 7, -39], [26, 20, 28], [13, 7, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 4, ay, az - 15]], glacierBlue, 3.8);
  });
  addBone(bone, 'tail_2', 'tail_1', [-4, 7, -54], [38, 22, 28], [19, 8, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 2, az - 8]], frostAzure, 2.8);
    // Wide twin-lobed translucent propelling caudal tail fan!
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 14; i += 1) {
        const fx = ax + s * i;
        const fz = az - 5 - Math.round(i * 0.85);
        g.box(fx, ay - 1, fz - 4, fx, ay + 5, fz + 2, i % 3 === 0 ? sporeCyan : crystalIce);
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
function buildMagmaCrucibleSalamander(id, ctx) {
  const vs = 0.019;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx);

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
    // Broad flattened salamander skull with basalt brow ridges & glowing gold eyes
    g.ellipsoid(ax, ay + 1, az + 11, 13, 7, 13, (x, y, z) => (y > ay + 3 ? basaltBlack(x, y, z) : magmaCrimson(x, y, z)));
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 9, ay + 4, az + 14, 2.5, 2.5, 3.0, blazingYellow);
      g.box(ax + s * 6 - 1, ay - 2, az + 10, ax + s * 6 + 1, ay, az + 20, moltenOrange);
    }
  });

  addBone(bone, 'jaw', 'head', [0, bodyY - 2, 41], [28, 14, 28], [14, 7, 4], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 9, 10, 3.5, 11, moltenOrange);
    g.ellipsoid(ax, ay - 1, az + 9, 9, 2.5, 10, basaltBlack);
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

/**
 * 10. 绯瘴裂谷铁喙妖鹫 (`c2_mon_crimson_miasma_carrion_roc`, `avian` 17 bones `fly`, vs = 0.021m)
 * Menacing pale-bone cranial crest & hooked iron-steel beak, fluffy crimson-black & ash neck ruff,
 * vast layered crimson-obsidian flight pinions & heavy iron raptor talons!
 */
function buildCrimsonMiasmaCarrionRoc(id, ctx) {
  const vs = 0.021;
  const { bone, complete } = rig(id, vs, 'avian', ctx);

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 34, -5], [36, 26, 30], [18, 13, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 13, 10, 12, rocCharcoal);
  });

  addBone(bone, 'torso', 'pelvis', [0, 40, 6], [42, 34, 38], [21, 15, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az + 2, 16, 13, 15, (x, y, z) =>
      y > ay + 6 ? rocCharcoal(x, y, z) : (x + z) % 3 === 0 ? cockatriceCrimson(x, y, z) : rocCrimson(x, y, z)
    );
    // Fluffy pale-ash & crimson-violet feather ruff collar around upper chest!
    g.ellipsoid(ax, ay + 12, az + 10, 14, 6, 10, (x, y, z) => ((x + y) % 3 === 0 ? cockatricePlum(x, y, z) : rocAshRuff(x, y, z)));
  });

  addBone(bone, 'neck_0', 'torso', [0, 53, 16], [24, 24, 24], [12, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 12, az + 8]], rocCrimson, 5.5);
    g.ellipsoid(ax, ay + 3, az + 2, 9, 4, 8, rocAshRuff);
  });

  // Head: Armored carrion-roc skull with jagged pale-bone cranial crest & giant hooked steel beak!
  addBone(bone, 'head', 'neck_0', [0, 65, 24], [28, 30, 38], [14, 7, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 4, 7.5, 6.5, 8.5, rocCrimson);
    // Pale bone skull plate & 3 jagged bone crest horns sweeping back
    g.ellipsoid(ax, ay + 8, az + 4, 6.0, 3.5, 7.5, paleBone);
    strand(g, [[ax, ay + 10, az + 3], [ax, ay + 20, az - 6]], paleBone, 2.2);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 4, ay + 9, az + 2], [ax + s * 6, ay + 16, az - 5]], agedIvory, 1.6);
      g.ellipsoid(ax + s * 6, ay + 5, az + 7, 2.0, 2.2, 2.4, cockatriceCrimson);
      g.set(ax + s * 7, ay + 6, az + 8, blazingYellow);
    }
    // Giant hooked steel-iron upper raptorial beak
    strand(g, [[ax, ay + 4, az + 11], [ax, ay + 3, az + 20], [ax, ay - 3, az + 23]], gothicSilver, 3.2);
  });

  addBone(bone, 'jaw', 'head', [0, 63, 32], [18, 14, 22], [9, 7, 4], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 1, az + 11]], darkSteel, 2.2);
  });

  // Vast layered crimson-black flight wings (`wing_L/R_{inner,outer}`, ~166-cell wingspan!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `wing_${side}_inner`, 'torso', [s * 14, 48, 8], [46, 34, 46], [s < 0 ? 40 : 5, 10, 32], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 32, ay + 15, az + 2]], rocCharcoal, 3.2);
      for (let i = 0; i <= 32; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round((15 * i) / 32);
        const w = 20 + Math.round(i * 0.25);
        g.box(u, h - 1, az - w, u, h + 1, az + 1, z => rocCharcoal(u, h, 0));
        g.box(u, h - 1, az - w, u, h, az - Math.round(w * 0.55), i % 3 === 0 ? cockatriceCrimson : rocCrimson);
      }
    });
    addBone(bone, `wing_${side}_outer`, `wing_${side}_inner`, [s * 46, 63, 10], [48, 32, 48], [s < 0 ? 42 : 5, 18, 34], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 35, ay + 7, az - 8]], rocCharcoal, 2.4);
      for (let i = 0; i <= 35; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round((7 * i) / 35);
        // Individual splayed primary flight feather tips!
        const featherNotch = i > 18 && i % 4 === 0 ? 6 : 0;
        const w = Math.max(3, Math.round(27 * (1 - i / 38)) - featherNotch);
        g.box(u, h - 1, az - w, u, h, az, i % 2 === 0 ? rocCharcoal : cockatriceCrimson);
      }
    });
  }

  // Heavy iron-hooked raptor legs & talons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 9, 32, 0], [20, 24, 22], [10, 18, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s, ay - 15, az - 3]], rocCrimson, 4.6);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 10, 17, -3], [22, 24, 30], [11, 17, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax, ay - 15, az + 5]], darkSteel, 3.0);
      for (const tx of [-4, 0, 4]) {
        strand(g, [[ax, ay - 15, az + 5], [ax + tx, ay - 16, az + 14]], gothicSilver, 1.7);
        g.box(ax + tx - 1, ay - 16, az + 14, ax + tx + 1, ay - 15, az + 16, abyssIron);
      }
      strand(g, [[ax, ay - 15, az + 4], [ax, ay - 16, az - 4]], gothicSilver, 1.6);
    });
  }

  // Broad fanned wedge tail feathers (`tail_0 -> tail_1`)
  addBone(bone, 'tail_0', 'pelvis', [0, 33, -15], [34, 18, 26], [17, 9, 20], (g, ax, ay, az) => {
    for (let dz = 0; dz >= -16; dz -= 1) {
      const hw = 6 + Math.round((-dz) * 0.45);
      g.box(ax - hw, ay - 1, az + dz, ax + hw, ay + 1, az + dz, rocCharcoal);
    }
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 32, -31], [42, 16, 24], [21, 8, 18], (g, ax, ay, az) => {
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
function buildBossSunkenBelfryBronzeColossus(id, ctx) {
  const vs = 0.024;
  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    solve(n, t, clip) {
      if (n.name === 'bell_pendulum') {
        n.rotation.z = (clip === 'roar' || clip === 'attack' ? 0.48 : 0.22) * Math.sin(t * 4.5);
      } else if (clip === 'roar' && n.name === 'arm_R_upper') {
        n.rotation.x -= 0.75 + 0.2 * Math.sin(t * 4);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const bronzePatina = (x, y, z) =>
    (x * 3 + y * 5 + z * 7) % 9 === 0
      ? verdigrisPatina(x, y, z)
      : (x + y) % 7 === 0
        ? gildedGold(x, y, z)
        : antiqueBronze(x, y, z);

  // Pelvis: Temple plinth waist girdle & hanging bronze clockwork pteruges
  addBone(bone, 'pelvis', 'root', [0, 68, 0], [56, 30, 42], [28, 14, 21], (g, ax, ay, az) => {
    g.box(ax - 18, ay - 2, az - 13, ax + 18, ay + 10, az + 13, bronzePatina);
    g.box(ax - 20, ay + 6, az - 14, ax + 20, ay + 11, az + 14, gildedGold);
    for (let px = -15; px <= 15; px += 6) {
      g.box(ax + px - 2, ay - 12, az + 11, ax + px + 2, ay - 1, az + 13, verdigrisPatina);
    }
  });

  // Torso: Cathedral-arch bronze chest with hollowed sanctuary housing azure sacred-fire furnace core!
  addBone(bone, 'torso', 'pelvis', [0, 78, 0], [68, 52, 48], [34, 6, 24], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 20, az, 26, 22, 18, bronzePatina);
    // Gilded temple arch frame on chest front & back
    g.box(ax - 16, ay + 6, az - 15, ax + 16, ay + 36, az + 15, antiqueBronze);
    // Hollow through-chest belfry arch window!
    g.clearBox(ax - 10, ay + 10, az - 18, ax + 10, ay + 31, az + 19);
    // Gilded arch pillars & azure sacred-fire furnace core burning at the bottom of the chest sanctuary
    for (const s of [-1, 1]) {
      g.box(ax + s * 11 - 1, ay + 8, az + 12, ax + s * 11 + 1, ay + 33, az + 16, gildedGold);
    }
    g.box(ax - 12, ay + 32, az + 12, ax + 12, ay + 35, az + 16, brightBrass);
    g.ellipsoid(ax, ay + 12, az, 7, 4, 7, sporeCyan);
    g.ellipsoid(ax, ay + 15, az, 4.5, 4, 4.5, sporeIce);
    // Rear clockwork gear wheel relief on colossus back
    g.ellipsoid(ax, ay + 22, az - 16, 13, 13, 2.5, gildedGold);
    g.clearBox(ax - 5, ay + 17, az - 19, ax + 5, ay + 27, az - 15);
  });

  // Swinging golden belfry bell & pendulum suspended inside the hollow chest cavity!
  addBone(bone, 'bell_pendulum', 'torso', [0, 108, 2], [24, 26, 24], [12, 20, 12], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 7, az]], gildedGold, 1.8);
    g.ellipsoid(ax, ay - 10, az, 6, 5, 6, brightBrass);
    g.box(ax - 7, ay - 15, az - 7, ax + 7, ay - 12, az + 7, gildedGold);
    g.ellipsoid(ax, ay - 17, az, 2.5, 2.5, 2.5, sporeCyan);
  });

  addBone(bone, 'neck_0', 'torso', [0, 118, 0], [32, 16, 32], [16, 4, 16], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 5, az, 11, 6, 11, deepVerdigris);
  });

  // Head: Astral-crowned bronze colossus helm with glowing turquoise sanctuary visor
  addBone(bone, 'head', 'neck_0', [0, 126, 0], [44, 44, 42], [22, 5, 21], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 12, az + 1, 13, 14, 13, bronzePatina);
    g.box(ax - 10, ay + 10, az + 11, ax + 10, ay + 15, az + 15, gildedGold);
    g.box(ax - 8, ay + 12, az + 15, ax + 8, ay + 13, az + 16, sporeCyan);
    // Tall sunken-crown belfry spires atop head
    g.box(ax - 13, ay + 21, az - 11, ax + 13, ay + 24, az + 12, gildedGold);
    for (const sx of [-11, -4, 4, 11]) {
      strand(g, [[ax + sx, ay + 24, az + 8], [ax + sx, ay + 35, az + 9]], brightBrass, 1.8);
    }
    strand(g, [[ax, ay + 24, az], [ax, ay + 37, az]], gildedGold, 2.4);
  });

  addBone(bone, 'jaw', 'head', [0, 128, 6], [28, 16, 26], [14, 7, 5], (g, ax, ay, az) => {
    g.box(ax - 8, ay - 4, az, ax + 8, ay + 2, az + 10, antiqueBronze);
    g.box(ax - 5, ay - 3, az + 9, ax + 5, ay + 1, az + 11, verdigrisPatina);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 13, 138, 0], [18, 22, 18], [s < 0 ? 14 : 3, 6, 9], (g, ax, ay, az) => {
      g.box(ax + (s < 0 ? -7 : 1), ay, az - 4, ax + (s < 0 ? -1 : 7), ay + 13, az + 4, verdigrisPatina);
      g.box(ax + (s < 0 ? -8 : 1), ay + 4, az - 2, ax + (s < 0 ? -1 : 8), ay + 8, az + 2, gildedGold);
    });
  }

  // Twin Ruined Bell-Tower Shoulder Pauldrons (`arm_L/R_upper`) + Aegis Shield & Colossal Bronze Warhammer!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 26, 110, 0], [36, 48, 36], [s < 0 ? 24 : 11, 24, 18], (g, ax, ay, az) => {
      // Ruined square belfry tower pauldron with arched bell openings & broken spire!
      const tx = ax + s * 4;
      g.box(tx - 10, ay - 2, az - 10, tx + 10, ay + 16, az + 10, bronzePatina);
      g.box(tx - 12, ay - 3, az - 12, tx + 12, ay, az + 12, gildedGold);
      g.clearBox(tx - 4, ay + 3, az - 12, tx + 4, ay + 12, az + 12);
      g.ellipsoid(tx, ay + 9, az, 3, 3.5, 3, brightBrass);
      g.box(tx - 9, ay + 16, az - 9, tx + 6, ay + 21, az + 8, verdigrisPatina);
      // Massive bronze upper arm column
      strand(g, [[ax, ay - 2, az], [ax + s * 5, ay - 21, az + 3]], antiqueBronze, 6.0);
    });

    if (s < 0) {
      // Left forearm + colossal verdigris-and-gold temple doorway tower shield
      addBone(bone, 'arm_L_lower', 'arm_L_upper', [-31, 89, 3], [36, 68, 50], [22, 34, 12], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax - 2, ay - 14, az + 14]], bronzePatina, 5.2);
        // Monumental arched belfry bulwark shield
        g.box(ax - 11, ay - 30, az + 4, ax - 7, ay + 24, az + 32, bronzePatina);
        g.box(ax - 12, ay - 31, az + 3, ax - 10, ay + 25, az + 6, gildedGold);
        g.box(ax - 12, ay - 31, az + 30, ax - 10, ay + 25, az + 33, gildedGold);
        g.box(ax - 12, ay + 22, az + 3, ax - 10, ay + 26, az + 33, gildedGold);
        g.ellipsoid(ax - 12, ay - 2, az + 18, 2.5, 8, 8, brightBrass);
        g.ellipsoid(ax - 13, ay - 2, az + 18, 2.0, 4, 4, sporeCyan);
      });
    } else {
      // Right forearm + colossal bronze temple warhammer-halberd!
      addBone(bone, 'arm_R_lower', 'arm_R_upper', [31, 89, 3], [38, 108, 62], [14, 44, 14], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + 2, ay - 14, az + 15]], bronzePatina, 5.2);
        // Thick bronze-shod timber haft running vertically through grip
        g.box(ax, ay - 40, az + 14, ax + 4, ay + 58, az + 18, darkOak);
        for (const ry of [-36, -18, 0, 18, 36]) {
          g.box(ax - 1, ay + ry, az + 13, ax + 5, ay + ry + 3, az + 19, gildedGold);
        }
        // Colossal bell-shaped bronze warhammer block + back crescent halberd fluke + top spire!
        g.box(ax - 7, ay + 36, az + 4, ax + 11, ay + 50, az + 32, bronzePatina);
        g.box(ax - 8, ay + 38, az + 28, ax + 12, ay + 48, az + 35, gildedGold);
        g.ellipsoid(ax + 2, ay + 43, az + 16, 10, 4, 4, sporeCyan);
        strand(g, [[ax + 2, ay + 50, az + 16], [ax + 2, ay + 61, az + 16]], brightBrass, 2.6);
      });
    }
  }

  // Rear bronze counterweight tail-skirt (`tail_0`)
  addBone(bone, 'tail_0', 'pelvis', [0, 67, -12], [36, 28, 20], [18, 22, 12], (g, ax, ay, az) => {
    g.box(ax - 13, ay - 18, az - 4, ax + 13, ay, az + 2, deepVerdigris);
    g.box(ax - 14, ay - 19, az - 5, ax + 14, ay - 15, az + 2, gildedGold);
  });

  // Heavy fluted architectural temple-pillar legs & stepped plinth sabatons grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 12, 64, 0], [28, 38, 28], [14, 32, 14], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s, ay - 28, az + 1]], bronzePatina, 7.2);
      g.box(ax + s - 6, ay - 30, az + 4, ax + s + 6, ay - 22, az + 9, gildedGold);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 13, 36, 1], [30, 36, 30], [15, 30, 15], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax, ay - 26, az - 1]], deepVerdigris, 6.8);
      g.box(ax - 7, ay - 6, az - 7, ax + 7, ay - 2, az + 7, gildedGold);
    });
    addBone(bone, `foot_${side}`, `leg_${side}_lower`, [s * 13, 10, 0], [30, 16, 38], [15, 10, 14], (g, ax, ay, az) => {
      g.box(ax - 9, ay - 10, az - 10, ax + 9, ay - 5, az + 17, gildedGold);
      g.box(ax - 8, ay - 5, az - 8, ax + 8, ay + 1, az + 14, bronzePatina);
    });
  }

  return finalizeRig(complete);
}

/**
 * 12. 【Boss】烬冠双首炎狮奇美拉领主 (`c2_mon_boss_cinder_crown_chimera_lord`, `winged_drake` 29 bones `fly`, vs = 0.025m)
 * Full 22-joint `winged_drake` + 4 clawed paws + auxiliary left-shoulder horned obsidian goat-wyrm head
 * (`neck_aux`, `head_aux`): blazing solar-gold flame-maned lion primary head with burning obsidian cinder crown,
 * vast ember-veined dragon wings & 3-segment scorpion-serpent stinger tail!
 */
function buildBossCinderCrownChimeraLord(id, ctx) {
  const vs = 0.025;
  const { bone, complete } = rig(id, vs, 'winged_drake', ctx, {
    solve(n, t, clip) {
      if (n.name === 'neck_aux' || n.name === 'head_aux') {
        n.rotation.y += 0.22 * Math.sin(t * 3.5 + 1.2);
        n.rotation.x += clip === 'attack' ? 0.35 * Math.sin(t * 5) : 0.08 * Math.cos(t * 2.5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const chimeraScale = (x, y, z, cy) =>
    y < cy - 8
      ? amberHoney(x, y, z)
      : (x + y + z) % 7 === 0
        ? moltenOrange(x, y, z)
        : y > cy + 5
          ? basaltBlack(x, y, z)
          : magmaCrimson(x, y, z);

  const Y = 46;
  const Z = 26;

  // Pelvis & muscular draconic-lion hindquarters
  addBone(bone, 'pelvis', 'root', [0, Y, -Z], [44, 42, 52], [22, 18, 24], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 2, 16, 15, 22, (x, y, z) => chimeraScale(x, y, z, ay));
    for (let dz = -12; dz <= 12; dz += 8) {
      strand(g, [[ax, ay + 13, az + dz], [ax, ay + 21, az + dz - 4]], moltenOrange, 2.2);
    }
  });

  // Torso: Broad crimson-obsidian chest wreathed in a blazing solar-gold flame lion mane!
  addBone(bone, 'torso', 'pelvis', [0, Y + 3, Z - 8], [56, 52, 64], [28, 20, 30], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 19, 17, 27, (x, y, z) => chimeraScale(x, y, z, ay));
    // Layered blazing flame-lion mane ruff encircling anterior shoulders!
    g.ellipsoid(ax, ay + 4, az + 18, 22, 20, 12, (x, y, z) =>
      (x * 3 + y * 5) % 4 === 0 ? blazingYellow(x, y, z) : y > ay + 8 ? moltenOrange(x, y, z) : gildedGold(x, y, z)
    );
  });

  // Primary Neck & Cinder-Crown Solar Lion Head (`neck_0 -> head` + `jaw` + `ear_L/R`)
  addBone(bone, 'neck_0', 'torso', [4, Y + 12, Z + 16], [38, 38, 34], [19, 14, 10], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 10, az + 14]], moltenOrange, 11);
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      strand(
        g,
        [
          [ax + Math.round(Math.cos(a) * 9), ay + 5 + Math.round(Math.sin(a) * 9), az + 8],
          [ax + Math.round(Math.cos(a) * 15), ay + 7 + Math.round(Math.sin(a) * 14), az + 2],
        ],
        k % 2 === 0 ? gildedGold : moltenOrange,
        2.6
      );
    }
  });

  addBone(bone, 'head', 'neck_0', [4, Y + 22, Z + 30], [46, 46, 44], [23, 14, 12], (g, ax, ay, az) => {
    // Blazing golden-crimson lion skull + muzzle
    g.ellipsoid(ax, ay + 3, az + 8, 12, 11, 12, magmaCrimson);
    g.ellipsoid(ax, ay, az + 18, 8.5, 6.5, 8, gildedGold);
    g.ellipsoid(ax, ay + 3, az + 24, 4, 2.5, 3, basaltBlack);
    // Radiant flame mane spikes + Burning Obsidian Cinder Crown!
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 7, ay + 5, az + 14, 2.4, 2.4, 2.6, blazingYellow);
      strand(g, [[ax + s * 5, ay - 4, az + 19], [ax + s * 5, ay - 9, az + 20]], paleBone, 1.6);
      // Sweeping obsidian cinder-crown horns tipped with molten fire
      strand(
        g,
        [
          [ax + s * 6, ay + 11, az + 8],
          [ax + s * 13, ay + 21, az],
          [ax + s * 16, ay + 28, az - 8],
        ],
        basaltBlack,
        2.8
      );
      g.ellipsoid(ax + s * 16, ay + 29, az - 8, 2.6, 3.0, 2.6, blazingYellow);
    }
    // Central Cinder Crown jagged obsidian-flame diadem
    for (const cx of [-4, 0, 4]) {
      strand(g, [[ax + cx, ay + 12, az + 10], [ax + cx, ay + 22 + (cx === 0 ? 4 : 0), az + 8]], cx === 0 ? moltenOrange : basaltBlack, 2.0);
    }
  });

  addBone(bone, 'jaw', 'head', [4, Y + 15, Z + 38], [28, 18, 28], [14, 9, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 9, 7, 3.8, 9, magmaCrimson);
    strand(g, [[ax, ay - 3, az + 8], [ax, ay - 8, az + 4]], gildedGold, 2.4);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 4, ay + 2, az + 13], [ax + s * 4, ay + 5, az + 14]], paleBone, 1.4);
    }
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [4 + s * 10, Y + 29, Z + 35], [18, 18, 18], [s < 0 ? 13 : 4, 5, 9], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 6, ay + 7, az - 4]], gildedGold, 2.4);
    });
  }

  // Secondary Auxiliary Horned Obsidian Daemon-Ram/Wyrm Head on Left Shoulder (`neck_aux -> head_aux`)!
  addBone(bone, 'neck_aux', 'torso', [-13, Y + 13, Z + 12], [28, 28, 28], [16, 8, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 6, ay + 11, az + 11]], basaltBlack, 6.5);
  });
  addBone(bone, 'head_aux', 'neck_aux', [-19, Y + 24, Z + 23], [36, 34, 34], [20, 10, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az + 8, 8, 7, 10, basaltBlack);
    g.ellipsoid(ax, ay, az + 16, 5.5, 4.5, 7, darkSlate);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 5, ay + 4, az + 12, 2.0, 2.0, 2.2, moltenOrange);
      // Coiled obsidian ram-drake horns
      strand(
        g,
        [
          [ax + s * 5, ay + 7, az + 7],
          [ax + s * 11, ay + 15, az - 1],
          [ax + s * 13, ay + 8, az - 6],
        ],
        agedIvory,
        2.4
      );
    }
  });

  // 4 Muscular Lion-Drake Limbs (`leg_FL/FR/BL/BR_{upper,lower}` + `paw_*`) grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hx = s * (front ? 16 : 14);
      const hz = front ? Z + 4 : -Z;
      const bend = (front ? -1 : 1) * 9;
      addBone(bone, `${key}_upper`, front ? 'torso' : 'pelvis', [hx, Y - 2, hz], [28, 36, 34], [14, 28, 17], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax, ay - 20, az + bend]], magmaCrimson, 6.8);
        g.ellipsoid(ax, ay - 5, az, 8, 9, 8, front ? moltenOrange : magmaCrimson);
      });
      addBone(bone, `${key}_lower`, `${key}_upper`, [hx, 24, hz + bend], [24, 32, 34], [12, 24, 17], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax, ay - 19, az - bend]], basaltBlack, 5.0);
      });
      addBone(bone, `paw_${front ? 'F' : 'B'}${side}`, `${key}_lower`, [hx, 5, hz], [24, 12, 28], [12, 5, 8], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay - 1, az + 3, 7.5, 4.2, 8.5, basaltBlack);
        for (const cx of [-4, 0, 4]) {
          strand(g, [[ax + cx, ay - 2, az + 8], [ax + cx, ay - 4, az + 15]], gildedGold, 1.8);
        }
      });
    }
  }

  // Vast Blazing Dragon Wings (`wing_L/R_{inner,outer}`, ~216-cell = 5.4m wingspan!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `wing_${side}_inner`, 'torso', [s * 15, Y + 14, Z - 2], [58, 46, 68], [s < 0 ? 50 : 7, 12, 48], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 42, ay + 24, az + 3]], basaltBlack, 3.5);
      strand(g, [[ax + s * 41, ay + 25, az + 4], [ax + s * 44, ay + 30, az + 11]], gildedGold, 2.0);
      for (let i = 0; i <= 42; i += 1) {
        const u = ax + s * i;
        const h = ay + Math.round((24 * i) / 42);
        const w = 26 + Math.round(i * 0.35);
        g.box(u, h - 1, az - w, u, h, az, i % 9 === 0 ? moltenOrange : magmaCrimson);
      }
    });
    addBone(bone, `wing_${side}_outer`, `wing_${side}_inner`, [s * 57, Y + 38, Z + 1], [62, 44, 72], [s < 0 ? 54 : 7, 26, 52], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 46, ay - 14, az - 10]], basaltBlack, 2.8);
      for (let i = 0; i <= 46; i += 1) {
        const u = ax + s * i;
        const h = ay - Math.round((14 * i) / 46);
        const w = Math.max(3, Math.round(38 * (1 - i / 49) - 5 * Math.abs(Math.sin(i * 0.22))));
        g.box(u, h - 1, az - w, u, h, az, i % 8 === 0 ? blazingYellow : moltenOrange);
      }
    });
  }

  // 3-Segment Venomous Scorpion-Serpent Tail (`tail_0 -> tail_1 -> tail_2`)
  addBone(bone, 'tail_0', 'pelvis', [0, Y + 2, -Z - 17], [26, 28, 36], [13, 12, 28], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 4, az - 22]], serpentEmerald, 6.2);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, Y + 6, -Z - 39], [24, 32, 36], [12, 10, 28], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 14, az - 20]], serpentEmerald, 4.8);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, Y + 20, -Z - 59], [26, 36, 34], [13, 10, 22], (g, ax, ay, az) => {
    // Arched scorpion-serpent venom bulb & forward-striking glowing stinger barb!
    strand(g, [[ax, ay, az], [ax, ay + 16, az - 8], [ax, ay + 21, az + 4]], serpentLime, 3.8);
    g.ellipsoid(ax, ay + 18, az - 4, 5.5, 5.0, 6.5, toxicViolet);
    strand(g, [[ax, ay + 21, az + 3], [ax, ay + 16, az + 11]], hydraAcidLime, 1.8);
  });

  return finalizeRig(complete);
}

/**
 * 13. 【Boss】霜脊寒铁披甲古战犸 (`c2_mon_boss_frostspine_ironclad_behemoth`, `quadruped` 24 bones `graze`, vs = 0.025m)
 * Full 18-joint `quadruped` + 4 iron-shackled pillar feet + articulated armored war-trunk (`trunk_0`):
 * looming sapphire glacier crystal clusters & broken dark-iron siege chains along spine,
 * siege-ram forward-curved frost-iron twin tusks & seismic four pillar legs!
 */
function buildBossFrostspineIroncladBehemoth(id, ctx) {
  const vs = 0.025;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx, {
    solve(n, t, clip) {
      if (n.name === 'trunk_0') {
        n.rotation.x += (clip === 'attack' ? -0.55 : 0.22) * Math.sin(t * 3.5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const Y = 54;
  const Z = 30;

  // Pelvis: Shaggy frost-furred hindquarters clad in riveted dark-iron plate barding & glacier spires
  addBone(bone, 'pelvis', 'root', [0, Y, -Z], [64, 68, 64], [32, 24, 30], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 3, 24, 21, 28, (x, y, z) => (y > ay + 4 ? frostIron(x, y, z) : behemothShag(x, y, z)));
    // Riveted iron side-skirt plates & hanging broken siege chains
    for (const s of [-1, 1]) {
      g.box(ax + s * 22 - 2, ay - 10, az - 16, ax + s * 22 + 2, ay + 8, az + 16, abyssIron);
      for (const cz of [-10, 2, 12]) {
        strand(g, [[ax + s * 24, ay + 2, az + cz], [ax + s * 26, ay - 14, az + cz + 2]], gothicSilver, 1.6);
      }
    }
    // Dorsal sapphire-ice crystal spires
    strand(g, [[ax, ay + 18, az - 6], [ax - 4, ay + 38, az - 12]], glacierBlue, 4.5);
    strand(g, [[ax, ay + 18, az + 6], [ax + 5, ay + 41, az + 2]], crystalIce, 4.2);
  });

  // Torso: Mountainous armored war-behemoth hump crowned with looming glacier crystal peaks & broken siege chains!
  addBone(bone, 'torso', 'pelvis', [0, Y + 6, Z - 6], [72, 92, 74], [36, 26, 36], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 27, 24, 32, (x, y, z) =>
      y > ay + 6 ? frostIron(x, y, z) : (x + z) % 5 === 0 ? darkSteel(x, y, z) : behemothShag(x, y, z)
    );
    // Heavy riveted cold-iron siege breastplate & flank barding + draped broken siege chains
    g.box(ax - 28, ay - 6, az - 18, ax + 28, ay + 12, az + 20, frostIron);
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [ax + s * 28, ay + 10, az - 14],
          [ax + s * 30, ay - 4, az],
          [ax + s * 28, ay + 10, az + 16],
        ],
        gothicSilver,
        2.0
      );
    }
    // Looming ancient blue-glacier crystal fortress spires erupting from dorsal iron saddle!
    const spires = [
      [0, 62, 0, 6.0, sporeCyan],
      [-10, 52, -8, 4.8, glacierBlue],
      [11, 54, -5, 4.8, crystalIce],
      [-8, 48, 10, 4.4, frostAzure],
      [9, 50, 11, 4.4, sporeIce],
    ];
    for (const [sx, sh, sz, sr, mat] of spires) {
      strand(g, [[ax + Math.round(sx * 0.4), ay + 18, az + sz], [ax + sx, ay + sh, az + sz - 4]], mat, sr);
      strand(g, [[ax + sx, ay + sh - 4, az + sz - 3], [ax + sx, ay + sh + 4, az + sz - 5]], rimeWhite, 2.0);
    }
  });

  addBone(bone, 'neck_0', 'torso', [0, Y + 4, Z + 22], [44, 42, 28], [22, 20, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 2, az + 12]], frostIron, 16);
  });

  // Head: Siege-armored war-mammoth skull with colossal siege-ram twin frost-iron tusks!
  addBone(bone, 'head', 'neck_0', [0, Y + 2, Z + 34], [84, 58, 72], [42, 28, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 12, 18, 17, 16, behemothShag);
    // Riveted iron siege-ram faceplate & glowing ice-blue eyes
    g.box(ax - 15, ay + 2, az + 14, ax + 15, ay + 20, az + 27, abyssIron);
    g.box(ax - 4, ay + 6, az + 26, ax + 4, ay + 22, az + 29, gildedGold);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 15, ay + 8, az + 19, 2.8, 2.8, 3.2, sporeCyan);
      // Colossal forward-curving frost-iron-banded ivory siege tusks!
      strand(
        g,
        [
          [ax + s * 13, ay - 6, az + 20],
          [ax + s * 22, ay - 16, az + 36],
          [ax + s * 26, ay - 6, az + 50],
          [ax + s * 20, ay + 14, az + 56],
        ],
        rimeWhite,
        4.6
      );
      // Cold-iron siege ram bands clamping the tusks
      g.ellipsoid(ax + s * 22, ay - 15, az + 36, 5.5, 5.5, 4.0, abyssIron);
      g.ellipsoid(ax + s * 25, ay - 4, az + 50, 5.2, 5.2, 3.8, gildedGold);
    }
  });

  // Articulated armored war-trunk (`trunk_0`)
  addBone(bone, 'trunk_0', 'head', [0, Y - 4, Z + 58], [26, 48, 28], [13, 40, 10], (g, ax, ay, az) => {
    strand(
      g,
      [
        [ax, ay, az],
        [ax, ay - 18, az + 6],
        [ax, ay - 33, az + 2],
      ],
      behemothShag,
      5.5
    );
    for (const ry of [-6, -16, -26]) {
      g.box(ax - 6, ay + ry - 1, az + 3, ax + 6, ay + ry + 1, az + 9, frostIron);
    }
  });

  addBone(bone, 'jaw', 'head', [0, Y - 10, Z + 44], [28, 18, 28], [14, 10, 6], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 8, 9, 4.5, 10, frostIron);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 17, Y + 8, Z + 42], [22, 28, 20], [s < 0 ? 17 : 4, 18, 10], (g, ax, ay, az) => {
      g.box(ax + (s < 0 ? -10 : 1), ay - 12, az - 4, ax + (s < 0 ? -1 : 10), ay + 5, az + 2, behemothShag);
      g.box(ax + (s < 0 ? -11 : 1), ay - 13, az - 3, ax + (s < 0 ? -1 : 11), ay - 9, az + 2, frostIron);
    });
  }

  // 4 Seismic Iron-Shackled Pillar Legs (`leg_FL/FR/BL/BR_{upper,lower}` + `hoof_*`) grounded at y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hx = s * (front ? 20 : 18);
      const hz = front ? Z + 6 : -Z;
      addBone(bone, `${key}_upper`, front ? 'torso' : 'pelvis', [hx, Y - 4, hz], [30, 36, 30], [15, 28, 15], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax, ay - 23, az]], behemothShag, 9.0);
        g.box(ax - 9, ay - 18, az + 5, ax + 9, ay - 8, az + 10, frostIron);
      });
      addBone(bone, `${key}_lower`, `${key}_upper`, [hx, 27, hz], [28, 32, 28], [14, 24, 14], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax, ay - 20, az]], frostIron, 8.2);
        // Heavy siege-chain shackle cuff
        g.box(ax - 9, ay - 14, az - 9, ax + 9, ay - 10, az + 9, gildedGold);
      });
      addBone(bone, `hoof_${front ? 'F' : 'B'}${side}`, `${key}_lower`, [hx, 7, hz], [28, 14, 30], [14, 7, 13], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay - 3, az + 1, 10, 4.5, 11, abyssIron);
        for (const tx of [-5, 0, 5]) {
          g.box(ax + tx - 1, ay - 7, az + 9, ax + tx + 1, ay - 3, az + 13, rimeWhite);
        }
      });
    }
  }

  // Heavy Spiked Iron-Flail Tail (`tail_0 -> tail_1 -> tail_2`)
  addBone(bone, 'tail_0', 'pelvis', [0, Y - 2, -Z - 21], [24, 24, 26], [12, 12, 20], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 6, az - 13]], behemothShag, 5.2);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, Y - 8, -Z - 34], [22, 24, 24], [11, 12, 18], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 8, az - 12]], frostIron, 4.0);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, Y - 16, -Z - 46], [26, 26, 26], [13, 13, 18], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 4, az - 8]], gothicSilver, 2.8);
    g.ellipsoid(ax, ay - 5, az - 10, 7, 7, 7, abyssIron);
    for (const sx of [-7, 7]) g.box(ax + sx - 1, ay - 6, az - 11, ax + sx + 1, ay - 4, az - 9, crystalIce);
  });

  return finalizeRig(complete);
}

/**
 * 14. 【Boss】暗河深渊五首潮汐水蛇母 (`c2_mon_boss_karst_abyss_hydra_matriarch`, `serpentine_aquatic` 22 bones `swim`, vs = 0.024m)
 * Massive dark-emerald & toxic-purple scaled matriarch body coiled on karst reef crags, crowned primary
 * hydra head + 4 independently weaving auxiliary hydra necks & heads (`22` total nodes -> `21 DC <= 36 DC`!),
 * glowing bioluminescent venom-gland dorsal spines & giant segmented sea-python tail!
 */
function buildBossKarstAbyssHydraMatriarch(id, ctx) {
  const vs = 0.024;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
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

  const hydraScale = (x, y, z, cy) =>
    y < cy - 7
      ? verdigrisPatina(x, y, z)
      : (x * 3 + z * 5) % 8 === 0
        ? hydraVenomPurple(x, y, z)
        : (x + y) % 4 === 0
          ? hydraTeal(x, y, z)
          : hydraAbyssGreen(x, y, z);

  // Helper to sculpt each fanged hydra serpent head consistently with distinct crest styling
  function sculptHydraHead(g, ax, ay, az, scale, isPrime) {
    const rx = Math.round(9 * scale);
    const ry = Math.round(7 * scale);
    const rz = Math.round(12 * scale);
    g.ellipsoid(ax, ay + 2, az + rz - 2, rx, ry, rz, (x, y, z) =>
      y > ay + 3 ? hydraVenomPurple(x, y, z) : hydraAbyssGreen(x, y, z)
    );
    // Glowing acid-lime & cyan eyes + jagged upper venom fangs
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * (rx - 2), ay + 4, az + rz + 1, 2.2, 2.2, 2.6, isPrime ? blazingYellow : hydraAcidLime);
      strand(g, [[ax + s * Math.max(2, rx - 4), ay - 1, az + rz + 4], [ax + s * Math.max(2, rx - 4), ay - 6, az + rz + 5]], paleBone, 1.4);
      // Swept lateral frill-fins
      strand(g, [[ax + s * (rx - 1), ay + 3, az + 4], [ax + s * (rx + 6), ay + 8, az - 4]], sporeCyan, 1.8);
    }
    if (isPrime) {
      // Regal 3-pronged matriarch tidal crown!
      strand(g, [[ax, ay + ry + 1, az + 6], [ax, ay + ry + 15, az - 4]], gildedGold, 2.4);
      for (const s of [-1, 1]) {
        strand(g, [[ax + s * 4, ay + ry, az + 5], [ax + s * 8, ay + ry + 12, az - 3]], sporeCyan, 2.0);
      }
    } else {
      // Lower jaw sculpted together on auxiliary heads to keep total DrawCalls compact (21 DC << 36!)
      strand(g, [[ax, ay - 3, az + 4], [ax, ay - 6, az + rz + 5]], hydraTeal, Math.max(2.5, 4 * scale));
    }
  }

  // Torso: Massive abyssal matriarch coil atop karst reef rock base + glowing toxic dorsal gland sacs!
  addBone(bone, 'torso', 'root', [0, 22, 0], [72, 48, 72], [36, 22, 36], (g, ax, ay, az) => {
    // Karst abyssal reef stone & coral plinth grounded at y = 0 (ay - 22)
    g.ellipsoid(ax, ay - 17, az, 30, 5.5, 28, darkSlate);
    // Massive coiled matriarch body
    g.ellipsoid(ax, ay, az + 2, 26, 17, 27, (x, y, z) => hydraScale(x, y, z, ay));
    // Glowing bioluminescent venom-gland blisters & dorsal spines!
    for (const [bx, by, bz] of [[0, 17, -12], [0, 18, 0], [-10, 14, -6], [10, 14, -6], [0, 16, -21]]) {
      g.ellipsoid(ax + bx, ay + by, az + bz, 4.2, 4.5, 4.2, hydraVenomPurple);
      g.ellipsoid(ax + bx, ay + by + 3, az + bz, 2.6, 3.5, 2.6, hydraAcidLime);
    }
  });

  // Lateral amphibious reef-stabilizing hind flippers (`leg_L`, `leg_R`)
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'leg_L' : 'leg_R', 'torso', [s * 23, 12, -2], [36, 20, 38], [s < 0 ? 30 : 5, 12, 16], (g, ax, ay, az) => {
      for (let i = 0; i <= 22; i += 1) {
        const u = ax + s * i;
        const h = ay - Math.round(i * 0.35);
        const w = Math.max(4, 15 - Math.round(i * 0.35));
        g.box(u, h - 2, az - w, u, h + 1, az + 4, i % 4 === 0 ? sporeCyan : hydraTeal);
      }
    });
  }

  // Head 1 (Center Prime Matriarch): `neck_0 -> neck_1 -> head` + `jaw` + `ear_L/R`
  addBone(bone, 'neck_0', 'torso', [0, 34, 18], [32, 46, 32], [16, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 30, az + 12]], (x, y, z) => hydraScale(x, y, z, ay + 15), 8.5);
    for (let k = 4; k <= 26; k += 6) {
      g.ellipsoid(ax, ay + k, az + Math.round(k * 0.4) - 8, 2.5, 3.5, 3.0, hydraAcidLime);
    }
  });
  addBone(bone, 'neck_1', 'neck_0', [0, 64, 30], [30, 44, 32], [15, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 28, az + 12]], (x, y, z) => hydraScale(x, y, z, ay + 14), 7.2);
    for (let k = 4; k <= 24; k += 6) {
      g.ellipsoid(ax, ay + k, az + Math.round(k * 0.4) - 7, 2.2, 3.2, 2.8, sporeCyan);
    }
  });
  addBone(bone, 'head', 'neck_1', [0, 92, 42], [40, 40, 42], [20, 10, 10], (g, ax, ay, az) => {
    sculptHydraHead(g, ax, ay, az, 1.15, true);
  });
  addBone(bone, 'jaw', 'head', [0, 89, 48], [26, 18, 32], [13, 9, 5], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 3, az + 18]], verdigrisPatina, 5.2);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 4, ay + 1, az + 14], [ax + s * 4, ay + 5, az + 15]], paleBone, 1.3);
    }
  });
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 10, 98, 48], [22, 22, 22], [s < 0 ? 16 : 5, 5, 14], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 10, ay + 10, az - 8]], hydraAcidLime, 2.0);
    });
  }

  // Heads 2, 3, 4, 5: Four flanking articulated auxiliary hydra necks & heads!
  const auxConfigs = [
    { idx: 1, ox: -13, oy: 32, oz: 15, dx: -12, dy: 38, dz: 18, scale: 0.92 },
    { idx: 2, ox: 13, oy: 32, oz: 15, dx: 12, dy: 38, dz: 18, scale: 0.92 },
    { idx: 3, ox: -21, oy: 26, oz: 8, dx: -20, dy: 30, dz: 16, scale: 0.84 },
    { idx: 4, ox: 21, oy: 26, oz: 8, dx: 20, dy: 30, dz: 16, scale: 0.84 },
  ];
  for (const c of auxConfigs) {
    addBone(
      bone,
      `aux_neck_${c.idx}`,
      'torso',
      [c.ox, c.oy, c.oz],
      [42, 52, 36],
      [c.dx < 0 ? 32 : 9, 6, 8],
      (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + Math.round(c.dx * 0.5), ay + Math.round(c.dy * 0.5), az + Math.round(c.dz * 0.5)], [ax + c.dx, ay + c.dy, az + c.dz]], hydraTeal, 6.0 * c.scale);
        g.ellipsoid(ax + Math.round(c.dx * 0.5), ay + Math.round(c.dy * 0.5) + 5, az + Math.round(c.dz * 0.5) - 3, 2.2, 3.0, 2.2, hydraAcidLime);
      }
    );
    addBone(
      bone,
      `aux_head_${c.idx}`,
      `aux_neck_${c.idx}`,
      [c.ox + c.dx, c.oy + c.dy, c.oz + c.dz],
      [34, 30, 36],
      [17, 10, 8],
      (g, ax, ay, az) => {
        sculptHydraHead(g, ax, ay, az, c.scale, false);
      }
    );
  }

  // Colossal Segmented Sea-Python Tail (`segment_0 -> tail_0 -> tail_1 -> tail_2`)
  addBone(bone, 'segment_0', 'torso', [0, 16, -24], [38, 30, 36], [19, 12, 26], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 8, ay - 3, az - 20]], (x, y, z) => hydraScale(x, y, z, ay), 10.5);
    g.ellipsoid(ax + 4, ay + 10, az - 10, 3.2, 4.2, 3.2, hydraAcidLime);
  });
  addBone(bone, 'tail_0', 'segment_0', [8, 13, -44], [36, 26, 36], [14, 11, 26], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 12, ay - 2, az - 20]], (x, y, z) => hydraScale(x, y, z, ay), 8.2);
    g.ellipsoid(ax - 6, ay + 8, az - 10, 2.8, 3.8, 2.8, sporeCyan);
  });
  addBone(bone, 'tail_1', 'tail_0', [-4, 11, -64], [32, 24, 34], [18, 10, 26], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 6, ay - 1, az - 19]], hydraAbyssGreen, 6.0);
  });
  addBone(bone, 'tail_2', 'tail_1', [2, 10, -83], [46, 26, 34], [23, 10, 26], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 2, az - 10]], hydraTeal, 4.2);
    // Twin abyssal sea-python tail flukes
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 17; i += 1) {
        const fx = ax + s * i;
        const fz = az - 6 - Math.round(i * 0.9);
        g.box(fx, ay - 2, fz - 4, fx, ay + 5, fz + 2, i % 4 === 0 ? hydraAcidLime : sporeCyan);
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
  },
  c2_mon_shrieking_abyss_mandrake: {
    build: buildShriekingAbyssMandrake,
    vs: 0.014,
    span: [71, 102, 49],
  },
  c2_mon_petrifying_crest_cockatrice: {
    build: buildPetrifyingCrestCockatrice,
    vs: 0.016,
    span: [115, 86, 111],
  },
  c2_mon_treasure_chest_hermit_mimic: {
    build: buildTreasureChestHermitMimic,
    vs: 0.016,
    span: [69, 49, 65],
  },
  c2_mon_stalactite_amber_gel_slime: {
    build: buildStalactiteAmberGelSlime,
    vs: 0.015,
    span: [73, 55, 63],
  },
  c2_mon_sporelight_walking_myconid_guard: {
    build: buildSporelightWalkingMyconidGuard,
    vs: 0.017,
    span: [65, 90, 65],
  },
  c2_mon_golden_belfry_gargoyle_sentry: {
    build: buildGoldenBelfryGargoyleSentry,
    vs: 0.018,
    span: [129, 92, 68],
  },
  c2_mon_aquifer_frostjaw_sea_serpent: {
    build: buildAquiferFrostjawSeaSerpent,
    vs: 0.02,
    span: [47, 69, 144],
  },
  c2_mon_magma_crucible_salamander: {
    build: buildMagmaCrucibleSalamander,
    vs: 0.019,
    span: [55, 41, 144],
  },
  c2_mon_crimson_miasma_carrion_roc: {
    build: buildCrimsonMiasmaCarrionRoc,
    vs: 0.021,
    span: [167, 88, 96],
  },

  // B. 4 Abyssal & Overworld Colossus Bosses
  c2_mon_boss_sunken_belfry_bronze_colossus: {
    build: buildBossSunkenBelfryBronzeColossus,
    vs: 0.024,
    span: [90, 165, 57],
  },
  c2_mon_boss_cinder_crown_chimera_lord: {
    build: buildBossCinderCrownChimeraLord,
    vs: 0.025,
    span: [211, 100, 180],
  },
  c2_mon_boss_frostspine_ironclad_behemoth: {
    build: buildBossFrostspineIroncladBehemoth,
    vs: 0.025,
    span: [65, 126, 217],
  },
  c2_mon_boss_karst_abyss_hydra_matriarch: {
    build: buildBossKarstAbyssHydraMatriarch,
    vs: 0.024,
    span: [113, 118, 180],
  },
});

export function upgradeIsekaiEcologyMonsterEntry(entry) {
  const cfg = PART1_MONSTER_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
