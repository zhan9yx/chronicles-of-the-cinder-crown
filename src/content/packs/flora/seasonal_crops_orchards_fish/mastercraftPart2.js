/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 08 Carbon-07 (Part 2 of 3):
 *   - 12 Articulated Pelagic Marine & Subterranean Cold-Spring Aquatic Fauna (`04_SKILL`, 5-clip motion)
 *   - 6 Spring Croplands, Pea Trellis, Sweet Cherry Orchard Tree & Tea Bush (`05_SKILL`)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP or forbidden metal terms.
 * - Zero smooth Three.js primitives, zero top-level Three.js or VoxelCraftGrid allocations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glint';

// Marine & subterranean fauna directional painters
const seaBassSlate = paint('scale', 0x38495c);
const seaBassSilver = paint('scale', 0xa2b3c4);
const snowBelly = paint('plaster', 0xf4f7fa);
const darkSpot = paint('scale', 0x16202b);
const slateFin = paint('feather', 0x52657a);

const mackerelCobalt = paint('scale', 0x1b4db8);
const mackerelCyan = paint('scale', 0x36a2d8);
const mackerelStripe = paint('scale', 0x12265e);
const goldEdgeFin = paint('feather', 0xd8b238);

const breamCrimson = paint('scale', 0xc22548);
const breamRose = paint('scale', 0xf08a9d);
const breamBlush = paint('plaster', 0xfce8ec);
const brightGoldFin = paint('feather', 0xe8b628);

const prawnCoral = paint('glaze', 0xd93824);
const prawnOrange = paint('glaze', 0xf06d22);
const prawnBand = paint('scale', 0x9e1c14);
const prawnCream = paint('plaster', 0xfadcb6);

const swimCrabTeal = paint('scale', 0x225569);
const swimCrabAzure = paint('scale', 0x3f859e);
const swimCrabMottle = paint('plaster', 0xdceef5);
const swimCrabClaw = paint('glaze', 0x7d2948);
const swimPaddleFin = paint('feather', 0xbd5328);

const scallopPurple = paint('scale', 0x7a233c);
const scallopCoral = paint('scale', 0xd44d2c);
const scallopNacre = paint('glaze', 0xf5efe6);
const adductorWhite = paint('plaster', 0xfaf6ee);
const scallopRoe = paint('glaze', 0xf26419);
const reefSand = paint('ashlar', 0xb59e7a);
const reefRock = paint('ashlar', 0x5d5761);
const roseCoral = paint('scale', 0xd65c72);

const caveJadeWhite = paint('glaze', 0xe6edf2);
const caveBlushGill = paint('glaze', 0xe59ab2);
const caveVeilFin = paint('feather', 0xcde2f0);

const taimenBronze = paint('scale', 0x4d473b);
const taimenCopper = paint('scale', 0x7d6b56);
const taimenRedFin = paint('feather', 0xc8231e);

const snakeheadDark = paint('scale', 0x1f2226);
const snakeheadAsh = paint('scale', 0x4c5057);
const snakeheadPython = paint('scale', 0x111317);

const glassIce = paint('glaze', 0xc4e8f7);
const glassFrost = paint('glaze', 0xe6f6fc);
const glassCyan = paint('glaze', 0x62c8eb);

const squidIndigo = paint('glaze', 0x1d347a);
const squidSapphire = paint('glaze', 0x2959b8);
const squidPale = paint('plaster', 0xcfe2f7);
const squidFin = paint('feather', 0x1b7fa8);

const flounderSand = paint('scale', 0x7d6249);
const flounderUmber = paint('scale', 0x4f3b2b);
const flounderOrange = paint('glaze', 0xd47424);

// Spring croplands, orchard cherry tree & hillside tea bush painters
const darkLoam = paint('ashlar', 0x473122);
const moistFurrow = paint('ashlar', 0x5e422f);
const clayBund = paint('plaster', 0x73553d);
const bluestoneKerb = paint('ashlar', 0x616c78);
const redSandstone = paint('ashlar', 0x9c553b);
const springWater = paint('glaze', 0x3b99a1);

const wheatCulm = paint('thatch', 0x6d9c28);
const wheatGold = paint('thatch', 0xe0ad2b);
const wheatBeard = paint('thatch', 0xf2cf63);
const strawMulch = paint('thatch', 0xd6ab47);
const wickerBasket = paint('thatch', 0xc2984e);

const greenBamboo = paint('timber', 0x6d963c);
const cherryBark = paint('timber', 0x4d2e32);
const oakTimber = paint('timber', 0x784e30);
const pineSign = paint('timber', 0xb88652);
const wroughtIron = paint('metal', 0x363d47);

const sproutLime = paint('scale', 0x86c932);
const tenderTea = paint('scale', 0xb6e346);
const lushEmerald = paint('scale', 0x358238);
const deepFoliage = paint('scale', 0x1f5424);
const radishWhite = paint('plaster', 0xf5f7f8);
const radishCrown = paint('glaze', 0xa8e096);

const peaPurple = paint('silk', 0x9b4de0);
const peaLavender = paint('silk', 0xdfc2fa);
const peaPod = paint('glaze', 0x68ad28);

const rubyBerry = paint('glaze', 0xd41c28);
const berrySeed = paint('plaster', 0xf7d894);
const cherryAgate = paint('glaze', 0x9e1122);
const cherryBright = paint('glaze', 0xdb2538);
const whitePetal = paint('plaster', 0xf7f4ee);

function finalizeFlora(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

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
 * GROUP A: 12 MARINE & SUBTERRANEAN ARTICULATED AQUATIC FAUNA (`04_SKILL`)
 * ========================================================================== */

function buildMarineTeleostFish(id, ctx, cfg) {
  const {
    vs,
    rx,
    ry,
    archY = 0,
    backMat,
    flankMat,
    bellyMat,
    finMat,
    tailFinMat = finMat,
    pattern = 'spots', // 'spots' | 'mackerel_waves' | 'sapphire_stars' | 'taimen_cross' | 'python_blotch' | 'cave_blush'
    dorsalMode = 'split', // 'split' | 'continuous' | 'finlets' | 'tall_crest' | 'veil'
    dorsalH = 9,
    analLong = false,
    tailShape = 'forked', // 'forked' | 'lunate' | 'paddle' | 'veil_fork'
    flatHead = false,
    jutJaw = false,
    blindCave = false,
    eyeGlow = 0xfacc15,
  } = cfg;

  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const amp = clip === 'swim' ? 1.55 : clip === 'run' ? 1.3 : clip === 'walk' ? 0.9 : 0.45;
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.z += n.side * (0.28 + 0.24 * amp * Math.sin(t * 5 + n.side));
        n.rotation.y += n.side * 0.16 * Math.cos(t * 4);
      } else if (n.name === 'leg_L' || n.name === 'leg_R') {
        n.rotation.x += 0.16 * amp * Math.sin(t * 4.5 + n.phase);
      }
    },
  });

  const cy = 18;
  bone('root', null, [0, 0, 0]);

  const paintFish = (x, y, z, localCy, localRy) => {
    const dy = y - localCy;
    if (pattern === 'mackerel_waves' && dy > 0) {
      return Math.sin(z * 0.85 + Math.sin(y * 0.7) * 1.6) > 0.25 ? mackerelStripe(x, y, z) : mackerelCobalt(x, y, z);
    }
    if (pattern === 'python_blotch' && dy > -localRy * 0.35) {
      return Math.sin(z * 0.48) * Math.cos(y * 0.52) > 0.18 ? snakeheadPython(x, y, z) : dy > 2 ? backMat(x, y, z) : flankMat(x, y, z);
    }
    if (pattern === 'taimen_cross' && dy > -1 && (x * 5 + y * 11 + z * 7) % 15 === 0) {
      return darkSpot(x, y, z);
    }
    if (pattern === 'spots' && dy > 0 && (x * 7 + y * 13 + z * 5) % 16 === 0) {
      return darkSpot(x, y, z);
    }
    if (dy > localRy * 0.28) return backMat(x, y, z);
    if (dy < -localRy * 0.36) return bellyMat(x, y, z);
    return flankMat(x, y, z);
  };

  // 1. Torso (zGlobal = -6..+15)
  addBone(bone, 'torso', 'root', [0, cy + archY, 4], [2 * rx + 10, 2 * ry + dorsalH + 14, 28], [rx + 5, ry + 5, 12], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 11; dz += 1) {
      const t = (dz + 10) / 21;
      const wScale = flatHead ? 0.9 + 0.12 * t : 0.86 + 0.18 * Math.sin(t * Math.PI);
      const hScale = flatHead ? 0.92 - 0.14 * t : 0.88 + 0.16 * Math.sin(t * Math.PI);
      const crx = Math.max(3, Math.round(rx * wScale));
      const cry = Math.max(4, Math.round(ry * hScale));
      const yOff = Math.round(Math.sin(t * Math.PI) * 2);
      g.ellipsoid(ax, ay + yOff, az + dz, crx, cry, 1.4, (x, y, z) => paintFish(x, y, z, ay + yOff, cry));

      if (pattern === 'sapphire_stars' && Math.abs(dz) % 4 === 1) {
        g.set(ax - crx, ay + yOff + 2, az + dz, 0x38bdf8, MAT_GLOW);
        g.set(ax + crx, ay + yOff + 2, az + dz, 0x38bdf8, MAT_GLOW);
      }
      if (pattern === 'cave_blush' && dz >= 5) {
        g.box(ax - crx, ay + yOff - 1, az + dz, ax + crx, ay + yOff + 1, az + dz, caveBlushGill);
      }
    }
    // Primary dorsal fin along spine
    const dEnd = dorsalMode === 'continuous' ? -10 : -8;
    for (let dz = dEnd; dz <= 6; dz += 1) {
      const u = (dz - dEnd) / (6 - dEnd);
      const h =
        dorsalMode === 'continuous'
          ? dorsalH
          : Math.max(2, Math.round(dorsalH * Math.sin(Math.pow(u, 0.72) * Math.PI)));
      g.box(ax - 1, ay + ry - 1, az + dz, ax + 1, ay + ry + h, az + dz, dz % 2 === 0 ? finMat : backMat);
    }
  });

  // 2. Head (zGlobal = +14..+29)
  const headRx = flatHead ? rx + 2 : rx;
  const headRy = flatHead ? Math.max(5, ry - 2) : ry - 1;
  addBone(bone, 'head', 'torso', [0, cy + archY, 15], [2 * headRx + 16, 2 * headRy + 16, 24], [headRx + 8, headRy + 8, 4], (g, ax, ay, az) => {
    for (let dz = -1; dz <= 14; dz += 1) {
      const t = (dz + 1) / 15;
      const crx = Math.max(2, Math.round(headRx * (1 - Math.pow(t, 1.55) * 0.65)));
      const cry = Math.max(2, Math.round(headRy * (1 - Math.pow(t, 1.45) * 0.68)));
      const dropY = flatHead ? -Math.round(t * 2) : -Math.round(t * 1.2);
      g.ellipsoid(ax, ay + dropY, az + dz, crx, cry, 1.3, (x, y, z) =>
        blindCave && dz <= 4 ? caveBlushGill(x, y, z) : y - (ay + dropY) > 0 ? backMat(x, y, z) : flankMat(x, y, z)
      );
    }
    for (const s of [-1, 1]) {
      const ex = ax + s * Math.max(2, headRx - 2);
      g.box(ax + s * (headRx - 1), ay - 3, az + 1, ax + s * headRx, ay + 3, az + 3, blindCave ? caveBlushGill : flankMat);
      if (blindCave) {
        // Vestigial orbital dimple + sensitive tactile cave barbels on snout
        g.set(ex, ay + 1, az + 7, caveBlushGill);
        strand(g, [[ax + s * 2, ay - 1, az + 13], [ax + s * 6, ay - 4, az + 17]], caveJadeWhite, 0);
        strand(g, [[ax + s * 3, ay + 1, az + 12], [ax + s * 7, ay + 2, az + 16]], caveVeilFin, 0);
      } else {
        g.ellipsoid(ex, ay + 2, az + 8, 1.6, 2, 2, eyeGlow, MAT_GLOW);
        g.set(ex + s, ay + 2, az + 8, wroughtIron);
      }
    }
  });

  // 3. Jaw
  addBone(bone, 'jaw', 'head', [0, cy + archY - 4, 17], [2 * headRx + 6, 12, 18], [headRx + 3, 6, 2], (g, ax, ay, az) => {
    const jLen = jutJaw ? 12 : 9;
    for (let dz = -1; dz <= jLen; dz += 1) {
      const t = (dz + 1) / (jLen + 1);
      const jrx = Math.max(2, Math.round((headRx - 2) * (1 - t * 0.55)));
      const hookY = jutJaw && t > 0.72 ? 2 : 0;
      g.ellipsoid(ax, ay + hookY, az + dz, jrx, 2, 1.2, bellyMat);
    }
  });

  // 4 & 5. Pectoral fins (arm_L, arm_R)
  for (const s of [-1, 1]) {
    addBone(
      bone,
      s < 0 ? 'arm_L' : 'arm_R',
      'torso',
      [s * (rx - 1), cy + archY - 3, 11],
      [18, 18, 20],
      [s < 0 ? 14 : 3, 13, 14],
      (g, ax, ay, az) => {
        for (let r = 0; r < 5; r += 1) {
          strand(g, [[ax, ay, az], [ax + s * (6 + r), ay - (5 + r), az - (3 + r * 2)]], finMat, 1);
        }
      }
    );
  }

  // 6 & 7. Pelvic fins (leg_L, leg_R, solidly inside lower torso belly)
  for (const s of [-1, 1]) {
    addBone(
      bone,
      s < 0 ? 'leg_L' : 'leg_R',
      'torso',
      [s * 2, cy + archY - ry + 4, 2],
      [14, 18, 16],
      [s < 0 ? 10 : 3, 13, 10],
      (g, ax, ay, az) => {
        for (let r = 0; r < 3; r += 1) {
          strand(g, [[ax, ay, az], [ax + s * (3 + r), ay - (8 + r), az - (3 + r * 2)]], finMat, 1);
        }
      }
    );
  }

  // 8. Posterior trunk segment_0 (zGlobal = -17..-5)
  addBone(bone, 'segment_0', 'torso', [0, cy + Math.round(archY * 0.4), -6], [2 * rx + 6, 2 * ry + 20, 18], [rx + 3, ry + 9, 13], (g, ax, ay, az) => {
    for (let dz = -11; dz <= 1; dz += 1) {
      const t = (1 - dz) / 12;
      const crx = Math.max(2, Math.round(rx * (0.86 - t * 0.36)));
      const cry = Math.max(3, Math.round(ry * (0.86 - t * 0.34)));
      g.ellipsoid(ax, ay, az + dz, crx, cry, 1.3, (x, y, z) => paintFish(x, y, z, ay, cry));
      if (blindCave && Math.abs(dz) % 3 === 0) {
        g.set(ax - crx, ay, az + dz, 0xcffafe, MAT_GLOW);
        g.set(ax + crx, ay, az + dz, 0xcffafe, MAT_GLOW);
      }
    }
    if (dorsalMode === 'split' || dorsalMode === 'tall_crest' || dorsalMode === 'veil') {
      const sh = dorsalMode === 'veil' ? 8 : 6;
      for (let dz = -9; dz <= -1; dz += 1) {
        g.box(ax - 1, ay + ry - 4, az + dz, ax + 1, ay + ry + sh, az + dz, finMat);
      }
    } else if (dorsalMode === 'continuous') {
      for (let dz = -11; dz <= 1; dz += 1) {
        g.box(ax - 1, ay + ry - 4, az + dz, ax + 1, ay + ry + 6, az + dz, finMat);
      }
    } else if (dorsalMode === 'finlets') {
      for (const fz of [-2, -5, -8, -11]) {
        g.box(ax, ay + ry - 3, az + fz, ax, ay + ry + 3, az + fz - 1, goldEdgeFin);
        g.box(ax, ay - ry - 3, az + fz, ax, ay - ry + 3, az + fz - 1, goldEdgeFin);
      }
    } else {
      // Salmonid adipose fin (taimen)
      strand(g, [[ax, ay + ry - 3, az - 5], [ax, ay + ry + 3, az - 8]], tailFinMat, 1);
    }
    if (dorsalMode !== 'finlets') {
      const a0 = analLong ? 1 : -2;
      for (let dz = -10; dz <= a0; dz += 1) {
        g.box(ax - 1, ay - ry - 5, az + dz, ax + 1, ay - ry + 3, az + dz, tailFinMat);
      }
    }
  });

  // 9. Caudal peduncle tail_0 (zGlobal = -26..-16)
  addBone(bone, 'tail_0', 'segment_0', [0, cy, -17], [16, 22, 16], [8, 11, 12], (g, ax, ay, az) => {
    for (let dz = -9; dz <= 1; dz += 1) {
      const t = (1 - dz) / 10;
      const crx = Math.max(2, Math.round(rx * (0.5 - t * 0.22)));
      const cry = Math.max(3, Math.round(ry * (0.52 - t * 0.16)));
      g.ellipsoid(ax, ay, az + dz, crx, cry, 1.3, (x, y, z) => paintFish(x, y, z, ay, cry));
    }
    if (dorsalMode === 'finlets') {
      for (const fz of [-2, -6]) {
        g.box(ax, ay + 3, az + fz, ax, ay + 7, az + fz - 1, goldEdgeFin);
        g.box(ax, ay - 7, az + fz, ax, ay - 3, az + fz - 1, goldEdgeFin);
      }
    }
  });

  // 10. Caudal tail fin tail_1 (zGlobal = -44..-25)
  addBone(bone, 'tail_1', 'tail_0', [0, cy, -26], [12, 38, 24], [6, 19, 20], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 2, 4, 2, tailFinMat);
    const maxLen = tailShape === 'veil_fork' ? 18 : 16;
    for (let dz = 0; dz <= maxLen; dz += 1) {
      const t = dz / maxLen;
      const maxSpread = Math.round(4 + t * (ry + 6));
      let notch = 0;
      if (tailShape === 'lunate') notch = t > 0.28 ? Math.round((t - 0.28) * (ry + 7)) : 0;
      else if (tailShape === 'forked' || tailShape === 'veil_fork') notch = t > 0.45 ? Math.round((t - 0.45) * (ry + 3)) : 0;
      for (let dy = -maxSpread; dy <= maxSpread; dy += 1) {
        if (Math.abs(dy) < notch) continue;
        if (tailShape === 'paddle' && dz > 12 && Math.abs(dy) > maxSpread - (dz - 12) * 2) continue;
        g.box(ax - 1, ay + dy, az - dz, ax + 1, ay + dy, az - dz, Math.abs(dy) >= maxSpread - 1 ? finMat : tailFinMat);
      }
    }
  });

  return finalizeRig(complete);
}

// 1. 银腹海鲈 (c7_life_silverbelly_sea_bass)
function buildSilverbellySeaBass(id, ctx) {
  return buildMarineTeleostFish(id, ctx, {
    vs: 0.0076,
    rx: 6,
    ry: 9,
    backMat: seaBassSlate,
    flankMat: seaBassSilver,
    bellyMat: snowBelly,
    finMat: slateFin,
    pattern: 'spots',
    dorsalMode: 'split',
    dorsalH: 9,
    tailShape: 'forked',
    jutJaw: true,
    eyeGlow: 0xfacc15,
  });
}

// 2. 蓝背鲭鱼 (c7_life_blueback_mackerel)
function buildBluebackMackerel(id, ctx) {
  return buildMarineTeleostFish(id, ctx, {
    vs: 0.0068,
    rx: 6,
    ry: 8,
    backMat: mackerelCobalt,
    flankMat: mackerelCyan,
    bellyMat: snowBelly,
    finMat: goldEdgeFin,
    tailFinMat: mackerelCobalt,
    pattern: 'mackerel_waves',
    dorsalMode: 'finlets',
    dorsalH: 8,
    tailShape: 'lunate',
    eyeGlow: 0xfef08a,
  });
}

// 3. 金鳍黄鲷 (c7_life_goldfin_sea_bream)
function buildGoldfinSeaBream(id, ctx) {
  return buildMarineTeleostFish(id, ctx, {
    vs: 0.0074,
    rx: 6,
    ry: 12,
    archY: 2,
    backMat: breamCrimson,
    flankMat: breamRose,
    bellyMat: breamBlush,
    finMat: brightGoldFin,
    tailFinMat: breamCrimson,
    pattern: 'sapphire_stars',
    dorsalMode: 'tall_crest',
    dorsalH: 10,
    tailShape: 'forked',
    eyeGlow: 0xfde047,
  });
}

// Shared shrimp/prawn articulated builder for #4 Redshell Sea Prawn & #10 Cavern Glass Shrimp
function buildArticulatedPrawn(id, ctx, cfg) {
  const { vs, shellMat, highlightMat, bandMat, legMat, coreGlow = null, eyeHex } = cfg;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const amp = clip === 'swim' ? 1.5 : clip === 'run' ? 1.3 : 0.6;
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.x += 0.25 * amp * Math.sin(t * 6 + n.side);
      } else if (n.name === 'tail_1') {
        n.rotation.x += 0.22 * amp * Math.cos(t * 5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  addBone(bone, 'torso', 'root', [0, 17, 5], [18, 22, 24], [9, 8, 9], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5, 5, 8, (x, y, z) => ((z + y) % 5 === 0 ? bandMat(x, y, z) : shellMat(x, y, z)));
    if (coreGlow) {
      // Visible glowing amber-orange internal core inside translucent glass shrimp carapace
      g.box(ax - 2, ay - 1, az - 3, ax + 2, ay + 2, az + 4, coreGlow, MAT_GLOW);
    }
    strand(g, [[ax, ay + 4, az + 4], [ax, ay + 9, az + 13]], highlightMat, 1);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 4, ay + 2, az + 7, 1.5, 1.5, 1.5, eyeHex, MAT_GLOW);
    }
  });

  addBone(bone, 'head', 'torso', [0, 19, 12], [26, 20, 32], [13, 4, 20], (g, ax, ay, az) => {
    g.box(ax - 2, ay - 1, az - 1, ax + 2, ay + 1, az + 4, highlightMat);
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [ax + s * 2, ay + 1, az + 3],
          [ax + s * 6, ay + 9, az + 8],
          [ax + s * 9, ay + 14, az - 4],
          [ax + s * 10, ay + 10, az - 17],
        ],
        highlightMat,
        0
      );
      strand(g, [[ax + s, ay, az + 4], [ax + s * 3, ay + 3, az + 10]], legMat, 0);
    }
  });

  addBone(bone, 'jaw', 'torso', [0, 13, 10], [12, 12, 14], [6, 8, 4], (g, ax, ay, az) => {
    strand(g, [[ax - 1, ay, az], [ax - 2, ay - 5, az + 6]], legMat, 1);
    strand(g, [[ax + 1, ay, az], [ax + 2, ay - 5, az + 6]], legMat, 1);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [s * 4, 13, 6], [16, 18, 22], [s < 0 ? 11 : 4, 14, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 4, ay - 7, az + 5], [ax + s * 3, ay - 12, az + 9]], legMat, 1);
      strand(g, [[ax, ay, az - 3], [ax + s * 5, ay - 11, az - 1]], shellMat, 0);
      strand(g, [[ax, ay, az - 6], [ax + s * 4, ay - 10, az - 6]], shellMat, 0);
    });
  }

  addBone(bone, 'segment_0', 'torso', [0, 19, -3], [16, 18, 16], [8, 9, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 2, 5, 5, 6, (x, y, z) => (z % 4 === 0 ? bandMat(x, y, z) : highlightMat(x, y, z)));
    if (coreGlow) g.box(ax - 1, ay, az - 5, ax + 1, ay + 1, az + 1, 0x38bdf8, MAT_GLOW);
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 2, ay - 4, az - 2], [ax + s * 3, ay - 8, az - 4]], legMat, 0);
    }
  });
  addBone(bone, 'segment_1', 'segment_0', [0, 17, -11], [14, 18, 16], [7, 9, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 1, az - 2, 4, 4.5, 5.5, (x, y, z) => (z % 4 === 0 ? bandMat(x, y, z) : shellMat(x, y, z)));
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 2, ay - 4, az - 2], [ax + s * 2, ay - 8, az - 4]], legMat, 0);
    }
  });
  addBone(bone, 'tail_0', 'segment_1', [0, 13, -19], [12, 14, 14], [6, 7, 10], (g, ax, ay, az) => {
    strand(g, [[ax, ay + 1, az], [ax, ay - 2, az - 7]], shellMat, 3);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 10, -26], [22, 12, 18], [11, 6, 13], (g, ax, ay, az) => {
    for (const dx of [-6, -3, 0, 3, 6]) {
      strand(g, [[ax, ay, az], [ax + dx, ay - 3, az - 10]], dx === 0 ? bandMat : highlightMat, 1);
    }
  });

  return finalizeRig(complete);
}

// 4. 红壳海虾 (c7_life_redshell_sea_prawn)
function buildRedshellSeaPrawn(id, ctx) {
  return buildArticulatedPrawn(id, ctx, {
    vs: 0.0064,
    shellMat: prawnCoral,
    highlightMat: prawnOrange,
    bandMat: prawnBand,
    legMat: prawnCream,
    coreGlow: null,
    eyeHex: 0x1e293b,
  });
}

// 5. 花纹梭子蟹 (c7_life_mottled_swimming_crab, `arachnid`, 19 bones >= 18, lateral spines + paddle hind oars!)
function buildMottledSwimmingCrab(id, ctx) {
  const vs = 0.0068;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx, {
    solve(n, t, clip) {
      if (clip === 'attack' && n.name.startsWith('arm_')) {
        n.rotation.x -= 0.48;
        n.rotation.z += n.side * 0.26 * Math.sin(t * 6);
      } else if (n.name.endsWith('4')) {
        // Rear swimming paddle legs scull rhythmically
        n.rotation.y += n.side * 0.24 * Math.sin(t * 5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Torso: wide diamond-shuttle blue-teal mottled carapace with sharp lateral weaver-shuttle spines!
  addBone(bone, 'torso', 'root', [0, 15, 0], [46, 18, 26], [23, 7, 13], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 15, 4.5, 9, (x, y, z) =>
      y < ay - 1 ? snowBelly(x, y, z) : (x * 5 + z * 7) % 11 === 0 ? swimCrabMottle(x, y, z) : (x + z) % 3 === 0 ? swimCrabAzure(x, y, z) : swimCrabTeal(x, y, z)
    );
    // Sharp lateral weaver-shuttle carapace spikes projecting left & right to dx = +-21!
    strand(g, [[ax - 12, ay + 1, az + 1], [ax - 21, ay + 2, az]], swimCrabAzure, 2);
    strand(g, [[ax + 12, ay + 1, az + 1], [ax + 21, ay + 2, az]], swimCrabAzure, 2);
  });

  addBone(bone, 'head', 'torso', [0, 16, 9], [18, 10, 12], [9, 5, 3], (g, ax, ay, az) => {
    g.box(ax - 5, ay - 1, az - 1, ax + 5, ay + 1, az + 3, swimCrabTeal);
  });
  addBone(bone, 'jaw', 'head', [0, 13, 9], [14, 10, 10], [7, 5, 3], (g, ax, ay, az) => {
    g.box(ax - 3, ay - 1, az - 1, ax + 3, ay + 1, az + 3, swimCrabMottle);
  });

  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 5, 17, 10], [10, 12, 10], [5, 3, 4], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 2, ay + 4, az + 2]], swimCrabAzure, 1);
      g.ellipsoid(ax + s * 2, ay + 5, az + 2, 1.5, 1.5, 1.5, 0xfef08a, MAT_GLOW);
    });
  }

  addBone(bone, 'tail_0', 'torso', [0, 12, -8], [16, 10, 12], [8, 5, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 1, 5, 2, 3, snowBelly);
  });

  // Elongated slender purple-crimson swimming-crab chelipeds raised to yGlobal = 32
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    addBone(bone, `arm_${side}_upper`, 'torso', [s * 11, 16, 6], [20, 18, 20], [s < 0 ? 14 : 5, 5, 5], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 8, ay + 6, az + 8]], swimCrabAzure, 2);
    });
    addBone(bone, `arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 22, 14], [22, 20, 24], [s < 0 ? 10 : 11, 5, 4], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax - s * 3, ay + 5, az + 8]], swimCrabClaw, 2);
      strand(g, [[ax - s * 3, ay + 6, az + 8], [ax - s * 6, ay + 10, az + 14]], swimCrabMottle, 1);
      strand(g, [[ax - s * 3, ay + 3, az + 8], [ax - s * 6, ay + 5, az + 14]], swimPaddleFin, 1);
    });
  }

  // First 3 pairs of pointed walking legs + 4th pair of broad oval flattened swimming paddle oars!
  const legZs = [4, 0, -4, -7];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const lz = legZs[k];
      const legName = k % 2 === 0 ? `leg_${side}_${k + 1}` : `leg_${side}${k + 1}`;
      const hipPos = k < 3 ? [s * 11, 14, lz] : [s * 8, 13, -5];
      addBone(bone, legName, 'torso', hipPos, [26, 24, 22], [s < 0 ? 20 : 5, 16, 12], (g, ax, ay, az) => {
        if (k < 3) {
          const zSpread = (1 - k) * -2;
          strand(g, [[ax, ay, az], [ax + s * 8, ay + 3, az + zSpread], [ax + s * 15, ay - 14, az + zSpread * 2]], swimCrabAzure, 1);
        } else {
          // Signature broad oval swimming paddle oar on 4th hind pair!
          strand(g, [[ax, ay, az], [ax + s * 7, ay - 3, az - 3], [ax + s * 13, ay - 6, az - 7]], swimCrabTeal, 1.5);
          g.ellipsoid(ax + s * 13, ay - 6, az - 7, 5, 2, 4, swimPaddleFin);
        }
      });
    }
  }

  return finalizeRig(complete);
}

// 6. 厚肉扇贝 (c7_life_thickmeat_sea_scallop, `serpentine_aquatic`, 9 bones >= 7, spanY >= 34!)
function buildThickmeatSeaScallop(id, ctx) {
  const vs = 0.0065;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const clap = 0.16 * Math.sin(t * (clip === 'swim' ? 6 : 2.8));
      if (n.name === 'head') {
        n.rotation.x -= Math.abs(clap) + (clip === 'attack' ? -0.25 : 0.08);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  const paintScallopRibs = (dx, dz, upper) => {
    const ang = Math.atan2(dz, dx);
    const rib = Math.cos(ang * 14) > 0;
    return rib ? (upper ? scallopPurple : scallopCoral) : (upper ? scallopCoral : prawnOrange);
  };

  // Torso: gravel reef sand base + radial-ribbed lower fan valve with winged hinge auricles
  addBone(bone, 'torso', 'root', [0, 6, 0], [42, 18, 42], [21, 6, 21], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 3, az, 15, 3, 14, reefSand);
    g.ellipsoid(ax - 9, ay - 2, az - 6, 7, 3, 6, reefRock);
    // Winged hinge ears at rear (-Z)
    g.box(ax - 10, ay, az - 14, ax + 10, ay + 3, az - 10, scallopPurple);
    for (let dz = -12; dz <= 15; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const d = Math.hypot(dx / 15.5, (dz + 2) / 15.5);
        if (d <= 1.0 && dz >= -12) {
          const ribH = Math.cos(Math.atan2(dz + 12, dx) * 14) > 0 ? 1 : 0;
          g.box(ax + dx, ay, az + dz, ax + dx, ay + 2 + ribH, az + dz, paintScallopRibs(dx, dz + 12, false));
          if (d < 0.85) g.set(ax + dx, ay + 2, az + dz, scallopNacre);
        }
      }
    }
  });

  // Head: upper radiant-ribbed purple-coral fan valve opened high at ~44 deg up to yGlobal = 33!
  addBone(bone, 'head', 'torso', [0, 10, -12], [40, 30, 36], [20, 4, 4], (g, ax, ay, az) => {
    g.box(ax - 9, ay, az - 1, ax + 9, ay + 3, az + 3, scallopPurple);
    for (let s = 0; s <= 26; s += 1) {
      const t = s / 26;
      const czLocal = az + Math.round(s * 0.82);
      const cyLocal = ay + Math.round(s * 0.82);
      const halfW = Math.round(3 + t * 13 * Math.sin(Math.pow(t, 0.45) * Math.PI * 0.82));
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const rib = Math.cos((dx / Math.max(1, halfW)) * Math.PI * 5) > 0 ? 1 : 0;
        g.box(ax + dx, cyLocal, czLocal, ax + dx, cyLocal + 2 + rib, czLocal, paintScallopRibs(dx, s, true));
        if (Math.abs(dx) < halfW - 1) g.set(ax + dx, cyLocal - 1, czLocal, scallopNacre);
      }
    }
  });

  // Jaw: plump snow-white pillar adductor muscle (瑶柱) wrapped by bright crescent-orange roe!
  addBone(bone, 'jaw', 'torso', [0, 11, 0], [20, 16, 20], [10, 4, 10], (g, ax, ay, az) => {
    lathe(g, ax, az, [[ay - 1, 5.5], [ay + 6, 5.5]], adductorWhite);
    // Crescent-orange coral gonad wrapping front-right arc of adductor muscle
    for (let i = 0; i <= 14; i += 1) {
      const a = -0.4 + (i / 14) * Math.PI * 1.1;
      g.ellipsoid(ax + Math.round(6 * Math.cos(a)), ay + 2, az + Math.round(6 * Math.sin(a)), 2, 2.5, 2, scallopRoe);
    }
  });

  // Segment_0: front frilled mantle velum with glowing sapphire pallial eye-dots!
  addBone(bone, 'segment_0', 'torso', [0, 9, 12], [26, 10, 12], [13, 4, 5], (g, ax, ay, az) => {
    for (let dx = -10; dx <= 10; dx += 1) {
      g.box(ax + dx, ay - 1, az, ax + dx, ay + 1, az + 2, scallopRoe);
      if (Math.abs(dx) % 4 === 0) g.set(ax + dx, ay + 2, az + 2, 0x38bdf8, MAT_GLOW);
    }
  });

  // Arm_L & Arm_R: lateral mantle sensory tentacle fringes
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [s * 12, 10, 1], [12, 12, 20], [6, 5, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az - 6], [ax + s * 2, ay + 1, az], [ax, ay, az + 6]], prawnCream, 1);
      g.set(ax + s * 2, ay + 2, az, 0x38bdf8, MAT_GLOW);
    });
  }

  // Tail_0 -> Tail_1: branching rose-coral reef plume rising beside scallop hinge
  addBone(bone, 'tail_0', 'torso', [12, 8, -9], [14, 16, 14], [7, 3, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 2, ay + 10, az - 1]], roseCoral, 2);
  });
  addBone(bone, 'tail_1', 'tail_0', [14, 18, -10], [16, 16, 14], [8, 3, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 3, ay + 9, az + 1]], roseCoral, 1);
    strand(g, [[ax, ay, az], [ax + 3, ay + 10, az - 1]], roseCoral, 1);
  });

  return finalizeRig(complete);
}

// 7. 盲眼洞白鱼 (c7_life_blind_cave_whitefish)
function buildBlindCaveWhitefish(id, ctx) {
  return buildMarineTeleostFish(id, ctx, {
    vs: 0.006,
    rx: 5,
    ry: 8,
    archY: 2,
    backMat: caveJadeWhite,
    flankMat: snowBelly,
    bellyMat: snowBelly,
    finMat: caveVeilFin,
    pattern: 'cave_blush',
    dorsalMode: 'veil',
    dorsalH: 10,
    tailShape: 'veil_fork',
    blindCave: true,
  });
}

// 8. 冷泉哲罗鱼 (c7_life_coldspring_taimen)
function buildColdspringTaimen(id, ctx) {
  return buildMarineTeleostFish(id, ctx, {
    vs: 0.0092,
    rx: 6,
    ry: 9,
    backMat: taimenBronze,
    flankMat: taimenCopper,
    bellyMat: snowBelly,
    finMat: slateFin,
    tailFinMat: taimenRedFin,
    pattern: 'taimen_cross',
    dorsalMode: 'adipose_taimen',
    dorsalH: 9,
    tailShape: 'forked',
    jutJaw: true,
    eyeGlow: 0xf59e0b,
  });
}

// 9. 深潭黑乌鳢 (c7_life_deeppool_snakehead)
function buildDeeppoolSnakehead(id, ctx) {
  return buildMarineTeleostFish(id, ctx, {
    vs: 0.0082,
    rx: 7,
    ry: 8,
    archY: 2,
    backMat: snakeheadDark,
    flankMat: snakeheadAsh,
    bellyMat: seaBassSilver,
    finMat: snakeheadDark,
    pattern: 'python_blotch',
    dorsalMode: 'continuous',
    dorsalH: 8,
    analLong: true,
    tailShape: 'paddle',
    flatHead: true,
    jutJaw: true,
    eyeGlow: 0xef4444,
  });
}

// 10. 岩穴透明虾 (c7_life_cavern_glass_shrimp)
function buildCavernGlassShrimp(id, ctx) {
  return buildArticulatedPrawn(id, ctx, {
    vs: 0.0058,
    shellMat: glassIce,
    highlightMat: glassFrost,
    bandMat: glassCyan,
    legMat: snowBelly,
    coreGlow: 0xff8c38,
    eyeHex: 0x38bdf8,
  });
}

// 11. 荧光冷水鱿 (c7_life_glow_coldwater_squid, `serpentine_aquatic`, 10 bones, bioluminescent diamond-fin squid)
function buildGlowColdwaterSquid(id, ctx) {
  const vs = 0.0066;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const amp = clip === 'swim' ? 1.5 : clip === 'attack' ? 1.7 : 0.7;
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.y += n.side * 0.22 * amp * Math.sin(t * 4.5);
      } else if (n.name === 'leg_L' || n.name === 'leg_R') {
        n.rotation.x += 0.26 * amp * Math.cos(t * 5 + n.side);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Torso: muscular sapphire-indigo mantle (zGlobal = -6..+14, yGlobal = 11..24) studded with cyan photophores
  addBone(bone, 'torso', 'root', [0, 17, 4], [22, 20, 26], [11, 10, 12], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 10; dz += 1) {
      const r = Math.round(6.5 - Math.abs(dz) * 0.12);
      g.ellipsoid(ax, ay, az + dz, r, r, 1.4, (x, y, z) => (y < ay - 2 ? squidPale(x, y, z) : squidSapphire(x, y, z)));
      if (Math.abs(dz) % 4 === 1) {
        g.set(ax - r, ay + 2, az + dz, 0x22d3ee, MAT_GLOW);
        g.set(ax + r, ay + 2, az + dz, 0x22d3ee, MAT_GLOW);
        g.set(ax, ay + r, az + dz, 0x67e8f9, MAT_GLOW);
      }
    }
    // Ventral jet-propulsion siphon funnel under collar
    strand(g, [[ax, ay - 5, az + 6], [ax, ay - 8, az + 11]], squidPale, 2);
  });

  // Segment_0 -> Tail_0: tapering rear mantle spire + wide diamond-rhomboid lateral fins (菱形翼鳍)!
  addBone(bone, 'segment_0', 'torso', [0, 18, -6], [36, 18, 20], [18, 9, 15], (g, ax, ay, az) => {
    for (let dz = -11; dz <= 1; dz += 1) {
      const t = (1 - dz) / 12;
      const r = Math.max(3, Math.round(5.5 * (1 - t * 0.42)));
      g.ellipsoid(ax, ay, az + dz, r, r, 1.3, squidIndigo);
      // Diamond fin widening toward mid-rear
      const finSpan = Math.round(r + 10 * Math.sin(t * Math.PI * 0.85));
      g.box(ax - finSpan, ay, az + dz, ax + finSpan, ay + 1, az + dz, squidFin);
      if (Math.abs(dz) % 3 === 0) {
        g.set(ax - finSpan, ay + 1, az + dz, 0x22d3ee, MAT_GLOW);
        g.set(ax + finSpan, ay + 1, az + dz, 0x22d3ee, MAT_GLOW);
      }
    }
  });
  addBone(bone, 'tail_0', 'segment_0', [0, 19, -17], [28, 14, 18], [14, 7, 14], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 1; dz += 1) {
      const t = (1 - dz) / 11;
      const r = Math.max(1, Math.round(3.5 * (1 - t * 0.75)));
      const finSpan = Math.max(1, Math.round(11 * (1 - t)));
      g.ellipsoid(ax, ay, az + dz, r, r, 1.2, squidIndigo);
      g.box(ax - finSpan, ay, az + dz, ax + finSpan, ay + 1, az + dz, squidFin);
    }
  });

  // Head: cephalopod head collar with large luminous pale-gold eyes (zGlobal = +14..+23)
  addBone(bone, 'head', 'torso', [0, 17, 14], [20, 16, 16], [10, 8, 3], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az + 4, 5.5, 5, 5, squidSapphire);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 5, ay + 1, az + 4, 2, 2.5, 2.5, 0xfef08a, MAT_GLOW);
      g.set(ax + s * 6, ay + 1, az + 4, squidIndigo);
    }
  });

  // Jaw: upper dorsal arm pair arching upward to yGlobal = 30 (ensuring spanY >= 30!)
  addBone(bone, 'jaw', 'head', [0, 19, 21], [18, 18, 22], [9, 4, 3], (g, ax, ay, az) => {
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 2, ay, az], [ax + s * 4, ay + 7, az + 8], [ax + s * 3, ay + 11, az + 15]], squidSapphire, 1);
      g.set(ax + s * 3, ay + 11, az + 15, 0x22d3ee, MAT_GLOW);
    }
  });

  // Arm_L & Arm_R: lateral & ventral 6 sucker-lined arms fanning outward and downward to yGlobal = 2!
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'head', [s * 4, 16, 21], [18, 22, 24], [s < 0 ? 13 : 4, 16, 3], (g, ax, ay, az) => {
      strand(g, [[ax, ay + 1, az], [ax + s * 6, ay + 2, az + 9], [ax + s * 8, ay + 5, az + 16]], squidSapphire, 1);
      strand(g, [[ax, ay, az], [ax + s * 5, ay - 6, az + 10], [ax + s * 4, ay - 13, az + 16]], squidPale, 1);
      strand(g, [[ax - s, ay - 1, az], [ax + s * 2, ay - 9, az + 8], [ax + s, ay - 14, az + 13]], squidPale, 1);
    });
  }

  // Leg_L & Leg_R: two extra-long sweeping raptorial feeding tentacles with glowing cyan clubs!
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'leg_L' : 'leg_R', 'head', [s * 3, 15, 21], [20, 18, 34], [s < 0 ? 14 : 5, 10, 3], (g, ax, ay, az) => {
      strand(
        g,
        [
          [ax, ay, az],
          [ax + s * 5, ay - 3, az + 12],
          [ax + s * 7, ay + 2, az + 22],
          [ax + s * 4, ay + 4, az + 27],
        ],
        squidFin,
        1
      );
      g.ellipsoid(ax + s * 4, ay + 4, az + 27, 2, 2.5, 3, 0x22d3ee, MAT_GLOW);
    });
  }

  return finalizeRig(complete);
}

// 12. 深海比目鱼 (c7_life_deepsea_flat_flounder, `serpentine_aquatic`, 10 bones, 38-deg banked undulating glide!)
function buildDeepseaFlatFlounder(id, ctx) {
  const vs = 0.0072;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const amp = clip === 'swim' ? 1.6 : clip === 'run' ? 1.3 : 0.65;
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.z += n.side * 0.24 * amp * Math.sin(t * 5.5 + n.side);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Helper stamping a 38-deg banked oval flatfish cross-section:
  // Along lateral parameter u in [-halfSpan..+halfSpan], dx = round(u * 0.78), dy = round(u * 0.62 + waveY)
  // Upper surface (+normal) has sand-brown/orange leopard rosettes; lower blind surface (-normal) is snow-white!
  const stampBankedSlice = (g, ax, ay, az, dz, halfSpan, waveY) => {
    for (let u = -halfSpan; u <= halfSpan; u += 1) {
      const dx = Math.round(u * 0.78);
      const dy = Math.round(u * 0.62 + waveY);
      const thick = Math.max(1, Math.round(3.2 * (1 - Math.pow(u / Math.max(1, halfSpan), 2))));
      for (let n = -thick; n <= thick; n += 1) {
        const px = ax + dx - Math.round(n * 0.45);
        const py = ay + dy + Math.round(n * 0.85);
        let col = snowBelly;
        if (n >= 0) {
          const spotDist = Math.hypot((u % 9) - 4, (dz % 9) - 4);
          col = spotDist < 1.6 ? flounderOrange : spotDist < 3.1 ? flounderUmber : flounderSand;
        }
        g.set(px, py, az + dz, col(px, py, az + dz));
      }
    }
  };

  // Torso: wide banked oval flatfish disc (zGlobal = -6..+14, spans ~30 cells in Y!)
  addBone(bone, 'torso', 'root', [0, 17, 4], [42, 34, 26], [21, 17, 12], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 10; dz += 1) {
      const u = (dz + 10) / 20;
      const halfSpan = Math.round(10 + 7 * Math.sin(u * Math.PI));
      const waveY = Math.sin(dz * 0.25) * 2;
      stampBankedSlice(g, ax, ay, az, dz, halfSpan, waveY);
    }
  });

  // Head: asymmetric flatfish head with BOTH eyes migrated side-by-side onto uppereyed side!
  addBone(bone, 'head', 'torso', [0, 18, 14], [30, 26, 20], [15, 13, 3], (g, ax, ay, az) => {
    for (let dz = -1; dz <= 12; dz += 1) {
      const t = (dz + 1) / 13;
      const halfSpan = Math.max(3, Math.round(11 * (1 - Math.pow(t, 1.35) * 0.75)));
      stampBankedSlice(g, ax, ay, az, dz, halfSpan, 1);
    }
    // Both bulging golden-rimmed eyes side-by-side on the upper eyed face!
    g.ellipsoid(ax + 1, ay + 5, az + 6, 1.6, 1.8, 1.8, 0xfacc15, MAT_GLOW);
    g.set(ax + 1, ay + 6, az + 6, wroughtIron);
    g.ellipsoid(ax + 5, ay + 7, az + 5, 1.6, 1.8, 1.8, 0xfacc15, MAT_GLOW);
    g.set(ax + 5, ay + 8, az + 5, wroughtIron);
  });

  // Jaw: asymmetric wry mouth
  addBone(bone, 'jaw', 'head', [2, 18, 22], [16, 14, 12], [8, 7, 3], (g, ax, ay, az) => {
    strand(g, [[ax - 3, ay - 2, az], [ax + 2, ay + 2, az + 5]], snowBelly, 2);
  });

  // Arm_L (lower-left anal marginal fin ribbon dipping to yGlobal = 1) & Arm_R (upper-right dorsal fin crest rising to yGlobal = 32!)
  addBone(bone, 'arm_L', 'torso', [-11, 8, 4], [18, 16, 26], [12, 11, 13], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 10; dz += 1) {
      const w = Math.max(2, Math.round(6 * Math.sin(((dz + 10) / 20) * Math.PI)));
      strand(g, [[ax, ay, az + dz], [ax - w, ay - w, az + dz]], dz % 2 === 0 ? flounderSand : snowBelly, 0);
    }
  });
  addBone(bone, 'arm_R', 'torso', [11, 25, 4], [18, 16, 26], [5, 4, 13], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 10; dz += 1) {
      const w = Math.max(2, Math.round(6 * Math.sin(((dz + 10) / 20) * Math.PI)));
      strand(g, [[ax, ay, az + dz], [ax + w, ay + w, az + dz]], dz % 2 === 0 ? flounderUmber : flounderOrange, 0);
    }
  });

  // Eyed-side upright pectoral fin (leg_R) & blind-side pectoral fin (leg_L)
  addBone(bone, 'leg_R', 'torso', [-1, 20, 9], [14, 14, 14], [7, 4, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 3, ay + 6, az - 4]], flounderOrange, 1);
  });
  addBone(bone, 'leg_L', 'torso', [2, 15, 9], [14, 14, 14], [7, 9, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 2, ay - 5, az - 4]], snowBelly, 1);
  });

  // Posterior banked disc segment_0 -> tail_0 -> rounded fan caudal fin tail_1
  addBone(bone, 'segment_0', 'torso', [0, 16, -6], [34, 28, 18], [17, 14, 13], (g, ax, ay, az) => {
    for (let dz = -11; dz <= 1; dz += 1) {
      const t = (1 - dz) / 12;
      const halfSpan = Math.max(4, Math.round(12 * (1 - t * 0.55)));
      stampBankedSlice(g, ax, ay, az, dz, halfSpan, -t * 1.5);
    }
  });
  addBone(bone, 'tail_0', 'segment_0', [0, 15, -17], [20, 18, 14], [10, 9, 10], (g, ax, ay, az) => {
    for (let dz = -7; dz <= 1; dz += 1) {
      stampBankedSlice(g, ax, ay, az, dz, 4, 0);
    }
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 15, -24], [26, 22, 18], [13, 11, 14], (g, ax, ay, az) => {
    for (let dz = 0; dz <= 11; dz += 1) {
      const spread = 3 + Math.round((dz / 11) * 6);
      for (let u = -spread; u <= spread; u += 1) {
        const px = ax + Math.round(u * 0.78);
        const py = ay + Math.round(u * 0.62);
        g.box(px, py, az - dz, px, py + 1, az - dz, Math.abs(u) % 2 === 0 ? flounderUmber : flounderSand);
      }
    }
  });

  return finalizeRig(complete);
}

/* ==========================================================================
 * GROUP B: 6 SPRING CROPLANDS, SWEET CHERRY TREE & TEA BUSH (`05_SKILL`)
 * ========================================================================== */

/**
 * 13. 春播金麦畦 (c7_life_spring_gold_wheat_plot, vs = 0.026m, ~2.4m x 1.35m x 2.1m)
 * Moist dark-loam field with clay bunds & irrigation furrow, 5 dense rows of green-to-gold
 * bearded spring wheat ears swaying in a wave, plus corner bird-scaring straw pinwheel stake.
 */
function buildSpringGoldWheatPlot(id, ctx) {
  const g = grid(96, 56, 84, 0.026);

  // Dark loam terraced field base, clay perimeter bunds & glistening front irrigation channel
  g.box(3, 0, 3, 92, 6, 80, darkLoam);
  g.box(2, 0, 2, 93, 8, 6, clayBund);
  g.box(2, 0, 77, 93, 8, 81, clayBund);
  g.box(2, 0, 2, 6, 8, 81, clayBund);
  g.box(89, 0, 2, 93, 8, 81, clayBund);
  g.box(8, 5, 71, 87, 6, 75, springWater);

  // Five ploughed soil ridges & dense swaying green-culm to golden-bearded-ear wheat waves
  const rowZs = [14, 26, 38, 50, 62];
  for (const rz of rowZs) {
    g.box(8, 6, rz - 4, 87, 10, rz + 4, moistFurrow);
    for (let wx = 11; wx <= 83; wx += 4) {
      const swayX = Math.round(Math.sin(wx * 0.11 + rz * 0.09) * 3) + 2;
      const swayZ = Math.round(Math.cos(wx * 0.09) * 2);
      const earTop = 37 + Math.round(Math.sin(wx * 0.14 + rz * 0.12) * 5);
      // Lower green-gold wheat culm + flag leaf
      strand(g, [[wx, 9, rz], [wx + Math.round(swayX * 0.5), 24, rz + swayZ]], wheatCulm, 1);
      strand(g, [[wx + 1, 18, rz], [wx + 5, 22, rz + 3]], sproutLime, 0);
      // Plump nodding golden wheat spike & golden awns (麦芒)
      strand(
        g,
        [
          [wx + Math.round(swayX * 0.5), 24, rz + swayZ],
          [wx + swayX, earTop, rz + swayZ + 1],
        ],
        wheatGold,
        1
      );
      strand(g, [[wx + swayX, earTop, rz + swayZ + 1], [wx + swayX + 2, earTop + 4, rz + swayZ + 2]], wheatBeard, 0);
    }
  }

  // Field-corner wooden stake with straw & red-ribbon bird-scaring pinwheel windmill (y up to 52!)
  g.box(80, 7, 64, 83, 45, 67, oakTimber);
  g.box(80, 41, 67, 83, 44, 71, pineSign);
  for (const [dx, dy] of [[7, 6], [-7, -6], [-6, 7], [6, -7]]) {
    strand(g, [[81, 43, 71], [81 + dx, 43 + dy, 72]], dy > 0 ? breamCrimson : strawMulch, 1);
  }

  return finalizeFlora(id, g, ctx);
}

/**
 * 14. 脆嫩白萝卜 (c7_life_crisp_white_radish, vs = 0.022m, ~2.1m x 1.15m x 1.75m, spanY >= 48)
 * High-hilled black-soil vegetable ridges with half-emerged plump snow-white green-crowned
 * daikon radishes, tall lush pinnate emerald leaf plumes & corner harvest bamboo basket.
 */
function buildCrispWhiteRadish(id, ctx) {
  const g = grid(98, 56, 82, 0.022);

  // Dark humus garden bed & three high-mounded soil ridges
  g.box(3, 0, 3, 94, 6, 78, darkLoam);
  const ridgeZs = [18, 41, 64];
  for (const rz of ridgeZs) {
    g.box(7, 6, rz - 7, 90, 11, rz + 7, moistFurrow);
    g.box(9, 11, rz - 5, 88, 14, rz + 5, darkLoam);
  }

  // Nine plump snow-white green-shouldered daikon radishes bursting above the soil with tall leaf rosettes!
  const spots = [
    [20, 18], [48, 18], [76, 18],
    [26, 41], [56, 41], [80, 41],
    [20, 64], [48, 64],
  ];
  for (const [rx, rz] of spots) {
    // Half-exposed white radish root body + pale-jade crown shoulder
    lathe(g, rx, rz, [[11, 5.5], [17, 6.5], [22, 6], [25, 4.5]], radishWhite);
    lathe(g, rx, rz, [[22, 6.1], [25, 4.8]], radishCrown);
    // Fountain of 8 arching scalloped pinnate emerald radish leaves rising to y=47!
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 + (rx % 3) * 0.2;
      const tipR = 10 + (k % 2) * 3;
      const peakY = 42 + (k % 3) * 3;
      const mx = rx + Math.round(tipR * 0.55 * Math.cos(a));
      const mz = rz + Math.round(tipR * 0.55 * Math.sin(a));
      const tx = rx + Math.round(tipR * Math.cos(a));
      const tz = rz + Math.round(tipR * Math.sin(a));
      strand(g, [[rx, 25, rz], [mx, peakY, mz], [tx, peakY - 5, tz]], k % 2 === 0 ? lushEmerald : sproutLime, 2);
    }
  }

  // Woven bamboo harvest basket resting atop front-right ridge brimming with pulled white radishes (y up to 52!)
  lathe(g, 75, 63, [[14, 9], [24, 11.5], [32, 12]], wickerBasket);
  strand(g, [[64, 32, 63], [75, 48, 63], [86, 32, 63]], greenBamboo, 1);
  // Pulled white radishes & leafy tops angled inside harvest basket
  strand(g, [[71, 28, 61], [68, 39, 58]], radishWhite, 3);
  strand(g, [[68, 39, 58], [64, 51, 55]], lushEmerald, 2);
  strand(g, [[78, 28, 65], [82, 38, 67]], radishWhite, 3);
  strand(g, [[82, 38, 67], [86, 49, 70]], sproutLime, 2);

  return finalizeFlora(id, g, ctx);
}

/**
 * 15. 紫花豌豆架 (c7_life_purple_pea_trellis, vs = 0.026m, ~2.3m x 1.85m x 1.55m)
 * Twin-ridge dark soil bed mounted with lashed A-frame green-bamboo diagonal lattice trellis,
 * entwined with climbing pea tendrils, purple-and-white butterfly blossoms & plump green pods.
 */
function buildPurplePeaTrellis(id, ctx) {
  const g = grid(92, 74, 64, 0.026);

  // Twin-ridge dark garden bed
  g.box(3, 0, 4, 88, 6, 59, darkLoam);
  g.box(7, 6, 11, 84, 11, 25, moistFurrow);
  g.box(7, 6, 38, 84, 11, 52, moistFurrow);

  // A-frame green-bamboo trellis legs, diagonal lattice poles & top ridge pole (y up to 70)
  const legXs = [14, 34, 56, 76];
  for (const lx of legXs) {
    strand(g, [[lx, 9, 16], [lx, 67, 31]], greenBamboo, 1);
    strand(g, [[lx, 9, 46], [lx, 67, 31]], greenBamboo, 1);
    // Hemp lashings at apex
    g.box(lx - 2, 64, 29, lx + 2, 68, 33, wickerBasket);
  }
  // Top ridge bamboo pole & two tiers of horizontal cross-poles on both sloped faces
  g.box(10, 66, 30, 81, 69, 32, greenBamboo);
  for (const [hy, dz] of [[28, 11], [47, 6]]) {
    g.box(10, hy, 31 - dz, 81, hy + 2, 32 - dz, greenBamboo);
    g.box(10, hy, 30 + dz, 81, hy + 2, 31 + dz, greenBamboo);
  }

  // Climbing emerald pea vines, purple-lavender butterfly blossoms & hanging plump green pea pods!
  for (let vx = 16; vx <= 74; vx += 7) {
    for (const side of [-1, 1]) {
      const zBase = 31 + side * 14;
      strand(
        g,
        [
          [vx, 11, zBase],
          [vx + 2, 30, 31 + side * 10],
          [vx - 1, 49, 31 + side * 5],
          [vx + 1, 65, 31 + side * 1],
        ],
        lushEmerald,
        2
      );
      // Butterfly purple-and-white blossoms along mid/upper trellis
      const bz = 31 + side * 8;
      g.ellipsoid(vx + 2, 38 + (vx % 3) * 4, bz, 2.5, 2, 2.5, peaPurple);
      g.set(vx + 2, 39 + (vx % 3) * 4, bz + side * 2, peaLavender);
      g.ellipsoid(vx - 1, 56, 31 + side * 4, 2.5, 2, 2, peaLavender);

      // Plump curved bright-green sweet pea pods hanging beneath cross-bars
      const pz = 31 + side * 11;
      strand(g, [[vx, 28, pz], [vx + 1, 21, pz + side], [vx + 2, 18, pz]], peaPod, 1);
      strand(g, [[vx + 3, 46, 31 + side * 6], [vx + 4, 39, 31 + side * 7]], peaPod, 1);
    }
  }

  // Wooden garden bucket & coiled bast twine at front-right corner
  lathe(g, 80, 48, [[6, 5], [15, 6]], oakTimber);
  lathe(g, 80, 48, [[13, 4.8], [14, 4.8]], springWater);

  return finalizeFlora(id, g, ctx);
}

/**
 * 16. 红颜草莓垄 (c7_life_ruby_strawberry_ridge, vs = 0.022m, ~2.2m x 1.15m x 1.75m, spanY >= 48)
 * Two-tier dry-laid bluestone raised strawberry planter bed mulched with golden wheat straw,
 * lush trifoliate foliage, white blossoms, drooping ruby strawberries, wooden cultivar sign & basket.
 */
function buildRubyStrawberryRidge(id, ctx) {
  const g = grid(102, 56, 82, 0.022);

  // Tier 1: dry-laid bluestone perimeter kerb & golden straw-mulched lower strawberry bed
  g.box(4, 0, 4, 97, 11, 77, bluestoneKerb);
  g.box(7, 9, 7, 94, 13, 74, darkLoam);
  g.box(7, 13, 7, 94, 15, 74, strawMulch);

  // Tier 2: stepped upper bluestone raised strawberry terrace (z = 9..46, y = 14..28)
  g.box(10, 14, 9, 91, 26, 46, bluestoneKerb);
  g.box(13, 24, 12, 88, 28, 43, darkLoam);
  g.box(13, 28, 12, 88, 30, 43, strawMulch);

  // Lush strawberry crowns on both upper & lower golden-straw terraces with white flowers & drooping ruby berries!
  const plants = [
    // Upper terrace (baseY = 30)
    [24, 30, 26], [44, 30, 24], [64, 30, 27],
    [32, 30, 38], [54, 30, 39],
    // Lower front terrace (baseY = 15)
    [20, 15, 58], [38, 15, 61], [58, 15, 58], [78, 15, 60],
  ];
  for (const [px, py, pz] of plants) {
    g.ellipsoid(px, py + 5, pz, 8, 5, 7, deepFoliage);
    g.ellipsoid(px - 2, py + 8, pz + 1, 6, 4, 6, lushEmerald);
    // Five-petal white strawberry blossom with golden center
    g.ellipsoid(px + 2, py + 11, pz - 1, 2.5, 1.5, 2.5, whitePetal);
    g.set(px + 2, py + 12, pz - 1, wheatGold);
    // Plump seed-speckled ruby strawberries drooping over the golden straw & stone kerb
    for (const [bx, bz] of [[px - 5, pz + 6], [px + 4, pz + 6], [px, pz + 8]]) {
      strand(g, [[px, py + 6, pz + 2], [bx, py + 3, bz]], sproutLime, 0);
      g.ellipsoid(bx, py + 2, bz, 2.5, 3, 2.5, (x, y, z) => ((x + y + z) % 4 === 0 ? berrySeed(x, y, z) : rubyBerry(x, y, z)));
    }
  }

  // Wooden cultivar stake-sign & brimming willow strawberry-picking basket on upper-right terrace (y up to 53!)
  g.box(78, 29, 18, 81, 49, 21, oakTimber);
  g.box(72, 43, 17, 87, 52, 22, pineSign);
  g.box(74, 45, 22, 85, 50, 23, rubyBerry);

  lathe(g, 79, 35, [[30, 6], [37, 7.5]], wickerBasket);
  strand(g, [[72, 37, 35], [79, 46, 35], [86, 37, 35]], oakTimber, 1);
  for (const [sx, sz] of [[77, 34], [81, 35], [79, 37]]) {
    g.ellipsoid(sx, 39, sz, 2.5, 2.5, 2.5, rubyBerry);
  }

  return finalizeFlora(id, g, ctx);
}

/**
 * 17. 早春甜樱树 (c7_life_early_sweet_cherry_tree, vs = 0.032m, ~3.5m x 4.15m x 3.45m)
 * Enforces POLE_TREE gate (`y >= 2.5m` AND `min(w, d) >= 0.6 * y`):
 * Mossy stone-rimmed orchard mound, crooked forked purple-brown cherry trunk, multi-tier sky-lit
 * spring-green broad-leaf canopy hung with abundant twin-stem agate-red sweet cherry clusters,
 * leaning wooden orchard ladder & harvest fruit basket!
 */
function buildEarlySweetCherryTree(id, ctx) {
  const g = grid(116, 134, 114, 0.032);
  const cx = 58;
  const cz = 57;

  // Moss-covered orchard grass mound bordered with fieldstones
  lathe(g, cx, cz, [[0, 38], [5, 35], [9, 28]], darkLoam);
  lathe(g, cx, cz, [[7, 29], [10, 24]], lushEmerald);
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    g.ellipsoid(cx + Math.round(35 * Math.cos(a)), 3, cz + Math.round(35 * Math.sin(a)), 5, 3.5, 5, bluestoneKerb);
  }

  // Radiating buttress roots & crooked multi-bend lenticel-banded cherry trunk
  for (let i = 0; i < 7; i += 1) {
    const a = i * 0.9;
    strand(
      g,
      [
        [cx + Math.round(23 * Math.cos(a)), 7, cz + Math.round(23 * Math.sin(a))],
        [cx + Math.round(11 * Math.cos(a)), 13, cz + Math.round(11 * Math.sin(a))],
        [cx, 24, cz],
      ],
      cherryBark,
      3
    );
  }
  // Two-bend gnarled main trunk rising from (cx, 9, cz) -> (cx-5, 32, cz+3) -> (cx+3, 56, cz-2)
  strand(g, [[cx, 9, cz], [cx - 5, 32, cz + 3], [cx + 3, 56, cz - 2]], cherryBark, 6);

  // Nine wide-spreading main boughs + layered sunlit emerald leaf sub-crowns + hanging ruby cherry pairs!
  // Radii reach +-52 voxels -> w & d ~ 108 voxels = 3.46m >= 0.83 * 4.13m (well above 0.6 * y!)
  const boughs = [
    [38, 0, 82, 16, 8],
    [-38, 4, 80, 16, 8],
    [4, 38, 84, 16, 8],
    [-4, -37, 81, 16, 8],
    [29, 28, 94, 15, 7],
    [-30, 27, 92, 15, 7],
    [28, -28, 93, 15, 7],
    [-28, -27, 95, 15, 7],
    [2, 3, 114, 18, 10],
  ];
  for (let i = 0; i < boughs.length; i += 1) {
    const [dx, dz, ty, rxC, ryC] = boughs[i];
    const mx = cx + Math.round(dx * 0.55);
    const mz = cz + Math.round(dz * 0.55);
    const tx = cx + dx;
    const tz = cz + dz;
    strand(g, [[cx + 1, 50 + (i % 3) * 3, cz], [mx, ty - 16, mz], [tx, ty - 3, tz]], cherryBark, 3);

    // Three overlapping sky-lit foliage sub-clusters per bough
    for (const [ox, oy, oz, sScale] of [[0, 0, 0, 1.0], [dx > 0 ? 6 : -6, 5, 4, 0.78], [-3, 8, dz > 0 ? 5 : -5, 0.72]]) {
      const lx = tx + ox;
      const ly = ty + oy;
      const lz = tz + oz;
      g.ellipsoid(
        lx,
        ly,
        lz,
        Math.round(rxC * sScale),
        Math.round(ryC * sScale),
        Math.round(rxC * sScale),
        (x, y, z) => (y > ly + 2 ? sproutLime(x, y, z) : y < ly - 2 ? deepFoliage(x, y, z) : lushEmerald(x, y, z))
      );
    }

    // Twin-stem hanging clusters of glossy agate-red sweet cherries beneath each bough crown!
    for (const cShift of [-5, 5]) {
      const fx = tx + cShift;
      const fz = tz + (i % 2 === 0 ? 4 : -4);
      const fy = ty - ryC;
      strand(g, [[fx, fy + 4, fz], [fx - 2, fy - 2, fz]], sproutLime, 0);
      strand(g, [[fx, fy + 4, fz], [fx + 2, fy - 3, fz + 1]], sproutLime, 0);
      g.ellipsoid(fx - 2, fy - 3, fz, 2.2, 2.2, 2.2, cherryBright);
      g.ellipsoid(fx + 2, fy - 4, fz + 1, 2.2, 2.2, 2.2, cherryAgate);
    }
  }

  // Rustic wooden orchard picking ladder leaning from front-left mound up into lower cherry bough
  for (const s of [-3, 3]) {
    strand(g, [[cx - 24 + s, 7, cz + 26], [cx - 14 + s, 66, cz + 12]], oakTimber, 1);
  }
  for (let step = 0; step < 6; step += 1) {
    const t = (step + 1) / 7;
    const ry = Math.round(7 + t * 59);
    const rz = Math.round(26 - t * 14);
    const rxMid = Math.round(cx - 24 + t * 10);
    g.box(rxMid - 3, ry, rz - 1, rxMid + 3, ry + 1, rz + 1, pineSign);
  }

  // Woven orchard harvest basket brimming with bright red sweet cherries at base of trunk
  lathe(g, cx + 19, cz + 18, [[8, 6], [16, 8], [19, 8.5]], wickerBasket);
  lathe(g, cx + 19, cz + 18, [[18, 7], [22, 5]], cherryBright);

  return finalizeFlora(id, g, ctx);
}

/**
 * 18. 嫩芽绿茶丛 (c7_life_tender_green_tea_bush, vs = 0.024m, ~2.2m x 1.35m x 1.85m)
 * Gently sloped red-sandstone retaining hillside tea terrace, three organically merged pruned
 * perennial tea-bush domes with dark mature foliage topped by chartreuse spring tea buds,
 * plus tilted bamboo tea-plucking basket.
 */
function buildTenderGreenTeaBush(id, ctx) {
  const g = grid(96, 60, 82, 0.024);

  // Sloped hillside tea-garden terrace retained by dressed red-sandstone toe wall (rises toward -Z)
  for (let z = 5; z <= 76; z += 1) {
    const slopeH = 7 + Math.round(((76 - z) / 71) * 10);
    g.box(4, 0, z, 91, slopeH, z, z > 69 ? redSandstone : darkLoam);
    if (z <= 69) {
      g.box(6, slopeH, z, 89, slopeH + 1, z, moistFurrow);
    }
  }
  // Red-sandstone stepped side kerbs
  for (const sx of [4, 88]) {
    g.box(sx, 0, 5, sx + 3, 14, 76, redSandstone);
  }

  // Three organically merged pruned perennial tea-bush hedge domes across the sloped terrace
  const bushes = [
    // [cx, cz, baseY, rx, ry, rz]
    [32, 26, 15, 22, 18, 15],
    [63, 27, 15, 21, 19, 15],
    [46, 51, 11, 28, 17, 14],
  ];
  for (const [bx, bz, by, rx, ry, rz] of bushes) {
    // Gnarled woody perennial tea stems gripping terrace soil
    for (const ox of [-10, 0, 10]) {
      strand(g, [[bx + ox, by - 2, bz], [bx + Math.round(ox * 1.2), by + 10, bz]], oakTimber, 2);
    }
    // Rounded pruned hedge crown: deep-jade mature underside -> emerald mid -> chartreuse "one-bud-two-leaf" top shoots!
    g.ellipsoid(bx, by + 13, bz, rx, ry, rz, (x, y, z) => {
      const relY = y - (by + 13);
      if (relY > ry * 0.45) {
        return (x * 3 + z * 5) % 9 === 0 ? whitePetal(x, y, z) : tenderTea(x, y, z);
      }
      if (relY > 0) return sproutLime(x, y, z);
      if (relY > -ry * 0.35) return lushEmerald(x, y, z);
      return deepFoliage(x, y, z);
    });
    // Upright tender chartreuse spring tea shoots sprouting across crown crest
    for (let sx = bx - rx + 6; sx <= bx + rx - 6; sx += 6) {
      for (let sz = bz - rz + 5; sz <= bz + rz - 5; sz += 6) {
        if (Math.hypot((sx - bx) / rx, (sz - bz) / rz) <= 0.78) {
          g.box(sx, by + 13 + ry - 2, sz, sx + 1, by + 13 + ry + 3, sz, tenderTea);
        }
      }
    }
  }

  // Woven bamboo tea-plucking basket (竹茶箕) heaped with fresh spring tea tips on upper-right terrace (y up to 56!)
  lathe(g, 79, 18, [[16, 8], [26, 10.5], [34, 11]], wickerBasket);
  strand(g, [[68, 34, 18], [79, 55, 18], [90, 34, 18]], greenBamboo, 1);
  lathe(g, 79, 18, [[32, 9], [37, 6.5]], tenderTea);

  return finalizeFlora(id, g, ctx);
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (18 ASSETS -> 36/54 CUMULATIVE V3)
 * ========================================================================== */

export const PART2_SLOW_LIFE_SPECS = Object.freeze({
  // A. 12 Marine & Subterranean Articulated Aquatic Fauna
  c7_life_silverbelly_sea_bass: {
    build: buildSilverbellySeaBass,
    vs: 0.0076,
    span: [33, 38, 73],
  },
  c7_life_blueback_mackerel: {
    build: buildBluebackMackerel,
    vs: 0.0068,
    span: [33, 37, 73],
  },
  c7_life_goldfin_sea_bream: {
    build: buildGoldfinSeaBream,
    vs: 0.0074,
    span: [33, 44, 73],
  },
  c7_life_redshell_sea_prawn: {
    build: buildRedshellSeaPrawn,
    vs: 0.0064,
    span: [21, 34, 60],
  },
  c7_life_mottled_swimming_crab: {
    build: buildMottledSwimmingCrab,
    vs: 0.0068,
    span: [55, 35, 46],
  },
  c7_life_thickmeat_sea_scallop: {
    build: buildThickmeatSeaScallop,
    vs: 0.0065,
    span: [35, 35, 29],
  },
  c7_life_blind_cave_whitefish: {
    build: buildBlindCaveWhitefish,
    vs: 0.006,
    span: [31, 39, 77],
  },
  c7_life_coldspring_taimen: {
    build: buildColdspringTaimen,
    vs: 0.0092,
    span: [33, 38, 73],
  },
  c7_life_deeppool_snakehead: {
    build: buildDeeppoolSnakehead,
    vs: 0.0082,
    span: [35, 34, 73],
  },
  c7_life_cavern_glass_shrimp: {
    build: buildCavernGlassShrimp,
    vs: 0.0058,
    span: [21, 34, 60],
  },
  c7_life_glow_coldwater_squid: {
    build: buildGlowColdwaterSquid,
    vs: 0.0066,
    span: [29, 31, 80],
  },
  c7_life_deepsea_flat_flounder: {
    build: buildDeepseaFlatFlounder,
    vs: 0.0072,
    span: [35, 30, 65],
  },

  // B. 6 Spring Croplands, Sweet Cherry Orchard Tree & Tea Bush
  c7_life_spring_gold_wheat_plot: {
    build: buildSpringGoldWheatPlot,
    vs: 0.026,
    span: [92, 52, 80],
  },
  c7_life_crisp_white_radish: {
    build: buildCrispWhiteRadish,
    vs: 0.022,
    span: [92, 54, 76],
  },
  c7_life_purple_pea_trellis: {
    build: buildPurplePeaTrellis,
    vs: 0.026,
    span: [86, 70, 56],
  },
  c7_life_ruby_strawberry_ridge: {
    build: buildRubyStrawberryRidge,
    vs: 0.022,
    span: [94, 53, 74],
  },
  c7_life_early_sweet_cherry_tree: {
    build: buildEarlySweetCherryTree,
    vs: 0.032,
    span: [113, 130, 110],
  },
  c7_life_tender_green_tea_bush: {
    build: buildTenderGreenTeaBush,
    vs: 0.024,
    span: [88, 57, 72],
  },
});

export function upgradeSlowLifePart2Entry(entry) {
  const cfg = PART2_SLOW_LIFE_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
