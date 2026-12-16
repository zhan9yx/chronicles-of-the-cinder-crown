/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 10 Carbon-03 (Part 2 / 2 - 24 Entries -> Full Pack 48 / 48 Closure):
 * `pack_c11_mh_ecosystem_mid_tier_beasts` (`domain: 'monsters'`).
 *
 * Implements the remaining 24 bespoke V3 Mastercraft ecosystem assets:
 *   Group A - 18 Articulated Mid-Tier Ecosystem Beasts (`0.019m - 0.024m`, 5-clip motion):
 *      1. `c11_mhb_mon_magmashell_rollrock_beast` (`quadruped`)
 *      2. `c11_mhb_mon_ashthroat_firejet_salamander` (`quadruped`)
 *      3. `c11_mhb_mon_obsidian_bonecrush_hound` (`quadruped`)
 *      4. `c11_mhb_mon_sulfur_twinhorn_bull` (`quadruped`)
 *      5. `c11_mhb_mon_venomsac_bellow_toad` (`quadruped`)
 *      6. `c11_mhb_mon_mudarmor_gator_tortoise` (`quadruped`)
 *      7. `c11_mhb_mon_miasma_bonespike_newt` (`quadruped`)
 *      8. `c11_mhb_mon_lodestone_rockplate_beast` (`quadruped`)
 *      9. `c11_mhb_mon_thunderhoof_gallop_beast` (`quadruped`)
 *     10. `c11_mhb_mon_crimsonmane_crag_lion` (`quadruped`)
 *     11. `c11_mhb_mon_mistwood_mimic_mantis` (`arachnid`)
 *     12. `c11_mhb_mon_crystalback_burrow_beetle` (`arachnid`)
 *     13. `c11_mhb_mon_biolume_venomsilk_spider` (`arachnid`)
 *     14. `c11_mhb_mon_goldscale_rattle_python` (`serpentine_aquatic`)
 *     15. `c11_mhb_mon_thermgale_wingsand_ray` (`serpentine_aquatic`)
 *     16. `c11_mhb_mon_blind_hookclaw_olm` (`serpentine_aquatic`)
 *     17. `c11_mhb_mon_ironplume_strike_eagle` (`avian`)
 *     18. `c11_mhb_mon_windblade_horned_drake` (`winged_drake`)
 *   Group B - 6 Monster Habitat Lairs & Large Field Tracking Landforms (`0.032m`):
 *     19. `c11_mhb_trk_tundra_wolf_iceboneden`
 *     20. `c11_mhb_trk_reef_crab_shellmiddens`
 *     21. `c11_mhb_trk_sickle_scorpion_funnelpit`
 *     22. `c11_mhb_trk_rollrock_slag_roost`
 *     23. `c11_mhb_trk_venomsilk_cocoon_hollow`
 *     24. `c11_mhb_trk_strike_eagle_cliffeyrie`
 *
 * Strict hygiene: zero external IP terms, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { finish, grid, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';

/* ==========================================================================
 * DIRECTIONAL SURFACE PALETTES
 * ========================================================================== */

const P = Object.freeze({
  // Volcanic, basalt, magma & sulfur
  basaltDark: paint('ashlar', 0x262120),
  slagGrey: paint('ashlar', 0x4d4340),
  ashHide: paint('scale', 0x3b3536),
  obsidianGlass: paint('glaze', 0x1e1b2e),
  obsidianEdge: paint('glaze', 0x6d59a8),
  magmaRed: paint('scale', 0x9e231b),
  moltenOrange: paint('glaze', 0xf97316),
  emberGold: paint('glaze', 0xfef08a),
  sulfurHide: paint('fur', 0x5c472c),
  sulfurYellow: paint('glaze', 0xd4e137),

  // Swamp, bog, poison, mud & jade foliage
  bogOlive: paint('scale', 0x435933),
  mudCrust: paint('ashlar', 0x544332),
  darkMud: paint('plaster', 0x33271d),
  mossAlgae: paint('thatch', 0x558b2f),
  toadPurple: paint('scale', 0x6a2c91),
  venomMagenta: paint('glaze', 0xd946ef),
  miasmaAsh: paint('scale', 0x58536b),
  toxicLime: paint('glaze', 0x9ef038),
  jadeLeaf: paint('scale', 0x38a154),
  jadeBright: paint('glaze', 0x86efac),
  orchidPink: paint('silk', 0xf472b6),

  // Subterranean, amethyst, silk, olm & lodestone
  bronzeChitin: paint('metal', 0x5c4632),
  amethystDeep: paint('glaze', 0x6d28d9),
  amethystBright: paint('glaze', 0xc084fc),
  olmAlabaster: paint('plaster', 0xf1ece6),
  olmBlush: paint('glaze', 0xfca5a5),
  gillCrimson: paint('feather', 0xdc2626),
  spiderMidnight: paint('scale', 0x1e293b),
  biolumeCyan: paint('glaze', 0x22d3ee),
  silkWhite: paint('silk', 0xe2f1f8),
  lodestoneSlate: paint('ashlar', 0x475569),
  magnetBlue: paint('metal', 0x2563eb),
  copperOre: paint('metal', 0xc26d38),

  // Desert, canyon, steppe, frost & reef
  brassScale: paint('scale', 0xc9962c),
  sandOchre: paint('ashlar', 0xc28e54),
  duneTan: paint('plaster', 0xe3ba84),
  redrockClay: paint('ashlar', 0x944832),
  stormNavy: paint('fur', 0x1e3a8a),
  lightningGold: paint('glaze', 0xfacc15),
  ironPlume: paint('metal', 0x64748b),
  darkSteel: paint('metal', 0x334155),
  silverEdge: paint('metal', 0xcbd5e1),
  lionTawny: paint('fur', 0xc88a42),
  crimsonMane: paint('fur', 0x991b1b),
  flameMane: paint('fur', 0xea580c),
  galeViridian: paint('scale', 0x0f766e),
  windTeal: paint('feather', 0x2dd4bf),

  // Shared bone, timber, snow & reef shell materials
  boneIvory: paint('plaster', 0xe8e0cf),
  agedBone: paint('plaster', 0xc7bba3),
  darkOak: paint('timber', 0x593a22),
  dryBranch: paint('timber', 0x7d5c3e),
  snowWhite: paint('plaster', 0xf0f8ff),
  glacierIce: paint('glaze', 0x7dd3fc),
  tundraRock: paint('ashlar', 0x3e4c5e),
  coralRed: paint('scale', 0xd9533f),
  shellNacre: paint('plaster', 0xf2e6dc),
  tidalWater: paint('glaze', 0x2b8a9e),
});

/* ==========================================================================
 * RIGGING & LANDFORM HELPERS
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

function finalizeLandform(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function finalizeSubmergedLandform(id, g, ctx, originY) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  const seen = new Set();
  for (const buf of h.object3D?.buffers || []) {
    const pos = buf?.positions;
    if (pos && !seen.has(pos)) {
      seen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + originY).toFixed(5);
      }
    }
  }
  for (const child of h.object3D?.children || []) {
    const arr = child?.geometry?.attributes?.position?.array;
    if (arr && !seen.has(arr)) {
      seen.add(arr);
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] = +(arr[i] + originY).toFixed(5);
      }
    }
    if (child?.geometry?.attributes?.position) {
      child.geometry.attributes.position.needsUpdate = true;
      child.geometry.computeBoundingBox?.();
      child.geometry.computeBoundingSphere?.();
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  if (h.object3D) {
    h.object3D.bounds = shiftedBounds;
    h.object3D.userData.voxelStats = h.stats;
  }
  return h;
}

/* ==========================================================================
 * SHARED QUADRUPED BUILDER FOR 10 DISTINCT ECOLOGICAL SPECIES (18+ JOINTS)
 * ========================================================================== */

function buildEcologicalQuadruped(id, ctx, cfg) {
  const {
    vs,
    hipY,
    halfZ,
    rx,
    ry,
    splayX = 0,
    bodyPaint,
    headPaint = bodyPaint,
    limbPaint = bodyPaint,
    clawMat = P.basaltDark,
    dorsalFn,
    neckFn,
    headFn,
    jawFn,
    earFn,
    tailFn,
  } = cfg;

  const { bone, complete } = rig(id, vs, 'quadruped', ctx);
  bone('root', null, [0, 0, 0]);

  // 1. Pelvis & Torso (overlapping solidly across waist zGlobal = -6..+4)
  addBone(bone, 'pelvis', 'root', [0, hipY, -halfZ], [2 * rx + 20, 2 * ry + 26, halfZ + 26], [rx + 10, ry + 8, halfZ + 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 4, rx, ry, halfZ + 6, (x, y, z) => bodyPaint(x, y, z, ay, false));
    if (dorsalFn) dorsalFn(g, ax, ay, az + 4, false);
  });

  addBone(bone, 'torso', 'pelvis', [0, hipY + 1, halfZ - 4], [2 * rx + 24, 2 * ry + 32, halfZ + 32], [rx + 12, ry + 8, halfZ + 16], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 2, rx + 2, ry + 1, halfZ + 8, (x, y, z) => bodyPaint(x, y, z, ay, true));
    if (dorsalFn) dorsalFn(g, ax, ay, az - 2, true);
  });

  // 2. Neck_0 -> Head -> Jaw + Ear_L / Ear_R
  const neckZ = 2 * halfZ - 2;
  addBone(bone, 'neck_0', 'torso', [0, hipY + 3, neckZ], [2 * rx + 16, 2 * ry + 22, 28], [rx + 8, ry + 10, 6], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 4, az + 12]], (x, y, z) => headPaint(x, y, z, ay), Math.max(5, rx - 3));
    if (neckFn) neckFn(g, ax, ay, az);
  });

  const headY = hipY + 7;
  const headZ = neckZ + 12;
  addBone(bone, 'head', 'neck_0', [0, headY, headZ], [54, 48, 48], [27, 16, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az + 8, Math.max(7, rx - 3), Math.max(6, ry - 3), 10, (x, y, z) => headPaint(x, y, z, ay));
    if (headFn) headFn(g, ax, ay, az);
  });

  addBone(bone, 'jaw', 'head', [0, headY - 4, headZ + 5], [30, 22, 32], [15, 11, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 7, Math.max(5, rx - 5), 3.2, 8, (x, y, z) => headPaint(x, y, z, ay));
    if (jawFn) jawFn(g, ax, ay, az);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * Math.max(6, rx - 4), headY + 4, headZ + 6], [26, 28, 26], [s < 0 ? 20 : 5, 8, 13], (g, ax, ay, az) => {
      earFn(g, ax, ay, az, s);
    });
  }

  // 3. Four Quadruped Limbs (`leg_FL/FR/BL/BR_{upper,lower}` + `foot_*`) grounded at y = 0
  const kneeY = Math.max(10, Math.round(hipY * 0.52));
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hx = s * (rx - 1);
      const hz = front ? halfZ + 2 : -halfZ;
      const bendZ = front ? -3 : 3;
      addBone(bone, `${key}_upper`, front ? 'torso' : 'pelvis', [hx, hipY - 1, hz], [26, hipY + 8, 26], [s < 0 ? 18 : 7, hipY - kneeY + 4, 13], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * splayX, ay - (hipY - 1 - kneeY), az + bendZ]], (x, y, z) => limbPaint(x, y, z, ay), Math.max(3.8, rx * 0.36));
        g.ellipsoid(ax, ay - 2, az, Math.max(4.5, rx * 0.42), Math.max(4.5, ry * 0.45), Math.max(4.5, rx * 0.4), (x, y, z) => limbPaint(x, y, z, ay));
      });
      addBone(bone, `${key}_lower`, `${key}_upper`, [hx + s * splayX, kneeY, hz + bendZ], [24, kneeY + 8, 28], [12, kneeY + 1, 11], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax, ay - (kneeY - 2), az - bendZ + 1]], (x, y, z) => limbPaint(x, y, z, ay), Math.max(3.0, rx * 0.28));
        // Grounded paw / hoof & claws at y = 0 (ay - kneeY)
        g.ellipsoid(ax, ay - kneeY + 2, az - bendZ + 3, Math.max(3.8, rx * 0.34), 2.4, 5.2, clawMat);
        for (const cx of [-2, 0, 2]) {
          strand(g, [[ax + cx, ay - kneeY + 1, az - bendZ + 6], [ax + cx, ay - kneeY + 1, az - bendZ + 10]], clawMat, 1.2);
        }
      });
    }
  }

  // 4. Three-segment Tail (`tail_0 -> tail_1 -> tail_2`)
  const t0Z = -2 * halfZ - 1;
  addBone(bone, 'tail_0', 'pelvis', [0, hipY, t0Z], [26, 26, 28], [13, 12, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay - 2, az - 15]], (x, y, z) => bodyPaint(x, y, z, ay, false), Math.max(4.0, rx * 0.36));
    if (tailFn) tailFn(g, ax, ay, az, 0);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, hipY - 2, t0Z - 15], [24, 26, 28], [12, 12, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 1, az - 15]], (x, y, z) => bodyPaint(x, y, z, ay, false), Math.max(3.0, rx * 0.27));
    if (tailFn) tailFn(g, ax, ay, az, 1);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, hipY - 1, t0Z - 30], [28, 28, 30], [14, 12, 22], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 3, az - 13]], (x, y, z) => bodyPaint(x, y, z, ay, false), Math.max(2.2, rx * 0.2));
    if (tailFn) tailFn(g, ax, ay, az, 2);
  });

  return finalizeRig(complete);
}

/* ==========================================================================
 * GROUP A1: 10 QUADRUPED MID-TIER ECOSYSTEM BEASTS
 * ========================================================================== */

// 1. 熔壳滚岩兽 (`c11_mhb_mon_magmashell_rollrock_beast`)
function buildMagmashellRollrockBeast(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.021,
    hipY: 22,
    halfZ: 15,
    rx: 15,
    ry: 13,
    splayX: 2,
    clawMat: P.basaltDark,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 5
        ? P.slagGrey(x, y, z)
        : (z + Math.round(Math.sin(x * 0.4) * 2)) % 6 === 0
          ? P.moltenOrange(x, y, z)
          : (x + y) % 8 === 0
            ? P.magmaRed(x, y, z)
            : P.basaltDark(x, y, z),
    dorsalFn(g, ax, ay, az) {
      // Overlapping volcanic slag roller-wheel ridges & glowing magma vents
      for (const dz of [-12, -4, 4, 12]) {
        g.box(ax - 15, ay + 4, az + dz - 1, ax + 15, ay + 13, az + dz + 1, P.slagGrey);
        g.box(ax - 9, ay + 12, az + dz, ax + 9, ay + 15, az + dz, P.moltenOrange);
        g.set(ax, ay + 15, az + dz, P.emberGold);
      }
    },
    headFn(g, ax, ay, az) {
      // Closed molten-crimson pharyngeal back-wall & upper palate
      g.box(ax - 5, ay - 5, az + 2, ax + 5, ay + 1, az + 6, P.magmaRed);
      g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 15, P.moltenOrange);
      g.box(ax - 9, ay + 4, az + 4, ax + 9, ay + 10, az + 17, P.basaltDark);
      g.ellipsoid(ax, ay + 1, az + 17, 6, 4.5, 5, P.slagGrey);
      for (const s of [-1, 1]) g.ellipsoid(ax + s * 7, ay + 3, az + 12, 2.0, 2.0, 2.2, P.emberGold);
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, glowing lava-flesh tongue & basalt grinding teeth
      g.ellipsoid(ax, ay + 1, az, 5.2, 2.6, 2.8, P.basaltDark);
      g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 2, az + 11, P.magmaRed);
      for (const s of [-1, 1]) g.box(ax + s * 3, ay + 1, az + 9, ax + s * 4, ay + 3, az + 12, P.agedBone);
    },
    earFn(g, ax, ay, az, s) {
      strand(g, [[ax, ay, az], [ax + s * 6, ay + 6, az - 4]], P.slagGrey, 2.4);
      g.set(ax + s * 6, ay + 7, az - 4, P.moltenOrange);
    },
    tailFn(g, ax, ay, az, seg) {
      if (seg === 2) {
        // Heavy molten-veined slag boulder tail mace
        g.ellipsoid(ax, ay + 3, az - 13, 7, 6, 7, (x, y, z) => ((x + z) % 3 === 0 ? P.moltenOrange(x, y, z) : P.basaltDark(x, y, z)));
      }
    },
  });
}

// 2. 灰烬喷火蜥 (`c11_mhb_mon_ashthroat_firejet_salamander`)
function buildAshthroatFirejetSalamander(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.02,
    hipY: 18,
    halfZ: 17,
    rx: 12,
    ry: 9,
    splayX: 6,
    clawMat: P.basaltDark,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 3 ? P.moltenOrange(x, y, z) : (x * 3 + z * 5) % 9 === 0 ? P.magmaRed(x, y, z) : P.ashHide(x, y, z),
    dorsalFn(g, ax, ay, az) {
      for (let dz = -14; dz <= 14; dz += 5) {
        strand(g, [[ax, ay + 7, az + dz], [ax, ay + 13, az + dz - 3]], dz % 2 === 0 ? P.moltenOrange : P.emberGold, 1.8);
      }
    },
    neckFn(g, ax, ay, az) {
      g.ellipsoid(ax, ay - 4, az + 8, 9, 7, 9, (x, y, z) => (y < ay - 6 ? P.emberGold(x, y, z) : P.moltenOrange(x, y, z)));
    },
    headFn(g, ax, ay, az) {
      g.ellipsoid(ax, ay + 1, az + 14, 9, 5, 10, P.ashHide);
      // Closed glowing ember-crimson pharyngeal flame-valve throat wall + upper magma palatal ridges + teeth
      g.box(ax - 5, ay - 4, az + 5, ax + 5, ay + 1, az + 8, P.magmaRed);
      g.box(ax - 4, ay - 2, az + 9, ax + 4, ay - 1, az + 19, P.moltenOrange);
      for (const s of [-1, 1]) {
        g.ellipsoid(ax + s * 7, ay + 4, az + 13, 2.2, 2.2, 2.4, P.emberGold);
        for (const tz of [11, 15, 19]) {
          g.set(ax + s * 5, ay - 3, az + tz, P.boneIvory(ax + s * 5, ay - 3, az + tz));
        }
      }
    },
    jawFn(g, ax, ay, az) {
      // Overlapping jaw hinge condyle + glowing fire-pouch + flame-jet tongue & lower teeth
      g.ellipsoid(ax, ay + 1, az + 1, 5.2, 2.6, 2.6, P.ashHide);
      g.ellipsoid(ax, ay - 3, az + 6, 7.5, 5.0, 8.0, P.moltenOrange);
      g.box(ax - 3, ay + 1, az + 3, ax + 3, ay + 2, az + 12, P.emberGold);
      for (const s of [-1, 1]) {
        for (const tz of [6, 10, 13]) {
          g.set(ax + s * 4, ay + 2, az + tz, P.boneIvory(ax + s * 4, ay + 2, az + tz));
        }
      }
    },
    earFn(g, ax, ay, az, s) {
      for (let k = 0; k < 3; k += 1) {
        strand(g, [[ax, ay, az], [ax + s * (9 + k * 2), ay + 4 + k * 3, az - 5 - k * 2]], k === 2 ? P.emberGold : P.moltenOrange, 1.8);
      }
    },
    tailFn(g, ax, ay, az, seg) {
      g.box(ax - 1, ay + 3, az - 14, ax + 1, ay + 9 - seg, az - 1, seg === 2 ? P.emberGold : P.moltenOrange);
    },
  });
}

// 3. 黑曜碎骨犬 (`c11_mhb_mon_obsidian_bonecrush_hound`)
function buildObsidianBonecrushHound(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.019,
    hipY: 27,
    halfZ: 15,
    rx: 10,
    ry: 11,
    splayX: 1,
    clawMat: P.boneIvory,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 5 ? P.slagGrey(x, y, z) : (x + y + z) % 7 === 0 ? P.obsidianEdge(x, y, z) : P.obsidianGlass(x, y, z),
    dorsalFn(g, ax, ay, az, isTorso) {
      // Jagged volcanic obsidian glass blades & bleached bone shards along spine
      for (const dz of [-10, -2, 6, 13]) {
        strand(g, [[ax, ay + 8, az + dz], [ax, ay + (isTorso ? 20 : 16), az + dz - 5]], P.obsidianEdge, 2.2);
        for (const s of [-1, 1]) {
          strand(g, [[ax + s * 6, ay + 6, az + dz], [ax + s * 10, ay + 13, az + dz - 3]], P.boneIvory, 1.4);
        }
      }
    },
    headFn(g, ax, ay, az) {
      // Closed crimson pharyngeal back-wall & upper canine palate
      g.box(ax - 4, ay - 5, az + 2, ax + 4, ay + 1, az + 6, P.crimsonMane);
      g.box(ax - 3, ay - 2, az + 6, ax + 3, ay - 1, az + 16, P.gillCrimson);
      // Heavy hyena-hound bone-crusher muzzle & obsidian brow horn
      g.ellipsoid(ax, ay + 1, az + 14, 6.5, 5.5, 8, P.obsidianGlass);
      strand(g, [[ax, ay + 6, az + 8], [ax, ay + 14, az + 2]], P.obsidianEdge, 2.0);
      for (const s of [-1, 1]) {
        g.ellipsoid(ax + s * 5, ay + 4, az + 11, 1.8, 2.0, 2.2, P.moltenOrange);
        strand(g, [[ax + s * 4, ay - 2, az + 16], [ax + s * 4, ay - 6, az + 17]], P.boneIvory, 1.3);
      }
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, fleshy crimson tongue & bone-crushing lower fangs
      g.ellipsoid(ax, ay + 1, az, 4.4, 2.4, 2.8, P.obsidianGlass);
      g.box(ax - 2, ay + 1, az + 2, ax + 2, ay + 2, az + 11, P.gillCrimson);
      for (const s of [-1, 1]) {
        strand(g, [[ax + s * 3, ay + 1, az + 11], [ax + s * 3, ay + 5, az + 12]], P.boneIvory, 1.3);
      }
    },
    earFn(g, ax, ay, az, s) {
      strand(g, [[ax, ay, az], [ax + s * 5, ay + 11, az - 3]], P.obsidianGlass, 2.2);
      strand(g, [[ax + s, ay + 2, az + 1], [ax + s * 4, ay + 9, az - 2]], P.obsidianEdge, 1.2);
    },
    tailFn(g, ax, ay, az, seg) {
      if (seg === 2) {
        g.box(ax - 4, ay + 2, az - 15, ax + 4, ay + 5, az - 6, P.obsidianEdge);
      }
    },
  });
}

// 4. 硫烟双角牛 (`c11_mhb_mon_sulfur_twinhorn_bull`)
function buildSulfurTwinhornBull(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.023,
    hipY: 28,
    halfZ: 17,
    rx: 15,
    ry: 15,
    splayX: 1,
    clawMat: P.basaltDark,
    bodyPaint: (x, y, z, ay, isTorso) =>
      isTorso && y > ay + 6 && (x + z) % 4 === 0
        ? P.sulfurYellow(x, y, z)
        : y > ay + 3
          ? P.mudCrust(x, y, z)
          : P.sulfurHide(x, y, z),
    dorsalFn(g, ax, ay, az, isTorso) {
      if (isTorso) {
        // Massive sulfur-crusted bison shoulder hump with yellow sulfur fumarole vents!
        g.ellipsoid(ax, ay + 12, az + 6, 13, 9, 14, P.sulfurHide);
        for (const [vx, vz] of [[-5, 4], [5, 4], [0, 11]]) {
          g.ellipsoid(ax + vx, ay + 19, az + vz, 3.0, 3.5, 3.0, P.sulfurYellow);
        }
      }
    },
    headFn(g, ax, ay, az) {
      // Closed crimson pharyngeal back-wall, upper bovine palate & grinding upper molars
      g.box(ax - 5, ay - 5, az + 2, ax + 5, ay + 1, az + 6, P.crimsonMane);
      g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 16, P.gillCrimson);
      g.ellipsoid(ax, ay, az + 13, 10, 8, 10, P.basaltDark);
      for (const s of [-1, 1]) g.box(ax + s * 3, ay - 4, az + 13, ax + s * 4, ay - 2, az + 16, P.boneIvory);
      // Sulfur-encrusted snout & massive wide-swept twin crater-bull horns!
      for (const s of [-1, 1]) {
        g.ellipsoid(ax + s * 4, ay, az + 21, 2.5, 2.5, 2.5, P.sulfurYellow);
        g.ellipsoid(ax + s * 8, ay + 4, az + 12, 2.0, 2.0, 2.2, P.moltenOrange);
        strand(
          g,
          [
            [ax + s * 8, ay + 6, az + 8],
            [ax + s * 20, ay + 9, az + 10],
            [ax + s * 23, ay + 19, az + 18],
          ],
          P.agedBone,
          3.4
        );
        g.ellipsoid(ax + s * 23, ay + 20, az + 18, 2.5, 2.5, 2.5, P.sulfurYellow);
      }
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, fleshy bovine tongue & lower incisors
      g.ellipsoid(ax, ay + 1, az, 5.4, 2.6, 3.0, P.basaltDark);
      g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 2, az + 12, P.gillCrimson);
      for (const s of [-1, 1]) g.box(ax + s * 3, ay + 1, az + 10, ax + s * 4, ay + 3, az + 12, P.boneIvory);
    },
    earFn(g, ax, ay, az, s) {
      strand(g, [[ax, ay, az], [ax + s * 8, ay - 2, az - 2]], P.sulfurHide, 2.2);
    },
    tailFn(g, ax, ay, az, seg) {
      if (seg === 2) g.ellipsoid(ax, ay + 2, az - 13, 4.0, 4.0, 5.5, P.sulfurYellow);
    },
  });
}

// 5. 毒囊鼓腹蛙 (`c11_mhb_mon_venomsac_bellow_toad`)
function buildVenomsacBellowToad(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.02,
    hipY: 20,
    halfZ: 14,
    rx: 16,
    ry: 13,
    splayX: 5,
    clawMat: P.toadPurple,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 4
        ? P.venomMagenta(x, y, z)
        : (x * 5 + z * 7) % 11 === 0
          ? P.toxicLime(x, y, z)
          : (x + y) % 3 === 0
            ? P.toadPurple(x, y, z)
            : P.bogOlive(x, y, z),
    dorsalFn(g, ax, ay, az) {
      // Raised toxic poison-wart blisters across toad back
      for (const [wx, wz] of [[-8, -6], [8, -6], [-9, 5], [9, 5], [0, 0]]) {
        g.ellipsoid(ax + wx, ay + 11, az + wz, 3.5, 3.0, 3.5, P.toadPurple);
        g.ellipsoid(ax + wx, ay + 13, az + wz, 2.0, 1.8, 2.0, P.toxicLime);
      }
    },
    neckFn(g, ax, ay, az) {
      // Huge ballooning violet-magenta bellowing venom sac!
      g.ellipsoid(ax, ay - 5, az + 9, 13, 9, 11, (x, y, z) => ((x + z) % 4 === 0 ? P.toxicLime(x, y, z) : P.venomMagenta(x, y, z)));
    },
    headFn(g, ax, ay, az) {
      // Closed violet-crimson pharyngeal back-wall & wide amphibian upper palate
      g.box(ax - 6, ay - 4, az + 2, ax + 6, ay + 1, az + 6, P.toadPurple);
      g.box(ax - 5, ay - 2, az + 6, ax + 5, ay - 1, az + 16, P.gillCrimson);
      // Wide cavernous toad mouth & high-perched golden amphibian eyes
      g.ellipsoid(ax, ay + 1, az + 11, 14, 6.5, 11, P.bogOlive);
      for (const s of [-1, 1]) {
        g.ellipsoid(ax + s * 8, ay + 7, az + 12, 3.5, 3.5, 3.5, P.emberGold);
        g.set(ax + s * 9, ay + 7, az + 15, P.basaltDark);
        g.box(ax + s * 4, ay - 3, az + 14, ax + s * 5, ay - 2, az + 16, P.boneIvory);
      }
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, wide curled crimson amphibian tongue & lower venom sac
      g.ellipsoid(ax, ay + 1, az, 6.0, 2.5, 3.0, P.toadPurple);
      g.box(ax - 4, ay + 1, az + 2, ax + 4, ay + 2, az + 12, P.gillCrimson);
      g.ellipsoid(ax, ay - 3, az + 8, 12, 6, 10, P.venomMagenta);
    },
    earFn(g, ax, ay, az, s) {
      // Swollen parotoid poison-gland ear crests
      g.ellipsoid(ax + s * 4, ay + 1, az - 2, 5.0, 3.8, 6.0, P.toadPurple);
      g.ellipsoid(ax + s * 5, ay + 3, az - 2, 2.5, 2.0, 3.0, P.toxicLime);
    },
    tailFn(g, ax, ay, az, seg) {
      g.box(ax - 1, ay + 1, az - 13, ax + 1, ay + 6 - seg, az - 1, P.toadPurple);
    },
  });
}

// 6. 泥铠鳄龟兽 (`c11_mhb_mon_mudarmor_gator_tortoise`)
function buildMudarmorGatorTortoise(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.022,
    hipY: 19,
    halfZ: 16,
    rx: 17,
    ry: 13,
    splayX: 4,
    clawMat: P.darkMud,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 5
        ? P.sandOchre(x, y, z)
        : y > ay + 6 && (x + z) % 3 === 0
          ? P.mossAlgae(x, y, z)
          : P.mudCrust(x, y, z),
    dorsalFn(g, ax, ay, az) {
      // Flared mud-caked carapace rim + 3 rows of jagged alligator-turtle dorsal scute pyramids & bog reeds!
      g.ellipsoid(ax, ay + 2, az, 20, 9, 19, P.mudCrust);
      for (const rxOff of [-9, 0, 9]) {
        for (const dz of [-11, -3, 5, 12]) {
          strand(g, [[ax + rxOff, ay + 8, az + dz], [ax + rxOff, ay + 16 + (rxOff === 0 ? 3 : 0), az + dz - 3]], rxOff === 0 ? P.darkMud : P.mossAlgae, 2.8);
        }
      }
    },
    headFn(g, ax, ay, az) {
      // Closed dark-crimson pharyngeal throat back-wall & upper tomium palate
      g.box(ax - 5, ay - 5, az + 2, ax + 5, ay + 1, az + 6, P.crimsonMane);
      g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 16, P.gillCrimson);
      // Heavy armored snapping-turtle skull & sharp hooked tomium beak
      g.ellipsoid(ax, ay + 1, az + 11, 9, 7, 10, P.mudCrust);
      strand(g, [[ax, ay + 1, az + 18], [ax, ay - 3, az + 23]], P.boneIvory, 3.2);
      for (const s of [-1, 1]) g.ellipsoid(ax + s * 7, ay + 4, az + 13, 1.8, 2.0, 2.0, P.lightningGold);
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, worm-lure snapping-turtle tongue & lower beak hook
      g.ellipsoid(ax, ay + 1, az, 5.2, 2.6, 2.8, P.mudCrust);
      g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 2, az + 10, P.gillCrimson);
      strand(g, [[ax, ay, az + 8], [ax, ay + 2, az + 16]], P.agedBone, 2.6);
    },
    earFn(g, ax, ay, az, s) {
      // Spiny mud-armored neck-shield plates
      strand(g, [[ax, ay, az], [ax + s * 7, ay + 4, az - 5]], P.mossAlgae, 2.6);
    },
    tailFn(g, ax, ay, az) {
      // Saw-toothed crocodilian scute tail crest
      for (const dz of [-4, -9, -14]) {
        strand(g, [[ax, ay + 2, az + dz], [ax, ay + 8, az + dz - 2]], P.darkMud, 1.8);
      }
    },
  });
}

// 7. 瘴气骨刺鲵 (`c11_mhb_mon_miasma_bonespike_newt`)
function buildMiasmaBonespikeNewt(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.02,
    hipY: 18,
    halfZ: 17,
    rx: 12,
    ry: 9,
    splayX: 5,
    clawMat: P.boneIvory,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 3 ? P.toadPurple(x, y, z) : (x + z) % 5 === 0 ? P.venomMagenta(x, y, z) : P.miasmaAsh(x, y, z),
    dorsalFn(g, ax, ay, az) {
      // Twin rows of protruding miasma-stained pale bone ribs & central toxic spine spikes!
      for (let dz = -14; dz <= 14; dz += 6) {
        strand(g, [[ax, ay + 7, az + dz], [ax, ay + 18, az + dz - 4]], P.boneIvory, 1.8);
        g.set(ax, ay + 19, az + dz - 4, P.toxicLime);
        for (const s of [-1, 1]) {
          strand(g, [[ax + s * 6, ay + 5, az + dz], [ax + s * 11, ay + 13, az + dz - 2]], P.agedBone, 1.5);
        }
      }
    },
    headFn(g, ax, ay, az) {
      // Closed toxic-violet pharyngeal back-wall & miasma upper palate
      g.box(ax - 5, ay - 4, az + 2, ax + 5, ay + 1, az + 6, P.toadPurple);
      g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 15, P.venomMagenta);
      g.ellipsoid(ax, ay, az + 13, 10, 5, 11, P.miasmaAsh);
      for (const s of [-1, 1]) g.ellipsoid(ax + s * 7, ay + 3, az + 14, 2.0, 2.0, 2.2, P.toxicLime);
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, fleshy violet newt tongue & lower needle teeth
      g.ellipsoid(ax, ay + 1, az, 4.8, 2.4, 2.8, P.toadPurple);
      g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 2, az + 11, P.venomMagenta);
      for (const s of [-1, 1]) g.box(ax + s * 3, ay + 1, az + 10, ax + s * 4, ay + 3, az + 12, P.boneIvory);
    },
    earFn(g, ax, ay, az, s) {
      // Branching miasma-purple & bone gill horns
      strand(g, [[ax, ay, az], [ax + s * 10, ay + 7, az - 5]], P.toadPurple, 2.0);
      strand(g, [[ax + s * 4, ay + 3, az - 2], [ax + s * 9, ay + 11, az - 4]], P.boneIvory, 1.4);
    },
    tailFn(g, ax, ay, az, seg) {
      g.box(ax - 1, ay - 2, az - 14, ax + 1, ay + 7 - seg, az - 1, P.toadPurple);
      strand(g, [[ax, ay + 4, az - 7], [ax, ay + 11 - seg, az - 10]], P.boneIvory, 1.4);
    },
  });
}

// 8. 吸铁岩甲兽 (`c11_mhb_mon_lodestone_rockplate_beast`)
function buildLodestoneRockplateBeast(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.023,
    hipY: 25,
    halfZ: 16,
    rx: 15,
    ry: 13,
    splayX: 2,
    clawMat: P.darkSteel,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 5 ? P.copperOre(x, y, z) : (x + y) % 6 === 0 ? P.magnetBlue(x, y, z) : P.lodestoneSlate(x, y, z),
    dorsalFn(g, ax, ay, az) {
      // Angular magnetic lodestone ore slabs & adhered iron/copper fragments jutting from back!
      for (const dz of [-11, -2, 7, 14]) {
        g.box(ax - 3, ay + 9, az + dz - 2, ax + 3, ay + 21, az + dz + 2, P.magnetBlue);
        g.box(ax - 1, ay + 19, az + dz - 1, ax + 1, ay + 23, az + dz + 1, P.biolumeCyan);
        for (const s of [-1, 1]) {
          g.box(ax + s * 10 - 2, ay + 6, az + dz - 2, ax + s * 10 + 2, ay + 15, az + dz + 2, dz % 2 === 0 ? P.copperOre : P.darkSteel);
        }
      }
    },
    headFn(g, ax, ay, az) {
      // Closed pharyngeal back-wall & magnetized upper palate
      g.box(ax - 5, ay - 5, az + 2, ax + 5, ay + 1, az + 6, P.lodestoneSlate);
      g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 16, P.copperOre);
      // Heavy magnetic-anvil ramming headplate
      g.box(ax - 10, ay + 1, az + 6, ax + 10, ay + 10, az + 20, P.darkSteel);
      g.box(ax - 6, ay + 8, az + 14, ax + 6, ay + 14, az + 22, P.magnetBlue);
      for (const s of [-1, 1]) g.ellipsoid(ax + s * 8, ay + 4, az + 14, 2.0, 2.0, 2.2, P.biolumeCyan);
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, ore-crushing tongue & forged steel lower teeth
      g.ellipsoid(ax, ay + 1, az, 5.2, 2.6, 2.8, P.darkSteel);
      g.box(ax - 3, ay + 1, az + 2, ax + 3, ay + 2, az + 11, P.copperOre);
      for (const s of [-1, 1]) g.box(ax + s * 3, ay + 1, az + 10, ax + s * 4, ay + 3, az + 12, P.silverEdge);
    },
    earFn(g, ax, ay, az, s) {
      g.box(ax + (s < 0 ? -8 : 1), ay, az - 3, ax + (s < 0 ? -1 : 8), ay + 9, az + 3, P.copperOre);
    },
    tailFn(g, ax, ay, az, seg) {
      if (seg === 2) {
        // Horseshoe-magnet bifurcated lodestone tail hammer!
        g.box(ax - 8, ay + 1, az - 15, ax + 8, ay + 7, az - 7, P.darkSteel);
        for (const s of [-1, 1]) g.box(ax + s * 6 - 2, ay + 1, az - 19, ax + s * 6 + 2, ay + 7, az - 14, P.magnetBlue);
      }
    },
  });
}

// 9. 雷蹄奔雷兽 (`c11_mhb_mon_thunderhoof_gallop_beast`)
function buildThunderhoofGallopBeast(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.021,
    hipY: 32,
    halfZ: 16,
    rx: 11,
    ry: 12,
    splayX: 0,
    clawMat: P.lightningGold,
    bodyPaint: (x, y, z, ay) =>
      y < ay - 6
        ? P.silkWhite(x, y, z)
        : (x + z) % 8 === 0
          ? P.biolumeCyan(x, y, z)
          : P.stormNavy(x, y, z),
    dorsalFn(g, ax, ay, az, isTorso) {
      if (isTorso) {
        // Crackling golden-cyan lightning mane spikes along withers
        for (let dz = -4; dz <= 16; dz += 5) {
          strand(g, [[ax, ay + 10, az + dz], [ax, ay + 20, az + dz - 4]], dz % 2 === 0 ? P.lightningGold : P.biolumeCyan, 2.0);
        }
      }
    },
    neckFn(g, ax, ay, az) {
      for (let k = 0; k <= 10; k += 3) {
        strand(g, [[ax, ay + 7 + Math.round(k * 0.3), az + k], [ax, ay + 17 + Math.round(k * 0.3), az + k - 6]], P.lightningGold, 2.0);
      }
    },
    headFn(g, ax, ay, az) {
      // Closed pharyngeal throat back-wall, upper equine palate & upper incisors
      g.box(ax - 4, ay - 5, az + 2, ax + 4, ay + 1, az + 6, P.crimsonMane);
      g.box(ax - 3, ay - 2, az + 6, ax + 3, ay - 1, az + 16, P.gillCrimson);
      g.ellipsoid(ax, ay + 2, az + 14, 6.5, 5.5, 9, P.stormNavy);
      for (const s of [-1, 1]) g.box(ax + s * 2, ay - 3, az + 16, ax + s * 3, ay - 1, az + 18, P.boneIvory);
      // Tall conductive golden spiral thunder-horn piercing forward & upward!
      strand(
        g,
        [
          [ax, ay + 7, az + 11],
          [ax, ay + 19, az + 18],
          [ax, ay + 30, az + 24],
        ],
        P.lightningGold,
        2.6
      );
      strand(g, [[ax, ay + 25, az + 21], [ax, ay + 33, az + 26]], P.biolumeCyan, 1.4);
      for (const s of [-1, 1]) g.ellipsoid(ax + s * 5, ay + 4, az + 13, 1.8, 2.0, 2.2, P.biolumeCyan);
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, fleshy equine tongue & lower incisors
      g.ellipsoid(ax, ay + 1, az, 4.2, 2.4, 2.8, P.stormNavy);
      g.box(ax - 2, ay + 1, az + 2, ax + 2, ay + 2, az + 11, P.gillCrimson);
      for (const s of [-1, 1]) g.box(ax + s * 2, ay + 1, az + 10, ax + s * 3, ay + 3, az + 12, P.boneIvory);
    },
    earFn(g, ax, ay, az, s) {
      strand(g, [[ax, ay, az], [ax + s * 6, ay + 10, az - 5]], P.stormNavy, 1.8);
      strand(g, [[ax + s, ay + 2, az], [ax + s * 5, ay + 9, az - 4]], P.lightningGold, 1.1);
    },
    tailFn(g, ax, ay, az, seg) {
      if (seg >= 1) {
        strand(g, [[ax, ay + 2, az - 2], [ax, ay + 9, az - 15]], seg === 2 ? P.biolumeCyan : P.lightningGold, 2.6);
      }
    },
  });
}

// 10. 赤鬃裂岩狮 (`c11_mhb_mon_crimsonmane_crag_lion`)
function buildCrimsonmaneCragLion(id, ctx) {
  return buildEcologicalQuadruped(id, ctx, {
    vs: 0.022,
    hipY: 28,
    halfZ: 16,
    rx: 12,
    ry: 12,
    splayX: 1,
    clawMat: P.basaltDark,
    bodyPaint: (x, y, z, ay) => (y < ay - 6 ? P.duneTan(x, y, z) : P.lionTawny(x, y, z)),
    dorsalFn(g, ax, ay, az, isTorso) {
      if (isTorso) {
        // Huge blazing layered flame-crimson & maroon royal crag-lion mane!
        g.ellipsoid(ax, ay + 3, az + 10, 17, 16, 13, (x, y, z) =>
          (x * 3 + y * 5) % 4 === 0 ? P.flameMane(x, y, z) : P.crimsonMane(x, y, z)
        );
      }
    },
    neckFn(g, ax, ay, az) {
      g.ellipsoid(ax, ay + 3, az + 6, 15, 14, 9, (x, y, z) => (y > ay + 8 ? P.flameMane(x, y, z) : P.crimsonMane(x, y, z)));
    },
    headFn(g, ax, ay, az) {
      // Closed crimson pharyngeal back-wall & upper feline palate
      g.box(ax - 5, ay - 5, az + 2, ax + 5, ay + 1, az + 6, P.crimsonMane);
      g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 16, P.gillCrimson);
      // Mane crown + broad feline crag-lion muzzle + sabre fangs
      g.ellipsoid(ax, ay + 3, az + 4, 13, 13, 8, P.crimsonMane);
      g.ellipsoid(ax, ay + 1, az + 14, 7.5, 6.0, 8, P.lionTawny);
      for (const s of [-1, 1]) {
        g.ellipsoid(ax + s * 5, ay + 4, az + 13, 2.0, 2.0, 2.2, P.emberGold);
        strand(g, [[ax + s * 4, ay - 2, az + 17], [ax + s * 4, ay - 7, az + 18]], P.boneIvory, 1.5);
      }
    },
    jawFn(g, ax, ay, az) {
      // Overlapping mandibular hinge, fleshy feline tongue, lower canines & crimson chin beard
      g.ellipsoid(ax, ay + 1, az, 4.8, 2.5, 2.8, P.lionTawny);
      g.box(ax - 2, ay + 1, az + 2, ax + 2, ay + 2, az + 11, P.gillCrimson);
      for (const s of [-1, 1]) g.box(ax + s * 3, ay + 1, az + 10, ax + s * 4, ay + 3, az + 12, P.boneIvory);
      strand(g, [[ax, ay - 2, az + 6], [ax, ay - 7, az + 3]], P.crimsonMane, 2.4);
    },
    earFn(g, ax, ay, az, s) {
      g.ellipsoid(ax + s * 3, ay + 4, az - 1, 3.5, 4.0, 2.5, P.lionTawny);
    },
    tailFn(g, ax, ay, az, seg) {
      if (seg === 2) g.ellipsoid(ax, ay + 4, az - 14, 4.2, 4.2, 5.5, P.crimsonMane);
    },
  });
}

/* ==========================================================================
 * GROUP A2: 3 ARACHNID MID-TIER ECOSYSTEM BEASTS (>= 18 BONES, `scuttle`)
 * ========================================================================== */

// 11. 雾林拟态螳 (`c11_mhb_mon_mistwood_mimic_mantis`, 19 bones `scuttle`)
function buildMistwoodMimicMantis(id, ctx) {
  const vs = 0.02;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx, {
    solve(n, t, clip) {
      if (clip === 'attack' && n.name.startsWith('arm_')) {
        n.rotation.x -= 0.7 * Math.sin(t * 6);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Upright banana-leaf prothorax & thorax (`torso`)
  addBone(bone, 'torso', 'root', [0, 24, 0], [34, 40, 38], [17, 12, 19], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 2, 8, 6, 12, P.jadeLeaf);
    // Tall upright mantis prothorax with leaf-mimic lateral flanges
    strand(g, [[ax, ay + 2, az + 4], [ax, ay + 22, az + 12]], P.jadeLeaf, 4.8);
    for (const s of [-1, 1]) {
      for (let dy = 6; dy <= 20; dy += 1) {
        const w = Math.max(2, Math.round(8 * Math.sin(((dy - 5) / 16) * Math.PI)));
        g.box(ax + s * 3, ay + dy, az + 7, ax + s * (3 + w), ay + dy, az + 9, dy % 4 === 0 ? P.orchidPink : P.jadeBright);
      }
    }
  });

  // Triangular compound-eyed mantis head (`head`, `jaw`, `ear_L/R` antennae) with sealed oral atrium
  addBone(bone, 'head', 'torso', [0, 46, 12], [26, 20, 22], [13, 6, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 4, 7, 5, 5, P.jadeLeaf);
    // Sealed pharyngeal oral back-wall & upper labrum ridge
    g.box(ax - 3, ay - 2, az + 1, ax + 3, ay + 3, az + 4, P.jadeLeaf);
    g.box(ax - 2, ay - 1, az + 4, ax + 2, ay, az + 7, P.orchidPink);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 7, ay + 5, az + 5, 3.2, 3.8, 3.2, P.orchidPink);
      g.set(ax + s * 8, ay + 6, az + 7, P.emberGold);
    }
  });
  addBone(bone, 'jaw', 'head', [0, 45, 16], [16, 14, 16], [8, 8, 5], (g, ax, ay, az) => {
    // Overlapping mandibular hinge, orchid hypopharynx tongue & serrated chewing mandibles
    g.ellipsoid(ax, ay - 1, az + 1, 3.8, 3.0, 3.2, P.jadeBright);
    g.box(ax - 2, ay - 1, az + 1, ax + 2, ay + 1, az + 5, P.orchidPink);
    for (const s of [-1, 1]) {
      g.box(ax + s * 2, ay - 4, az + 3, ax + s * 3, ay - 1, az + 6, P.boneIvory);
    }
  });
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 4, 51, 16], [22, 24, 24], [s < 0 ? 16 : 5, 4, 6], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 9, ay + 15, az + 12]], P.orchidPink, 1.2);
    });
  }

  // Broad leaf-veined abdomen & petal wings (`tail_0`)
  addBone(bone, 'tail_0', 'torso', [0, 24, -12], [36, 28, 44], [18, 10, 34], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 3, az - 14, 11, 8, 17, (x, y, z) =>
      Math.abs(x - ax) <= 1 ? P.orchidPink(x, y, z) : (x + z) % 4 === 0 ? P.jadeBright(x, y, z) : P.jadeLeaf(x, y, z)
    );
  });

  // Broad translucent jade leaf-scythe raptorial forelimbs (`arm_L/R_{upper,lower}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 5, 42, 10], [22, 26, 28], [s < 0 ? 15 : 6, 18, 6], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 7, ay - 12, az + 14]], P.jadeLeaf, 2.8);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 12, 30, 24], [24, 34, 34], [s < 0 ? 14 : 9, 12, 8], (g, ax, ay, az) => {
      // Wide leaf-shaped translucent jade scythe blade folding upward & forward!
      for (let b = 0; b <= 22; b += 1) {
        const by = ay + Math.round(b * 0.55);
        const bz = az + Math.round(b * 0.75);
        const dropH = Math.max(2, Math.round(10 * Math.sin((b / 23) * Math.PI)));
        g.box(ax - 1, by - dropH, bz, ax + 1, by, bz, b % 5 === 0 ? P.orchidPink : P.jadeBright);
        g.set(ax, by - dropH - 1, bz, P.boneIvory);
      }
    });
  }

  // 8 Leaf-lobed walking legs grounded at y = 0
  const legZs = [4, -1, -6, -11];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const zSp = (1.5 - k) * 4;
      addBone(bone, `leg_${side}_${k + 1}`, 'torso', [s * 7, 22, legZs[k]], [32, 32, 28], [s < 0 ? 26 : 5, 22, 14], (g, ax, ay, az) => {
        strand(
          g,
          [
            [ax, ay, az],
            [ax + s * 12, ay + 6, az + Math.round(zSp * 0.5)],
            [ax + s * 20, ay - 21, az + Math.round(zSp)],
          ],
          P.jadeLeaf,
          1.8
        );
        // Leaf-mimic femoral lobe
        g.ellipsoid(ax + s * 11, ay + 6, az + Math.round(zSp * 0.5), 3.5, 2.5, 1.5, P.orchidPink);
      });
    }
  }

  return finalizeRig(complete);
}

// 12. 晶背掘地虫 (`c11_mhb_mon_crystalback_burrow_beetle`, 19 bones `scuttle`)
function buildCrystalbackBurrowBeetle(id, ctx) {
  const vs = 0.021;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx);

  bone('root', null, [0, 0, 0]);

  // Heavy bronze-chitin elytra carapace erupting with tall glowing amethyst crystal clusters!
  addBone(bone, 'torso', 'root', [0, 18, 0], [52, 46, 52], [26, 12, 26], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 19, 11, 21, P.bronzeChitin);
    // Multi-spired amethyst crystal cluster along dorsal carapace
    const crystals = [
      [0, 29, -4, 4.8, P.amethystBright],
      [-8, 24, -8, 3.8, P.amethystDeep],
      [9, 25, -6, 3.8, P.amethystDeep],
      [-6, 22, 6, 3.4, P.amethystBright],
      [7, 23, 5, 3.4, P.biolumeCyan],
      [0, 24, -14, 3.6, P.amethystBright],
    ];
    for (const [cx, ch, cz, cr, mat] of crystals) {
      strand(g, [[ax + Math.round(cx * 0.5), ay + 9, az + cz], [ax + cx, ay + ch, az + cz - 4]], mat, cr);
    }
  });

  // Armored pronotum & Y-forked rhino-hercules burrow horn (`head`, `jaw`, `ear_L/R`) with sealed oral atrium
  addBone(bone, 'head', 'torso', [0, 19, 19], [36, 34, 38], [18, 8, 6], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az + 6, 13, 8, 9, P.darkSteel);
    // Closed pharyngeal oral back-wall & chitin labrum palate
    g.box(ax - 5, ay - 4, az + 2, ax + 5, ay + 1, az + 6, P.amethystDeep);
    g.box(ax - 4, ay - 3, az + 6, ax + 4, ay - 2, az + 12, P.bronzeChitin);
    // Mighty upward-curving forked burrow horn!
    strand(g, [[ax, ay + 4, az + 11], [ax, ay + 12, az + 22], [ax, ay + 21, az + 26]], P.bronzeChitin, 3.4);
    for (const s of [-1, 1]) {
      strand(g, [[ax, ay + 19, az + 25], [ax + s * 6, ay + 24, az + 29]], P.amethystBright, 2.0);
      g.ellipsoid(ax + s * 9, ay + 4, az + 10, 2.2, 2.2, 2.2, P.biolumeCyan);
    }
  });
  addBone(bone, 'jaw', 'head', [0, 16, 25], [26, 14, 24], [13, 7, 5], (g, ax, ay, az) => {
    // Overlapping mandibular basal hinge + amethyst-lit labium tongue + twin pincer mandibles
    g.ellipsoid(ax, ay + 1, az, 5.5, 2.5, 2.8, P.darkSteel);
    g.box(ax - 2, ay, az + 1, ax + 2, ay + 1, az + 6, P.amethystBright);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 5, ay, az], [ax + s * 7, ay, az + 9], [ax + s * 3, ay + 1, az + 15]], P.darkSteel, 2.2);
    }
  });
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 9, 21, 26], [18, 16, 20], [s < 0 ? 13 : 4, 5, 5], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 7, ay + 6, az + 9]], P.amethystBright, 1.6);
    });
  }

  addBone(bone, 'tail_0', 'torso', [0, 17, -19], [28, 18, 20], [14, 9, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 3, 10, 6, 7, P.bronzeChitin);
    strand(g, [[ax, ay + 4, az - 3], [ax, ay + 11, az - 9]], P.amethystDeep, 2.6);
  });

  // Broad toothed fossorial digging fore-arms (`arm_L/R_{upper,lower}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 15, 17, 13], [24, 20, 24], [s < 0 ? 17 : 6, 10, 6], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 8, ay - 3, az + 10]], P.darkSteel, 3.4);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 23, 14, 23], [24, 22, 26], [s < 0 ? 14 : 9, 14, 6], (g, ax, ay, az) => {
      g.box(ax - 4, ay - 12, az, ax + 4, ay + 1, az + 14, P.bronzeChitin);
      for (const tz of [4, 9, 14]) {
        g.box(ax + (s < 0 ? -7 : 4), ay - 13, az + tz - 1, ax + (s < 0 ? -4 : 7), ay - 9, az + tz + 1, P.amethystBright);
      }
    });
  }

  // 8 Armored beetle legs grounded at y = 0
  const legZs = [9, 2, -5, -12];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const hipX = s * (k === 3 ? 13 : 16);
      addBone(bone, `leg_${side}_${k + 1}`, 'torso', [hipX, 17, legZs[k]], [30, 26, 22], [s < 0 ? 24 : 5, 17, 11], (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * 10, ay + 2, az], [ax + s * 16, ay - 16, az + (1 - k) * 2]], P.darkSteel, 2.4);
      });
    }
  }

  return finalizeRig(complete);
}

// 13. 荧光毒丝蛛 (`c11_mhb_mon_biolume_venomsilk_spider`, 19 bones `scuttle`)
function buildBiolumeVenomsilkSpider(id, ctx) {
  const vs = 0.02;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx);

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'torso', 'root', [0, 20, 4], [36, 24, 34], [18, 10, 17], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az, 13, 8, 13, (x, y, z) => ((x + z) % 5 === 0 ? P.biolumeCyan(x, y, z) : P.spiderMidnight(x, y, z)));
  });

  // 8-eyed spider cephalic dome + sculpted oral atrium with closed pharyngeal back-wall & labrum ridge
  addBone(bone, 'head', 'torso', [0, 22, 15], [28, 22, 24], [14, 9, 6], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az + 5, 9, 6, 7.5, P.spiderMidnight);
    // Closed dark-violet pharyngeal oral back-wall & glowing venom-duct oral papillae
    g.box(ax - 4, ay - 4, az + 2, ax + 4, ay, az + 5, P.amethystDeep);
    g.box(ax - 3, ay - 3, az + 6, ax + 3, ay - 2, az + 10, P.amethystBright);
    for (const [ex, ey, ez] of [[-3, 3, 11], [3, 3, 11], [-6, 4, 10], [6, 4, 10], [-2, 5, 10], [2, 5, 10]]) {
      g.ellipsoid(ax + ex, ay + ey, az + ez, 1.5, 1.5, 1.5, P.biolumeCyan);
    }
  });
  addBone(bone, 'jaw', 'head', [0, 19, 20], [22, 20, 22], [11, 11, 6], (g, ax, ay, az) => {
    // Overlapping cheliceral basal hinge + lower oral hypopharynx tongue lobe + twin venom fangs
    g.ellipsoid(ax, ay + 1, az, 5.0, 2.5, 2.8, P.spiderMidnight);
    g.box(ax - 2, ay - 1, az + 1, ax + 2, ay, az + 5, P.amethystBright);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 3, ay + 1, az], [ax + s * 4, ay - 4, az + 8], [ax + s * 2, ay - 8, az + 7]], P.obsidianGlass, 2.2);
      g.ellipsoid(ax + s * 2, ay - 8, az + 7, 1.5, 1.8, 1.5, P.toxicLime);
    }
  });
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 7, 24, 19], [16, 16, 18], [s < 0 ? 12 : 3, 5, 5], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 4, ay + 6, az + 6]], P.biolumeCyan, 1.6);
    });
  }

  addBone(bone, 'tail_0', 'torso', [0, 23, -8], [44, 36, 48], [22, 10, 38], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 1, az + 1, 6.5, 5.0, 4.5, P.spiderMidnight);
    g.ellipsoid(ax, ay + 8, az - 17, 17, 14, 19, (x, y, z) =>
      (Math.abs(x - ax) + Math.abs(z - (az - 17))) % 6 === 0
        ? P.biolumeCyan(x, y, z)
        : y > ay + 16
          ? P.silkWhite(x, y, z)
          : P.spiderMidnight(x, y, z)
    );
    for (const sx of [-3, 3]) {
      strand(g, [[ax + sx, ay + 6, az - 34], [ax + sx, ay + 4, az - 37]], P.silkWhite, 1.8);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 9, 20, 14], [20, 20, 22], [s < 0 ? 14 : 5, 10, 5], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 2.8, 2.8, 2.8, P.spiderMidnight);
      strand(g, [[ax, ay, az], [ax + s * 6, ay + 4, az + 9]], P.spiderMidnight, 2.3);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 15, 24, 23], [18, 22, 22], [s < 0 ? 10 : 7, 14, 5], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 2.5, 2.5, 2.5, P.biolumeCyan);
      strand(g, [[ax, ay, az], [ax - s * 2, ay - 9, az + 9]], P.biolumeCyan, 2.0);
    });
  }

  const legZs = [11, 6, 1, -4];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const zSp = (1.5 - k) * 7;
      addBone(bone, `leg_${side}_${k + 1}`, 'torso', [s * 12, 21, legZs[k]], [38, 42, 36], [s < 0 ? 32 : 5, 21, 18], (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 2.8, 2.8, 2.8, P.spiderMidnight);
        strand(
          g,
          [
            [ax, ay, az],
            [ax + s * 15, ay + 15, az + Math.round(zSp * 0.5)],
            [ax + s * 26, ay - 20, az + Math.round(zSp)],
          ],
          (x, y, z) => (y % 5 === 0 ? P.biolumeCyan(x, y, z) : P.spiderMidnight(x, y, z)),
          2.1
        );
      });
    }
  }

  return finalizeRig(complete);
}

/* ==========================================================================
 * GROUP A3: 3 SERPENTINE_AQUATIC BEASTS (`swim`, >= 7 BONES)
 * ========================================================================== */

// 14. 金鳞响尾蟒 (`c11_mhb_mon_goldscale_rattle_python`, 12 bones `swim`)
function buildGoldscaleRattlePython(id, ctx) {
  const vs = 0.021;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      if (n.name === 'tail_2') {
        // High-frequency rattle vibration!
        n.rotation.z += 0.32 * Math.sin(t * (clip === 'attack' ? 18 : 11));
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const pythonPaint = (x, y, z, cy) =>
    y < cy - 4
      ? P.duneTan(x, y, z)
      : (Math.abs(x) + Math.abs(z)) % 6 === 0
        ? P.darkOak(x, y, z)
        : P.brassScale(x, y, z);

  // Heavy coiled canyon-python base (`torso`) grounded at y = 0
  addBone(bone, 'torso', 'root', [0, 10, 0], [54, 26, 54], [27, 10, 27], (g, ax, ay, az) => {
    strand(
      g,
      [
        [ax - 15, ay - 2, az - 14],
        [ax + 16, ay - 2, az - 8],
        [ax + 14, ay, az + 14],
        [ax - 6, ay + 4, az + 16],
      ],
      (x, y, z) => pythonPaint(x, y, z, ay),
      7.6
    );
  });

  // Raised striking golden cobra-python neck & flared rib-hood (`neck_0 -> head` + `jaw` + `ear_L/R` + `arm_L/R`)
  addBone(bone, 'neck_0', 'torso', [-6, 14, 16], [30, 38, 28], [15, 6, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 6, ay + 24, az + 10]], (x, y, z) => pythonPaint(x, y, z, ay + 12), 6.5);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'neck_0', [-3 + s * 5, 28, 22], [20, 24, 18], [s < 0 ? 15 : 4, 12, 8], (g, ax, ay, az) => {
      g.ellipsoid(ax + s * 4, ay, az, 5.5, 9, 2.5, P.brassScale);
      g.ellipsoid(ax + s * 5, ay + 1, az - 1, 2.5, 4, 2.0, P.darkOak);
    });
  }

  addBone(bone, 'head', 'neck_0', [0, 38, 26], [30, 24, 34], [15, 8, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 3, az + 9, 8.5, 5.5, 11, P.brassScale);
    // Closed crimson pharyngeal throat back-wall & serpent upper palate
    g.box(ax - 5, ay - 4, az + 2, ax + 5, ay + 2, az + 6, P.crimsonMane);
    g.box(ax - 4, ay - 2, az + 6, ax + 4, ay - 1, az + 15, P.gillCrimson);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 6, ay + 5, az + 12, 2.0, 2.0, 2.2, P.moltenOrange);
      strand(g, [[ax + s * 4, ay - 1, az + 16], [ax + s * 4, ay - 6, az + 17]], P.boneIvory, 1.4);
    }
  });

  addBone(bone, 'jaw', 'head', [0, 35, 32], [22, 16, 28], [11, 8, 5], (g, ax, ay, az) => {
    // Overlapping quadrate jaw hinge & lower throat seal + inner crimson tongue base + recurved teeth
    g.ellipsoid(ax, ay + 1, az, 4.5, 2.5, 2.8, P.crimsonMane);
    strand(g, [[ax, ay, az], [ax, ay - 2, az + 13]], P.duneTan, 4.0);
    g.box(ax - 2, ay, az + 1, ax + 2, ay + 1, az + 12, P.gillCrimson);
    for (const s of [-1, 1]) {
      g.box(ax + s * 3, ay, az + 8, ax + s * 3, ay + 2, az + 10, P.boneIvory);
    }
    // Forked crimson serpent tongue
    strand(g, [[ax, ay, az + 13], [ax - 3, ay - 1, az + 19]], P.gillCrimson, 1.0);
    strand(g, [[ax, ay, az + 13], [ax + 3, ay - 1, az + 19]], P.gillCrimson, 1.0);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 7, 42, 32], [16, 16, 18], [s < 0 ? 12 : 3, 4, 11], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 5, ay + 6, az - 6]], P.brassScale, 1.8);
    });
  }

  // Rear coil rising into a multi-chambered golden keratin rattle (`tail_0 -> tail_1 -> tail_2`)!
  addBone(bone, 'tail_0', 'torso', [-15, 8, -14], [28, 22, 28], [14, 8, 18], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 4, ay + 4, az - 13]], (x, y, z) => pythonPaint(x, y, z, ay), 5.6);
  });
  addBone(bone, 'tail_1', 'tail_0', [-11, 12, -27], [24, 28, 24], [12, 6, 16], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 6, ay + 15, az - 8]], P.brassScale, 4.2);
  });
  addBone(bone, 'tail_2', 'tail_1', [-5, 27, -35], [22, 30, 22], [11, 5, 11], (g, ax, ay, az) => {
    // 5 stacked hollow keratin rattle beads held upright!
    for (let b = 0; b < 5; b += 1) {
      const r = 4.6 - b * 0.55;
      g.ellipsoid(ax, ay + b * 4 + 2, az - b, r, 2.2, r, b % 2 === 0 ? P.agedBone : P.brassScale);
    }
  });

  return finalizeRig(complete);
}

// 15. 热风翼沙鳐 (`c11_mhb_mon_thermgale_wingsand_ray`, continuous axialProfile loft -> pinches = [], 15 bones `swim`)
const SANDRAY_SECTIONS = axialProfile([
  [-66, 29, 1.5, 1.4],
  [-50, 25, 2.4, 2.3],
  [-34, 20, 3.8, 3.6],
  [-18, 16, 8.5, 6.2],
  [-4, 13, 15.5, 8.8],
  [6, 13, 16.5, 9.2],
  [18, 15, 13.0, 6.8],
  [27, 15, 9.5, 4.6],
  [33, 15, 5.2, 2.4],
]);

function sandrayBodyShade(x, y, z, v) {
  const bx = x >> 1;
  const by = y >> 1;
  const bz = z >> 1;
  if (v < -0.45) return P.boneIvory(bx, by, bz);
  if (v > 0.72 && Math.abs(x) <= 2) return P.redrockClay(bx, by, bz);
  if ((bx * 3 + bz * 5) % 9 === 0) return P.windTeal(bx, by, bz);
  return Math.floor((bx + bz) / 3) % 3 === 0 ? P.duneTan(bx, by, bz) : P.sandOchre(bx, by, bz);
}

function buildThermgaleWingsandRay(id, ctx) {
  const vs = 0.02;
  const r = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      if (n.name.startsWith('arm_')) {
        const isOuter = n.name.endsWith('lower');
        const freq = clip === 'swim' || clip === 'run' ? 5.4 : 2.8;
        n.rotation.z = n.side * ((isOuter ? 0.44 : 0.3) * Math.sin(t * freq - (isOuter ? 0.65 : 0)));
      }
    },
  });
  const part = sculptor(r);

  // Continuous unimodal axial disc + stinger tail loft (strictly zero height valleys -> pinches = []!)
  const axialChain = [
    ['torso', 'root', -20, 19, 0],
    ['tail_0', 'torso', -36, -16, -18],
    ['tail_1', 'tail_0', -52, -32, -34],
    ['tail_2', 'tail_1', -66, -48, -50],
  ];
  for (const [name, parent, from, to, pivot] of axialChain) {
    part(name, parent, [0, Math.round(SANDRAY_SECTIONS(pivot)[0]), pivot], [-20, 0, from - 4], [20, 38, to + 4], ({ loft, point }) => {
      loft(SANDRAY_SECTIONS, from, to, (x, y, z, v) => {
        if (name === 'tail_2' && z <= -56 && Math.abs(x) <= 3 && Math.abs(v) < 0.35) return P.biolumeCyan(x >> 1, y >> 1, z >> 1);
        return sandrayBodyShade(x, y, z, v);
      });
      if (name === 'torso') {
        for (const s of [-1, 1]) {
          for (const gz of [0, 4, 8, 12]) {
            point(s * 6, 7, gz, 0x7d3f2f);
            point(s * 7, 7, gz, 0x7d3f2f);
          }
        }
      }
    });
  }

  // Swept manta cephalic head + sculpted mineral crusher oral cavity & closed pharyngeal throat back-wall!
  part('head', 'torso', [0, 15, 18], [-18, 8, 15], [18, 25, 34], ({ loft, point }) => {
    loft(SANDRAY_SECTIONS, 16, 33, (x, y, z, v) => {
      if (y < 14) return null;
      if (z >= 18 && z <= 21 && Math.abs(x) <= 6 && y <= 17) return 0x5c231c; // closed pharyngeal throat wall
      if (z > 21 && z < 31 && Math.abs(x) <= 5 && y >= 14 && y <= 15) {
        return y === 15 ? 0xb5443a : null; // upper oral vault & mineral crusher plate
      }
      return sandrayBodyShade(x, y, z, v);
    });
    for (const s of [-1, 1]) {
      for (const dz of [24, 25, 26]) {
        point(s * 10, 17, dz, 0x22d3ee);
      }
    }
  });

  part('jaw', 'head', [0, 13, 20], [-14, 8, 16], [14, 17, 34], ({ loft }) => {
    loft(SANDRAY_SECTIONS, 17, 32, (x, y, z, v) => {
      if (y >= 14) return null;
      if (z >= 18 && z <= 21 && Math.abs(x) <= 5 && y >= 12) return 0x5c231c;
      if (z > 21 && z < 30 && Math.abs(x) <= 4 && y === 13) return 0xd9685b; // sand-sifting tongue & lower plate
      return v < -0.5 ? P.boneIvory(x >> 1, y >> 1, z >> 1) : P.sandOchre(x >> 1, y >> 1, z >> 1);
    });
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 9, 16, 26], [s < 0 ? -18 : 5, 12, 23], [s < 0 ? -5 : 18, 23, 41], ({ rod }) => {
      rod([[s * 9, 16, 25, 2.8], [s * 13, 18, 38, 1.4]], 0x944832);
    });

    // Two-stage undulating manta pectoral wings (arm_L/R_upper -> arm_L/R_lower) with 3-cell hinge overlap!
    part(
      `arm_${side}_upper`,
      'torso',
      [s * 13, 15, 2],
      [s < 0 ? -34 : 11, 11, -19],
      [s < 0 ? -11 : 34, 28, 18],
      ({ point, rod }) => {
        for (let i = 0; i <= 19; i += 1) {
          const u = s * (12 + i);
          const h = 15 + Math.round(i * 0.45);
          const zLead = Math.round(14 * (1 - i / 36));
          const zTrail = -Math.round(17 * (1 - i / 38));
          for (let z = zTrail; z <= zLead; z += 1) {
            const col =
              z > zLead - 3
                ? P.redrockClay(u >> 1, h >> 1, z >> 1)
                : (i + z) % 7 === 0
                  ? P.windTeal(u >> 1, h >> 1, z >> 1)
                  : P.sandOchre(u >> 1, h >> 1, z >> 1);
            point(u, h - 1, z, col);
            point(u, h, z, col);
          }
        }
        rod([[s * 12, 15, 11, 2.2], [s * 30, 23, 5, 1.8]], 0x944832);
      }
    );

    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 30, 23, 2],
      [s < 0 ? -51 : 28, 19, -14],
      [s < 0 ? -28 : 51, 36, 12],
      ({ point, rod }) => {
        for (let i = 17; i <= 36; i += 1) {
          const u = s * (12 + i);
          const h = 15 + Math.round(i * 0.48);
          const zLead = Math.round(14 * (1 - i / 37));
          const zTrail = -Math.round(17 * (1 - i / 39));
          for (let z = zTrail; z <= zLead; z += 1) {
            const col =
              z > zLead - 2
                ? P.redrockClay(u >> 1, h >> 1, z >> 1)
                : (i + z) % 6 === 0
                  ? P.biolumeCyan(u >> 1, h >> 1, z >> 1)
                  : P.duneTan(u >> 1, h >> 1, z >> 1);
            point(u, h - 1, z, col);
            point(u, h, z, col);
          }
        }
        rod([[s * 29, 23, 5, 1.8], [s * 48, 32, 0, 1.1]], 0x944832);
      }
    );

    part(
      `leg_${side}`,
      'torso',
      [s * 9, 13, -12],
      [s < 0 ? -20 : 6, 0, -24],
      [s < 0 ? -6 : 20, 18, -8],
      ({ rod }) => {
        rod([[s * 9, 13, -12, 2.8], [s * 15, 11, -19, 3.4]], 0x944832);
        rod([[s * 10, 10, -13, 2.6], [s * 12, 1, -15, 1.6]], 0xe3ba84);
      }
    );
  }

  return finalizeRig(r.complete);
}

// 16. 盲眼钩爪螈 (`c11_mhb_mon_blind_hookclaw_olm`, continuous axialProfile loft -> pinches = [], 13 bones `swim`)
const OLM_SECTIONS = axialProfile([
  [-62, 13, 1.5, 2.4],
  [-46, 13, 2.8, 4.4],
  [-30, 14, 4.2, 6.2],
  [-14, 15, 5.8, 7.6],
  [2, 16, 6.8, 8.4],
  [18, 17, 6.2, 7.2],
  [30, 18, 6.8, 5.6],
  [42, 18, 6.4, 4.2],
  [51, 17, 3.8, 2.2],
]);

function olmLoftShade(x, y, z, v) {
  const bx = x >> 1;
  const by = y >> 1;
  const bz = z >> 1;
  if (v > 0.68 && Math.abs(x) <= 1 && z < 20) {
    return Math.floor(z / 4) % 2 === 0 ? P.gillCrimson(bx, by, bz) : P.olmBlush(bx, by, bz);
  }
  if (v < -0.45) return P.olmBlush(bx, by, bz);
  return (bx + bz) % 7 === 0 ? P.biolumeCyan(bx, by, bz) : P.olmAlabaster(bx, by, bz);
}

function buildBlindHookclawOlm(id, ctx) {
  const vs = 0.019;
  const r = rig(id, vs, 'serpentine_aquatic', ctx);
  const part = sculptor(r);

  // Continuous unimodal cavern-olm axial spine & paddle tail (zero height valleys across joints -> pinches = []!)
  const olmChain = [
    ['torso', 'root', -16, 20, 2],
    ['neck_0', 'torso', 17, 32, 18],
    ['tail_0', 'torso', -32, -13, -14],
    ['tail_1', 'tail_0', -48, -29, -30],
    ['tail_2', 'tail_1', -62, -45, -46],
  ];
  for (const [name, parent, from, to, pivot] of olmChain) {
    part(name, parent, [0, Math.round(OLM_SECTIONS(pivot)[0]), pivot], [-12, 4, from - 3], [12, 30, to + 3], ({ loft }) => {
      loft(OLM_SECTIONS, from, to, olmLoftShade);
    });
  }

  // Eyeless duck-billed cavern-olm skull + sculpted mucosal oral cavity, vomerine teeth & closed pharyngeal wall!
  part('head', 'neck_0', [0, 18, 30], [-14, 12, 27], [14, 28, 54], ({ loft, rod, point }) => {
    loft(OLM_SECTIONS, 29, 51, (x, y, z, v) => {
      if (y < 17) return null;
      if (z >= 31 && z <= 34 && Math.abs(x) <= 4 && y <= 19) return 0x6b1824; // closed pharyngeal back-wall
      if (z > 34 && z < 48 && Math.abs(x) <= 4 && y >= 17 && y <= 18) {
        return y === 18 ? 0xe05a6d : null; // upper mucosal palate
      }
      return olmLoftShade(x, y, z, v);
    });
    for (const s of [-1, 1]) {
      point(s * 5, 20, 38, 0xfca5a5);
      rod([[s * 4, 18, 48, 1.1], [s * 8, 15, 52, 0.8]], 0xfca5a5);
      for (const tz of [37, 41, 45]) {
        point(s * 4, 17, tz, 0xe8e0cf);
      }
    }
  });

  part('jaw', 'head', [0, 16, 33], [-10, 11, 29], [10, 20, 52], ({ loft }) => {
    loft(OLM_SECTIONS, 30, 50, (x, y, z, v) => {
      if (y >= 17) return null;
      if (z >= 31 && z <= 34 && Math.abs(x) <= 4 && y >= 15) return 0x6b1824;
      if (z > 34 && z < 47 && Math.abs(x) <= 3 && y === 16) return 0xf4798b; // fleshy amphibian tongue
      return v < -0.4 ? P.olmBlush(x >> 1, y >> 1, z >> 1) : P.olmAlabaster(x >> 1, y >> 1, z >> 1);
    });
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 6, 20, 33], [s < 0 ? -26 : 4, 16, 17], [s < 0 ? -4 : 26, 39, 36], ({ rod }) => {
      for (let b = 0; b < 3; b += 1) {
        rod(
          [
            [s * 6, 20, 33, 2.2 - b * 0.2],
            [s * (16 + b * 3), 27 + b * 4, 27 - b * 3, 1.1],
          ],
          b === 1 ? 0xd9533f : 0xdc2626
        );
      }
    });

    part(
      `arm_${side}`,
      'torso',
      [s * 5, 14, 13],
      [s < 0 ? -22 : 3, 0, 5],
      [s < 0 ? -3 : 22, 19, 25],
      ({ rod }) => {
        rod([[s * 5, 14, 13, 3.0], [s * 14, 3, 17, 2.2]], 0xf1ece6);
        for (const cz of [14, 18, 22]) {
          rod([[s * 14, 2, 17, 1.5], [s * 19, 1, cz, 1.0]], 0x334155);
        }
      }
    );
    part(
      `leg_${side}`,
      'torso',
      [s * 5, 13, -10],
      [s < 0 ? -22 : 3, 0, -20],
      [s < 0 ? -3 : 22, 18, 0],
      ({ rod }) => {
        rod([[s * 5, 13, -10, 3.0], [s * 14, 3, -12, 2.2]], 0xf1ece6);
        for (const cz of [-16, -12, -8]) {
          rod([[s * 14, 2, -12, 1.5], [s * 19, 1, cz, 1.0]], 0x334155);
        }
      }
    );
  }

  return finalizeRig(r.complete);
}

/* ==========================================================================
 * GROUP A4 & A5: 1 AVIAN EAGLE (4-FOLD WINGS) & 1 WINGED_DRAKE CANYON WYVERN (4-FOLD WINGS)
 * ========================================================================== */

// 17. 铁羽扑击雕 (`c11_mhb_mon_ironplume_strike_eagle`, `avian` 4-fold wings [4,4] `fly`, vs = 0.021m)
function buildIronplumeStrikeEagle(id, ctx) {
  const vs = 0.021;
  const { bone, complete } = rig(id, vs, 'avian', ctx);

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'pelvis', 'root', [0, 34, -4], [34, 26, 30], [17, 13, 15], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 12, 10, 12, P.darkSteel);
  });

  addBone(bone, 'torso', 'pelvis', [0, 40, 6], [42, 34, 38], [21, 15, 18], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 3, az - 5, 11.5, 9.5, 8.5, P.darkSteel);
    g.ellipsoid(ax, ay + 2, az + 2, 15, 13, 14, (x, y, z) =>
      y < ay ? P.silverEdge(x, y, z) : (x + y) % 4 === 0 ? P.bronzeChitin(x, y, z) : P.ironPlume(x, y, z)
    );
  });

  addBone(bone, 'neck_0', 'torso', [0, 52, 15], [24, 24, 24], [12, 7, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay - 1, az - 1], [ax, ay + 11, az + 7]], P.silverEdge, 6.0);
  });

  // Sculpted eagle head + golden hooked upper beak + crimson palatal vault & closed pharyngeal throat wall!
  addBone(bone, 'head', 'neck_0', [0, 63, 22], [28, 28, 36], [14, 8, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 4, az + 4, 7.5, 6.5, 8.5, P.silverEdge);
    for (const sx of [-3, 0, 3]) {
      strand(g, [[ax + sx, ay + 9, az + 3], [ax + sx * 2, ay + 17, az - 6]], P.ironPlume, 1.8);
    }
    // Closed dark-crimson pharyngeal throat back-wall & upper crimson palate
    g.box(ax - 3, ay - 1, az + 6, ax + 3, ay + 3, az + 9, P.crimsonMane);
    g.box(ax - 2, ay + 1, az + 10, ax + 2, ay + 2, az + 17, P.coralRed);
    strand(g, [[ax, ay + 4, az + 10], [ax, ay + 3, az + 19], [ax, ay - 2, az + 21]], P.lightningGold, 2.8);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 6, ay + 5, az + 8, 2.0, 2.0, 2.2, P.moltenOrange);
      g.box(ax + s * 2, ay, az + 11, ax + s * 2, ay + 1, az + 17, P.lightningGold);
    }
  });

  addBone(bone, 'jaw', 'head', [0, 61, 29], [18, 14, 22], [9, 7, 5], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 3.2, 2.2, 2.5, P.darkSteel);
    strand(g, [[ax, ay, az], [ax, ay - 1, az + 9]], P.brassScale, 2.0);
    g.box(ax - 1, ay + 1, az + 1, ax + 1, ay + 1, az + 6, P.coralRed); // pointed avian tongue
  });

  // Four-Fold Articulated Metallic Blade-Pinion Strike Wings (shoulder -> inner -> wrist -> tip -> wings = [4,4])!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(
      bone,
      `wing_${side}_shoulder`,
      'torso',
      [s * 13, 47, 7],
      [28, 26, 36],
      [s < 0 ? 22 : 5, 8, 24],
      (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 3.6, 3.4, 3.6, P.darkSteel);
        strand(g, [[ax, ay, az], [ax + s * 17, ay + 8, az + 1]], P.darkSteel, 3.0);
        for (let i = 0; i <= 18; i += 1) {
          const u = ax + s * i;
          const h = ay + Math.round((8 * i) / 17);
          const w = 18 + Math.round(i * 0.25);
          g.box(u, h - 1, az - w, u, h, az + 1, i % 4 === 0 ? P.silverEdge : P.ironPlume);
        }
      }
    );

    addBone(
      bone,
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [s * 30, 55, 8],
      [28, 26, 40],
      [s < 0 ? 22 : 5, 8, 28],
      (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 3.2, 3.0, 3.2, P.darkSteel);
        strand(g, [[ax, ay, az], [ax + s * 17, ay + 7, az + 1]], P.darkSteel, 2.8);
        for (let i = -1; i <= 18; i += 1) {
          const u = ax + s * i;
          const h = ay + Math.round((7 * Math.max(0, i)) / 17);
          const w = 22 + Math.round(Math.max(0, i) * 0.2);
          g.box(u, h - 1, az - w, u, h, az + 1, i % 4 === 0 ? P.silverEdge : P.ironPlume);
        }
      }
    );

    addBone(
      bone,
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [s * 47, 62, 9],
      [28, 26, 44],
      [s < 0 ? 22 : 5, 12, 32],
      (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 2.9, 2.7, 2.9, P.silverEdge);
        strand(g, [[ax, ay, az], [ax + s * 18, ay + 5, az - 3]], P.silverEdge, 2.4);
        for (let i = -1; i <= 19; i += 1) {
          const k = Math.max(0, i);
          const u = ax + s * i;
          const h = ay + Math.round((5 * k) / 18);
          const w = Math.max(8, Math.round(25 * (1 - k / 42)));
          g.box(u, h - 1, az - w, u, h, az, k % 3 === 0 ? P.silverEdge : P.darkSteel);
        }
      }
    );

    addBone(
      bone,
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [s * 65, 67, 6],
      [28, 24, 36],
      [s < 0 ? 22 : 5, 12, 26],
      (g, ax, ay, az) => {
        g.ellipsoid(ax, ay, az, 2.4, 2.2, 2.4, P.silverEdge);
        strand(g, [[ax, ay, az], [ax + s * 17, ay + 4, az - 5]], P.silverEdge, 1.9);
        for (let i = -1; i <= 17; i += 1) {
          const k = Math.max(0, i);
          const u = ax + s * i;
          const h = ay + Math.round((4 * k) / 17);
          const bladeGap = k > 4 && k % 4 === 0 ? 5 : 0;
          const w = Math.max(3, Math.round(16 * (1 - k / 20)) - bladeGap);
          g.box(u, h - 1, az - w, u, h, az, k % 2 === 0 ? P.silverEdge : P.darkSteel);
        }
      }
    );
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `leg_${side}_upper`, 'pelvis', [s * 8, 32, 0], [20, 24, 22], [10, 18, 11], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.6, 4.6, 4.6, P.ironPlume);
      strand(g, [[ax, ay, az], [ax + s, ay - 15, az - 3]], P.ironPlume, 4.4);
    });
    addBone(bone, `leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 17, -3], [22, 24, 30], [11, 17, 10], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 3.4, 3.4, 3.4, P.brassScale);
      strand(g, [[ax, ay, az], [ax, ay - 15, az + 5]], P.brassScale, 2.8);
      for (const tx of [-3, 0, 3]) {
        strand(g, [[ax, ay - 15, az + 5], [ax + tx, ay - 16, az + 14]], P.darkSteel, 1.6);
      }
      strand(g, [[ax, ay - 15, az + 4], [ax, ay - 16, az - 4]], P.darkSteel, 1.5);
    });
  }

  addBone(bone, 'tail_0', 'pelvis', [0, 33, -14], [32, 16, 26], [16, 8, 20], (g, ax, ay, az) => {
    for (let dz = 1; dz >= -15; dz -= 1) {
      const hw = 6 + Math.round(Math.max(0, -dz) * 0.45);
      g.box(ax - hw, ay - 1, az + dz, ax + hw, ay + 1, az + dz, P.ironPlume);
    }
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 32, -29], [40, 16, 24], [20, 8, 18], (g, ax, ay, az) => {
    for (let dz = 1; dz >= -13; dz -= 1) {
      const hw = 12 + Math.round(Math.max(0, -dz) * 0.4);
      g.box(ax - hw, ay - 1, az + dz, ax + hw, ay, az + dz, dz < -8 ? P.silverEdge : P.darkSteel);
    }
  });

  return finalizeRig(complete);
}

// 18. 风刃角龙兽 (`c11_mhb_mon_windblade_horned_drake`, `winged_drake` 4-fold wings [4,4] `fly`, vs = 0.025m)
const WINDBLADE_DARK = paint('scale', 0x115e59);

const WINDBLADE_SECTIONS = axialProfile([
  [-105, 37, 1.5, 1.5],
  [-82, 35, 3.4, 3.8],
  [-58, 36, 5.5, 5.8],
  [-36, 39, 8.2, 8.6],
  [-17, 42, 12.6, 12.4],
  [0, 44, 14.0, 14.0],
  [19, 48, 16.4, 17.5],
  [33, 54, 12.0, 13.4],
  [47, 68, 8.2, 9.2],
  [60, 79, 7.8, 7.8],
  [71, 82, 9.8, 9.0],
  [82, 81, 8.4, 7.4],
  [92, 79, 5.6, 4.4],
  [96, 78, 3.0, 2.3],
]);

function windbladeScaleShade(x, y, z, v) {
  const bx = x >> 3;
  const by = y >> 2;
  const bz = z >> 3;
  if (v < -0.52) return P.silkWhite(bx, by, bz);
  if (v > 0.78) return WINDBLADE_DARK(bx, by, bz);
  return (by + bz) % 3 === 0 ? P.windTeal(bx, by, bz) : P.galeViridian(bx, by, bz);
}

function addWindbladeFourFoldWing(part, s, side) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [12, 35, 58, 81, 102];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        10 + 1.15 * (u - 12),
        4 + Math.pow(Math.max(0, 1 - (u - 12) / 90), 0.6) * (35 - 7 * Math.sin(Math.PI * along))
      )
    );
  const ridge = (u) => 57 + Math.round(8 * Math.sin((u - 12) * 0.044));
  const edge = (u) => 18 + Math.round(5 * Math.sin((u - 12) * 0.047) - 0.19 * (u - 12));

  for (let i = 0; i < 4; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const boneName = `wing_${side}_`;
    part(
      boneName + names[i],
      i ? boneName + names[i - 1] : 'torso',
      [s * start, ridge(start), edge(start)],
      [s < 0 ? -end - 2 : start - 2, 35, -38],
      [s < 0 ? 2 - start : end + 2, 75, 29],
      ({ point, rod }) => {
        for (let u = start - 1; u <= end + (i < 3 ? 1 : 0); u += 1) {
          const along = Math.max(0, Math.min(1, (u - start) / Math.max(1, end - start)));
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let previous = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * ((4 * z) / Math.max(1, chord) + 2.4 * Math.sin((Math.PI * z) / Math.max(1, chord)));
            const isGaleRib = z > 4 && z < chord - 4 && u % 18 <= 1;
            const tint =
              z < 3
                ? 0x0f766e
                : z > chord - 3
                  ? 0xe2f1f8
                  : isGaleRib
                    ? 0x22d3ee
                    : z < chord * 0.42
                      ? 0x1d9a8c
                      : 0x115e59;
            const next = Math.round(y);
            for (let j = Math.min(previous, next) - 1; j <= Math.max(previous, next); j += 1) {
              point(s * u, j, front - z, tint);
            }
            previous = next;
          }
        }
        rod(
          [
            [s * start, ridge(start), edge(start), 2.5 - i * 0.22],
            [s * end, ridge(end), edge(end), 1.7 - i * 0.2],
          ],
          0x0f766e
        );
        const reach = chordAt(start, 0);
        rod(
          [
            [s * start, ridge(start), edge(start), 1.7],
            [s * (start + 3), ridge(start) - 1, edge(start) - reach + 3, 1.0],
          ],
          0x22d3ee
        );
        if (i === 2) {
          rod(
            [
              [s * start, ridge(start), edge(start), 2.1],
              [s * (start + 3), ridge(start) + 6, edge(start) + 4, 1.0],
            ],
            0xe2f1f8
          );
        }
      }
    );
  }
}

function addWindbladeDrakeLimb(part, s, side, front) {
  const name = `leg_${front ? 'F' : 'B'}${side}`;
  const z = front ? 19 : -17;
  const hip = [s * 10, front ? 45 : 41, z];
  const knee = [s * 16, 23, z + (front ? -6 : 6)];
  const ankle = [s * 15, 6, z + (front ? 0 : -5)];
  const from = s < 0 ? -25 : 3;
  const to = s < 0 ? -3 : 25;

  part(`${name}_upper`, front ? 'torso' : 'pelvis', hip, [from, 15, z - 16], [to, 54, z + 16], ({ rod }) => {
    rod([[...hip, front ? 6.5 : 7.6], [...knee, 4.6]], 0x0f766e);
    rod([[s * 15, 36, z, 3.8], [...knee, 3.4]], 0x2dd4bf);
  });
  part(`${name}_lower`, `${name}_upper`, knee, [from, 2, z - 15], [to, 30, z + 15], ({ rod }) => {
    rod([[...knee, 4.2], [...ankle, 3.4]], 0x115e59);
    rod([[...knee, 2.6], [s * 17, 16, z, 2.2]], 0x2dd4bf);
  });
  part(`paw_${front ? 'F' : 'B'}${side}`, `${name}_lower`, ankle, [from, 0, z - 13], [to, 12, z + 19], ({ rod }) => {
    rod([[...ankle, 3.4], [s * 15, 4, ankle[2] + 5, 4.0]], 0x334155);
    for (const dx of [-3, 0, 3]) {
      rod([[s * 15 + dx, 4, ankle[2] + 5, 2.0], [s * 15 + dx * 1.35, 1, ankle[2] + 11 - Math.abs(dx), 1.2]], 0xe8e0cf);
    }
  });
}

function buildWindbladeHornedDrake(id, ctx = {}) {
  const r = rig(id, 0.025, 'winged_drake', ctx, { lodStep: 3 });
  const part = sculptor(r);

  const chain = [
    ['pelvis', 'root', -34, 3, -15],
    ['torso', 'pelvis', -2, 33, 0],
    ['neck_0', 'torso', 30, 49, 32],
    ['neck_1', 'neck_0', 46, 63, 47],
    ['tail_0', 'pelvis', -56, -30, -32],
    ['tail_1', 'tail_0', -79, -53, -55],
    ['tail_2', 'tail_1', -105, -76, -78],
  ];
  for (const [name, parent, from, to, pivot] of chain) {
    part(name, parent, [0, Math.round(WINDBLADE_SECTIONS(pivot)[0]), pivot], [-20, 16, from - 8], [20, 104, to + 5], ({ loft, rod }) => {
      loft(WINDBLADE_SECTIONS, from, to, windbladeScaleShade);
      for (let z = from + 5; z < to; z += 10) {
        const [cy, , ry] = WINDBLADE_SECTIONS(z);
        const y = cy + ry - 1;
        rod([[0, y - 1, z, 2.0], [0, y + Math.min(9, ry * 0.75), z - 5, 1.0]], 0x22d3ee);
      }
      if (name === 'tail_2') {
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2, 36, -88, 2.2],
              [s * 11, 38, -97, 1.9],
              [s * 15, 39, -104, 1.0],
            ],
            0x22d3ee
          );
        }
      }
    });
  }

  part('head', 'neck_1', [0, 79, 61], [-20, 68, 43], [20, 110, 98], ({ loft, rod, point }) => {
    loft(WINDBLADE_SECTIONS, 60, 96, (x, y, z, v) => {
      if (y < 78) return null;
      if (z > 69 && z < 93 && Math.abs(x) < 4 && y >= 78 && y <= 80) {
        return y === 80 ? 0x992b3b : null;
      }
      if (z >= 65 && z <= 69 && Math.abs(x) <= 4 && y >= 78 && y <= 81) {
        return 0x4d1520;
      }
      return windbladeScaleShade(x, y, z, v);
    });
    rod([[0, 82, 90, 2.1], [0, 95, 81, 1.1]], 0x22d3ee);
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 6, 87, 72, 3.1],
          [s * 11, 98, 60, 2.3],
          [s * 15, 107, 46, 1.1],
        ],
        0x22d3ee
      );
      rod([[s * 7, 83, 80, 1.8], [s * 9, 84, 76, 1.3]], 0xfef08a);
      for (let z = 75; z <= 92; z += 5) {
        const fx = s * (z > 85 ? 4 : 6);
        point(fx, 78, z, 0xe8e0cf);
        point(fx, 77, z, 0xe8e0cf);
      }
    }
  });

  part('jaw', 'head', [0, 77, 65], [-13, 66, 60], [13, 82, 96], ({ loft, rod }) => {
    loft(WINDBLADE_SECTIONS, 61, 95, (x, y, z, v) => {
      if (y >= 78) return null;
      if (z >= 65 && z <= 69 && Math.abs(x) <= 4 && y >= 75) return 0x4d1520;
      if (z > 69 && z < 90 && Math.abs(x) <= 3 && y >= 76) {
        return z > 85 ? 0x22d3ee : 0xc94656;
      }
      return v < -0.55 ? P.silkWhite(x >> 3, y >> 2, z >> 3) : WINDBLADE_DARK(x >> 3, y >> 2, z >> 3);
    });
    for (const s of [-1, 1]) {
      for (let z = 76; z <= 91; z += 5) {
        const fx = s * (z > 85 ? 3 : 5);
        rod([[fx, 76, z, 1.2], [fx, 79, z, 0.9]], 0xe8e0cf);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 8, 84, 69], [s < 0 ? -19 : 5, 78, 54], [s < 0 ? -5 : 19, 94, 75], ({ rod }) => {
      rod([[s * 8, 84, 69, 2.3], [s * 15, 89, 58, 1.1]], 0x2dd4bf);
    });
    addWindbladeFourFoldWing(part, s, side);
    addWindbladeDrakeLimb(part, s, side, true);
    addWindbladeDrakeLimb(part, s, side, false);
  }

  return finalizeRig(r.complete);
}

/* ==========================================================================
 * GROUP B: 6 MONSTER HABITAT LAIRS & LARGE FIELD TRACKING LANDFORMS (`05_SKILL`)
 * ========================================================================== */

// 19. 雪原狼冰骨窝 (`c11_mhb_trk_tundra_wolf_iceboneden`, vs = 0.032m)
function buildTundraWolfIceboneden(id, ctx) {
  const vs = 0.032;
  const g = grid(98, 64, 90, vs);

  // Frozen alpine permafrost & snowdrift ground shelf
  for (let z = 4; z <= 85; z += 1) {
    for (let x = 4; x <= 93; x += 1) {
      const d = Math.hypot((x - 49) / 43, (z - 45) / 39);
      if (d <= 1.0) {
        const bowl = Math.hypot((x - 48) / 20, (z - 46) / 18) < 1.0 ? -3 : 0;
        const h = Math.max(3, Math.round(7 + bowl + Math.sin(x * 0.12) * 1.5 + (85 - z) * 0.08));
        g.box(x, 0, z, x, h - 2, z, P.tundraRock);
        g.box(x, h - 1, z, x, h, z, d > 0.72 || z < 35 ? P.snowWhite : P.mudCrust);
      }
    }
  }

  // Overhanging snow-capped blue-granite rock den arch at rear (-Z)
  g.ellipsoid(49, 24, 24, 34, 22, 18, (x, y, z) => (y > 35 ? P.snowWhite(x, y, z) : P.tundraRock(x, y, z)));
  g.ellipsoid(22, 18, 36, 15, 16, 16, (x, y, z) => (y > 27 ? P.snowWhite(x, y, z) : P.tundraRock(x, y, z)));
  g.ellipsoid(76, 19, 35, 15, 17, 16, (x, y, z) => (y > 28 ? P.snowWhite(x, y, z) : P.tundraRock(x, y, z)));
  // Carve deep sheltered wolf sleeping cavern mouth
  g.clearBox(31, 6, 18, 67, 26, 44);
  // Warm wolf-fur & dry-thatch sleeping bedding inside den
  g.ellipsoid(49, 6, 32, 15, 2.5, 11, P.sulfurHide);

  // Hanging translucent blue icicle stalactites along overhang brow + tall ice spire (reaching y = 58!)
  for (const ix of [33, 41, 49, 57, 65]) {
    const len = ix === 49 ? 11 : 8;
    strand(g, [[ix, 29, 37], [ix, 29 - len, 38]], P.glacierIce, 1.6);
  }
  strand(g, [[66, 34, 22], [72, 56, 18]], P.glacierIce, 4.2);

  // Territory pile of bleached prey ribcage arches, horned skull & frosted claw gouges at entrance!
  for (let r = 0; r < 4; r += 1) {
    strand(g, [[22, 8, 52 + r * 5], [27, 18, 52 + r * 5], [33, 8, 52 + r * 5]], P.boneIvory, 1.5);
  }
  g.ellipsoid(71, 10, 58, 5.5, 4.5, 6.5, P.agedBone);
  strand(g, [[74, 12, 56], [82, 20, 52]], P.boneIvory, 1.6);
  strand(g, [[68, 12, 56], [62, 19, 51]], P.boneIvory, 1.6);
  // Frosted blue claw-rake tracks on entrance apron
  for (const gx of [43, 47, 51, 55]) {
    g.box(gx, 5, 58, gx + 1, 6, 72, P.glacierIce);
  }

  return finalizeLandform(id, g, ctx);
}

// 20. 礁巨蟹碎壳滩 (`c11_mhb_trk_reef_crab_shellmiddens`, vs = 0.032m)
function buildReefCrabShellmiddens(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 60, 92, vs);

  // Coastal basalt reef platform with turquoise tidal pool depression
  for (let z = 4; z <= 87; z += 1) {
    for (let x = 4; x <= 95; x += 1) {
      const d = Math.hypot((x - 50) / 44, (z - 46) / 40);
      if (d <= 1.0) {
        const inPool = Math.hypot((x - 58) / 18, (z - 58) / 15) < 1.0;
        const h = inPool ? 4 : Math.round(7 + Math.sin(x * 0.14 + z * 0.1) * 1.5);
        g.box(x, 0, z, x, h, z, inPool ? P.tidalWater : d > 0.78 ? P.duneTan : P.lodestoneSlate);
      }
    }
  }

  // Coral-encrusted basalt burrow arch & tall shell-midden mound (reaching y = 55!)
  g.ellipsoid(34, 21, 30, 22, 19, 18, P.lodestoneSlate);
  g.clearBox(24, 6, 26, 44, 21, 48);
  // Tall branching red-and-gold reef coral spires atop the crab burrow crag
  strand(g, [[30, 34, 26], [24, 53, 22]], P.coralRed, 3.6);
  strand(g, [[30, 42, 24], [38, 54, 20]], P.moltenOrange, 2.8);
  strand(g, [[40, 33, 28], [47, 48, 25]], P.orchidPink, 3.0);

  // Heaped midden mound of crushed spiral conch shells, pearlescent clam valves & broken shipwreck planks!
  g.ellipsoid(68, 15, 34, 18, 11, 16, (x, y, z) =>
    (x * 3 + y * 5 + z * 7) % 5 === 0
      ? P.coralRed(x, y, z)
      : (x + z) % 3 === 0
        ? P.shellNacre(x, y, z)
        : P.sandOchre(x, y, z)
  );
  // Protruding shipwreck oak timber ribs & white saw-claw gouge marks on reef rock
  strand(g, [[62, 16, 30], [79, 36, 24]], P.darkOak, 2.6);
  strand(g, [[72, 15, 38], [85, 30, 44]], P.dryBranch, 2.2);
  for (const sx of [20, 24, 28]) {
    strand(g, [[sx, 8, 52], [sx + 8, 8, 66]], P.shellNacre, 1.2);
  }

  return finalizeLandform(id, g, ctx);
}

// 21. 镰尾蝎沙漏穴 (`c11_mhb_trk_sickle_scorpion_funnelpit`, vs = 0.032m)
function buildSickleScorpionFunnelpit(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 58, 94, vs);

  // Terraced spiral desert quicksand funnel pit descending from high dune rim (y = 26) to central ambush throat (y = 3)!
  for (let z = 4; z <= 89; z += 1) {
    for (let x = 4; x <= 95; x += 1) {
      const dx = x - 50;
      const dz = z - 47;
      const rNorm = Math.hypot(dx / 44, dz / 41);
      if (rNorm <= 1.0) {
        const pitR = Math.min(1.0, Math.hypot(dx / 34, dz / 31));
        const spiralRipple = Math.round(Math.sin(pitR * 18 + Math.atan2(dz, dx) * 2) * 1.2);
        const rimDrop = rNorm > 0.82 ? Math.round((1.0 - rNorm) * 65) : Math.round(4 + Math.pow(pitR, 1.55) * 21) + spiralRipple;
        const h = Math.max(2, rimDrop);
        g.box(x, 0, z, x, h, z, (x, y, zc) =>
          y > 20 && (x + zc) % 6 === 0 ? P.redrockClay(x, y, zc) : y < 9 ? P.mudCrust(x, y, zc) : P.sandOchre(x, y, zc)
        );
      }
    }
  }

  // Weathered redrock sandstone spire outcrop on rear rim (reaching y = 54!)
  strand(g, [[24, 18, 22], [18, 52, 16]], P.redrockClay, 6.5);
  strand(g, [[33, 18, 18], [31, 42, 14]], P.sandOchre, 5.0);

  // Concealed amber scorpion pincers & stinger tip lurking at the very bottom of the funnel throat!
  strand(g, [[46, 3, 47], [43, 11, 52]], P.brassScale, 2.0);
  strand(g, [[54, 3, 47], [57, 11, 52]], P.brassScale, 2.0);
  strand(g, [[50, 3, 43], [50, 13, 46]], P.toxicLime, 1.6);

  // Shed golden scorpion molt husks & crystallized emerald venom droplets around pit rim
  g.ellipsoid(76, 23, 30, 8, 4, 5, P.duneTan);
  g.ellipsoid(73, 22, 66, 4.5, 4.5, 4.5, P.toxicLime);
  strand(g, [[73, 24, 66], [76, 32, 68]], P.toxicLime, 2.0);

  return finalizeLandform(id, g, ctx);
}

// 22. 滚岩兽熔渣巢 (`c11_mhb_trk_rollrock_slag_roost`, vs = 0.032m, minY = -0.256m)
function buildRollrockSlagRoost(id, ctx) {
  const vs = 0.032;
  const originY = -0.256; // 8 cells * 0.032m = -0.256m <= -0.22m bedrock slope root
  const grade = 8;
  const g = grid(98, 68, 90, vs);

  for (let z = 4; z <= 85; z += 1) {
    for (let x = 4; x <= 93; x += 1) {
      const dx = x - 49;
      const dz = z - 45;
      const ang = Math.atan2(dz, dx);
      // Irregular 5-lobed volcanic slag crag outline + deep jagged bedrock spurs (IoU << 0.94, zero coaster disk!)
      const lobe = 1 + 0.14 * Math.cos(5 * ang + 0.4) + 0.08 * Math.sin(3 * ang - 0.7);
      const rNorm = Math.hypot(dx / 42, dz / 38) / lobe;
      if (rNorm <= 1.0) {
        const bowlR = Math.hypot(dx / 27, dz / 24);
        const trackGroove = bowlR < 0.85 && Math.abs(dx) % 7 <= 1 ? -2 : 0;
        const hAbove =
          bowlR < 1.0
            ? Math.max(3, Math.round(6 + Math.pow(bowlR, 2.1) * 16) + trackGroove)
            : Math.max(4, Math.round(22 - (rNorm - 0.65) * 36));
        const topY = grade + hAbove;
        // Asymmetric jagged root spurs reaching y = 0 along 5 volcanic bedrock ribs
        const spurWave = Math.cos(5 * ang + 0.4) * 0.5 + Math.sin(2 * ang) * 0.35;
        const rootBot = rNorm < 0.36 || (rNorm < 0.86 && spurWave > 0.18) ? 0 : Math.min(grade, Math.max(2, Math.round((rNorm - 0.35) * 14)));
        const isLavaSeam = bowlR < 0.78 && (Math.abs(dx + dz) % 11 === 0 || (trackGroove < 0 && z % 5 === 0));
        for (let y = rootBot; y <= topY; y += 1) {
          const fn = y === topY && isLavaSeam ? P.moltenOrange : y > grade + 16 ? P.slagGrey : P.basaltDark;
          g.set(x, y, z, fn(x, y, z));
        }
      }
    }
  }

  strand(g, [[26, grade + 16, 24], [22, grade + 54, 20]], P.basaltDark, 7.0);
  strand(g, [[24, grade + 20, 26], [21, grade + 50, 23]], P.moltenOrange, 2.0);
  strand(g, [[37, grade + 16, 20], [36, grade + 41, 17]], P.slagGrey, 5.5);

  g.ellipsoid(66, grade + 18, 28, 8, 5, 6, P.magmaRed);
  g.ellipsoid(56, grade + 8, 48, 5, 3, 4, P.emberGold);

  return finalizeSubmergedLandform(id, g, ctx, originY);
}

// 23. 毒丝蛛茧丝窟 (`c11_mhb_trk_venomsilk_cocoon_hollow`, vs = 0.032m)
function buildVenomsilkCocoonHollow(id, ctx) {
  const vs = 0.032;
  const g = grid(98, 70, 88, vs);

  // Cavern slate floor carpeted with sticky pale silk mats & bioluminescent moss
  for (let z = 4; z <= 83; z += 1) {
    for (let x = 4; x <= 93; x += 1) {
      const d = Math.hypot((x - 49) / 43, (z - 44) / 38);
      if (d <= 1.0) {
        const h = Math.max(3, Math.round(6 + Math.sin(x * 0.15) * Math.cos(z * 0.15) * 2));
        const isWeb = (x + z) % 7 === 0 || Math.hypot(x - 49, z - 44) < 22 && (x * 3 + z) % 5 === 0;
        g.box(x, 0, z, x, h, z, isWeb ? P.silkWhite : d > 0.75 ? P.tundraRock : P.spiderMidnight);
      }
    }
  }

  // Arching petrified cavern tree-hollow & slate arch spanning overhead to y = 66!
  strand(g, [[16, 5, 28], [14, 38, 24], [32, 60, 28], [49, 64, 32]], P.darkOak, 6.5);
  strand(g, [[82, 5, 30], [84, 38, 26], [66, 60, 28], [49, 64, 32]], P.tundraRock, 6.5);
  strand(g, [[49, 5, 14], [49, 36, 14], [49, 64, 32]], P.darkOak, 6.0);

  // Thick main-support bioluminescent spiderweb cables & 3 suspended glowing cyan-white silk cocoons!
  const cocoons = [
    [34, 40, 32, 6.0, 10.0],
    [50, 44, 34, 6.8, 11.5],
    [65, 38, 31, 5.8, 9.5],
  ];
  for (const [cx, cy, cz, crx, cry] of cocoons) {
    // Solid silk suspension tether connecting cocoon directly into overhead arch!
    strand(g, [[cx, cy, cz], [cx, 60, 30]], P.silkWhite, 1.8);
    g.ellipsoid(cx, cy, cz, crx, cry, crx, (x, y, z) => ((y + x) % 4 === 0 ? P.biolumeCyan(x, y, z) : P.silkWhite(x, y, z)));
  }
  // Anchor guy-line silk cables down to floor boulders + drained beetle husks on floor
  strand(g, [[18, 36, 26], [49, 44, 34], [80, 36, 28]], P.silkWhite, 1.3);
  strand(g, [[34, 32, 32], [24, 6, 56]], P.biolumeCyan, 1.3);
  strand(g, [[65, 30, 31], [74, 6, 58]], P.biolumeCyan, 1.3);
  g.ellipsoid(38, 8, 56, 6, 4, 8, P.bronzeChitin);

  return finalizeLandform(id, g, ctx);
}

// 24. 扑击雕崖骨巢 (`c11_mhb_trk_strike_eagle_cliffeyrie`, vs = 0.032m, minY = -0.256m)
function buildStrikeEagleCliffeyrie(id, ctx) {
  const vs = 0.032;
  const originY = -0.256; // 8 cells * 0.032m = -0.256m <= -0.22m cliff crag root
  const grade = 8;
  const g = grid(100, 72, 92, vs);

  for (let z = 5; z <= 86; z += 1) {
    for (let x = 5; x <= 94; x += 1) {
      const dx = x - 50;
      const dz = z - 46;
      const ang = Math.atan2(dz, dx);
      // Irregular 4-buttress canyon crag outline + deep jagged cliff root spurs (zero coaster disk!)
      const lobe = 1 + 0.15 * Math.cos(4 * ang - 0.5) + 0.09 * Math.sin(3 * ang + 0.6);
      const d = Math.hypot(dx / 42, dz / 38) / lobe;
      if (d <= 1.0) {
        const cragH = Math.max(4, Math.round(18 * (1 - Math.pow(d, 1.8)) + Math.sin(x * 0.2) * 1.5));
        const topY = grade + cragH;
        const spurWave = Math.cos(4 * ang - 0.5) * 0.55 + Math.cos(2 * ang + 0.9) * 0.3;
        const rootBot = d < 0.34 || (d < 0.88 && spurWave > 0.16) ? 0 : Math.min(grade, Math.max(2, Math.round((d - 0.32) * 14)));
        for (let y = rootBot; y <= topY; y += 1) {
          const fn = y > grade + 12 ? P.sandOchre : P.mudCrust;
          g.set(x, y, z, fn(x, y, z));
        }
      }
    }
  }
  strand(g, [[24, grade + 14, 24], [19, grade + 57, 18]], P.redrockClay, 7.0);
  strand(g, [[36, grade + 15, 20], [34, grade + 45, 16]], P.sandOchre, 5.5);

  for (let z = 22; z <= 72; z += 1) {
    for (let x = 24; x <= 78; x += 1) {
      const nr = Math.hypot((x - 52) / 26, (z - 48) / 24);
      if (nr <= 1.0 && nr >= 0.48) {
        const rimH = grade + 18 + Math.round(Math.sin(((nr - 0.48) / 0.52) * Math.PI) * 12);
        const fn = (x + z) % 5 === 0 ? P.boneIvory : (x * 3 + z) % 4 === 0 ? P.darkOak : P.dryBranch;
        for (let y = grade + 12; y <= rimH; y += 1) {
          g.set(x, y, z, fn(x, y, z));
        }
      } else if (nr < 0.48) {
        for (let y = grade + 12; y <= grade + 19; y += 1) {
          g.set(x, y, z, P.dryBranch(x, y, z));
        }
      }
    }
  }

  const plumes = [
    [30, 48, -6, -2], [73, 48, 6, -2], [52, 26, 0, -6],
    [40, 68, -4, 5], [64, 68, 4, 5], [70, 34, 6, -4],
  ];
  for (const [px, pz, dx, dz] of plumes) {
    strand(g, [[px, grade + 24, pz], [px + dx, grade + 42, pz + dz]], P.ironPlume, 1.8);
    strand(g, [[px + Math.round(dx * 0.5), grade + 33, pz + Math.round(dz * 0.5)], [px + dx, grade + 44, pz + dz]], P.silverEdge, 1.2);
  }
  g.ellipsoid(48, grade + 22, 46, 3.8, 4.8, 3.8, P.boneIvory);
  g.ellipsoid(55, grade + 22, 49, 3.8, 4.8, 3.8, P.boneIvory);
  g.ellipsoid(52, grade + 21, 41, 3.2, 2.8, 3.2, P.lightningGold);

  return finalizeSubmergedLandform(id, g, ctx, originY);
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (24 ENTRIES -> 48/48 FULL CLOSURE)
 * ========================================================================== */

export const PART2_MID_TIER_V3_SPECS = Object.freeze({
  // A. 18 Articulated Mid-Tier Ecosystem Beasts
  c11_mhb_mon_magmashell_rollrock_beast: {
    build: buildMagmashellRollrockBeast,
    vs: 0.021,
    span: [43, 43, 144],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 0.92,
      sway: 0.068,
      lateral: 0.028,
      counter: 0.065,
      tailLag: 0.54,
      crestLag: 0.22,
      breathHz: 0.34,
      breath: 0.011,
      curiosity: 0.1,
      idle: 'guard',
      windup: 0.5,
      strike: 0.22,
      recovery: 0.58,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_ashthroat_firejet_salamander: {
    build: buildAshthroatFirejetSalamander,
    vs: 0.02,
    span: [45, 42, 149],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.64,
      sway: 0.14,
      lateral: 0.026,
      counter: 0.085,
      tailLag: 0.88,
      crestLag: 0.44,
      breathHz: 0.58,
      breath: 0.012,
      curiosity: 0.14,
      idle: 'prowl',
      windup: 0.38,
      strike: 0.17,
      recovery: 0.46,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_obsidian_bonecrush_hound: {
    build: buildObsidianBonecrushHound,
    vs: 0.019,
    span: [27, 53, 139],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.94,
      sway: 0.058,
      lateral: 0.024,
      counter: 0.108,
      tailLag: 0.74,
      crestLag: 0.28,
      breathHz: 0.56,
      breath: 0.009,
      curiosity: 0.21,
      idle: 'prowl',
      windup: 0.32,
      strike: 0.14,
      recovery: 0.4,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_charge',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_sulfur_twinhorn_bull: {
    build: buildSulfurTwinhornBull,
    vs: 0.023,
    span: [53, 59, 151],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.18,
      sway: 0.074,
      lateral: 0.028,
      counter: 0.072,
      tailLag: 0.54,
      crestLag: 0.22,
      breathHz: 0.36,
      breath: 0.013,
      curiosity: 0.11,
      idle: 'graze',
      windup: 0.5,
      strike: 0.2,
      recovery: 0.58,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_breath',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_venomsac_bellow_toad: {
    build: buildVenomsacBellowToad,
    vs: 0.02,
    span: [51, 42, 137],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.02,
      sway: 0.11,
      lateral: 0.036,
      counter: 0.064,
      tailLag: 0.46,
      crestLag: 0.26,
      breathHz: 0.44,
      breath: 0.015,
      curiosity: 0.15,
      idle: 'guard',
      windup: 0.48,
      strike: 0.19,
      recovery: 0.56,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'attack_bite',
      'attack_pounce',
      'attack_stomp',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_mudarmor_gator_tortoise: {
    build: buildMudarmorGatorTortoise,
    vs: 0.022,
    span: [53, 43, 149],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 0.78,
      sway: 0.082,
      lateral: 0.032,
      counter: 0.055,
      tailLag: 0.62,
      crestLag: 0.24,
      breathHz: 0.3,
      breath: 0.01,
      curiosity: 0.09,
      idle: 'guard',
      windup: 0.54,
      strike: 0.2,
      recovery: 0.62,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'dive',
      'surface',
      'attack_bite',
      'attack_stomp',
      'attack_tail_sweep',
      'attack_charge',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_miasma_bonespike_newt: {
    build: buildMiasmaBonespikeNewt,
    vs: 0.02,
    span: [41, 43, 149],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.48,
      sway: 0.145,
      lateral: 0.028,
      counter: 0.082,
      tailLag: 0.86,
      crestLag: 0.42,
      breathHz: 0.52,
      breath: 0.011,
      curiosity: 0.14,
      idle: 'prowl',
      windup: 0.4,
      strike: 0.17,
      recovery: 0.48,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_breath',
      'attack_pounce',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_lodestone_rockplate_beast: {
    build: buildLodestoneRockplateBeast,
    vs: 0.023,
    span: [43, 51, 147],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 0.88,
      sway: 0.062,
      lateral: 0.026,
      counter: 0.058,
      tailLag: 0.56,
      crestLag: 0.2,
      breathHz: 0.32,
      breath: 0.009,
      curiosity: 0.1,
      idle: 'guard',
      windup: 0.54,
      strike: 0.22,
      recovery: 0.62,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_thunderhoof_gallop_beast: {
    build: buildThunderhoofGallopBeast,
    vs: 0.021,
    span: [29, 72, 149],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 2.08,
      sway: 0.048,
      lateral: 0.02,
      counter: 0.115,
      tailLag: 0.78,
      crestLag: 0.34,
      breathHz: 0.52,
      breath: 0.01,
      curiosity: 0.18,
      idle: 'graze',
      windup: 0.32,
      strike: 0.14,
      recovery: 0.42,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_pounce',
      'attack_breath',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_crimsonmane_crag_lion: {
    build: buildCrimsonmaneCragLion,
    vs: 0.022,
    span: [35, 53, 147],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.72,
      sway: 0.064,
      lateral: 0.024,
      counter: 0.112,
      tailLag: 0.78,
      crestLag: 0.34,
      breathHz: 0.46,
      breath: 0.011,
      curiosity: 0.18,
      idle: 'prowl',
      windup: 0.36,
      strike: 0.16,
      recovery: 0.44,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_charge',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_mistwood_mimic_mantis: {
    build: buildMistwoodMimicMantis,
    vs: 0.02,
    span: [57, 68, 85],
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.76,
      sway: 0.044,
      lateral: 0.036,
      counter: 0.062,
      tailLag: 0.58,
      crestLag: 0.32,
      breathHz: 0.44,
      breath: 0.006,
      curiosity: 0.22,
      idle: 'guard',
      windup: 0.32,
      strike: 0.14,
      recovery: 0.4,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_charge',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_crystalback_burrow_beetle: {
    build: buildCrystalbackBurrowBeetle,
    vs: 0.021,
    span: [69, 52, 80],
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.18,
      sway: 0.042,
      lateral: 0.038,
      counter: 0.048,
      tailLag: 0.44,
      crestLag: 0.22,
      breathHz: 0.36,
      breath: 0.007,
      curiosity: 0.12,
      idle: 'forage',
      windup: 0.46,
      strike: 0.2,
      recovery: 0.54,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_charge',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_biolume_venomsilk_spider: {
    build: buildBiolumeVenomsilkSpider,
    vs: 0.02,
    span: [81, 46, 81],
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.92,
      sway: 0.038,
      lateral: 0.042,
      counter: 0.05,
      tailLag: 0.54,
      crestLag: 0.25,
      breathHz: 0.41,
      breath: 0.005,
      curiosity: 0.17,
      idle: 'forage',
      windup: 0.34,
      strike: 0.15,
      recovery: 0.42,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_charge',
      'attack_pounce',
      'attack_breath',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_goldscale_rattle_python: {
    build: buildGoldscaleRattlePython,
    vs: 0.021,
    span: [46, 49, 94],
    motionProfile: Object.freeze({
      archetype: 'serpentine',
      strideHz: 1.24,
      sway: 0.24,
      lateral: 0.032,
      counter: 0.075,
      tailLag: 0.94,
      crestLag: 0.38,
      breathHz: 0.38,
      breath: 0.008,
      curiosity: 0.16,
      idle: 'coil',
      windup: 0.36,
      strike: 0.14,
      recovery: 0.46,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_pounce',
      'attack_tail_sweep',
      'attack_charge',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_thermgale_wingsand_ray: {
    build: buildThermgaleWingsandRay,
    vs: 0.02,
    span: [99, 34, 106],
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 1.14,
      sway: 0.15,
      lateral: 0.026,
      counter: 0.04,
      tailLag: 0.92,
      crestLag: 0.35,
      breathHz: 0.42,
      breath: 0.011,
      curiosity: 0.12,
      idle: 'prowl',
      windup: 0.46,
      strike: 0.19,
      recovery: 0.52,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'dive',
      'surface',
      'bank',
      'attack_bite',
      'attack_tail_sweep',
      'attack_charge',
      'attack_breach_slam',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_blind_hookclaw_olm: {
    build: buildBlindHookclawOlm,
    vs: 0.019,
    span: [47, 37, 115],
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 0.86,
      sway: 0.23,
      lateral: 0.019,
      counter: 0.05,
      tailLag: 0.78,
      crestLag: 0.44,
      breathHz: 0.35,
      breath: 0.006,
      curiosity: 0.16,
      idle: 'coil',
      windup: 0.42,
      strike: 0.18,
      recovery: 0.48,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'dive',
      'surface',
      'bank',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_ironplume_strike_eagle: {
    build: buildIronplumeStrikeEagle,
    vs: 0.021,
    span: [167, 82, 88],
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.16,
      sway: 0.036,
      lateral: 0.01,
      counter: 0.045,
      wingLag: 0.52,
      wingAsymmetry: 0.06,
      glideRatio: 0.38,
      tailLag: 0.58,
      crestLag: 0.26,
      breathHz: 0.48,
      breath: 0.005,
      curiosity: 0.16,
      idle: 'guard',
      windup: 0.34,
      strike: 0.15,
      recovery: 0.42,
    }),
    availableActions: Object.freeze([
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
      'attack_wing_gust',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_windblade_horned_drake: {
    build: buildWindbladeHornedDrake,
    vs: 0.025,
    span: [207, 109, 202],
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.38,
      sway: 0.042,
      lateral: 0.015,
      counter: 0.046,
      wingLag: 0.74,
      wingAsymmetry: 0.11,
      glideRatio: 0.64,
      tailLag: 0.82,
      crestLag: 0.36,
      breathHz: 0.44,
      breath: 0.007,
      curiosity: 0.13,
      idle: 'perch',
      windup: 0.38,
      strike: 0.17,
      recovery: 0.46,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },

  // B. 6 Monster Habitat Lairs & Large Field Tracking Landforms
  c11_mhb_trk_tundra_wolf_iceboneden: {
    build: buildTundraWolfIceboneden,
    vs: 0.032,
    span: [87, 61, 79],
  },
  c11_mhb_trk_reef_crab_shellmiddens: {
    build: buildReefCrabShellmiddens,
    vs: 0.032,
    span: [89, 57, 81],
  },
  c11_mhb_trk_sickle_scorpion_funnelpit: {
    build: buildSickleScorpionFunnelpit,
    vs: 0.032,
    span: [89, 58, 83],
  },
  c11_mhb_trk_rollrock_slag_roost: {
    build: buildRollrockSlagRoost,
    vs: 0.032,
    originY: -0.256,
    span: [86, 68, 82],
  },
  c11_mhb_trk_venomsilk_cocoon_hollow: {
    build: buildVenomsilkCocoonHollow,
    vs: 0.032,
    span: [87, 70, 77],
  },
  c11_mhb_trk_strike_eagle_cliffeyrie: {
    build: buildStrikeEagleCliffeyrie,
    vs: 0.032,
    originY: -0.256,
    span: [90, 72, 82],
  },
});

export function upgradeMidTierBeastPart2Entry(entry) {
  const spec = PART2_MID_TIER_V3_SPECS[entry.id];
  if (spec) {
    if (spec.motionProfile) {
      const wrappedBuild = (id, ctx = {}) =>
        spec.build(id, {
          motionProfile: spec.motionProfile,
          availableActions: spec.availableActions,
          ...ctx,
        });
      return upgrade(entry, wrappedBuild, spec.vs, spec.span, {
        motionProfile: spec.motionProfile,
        availableActions: Object.freeze([
          ...new Set(['idle', 'walk', 'run', 'attack', 'special', ...(spec.availableActions || [])]),
        ]),
      });
    }
    if (typeof spec.originY === 'number') {
      const [w, h, d] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
      const bounds = Object.freeze({
        min: Object.freeze({ x: +(-w / 2).toFixed(5), y: spec.originY, z: +(-d / 2).toFixed(5) }),
        max: Object.freeze({
          x: +(w / 2).toFixed(5),
          y: +(h + spec.originY).toFixed(5),
          z: +(d / 2).toFixed(5),
        }),
      });
      const colliders = Object.freeze(
        (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
      );
      return upgrade(entry, spec.build, spec.vs, spec.span, {
        allowSubmergedBelowZero: true,
        bounds,
        colliders,
      });
    }
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  return entry;
}

export const MID_TIER_BEAST_PART2_IDS = Object.freeze(Object.keys(PART2_MID_TIER_V3_SPECS));
