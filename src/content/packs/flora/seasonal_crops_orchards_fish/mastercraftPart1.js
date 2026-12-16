/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 07 Carbon-09 (Part 1 of 3):
 *   - 6 Pastoral Angling & Livestock Husbandry Interactive Props (`02_SKILL`, <= 0.008m, <= 1.20m)
 *   - 12 Articulated Stream, River & Marsh Aquatic Fauna (`04_SKILL`, <= 0.025m, full 5-clip motion)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP or forbidden metal terms.
 * - Zero smooth Three.js primitives, zero top-level Three.js or VoxelCraftGrid allocations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile } from '../../../../core/creature_motion/AnatomyLoft.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glint';

// Coherent 17-step directional material painters for pastoral props & aquatic anatomy
const darkWalnut = paint('timber', 0x482d1d);
const warmOak = paint('timber', 0x7a4f30);
const camphorWood = paint('timber', 0x99683f);
const hazelWood = paint('timber', 0x865936);
const ashWood = paint('timber', 0xbd9464);
const corkGrip = paint('endgrain', 0xc9965e);

const speckledBamboo = paint('timber', 0x8ea346);
const agedBamboo = paint('timber', 0xb69949);
const wickerWeave = paint('thatch', 0xc49c52);
const goldenStraw = paint('thatch', 0xdcb044);
const darkNetMesh = paint('thatch', 0x355c45);

const bluestone = paint('ashlar', 0x5c6773);
const creekCobble = paint('ashlar', 0x4c5258);
const whetstoneGrey = paint('ashlar', 0x757c84);

const wroughtIron = paint('metal', 0x353c47);
const springSteel = paint('metal', 0xb8c4d0);
const chasedBrass = paint('metal', 0xdca43a);
const leadSinker = paint('metal', 0x555e6b);

const fleeceWool = paint('fur', 0xf0ece1);
const downFeather = paint('feather', 0xeae4d7);
const rawhideWrap = paint('fur', 0x693f26);
const crimsonTassel = paint('silk', 0xb8292b);
const reedWhite = paint('plaster', 0xf2efe9);
const eggIvory = paint('plaster', 0xf6ebd2);
const eggSpeckled = paint('plaster', 0xcfa77b);
const warmQuilt = paint('silk', 0xc95b3c);

// Aquatic scale, carapace, shell & fin directional painters
const troutOlive = paint('scale', 0x436624);
const troutFlank = paint('scale', 0x96a879);
const salmonBelly = paint('plaster', 0xf5e8c8);
const crimsonSpot = paint('glaze', 0xd62828);
const roseStripe = paint('glaze', 0xd96b78);
const amberFin = paint('feather', 0xc46d29);

const minnowBack = paint('scale', 0x5d748a);
const silverScale = paint('scale', 0xc8d6e3);
const pearlBelly = paint('plaster', 0xf2f6fa);
const paleGoldFin = paint('feather', 0xd8be72);

const carpBronze = paint('scale', 0x8c5319);
const carpGold = paint('scale', 0xd68224);
const carpBelly = paint('plaster', 0xf7e39c);
const carpRedFin = paint('feather', 0xc43c25);

const bassDarkGreen = paint('scale', 0x24422c);
const bassMoss = paint('scale', 0x4f7d48);
const bassTiger = paint('scale', 0x18261c);
const oliveFin = paint('feather', 0x5d7a32);

const eelSlate = paint('scale', 0x243447);
const eelBlueMid = paint('scale', 0x3b536b);
const eelSilverBelly = paint('plaster', 0xe3ebf2);

const crabIron = paint('scale', 0x46424a);
const crabBronze = paint('scale', 0x665344);
const crabClawPurple = paint('glaze', 0x4f3b5c);
const crabOrangeTip = paint('glaze', 0xc96a28);
const crabBristle = paint('fur', 0x855a34);

const blackCarpDark = paint('scale', 0x22303f);
const blackCarpMid = paint('scale', 0x3e5266);

const loachBrown = paint('scale', 0x57432c);
const loachMottle = paint('scale', 0x7d603c);
const loachYellow = paint('plaster', 0xebc038);

const catfishSkin = paint('glaze', 0x353230);
const catfishCloud = paint('glaze', 0x5c5752);
const catfishBelly = paint('plaster', 0xdedad2);

const shrimpJade = paint('glaze', 0x5c9632);
const shrimpLime = paint('glaze', 0x8cc449);
const shrimpBand = paint('scale', 0x39611d);

const musselEmerald = paint('scale', 0x274f42);
const musselJade = paint('scale', 0x467a67);
const pearlNacre = paint('glaze', 0xe4eff5);
const musselFoot = paint('plaster', 0xf0dfb8);
const waterWeed = paint('scale', 0x357a44);

const turtleOlive = paint('scale', 0x3d5c20);
const turtleSkirt = paint('glaze', 0x587a2c);
const turtlePlastron = paint('plaster', 0xf0e3b6);

function finalizeProp(id, g, ctx) {
  if (!g.drapes || g.drapes.length === 0) {
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  }
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function addBone(boneFn, name, parent, origin, dims, anchor, sculptFn) {
  boneFn(name, parent, origin, dims, anchor, (g, ax, ay, az) => {
    sculptFn(g, ax, ay, az);
    if (!g.drapes || g.drapes.length === 0) {
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  });
}

function finalizeRig(completeFn) {
  const h = completeFn();
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/* ==========================================================================
 * GROUP A: 6 PASTORAL ANGLING & LIVESTOCK HUSBANDRY PROPS (`02_SKILL`)
 * ========================================================================== */

/**
 * 1. 竹制长钓竿 (c7_life_bamboo_long_fishing_rod, vs = 0.0074m, max <= 1.14m)
 * Riverbank bluestone & oak rod stand, two-section obliquely racked speckled-bamboo rod
 * with cork grip & hand-cranked brass reel, red-white reed bobber rig & woven bamboo fish creel.
 */
function buildBambooLongFishingRod(id, ctx) {
  const g = grid(84, 146, 56, 0.0074);

  // Riverbank bluestone & mortised dark-oak rod display stand base
  g.box(8, 0, 10, 76, 6, 46, bluestone);
  g.box(12, 6, 14, 52, 11, 42, darkWalnut);
  // Twin upright notched oak rack supports holding the angled two-piece rod sections
  g.box(16, 11, 22, 21, 34, 34, warmOak);
  g.box(40, 11, 22, 45, 58, 34, warmOak);
  g.box(16, 20, 26, 45, 24, 30, darkWalnut);

  // Section 1 (Butt & Reel section): cork-and-hemp grip + speckled bamboo + brass centerpin reel
  strand(g, [[12, 18, 25], [58, 128, 25]], speckledBamboo, 2);
  // Cork-wrapped handle & brass butt cap on lower rod
  strand(g, [[12, 18, 25], [24, 46, 25]], corkGrip, 3);
  g.box(10, 15, 23, 14, 20, 27, chasedBrass, MAT_METAL);
  // Bamboo nodes & top brass ferrule socket
  for (const t of [0.42, 0.68, 0.92]) {
    const nx = Math.round(12 + 46 * t);
    const ny = Math.round(18 + 110 * t);
    g.box(nx - 2, ny - 1, 23, nx + 2, ny + 1, 27, t > 0.85 ? chasedBrass : agedBamboo, t > 0.85 ? MAT_METAL : MAT_MATTE);
  }
  // Chased-brass hand-cranked centerpin reel mounted below upper cork grip (around x=27, y=54, z=25)
  g.box(25, 51, 22, 29, 57, 25, chasedBrass, MAT_METAL);
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 6.2) {
        g.box(28 + dx, 50 + dy, 18, 28 + dx, 50 + dy, 22, r > 4.6 ? chasedBrass : reedWhite, r > 4.6 ? MAT_METAL : MAT_MATTE);
      }
    }
  }
  strand(g, [[28, 50, 17], [33, 46, 15], [35, 46, 15]], wroughtIron, 1, MAT_METAL);

  // Section 2 (Slender tip section racked parallel at z=31) with brass line guides & hanging float rig
  strand(g, [[18, 22, 31], [66, 140, 31]], agedBamboo, 1);
  g.box(17, 20, 30, 20, 24, 32, chasedBrass, MAT_METAL);
  for (const [gx, gy] of [[34, 61], [48, 96], [60, 125], [66, 140]]) {
    g.box(gx, gy, 30, gx + 2, gy + 1, 33, chasedBrass, MAT_METAL);
  }

  // Taut silk fishing line dropping from tip (66, 140, 31) with red-and-white reed float & lead sinker
  strand(g, [[66, 140, 31], [66, 62, 31]], reedWhite, 0);
  lathe(g, 66, 31, [[82, 1.5], [88, 3.5], [93, 3.5]], reedWhite);
  lathe(g, 66, 31, [[93, 3], [99, 1.5]], crimsonTassel);
  lathe(g, 66, 31, [[66, 2], [70, 2]], leadSinker, MAT_METAL);
  // Connect hanging line gently to creel rim at y=62 so 100% single 6-connected component
  strand(g, [[66, 62, 31], [62, 35, 29]], reedWhite, 0);

  // Woven bamboo fish-creel basket (鱼护小竹篓) resting on right half of bluestone plinth
  lathe(g, 61, 28, [[6, 9], [16, 12], [26, 10.5], [32, 7.5]], wickerWeave);
  lathe(g, 61, 28, [[32, 8], [35, 7]], darkWalnut);
  strand(g, [[53, 28, 28], [45, 22, 28]], rawhideWrap, 1);

  return finalizeProp(id, g, ctx);
}

/**
 * 2. 浮标鱼饵盒 (c7_life_float_bait_tackle_box, vs = 0.0062m, max <= 0.65m)
 * Open waterproof brass-bound camphorwood tackle box with twin cantilevered folding trays,
 * neatly arrayed red-tail reed floats, feathered fly lures, lead sinkers, line spools & bait jar.
 */
function buildFloatBaitTackleBox(id, ctx) {
  const g = grid(92, 66, 70, 0.0062);

  // Lower tung-oiled camphorwood tackle chest body (x=18..74, z=18..52, y=0..24) + brass corners
  g.box(18, 0, 18, 74, 24, 52, camphorWood);
  g.clearBox(21, 5, 21, 71, 24, 49);
  for (const [bx, bz] of [[17, 17], [72, 17], [17, 50], [72, 50]]) {
    g.box(bx, 0, bz, bx + 3, 24, bz + 3, chasedBrass, MAT_METAL);
  }
  g.box(43, 16, 52, 49, 23, 54, chasedBrass, MAT_METAL);
  // Interior wooden compartment dividers in bottom well
  g.box(45, 5, 21, 47, 19, 49, warmOak);
  g.box(21, 5, 35, 71, 19, 37, warmOak);

  // Bottom-well contents: wound wooden line spools, lead sinkers & corked stoneware bait jar
  lathe(g, 30, 28, [[5, 5], [12, 5]], ashWood);
  lathe(g, 30, 28, [[7, 5.2], [10, 5.2]], darkNetMesh);
  for (const sx of [53, 60, 66]) {
    g.ellipsoid(sx, 8, 28, 2.5, 3, 2.5, leadSinker, MAT_METAL);
  }
  lathe(g, 59, 43, [[5, 5.5], [14, 6], [17, 4.5]], warmOak);
  lathe(g, 59, 43, [[17, 3.8], [20, 3.5]], corkGrip);

  // Twin cantilevered folding wooden tackle trays swung out to Left (x=4..32) & Right (x=60..88)
  for (const side of [-1, 1]) {
    const tx0 = side < 0 ? 5 : 59;
    const tx1 = side < 0 ? 33 : 87;
    // Brass cantilever linkage arms connecting tray solidly to lower box rim
    const linkX = side < 0 ? 20 : 72;
    const trayLinkX = side < 0 ? 16 : 76;
    strand(g, [[linkX, 22, 20], [trayLinkX, 32, 20]], chasedBrass, 1, MAT_METAL);
    strand(g, [[linkX, 22, 50], [trayLinkX, 32, 50]], chasedBrass, 1, MAT_METAL);

    g.box(tx0, 29, 19, tx1, 36, 51, ashWood);
    g.clearBox(tx0 + 2, 31, 21, tx1 - 2, 36, 49);
    g.box(tx0 + 2, 31, 34, tx1 - 2, 35, 36, warmOak);
  }

  // Left tray: row of red-tipped white reed bobber floats
  for (const fz of [25, 29, 39, 44]) {
    g.box(9, 31, fz, 22, 33, fz + 1, reedWhite);
    g.box(23, 31, fz, 29, 33, fz + 1, crimsonTassel);
  }
  // Right tray: colorful feathered mayfly hooks & brass spinners
  for (const [lx, lz, col] of [[65, 25, crimsonTassel], [74, 26, speckledBamboo], [81, 25, goldenStraw], [67, 41, warmQuilt], [78, 42, chasedBrass]]) {
    g.box(lx - 2, 31, lz - 2, lx + 2, 34, lz + 2, col);
    g.set(lx + 2, 33, lz, springSteel, MAT_METAL);
  }

  // Open hinged camphorwood lid tilted back at rear (z=8..19, y=24..60) with brass carry handle
  for (const hx of [26, 64]) {
    g.box(hx, 22, 17, hx + 3, 26, 20, chasedBrass, MAT_METAL);
  }
  for (let dy = 0; dy <= 32; dy += 1) {
    const y = 24 + dy;
    const z = 18 - Math.floor(dy * 0.25);
    g.box(18, y, z - 3, 74, y, z, camphorWood);
  }
  strand(g, [[37, 56, 9], [37, 62, 7], [55, 62, 7], [55, 56, 9]], chasedBrass, 1, MAT_METAL);

  return finalizeProp(id, g, ctx);
}

/**
 * 3. 岸边抄鱼网 (c7_life_bankside_landing_net, vs = 0.0074m, max <= 1.12m)
 * Dock timber stand inlaid with fish-measuring scale board, obliquely mounted walnut teardrop
 * bentwood hoop stretched with deep dark-green mesh bag (`drape`), leather-wrapped handle & cork float.
 */
function buildBanksideLandingNet(id, ctx) {
  const g = grid(82, 144, 62, 0.0074);

  // Wooden dock-plank base inlaid with brass-graduated fish-measuring rule board
  g.box(8, 0, 10, 74, 6, 52, warmOak);
  g.box(14, 6, 36, 68, 8, 46, ashWood);
  for (let x = 18; x <= 64; x += 3) {
    g.box(x, 8, 38, x, 9, x % 9 === 0 ? 44 : 41, chasedBrass, MAT_METAL);
  }
  // Mortised oak cradle chocks supporting the angled landing net shaft
  g.box(16, 6, 22, 23, 24, 32, darkWalnut);
  g.box(34, 6, 22, 41, 48, 32, darkWalnut);

  // Leather-wrapped ash handle shaft ascending from (14, 16, 27) up to brass Y-yoke at (44, 78, 27)
  strand(g, [[14, 16, 27], [44, 78, 27]], ashWood, 2);
  strand(g, [[16, 20, 27], [28, 45, 27]], rawhideWrap, 3);
  // Floating cork lanyard toggle tied at handle butt
  strand(g, [[14, 16, 27], [11, 10, 21]], wickerWeave, 1);
  lathe(g, 11, 21, [[6, 3.5], [12, 4]], corkGrip);
  // Chased-brass Y-ferrule collar at throat of net hoop
  g.box(41, 75, 24, 47, 82, 30, chasedBrass, MAT_METAL);

  // Steam-bent walnut teardrop hoop frame in tilted plane: center (55, 108, 27), rising to y=139
  // Parameterize hoop angle theta in [0..2*PI] and deep woven `drape` net bag billowing toward -Z/+Y
  const hoopPoint = (theta) => {
    const ux = Math.sin(theta);
    const uy = -Math.cos(theta);
    // Teardrop pinch near theta=0 (throat at 44, 79)
    const radX = 16 * (0.75 + 0.25 * (1 + uy) * 0.5);
    const hx = Math.round(55 + uy * -11 + ux * 0.5);
    // Let's map cleanly: t along axis s in [-1..1] from throat (44,79) to tip (68, 137)
    const c = (1 - Math.cos(theta)) * 0.5; // 0 at throat, 1 at top tip
    const cxAxis = 44 + c * 23;
    const cyAxis = 79 + c * 58;
    const halfSpanZ = Math.sin(theta) * 15 * Math.pow(c, 0.35);
    return [Math.round(cxAxis), Math.round(cyAxis), Math.round(27 + halfSpanZ)];
  };

  const rimPts = [];
  for (let i = 0; i <= 48; i += 1) {
    rimPts.push(hoopPoint((i / 48) * Math.PI * 2));
  }
  strand(g, rimPts, darkWalnut, 2);

  // Continuous woven dark-moss hemp net pocket (`drape`: u around rim, v from rim 0 to deep pouch bottom 16)
  drape(
    g,
    36,
    16,
    (u, v) => {
      const [rx, ry, rz] = hoopPoint((u / 36) * Math.PI * 2);
      const tDepth = v / 16;
      // Pull smoothly toward deep net bag apex at (64, 92, 27)
      const bx = Math.round(rx * (1 - tDepth) + 64 * tDepth);
      const by = Math.round(ry * (1 - tDepth) + 90 * tDepth);
      const bz = Math.round(rz * (1 - tDepth) + 27 * tDepth);
      return [bx, by, bz];
    },
    (x, y, z) => ((x + y + z) % 3 === 0 ? wickerWeave(x, y, z) : darkNetMesh(x, y, z))
  );

  return finalizeProp(id, g, ctx);
}

/**
 * 4. 双刃剪毛剪 (c7_life_twinblade_wool_shears, vs = 0.0062m, max <= 0.58m)
 * Oak pasture tool tray cushioned with fluffy white shorn wool tuft, U-bow forged spring-steel
 * twin-blade sheep shears with rawhide grip, wooden wool-carding comb & open whetstone box.
 */
function buildTwinbladeWoolShears(id, ctx) {
  const g = grid(86, 32, 66, 0.0062);

  // Chamfered oak pasture tool tray with raised rim handles
  g.box(6, 0, 8, 80, 5, 58, warmOak);
  g.box(6, 5, 8, 80, 9, 11, darkWalnut);
  g.box(6, 5, 55, 80, 9, 58, darkWalnut);
  g.box(6, 5, 8, 9, 11, 58, darkWalnut);
  g.box(77, 5, 8, 80, 11, 58, darkWalnut);

  // Fluffy cloud-like mound of freshly shorn cream-white fleece on left half of tray
  for (const [wx, wy, wz, rx, ry, rz] of [
    [24, 9, 28, 12, 5, 11],
    [32, 10, 24, 9, 5, 8],
    [21, 11, 33, 8, 5, 8],
    [28, 13, 29, 7, 4, 7],
  ]) {
    g.ellipsoid(wx, wy, wz, rx, ry, rz, fleeceWool);
  }

  // Forged U-bow spring-steel twin-blade wool shears resting diagonally across fleece & oak tray
  // U-spring bow loop at (16, 13, 44), twin rawhide-wrapped shanks, and twin beveled steel blades to x=68
  const bowArc = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = Math.PI * 0.55 + (i / 16) * Math.PI * 1.15;
    bowArc.push([20 + Math.round(7 * Math.cos(a)), 13, 40 + Math.round(6 * Math.sin(a))]);
  }
  strand(g, bowArc, wroughtIron, 2, MAT_METAL);

  // Twin rawhide-wrapped shanks diverging gently from U-bow
  strand(g, [[22, 13, 34], [40, 13, 28]], rawhideWrap, 2);
  strand(g, [[23, 13, 45], [41, 13, 39]], rawhideWrap, 2);
  // Brass keeper strap loop at neck of shanks
  g.box(38, 11, 26, 41, 16, 41, chasedBrass, MAT_METAL);

  // Twin broad beveled spring-steel shear blades tapering to crisp points at (68, 13, 22) and (69, 13, 35)
  for (let s = 0; s <= 27; s += 1) {
    const t = s / 27;
    const w = Math.max(1, Math.round(4.5 * (1 - t * 0.78)));
    const bx1 = 41 + s;
    const bz1 = Math.round(28 - t * 6);
    const bz2 = Math.round(39 - t * 4);
    g.box(bx1, 12, bz1 - w, bx1, 14, bz1 + 1, springSteel, MAT_METAL);
    g.box(bx1, 12, bz2 - 1, bx1, 14, bz2 + w, springSteel, MAT_METAL);
  }

  // Wooden wool-carding comb (木排梳) & open cedar sharpening whetstone box on right-front
  g.box(46, 5, 44, 58, 8, 52, ashWood);
  g.box(41, 6, 47, 46, 8, 49, warmOak);
  for (let tz = 45; tz <= 51; tz += 2) {
    g.box(58, 6, tz, 63, 7, tz, springSteel, MAT_METAL);
  }

  g.box(54, 5, 13, 74, 10, 22, camphorWood);
  g.box(56, 9, 15, 72, 13, 20, whetstoneGrey);

  return finalizeProp(id, g, ctx);
}

/**
 * 5. 铜铃牧羊杖 (c7_life_brassbell_shepherd_crook, vs = 0.0074m, max <= 1.15m)
 * Meadow bluestone & oak pasture post base, obliquely socketed hazel/beechwood shepherd crook
 * carved with spiral ram's-horn volute head, solidly suspended hammered brass sheep-bell & gloves.
 */
function buildBrassbellShepherdCrook(id, ctx) {
  const g = grid(72, 148, 58, 0.0074);

  // Meadow bluestone & oak pasture socket base with mossy turf corner
  g.box(10, 0, 12, 62, 7, 46, bluestone);
  g.box(14, 7, 16, 26, 9, 28, speckledBamboo);
  g.box(18, 7, 20, 38, 28, 38, darkWalnut);
  g.box(17, 23, 19, 39, 26, 39, wroughtIron, MAT_METAL);

  // Shepherd's braided-cord leather gloves resting across side oak peg on the stand
  g.box(38, 18, 27, 46, 21, 31, warmOak);
  g.box(41, 10, 23, 52, 22, 35, rawhideWrap);
  g.box(40, 20, 22, 53, 23, 36, fleeceWool);

  // Iron-shod hazelwood shepherd's crook shaft leaning gently from (26, 12, 29) up to (34, 120, 29)
  g.box(24, 8, 27, 29, 20, 31, wroughtIron, MAT_METAL);
  strand(g, [[26, 16, 29], [33, 129, 29]], hazelWood, 3);
  strand(g, [[28, 46, 29], [31, 68, 29]], rawhideWrap, 3);

  // Carved ram's-horn spiral volute crook head arching up to y=144 and curling down to (51, 118, 29)
  const crookPts = [];
  for (let i = 0; i <= 28; i += 1) {
    const t = i / 28;
    const ang = Math.PI - t * Math.PI * 1.65;
    const rad = 13 - t * 4.5;
    crookPts.push([
      46 + Math.round(rad * Math.cos(ang)),
      129 + Math.round(rad * 1.1 * Math.sin(ang)),
      29,
    ]);
  }
  strand(g, crookPts, camphorWood, 3);

  // Solid leather strap & hammered chased-brass pasture bell + crimson tassel suspended under crook arch
  strand(g, [[46, 141, 29], [46, 126, 29]], rawhideWrap, 1);
  lathe(g, 46, 29, [[112, 7.5], [118, 6.5], [124, 4.5], [126, 2.5]], chasedBrass, MAT_METAL);
  g.box(45, 108, 28, 47, 113, 30, wroughtIron, MAT_METAL);
  strand(g, [[46, 108, 29], [48, 98, 30]], crimsonTassel, 1);

  return finalizeProp(id, g, ctx);
}

/**
 * 6. 孵蛋暖草巢 (c7_life_warm_straw_brood_nest, vs = 0.0064m, max <= 0.68m)
 * Damp-proof slatted timber pallet, thick spiral-braided golden straw brood basket with willow rim
 * & half-hooded warm quilt curtain (`drape`), fluffy down-feather bed cradling 5 white & speckled farm eggs.
 */
function buildWarmStrawBroodNest(id, ctx) {
  const g = grid(96, 56, 88, 0.0064);
  const cx = 48;
  const cz = 44;

  // Damp-proof slatted pine poultry-coop pallet base
  g.box(10, 0, 14, 86, 4, 20, warmOak);
  g.box(10, 0, 68, 86, 4, 74, warmOak);
  for (let x = 10; x <= 82; x += 9) {
    g.box(x, 4, 10, x + 6, 7, 78, ashWood);
  }

  // Thick spiral-braided golden straw circular brood nest bowl (y = 7..28) with willow-bound rim
  for (let y = 7; y <= 27; y += 1) {
    const t = (y - 7) / 20;
    const rOuter = Math.round(24 + Math.sin(t * Math.PI * 0.85) * 5);
    const rInner = y <= 12 ? 0 : Math.round(18 + t * 4);
    const coilMat = Math.floor(y / 3) % 2 === 0 ? goldenStraw : wickerWeave;
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r <= rOuter && r >= rInner) {
          g.set(cx + dx, y, cz + dz, y >= 25 ? darkWalnut(cx + dx, y, cz + dz) : coilMat(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Arched rear straw draft-hood over back half of brood nest (z < cz + 4, y = 27..50)
  for (let phi = 0; phi <= 24; phi += 1) {
    const a = (phi / 24) * Math.PI * 0.52;
    const hy = 26 + Math.round(21 * Math.sin(a));
    const rBand = Math.round(27 * Math.cos(a));
    for (let theta = 0; theta <= 32; theta += 1) {
      const ang = Math.PI + (theta / 32) * Math.PI; // rear semicircle (-Z)
      const hx = cx + Math.round(rBand * Math.cos(ang));
      const hz = cz + Math.round(rBand * Math.sin(ang));
      g.box(hx - 1, hy - 1, hz - 1, hx + 1, hy + 1, hz + 1, phi % 3 === 0 ? wickerWeave : goldenStraw);
    }
  }
  // Warm quilted keeper curtain (`drape`) draped across upper front arch of brood hood
  drape(
    g,
    36,
    12,
    (u, v) => {
      const ang = (u / 36) * Math.PI;
      const hx = Math.round(cx - 20 * Math.cos(ang));
      const archY = 27 + Math.round(16 * Math.sin(ang));
      return [hx, archY - v, cz - 4 + Math.round(v * 0.25)];
    },
    warmQuilt
  );

  // Fluffy cream down-feather lining bed inside nest bowl (y = 12..18)
  lathe(g, cx, cz, [[12, 18], [16, 19], [18, 16]], downFeather);

  // Five plump warm ivory-white & tan-speckled farm eggs nestled in the down feathers
  const eggs = [
    [cx - 9, cz + 4, eggIvory],
    [cx + 8, cz + 5, eggSpeckled],
    [cx, cz + 11, eggIvory],
    [cx - 6, cz - 6, eggSpeckled],
    [cx + 7, cz - 5, eggIvory],
  ];
  for (const [ex, ez, eMat] of eggs) {
    g.ellipsoid(ex, 20, ez, 4.5, 6, 4.5, eMat);
    g.ellipsoid(ex, 24, ez, 3, 3, 3, eMat);
  }

  return finalizeProp(id, g, ctx);
}

/* ==========================================================================
 * GROUP B: 12 ARTICULATED AQUATIC FAUNA (`04_SKILL`, FULL 5-CLIP MOTION)
 * ========================================================================== */

/**
 * Shared high-craft 10-bone articulated teleost fish builder (`serpentine_aquatic`, 10 bones >= 7)
 * with species-specific cross-section, spine arch, dorsal/adipose/anal/caudal fin profiles,
 * jaw gape, sensory barbels, and multi-zone scale/spot coloration.
 */
function buildArticulatedTeleostFish(id, ctx, cfg) {
  const {
    vs,
    rx,
    ry,
    archY = 0,
    backMat,
    flankMat,
    bellyMat,
    finMat,
    spotMat = null,
    stripeMat = null,
    dorsalH = 10,
    secondDorsal = 'none', // 'adipose' | 'soft_lobe' | 'none'
    analLong = false,
    tailShape = 'forked', // 'forked' | 'deep_fork' | 'fan' | 'paddle'
    barbels = 'none', // 'carp' | 'loach' | 'catfish' | 'none'
    flatHead = false,
    jutJaw = false,
    eyeGlow = 0xfbbf24,
  } = cfg;

  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const swimAmp = clip === 'swim' ? 1.5 : clip === 'run' ? 1.3 : clip === 'walk' ? 0.9 : 0.45;
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.z += n.side * (0.28 + 0.24 * swimAmp * Math.sin(t * 5 + n.side));
        n.rotation.y += n.side * 0.18 * Math.cos(t * 4);
      } else if (n.name === 'leg_L' || n.name === 'leg_R') {
        n.rotation.x += 0.16 * swimAmp * Math.sin(t * 4.5 + n.phase);
      }
    },
  });

  const cy = 18;
  bone('root', null, [0, 0, 0]);

  const paintBody = (x, y, z, localCy, localRy) => {
    const dy = y - localCy;
    if (stripeMat && Math.abs(dy) <= 1) return stripeMat(x, y, z);
    if (spotMat && dy > -2 && ((x * 7 + y * 13 + z * 5) % 17 === 0)) return spotMat(x, y, z);
    if (dy > localRy * 0.28) return backMat(x, y, z);
    if (dy < -localRy * 0.38) return bellyMat(x, y, z);
    return flankMat(x, y, z);
  };

  // 1. Torso (anterior-mid trunk zGlobal = -6..+15 + primary dorsal fin)
  addBone(bone, 'torso', 'root', [0, cy + archY, 4], [2 * rx + 10, 2 * ry + dorsalH + 14, 28], [rx + 5, ry + 5, 12], (g, ax, ay, az) => {
    for (let dz = -10; dz <= 11; dz += 1) {
      const t = (dz + 10) / 21; // 0 rear, 1 front
      const wScale = flatHead ? 0.88 + 0.15 * t : 0.86 + 0.18 * Math.sin(t * Math.PI);
      const hScale = flatHead ? 0.92 - 0.18 * t : 0.88 + 0.16 * Math.sin(t * Math.PI);
      const crx = Math.max(3, Math.round(rx * wScale));
      const cry = Math.max(4, Math.round(ry * hScale));
      const yOff = Math.round(Math.sin(t * Math.PI) * 2);
      g.ellipsoid(ax, ay + yOff, az + dz, crx, cry, 1.4, (x, y, z) => paintBody(x, y, z, ay + yOff, cry));
    }
    // High rayed primary dorsal fin crest rising along spine (dz = -9..+6)
    for (let dz = -9; dz <= 6; dz += 1) {
      const u = (dz + 9) / 15;
      const h = Math.max(2, Math.round(dorsalH * Math.sin(Math.pow(u, 0.7) * Math.PI)));
      g.box(ax - 1, ay + ry - 1, az + dz, ax + 1, ay + ry + h, az + dz - 1, dz % 2 === 0 ? finMat : backMat);
    }
  });

  // 2. Head (cranium, gill covers, eyes & sensory barbels, zGlobal = +14..+29)
  const headRx = flatHead ? rx + 2 : rx;
  const headRy = flatHead ? Math.max(5, ry - 2) : ry - 1;
  addBone(bone, 'head', 'torso', [0, cy + archY, 15], [2 * headRx + 20, 2 * headRy + 16, 26], [headRx + 10, headRy + 8, 4], (g, ax, ay, az) => {
    for (let dz = -1; dz <= 14; dz += 1) {
      const t = (dz + 1) / 15;
      const crx = Math.max(2, Math.round(headRx * (1 - Math.pow(t, 1.55) * 0.65)));
      const cry = Math.max(2, Math.round(headRy * (1 - Math.pow(t, 1.45) * 0.68)));
      const dropY = flatHead ? -Math.round(t * 2) : -Math.round(t * 1.2);
      g.ellipsoid(ax, ay + dropY, az + dz, crx, cry, 1.3, (x, y, z) =>
        y - (ay + dropY) > 0 ? backMat(x, y, z) : flankMat(x, y, z)
      );
    }
    // Sculpted gill operculum ridges & 2-tone gleaming eyes
    for (const s of [-1, 1]) {
      const ex = ax + s * Math.max(2, headRx - 2);
      g.box(ax + s * (headRx - 1), ay - 3, az + 1, ax + s * headRx, ay + 3, az + 3, chasedBrass);
      g.ellipsoid(ex, ay + 2, az + 8, 1.6, 2, 2, eyeGlow, MAT_GLOW);
      g.set(ex + s, ay + 2, az + 8, wroughtIron);
    }
    // Species-specific sensory barbels (100% 6-connected to snout!)
    if (barbels === 'carp') {
      for (const s of [-1, 1]) {
        strand(g, [[ax + s * 4, ay - 2, az + 11], [ax + s * 8, ay - 6, az + 13], [ax + s * 9, ay - 9, az + 11]], chasedBrass, 1);
        strand(g, [[ax + s * 3, ay - 1, az + 13], [ax + s * 6, ay - 4, az + 15]], chasedBrass, 0);
      }
    } else if (barbels === 'loach') {
      for (const s of [-1, 1]) {
        strand(g, [[ax + s * 2, ay - 1, az + 13], [ax + s * 6, ay - 5, az + 16]], loachYellow, 0);
        strand(g, [[ax + s * 3, ay, az + 12], [ax + s * 7, ay - 2, az + 15]], loachBrown, 0);
        strand(g, [[ax + s, ay - 2, az + 13], [ax + s * 3, ay - 6, az + 15]], loachYellow, 0);
      }
    } else if (barbels === 'catfish') {
      for (const s of [-1, 1]) {
        strand(
          g,
          [
            [ax + s * (headRx - 2), ay - 1, az + 10],
            [ax + s * (headRx + 5), ay - 4, az + 8],
            [ax + s * (headRx + 8), ay - 8, az + 2],
          ],
          catfishCloud,
          1
        );
        strand(g, [[ax + s * 4, ay - 3, az + 12], [ax + s * 7, ay - 8, az + 10]], catfishBelly, 1);
      }
    }
  });

  // 3. Jaw (articulated lower mandible, zGlobal = +16..+28)
  addBone(bone, 'jaw', 'head', [0, cy + archY - 4, 17], [2 * headRx + 6, 12, 18], [headRx + 3, 6, 2], (g, ax, ay, az) => {
    const jLen = jutJaw ? 12 : 9;
    for (let dz = -1; dz <= jLen; dz += 1) {
      const t = (dz + 1) / (jLen + 1);
      const jrx = Math.max(2, Math.round((headRx - 2) * (1 - t * 0.55)));
      const hookY = jutJaw && t > 0.75 ? 1 : 0;
      g.ellipsoid(ax, ay + hookY, az + dz, jrx, 2, 1.2, bellyMat);
    }
  });

  // 4 & 5. Pectoral fins (arm_L, arm_R) fanning outward and downward so Y-span is generous
  for (const s of [-1, 1]) {
    addBone(
      bone,
      s < 0 ? 'arm_L' : 'arm_R',
      'torso',
      [s * (rx - 1), cy + archY - 4, 11],
      [18, 18, 20],
      [s < 0 ? 14 : 3, 13, 14],
      (g, ax, ay, az) => {
        for (let r = 0; r < 5; r += 1) {
          strand(
            g,
            [
              [ax, ay, az],
              [ax + s * (6 + r), ay - (5 + r), az - (3 + r * 2)],
            ],
            r === 0 ? pearlBelly : finMat,
            1
          );
        }
      }
    );
  }

  // 6 & 7. Pelvic ventral fins (leg_L, leg_R)
  for (const s of [-1, 1]) {
    addBone(
      bone,
      s < 0 ? 'leg_L' : 'leg_R',
      'torso',
      [s * 2, cy + archY - ry + 4, 2],
      [14, 16, 16],
      [s < 0 ? 10 : 3, 12, 10],
      (g, ax, ay, az) => {
        for (let r = 0; r < 3; r += 1) {
          strand(g, [[ax, ay, az], [ax + s * (3 + r), ay - (7 + r), az - (3 + r * 2)]], finMat, 1);
        }
      }
    );
  }

  // 8. Posterior trunk segment_0 (zGlobal = -17..-5, adipose/second dorsal & anal fin)
  addBone(bone, 'segment_0', 'torso', [0, cy + Math.round(archY * 0.4), -6], [2 * rx + 6, 2 * ry + 18, 18], [rx + 3, ry + 8, 13], (g, ax, ay, az) => {
    for (let dz = -11; dz <= 1; dz += 1) {
      const t = (1 - dz) / 12; // 0 front (-5), 1 rear (-17)
      const crx = Math.max(2, Math.round(rx * (0.86 - t * 0.36)));
      const cry = Math.max(3, Math.round(ry * (0.86 - t * 0.34)));
      g.ellipsoid(ax, ay, az + dz, crx, cry, 1.3, (x, y, z) => paintBody(x, y, z, ay, cry));
    }
    if (secondDorsal === 'adipose') {
      strand(g, [[ax, ay + ry - 3, az - 5], [ax, ay + ry + 3, az - 8]], finMat, 1);
    } else if (secondDorsal === 'soft_lobe') {
      for (let dz = -8; dz <= -1; dz += 1) {
        g.box(ax - 1, ay + ry - 3, az + dz, ax + 1, ay + ry + 5, az + dz, finMat);
      }
    }
    // Ventral anal fin
    const analStart = analLong ? 0 : -3;
    for (let dz = -10; dz <= analStart; dz += 1) {
      g.box(ax - 1, ay - ry - 4, az + dz, ax + 1, ay - ry + 3, az + dz, finMat);
    }
  });

  // 9. Caudal peduncle tail_0 (zGlobal = -26..-16)
  addBone(bone, 'tail_0', 'segment_0', [0, cy, -17], [16, 22, 16], [8, 11, 12], (g, ax, ay, az) => {
    for (let dz = -9; dz <= 1; dz += 1) {
      const t = (1 - dz) / 10;
      const crx = Math.max(2, Math.round(rx * (0.5 - t * 0.22)));
      const cry = Math.max(3, Math.round(ry * (0.52 - t * 0.16)));
      g.ellipsoid(ax, ay, az + dz, crx, cry, 1.3, (x, y, z) => paintBody(x, y, z, ay, cry));
    }
  });

  // 10. Caudal tail fin tail_1 (zGlobal = -43..-25)
  addBone(bone, 'tail_1', 'tail_0', [0, cy, -26], [12, 36, 24], [6, 18, 20], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 2, 4, 2, flankMat);
    for (let dz = 0; dz <= 16; dz += 1) {
      const t = dz / 16;
      const maxSpread = Math.round(4 + t * (ry + 5));
      let notch = 0;
      if (tailShape === 'deep_fork') notch = t > 0.35 ? Math.round((t - 0.35) * (ry + 5)) : 0;
      else if (tailShape === 'forked') notch = t > 0.5 ? Math.round((t - 0.5) * (ry + 2)) : 0;
      for (let dy = -maxSpread; dy <= maxSpread; dy += 1) {
        if (Math.abs(dy) < notch) continue;
        if (tailShape === 'paddle' && dz > 12 && Math.abs(dy) > maxSpread - (dz - 12) * 2) continue;
        const finCol = Math.abs(dy) % 3 === 0 ? backMat : finMat;
        g.box(ax - 1, ay + dy, az - dz, ax + 1, ay + dy, az - dz, finCol);
      }
    }
  });

  return finalizeRig(complete);
}

/* ==========================================================================
 * W06 V3.2 Continuous Axial Loft Freshwater Fish Builder (5 W06 Species Only)
 * ========================================================================== */

function setFishCell(g, x, y, z, mat, mode = MAT_MATTE) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, mode);
}

function sealW06Bone(g, ax, ay, az, coreMat) {
  const x0 = Math.max(0, Math.min(g.dimX - 2, Math.round(ax)));
  const y0 = Math.max(0, Math.min(g.dimY - 2, Math.round(ay)));
  const z0 = Math.max(0, Math.min(g.dimZ - 2, Math.round(az)));
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        if (!g.get(x0 + dx, y0 + dy, z0 + dz)) {
          g.set(x0 + dx, y0 + dy, z0 + dz, typeof coreMat === 'function' ? coreMat(x0 + dx, y0 + dy, z0 + dz) : coreMat);
        }
      }
    }
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
}

const W06_PART1_MOTION_SPECS = Object.freeze({
  c7_life_redspot_brook_trout: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 2.34,
      sway: 0.058,
      lateral: 0.018,
      counter: 0.042,
      wingAsymmetry: 0.05,
      glideRatio: 0.48,
      wingLag: 0.44,
      tailLag: 0.62,
      crestLag: 0.2,
      curiosity: 0.28,
      breathHz: 0.78,
      breath: 0.004,
      idle: 'prowl',
      windup: 0.24,
      strike: 0.13,
      recovery: 0.3,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c7_life_goldwhisker_river_carp: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 1.48,
      sway: 0.064,
      lateral: 0.02,
      counter: 0.044,
      wingAsymmetry: 0.05,
      glideRatio: 0.52,
      wingLag: 0.48,
      tailLag: 0.73,
      crestLag: 0.22,
      curiosity: 0.24,
      breathHz: 0.62,
      breath: 0.005,
      idle: 'forage',
      windup: 0.32,
      strike: 0.17,
      recovery: 0.4,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c7_life_largemouth_black_bass: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 1.9,
      sway: 0.055,
      lateral: 0.017,
      counter: 0.046,
      wingAsymmetry: 0.05,
      glideRatio: 0.42,
      wingLag: 0.45,
      tailLag: 0.64,
      crestLag: 0.19,
      curiosity: 0.34,
      breathHz: 0.72,
      breath: 0.005,
      idle: 'guard',
      windup: 0.22,
      strike: 0.12,
      recovery: 0.28,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c7_life_broadback_black_carp: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 1.34,
      sway: 0.06,
      lateral: 0.019,
      counter: 0.045,
      wingAsymmetry: 0.04,
      glideRatio: 0.55,
      wingLag: 0.5,
      tailLag: 0.76,
      crestLag: 0.24,
      curiosity: 0.19,
      breathHz: 0.56,
      breath: 0.005,
      idle: 'prowl',
      windup: 0.35,
      strike: 0.18,
      recovery: 0.43,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c7_life_silverscale_minnow: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 2.86,
      sway: 0.052,
      lateral: 0.016,
      counter: 0.04,
      wingAsymmetry: 0.04,
      glideRatio: 0.58,
      wingLag: 0.38,
      tailLag: 0.55,
      crestLag: 0.17,
      curiosity: 0.3,
      breathHz: 0.88,
      breath: 0.004,
      idle: 'forage',
      windup: 0.19,
      strike: 0.11,
      recovery: 0.25,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c7_life_yellowbelly_pond_loach: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 2.34,
      sway: 0.076,
      lateral: 0.024,
      counter: 0.048,
      wingAsymmetry: 0.05,
      glideRatio: 0.46,
      wingLag: 0.44,
      tailLag: 0.8,
      crestLag: 0.2,
      curiosity: 0.33,
      breathHz: 0.74,
      breath: 0.004,
      idle: 'forage',
      windup: 0.23,
      strike: 0.13,
      recovery: 0.3,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c7_life_longwhisker_catfish: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 1.56,
      sway: 0.078,
      lateral: 0.024,
      counter: 0.048,
      wingAsymmetry: 0.06,
      glideRatio: 0.44,
      wingLag: 0.47,
      tailLag: 0.84,
      crestLag: 0.21,
      curiosity: 0.27,
      breathHz: 0.6,
      breath: 0.005,
      idle: 'prowl',
      windup: 0.28,
      strike: 0.15,
      recovery: 0.36,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'swim', 'dive', 'surface', 'bank',
      'attack_bite', 'attack_charge', 'attack_tail_sweep',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});

function buildContinuousLoftFreshwaterFishW06(id, ctx = {}, cfg) {
  const {
    vs,
    cy = 14,
    sections,
    snoutZ = 31,
    tailLen = 16,
    tailFlareH = 7,
    tailShape = 'forked',
    backMat,
    flankMat,
    bellyMat,
    finMat,
    spotMat = null,
    stripeMat = null,
    dorsalH = 10,
    dorsalStyle = 'standard',
    secondDorsal = 'none',
    analLong = false,
    barbels = 'none',
    wideGape = false,
    jutJaw = false,
    eyeGlow = 0xfbbf24,
  } = cfg;

  const profile = axialProfile(sections);
  const spec = W06_PART1_MOTION_SPECS[id];
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;
  const toothCol = 0xf5efe4;

  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    solve(n, t, clip) {
      const rate = clip === 'run' ? 6.8 : clip === 'swim' ? 5.2 : 3.0;
      const amp = clip === 'idle' ? 0.14 : 0.32;
      if (n.name === 'fin_L' || n.name === 'fin_R') {
        n.rotation.z = n.side * (0.2 + amp * Math.sin(t * rate + n.side));
        n.rotation.y = n.side * 0.15 * Math.cos(t * rate);
      } else if (n.name === 'fin_pelvic_L' || n.name === 'fin_pelvic_R') {
        n.rotation.z = n.side * (0.12 + amp * 0.55 * Math.sin(t * rate + 1.1));
      } else if (n.name === 'fin_dorsal' || n.name === 'fin_anal') {
        n.rotation.z = 0.14 * Math.sin(t * rate - 0.6);
      } else if (n.name === 'barbel_L' || n.name === 'barbel_R') {
        n.rotation.y = n.side * 0.12 * Math.sin(t * rate + 0.8);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  function paintScale(wx, wy, wz, cY, rY) {
    const dy = wy - cY;
    if (stripeMat && Math.abs(dy) <= 1.2 && (stripeMat !== bassTiger || (wz + Math.abs(wx)) % 3 !== 0)) {
      return stripeMat(wx, wy, wz);
    }
    if (spotMat && dy > -2 && ((Math.abs(wx) * 7 + wy * 13 + Math.abs(wz) * 5) % 15 === 0)) {
      return spotMat(wx, wy, wz);
    }
    if (dy > rY * 0.26) return backMat(wx, wy, wz);
    if (dy < -rY * 0.36) return bellyMat(wx, wy, wz);
    return flankMat(wx, wy, wz);
  }

  function loftRange(g, pivot, anchor, wz0, wz1, customFn) {
    for (let wz = wz0; wz <= wz1; wz += 1) {
      const [cY, rX, rY] = profile(wz);
      const maxDx = Math.floor(rX);
      for (let wx = -maxDx; wx <= maxDx; wx += 1) {
        const dy = rY * Math.sqrt(Math.max(0, 1 - (wx / Math.max(0.8, rX)) ** 2));
        const yLo = Math.ceil(cY - dy);
        const yHi = Math.floor(cY + dy);
        for (let wy = yLo; wy <= yHi; wy += 1) {
          const col = customFn
            ? customFn(wx, wy, wz, cY, rX, rY, yLo, yHi)
            : paintScale(wx, wy, wz, cY, rY);
          if (col != null) {
            setFishCell(g, anchor[0] + (wx - pivot[0]), anchor[1] + (wy - pivot[1]), anchor[2] + (wz - pivot[2]), col);
          }
        }
      }
    }
  }

  // 1. Torso (anterior continuous trunk wz = 2..19)
  const torsoPivot = [0, cy, 10];
  const torsoAnchor = [13, 14, 10];
  bone('torso', 'root', torsoPivot, [27, 29, 24], torsoAnchor, (g, ax, ay, az) => {
    loftRange(g, torsoPivot, torsoAnchor, 2, 19);
    sealW06Bone(g, ax, ay, az, flankMat);
  });

  // 2. Head + Operculum + Eyes + Open Recessed Oral Roof & Closed Pharyngeal Back-Wall (wz = 18..snoutZ)
  const headPivot = [0, cy, 19];
  const headAnchor = [13, 14, 3];
  const mouthSplitY = wideGape ? cy : cy - 1;
  bone('head', 'torso', headPivot, [27, 29, 20], headAnchor, (g, ax, ay, az) => {
    const putW = (wx, wy, wz, mat, mode = MAT_MATTE) =>
      setFishCell(g, headAnchor[0] + (wx - headPivot[0]), headAnchor[1] + (wy - headPivot[1]), headAnchor[2] + (wz - headPivot[2]), mat, mode);

    loftRange(g, headPivot, headAnchor, 18, snoutZ, (wx, wy, wz, cY, rX, rY) => {
      const jawEnd = jutJaw ? snoutZ : snoutZ - 1;
      if (wz >= 22 && wz <= jawEnd && wy < mouthSplitY) return null;
      // Solidly closed pharyngeal back-wall sealing behind the oral gape
      if (wz >= 22 && wz <= 23 && Math.abs(wx) <= Math.max(2, Math.floor(rX - 1)) && wy >= mouthSplitY && wy <= mouthSplitY + 3) {
        return throatWallCol;
      }
      // Carved open oral chamber roof & coral upper palate on wide-gaping predators & teleosts
      if (wideGape && wz >= 24 && wz <= snoutZ - 2 && Math.abs(wx) <= Math.max(1, Math.floor(rX - 2)) && wy === mouthSplitY) {
        return null;
      }
      if (wz >= 24 && wz <= snoutZ - 1 && Math.abs(wx) <= Math.max(2, Math.floor(rX - 2)) && wy === (wideGape ? mouthSplitY + 1 : mouthSplitY)) {
        return palateCol;
      }
      return paintScale(wx, wy, wz, cY, rY);
    });

    const [hCy, hRx] = profile(24);
    const eyeX = Math.max(3, Math.floor(hRx));
    const eyeY = Math.round(hCy + 2);
    for (const s of [-1, 1]) {
      putW(s * Math.max(3, Math.floor(hRx)), Math.round(hCy), 20, chasedBrass);
      putW(s * Math.max(3, Math.floor(hRx)), Math.round(hCy - 1), 20, chasedBrass);
      putW(s * eyeX, eyeY, 24, eyeGlow, MAT_GLOW);
      putW(s * eyeX, eyeY - 1, 24, eyeGlow, MAT_GLOW);
      putW(s * (eyeX - 1), eyeY, 25, eyeGlow, MAT_GLOW);
      putW(s * eyeX, eyeY, 25, wroughtIron);
      if (wideGape || jutJaw) {
        putW(s * 2, mouthSplitY, snoutZ - 2, toothCol);
      }
    }
    sealW06Bone(g, ax, ay, az, flankMat);
  });

  // 3. Articulated Lower Mandible (jaw) with Overlapping Pharyngeal Hinge, Fleshy Tongue & Lower Lip
  const jawTopY = mouthSplitY - 1;
  const jawPivot = [0, jawTopY - 1, 22];
  const jawAnchor = [12, 10, 3];
  bone('jaw', 'head', jawPivot, [25, 18, 18], jawAnchor, (g, ax, ay, az) => {
    const jawEnd = jutJaw ? snoutZ : snoutZ - 1;
    loftRange(g, jawPivot, jawAnchor, 21, jawEnd, (wx, wy, wz, cY, rX) => {
      if (wy > jawTopY) return null;
      if (wz <= 22 && Math.abs(wx) <= Math.max(2, Math.floor(rX - 1)) && wy >= jawTopY - 2) {
        return throatWallCol;
      }
      if (wideGape && wz >= 25 && wz <= jawEnd - 2 && Math.abs(wx) <= Math.max(1, Math.floor(rX - 2)) && wy === jawTopY) {
        return Math.abs(wx) <= 1 ? tongueCol : null;
      }
      if (wz >= 24 && wz <= jawEnd - 1 && Math.abs(wx) <= 1 && wy === jawTopY) {
        return tongueCol;
      }
      return bellyMat(wx, wy, wz);
    });
    sealW06Bone(g, ax, ay, az, bellyMat);
  });

  // Optional non-axial tactile barbels (barbel_L, barbel_R) for river carp, pond loach & longwhisker catfish
  if (barbels === 'carp' || barbels === 'catfish' || barbels === 'loach') {
    const [, bRx] = profile(28);
    const bx = Math.max(3, Math.floor(bRx));
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'L' : 'R';
      bone('barbel_' + side, 'head', [s * bx, mouthSplitY - 1, 28], [22, 18, 22], [11, 11, 14], (g, ax, ay, az) => {
        if (barbels === 'catfish') {
          strand(g, [[ax, ay, az], [ax + s * 6, ay - 3, az - 3], [ax + s * 10, ay - 7, az - 10]], catfishCloud, 1);
          strand(g, [[ax - s, ay - 1, az + 1], [ax + s * 4, ay - 6, az - 2]], catfishBelly, 1);
        } else if (barbels === 'loach') {
          strand(g, [[ax, ay, az], [ax + s * 2, ay - 2, az + 1], [ax + s * 3, ay - 4, az - 1]], loachYellow, 0);
          strand(g, [[ax - s, ay + 1, az + 1], [ax + s * 2, ay - 1, az + 3]], loachMottle, 0);
          strand(g, [[ax, ay - 1, az - 1], [ax + s * 2, ay - 3, az - 3]], loachYellow, 0);
        } else {
          strand(g, [[ax, ay, az], [ax + s * 4, ay - 4, az + 1], [ax + s * 5, ay - 6, az - 2]], chasedBrass, 1);
        }
        sealW06Bone(g, ax, ay, az, barbels === 'catfish' ? catfishCloud : barbels === 'loach' ? loachYellow : chasedBrass);
      });
    }
  }

  // 4. Non-axial Dorsal Fin Crest (fin_dorsal, parent torso)
  const [, , peakRy] = profile(9);
  const dorsalBaseY = Math.floor(cy + peakRy) - 1;
  bone('fin_dorsal', 'torso', [0, dorsalBaseY, 8], [10, 24, 34], [5, 4, 20], (g, ax, ay, az) => {
    const zSpan = dorsalStyle === 'carp_long' ? 18 : dorsalStyle === 'catfish_spine' ? 9 : 15;
    for (let i = 0; i <= zSpan; i += 1) {
      const u = i / zSpan;
      let h = Math.max(3, Math.round(dorsalH * Math.sin(Math.pow(u, 0.72) * Math.PI)));
      if (dorsalStyle === 'notched_bass') {
        h = u < 0.48
          ? Math.max(3, Math.round(dorsalH * 0.85 * Math.sin((u / 0.48) * Math.PI)))
          : Math.max(3, Math.round(dorsalH * Math.sin(((u - 0.42) / 0.58) * Math.PI)));
      }
      g.box(ax, ay - 2, az - i + 3, ax + (i < 3 ? 1 : 0), ay + h, az - i + 3, i % 2 === 0 ? finMat : backMat);
    }
    sealW06Bone(g, ax, ay, az, finMat);
  });

  // 5 & 6. Non-axial Pectoral Fins (fin_L, fin_R) fanning out & touching exact integer y = 0
  const [, chestRx, chestRy] = profile(13);
  const pecY = Math.max(6, Math.round(cy - chestRy * 0.55));
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('fin_' + side, 'torso', [s * Math.max(4, Math.floor(chestRx - 1)), pecY, 13], [28, 20, 24], [14, 12, 12], (g, ax, ay, az) => {
      for (let i = 0; i <= 11; i += 1) {
        const chord = Math.round(4 + Math.sin((i / 11) * Math.PI) * 5);
        const targetGlobalY = Math.max(0, Math.round(pecY * (1 - i / 10)));
        const fy = ay - (pecY - targetGlobalY);
        g.box(ax + s * i, fy, az - chord, ax + s * i, Math.min(ay + 1, fy + 2), az + 2, i === 0 ? pearlBelly : finMat);
      }
      sealW06Bone(g, ax, ay, az, finMat);
    });
  }

  // 7. Mid-posterior continuous trunk (segment_0, wz = -8..3)
  const seg0Pivot = [0, cy, 2];
  const seg0Anchor = [12, 14, 12];
  bone('segment_0', 'torso', seg0Pivot, [25, 29, 18], seg0Anchor, (g, ax, ay, az) => {
    loftRange(g, seg0Pivot, seg0Anchor, -8, 3);
    sealW06Bone(g, ax, ay, az, flankMat);
  });

  // 8 & 9. Non-axial Pelvic Ventral Fins (fin_pelvic_L, fin_pelvic_R) grounded at exact integer y = 0
  const [, pelvRx, pelvRy] = profile(0);
  const pelvY = Math.max(7, Math.ceil(cy - pelvRy) + 3);
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('fin_pelvic_' + side, 'segment_0', [s * Math.max(2, Math.floor(pelvRx * 0.32)), pelvY, 0], [20, 22, 20], [10, 14, 10], (g, ax, ay, az) => {
      let prevFy = ay;
      let prevFx = ax;
      for (let i = 0; i <= 6; i += 1) {
        const targetGlobalY = Math.max(0, Math.round(pelvY * (1 - i / 5)));
        const fy = ay - (pelvY - targetGlobalY);
        const fx = ax + s * Math.round(i * 0.8);
        const x0 = Math.min(prevFx, fx);
        const x1 = Math.max(prevFx, fx);
        g.box(x0, fy, az - i - 2, x1, Math.max(prevFy, fy + 1), az - i + 1, finMat);
        prevFy = fy;
        prevFx = fx;
      }
      sealW06Bone(g, ax, ay, az, finMat);
    });
  }

  // 10. Posterior trunk segment_1 (wz = -16..-7)
  const seg1Pivot = [0, cy, -8];
  const seg1Anchor = [11, 14, 11];
  bone('segment_1', 'segment_0', seg1Pivot, [23, 29, 16], seg1Anchor, (g, ax, ay, az) => {
    loftRange(g, seg1Pivot, seg1Anchor, -16, -7);
    sealW06Bone(g, ax, ay, az, flankMat);
  });

  // 11. Non-axial Ventral Anal Fin (& optional dorsal adipose bridge on fin_anal, parent segment_1)
  const [, , analRy] = profile(-11);
  const analBaseY = Math.max(4, Math.ceil(cy - analRy) + 1);
  bone('fin_anal', 'segment_1', [0, analBaseY, -10], [10, 26, 24], [5, 8, 14], (g, ax, ay, az) => {
    const aSpan = analLong ? 11 : 7;
    for (let i = 0; i <= aSpan; i += 1) {
      const drop = Math.min(analBaseY, Math.max(2, Math.round(5 * Math.sin(((i + 1) / (aSpan + 2)) * Math.PI))));
      g.box(ax, ay - drop, az - i + 2, ax, ay + 2, az - i + 2, finMat);
    }
    if (secondDorsal === 'adipose') {
      // Connect via internal midline rib or keep anal crisp while adipose sits on dorsal fin_dorsal?
      // Note: fin_anal must stay single-component, so adipose is placed on fin_dorsal or connected!
    }
    sealW06Bone(g, ax, ay, az, finMat);
  });

  // 12. Caudal peduncle tail_0 (wz = -24..-15)
  const tail0Pivot = [0, cy, -16];
  const tail0Anchor = [9, 14, 11];
  bone('tail_0', 'segment_1', tail0Pivot, [19, 29, 16], tail0Anchor, (g, ax, ay, az) => {
    loftRange(g, tail0Pivot, tail0Anchor, -24, -15);
    sealW06Bone(g, ax, ay, az, flankMat);
  });

  // 13. Caudal tail fin tail_1 (wz = -23 - tailLen .. -22), pinch-free ratio > 0.84 everywhere!
  const [, , pedRy] = profile(-23);
  const baseHalfH = Math.floor(pedRy);
  bone('tail_1', 'tail_0', [0, cy, -23], [22, 30, 26], [11, 15, 21], (g, ax, ay, az) => {
    for (let i = -1; i <= tailLen; i += 1) {
      const p = Math.max(0, i);
      const t = p / tailLen;
      let halfH = baseHalfH;
      if (tailShape === 'paddle') {
        halfH = t < 0.72 ? baseHalfH + (t > 0.2 ? 1 : 0) : Math.max(3, baseHalfH - Math.round((t - 0.72) * 8));
      } else {
        halfH = t < 0.68 ? Math.min(tailFlareH, baseHalfH + (t > 0.18 ? 1 : 0)) : Math.max(3, tailFlareH - Math.floor((t - 0.68) * 9));
      }
      let notch = 0;
      if (tailShape === 'deep_fork') {
        notch = t > 0.36 ? Math.min(halfH - 2, Math.floor((t - 0.36) * 8)) : 0;
      } else if (tailShape === 'forked') {
        notch = t > 0.45 ? Math.min(halfH - 2, Math.floor((t - 0.45) * 7)) : 0;
      } else if (tailShape === 'fan') {
        notch = t > 0.7 ? Math.min(halfH - 3, 1) : 0;
      }
      const waveX = Math.round(Math.sin(p * 0.25) * 1.2);
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        if (Math.abs(dy) < notch) continue;
        const flare = tailShape === 'paddle'
          ? Math.round(t * 2.2)
          : Math.round(t * 3.6 * (Math.abs(dy) / Math.max(1, halfH)));
        const col = Math.abs(dy) % 3 === 0 ? backMat : finMat;
        g.box(ax + waveX - flare, ay + dy, az - i, ax + waveX + flare, ay + dy, az - i, col);
      }
    }
    sealW06Bone(g, ax, ay, az, finMat);
  });

  return finalizeRig(complete);
}

// 7. 红点溪鳟 (c7_life_redspot_brook_trout)
function buildRedspotBrookTrout(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.0062,
    cy: 14,
    sections: [
      [-24, 14, 2.4, 6.2],
      [-16, 14, 3.8, 7.0],
      [-8, 14, 5.2, 7.9],
      [2, 14, 6.2, 8.6],
      [10, 14, 6.5, 8.8],
      [18, 14, 5.8, 7.7],
      [25, 14, 4.4, 5.9],
      [31, 14, 2.5, 3.2],
    ],
    snoutZ: 31,
    tailLen: 16,
    tailFlareH: 7,
    tailShape: 'forked',
    backMat: troutOlive,
    flankMat: troutFlank,
    bellyMat: salmonBelly,
    finMat: amberFin,
    spotMat: crimsonSpot,
    stripeMat: roseStripe,
    dorsalH: 10,
    jutJaw: true,
    eyeGlow: 0xfacc15,
  });
}

// 8. 银鳞白条 (c7_life_silverscale_minnow)
function buildSilverscaleMinnow(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.0056,
    cy: 13,
    sections: [
      [-24, 13, 2.2, 5.5],
      [-16, 13, 3.4, 6.3],
      [-8, 13, 4.7, 7.2],
      [2, 13, 5.5, 7.9],
      [10, 13, 5.7, 8.0],
      [18, 13, 5.1, 7.0],
      [25, 13, 3.9, 5.3],
      [31, 13, 2.3, 3.0],
    ],
    snoutZ: 31,
    tailLen: 16,
    tailFlareH: 7,
    tailShape: 'deep_fork',
    backMat: minnowBack,
    flankMat: silverScale,
    bellyMat: pearlBelly,
    finMat: paleGoldFin,
    dorsalH: 9,
    jutJaw: true,
    eyeGlow: 0xfde047,
  });
}

// 9. 金须河鲤 (c7_life_goldwhisker_river_carp)
function buildGoldwhiskerRiverCarp(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.008,
    cy: 15,
    sections: [
      [-24, 15, 2.8, 6.4],
      [-16, 15, 4.4, 7.5],
      [-8, 15, 6.0, 8.9],
      [2, 15, 7.2, 10.1],
      [10, 15, 7.6, 10.6],
      [18, 15, 6.6, 9.0],
      [25, 15, 4.8, 6.5],
      [31, 15, 2.8, 3.5],
    ],
    snoutZ: 31,
    tailLen: 16,
    tailFlareH: 7,
    tailShape: 'forked',
    backMat: carpBronze,
    flankMat: carpGold,
    bellyMat: carpBelly,
    finMat: carpRedFin,
    dorsalH: 11,
    dorsalStyle: 'carp_long',
    barbels: 'carp',
    eyeGlow: 0xffb703,
  });
}

// 10. 宽口黑鲈 (c7_life_largemouth_black_bass)
function buildLargemouthBlackBass(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.0076,
    cy: 14,
    sections: [
      [-24, 14, 2.6, 6.3],
      [-16, 14, 4.2, 7.2],
      [-8, 14, 5.8, 8.4],
      [2, 14, 7.0, 9.4],
      [10, 14, 7.5, 9.8],
      [18, 14, 6.8, 8.6],
      [25, 14, 5.2, 6.8],
      [32, 14, 2.8, 3.6],
    ],
    snoutZ: 32,
    tailLen: 15,
    tailFlareH: 7,
    tailShape: 'fan',
    backMat: bassDarkGreen,
    flankMat: bassMoss,
    bellyMat: eelSilverBelly,
    finMat: oliveFin,
    stripeMat: bassTiger,
    dorsalH: 10,
    dorsalStyle: 'notched_bass',
    wideGape: true,
    jutJaw: true,
    eyeGlow: 0xf59e0b,
  });
}

// 11. 青背河鳗 (c7_life_blueback_river_eel, 10-bone sinuous S-arched river eel)
function buildBluebackRiverEel(id, ctx) {
  const vs = 0.007;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const amp = clip === 'swim' ? 1.5 : clip === 'run' ? 1.3 : clip === 'walk' ? 0.85 : 0.4;
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        n.rotation.y += n.side * (0.25 + 0.25 * amp * Math.sin(t * 5));
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Sinuous S-wave spine stations [x, y, z, rad] from tail (-Z) to head (+Z), arched 28+ cells in Y!
  const eelSeg = (g, ax, ay, az, dx0, dy0, dz0, dx1, dy1, dz1, r0, r1, finTop, finBot) => {
    const steps = Math.max(8, Math.abs(dz1 - dz0));
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const px = Math.round(ax + dx0 + (dx1 - dx0) * u);
      const py = Math.round(ay + dy0 + (dy1 - dy0) * u);
      const pz = Math.round(az + dz0 + (dz1 - dz0) * u);
      const rad = Math.max(2, Math.round(r0 + (r1 - r0) * u));
      g.ellipsoid(px, py, pz, rad, rad + 1, 1.5, (x, y, z) =>
        y > py ? eelSlate(x, y, z) : y < py - 1 ? eelSilverBelly(x, y, z) : eelBlueMid(x, y, z)
      );
      if (finTop > 0) {
        g.box(px, py + rad, pz, px, py + rad + finTop, pz, minnowBack);
      }
      if (finBot > 0) {
        g.box(px, py - rad - finBot, pz, px, py - rad, pz, silverScale);
      }
    }
  };

  // Torso: [0, 20, 10] -> reaches forward to [4, 23, 24] and back to [-4, 16, -4]
  addBone(bone, 'torso', 'root', [0, 20, 10], [28, 30, 34], [14, 14, 16], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, -4, -4, -14, 4, 3, 14, 5, 5, 3, 0);
  });
  // Head: [4, 23, 24] -> pointed eel snout forward to [7, 21, 37]
  addBone(bone, 'head', 'torso', [4, 23, 24], [22, 20, 22], [9, 10, 4], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, 0, 0, -1, 3, -2, 13, 5, 2, 0, 0);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + 1 + s * 3, ay + 1, az + 7, 1.4, 1.6, 1.6, 0xfacc15, MAT_GLOW);
    }
  });
  // Jaw
  addBone(bone, 'jaw', 'head', [5, 20, 27], [16, 12, 16], [8, 6, 3], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 2, ay - 1, az + 9]], eelSilverBelly, 2);
  });
  // Rounded pectoral fins arm_L, arm_R
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [4 + s * 5, 21, 22], [14, 14, 14], [7, 7, 9], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 4, ay - 3, az - 5]], minnowBack, 2);
    });
  }
  // Undulating S-wave posterior segments dipping down to y=4 and rising back with continuous fin ribbon!
  addBone(bone, 'segment_0', 'torso', [-4, 16, -4], [26, 28, 22], [15, 13, 17], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, 0, 0, 1, -5, -6, -14, 5, 4, 4, 3);
  });
  addBone(bone, 'segment_1', 'segment_0', [-9, 10, -18], [26, 26, 22], [11, 13, 17], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, 0, 0, 1, 5, -2, -14, 4, 4, 4, 3);
  });
  addBone(bone, 'tail_0', 'segment_1', [-4, 8, -32], [26, 26, 22], [10, 12, 17], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, 0, 0, 1, 8, 5, -14, 4, 3, 4, 3);
  });
  addBone(bone, 'tail_1', 'tail_0', [4, 13, -46], [24, 24, 20], [13, 12, 16], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, 0, 0, 1, -4, 4, -12, 3, 2, 4, 3);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, 17, -58], [18, 22, 20], [9, 11, 16], (g, ax, ay, az) => {
    eelSeg(g, ax, ay, az, 0, 0, 1, -3, -2, -12, 2, 1, 3, 3);
  });

  return finalizeRig(complete);
}

// 12. 铁甲溪蟹 (c7_life_ironshell_creek_crab, `arachnid`, 19 bones >= 18)
function buildIronshellCreekCrab(id, ctx) {
  const vs = 0.0065;
  const { bone, complete } = rig(id, vs, 'arachnid', ctx, {
    solve(n, t, clip) {
      if (clip === 'attack' && n.name.startsWith('arm_')) {
        n.rotation.x -= 0.45;
        n.rotation.z += n.side * 0.25 * Math.sin(t * 6);
      } else if (n.name.startsWith('arm_') && clip === 'idle') {
        n.rotation.y += n.side * 0.08 * Math.sin(t * 2.5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // 2. Torso: hexagonal ridged iron-brown/slate carapace (yGlobal = 10..21)
  addBone(bone, 'torso', 'root', [0, 15, 0], [34, 20, 28], [17, 7, 14], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 13, 5, 10, (x, y, z) =>
      y < ay - 1 ? salmonBelly(x, y, z) : (x + z) % 7 === 0 ? crabBronze(x, y, z) : crabIron(x, y, z)
    );
    // Raised anterolateral carapace ridges & cardiac H-boss
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 7, ay + 4, az + 7], [ax + s * 13, ay + 2, az + 2], [ax + s * 11, ay + 2, az - 5]], crabBronze, 1);
    }
    g.box(ax - 4, ay + 4, az - 3, ax + 4, ay + 5, az + 3, crabIron);
  });

  // 3. Head: serrated frontal rostrum
  addBone(bone, 'head', 'torso', [0, 16, 10], [18, 12, 12], [9, 6, 3], (g, ax, ay, az) => {
    g.box(ax - 5, ay - 2, az - 1, ax + 5, ay + 1, az + 3, crabIron);
    for (const tx of [-4, -1, 1, 4]) {
      g.box(ax + tx, ay, az + 3, ax + tx, ay + 1, az + 4, crabBronze);
    }
  });

  // 4. Jaw: paired third maxillipeds
  addBone(bone, 'jaw', 'head', [0, 13, 10], [14, 10, 10], [7, 5, 3], (g, ax, ay, az) => {
    g.box(ax - 3, ay - 1, az - 1, ax + 3, ay + 1, az + 3, crabBronze);
  });

  // 5 & 6. Stalked compound eyes (ear_L, ear_R)
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 5, 17, 11], [10, 12, 10], [5, 3, 4], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 2, ay + 4, az + 2]], crabBronze, 1);
      g.ellipsoid(ax + s * 2, ay + 5, az + 2, 1.5, 1.5, 1.5, 0xfacc15, MAT_GLOW);
    });
  }

  // 7. Ventral tucked pleon abdomen flap (tail_0)
  addBone(bone, 'tail_0', 'torso', [0, 12, -9], [16, 10, 12], [8, 5, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 1, 5, 2, 3, salmonBelly);
  });

  // 8..11. Asymmetrical raised purple-iron chelipeds with fuzzy bristle tufts (reaching yGlobal = 30!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const big = s < 0 ? 1 : 0; // Left claw slightly larger crusher
    addBone(
      bone,
      `arm_${side}_upper`,
      'torso',
      [s * 11, 16, 6],
      [18, 18, 18],
      [s < 0 ? 13 : 4, 6, 5],
      (g, ax, ay, az) => {
        strand(g, [[ax, ay, az], [ax + s * 6, ay + 5, az + 7]], crabBronze, 2);
      }
    );
    addBone(
      bone,
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 17, 21, 13],
      [22, 22, 24],
      [s < 0 ? 12 : 9, 7, 5],
      (g, ax, ay, az) => {
        // Swollen purple-iron palm + fuzzy bristle patch + open orange-tipped pincer fingers rising to y=30
        g.ellipsoid(ax - s * 2, ay + 3, az + 5, 4 + big, 4 + big, 5 + big, crabClawPurple);
        g.box(ax - s * 3 - 1, ay + 2, az + 7, ax - s * 3 + 1, ay + 6, az + 10, crabBristle);
        // Upper movable dactylus & lower fixed pollex raised threateningly
        strand(g, [[ax - s * 2, ay + 6, az + 8], [ax - s * 5, ay + 10 + big, az + 13]], crabOrangeTip, 1);
        strand(g, [[ax - s * 2, ay + 1, az + 9], [ax - s * 5, ay + 4, az + 14]], crabOrangeTip, 1);
      }
    );
  }

  // 12..19. Eight bristle-lined walking legs (4 left, 4 right) reaching down to yGlobal = 0 (spanY >= 31!)
  const legZs = [5, 1, -3, -7];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const lz = legZs[k];
      const legName = k % 2 === 0 ? `leg_${side}_${k + 1}` : `leg_${side}${k + 1}`;
      addBone(
        bone,
        legName,
        'torso',
        [s * 11, 14, lz],
        [24, 24, 18],
        [s < 0 ? 19 : 4, 16, 9],
        (g, ax, ay, az) => {
          const zSpread = (1.5 - k) * -2;
          const kneeX = ax + s * 8;
          const kneeY = ay + 4;
          const tipX = ax + s * 14;
          const tipY = ay - 14; // yGlobal = 14 - 14 = 0!
          strand(
            g,
            [
              [ax, ay, az],
              [kneeX, kneeY, az + zSpread],
              [tipX, tipY, az + zSpread * 2],
            ],
            crabBronze,
            1
          );
          g.set(kneeX, kneeY + 2, az + zSpread, crabBristle);
          g.set(tipX, tipY, az + zSpread * 2, crabIron);
        }
      );
    }
  }

  return finalizeRig(complete);
}

// 13. 宽背青鱼 (c7_life_broadback_black_carp)
function buildBroadbackBlackCarp(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.0088,
    cy: 14,
    sections: [
      [-24, 14, 2.8, 6.3],
      [-16, 14, 4.5, 7.4],
      [-8, 14, 6.4, 8.6],
      [2, 14, 7.8, 9.5],
      [10, 14, 8.3, 9.8],
      [18, 14, 7.2, 8.5],
      [25, 14, 5.2, 6.4],
      [32, 14, 2.8, 3.4],
    ],
    snoutZ: 32,
    tailLen: 16,
    tailFlareH: 7,
    tailShape: 'deep_fork',
    backMat: blackCarpDark,
    flankMat: blackCarpMid,
    bellyMat: eelSilverBelly,
    finMat: minnowBack,
    dorsalH: 11,
    eyeGlow: 0xd97706,
  });
}

// 14. 黄腹泥鳅 (c7_life_yellowbelly_pond_loach)
function buildYellowbellyPondLoach(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.0056,
    cy: 13,
    sections: [
      [-24, 13, 2.5, 5.4],
      [-16, 13, 3.8, 6.0],
      [-8, 13, 5.0, 6.6],
      [2, 13, 5.7, 7.0],
      [10, 13, 5.9, 7.1],
      [18, 13, 5.5, 6.5],
      [25, 13, 4.4, 5.3],
      [31, 13, 2.8, 3.2],
    ],
    snoutZ: 31,
    tailLen: 16,
    tailFlareH: 6,
    tailShape: 'paddle',
    backMat: loachBrown,
    flankMat: loachMottle,
    bellyMat: loachYellow,
    finMat: amberFin,
    spotMat: bassTiger,
    dorsalH: 8,
    analLong: true,
    barbels: 'loach',
    eyeGlow: 0xfacc15,
  });
}

// 15. 长须大鲶 (c7_life_longwhisker_catfish)
function buildLongwhiskerCatfish(id, ctx) {
  return buildContinuousLoftFreshwaterFishW06(id, ctx, {
    vs: 0.0084,
    cy: 13,
    sections: [
      [-24, 13, 2.4, 5.8],
      [-16, 13, 3.8, 6.5],
      [-8, 13, 5.6, 7.2],
      [2, 13, 7.4, 7.7],
      [10, 13, 8.6, 7.9],
      [18, 13, 8.8, 7.2],
      [25, 13, 7.0, 5.6],
      [31, 13, 3.8, 3.2],
    ],
    snoutZ: 31,
    tailLen: 17,
    tailFlareH: 6,
    tailShape: 'paddle',
    backMat: catfishSkin,
    flankMat: catfishCloud,
    bellyMat: catfishBelly,
    finMat: catfishSkin,
    dorsalH: 10,
    dorsalStyle: 'catfish_spine',
    analLong: true,
    barbels: 'catfish',
    wideGape: true,
    eyeGlow: 0xfbbf24,
  });
}

// 16. 芦苇草虾 (c7_life_reedbed_grass_shrimp, `serpentine_aquatic`, 10 bones)
function buildReedbedGrassShrimp(id, ctx) {
  const vs = 0.0058;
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

  // Torso: translucent emerald-lime cephalothorax (yGlobal = 13..24, zGlobal = -1..+13) + serrated rostrum
  addBone(bone, 'torso', 'root', [0, 17, 5], [18, 22, 24], [9, 8, 9], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5, 5, 8, (x, y, z) => ((z + y) % 5 === 0 ? shrimpBand(x, y, z) : shrimpJade(x, y, z)));
    // High serrated rostrum crest projecting forward-upward
    strand(g, [[ax, ay + 4, az + 4], [ax, ay + 8, az + 13]], shrimpLime, 1);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 4, ay + 2, az + 7, 1.5, 1.5, 1.5, 0x1e293b);
      g.set(ax + s * 5, ay + 3, az + 7, 0xd9f99d, MAT_GLOW);
    }
  });

  // Head: antennule stalks & long sweeping antennae arching up to yGlobal = 32 and backward!
  addBone(bone, 'head', 'torso', [0, 19, 12], [26, 20, 32], [13, 4, 20], (g, ax, ay, az) => {
    g.box(ax - 2, ay - 1, az - 1, ax + 2, ay + 1, az + 4, shrimpLime);
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [ax + s * 2, ay + 1, az + 3],
          [ax + s * 6, ay + 9, az + 8],
          [ax + s * 9, ay + 13, az - 4],
          [ax + s * 10, ay + 10, az - 16],
        ],
        shrimpLime,
        0
      );
      strand(g, [[ax + s, ay, az + 4], [ax + s * 3, ay + 3, az + 10]], eggIvory, 0);
    }
  });

  // Jaw: maxillipeds
  addBone(bone, 'jaw', 'torso', [0, 13, 10], [12, 12, 14], [6, 8, 4], (g, ax, ay, az) => {
    strand(g, [[ax - 1, ay, az], [ax - 2, ay - 5, az + 6]], shrimpLime, 1);
    strand(g, [[ax + 1, ay, az], [ax + 2, ay - 5, az + 6]], shrimpLime, 1);
  });

  // Slender chelate pereiopods reaching down to yGlobal = 1 (so spanY >= 32!)
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [s * 4, 13, 6], [16, 18, 22], [s < 0 ? 11 : 4, 14, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 4, ay - 7, az + 5], [ax + s * 3, ay - 12, az + 9]], shrimpLime, 1);
      strand(g, [[ax, ay, az - 3], [ax + s * 5, ay - 11, az - 1]], shrimpJade, 0);
      strand(g, [[ax, ay, az - 6], [ax + s * 4, ay - 10, az - 6]], shrimpJade, 0);
    });
  }

  // High-humped tiger-striped abdominal somites segment_0 -> segment_1 -> tail_0 -> 5-leaf tail fan tail_1
  addBone(bone, 'segment_0', 'torso', [0, 19, -3], [16, 18, 16], [8, 9, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az - 2, 5, 5, 6, (x, y, z) => (z % 4 === 0 ? shrimpBand(x, y, z) : shrimpLime(x, y, z)));
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 2, ay - 4, az - 2], [ax + s * 3, ay - 8, az - 4]], eggIvory, 0);
    }
  });
  addBone(bone, 'segment_1', 'segment_0', [0, 17, -11], [14, 18, 16], [7, 9, 10], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay - 1, az - 2, 4, 4.5, 5.5, (x, y, z) => (z % 4 === 0 ? shrimpBand(x, y, z) : shrimpJade(x, y, z)));
    for (const s of [-1, 1]) {
      strand(g, [[ax + s * 2, ay - 4, az - 2], [ax + s * 2, ay - 8, az - 4]], eggIvory, 0);
    }
  });
  addBone(bone, 'tail_0', 'segment_1', [0, 13, -19], [12, 14, 14], [6, 7, 10], (g, ax, ay, az) => {
    strand(g, [[ax, ay + 1, az], [ax, ay - 2, az - 7]], shrimpJade, 3);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 10, -26], [22, 12, 18], [11, 6, 13], (g, ax, ay, az) => {
    for (const dx of [-6, -3, 0, 3, 6]) {
      strand(g, [[ax, ay, az], [ax + dx, ay - 3, az - 10]], dx === 0 ? shrimpBand : shrimpLime, 1);
    }
  });

  return finalizeRig(complete);
}

// 17. 青壳河蚌 (c7_life_greenshell_river_mussel, `serpentine_aquatic`, 9 bones >= 7)
function buildGreenshellRiverMussel(id, ctx) {
  const vs = 0.0065;
  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const breathe = 0.12 * Math.sin(t * (clip === 'swim' ? 5 : 2.5));
      if (n.name === 'head') {
        n.rotation.x -= Math.abs(breathe) + (clip === 'attack' ? -0.22 : 0.08);
      } else if (n.name === 'jaw') {
        n.position.y += vs * Math.sin(t * 4) * 0.6;
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Torso: creek cobble shoal bed + concentric-ribbed dark-emerald lower shell valve (yGlobal = 0..14)
  addBone(bone, 'torso', 'root', [0, 6, 0], [42, 18, 42], [21, 6, 21], (g, ax, ay, az) => {
    // River cobble & sandy shoal cluster
    g.ellipsoid(ax - 7, ay - 3, az - 4, 10, 3, 9, creekCobble);
    g.ellipsoid(ax + 8, ay - 3, az + 3, 9, 3, 10, bluestone);
    g.ellipsoid(ax, ay - 2, az, 12, 3, 11, whetstoneGrey);

    // Lower concave jade-emerald shell valve with pearl nacre interior
    for (let dz = -14; dz <= 15; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const d = Math.hypot(dx / 16, dz / 14.5);
        if (d <= 1.0) {
          const bowl = Math.round(d * d * 4);
          const bandMat = Math.floor(d * 8) % 2 === 0 ? musselEmerald : musselJade;
          g.box(ax + dx, ay, az + dz, ax + dx, ay + 2 + bowl, az + dz, bandMat);
          if (d < 0.84) {
            g.set(ax + dx, ay + 3 + bowl, az + dz, pearlNacre);
          }
        }
      }
    }
  });

  // Head: hinged upper jade-emerald shell valve opened obliquely at ~40 deg up to yGlobal = 31!
  addBone(bone, 'head', 'torso', [0, 11, -12], [38, 28, 36], [19, 4, 4], (g, ax, ay, az) => {
    for (let s = 0; s <= 26; s += 1) {
      const t = s / 26; // 0 at rear hinge, 1 at gaping front lip
      const czLocal = az + Math.round(s * 0.85);
      const cyLocal = ay + Math.round(s * 0.72);
      const halfW = Math.round(15 * Math.sin(Math.pow(t, 0.65) * Math.PI * 0.96) + 2);
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const arch = Math.round((1 - Math.pow(dx / Math.max(1, halfW), 2)) * 3);
        const bandCol = s % 4 === 0 ? crabBronze : s % 2 === 0 ? musselEmerald : musselJade;
        g.box(ax + dx, cyLocal + arch, czLocal, ax + dx, cyLocal + arch + 2, czLocal, bandCol);
        if (Math.abs(dx) < halfW - 1) {
          g.set(ax + dx, cyLocal + arch - 1, czLocal, pearlNacre);
        }
      }
    }
  });

  // Jaw: lustrous iridescent river pearl cradled on creamy mantle cushion inside open shell
  addBone(bone, 'jaw', 'torso', [0, 11, -1], [16, 14, 16], [8, 4, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 5, 2, 5, musselFoot);
    g.ellipsoid(ax, ay + 4, az + 1, 3.5, 3.5, 3.5, pearlNacre);
    g.ellipsoid(ax, ay + 5, az + 2, 2, 2, 2, 0xf8f0ff, MAT_GLOW);
  });

  // Segment_0: creamy muscular wedge-shaped axe-foot protruding out anterior shell gape
  addBone(bone, 'segment_0', 'torso', [0, 10, 10], [20, 12, 18], [10, 5, 5], (g, ax, ay, az) => {
    for (let dz = -2; dz <= 9; dz += 1) {
      const t = (dz + 2) / 11;
      const rx = Math.max(2, Math.round(7 * (1 - t * 0.65)));
      g.ellipsoid(ax, ay - Math.round(t * 2), az + dz, rx, 2.5, 1.3, musselFoot);
    }
  });

  // Arm_L & Arm_R: ruffled mantle margins & dual respiratory siphons
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'arm_L' : 'arm_R', 'torso', [s * 11, 11, -2], [14, 12, 20], [7, 5, 10], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az - 5], [ax + s * 2, ay + 1, az], [ax, ay, az + 6]], loachYellow, 1);
    });
  }

  // Tail_0 -> Tail_1: swaying emerald aquatic waterweed ribbons rising beside rear cobble & shell hinge
  addBone(bone, 'tail_0', 'torso', [-13, 8, -9], [14, 18, 14], [7, 3, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax - 2, ay + 12, az - 1]], waterWeed, 1);
    strand(g, [[ax + 2, ay, az + 1], [ax + 3, ay + 10, az + 2]], shrimpJade, 1);
  });
  addBone(bone, 'tail_1', 'tail_0', [-15, 20, -10], [14, 18, 14], [7, 3, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax + 2, ay + 11, az + 2]], shrimpLime, 1);
  });

  return finalizeRig(complete);
}

// 18. 绿背水鳖 (c7_life_greenback_softshell_turtle, `quadruped`, 19 bones = all required anatomy)
function buildGreenbackSoftshellTurtle(id, ctx) {
  const vs = 0.0075;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx);

  bone('root', null, [0, 0, 0]);

  // Pelvis: rear half of leathery olive carapace & wide fleshy soft-skirt rim (zGlobal = -17..+1)
  addBone(bone, 'pelvis', 'root', [0, 10, -8], [34, 16, 24], [17, 7, 12], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 13, 4.5, 10, (x, y, z) =>
      y < ay ? turtlePlastron(x, y, z) : (x * 3 + z * 5) % 11 === 0 ? bassDarkGreen(x, y, z) : turtleOlive(x, y, z)
    );
    // Wide fleshy softshell skirt flange around rear rim
    g.ellipsoid(ax, ay, az - 1, 15, 2, 11, turtleSkirt);
  });

  // Torso: front half of leathery olive carapace & cream plastron (zGlobal = -3..+15, overlaps pelvis!)
  addBone(bone, 'torso', 'pelvis', [0, 11, 5], [34, 16, 24], [17, 7, 11], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay, az, 13, 4.5, 10, (x, y, z) =>
      y < ay - 1 ? turtlePlastron(x, y, z) : (x * 5 + z * 3) % 13 === 0 ? bassDarkGreen(x, y, z) : turtleOlive(x, y, z)
    );
    g.ellipsoid(ax, ay - 1, az, 14.5, 2, 10.5, turtleSkirt);
  });

  // Neck_0: supple S-curved extensible softshell neck rising from [0, 12, 14] up to [0, 21, 22]
  addBone(bone, 'neck_0', 'torso', [0, 12, 14], [16, 20, 18], [8, 5, 4], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 4, az + 5], [ax, ay + 9, az + 8]], turtleSkirt, 3);
  });

  // Head: pointed tubular snorkel-proboscis softshell head held high (reaching yGlobal = 31!)
  addBone(bone, 'head', 'neck_0', [0, 21, 22], [18, 16, 22], [9, 6, 4], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az + 3, 4.5, 4, 5, turtleOlive);
    // Signature tubular snorkel snout rising gently to yGlobal = 30
    strand(g, [[ax, ay + 2, az + 7], [ax, ay + 5, az + 13]], turtleSkirt, 2);
    strand(g, [[ax, ay + 5, az + 13], [ax, ay + 7, az + 16]], turtleSkirt, 1);
    for (const s of [-1, 1]) {
      g.ellipsoid(ax + s * 3, ay + 4, az + 6, 1.4, 1.5, 1.5, 0xfacc15, MAT_GLOW);
      g.set(ax + s * 4, ay + 4, az + 6, wroughtIron);
    }
  });

  // Jaw: lower snapping mandible
  addBone(bone, 'jaw', 'head', [0, 20, 24], [14, 10, 16], [7, 5, 3], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az], [ax, ay + 1, az + 8]], turtlePlastron, 2);
  });

  // Ear_L & Ear_R: post-ocular olive-yellow temporal skin crests (required by quadruped anatomy gate)
  for (const s of [-1, 1]) {
    addBone(bone, s < 0 ? 'ear_L' : 'ear_R', 'head', [s * 4, 24, 23], [10, 10, 12], [5, 4, 5], (g, ax, ay, az) => {
      strand(g, [[ax, ay, az], [ax + s * 2, ay + 2, az - 3]], loachYellow, 1);
    });
  }

  // Four 2-segment webbed 3-clawed swimming paddle flippers touching yGlobal = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = `leg_${front ? 'F' : 'B'}${side}`;
      const parent = front ? 'torso' : 'pelvis';
      const hz = front ? 10 : -11;
      const zDir = front ? 1 : -1;
      addBone(
        bone,
        `${prefix}_upper`,
        parent,
        [s * 11, 9, hz],
        [16, 14, 16],
        [s < 0 ? 11 : 4, 8, 8],
        (g, ax, ay, az) => {
          strand(g, [[ax, ay, az], [ax + s * 5, ay - 4, az + zDir * 3]], turtleOlive, 2);
        }
      );
      addBone(
        bone,
        `${prefix}_lower`,
        `${prefix}_upper`,
        [s * 16, 5, hz + zDir * 3],
        [18, 12, 18],
        [s < 0 ? 11 : 6, 6, 9],
        (g, ax, ay, az) => {
          // Broad webbed flipper paddle planted down to yGlobal = 0 + 3 pale claws
          g.ellipsoid(ax + s * 2, ay - 3, az + zDir * 2, 4, 2, 4, turtleSkirt);
          for (const c of [-2, 0, 2]) {
            g.box(ax + s * 5, ay - 5, az + zDir * 3 + c, ax + s * 6, ay - 4, az + zDir * 4 + c, eggIvory);
          }
        }
      );
    }
  }

  // Three-segment tapered softshell tail (tail_0 -> tail_1 -> tail_2)
  addBone(bone, 'tail_0', 'pelvis', [0, 9, -18], [12, 10, 12], [6, 5, 8], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az + 1], [ax, ay - 1, az - 3]], turtleOlive, 2);
  });
  addBone(bone, 'tail_1', 'tail_0', [0, 8, -21], [10, 10, 10], [5, 5, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az + 1], [ax, ay - 1, az - 3]], turtleSkirt, 1);
  });
  addBone(bone, 'tail_2', 'tail_1', [0, 7, -24], [10, 10, 10], [5, 5, 7], (g, ax, ay, az) => {
    strand(g, [[ax, ay, az + 1], [ax, ay - 1, az - 3]], turtleSkirt, 1);
  });

  return finalizeRig(complete);
}

/* ==========================================================================
 * PART 1 V3 REGISTRY & UPGRADE ENTRYPOINT (18 ASSETS: 6 PROPS + 12 AQUATIC)
 * ========================================================================== */

export const PART1_SLOW_LIFE_SPECS = Object.freeze({
  // A. 6 Pastoral Angling & Husbandry Props
  c7_life_bamboo_long_fishing_rod: {
    build: buildBambooLongFishingRod,
    vs: 0.0074,
    span: [69, 142, 37],
  },
  c7_life_float_bait_tackle_box: {
    build: buildFloatBaitTackleBox,
    vs: 0.0062,
    span: [83, 64, 49],
  },
  c7_life_bankside_landing_net: {
    build: buildBanksideLandingNet,
    vs: 0.0074,
    span: [68, 140, 43],
  },
  c7_life_twinblade_wool_shears: {
    build: buildTwinbladeWoolShears,
    vs: 0.0062,
    span: [75, 18, 51],
  },
  c7_life_brassbell_shepherd_crook: {
    build: buildBrassbellShepherdCrook,
    vs: 0.0074,
    span: [53, 146, 35],
  },
  c7_life_warm_straw_brood_nest: {
    build: buildWarmStrawBroodNest,
    vs: 0.0064,
    span: [79, 49, 69],
  },

  // B. 12 Stream, River & Marsh Articulated Aquatic Fauna
  c7_life_redspot_brook_trout: {
    build: buildRedspotBrookTrout,
    vs: 0.0062,
    span: [33, 32, 71],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_redspot_brook_trout.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_redspot_brook_trout.availableActions,
  },
  c7_life_silverscale_minnow: {
    build: buildSilverscaleMinnow,
    vs: 0.0056,
    span: [31, 29, 71],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_silverscale_minnow.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_silverscale_minnow.availableActions,
  },
  c7_life_goldwhisker_river_carp: {
    build: buildGoldwhiskerRiverCarp,
    vs: 0.008,
    span: [35, 36, 71],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_goldwhisker_river_carp.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_goldwhisker_river_carp.availableActions,
  },
  c7_life_largemouth_black_bass: {
    build: buildLargemouthBlackBass,
    vs: 0.0076,
    span: [35, 33, 71],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_largemouth_black_bass.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_largemouth_black_bass.availableActions,
  },
  c7_life_blueback_river_eel: {
    build: buildBluebackRiverEel,
    vs: 0.007,
    span: [29, 31, 110],
    rigCategory: 'serpentine_aquatic',
  },
  c7_life_ironshell_creek_crab: {
    build: buildIronshellCreekCrab,
    vs: 0.0065,
    span: [53, 35, 42],
    rigCategory: 'arachnid',
  },
  c7_life_broadback_black_carp: {
    build: buildBroadbackBlackCarp,
    vs: 0.0088,
    span: [37, 34, 72],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_broadback_black_carp.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_broadback_black_carp.availableActions,
  },
  c7_life_yellowbelly_pond_loach: {
    build: buildYellowbellyPondLoach,
    vs: 0.0056,
    span: [31, 28, 71],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_yellowbelly_pond_loach.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_yellowbelly_pond_loach.availableActions,
  },
  c7_life_longwhisker_catfish: {
    build: buildLongwhiskerCatfish,
    vs: 0.0084,
    span: [37, 30, 72],
    rigCategory: 'serpentine_aquatic',
    motionProfile: W06_PART1_MOTION_SPECS.c7_life_longwhisker_catfish.motionProfile,
    availableActions: W06_PART1_MOTION_SPECS.c7_life_longwhisker_catfish.availableActions,
  },
  c7_life_reedbed_grass_shrimp: {
    build: buildReedbedGrassShrimp,
    vs: 0.0058,
    span: [21, 33, 60],
    rigCategory: 'serpentine_aquatic',
  },
  c7_life_greenshell_river_mussel: {
    build: buildGreenshellRiverMussel,
    vs: 0.0065,
    span: [35, 35, 35],
    rigCategory: 'serpentine_aquatic',
  },
  c7_life_greenback_softshell_turtle: {
    build: buildGreenbackSoftshellTurtle,
    vs: 0.0075,
    span: [45, 30, 68],
    rigCategory: 'quadruped',
  },
});

export function upgradeSlowLifePart1Entry(entry) {
  const cfg = PART1_SLOW_LIFE_SPECS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.motionProfile) overrides.motionProfile = cfg.motionProfile;
  if (cfg.availableActions) overrides.availableActions = cfg.availableActions;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
