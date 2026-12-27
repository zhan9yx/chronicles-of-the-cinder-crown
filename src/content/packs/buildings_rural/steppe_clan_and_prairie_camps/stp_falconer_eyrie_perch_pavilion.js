/**
 * @file src/content/packs/buildings_rural/steppe_clan_and_prairie_camps/stp_falconer_eyrie_perch_pavilion.js
 * Falconer Eyrie Perch Pavilion (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (5.20m W x 5.60m H x 4.80m D):
 * - Elevated open-timber steppe hunter's lookout deck (y = 22 = 1.10m) on battered cedar stilts,
 *   stone footing piers & X-cross diagonal bracing above a natural granite-sandstone outcrop
 * - Broad front staircase ramp at +Z (1.20m clear width >= 0.95m, unobstructed entry)
 * - Carved falconer hawk-perch T-posts & bow-perches with leather grips & brass tether rings
 * - Dramatic pitched fur-and-canvas shade awning (y = 68..111 -> 5.60m) with tufted wolf-fur trim,
 *   solidly anchored ridge poles, rope guy braces & fluttering silk falconer pennants
 * - Hung wolf pelts draped over guardrails & hanging frame crossbeams
 * - Prominent glowing bronze ember brazier (`emissive_rune`) on dressed stone deck heat-pad
 * - Ground-level archery target stand with painted bullseye straw butt & feathered arrows
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawFlutterStreamer6,
  drawLine6,
  drawPolylineTapered6,
  drawSteppeBrazier,
  finishSteppeHandle,
  hash2,
  makeSteppePalettes,
  pinSteppeFootprint,
} from './steppe_helpers.js';

export const entryId = 'stp_falconer_eyrie_perch_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'silk',
  'fur',
  'feather',
  'brass',
  'iron',
  'emissive_rune',
]);

function drawWolfPeltHang(g, wx, wyTop, wz, dirZ, halfW, length, p) {
  // Sculpted 2-vox thick wolf pelt draped over rail/beam (shoulders, torso, tapered tail)
  for (let row = 0; row < length; row += 1) {
    const t = row / Math.max(1, length - 1);
    const wy = wyTop - row;
    let curW = halfW;
    if (t < 0.22) curW = halfW + 1; // wide shoulders/forelegs
    else if (t > 0.68) curW = Math.max(1, Math.round(halfW * (1 - (t - 0.68) / 0.42))); // tapered tail
    const sway = Math.round(Math.sin(t * Math.PI * 2) * 0.5);
    const pz = wz + dirZ * sway;
    for (let dx = -curW; dx <= curW; dx += 1) {
      const isBackStripe = Math.abs(dx) <= 1;
      const tone = isBackStripe ? p.horseHairDark : p.wolfFur;
      g.set(wx + dx, wy, pz, tone(wx + dx, wy, pz), 'fur');
      g.set(wx + dx, wy, pz + dirZ, shadeColorHex(tone(wx + dx, wy, pz + dirZ), 0.90), 'fur');
    }
  }
}

function drawHawkPerchPost(g, px, deckY, pz, postH, perchSpan, p, addFeather = true) {
  // Solidly mortised carved cedar perch post rising from lookout deck
  g.box(px - 2, deckY, pz - 2, px + 2, deckY + 2, pz + 2, p.brassAged, 'brass');
  g.box(px - 1, deckY + 2, pz - 1, px + 1, deckY + postH, pz + 1, p.cedarDark, 'timber');
  g.box(px - 2, deckY + Math.floor(postH * 0.55), pz - 2, px + 2, deckY + Math.floor(postH * 0.55) + 1, pz + 2, p.brassGold, 'brass');
  // Wide leather-wrapped T-bar hawk perch with turned end bosses
  g.box(px - perchSpan, deckY + postH - 1, pz - 1, px + perchSpan, deckY + postH + 1, pz + 1, p.horseHairDark, 'fur');
  g.box(px - perchSpan - 1, deckY + postH - 1, pz - 1, px - perchSpan, deckY + postH + 1, pz + 1, p.brassGold, 'brass');
  g.box(px + perchSpan, deckY + postH - 1, pz - 1, px + perchSpan + 1, deckY + postH + 1, pz + 1, p.brassGold, 'brass');
  // Tether ring loop on post neck
  g.box(px - 1, deckY + postH - 5, pz + 2, px + 1, deckY + postH - 3, pz + 2, p.ironDark, 'iron');
  if (addFeather) {
    // Stylized hawk feathers tied as falconer charm below T-bar
    drawLine6(g, px + 2, deckY + postH - 2, pz, px + 3, deckY + postH - 7, pz + 1, p.eagleFeather, 'feather', 0.65);
    drawLine6(g, px - 2, deckY + postH - 2, pz, px - 3, deckY + postH - 6, pz - 1, p.featherTip, 'feather', 0.65);
  }
}

function drawArcheryTargetStand(g, tx, baseY, tz, p) {
  // Grounded cedar tripod A-frame supporting round straw bullseye target facing +Z
  g.box(tx - 6, baseY, tz + 2, tx - 4, baseY + 1, tz + 4, p.graniteRaw, 'stone');
  g.box(tx + 4, baseY, tz + 2, tx + 6, baseY + 1, tz + 4, p.graniteRaw, 'stone');
  g.box(tx - 1, baseY, tz - 8, tx + 1, baseY + 1, tz - 5, p.graniteRaw, 'stone');
  drawLine6(g, tx - 5, baseY + 1, tz + 3, tx, baseY + 28, tz - 1, p.cedarDark, 'timber', 1.0);
  drawLine6(g, tx + 5, baseY + 1, tz + 3, tx, baseY + 28, tz - 1, p.cedarDark, 'timber', 1.0);
  drawLine6(g, tx, baseY + 1, tz - 7, tx, baseY + 28, tz - 1, p.cedarDark, 'timber', 1.0);
  // Thick round woven straw target butt centered at (tx, baseY + 16, tz + 1)
  const ty = baseY + 16;
  const r = 8.4;
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > r) continue;
      for (let dz = -2; dz <= 2; dz += 1) {
        let col = p.hayGold(tx + dx, ty + dy, tz + dz);
        let mat = 'thatch';
        if (dz === 2) {
          // Concentric painted archery bullseye rings on front face
          if (d < 2.1) { col = 0xdeb034; mat = 'fabric'; }
          else if (d < 4.2) { col = 0xb22825; mat = 'fabric'; }
          else if (d < 6.4) { col = 0xe6dece; mat = 'fabric'; }
          else { col = 0x243b6e; mat = 'fabric'; }
        }
        g.set(tx + dx, ty + dy, tz + dz + 1, col, mat);
      }
    }
  }
  // Two feathered steppe arrows lodged firmly into target butt (LOD1-safe thickness!)
  for (const [ax, ay, az] of [[tx - 2, ty + 2, tz + 3], [tx + 1, ty - 1, tz + 3]]) {
    const ox = ax < tx ? -1 : 1;
    drawLine6(g, ax, ay, tz + 2, ax + ox, ay + 1, az + 6, p.cedarTimber, 'timber', 0.95);
    drawLine6(g, ax + ox, ay + 1, az + 5, ax + ox, ay + 1, az + 7, p.silkCrimson, 'feather', 1.0);
  }
}

function buildGrid() {
  const dimX = 112;
  const dimY = 120;
  const dimZ = 104;
  const cx = 56;
  const cz = 52;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // X: [4..107] = 104 vox = 5.20m, Y: [0..111] = 112 vox = 5.60m, Z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 107;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeSteppePalettes(521);

  const deckY = 22; // 1.10m high open lookout deck!
  const deckX0 = cx - 36; // 20
  const deckX1 = cx + 36; // 92
  const deckZ0 = cz - 30; // 22
  const deckZ1 = cz + 18; // 70

  // 1. Stepped Prairie Granite Outcrop Plinth Base & Front Apron (y = 0..4)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx / 50, dz / 46);
      const inEntryApron = Math.abs(dx) <= 42 && z >= cz + 10 && z <= zMax - 2 && Math.abs(dx) + (z - (cz + 14)) < 74;
      if (dist > 1.0 && !inEntryApron) continue;
      const mound = dist < 0.72 ? 3 : dist < 0.88 ? 2 : 1;
      for (let y = 0; y <= mound; y += 1) {
        const isDressed = y === mound && z >= cz + 18 && Math.abs(dx) <= 22;
        g.set(x, y, z, isDressed ? p.sandstoneXY(x, y, z) : p.graniteRaw(x, y, z), isDressed ? 'ashlar' : 'stone');
      }
    }
  }
  pinSteppeFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.graniteRaw, 'stone');

  // 2. Six Battered Cedar Support Stilts, Stone Footing Piers & Cross-Braces
  const stiltXs = [deckX0 + 3, cx, deckX1 - 3];
  const stiltZs = [deckZ0 + 3, deckZ1 - 3];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      // Dressed stone footing pier grounding stilts at y = 0..7
      g.box(sx - 4, 0, sz - 4, sx + 4, 7, sz + 4, p.sandstoneXY, 'ashlar');
      g.box(sx - 5, 0, sz - 5, sx + 5, 3, sz + 5, p.graniteXZ, 'stone');
      // Heavy 4x4 cedar corner stilt rising solidly up to support deck beams (outer four continue to roof!)
      const isCorner = sx !== cx;
      const topY = isCorner ? (sz === deckZ0 + 3 ? 76 : 66) : deckY;
      g.box(sx - 2, 7, sz - 2, sx + 2, topY, sz + 2, p.cedarDark, 'timber');
      // Iron tie-straps & brass corner brackets
      g.box(sx - 3, 18, sz - 3, sx + 3, 20, sz + 3, p.ironDark, 'iron');
      if (isCorner) {
        g.box(sx - 3, 44, sz - 3, sx + 3, 46, sz + 3, p.brassAged, 'brass');
      }
    }
  }
  // X-cross diagonal timber bracing between rear and side stilts
  drawBeam6(g, deckX0 + 3, 7, deckZ0 + 3, cx, deckY - 2, deckZ0 + 3, p.cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, cx, 7, deckZ0 + 3, deckX0 + 3, deckY - 2, deckZ0 + 3, p.cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, deckX1 - 3, 7, deckZ0 + 3, cx, deckY - 2, deckZ0 + 3, p.cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, cx, 7, deckZ0 + 3, deckX1 - 3, deckY - 2, deckZ0 + 3, p.cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, deckX0 + 3, 7, deckZ0 + 3, deckX0 + 3, deckY - 2, deckZ1 - 3, p.cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, deckX1 - 3, 7, deckZ0 + 3, deckX1 - 3, deckY - 2, deckZ1 - 3, p.cedarTimber, 'timber', 1, 1, 1);

  // Under-deck horizontal timber floor joists & main deck plank platform (y = 20..22)
  g.box(deckX0 - 2, deckY - 3, deckZ0 - 2, deckX1 + 2, deckY - 1, deckZ1 + 2, p.cedarDark, 'timber');
  for (let z = deckZ0 - 3; z <= deckZ1 + 3; z += 1) {
    for (let x = deckX0 - 3; x <= deckX1 + 3; x += 1) {
      const plankShade = ((x >> 2) & 1) === 0 ? 1.0 : 0.91;
      g.set(x, deckY, z, shadeColorHex(p.cedarTimber(x, deckY, z), plankShade), 'timber');
    }
  }
  // Stepped front lookout deck prow extending toward -Z prairie wind
  g.box(cx - 16, deckY - 2, deckZ0 - 11, cx + 16, deckY, deckZ0 - 1, p.cedarTimber, 'timber');
  drawBeam6(g, cx - 12, 6, deckZ0 - 2, cx - 12, deckY - 2, deckZ0 - 9, p.cedarDark, 'timber', 1, 1, 1);
  drawBeam6(g, cx + 12, 6, deckZ0 - 2, cx + 12, deckY - 2, deckZ0 - 9, p.cedarDark, 'timber', 1, 1, 1);

  // 3. Broad Front Timber Staircase Ramp (+Z, 24 vox = 1.20m clear width >= 0.95m!)
  const stX0 = cx - 12; // 44
  const stX1 = cx + 11; // 67 => 24 vox = 1.20m clear width!
  const stepCount = 9;
  for (let s = 0; s < stepCount; s += 1) {
    const sy = 4 + s * 2;
    const sz = deckZ1 + 24 - s * 2;
    g.box(stX0, 1, sz, stX1, sy, sz + 2, p.cedarTimber, 'timber');
    g.box(stX0, sy, sz, stX1, sy, sz, p.endgrain, 'endgrain');
  }
  // Sloped timber stair stringer side rails grounded cleanly into front stone plinth
  drawBeam6(g, stX0 - 2, 2, deckZ1 + 26, stX0 - 2, deckY + 12, deckZ1 + 3, p.cedarDark, 'timber', 1, 2, 1);
  drawBeam6(g, stX1 + 1, 2, deckZ1 + 26, stX1 + 1, deckY + 12, deckZ1 + 3, p.cedarDark, 'timber', 1, 2, 1);
  g.box(stX0 - 3, 2, deckZ1 + 24, stX0 - 1, 14, deckZ1 + 27, p.cedarDark, 'timber');
  g.box(stX1, 2, deckZ1 + 24, stX1 + 2, 14, deckZ1 + 27, p.cedarDark, 'timber');

  // Carved perimeter lookout guardrails (open clear at +Z stair landing!)
  // Side rails
  for (const rx of [deckX0 - 2, deckX1 + 1]) {
    g.box(rx, deckY + 14, deckZ0 - 2, rx + 1, deckY + 16, deckZ1 + 2, p.cedarTimber, 'timber');
    g.box(rx, deckY + 7, deckZ0 - 2, rx + 1, deckY + 9, deckZ1 + 2, p.cedarDark, 'timber');
    for (let z = deckZ0 + 4; z <= deckZ1 - 4; z += 8) {
      g.box(rx, deckY + 1, z, rx + 1, deckY + 14, z + 1, p.cedarDark, 'timber');
    }
  }
  // Front-flank rails flanking stair landing (leaving stX0..stX1 wide open!)
  for (const [rx0, rx1] of [[deckX0 - 2, stX0 - 2], [stX1 + 1, deckX1 + 2]]) {
    g.box(rx0, deckY + 14, deckZ1 + 1, rx1, deckY + 16, deckZ1 + 2, p.cedarTimber, 'timber');
    g.box(rx0, deckY + 7, deckZ1 + 1, rx1, deckY + 9, deckZ1 + 2, p.cedarDark, 'timber');
  }
  // Rear lookout prow rails (-Z)
  g.box(deckX0 - 2, deckY + 14, deckZ0 - 2, cx - 16, deckY + 16, deckZ0 - 1, p.cedarTimber, 'timber');
  g.box(cx + 16, deckY + 14, deckZ0 - 2, deckX1 + 2, deckY + 16, deckZ0 - 1, p.cedarTimber, 'timber');
  g.box(cx - 16, deckY + 14, deckZ0 - 11, cx + 16, deckY + 16, deckZ0 - 10, p.cedarTimber, 'timber');
  g.box(cx - 16, deckY + 1, deckZ0 - 11, cx - 15, deckY + 15, deckZ0 - 1, p.cedarDark, 'timber');
  g.box(cx + 15, deckY + 1, deckZ0 - 11, cx + 16, deckY + 15, deckZ0 - 1, p.cedarDark, 'timber');

  // 4. Sweeping Fur-and-Canvas Shade Awning (y = 66..111 -> 5.60m!)
  // Towering sloped ridge mast framing the dramatic falconer eyrie silhouette
  const mastX = cx;
  const mastZ = deckZ0 + 5;
  drawBeam6(g, mastX, 74, mastZ - 2, mastX, 108, mastZ + 4, p.cedarDark, 'timber', 2, 2, 2);
  g.box(mastX - 2, 108, mastZ + 2, mastX + 2, 111, mastZ + 6, p.brassGold, 'brass'); // exact y = 111 = 5.60m!
  // Sturdy cantilevered rear-to-front timber rafters connecting corner posts to tall ridge
  drawBeam6(g, deckX0 + 3, 76, deckZ0 + 3, mastX, 92, mastZ, p.cedarTimber, 'timber', 1, 2, 1);
  drawBeam6(g, deckX1 - 3, 76, deckZ0 + 3, mastX, 92, mastZ, p.cedarTimber, 'timber', 1, 2, 1);
  drawBeam6(g, deckX0 + 3, 66, deckZ1 - 3, deckX0 + 3, 76, deckZ0 + 3, p.cedarTimber, 'timber', 1, 2, 1);
  drawBeam6(g, deckX1 - 3, 66, deckZ1 - 3, deckX1 - 3, 76, deckZ0 + 3, p.cedarTimber, 'timber', 1, 2, 1);
  // Central support post anchoring ridge mast down onto solid deck frame rear edge
  g.box(cx - 2, deckY, deckZ0 + 1, cx + 2, 92, deckZ0 + 5, p.cedarDark, 'timber');
  g.box(cx - 3, 72, deckZ0, cx + 3, 74, deckZ0 + 6, p.brassAged, 'brass');

  // Sweeping asymmetric woven canvas canopy sloped from high rear ridge (-Z) down to front eave (+Z)
  for (let z = deckZ0 - 10; z <= deckZ1 + 10; z += 1) {
    const tZ = (z - (deckZ0 - 10)) / (deckZ1 - deckZ0 + 20);
    for (let x = deckX0 - 8; x <= deckX1 + 8; x += 1) {
      const tX = Math.abs(x - cx) / ((deckX1 - deckX0) * 0.5 + 8);
      const ridgeH = 92 - tZ * 25;
      const sideDrop = tX * tX * 14;
      const billow = Math.sin(tZ * Math.PI) * 2.5 - Math.cos(tX * Math.PI * 0.5) * 1.5;
      const y = Math.round(ridgeH - sideDrop + billow);
      const isEdge = x <= deckX0 - 6 || x >= deckX1 + 6 || z <= deckZ0 - 8 || z >= deckZ1 + 8;
      if (isEdge) {
        // Thick tufted wolf-fur trim edging shade canopy!
        g.box(x, y - 2, z, x, y + 1, z, p.wolfFur, 'fur');
      } else {
        // Striped cream / ochre / crimson steppe woven awning canvas (2 vox thick!)
        const stripe = Math.floor((x - deckX0) / 8) % 4;
        const col = stripe === 0 ? 0x9c2924 : (stripe === 2 ? 0xd9a132 : p.feltCream(x, y, z));
        const mat = (stripe === 0 || stripe === 2) ? 'fabric' : 'fabric';
        g.set(x, y, z, shadeColorHex(col, 0.96 + (hash2(x >> 2, z >> 2, 541) - 0.5) * 0.08), mat);
        g.set(x, y + 1, z, shadeColorHex(col, 1.03), mat);
      }
    }
  }
  // Dramatic tall angled guy-ropes anchoring outer canopy front corners straight down to deck stilts!
  drawLine6(g, deckX0 - 6, 56, deckZ1 + 7, deckX0 + 3, deckY + 14, deckZ1 - 3, p.horseHairDark, 'fur', 1.15);
  drawLine6(g, deckX1 + 6, 56, deckZ1 + 7, deckX1 - 3, deckY + 14, deckZ1 - 3, p.horseHairDark, 'fur', 1.15);
  // Fluttering gold & teal silk falconer banner ribbons streaming off high ridge mast
  drawFlutterStreamer6(g, mastX + 2, 102, mastZ + 4, 18, 1, 0.25, 3, p.silkGold, 71);
  drawFlutterStreamer6(g, mastX + 2, 96, mastZ + 4, 15, 1, -0.2, 2, p.silkTeal, 89);

  // 5. Elevated Carved Hawk-Perch Posts, Glowing Bronze Brazier & Hung Wolf Pelts
  drawHawkPerchPost(g, deckX0 + 10, deckY + 1, deckZ1 - 10, 22, 7, p, true);
  drawHawkPerchPost(g, deckX1 - 10, deckY + 1, deckZ1 - 10, 24, 7, p, true);
  drawHawkPerchPost(g, cx, deckY + 1, deckZ0 - 6, 28, 9, p, true); // tall prow eyrie hawk-perch!

  // Prominent glowing bronze ember brazier seated on dressed stone deck heat-pad
  g.box(cx - 8, deckY, deckZ0 + 16, cx + 8, deckY + 2, deckZ0 + 32, p.graniteXZ, 'ashlar');
  drawSteppeBrazier(g, cx, deckY + 3, deckZ0 + 24, 5, p.brassGold, p.ironDark, p.emberGlow, true);

  // Hung silver-grey wolf pelts draped over side railings & hanging frame crossbeams
  drawWolfPeltHang(g, deckX0 - 2, deckY + 15, deckZ0 + 18, -1, 4, 17, p);
  drawWolfPeltHang(g, deckX1 + 1, deckY + 15, deckZ0 + 20, 1, 4, 16, p);
  // Suspended pelt rack banner under canopy left beam
  g.box(deckX0 + 6, 56, deckZ0 + 4, deckX0 + 20, 58, deckZ0 + 6, p.cedarDark, 'timber');
  drawWolfPeltHang(g, deckX0 + 13, 56, deckZ0 + 5, 1, 4, 18, p);

  // 6. Ground-Level Archery Target Stand (+X, +Z) & Under-Deck Firewood Shelter
  drawArcheryTargetStand(g, cx + 32, 2, cz + 30, p);
  // Under-deck firewood stack tucked solidly beside rear pier
  g.box(cx - 24, 2, cz - 8, cx - 8, 5, cz + 2, p.cedarDark, 'timber');
  for (let row = 0; row < 2; row += 1) {
    for (let lx = cx - 22; lx <= cx - 10; lx += 4) {
      g.box(lx, 6 + row * 4, cz - 7, lx + 2, 9 + row * 4, cz + 1, p.cedarTimber, 'timber');
      g.box(lx + 1, 7 + row * 4, cz + 1, lx + 1, 8 + row * 4, cz + 1, p.endgrain, 'endgrain');
    }
  }
  // Curved decorative eagle-talon brass prow horn framing lookout nose (-Z)
  drawPolylineTapered6(g, [[cx - 10, deckY + 14, deckZ0 - 11], [cx, deckY + 19, deckZ0 - 14], [cx + 10, deckY + 14, deckZ0 - 11]], [1.1, 1.3, 1.1], p.brassGold, 'brass');

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_lookout_deck`,
    minX: -1.8,
    maxX: 1.8,
    minZ: -1.5,
    maxZ: 0.9,
    topY: 1.1,
    bottomY: 0.95,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_front_entry_apron`,
    minX: -2.0,
    maxX: 2.0,
    minZ: 1.5,
    maxZ: 2.35,
    topY: 0.15,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_under_deck_shelter`,
    minX: -1.6,
    maxX: 1.6,
    minZ: -1.2,
    maxZ: 0.6,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
]);

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishSteppeHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    heightGroundShade: 0.12,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '驯鹰人高台凉亭',
  nameEn: 'Falconer Eyrie Perch Pavilion',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
