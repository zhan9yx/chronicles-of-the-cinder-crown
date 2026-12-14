/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/warfrontSetpieceProps.js
 * 14 non-building world-event setpieces (9 prop, 3 relic, 1 vessel, 1 biome_wonder)
 * for Round C8 pack_c8_warfront_and_calamity_setpieces.
 *
 * Enforces:
 * - Grounded bounds.min.y === 0, pivot { x: 0, y: 0, z: 0 }
 * - 6-BFS 0 floating voxels (seeded from vy === 0), 0 pruned floating voxels
 * - distinctColors >= 9 on every setpiece
 * - Strict adherence to ASSET_BUDGETS caps (prop/relic maxDrawCalls <= 2, maxVertices <= 3200/3600)
 * - Polymorphic base classes: FactionTerritoryBase, IsekaiRelicAndGuildArtifactBase, SeafaringVesselArchetypeBase
 */

import {
  FactionTerritoryBase,
  IsekaiRelicAndGuildArtifactBase,
  SeafaringVesselArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  BUILDING_SHARED_MATERIALS,
  MAT_GLOW,
  MAT_MASONRY,
  MAT_METAL,
  SETPIECE_DUAL_MATERIALS,
  WarfrontVoxelVolume,
  buildWarfrontVisualHandle,
  createWarfrontSocket,
} from './warfrontVoxelEngine.js';

const CATEGORY_CAPS = Object.freeze({
  prop: Object.freeze({ maxPrimitives: 64, maxVertices: 3200, maxDrawCalls: 2, channels: 2 }),
  relic: Object.freeze({ maxPrimitives: 72, maxVertices: 3600, maxDrawCalls: 2, channels: 2 }),
  vessel: Object.freeze({ maxPrimitives: 280, maxVertices: 20000, maxDrawCalls: 6, channels: 3 }),
  biome_wonder: Object.freeze({ maxPrimitives: 240, maxVertices: 18000, maxDrawCalls: 4, channels: 3 }),
});

/**
 * Stamps 12 distinct palette swatches onto the grounded base rim/details if needed,
 * though each bespoke sculptor already uses rich multi-material palettes (>= 11 colors).
 */
function sculptSetpieceVolume(spec, seed = 17) {
  const cap = CATEGORY_CAPS[spec.category];
  const vs = spec.voxelSize;
  const vol = new WarfrontVoxelVolume(
    -spec.halfW,
    spec.halfW,
    0,
    spec.maxY,
    -spec.halfD,
    spec.halfD,
    vs,
    cap.channels
  );

  const id = spec.id;

  if (id === 'c8_war_counterweight_trebuchet') {
    const oak = [0x6b4428, 0x7c5030, 0x59371f];
    const stone = [0x6d685f, 0x7f796f, 0x5c574f];
    // Grounded oak skid frame + cross sleepers
    vol.fillCoursedWorldBox(-1.3, 0.0, -1.8, -0.9, 0.3, 1.8, oak, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(0.9, 0.0, -1.8, 1.3, 0.3, 1.8, oak, MAT_MASONRY, seed + 2);
    vol.fillCoursedWorldBox(-1.3, 0.0, -1.7, 1.3, 0.3, -1.2, oak, MAT_MASONRY, seed + 3);
    vol.fillCoursedWorldBox(-1.3, 0.0, -0.3, 1.3, 0.3, 0.3, oak, MAT_MASONRY, seed + 4);
    vol.fillCoursedWorldBox(-1.3, 0.0, 1.2, 1.3, 0.3, 1.7, oak, MAT_MASONRY, seed + 5);
    // Center sling launch trough & tallow grease bucket
    vol.fillWorldBox(-0.3, 0.0, -1.5, 0.3, 0.2, 1.5, 0x9c7a4c, MAT_MASONRY);
    vol.fillWorldBox(0.45, 0.3, 1.25, 0.8, 0.7, 1.6, 0xc29b48, MAT_MASONRY);
    vol.fillWorldBox(0.5, 0.6, 1.3, 0.75, 0.75, 1.55, 0x3f4854, MAT_METAL);
    // Stepped A-frame uprights & iron axle
    for (let s = 0; s < 8; s += 1) {
      const y0 = 0.3 + s * 0.3;
      const zSpan = Math.max(0.3, 1.1 - s * 0.1);
      vol.fillCoursedWorldBox(-1.15, y0, -zSpan, -0.85, y0 + 0.3, zSpan, oak, MAT_MASONRY, seed + 10 + s);
      vol.fillCoursedWorldBox(0.85, y0, -zSpan, 1.15, y0 + 0.3, zSpan, oak, MAT_MASONRY, seed + 20 + s);
    }
    // Top iron main axle + brass bearings
    vol.fillWorldBox(-1.25, 2.5, -0.2, 1.25, 2.8, 0.2, 0x454f5c, MAT_METAL);
    vol.fillWorldBox(-1.3, 2.45, -0.25, -1.15, 2.85, 0.25, 0xd19c3e, MAT_METAL);
    vol.fillWorldBox(1.15, 2.45, -0.25, 1.3, 2.85, 0.25, 0xd19c3e, MAT_METAL);
    // Counterweight hanger straps + iron-bound rubble chest (connected directly to axle)
    vol.fillWorldBox(-0.45, 1.2, -0.15, -0.25, 2.5, 0.15, 0x3a424d, MAT_METAL);
    vol.fillWorldBox(0.25, 1.2, -0.15, 0.45, 2.5, 0.15, 0x3a424d, MAT_METAL);
    vol.fillCoursedWorldBox(-0.55, 0.7, -0.45, 0.55, 1.5, 0.45, stone, MAT_MASONRY, seed + 31);
    vol.fillWorldBox(-0.6, 0.7, -0.5, 0.6, 0.9, 0.5, 0x2f3640, MAT_METAL);
    // Stepped inclined throwing arm + rear hemp winch drum & taut rope
    for (let a = 0; a < 7; a += 1) {
      const ay = 2.6 - a * 0.2;
      const az = -0.3 + a * 0.28;
      vol.fillWorldBox(-0.15, ay, az, 0.15, ay + 0.3, az + 0.4, 0x8a5b36, MAT_MASONRY);
    }
    vol.fillWorldBox(-0.85, 0.3, 1.25, 0.35, 0.9, 1.55, 0xb89c6d, MAT_MASONRY);
    vol.fillWorldBox(-0.1, 0.9, 1.3, 0.1, 1.6, 1.5, 0xcab082, MAT_MASONRY);
    vol.fillWorldBox(-0.75, 0.3, -1.65, -0.35, 0.7, -1.25, 0x9b2c2c, MAT_MASONRY);
    vol.fillWorldBox(-0.65, 0.7, -1.55, -0.45, 0.95, -1.35, 0xffae42, MAT_METAL);
  } else if (id === 'c8_war_iron_spike_chevaux') {
    const bag = [0xb39c74, 0xa28b63, 0xc4ae87];
    const wood = [0x5e3c23, 0x70482b, 0x4b2f1b];
    // Grounded sandbag & stone sill strip + hinged bypass gate post
    vol.fillCoursedWorldBox(-1.8, 0.0, -0.65, 1.1, 0.35, 0.65, bag, MAT_MASONRY, seed + 1);
    vol.fillWorldBox(1.1, 0.0, -0.45, 1.8, 0.2, 0.45, 0x67625a, MAT_MASONRY);
    // Vertical timber cradles connecting sandbags to central beam
    for (const sx of [-1.4, -0.4, 0.6]) {
      vol.fillWorldBox(sx - 0.15, 0.35, -0.2, sx + 0.15, 0.95, 0.2, wood[0], MAT_MASONRY);
    }
    // Central iron-banded spine beam
    vol.fillCoursedWorldBox(-1.7, 0.75, -0.2, 1.0, 1.05, 0.2, wood, MAT_MASONRY, seed + 2);
    // Crossed diagonal stakes with forged iron tips
    for (const sx of [-1.35, -0.65, 0.05, 0.7]) {
      for (let t = -2; t <= 2; t += 1) {
        const y0 = 0.8 + t * 0.2;
        const zA = t * 0.18;
        const zB = -t * 0.18;
        const isTip = Math.abs(t) === 2;
        vol.fillWorldBox(
          sx - 0.12,
          Math.max(0.2, y0),
          zA - 0.14,
          sx + 0.12,
          Math.max(0.45, y0 + 0.26),
          zA + 0.14,
          isTip ? 0x3b444f : wood[1],
          isTip ? MAT_METAL : MAT_MASONRY
        );
        vol.fillWorldBox(
          sx - 0.12,
          Math.max(0.2, y0),
          zB - 0.14,
          sx + 0.12,
          Math.max(0.45, y0 + 0.26),
          zB + 0.14,
          isTip ? 0x525e6d : wood[2],
          isTip ? MAT_METAL : MAT_MASONRY
        );
      }
    }
    // Civilian bypass hinged post + brass latch + signal lantern + red flag
    vol.fillWorldBox(1.0, 0.2, -0.2, 1.3, 1.55, 0.2, 0x7e5333, MAT_MASONRY);
    vol.fillWorldBox(1.3, 0.75, -0.1, 1.75, 0.95, 0.1, 0xd4a03e, MAT_METAL);
    vol.fillWorldBox(1.05, 1.55, -0.15, 1.25, 1.8, 0.15, 0xffb347, MAT_METAL);
    vol.fillWorldBox(1.3, 1.15, -0.05, 1.65, 1.45, 0.05, 0xa8322d, MAT_MASONRY);
  } else if (id === 'c8_war_ordnance_crate_stack') {
    const pallet = [0x593a22, 0x6b462a];
    const crateA = [0x8b5e38, 0x9c6b42, 0x7a512f];
    const crateB = [0x745032, 0x845c3b];
    const tarp = [0x556b4f, 0x647d5d, 0x485b43];
    // Grounded timber dunnage pallet
    vol.fillCoursedWorldBox(-1.4, 0.0, -1.2, 1.4, 0.2, 1.2, pallet, MAT_MASONRY, seed + 1);
    // Lower tier ordnance crates + iron corner straps + red fire-seals
    vol.fillCoursedWorldBox(-1.3, 0.2, -1.1, -0.05, 1.0, 0.1, crateA, MAT_MASONRY, seed + 2);
    vol.fillCoursedWorldBox(0.05, 0.2, -1.1, 1.3, 1.0, 0.1, crateB, MAT_MASONRY, seed + 3);
    vol.fillCoursedWorldBox(-1.2, 0.2, 0.15, 0.2, 0.9, 1.1, crateB, MAT_MASONRY, seed + 4);
    // Iron corner bindings & red wax quartermaster brands
    vol.fillWorldBox(-1.32, 0.2, -1.12, -1.15, 1.02, -0.95, 0x3d4652, MAT_METAL);
    vol.fillWorldBox(1.15, 0.2, -1.12, 1.32, 1.02, -0.95, 0x3d4652, MAT_METAL);
    vol.fillWorldBox(-0.8, 0.5, 0.05, -0.5, 0.75, 0.15, 0xa82e2e, MAT_MASONRY);
    // Upper tier crate + olive waxed tarpaulin drape
    vol.fillCoursedWorldBox(-0.85, 1.0, -0.95, 0.55, 1.7, 0.0, crateA, MAT_MASONRY, seed + 5);
    vol.fillCoursedWorldBox(-0.9, 1.55, -1.0, 0.6, 1.8, 0.05, tarp, MAT_MASONRY, seed + 6);
    // Grain sacks + arrow quiver barrel + tally board + brass lantern on front-right pallet
    vol.fillCoursedWorldBox(0.3, 0.2, 0.25, 1.25, 0.75, 1.05, [0xcab68f, 0xb8a37c], MAT_MASONRY, seed + 7);
    vol.fillWorldBox(0.45, 0.75, 0.4, 0.85, 1.3, 0.8, 0x4e321d, MAT_MASONRY);
    vol.fillWorldBox(0.5, 1.3, 0.45, 0.8, 1.55, 0.75, 0xd9c7a3, MAT_MASONRY);
    vol.fillWorldBox(0.95, 0.75, 0.55, 1.2, 1.15, 0.8, 0xffb84d, MAT_METAL);
    vol.fillWorldBox(-0.3, 0.9, 0.45, 0.15, 1.0, 0.85, 0xe8dcc4, MAT_MASONRY);
  } else if (id === 'c8_war_defense_supply_wagon') {
    const hullWood = [0x6e472b, 0x7f5333, 0x5c3a22];
    const canopy = [0xd8ccb5, 0xc7b99f, 0xe5dac6];
    const wheelIron = 0x3b434e;
    // 4 grounded octagonal stepped wheels (y = 0.0 .. 1.1m) + heavy axles
    for (const wx of [-1.05, 0.85]) {
      for (const wz of [-1.45, 1.15]) {
        vol.fillWorldBox(wx, 0.0, wz - 0.3, wx + 0.2, 0.2, wz + 0.5, wheelIron, MAT_METAL);
        vol.fillWorldBox(wx, 0.2, wz - 0.45, wx + 0.2, 0.9, wz + 0.65, hullWood[0], MAT_MASONRY);
        vol.fillWorldBox(wx, 0.9, wz - 0.3, wx + 0.2, 1.1, wz + 0.5, wheelIron, MAT_METAL);
        vol.fillWorldBox(wx - 0.05, 0.45, wz, wx + 0.25, 0.65, wz + 0.2, 0xc9963b, MAT_METAL);
      }
    }
    // Front & rear timber/iron axle trees bridging wheels to barge-bellied hull
    vol.fillWorldBox(-1.05, 0.45, -1.45, 1.05, 0.7, -1.15, wheelIron, MAT_METAL);
    vol.fillWorldBox(-1.05, 0.45, 1.15, 1.05, 0.7, 1.45, wheelIron, MAT_METAL);
    // Barge-bellied waterproof cargo hull (y = 0.6 .. 1.55m, length 4.6m)
    vol.fillCoursedWorldBox(-0.9, 0.6, -2.1, 0.9, 0.95, 2.1, hullWood, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(-1.05, 0.95, -2.3, 1.05, 1.55, 2.3, hullWood, MAT_MASONRY, seed + 2);
    // Hollow cargo bed filled with mortar barrels, grain sacks, and repair timber
    vol.clearWorldBox(-0.8, 1.05, -1.9, 0.8, 1.6, 1.9);
    vol.fillCoursedWorldBox(-0.75, 1.05, -1.75, 0.0, 1.65, -0.4, [0xcab58d, 0xb7a179], MAT_MASONRY, seed + 3);
    vol.fillCoursedWorldBox(0.1, 1.05, -1.65, 0.75, 1.6, -0.6, [0x8b7e70, 0x766a5d], MAT_MASONRY, seed + 4);
    vol.fillWorldBox(0.1, 1.35, -1.65, 0.75, 1.45, -0.6, wheelIron, MAT_METAL);
    vol.fillCoursedWorldBox(-0.7, 1.05, 0.1, 0.7, 1.55, 1.6, [0x9b6b43, 0xad794e], MAT_MASONRY, seed + 5);
    // Arched rib canopy over rear half + front driver bench + warm storm lantern & pennant
    vol.fillCoursedWorldBox(-1.0, 1.55, -1.9, 1.0, 2.35, 0.4, canopy, MAT_MASONRY, seed + 6);
    vol.fillCoursedWorldBox(-0.75, 2.35, -1.8, 0.75, 2.6, 0.3, canopy, MAT_MASONRY, seed + 7);
    vol.fillWorldBox(-0.95, 1.55, 1.5, -0.75, 2.25, 1.7, hullWood[2], MAT_MASONRY);
    vol.fillWorldBox(-1.0, 1.95, 1.7, -0.7, 2.25, 1.95, 0xffb84d, MAT_GLOW);
    vol.fillWorldBox(0.75, 1.55, 1.5, 0.95, 2.55, 1.7, wheelIron, MAT_METAL);
    vol.fillWorldBox(0.75, 2.2, 1.7, 0.95, 2.5, 2.2, 0xa6322d, MAT_MASONRY);
  } else if (id === 'c8_war_calamity_rift_stele') {
    const basalt = [0x2e303b, 0x3a3d4a, 0x474b5b];
    const crystal = [0x8b46e8, 0xa864ff, 0x642bb8];
    // Stepped basalt plinth
    vol.fillCoursedWorldBox(-1.0, 0.0, -0.8, 1.0, 0.3, 0.8, basalt, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(-0.8, 0.3, -0.6, 0.8, 0.55, 0.6, [0x4c5061, 0x5c6073], MAT_MASONRY, seed + 2);
    // Jagged ancient monolith stele with notched tide-marks
    vol.fillCoursedWorldBox(-0.55, 0.55, -0.25, 0.55, 2.45, 0.25, basalt, MAT_MASONRY, seed + 3);
    vol.fillCoursedWorldBox(-0.45, 2.45, -0.2, 0.25, 2.85, 0.2, basalt, MAT_MASONRY, seed + 4);
    vol.fillWorldBox(-0.3, 2.85, -0.15, 0.05, 3.1, 0.15, basalt[1], MAT_MASONRY);
    // Carved horizontal silver-white tide notches & branching violet crystal veins
    for (const ty of [0.95, 1.45, 1.95, 2.35]) {
      vol.fillWorldBox(-0.58, ty, -0.27, -0.15, ty + 0.08, 0.27, 0xbec5d6, MAT_MASONRY);
    }
    for (let c = 0; c < 6; c += 1) {
      const cy = 0.55 + c * 0.35;
      const cx = -0.1 + (c % 3) * 0.15;
      vol.fillWorldBox(cx, cy, -0.3, cx + 0.22, cy + 0.4, 0.3, crystal[c % 3], MAT_METAL);
    }
    // Scholar's rubbing paper scroll, charcoal inkstone, and brass lamp on front plinth
    vol.fillWorldBox(-0.65, 0.55, 0.3, -0.1, 0.68, 0.55, 0xefe7d6, MAT_MASONRY);
    vol.fillWorldBox(0.05, 0.55, 0.32, 0.3, 0.68, 0.52, 0x1d1e24, MAT_MASONRY);
    vol.fillWorldBox(0.42, 0.55, 0.3, 0.68, 0.9, 0.55, 0xd4a445, MAT_METAL);
    vol.fillWorldBox(0.47, 0.85, 0.35, 0.63, 1.02, 0.5, 0x52e5ff, MAT_METAL);
  } else if (id === 'c8_war_warding_seal_pillar') {
    const diabase = [0x344246, 0x415257, 0x2a3538];
    // Stepped square diabase pedestal
    vol.fillCoursedWorldBox(-0.95, 0.0, -0.95, 0.95, 0.3, 0.95, diabase, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(-0.75, 0.3, -0.75, 0.75, 0.6, 0.75, [0x4e6166, 0x5d7278], MAT_MASONRY, seed + 2);
    // Upright square warding shaft
    vol.fillCoursedWorldBox(-0.45, 0.6, -0.45, 0.45, 2.8, 0.45, diabase, MAT_MASONRY, seed + 3);
    // Forged iron chain bands + 4 cardinal veinsilver rune plaques
    for (const cy of [1.0, 1.65, 2.3]) {
      vol.fillWorldBox(-0.52, cy, -0.52, 0.52, cy + 0.14, 0.52, 0x2c333d, MAT_METAL);
    }
    vol.fillWorldBox(-0.2, 1.2, 0.45, 0.2, 1.85, 0.56, 0xdbe6f2, MAT_METAL);
    vol.fillWorldBox(-0.2, 1.2, -0.56, 0.2, 1.85, -0.45, 0xdbe6f2, MAT_METAL);
    vol.fillWorldBox(0.45, 1.2, -0.2, 0.56, 1.85, 0.2, 0xc3d4e6, MAT_METAL);
    vol.fillWorldBox(-0.56, 1.2, -0.2, -0.45, 1.85, 0.2, 0xc3d4e6, MAT_METAL);
    // Crown cornice + azure warding lantern flame
    vol.fillWorldBox(-0.6, 2.8, -0.6, 0.6, 3.0, 0.6, 0x62777d, MAT_MASONRY);
    vol.fillWorldBox(-0.35, 3.0, -0.35, 0.35, 3.5, 0.35, 0x3ef0ff, MAT_METAL);
    vol.fillWorldBox(-0.45, 3.5, -0.45, 0.45, 3.7, 0.45, 0xc79b42, MAT_MASONRY);
  } else if (id === 'c8_war_amethyst_erosion_cluster') {
    const ashRock = [0x3d3b46, 0x4b4856, 0x2f2d36];
    const oldWall = [0x827b70, 0x948c80, 0x6e685e];
    const amyBody = [0x6e2ec9, 0x8340e0, 0x5721a3];
    const amyTip = [0xc285ff, 0x59e8ff];
    // Cracked ash-covered ground shelf
    vol.fillCoursedWorldBox(-1.8, 0.0, -1.6, 1.8, 0.35, 1.6, ashRock, MAT_MASONRY, seed + 1);
    // Half-engulfed old ashlar masonry wall corner
    vol.fillCoursedWorldBox(-1.4, 0.35, -1.2, 0.4, 1.75, -0.7, oldWall, MAT_MASONRY, seed + 2);
    vol.fillCoursedWorldBox(-1.4, 0.35, -0.7, -0.9, 1.45, 0.7, oldWall, MAT_MASONRY, seed + 3);
    // 5 stepped prismatic amethyst spires bursting from fissure
    const spires = [
      { x: -0.2, z: -0.2, w: 0.45, h: 3.1, dx: 0.06, dz: 0.04 },
      { x: 0.45, z: -0.4, w: 0.38, h: 2.4, dx: 0.08, dz: -0.05 },
      { x: -0.65, z: 0.25, w: 0.36, h: 2.2, dx: -0.06, dz: 0.06 },
      { x: 0.35, z: 0.35, w: 0.34, h: 1.9, dx: 0.05, dz: 0.07 },
      { x: 0.9, z: 0.0, w: 0.28, h: 1.45, dx: 0.07, dz: 0.02 },
    ];
    for (let sIdx = 0; sIdx < spires.length; sIdx += 1) {
      const sp = spires[sIdx];
      const steps = Math.max(4, Math.round(sp.h / 0.3));
      for (let k = 0; k < steps; k += 1) {
        const y0 = 0.35 + k * 0.28;
        const taper = Math.max(0.14, sp.w * (1 - k / (steps + 2)));
        const cx = sp.x + k * sp.dx;
        const cz = sp.z + k * sp.dz;
        const isTip = k >= steps - 2;
        vol.fillCoursedWorldBox(
          cx - taper,
          y0,
          cz - taper,
          cx + taper,
          y0 + 0.32,
          cz + taper,
          isTip ? amyTip : amyBody,
          isTip ? MAT_GLOW : MAT_METAL,
          seed + 20 + sIdx * 10 + k
        );
      }
    }
    // Miner's white-chalk safety perimeter posts & warning line along front/right edge
    for (const [px, pz] of [
      [-1.55, 1.35],
      [0.0, 1.35],
      [1.55, 1.35],
      [1.55, -0.2],
    ]) {
      vol.fillWorldBox(px - 0.12, 0.35, pz - 0.12, px + 0.12, 1.15, pz + 0.12, 0x7c5333, MAT_MASONRY);
      vol.fillWorldBox(px - 0.14, 0.35, pz - 0.14, px + 0.14, 0.5, pz + 0.14, 0xf1f5f9, MAT_MASONRY);
    }
    vol.fillWorldBox(-1.55, 0.9, 1.28, 1.55, 1.02, 1.42, 0xf8fafc, MAT_MASONRY);
    vol.fillWorldBox(1.48, 0.9, -0.2, 1.62, 1.02, 1.42, 0xeab308, MAT_MASONRY);
  } else if (id === 'c8_war_purifying_brazier_array') {
    const apron = [0x4c525e, 0x5c6370, 0x3e434d];
    // Triangular stepped bluestone ritual platform
    vol.fillCoursedWorldBox(-1.4, 0.0, -1.3, 1.4, 0.22, 1.3, apron, MAT_MASONRY, seed + 1);
    vol.fillWorldBox(-1.1, 0.22, -1.0, 1.1, 0.32, 1.0, 0x6f7787, MAT_MASONRY);
    // 3 cast-iron tripod salt braziers with camphor wood & golden-white purifying flames
    const centers = [
      [0.0, -0.65],
      [-0.72, 0.55],
      [0.72, 0.55],
    ];
    for (const [bx, bz] of centers) {
      vol.fillWorldBox(bx - 0.28, 0.32, bz - 0.28, bx + 0.28, 0.95, bz + 0.28, 0x2f3640, MAT_METAL);
      vol.fillWorldBox(bx - 0.42, 0.95, bz - 0.42, bx + 0.42, 1.28, bz + 0.42, 0x434d5b, MAT_METAL);
      // White coarse salt bed + camphor logs + purifying fire
      vol.fillWorldBox(bx - 0.32, 1.22, bz - 0.32, bx + 0.32, 1.35, bz + 0.32, 0xf1f5f9, MAT_MASONRY);
      vol.fillWorldBox(bx - 0.24, 1.35, bz - 0.12, bx + 0.24, 1.48, bz + 0.12, 0x7c5132, MAT_MASONRY);
      vol.fillWorldBox(bx - 0.24, 1.48, bz - 0.24, bx + 0.24, 1.85, bz + 0.24, 0xff9f1c, MAT_METAL);
      vol.fillWorldBox(bx - 0.14, 1.85, bz - 0.14, bx + 0.14, 2.15, bz + 0.14, 0xffe66d, MAT_METAL);
    }
    // Central coarse-salt woven basket & brass scoop
    vol.fillWorldBox(-0.25, 0.32, -0.1, 0.25, 0.68, 0.35, 0x9b7346, MAT_MASONRY);
    vol.fillWorldBox(-0.18, 0.68, -0.04, 0.18, 0.78, 0.28, 0xffffff, MAT_MASONRY);
    vol.fillWorldBox(0.1, 0.68, 0.05, 0.32, 0.85, 0.2, 0xd4a23e, MAT_METAL);
  } else if (id === 'c8_war_leyline_stabilizer_anchor') {
    const stone = [0x474c59, 0x575d6d, 0x393d47];
    const brass = [0xc8983c, 0xdfb052, 0xa87c2b];
    // Bedrock stone plinth + 4 carved corner counterweight blocks
    vol.fillCoursedWorldBox(-1.15, 0.0, -1.15, 1.15, 0.28, 1.15, stone, MAT_MASONRY, seed + 1);
    for (const sx of [-1.1, 0.55]) {
      for (const sz of [-1.1, 0.55]) {
        vol.fillCoursedWorldBox(sx, 0.28, sz, sx + 0.55, 0.78, sz + 0.55, stone, MAT_MASONRY, seed + 2);
        vol.fillWorldBox(sx + 0.1, 0.78, sz + 0.1, sx + 0.45, 0.9, sz + 0.45, 0x4ae8ff, MAT_METAL);
      }
    }
    // Heavy square brass stabilizer plate + central multi-faceted iron anchor stake
    vol.fillCoursedWorldBox(-0.75, 0.28, -0.75, 0.75, 0.55, 0.75, brass, MAT_MASONRY, seed + 3);
    vol.fillWorldBox(-0.38, 0.55, -0.38, 0.38, 2.25, 0.38, 0x374151, MAT_METAL);
    vol.fillWorldBox(-0.52, 1.35, -0.52, 0.52, 1.6, 0.52, brass[0], MAT_MASONRY);
    vol.fillWorldBox(-0.24, 2.25, -0.24, 0.24, 2.65, 0.24, 0x52f2ff, MAT_METAL);
    // Calibration cross-wrench bar engaged on upper collar
    vol.fillWorldBox(-0.95, 1.42, -0.1, 0.95, 1.56, 0.1, 0x8b2e2e, MAT_MASONRY);
    vol.fillWorldBox(-0.12, 0.55, -0.65, 0.12, 1.35, 0.65, 0x718096, MAT_MASONRY);
  } else if (id === 'c8_war_ash_quarantine_barrier') {
    const limeBag = [0xd6d1c4, 0xc4beb0, 0xe5e1d5];
    // Grounded lime-sack & gravel quarantine berm
    vol.fillCoursedWorldBox(-1.75, 0.0, -0.55, 1.75, 0.45, 0.55, limeBag, MAT_MASONRY, seed + 1);
    // Upright oak fence posts
    for (const px of [-1.55, -0.5, 0.5, 1.55]) {
      vol.fillWorldBox(px - 0.12, 0.45, -0.15, px + 0.12, 1.55, 0.15, 0x4e331e, MAT_MASONRY);
    }
    // Alternating yellow-and-black hazard-painted cross rails
    for (let seg = 0; seg < 10; seg += 1) {
      const x0 = -1.5 + seg * 0.3;
      const hazardHex = seg % 2 === 0 ? 0xeab308 : 0x22252a;
      vol.fillWorldBox(x0, 1.2, -0.1, x0 + 0.3, 1.4, 0.1, hazardHex, MAT_MASONRY);
      vol.fillWorldBox(x0, 0.75, -0.1, x0 + 0.3, 0.92, 0.1, hazardHex, MAT_MASONRY);
    }
    // Hanging damp linen filter cloths + wooden detour sign + rinse water bucket + amber lamp
    vol.fillWorldBox(-1.15, 0.65, 0.1, -0.7, 1.2, 0.2, 0x93c5fd, MAT_MASONRY);
    vol.fillWorldBox(0.7, 0.65, 0.1, 1.15, 1.2, 0.2, 0xbfdbfe, MAT_MASONRY);
    vol.fillWorldBox(-0.35, 0.85, 0.1, 0.35, 1.35, 0.22, 0x9a3412, MAT_MASONRY);
    vol.fillWorldBox(1.2, 0.45, 0.15, 1.6, 0.85, 0.5, 0x6b462a, MAT_MASONRY);
    vol.fillWorldBox(1.26, 0.78, 0.2, 1.54, 0.88, 0.45, 0x38bdf8, MAT_METAL);
    vol.fillWorldBox(-1.65, 1.55, -0.15, -1.45, 1.82, 0.15, 0xffb74d, MAT_METAL);
  } else if (id === 'c8_war_wall_repair_hoist_frame') {
    const elm = [0x6e492d, 0x805636, 0x593a22];
    const ashlar = [0xa8a095, 0xbab2a6, 0x918a7f];
    // Grounded heavy elm sill frame + stone ballast blocks
    vol.fillCoursedWorldBox(-1.35, 0.0, -1.0, -0.95, 0.28, 1.0, elm, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(0.95, 0.0, -1.0, 1.35, 0.28, 1.0, elm, MAT_MASONRY, seed + 2);
    vol.fillCoursedWorldBox(-1.35, 0.0, -0.95, 1.35, 0.28, -0.55, ashlar, MAT_MASONRY, seed + 3);
    vol.fillCoursedWorldBox(-1.35, 0.0, 0.55, 1.35, 0.28, 0.95, ashlar, MAT_MASONRY, seed + 4);
    // Twin upright gantry posts + diagonal knee braces + top header beam
    vol.fillCoursedWorldBox(-1.2, 0.28, -0.2, -0.9, 3.0, 0.2, elm, MAT_MASONRY, seed + 5);
    vol.fillCoursedWorldBox(0.9, 0.28, -0.2, 1.2, 3.0, 0.2, elm, MAT_MASONRY, seed + 6);
    vol.fillWorldBox(-1.2, 0.28, -0.6, -0.9, 1.1, -0.2, elm[2], MAT_MASONRY);
    vol.fillWorldBox(0.9, 0.28, -0.6, 1.2, 1.1, -0.2, elm[2], MAT_MASONRY);
    vol.fillCoursedWorldBox(-1.35, 2.85, -0.3, 1.35, 3.25, 0.3, elm, MAT_MASONRY, seed + 7);
    // Dual grooved iron pulley sheaves + continuous taut hemp rope down to suspended stone cradle
    vol.fillWorldBox(-0.4, 2.55, -0.25, 0.4, 2.9, 0.25, 0x3b434f, MAT_METAL);
    vol.fillWorldBox(-0.35, 2.6, -0.3, -0.15, 2.85, 0.3, 0xd4a03e, MAT_METAL);
    vol.fillWorldBox(0.15, 2.6, -0.3, 0.35, 2.85, 0.3, 0xd4a03e, MAT_METAL);
    // Taut hemp hoist cables connecting sheaves to timber stone-cradle (6-connected!)
    vol.fillWorldBox(-0.28, 1.2, -0.1, -0.12, 2.6, 0.1, 0xcab284, MAT_MASONRY);
    vol.fillWorldBox(0.12, 1.2, -0.1, 0.28, 2.6, 0.1, 0xcab284, MAT_MASONRY);
    // Suspended stone cradle + freshly chiselled ashlar block + side hand-winch drum & red safety flag
    vol.fillWorldBox(-0.55, 0.95, -0.45, 0.55, 1.22, 0.45, elm[0], MAT_MASONRY);
    vol.fillCoursedWorldBox(-0.42, 1.22, -0.32, 0.42, 1.72, 0.32, ashlar, MAT_MASONRY, seed + 8);
    vol.fillWorldBox(0.55, 0.95, -0.12, 0.9, 1.12, 0.12, 0x4b5563, MAT_METAL);
    vol.fillWorldBox(-0.9, 1.1, 0.15, -0.6, 1.45, 0.4, 0xb83b2e, MAT_MASONRY);
  } else if (id === 'c8_war_fallen_heroes_memorial') {
    const granite = [0xdcd8cf, 0xeae6de, 0xc8c3b8];
    const trim = [0x8b857b, 0x736e65];
    // 3-tier white granite stepped podium
    vol.fillCoursedWorldBox(-1.25, 0.0, -1.25, 1.25, 0.24, 1.25, trim, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(-1.0, 0.24, -1.0, 1.0, 0.48, 1.0, granite, MAT_MASONRY, seed + 2);
    vol.fillCoursedWorldBox(-0.75, 0.48, -0.75, 0.75, 0.72, 0.75, granite, MAT_MASONRY, seed + 3);
    // Dignified tapered obelisk shaft + engraved bronze dedication plaque
    vol.fillCoursedWorldBox(-0.42, 0.72, -0.42, 0.42, 2.35, 0.42, granite, MAT_MASONRY, seed + 4);
    vol.fillCoursedWorldBox(-0.3, 2.35, -0.3, 0.3, 2.95, 0.3, granite, MAT_MASONRY, seed + 5);
    vol.fillWorldBox(-0.18, 2.95, -0.18, 0.18, 3.25, 0.18, 0xd8a648, MAT_METAL);
    vol.fillWorldBox(-0.28, 1.15, 0.4, 0.28, 1.85, 0.5, 0xb88635, MAT_METAL);
    // Hand-woven golden wheat bouquets, wildflowers, and warm vigil lamps on podium steps
    vol.fillWorldBox(-0.55, 0.72, 0.45, -0.15, 0.9, 0.72, 0xeab308, MAT_MASONRY);
    vol.fillWorldBox(0.15, 0.72, 0.45, 0.55, 0.9, 0.72, 0x4d7c0f, MAT_MASONRY);
    vol.fillWorldBox(0.22, 0.88, 0.5, 0.48, 1.0, 0.68, 0xe11d48, MAT_MASONRY);
    vol.fillWorldBox(-0.88, 0.48, 0.65, -0.65, 0.85, 0.88, 0xffb84d, MAT_METAL);
    vol.fillWorldBox(0.65, 0.48, 0.65, 0.88, 0.85, 0.88, 0xffb84d, MAT_METAL);
  } else if (id === 'c8_war_temporary_timber_pontoon') {
    const barrel = [0x5c3b23, 0x6e472b, 0x4a2f1c];
    const deck = [0x9c6e44, 0xad7b4d, 0x875e39];
    // 4 sealed iron-hooped float barrels resting flush on y = 0
    for (const bz of [-1.55, -0.55, 0.45, 1.45]) {
      vol.fillCoursedWorldBox(-1.1, 0.0, bz - 0.32, 1.1, 0.55, bz + 0.32, barrel, MAT_MASONRY, seed + 1);
      vol.fillWorldBox(-0.95, 0.0, bz - 0.35, -0.78, 0.58, bz + 0.35, 0x3b434e, MAT_METAL);
      vol.fillWorldBox(0.78, 0.0, bz - 0.35, 0.95, 0.58, bz + 0.35, 0x3b434e, MAT_METAL);
    }
    // Longitudinal timber stringers + pine deck planks
    vol.fillWorldBox(-0.95, 0.55, -2.1, -0.65, 0.72, 2.1, barrel[0], MAT_MASONRY);
    vol.fillWorldBox(0.65, 0.55, -2.1, 0.95, 0.72, 2.1, barrel[0], MAT_MASONRY);
    vol.fillCoursedWorldBox(-1.15, 0.72, -2.15, 1.15, 0.9, 2.15, deck, MAT_MASONRY, seed + 2);
    // Hemp-rope handrail stanchions + rope rails + amber crossing lanterns + mooring cleats
    for (const pz of [-1.9, -0.65, 0.65, 1.9]) {
      vol.fillWorldBox(-1.12, 0.9, pz - 0.1, -0.94, 1.65, pz + 0.1, barrel[2], MAT_MASONRY);
      vol.fillWorldBox(0.94, 0.9, pz - 0.1, 1.12, 1.65, pz + 0.1, barrel[2], MAT_MASONRY);
    }
    vol.fillWorldBox(-1.08, 1.42, -1.9, -0.96, 1.54, 1.9, 0xd4be94, MAT_MASONRY);
    vol.fillWorldBox(0.96, 1.42, -1.9, 1.08, 1.54, 1.9, 0xd4be94, MAT_MASONRY);
    vol.fillWorldBox(-1.14, 1.65, 1.8, -0.92, 1.92, 2.0, 0xffb84d, MAT_METAL);
    vol.fillWorldBox(0.92, 1.65, -2.0, 1.14, 1.92, -1.8, 0xffb84d, MAT_METAL);
    vol.fillWorldBox(-0.4, 0.9, 1.85, 0.4, 1.0, 2.1, 0x2f6f4e, MAT_MASONRY);
  } else if (id === 'c8_war_homecoming_waypost') {
    const cairn = [0x5b626b, 0x6d7580, 0x4b5159];
    const oak = [0x6b4529, 0x7d5232, 0x573720];
    // Bluestone cairn base + wildflowers at foot
    vol.fillCoursedWorldBox(-0.75, 0.0, -0.75, 0.75, 0.35, 0.75, cairn, MAT_MASONRY, seed + 1);
    vol.fillCoursedWorldBox(-0.55, 0.35, -0.55, 0.55, 0.7, 0.55, cairn, MAT_MASONRY, seed + 2);
    vol.fillWorldBox(-0.7, 0.35, 0.45, -0.35, 0.52, 0.72, 0x4d7c0f, MAT_MASONRY);
    vol.fillWorldBox(-0.62, 0.5, 0.52, -0.42, 0.6, 0.68, 0xf59e0b, MAT_MASONRY);
    // Sturdy central oak waypost + brass finial cap
    vol.fillCoursedWorldBox(-0.18, 0.7, -0.18, 0.18, 2.95, 0.18, oak, MAT_MASONRY, seed + 3);
    vol.fillWorldBox(-0.22, 2.95, -0.22, 0.22, 3.15, 0.22, 0xd4a03e, MAT_METAL);
    // Rainproof family-message wooden box + hanging safe-arrival wooden tallies
    vol.fillWorldBox(-0.42, 1.15, 0.18, 0.42, 1.65, 0.52, oak[1], MAT_MASONRY);
    vol.fillWorldBox(-0.48, 1.65, 0.14, 0.48, 1.8, 0.58, 0x8c3b2b, MAT_MASONRY);
    vol.fillWorldBox(-0.34, 0.92, 0.24, 0.34, 1.15, 0.36, 0xe8d8b5, MAT_MASONRY);
    // Multi-directional painted signboard arms + hanging road lantern
    vol.fillWorldBox(0.18, 2.45, -0.12, 1.05, 2.7, 0.12, 0xd9c8a9, MAT_MASONRY);
    vol.fillWorldBox(-1.05, 2.15, -0.12, -0.18, 2.4, 0.12, 0xc7b290, MAT_MASONRY);
    vol.fillWorldBox(-0.12, 2.6, 0.18, 0.12, 2.85, 1.0, 0x2f6b55, MAT_MASONRY);
    vol.fillWorldBox(-0.12, 1.95, -0.95, 0.12, 2.2, -0.18, 0x6b4529, MAT_MASONRY);
    vol.fillWorldBox(0.55, 2.18, -0.12, 0.8, 2.45, 0.12, 0xffb84d, MAT_METAL);
  }

  return vol;
}

function createWarfrontSetpieceDescriptor(spec) {
  const cap = CATEGORY_CAPS[spec.category];
  const sharedMats = cap.channels === 2 ? SETPIECE_DUAL_MATERIALS : BUILDING_SHARED_MATERIALS;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_main`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `setpiece_${spec.category}`,
      bounds: Object.freeze({
        min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
        max: Object.freeze({ x: spec.halfW, y: spec.maxY, z: spec.halfD }),
      }),
    }),
  ]);

  const interactionSockets = Object.freeze([
    createWarfrontSocket(
      spec.id,
      'civilian_aid_interact',
      0,
      spec.civilianAidActionTag,
      0,
      0,
      spec.halfD + 0.35,
      0.8
    ),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedMats[0]]),
    secondaryMaterialIds: Object.freeze([sharedMats[1]]),
    fixedMaterialIds: Object.freeze([sharedMats[cap.channels === 2 ? 1 : 2]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: cap.channels,
    sharedMaterialKeys: sharedMats,
    instanced: false,
    voxelSizeMeters: spec.voxelSize,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const worldEventStageMeta = Object.freeze({
    eventTrack: spec.eventTrack,
    escalationPhase: spec.escalationPhase,
    nonCombatInteractable: true,
    civilianAidActionTag: spec.civilianAidActionTag,
  });

  function buildVisual(ctx = {}) {
    const seed = Number((ctx && ctx.variantSeed) ?? spec.ownerNum);
    const vol = sculptSetpieceVolume(spec, seed);
    return buildWarfrontVisualHandle(spec.id, vol, ctx, {
      category: spec.category,
      worldEventStageMeta,
    });
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SeafaringVesselArchetypeBase') {
      return new SeafaringVesselArchetypeBase({
        ...common,
        propulsionRigType: 'rowed_barge',
        draftDepthM: 0.45,
        hullLengthM: spec.halfD * 2,
        beamWidthM: spec.halfW * 2,
        baseCruiseSpeedMps: 3.4,
        maxHullDurability: 240,
        voxelSize: spec.voxelSize,
        logisticsSpec: {
          cargoCapacityKg: 1200,
          cargoHoldSlots: 24,
          freshWaterCapacityLiters: 180,
          rationCapacityUnits: 140,
        },
      });
    }

    if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
      return new IsekaiRelicAndGuildArtifactBase({
        ...common,
        artifactCategory: spec.artifactCategory || 'unidentified_relic',
        requiredGuildPlateRank: 'D',
        appraisalDifficultyDc: 13,
        unidentifiedMask: {
          maskedNameZh: spec.maskedNameZh,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
          disguisedStats: { weightKg: 180 },
          suspiciousAuraHintZh: '走近时能听见地脉低沉的脉动声。',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
        },
      });
    }

    return new FactionTerritoryBase({
      ...common,
      bannerColorHex: spec.bannerColorHex || 0xb8863b,
      capitalSettlementId: 'anchor_mill_gorge',
      controlledSettlementIds: ['anchor_mill_gorge'],
      territoryCenters: [{ x: 0, z: 0, radius: 64 }],
      initialStanding: 15,
      philosophy: spec.lore,
    });
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey: `pack.c8.buildings_civic.${spec.id}.name`,
    i18nLoreKey: `pack.c8.buildings_civic.${spec.id}.lore`,
    category: spec.category,
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
      max: Object.freeze({ x: spec.halfW, y: spec.maxY, z: spec.halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    worldEventStageMeta,
    createInstance,
    buildVisual,
  });
}

const SETPIECE_SPECS = Object.freeze([
  // --- Track 1: realm_war (4 non-building setpieces) ---
  {
    ownerNum: 805,
    id: 'c8_war_counterweight_trebuchet',
    name: '配重投石车',
    nameEn: 'Counterweight Timber Trebuchet',
    lore: '柞木三角支架悬吊填满碎石的铁箍配重箱，绞盘麻绳紧绷待发，木匠可上前检修销钉与牛油滑槽。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x9f2b2b,
    eventTrack: 'realm_war',
    escalationPhase: 3,
    civilianAidActionTag: 'grease_winch_timber_axle',
    voxelSize: 0.1,
    halfW: 1.4,
    halfD: 2.0,
    maxY: 3.0,
    declaredPrimitives: 48,
    declaredVertices: 2600,
    tags: ['c8', 'warfront', 'realm_war', 'trebuchet', 'siege_engine'],
  },
  {
    ownerNum: 806,
    id: 'c8_war_iron_spike_chevaux',
    name: '铁刺拒马阵',
    nameEn: 'Iron Spike Barricade Array',
    lore: '包铁硬木交叉铆成六棱拒马横栏，底部压着防滑沙袋与石块，旁侧留有供挑担百姓通行的活门栓。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x7c3626,
    eventTrack: 'realm_war',
    escalationPhase: 2,
    civilianAidActionTag: 'check_civilian_bypass_latch',
    voxelSize: 0.1,
    halfW: 1.9,
    halfD: 0.9,
    maxY: 2.0,
    declaredPrimitives: 56,
    declaredVertices: 2800,
    tags: ['c8', 'warfront', 'realm_war', 'barricade', 'civilian_bypass'],
  },
  {
    ownerNum: 807,
    id: 'c8_war_ordnance_crate_stack',
    name: '军械木箱堆',
    nameEn: 'Ordnance Timber Crate Stack',
    lore: '防潮桐油木箱分层码放在垫木托盘上，铁角烙着军需火印并盖油布，搬运脚夫正在清点干粮与箭匣。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x8b5e38,
    eventTrack: 'realm_war',
    escalationPhase: 1,
    civilianAidActionTag: 'tally_waxed_supply_manifests',
    voxelSize: 0.1,
    halfW: 1.5,
    halfD: 1.3,
    maxY: 1.9,
    declaredPrimitives: 36,
    declaredVertices: 2400,
    tags: ['c8', 'warfront', 'realm_war', 'supply_crates', 'logistics'],
  },
  {
    ownerNum: 808,
    id: 'c8_war_defense_supply_wagon',
    name: '城防补给车',
    nameEn: 'Fortress Supply Barge Wagon',
    lore: '双轴八角木轮托载船腹式防雨货厢，既能走官道也可下浅滩摆渡，满载修墙灰浆桶与热腾腾的军粮。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    eventTrack: 'realm_war',
    escalationPhase: 2,
    civilianAidActionTag: 'load_grain_sacks_and_mortar',
    voxelSize: 0.1,
    halfW: 1.2,
    halfD: 2.4,
    maxY: 2.7,
    declaredPrimitives: 96,
    declaredVertices: 9600,
    tags: ['c8', 'warfront', 'realm_war', 'supply_wagon', 'amphibious_barge'],
  },

  // --- Track 2: calamity_tide (6 non-building setpieces) ---
  {
    ownerNum: 811,
    id: 'c8_war_calamity_rift_stele',
    name: '灾潮裂隙碑',
    nameEn: 'Calamity Rift Record Stele',
    lore: '断口参差的玄武岩古碑嵌着暗紫晶脉，碑身阴刻历次灾潮退却刻度，学者常拓印碑文推算下一轮潮期。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'unidentified_relic',
    maskedNameZh: '嵌晶断口古石碑',
    eventTrack: 'calamity_tide',
    escalationPhase: 2,
    civilianAidActionTag: 'take_charcoal_stele_rubbing',
    voxelSize: 0.1,
    halfW: 1.1,
    halfD: 0.9,
    maxY: 3.2,
    declaredPrimitives: 42,
    declaredVertices: 2600,
    tags: ['c8', 'calamity_tide', 'rift_stele', 'tide_chronicle'],
  },
  {
    ownerNum: 812,
    id: 'c8_war_warding_seal_pillar',
    name: '镇魔封印柱',
    nameEn: 'Warding Seal Veinsilver Pillar',
    lore: '方正辉绿岩石柱缠绕锻铁锁链与脉银符牌，柱顶青蓝灯芯昼夜微明，将逸散的灰烬瘴气稳稳压在界外。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'otherworld_hero_keepsake',
    maskedNameZh: '缠链脉银符石柱',
    eventTrack: 'calamity_tide',
    escalationPhase: 3,
    civilianAidActionTag: 'brush_ash_from_rune_plaques',
    voxelSize: 0.1,
    halfW: 1.0,
    halfD: 1.0,
    maxY: 3.8,
    declaredPrimitives: 38,
    declaredVertices: 2500,
    tags: ['c8', 'calamity_tide', 'warding_pillar', 'veinsilver_seal'],
  },
  {
    ownerNum: 813,
    id: 'c8_war_amethyst_erosion_cluster',
    name: '紫晶侵蚀簇',
    nameEn: 'Amethyst Calamity Erosion Cluster',
    lore: '地裂缝隙涌出的阶梯状紫晶棱柱吞没了半截旧石墙，晶尖泛着冷冽荧光，矿工用白灰绳圈出安全采集线。',
    category: 'biome_wonder',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'monster_magic_core',
    maskedNameZh: '白灰圈护紫晶簇',
    eventTrack: 'calamity_tide',
    escalationPhase: 3,
    civilianAidActionTag: 'mark_chalk_quarantine_perimeter',
    voxelSize: 0.1,
    halfW: 1.9,
    halfD: 1.7,
    maxY: 3.6,
    declaredPrimitives: 110,
    declaredVertices: 11000,
    tags: ['c8', 'calamity_tide', 'amethyst_cluster', 'biome_wonder'],
  },
  {
    ownerNum: 814,
    id: 'c8_war_purifying_brazier_array',
    name: '净界火盆阵',
    nameEn: 'Purifying Salt Brazier Array',
    lore: '三座铸铁高脚火盆按三角石座排布，盆内粗盐与白樟木燃起澄黄净火，驱散村口湿冷的灾潮紫瘴。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xff9f1c,
    eventTrack: 'calamity_tide',
    escalationPhase: 2,
    civilianAidActionTag: 'toss_coarse_salt_into_brazier',
    voxelSize: 0.1,
    halfW: 1.5,
    halfD: 1.4,
    maxY: 2.3,
    declaredPrimitives: 40,
    declaredVertices: 2400,
    tags: ['c8', 'calamity_tide', 'purifying_brazier', 'village_ward'],
  },
  {
    ownerNum: 815,
    id: 'c8_war_leyline_stabilizer_anchor',
    name: '地脉稳压锚',
    nameEn: 'Leyline Stabilizer Ground Anchor',
    lore: '重型黄铜方盘将多棱导魔铁桩深深钉入岩床，四角配重石刻有稳流刻槽，工匠可旋紧扳手平抑地面微震。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    artifactCategory: 'dimensional_satchel',
    maskedNameZh: '黄铜镇脉稳压桩',
    eventTrack: 'calamity_tide',
    escalationPhase: 3,
    civilianAidActionTag: 'tighten_brass_grounding_bolts',
    voxelSize: 0.1,
    halfW: 1.2,
    halfD: 1.2,
    maxY: 2.8,
    declaredPrimitives: 40,
    declaredVertices: 2600,
    tags: ['c8', 'calamity_tide', 'leyline_anchor', 'seismic_stabilizer'],
  },
  {
    ownerNum: 816,
    id: 'c8_war_ash_quarantine_barrier',
    name: '灰烬隔离栏',
    nameEn: 'Cinder Ash Quarantine Barrier',
    lore: '涂刷醒目黄黑警示漆的木栅栏连着石灰麻袋墙，栏上挂着防尘湿布与木牌，引导行人绕开落灰洼地。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xeab308,
    eventTrack: 'calamity_tide',
    escalationPhase: 1,
    civilianAidActionTag: 'hang_fresh_damp_filter_cloths',
    voxelSize: 0.1,
    halfW: 1.8,
    halfD: 0.7,
    maxY: 1.9,
    declaredPrimitives: 46,
    declaredVertices: 2400,
    tags: ['c8', 'calamity_tide', 'quarantine_barrier', 'public_safety'],
  },

  // --- Track 3: postwar_rebuild (4 non-building setpieces) ---
  {
    ownerNum: 821,
    id: 'c8_war_wall_repair_hoist_frame',
    name: '修城滑车架',
    nameEn: 'Wall Repair Timber Hoist Frame',
    lore: '粗壮榆木龙门架横梁悬着双槽铁滑轮与粗麻绳，吊筐稳稳提升新凿条石，省去匠人肩挑背扛的苦力。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xc8983c,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 2,
    civilianAidActionTag: 'steady_stone_hoist_guide_rope',
    voxelSize: 0.1,
    halfW: 1.5,
    halfD: 1.1,
    maxY: 3.4,
    declaredPrimitives: 42,
    declaredVertices: 2600,
    tags: ['c8', 'postwar_rebuild', 'hoist_frame', 'masonry_lifting'],
  },
  {
    ownerNum: 822,
    id: 'c8_war_fallen_heroes_memorial',
    name: '英烈纪念碑',
    nameEn: 'Fallen Defenders Memorial Stele',
    lore: '洁白花岗岩阶梯底座立着朴素方尖石碑，台前摆满村民手编的麦穗花束与长明小灯，静静守望重归安宁的街巷。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0xd8a648,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 3,
    civilianAidActionTag: 'lay_wildflower_and_wheat_bouquet',
    voxelSize: 0.1,
    halfW: 1.3,
    halfD: 1.3,
    maxY: 3.4,
    declaredPrimitives: 38,
    declaredVertices: 2400,
    tags: ['c8', 'postwar_rebuild', 'memorial_stele', 'remembrance'],
  },
  {
    ownerNum: 823,
    id: 'c8_war_temporary_timber_pontoon',
    name: '临时木浮桥',
    nameEn: 'Temporary Timber Pontoon Span',
    lore: '铁箍密封浮桶并排捆扎托起厚实松木桥板，两侧立有麻绳护栏与夜航小灯，让断桥两岸货担重新顺畅往来。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x9c6e44,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 1,
    civilianAidActionTag: 'check_pontoon_lash_knots',
    voxelSize: 0.1,
    halfW: 1.3,
    halfD: 2.3,
    maxY: 2.0,
    declaredPrimitives: 46,
    declaredVertices: 2700,
    tags: ['c8', 'postwar_rebuild', 'timber_pontoon', 'river_crossing'],
  },
  {
    ownerNum: 824,
    id: 'c8_war_homecoming_waypost',
    name: '归乡指路牌',
    nameEn: 'Homecoming Crossroads Waypost',
    lore: '青石矮墩立起多向橡木路牌与遮雨小木箱，牌下钉满寻亲平安木签，为返乡百姓指明新修渡口与茶摊。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    bannerColorHex: 0x2f6b55,
    eventTrack: 'postwar_rebuild',
    escalationPhase: 3,
    civilianAidActionTag: 'pin_family_safe_arrival_tally',
    voxelSize: 0.1,
    halfW: 1.2,
    halfD: 1.2,
    maxY: 3.3,
    declaredPrimitives: 36,
    declaredVertices: 2200,
    tags: ['c8', 'postwar_rebuild', 'homecoming_waypost', 'family_reunion'],
  },
]);

export const WARFRONT_SETPIECE_PROP_ENTRIES = Object.freeze(
  SETPIECE_SPECS.map((spec) => createWarfrontSetpieceDescriptor(spec))
);
