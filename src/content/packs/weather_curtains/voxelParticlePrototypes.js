/**
 * @file src/content/packs/weather_curtains/voxelParticlePrototypes.js
 * V2 sculpted lazy instanced micro-voxel particle prototype mesher (powered by
 * `VoxelCraftKernel` 26-neighbor Baked Vertex AO) and deterministic 3D curtain
 * field sampler for Track C domain `weather_curtains` (`pack_c1_weather_curtains_volumetric`).
 *
 * Enforces:
 * - Zero top-level geometry or mesh instantiation (all work happens lazily inside buildWeatherCurtainVisual).
 * - Fine micro-voxel resolution `WEATHER_VOXEL_SIZE_METERS = 0.024` (<= 0.035m craft ceiling).
 * - Rich 3D volumetric particle cluster prototypes sculpted on `VoxelCraftGrid` with 26-neighbor
 *   4-corner Baked Vertex AO + directional hemisphere shading (`craftTier: 'v2_sculpted'`).
 * - Zero smooth analytic primitives, zero external asset loaders, castShadow strictly false.
 * - Outward right-handed triangle winding (`dot > 0`) across all 6 face normals.
 * - Deterministic ResourceScope registration and idempotent dispose().
 */

import {
  VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES,
  deterministicRoll01,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const WEATHER_VOXEL_SIZE_METERS = 0.024;
export const SHARED_WEATHER_PARTICLE_MATERIAL_KEY = 'voxel_weather_particle_instanced';

function makePalette(primaryHex, secondaryHex) {
  const p = Number(primaryHex ?? 0xdfb8be) & 0xffffff;
  const s = Number(secondaryHex ?? 0xece0df) & 0xffffff;
  return {
    deep: shadeColorHex(p, 0.72, -0.18),
    primary: p,
    mid: lerpColorHex(p, s, 0.45),
    secondary: s,
    bright: shadeColorHex(s, 1.14, 0.22),
    rim: lerpColorHex(s, 0xffffff, 0.35),
    warm: shadeColorHex(p, 1.06, 0.35),
  };
}

function enforceOutwardRightHandedWinding(pos, nrm, idx) {
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/**
 * V2 3D volumetric cluster blueprints keyed by morphology / variant override.
 * Each layer defines `layerId`, `emissive`, `primitiveCount` (4..24 total across layers),
 * `dims`, and `sculpt(grid, pal)` on `VoxelCraftGrid`.
 */
const PROTOTYPE_BLUEPRINTS = Object.freeze({
  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SAKURA_PETALS]: Object.freeze([
    Object.freeze({
      layerId: 'petal_lamina',
      emissive: false,
      primitiveCount: 14,
      dims: [18, 16, 14],
      sculpt(g, pal) {
        // Swirling 3D cupped sakura blossom cluster: main notched petal + twin fluttering companion petals
        g.box(6, 4, 6, 11, 5, 8, pal.deep);
        g.box(4, 5, 5, 13, 8, 8, pal.primary);
        g.box(3, 8, 5, 7, 11, 7, pal.mid);
        g.box(10, 8, 5, 14, 11, 7, pal.mid);
        g.box(4, 11, 6, 6, 13, 7, pal.secondary);
        g.box(11, 11, 6, 13, 13, 7, pal.secondary);
        g.box(7, 8, 6, 10, 10, 8, pal.warm);
        // Curled forward & rear petal ribs for 3D depth
        g.box(7, 6, 8, 10, 9, 10, pal.bright);
        g.box(5, 3, 4, 8, 5, 6, pal.rim);
        // Companion fluttering micro-petals
        g.box(1, 9, 8, 4, 12, 10, pal.secondary);
        g.box(2, 11, 9, 4, 13, 11, pal.rim);
        g.box(13, 3, 3, 16, 6, 5, pal.mid);
        g.box(14, 5, 2, 16, 7, 4, pal.bright);
        g.box(8, 2, 6, 9, 4, 7, pal.deep);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.GOLDEN_MEADOW_POLLEN]: Object.freeze([
    Object.freeze({
      layerId: 'pollen_pappus',
      emissive: false,
      primitiveCount: 15,
      dims: [17, 18, 17],
      sculpt(g, pal) {
        // Tapered golden achene seed base + radial 3D dandelion pappus umbrella crown
        g.box(8, 1, 8, 8, 4, 8, pal.deep);
        g.box(7, 4, 7, 9, 6, 9, pal.primary);
        g.box(8, 6, 8, 8, 10, 8, pal.warm);
        // Multi-directional pappus starburst crown filaments
        g.box(4, 10, 8, 12, 11, 8, pal.secondary);
        g.box(8, 10, 4, 8, 11, 12, pal.secondary);
        g.box(5, 11, 5, 11, 12, 11, pal.mid);
        g.clearBox(7, 11, 7, 9, 11, 9);
        g.box(3, 12, 7, 5, 13, 9, pal.bright);
        g.box(11, 12, 7, 13, 13, 9, pal.bright);
        g.box(7, 12, 3, 9, 13, 5, pal.bright);
        g.box(7, 12, 11, 9, 13, 13, pal.bright);
        g.box(6, 13, 6, 10, 14, 10, pal.rim);
        g.clearBox(7, 13, 7, 9, 13, 9);
        // Floating companion pollen motes
        g.box(2, 6, 3, 3, 7, 4, pal.warm);
        g.box(13, 8, 12, 14, 9, 13, pal.bright);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.AUTUMN_MAPLE_LEAVES]: Object.freeze([
    Object.freeze({
      layerId: 'maple_blade',
      emissive: false,
      primitiveCount: 16,
      dims: [19, 18, 13],
      sculpt(g, pal) {
        // Curled 5-lobed crimson-amber maple leaf with raised midrib veins & petiole
        g.box(9, 1, 6, 9, 4, 7, pal.deep);
        g.box(7, 4, 5, 11, 8, 7, pal.primary);
        // Central palmate spear lobe
        g.box(8, 8, 5, 10, 13, 7, pal.primary);
        g.box(9, 13, 6, 9, 16, 7, pal.bright);
        // Upper-left & upper-right serrated lobes
        g.box(3, 9, 5, 7, 12, 7, pal.mid);
        g.box(2, 11, 6, 4, 14, 7, pal.secondary);
        g.box(11, 9, 5, 15, 12, 7, pal.mid);
        g.box(14, 11, 6, 16, 14, 7, pal.secondary);
        // Lower basal lobes curled in Z for aerodynamic tumble
        g.box(4, 5, 6, 6, 7, 8, pal.warm);
        g.box(2, 6, 7, 4, 8, 9, pal.secondary);
        g.box(12, 5, 6, 14, 7, 8, pal.warm);
        g.box(14, 6, 7, 16, 8, 9, pal.secondary);
        // Raised golden midrib vein relief
        g.box(9, 5, 7, 9, 12, 8, pal.bright);
        g.box(6, 8, 7, 12, 9, 8, pal.warm);
        // Trailing smaller amber leaf fragment
        g.box(13, 2, 3, 16, 4, 5, pal.secondary);
        g.box(15, 3, 2, 17, 5, 4, pal.rim);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SLANTED_RAIN_STREAKS]: Object.freeze([
    Object.freeze({
      layerId: 'rain_streak_prism',
      emissive: false,
      primitiveCount: 15,
      dims: [16, 20, 14],
      sculpt(g, pal) {
        // Multi-strand 3D slanted monsoon rain-streak volley with teardrop heads & fine wake filaments
        // Primary central rain streak
        g.box(5, 1, 6, 7, 4, 8, pal.bright);
        g.box(6, 4, 6, 7, 8, 7, pal.secondary);
        g.box(7, 8, 6, 8, 13, 7, pal.mid);
        g.box(8, 13, 6, 9, 17, 7, pal.primary);
        g.box(9, 17, 6, 9, 19, 6, pal.deep);
        // Secondary forward rain streak
        g.box(2, 4, 9, 3, 7, 11, pal.rim);
        g.box(3, 7, 9, 4, 12, 10, pal.secondary);
        g.box(4, 12, 9, 5, 16, 10, pal.primary);
        // Tertiary rear rain streak
        g.box(10, 2, 3, 12, 5, 5, pal.bright);
        g.box(11, 5, 3, 12, 10, 4, pal.mid);
        g.box(12, 10, 3, 13, 15, 4, pal.primary);
        // Splash micro-beads
        g.box(4, 1, 8, 5, 2, 9, pal.rim);
        g.box(13, 6, 8, 14, 10, 9, pal.secondary);
        g.box(14, 10, 8, 14, 13, 9, pal.deep);
        g.box(2, 11, 4, 3, 15, 5, pal.mid);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.THUNDER_STORM_HAIL]: Object.freeze([
    Object.freeze({
      layerId: 'hailstone_core',
      emissive: false,
      primitiveCount: 11,
      dims: [16, 16, 16],
      sculpt(g, pal) {
        // Faceted layered ice-rime hailstone cluster
        g.ellipsoid(8, 7, 8, 4.2, 4.2, 4.2, (x, y) => (y > 8 ? pal.bright : y < 5 ? pal.deep : pal.primary));
        g.box(6, 10, 6, 10, 12, 10, pal.rim);
        g.box(4, 6, 6, 6, 9, 10, pal.secondary);
        g.box(10, 5, 6, 12, 8, 10, pal.mid);
        g.box(6, 5, 11, 10, 9, 13, pal.bright);
        g.box(7, 2, 7, 9, 4, 9, pal.deep);
        // Secondary satellite hailstone shard
        g.box(2, 10, 3, 5, 13, 6, pal.secondary);
        g.box(3, 12, 4, 4, 14, 5, pal.rim);
      },
    }),
    Object.freeze({
      layerId: 'tempest_rain_wake',
      emissive: false,
      primitiveCount: 9,
      dims: [16, 18, 14],
      sculpt(g, pal) {
        g.box(6, 3, 6, 7, 8, 7, pal.bright);
        g.box(7, 8, 6, 8, 13, 7, pal.secondary);
        g.box(8, 13, 6, 9, 17, 7, pal.primary);
        g.box(2, 5, 9, 3, 10, 10, pal.secondary);
        g.box(3, 10, 9, 4, 15, 10, pal.deep);
        g.box(11, 2, 4, 12, 7, 5, pal.rim);
        g.box(12, 7, 4, 13, 13, 5, pal.mid);
        g.box(10, 11, 10, 11, 16, 11, pal.primary);
        g.box(4, 1, 3, 5, 5, 4, pal.bright);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.COASTAL_SEA_MIST_SPRAY]: Object.freeze([
    Object.freeze({
      layerId: 'mist_spray_cluster',
      emissive: false,
      primitiveCount: 14,
      dims: [18, 14, 16],
      sculpt(g, pal) {
        // Billowing breaking-surf foam & fine brine-mist droplet clouds
        g.ellipsoid(8, 6, 8, 4.8, 2.8, 3.6, (x, y) => (y >= 7 ? pal.bright : pal.primary));
        g.ellipsoid(12, 8, 7, 3.2, 2.4, 2.8, pal.secondary);
        g.ellipsoid(5, 7, 10, 2.8, 2.2, 2.6, pal.mid);
        g.clearBox(7, 5, 7, 9, 6, 9);
        g.box(6, 8, 6, 11, 10, 9, pal.rim);
        g.box(2, 4, 4, 5, 6, 7, pal.secondary);
        g.box(13, 4, 10, 16, 6, 13, pal.bright);
        g.box(9, 10, 11, 12, 12, 13, pal.rim);
        g.box(3, 10, 5, 5, 11, 7, pal.secondary);
        g.box(7, 2, 5, 11, 4, 8, pal.deep);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.CRYSTALLINE_SNOWFLAKES]: Object.freeze([
    Object.freeze({
      layerId: 'snow_star_dendrite',
      emissive: false,
      primitiveCount: 16,
      dims: [19, 19, 13],
      sculpt(g, pal) {
        // 3D branched dendritic snow crystal with axial cross-arms, diagonal fern barbs & central prism hub
        g.box(8, 8, 5, 10, 10, 7, pal.rim);
        g.box(9, 9, 3, 9, 9, 9, pal.bright);
        // Horizontal & vertical main crystal arms
        g.box(2, 9, 6, 16, 9, 6, pal.primary);
        g.box(9, 2, 6, 9, 16, 6, pal.primary);
        g.box(3, 8, 6, 15, 10, 6, pal.secondary);
        g.box(8, 3, 6, 10, 15, 6, pal.secondary);
        // Diagonal crystal branches & dendrite side-barbs
        g.box(5, 5, 6, 7, 7, 6, pal.mid);
        g.box(11, 11, 6, 13, 13, 6, pal.mid);
        g.box(5, 11, 6, 7, 13, 6, pal.mid);
        g.box(11, 5, 6, 13, 7, 6, pal.mid);
        // Outer fern-tip facets + Z-depth crystal vanes
        g.box(4, 7, 5, 5, 11, 7, pal.bright);
        g.box(13, 7, 5, 14, 11, 7, pal.bright);
        g.box(7, 4, 5, 11, 5, 7, pal.bright);
        g.box(7, 13, 5, 11, 14, 7, pal.bright);
        g.box(8, 8, 4, 10, 10, 8, pal.rim);
        g.clearBox(9, 9, 5, 9, 9, 7);
        g.set(9, 9, 6, pal.deep);
      },
    }),
  ]),

  glacier_diamond_dust_halo_special: Object.freeze([
    Object.freeze({
      layerId: 'ice_prism_cross',
      emissive: false,
      primitiveCount: 11,
      dims: [17, 17, 15],
      sculpt(g, pal) {
        // Hexagonal plate-and-column glacier ice prism cluster
        g.box(7, 7, 6, 9, 9, 8, pal.rim);
        g.box(2, 8, 7, 14, 8, 7, pal.primary);
        g.box(8, 2, 7, 8, 14, 7, pal.primary);
        g.box(8, 8, 2, 8, 8, 12, pal.primary);
        g.box(5, 6, 6, 11, 10, 8, pal.mid);
        g.box(6, 5, 6, 10, 11, 8, pal.bright);
        g.clearBox(7, 7, 7, 9, 9, 7);
        g.box(4, 4, 7, 5, 5, 8, pal.rim);
        g.box(11, 11, 6, 12, 12, 7, pal.rim);
        g.box(4, 11, 6, 5, 12, 7, pal.deep);
        g.box(11, 4, 7, 12, 5, 8, pal.deep);
      },
    }),
    Object.freeze({
      layerId: 'halo_refraction_glints',
      emissive: true,
      primitiveCount: 8,
      dims: [17, 17, 15],
      sculpt(g, pal) {
        // Four golden sun-halo parhelia refraction diamond glints
        g.box(2, 12, 9, 4, 14, 11, pal.secondary);
        g.box(3, 11, 10, 3, 15, 10, pal.bright);
        g.box(12, 12, 3, 14, 14, 5, pal.secondary);
        g.box(13, 11, 4, 13, 15, 4, pal.bright);
        g.box(12, 2, 9, 14, 4, 11, pal.warm);
        g.box(2, 2, 3, 4, 4, 5, pal.warm);
        g.box(7, 13, 6, 9, 15, 8, pal.rim);
        g.box(7, 1, 6, 9, 3, 8, pal.primary);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.VOLCANIC_CINDER_ASH]: Object.freeze([
    Object.freeze({
      layerId: 'basalt_ash_flake',
      emissive: false,
      primitiveCount: 11,
      dims: [17, 15, 15],
      sculpt(g, pal) {
        // Jagged vesicular basalt pumice & charred volcanic soot flakes
        g.box(5, 5, 5, 12, 8, 10, pal.primary);
        g.box(4, 7, 6, 9, 10, 9, pal.deep);
        g.box(8, 3, 4, 13, 6, 8, pal.deep);
        g.box(3, 4, 7, 6, 7, 11, pal.mid);
        g.box(11, 7, 7, 14, 10, 11, pal.primary);
        // Carve vesicular pumice pores
        g.clearBox(7, 7, 5, 8, 8, 6);
        g.clearBox(10, 5, 9, 11, 6, 10);
        // Companion soot flake
        g.box(2, 10, 3, 5, 12, 6, pal.deep);
        g.box(12, 2, 10, 15, 4, 12, pal.mid);
      },
    }),
    Object.freeze({
      layerId: 'cinder_ember_core',
      emissive: true,
      primitiveCount: 7,
      dims: [17, 15, 15],
      sculpt(g, pal) {
        // Glowing molten orange-gold ember fissures & drifting sparks
        g.box(7, 6, 8, 10, 9, 11, pal.secondary);
        g.box(8, 7, 9, 9, 8, 12, pal.bright);
        g.box(10, 10, 6, 12, 12, 8, pal.secondary);
        g.box(11, 11, 7, 12, 13, 8, pal.rim);
        g.box(4, 2, 5, 6, 4, 7, pal.warm);
        g.box(13, 5, 3, 15, 7, 5, pal.bright);
        g.box(2, 7, 11, 4, 9, 12, pal.secondary);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.BADLAND_OCHRE_SAND]: Object.freeze([
    Object.freeze({
      layerId: 'ochre_grit_cluster',
      emissive: false,
      primitiveCount: 15,
      dims: [18, 14, 16],
      sculpt(g, pal) {
        // Wind-sheared angular ochre sandstone grit & swirling desert dust strata
        g.box(5, 5, 6, 12, 8, 10, pal.primary);
        g.box(7, 7, 5, 14, 9, 8, pal.secondary);
        g.box(3, 4, 8, 8, 6, 11, pal.deep);
        g.box(9, 3, 6, 13, 5, 9, pal.warm);
        g.box(6, 9, 7, 10, 11, 9, pal.bright);
        // Wind-driven grit shards
        g.box(1, 8, 4, 4, 10, 6, pal.secondary);
        g.box(2, 9, 3, 5, 11, 5, pal.rim);
        g.box(13, 5, 10, 16, 7, 13, pal.primary);
        g.box(14, 4, 11, 16, 6, 14, pal.deep);
        g.box(4, 2, 4, 7, 4, 6, pal.mid);
        g.box(11, 10, 10, 14, 12, 12, pal.bright);
        g.box(2, 5, 12, 4, 7, 14, pal.warm);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.MANA_AURORA_SPORES]: Object.freeze([
    Object.freeze({
      layerId: 'aurora_spore_crown',
      emissive: false,
      primitiveCount: 11,
      dims: [17, 18, 17],
      sculpt(g, pal) {
        // Levitating astral mana spore bell-crown with four radial crystal vanes
        g.box(6, 10, 6, 10, 13, 10, pal.primary);
        g.box(7, 13, 7, 9, 15, 9, pal.bright);
        g.box(8, 15, 8, 8, 16, 8, pal.rim);
        g.box(3, 9, 7, 6, 11, 9, pal.mid);
        g.box(10, 9, 7, 13, 11, 9, pal.mid);
        g.box(7, 9, 3, 9, 11, 6, pal.secondary);
        g.box(7, 9, 10, 9, 11, 13, pal.secondary);
        g.box(5, 8, 5, 6, 10, 6, pal.deep);
        g.box(10, 8, 10, 11, 10, 11, pal.deep);
      },
    }),
    Object.freeze({
      layerId: 'aurora_luminous_filaments',
      emissive: true,
      primitiveCount: 8,
      dims: [17, 18, 17],
      sculpt(g, pal) {
        // Ascending bioluminescent cyan-indigo mana tail filaments & halo sparks
        g.box(8, 5, 8, 9, 10, 9, pal.secondary);
        g.box(7, 2, 8, 8, 6, 9, pal.primary);
        g.box(6, 8, 10, 7, 10, 11, pal.bright);
        g.box(10, 7, 6, 11, 10, 7, pal.bright);
        g.box(12, 13, 11, 14, 15, 13, pal.rim);
        g.box(3, 4, 4, 5, 6, 6, pal.secondary);
        g.box(12, 3, 5, 13, 6, 6, pal.primary);
        g.box(4, 13, 11, 5, 15, 12, pal.bright);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.CRIMSON_MIASMA_WISP]: Object.freeze([
    Object.freeze({
      layerId: 'crimson_miasma_shroud',
      emissive: false,
      primitiveCount: 11,
      dims: [19, 14, 15],
      sculpt(g, pal) {
        // Sinuous creeping crimson-ash miasma tendril shroud
        g.box(4, 6, 5, 12, 8, 9, pal.primary);
        g.box(6, 8, 6, 14, 10, 8, pal.mid);
        g.box(8, 4, 4, 15, 6, 7, pal.deep);
        g.box(12, 6, 7, 17, 8, 10, pal.secondary);
        g.box(1, 4, 7, 5, 7, 10, pal.deep);
        g.box(3, 8, 8, 7, 10, 11, pal.primary);
        g.box(10, 9, 8, 13, 11, 10, pal.warm);
        g.clearBox(7, 6, 5, 8, 7, 6);
      },
    }),
    Object.freeze({
      layerId: 'crimson_blight_spores',
      emissive: true,
      primitiveCount: 7,
      dims: [19, 14, 15],
      sculpt(g, pal) {
        // Pulsing crimson blight spore nuclei embedded in the miasma
        g.box(7, 8, 9, 9, 10, 11, pal.secondary);
        g.box(8, 9, 10, 9, 11, 11, pal.bright);
        g.box(3, 6, 3, 5, 8, 5, pal.warm);
        g.box(13, 4, 9, 15, 6, 11, pal.secondary);
        g.box(14, 9, 4, 16, 11, 6, pal.rim);
        g.box(5, 2, 8, 7, 4, 10, pal.primary);
      },
    }),
  ]),

  [VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SUBTERRANEAN_GLOW_SPORES]: Object.freeze([
    Object.freeze({
      layerId: 'fungal_spore_umbrella',
      emissive: false,
      primitiveCount: 12,
      dims: [17, 18, 17],
      sculpt(g, pal) {
        // Ribbed subterranean giant-mushroom spore umbrella cap with dark gill underside
        g.box(5, 10, 5, 11, 12, 11, pal.primary);
        g.box(6, 12, 6, 10, 14, 10, pal.mid);
        g.box(7, 14, 7, 9, 15, 9, pal.bright);
        // Scalloped umbrella skirt & gill ribs
        g.box(4, 9, 6, 5, 11, 10, pal.secondary);
        g.box(11, 9, 6, 12, 11, 10, pal.secondary);
        g.box(6, 9, 4, 10, 11, 5, pal.secondary);
        g.box(6, 9, 11, 10, 11, 12, pal.secondary);
        g.box(6, 9, 6, 10, 10, 10, pal.deep);
        g.box(8, 8, 8, 8, 10, 8, pal.primary);
      },
    }),
    Object.freeze({
      layerId: 'biolum_hyphae_motes',
      emissive: true,
      primitiveCount: 8,
      dims: [17, 18, 17],
      sculpt(g, pal) {
        // Trailing cyan-emerald bioluminescent hyphae stipe & floating spore motes
        g.box(8, 4, 8, 9, 9, 9, pal.secondary);
        g.box(7, 2, 7, 8, 5, 8, pal.primary);
        g.box(9, 3, 10, 11, 5, 11, pal.bright);
        g.box(3, 12, 10, 5, 14, 12, pal.rim);
        g.box(12, 12, 4, 14, 14, 6, pal.bright);
        g.box(4, 6, 4, 6, 8, 6, pal.secondary);
        g.box(11, 6, 11, 13, 8, 13, pal.warm);
      },
    }),
  ]),
});

export function resolvePrototypeLayers(morphology, blueprintOverrideKey = null) {
  if (blueprintOverrideKey && PROTOTYPE_BLUEPRINTS[blueprintOverrideKey]) {
    return PROTOTYPE_BLUEPRINTS[blueprintOverrideKey];
  }
  return (
    PROTOTYPE_BLUEPRINTS[morphology] ||
    PROTOTYPE_BLUEPRINTS[VOLUMETRIC_WEATHER_PARTICLE_MORPHOLOGIES.SAKURA_PETALS]
  );
}

function hexToRgb01(hexValue) {
  const clean = Number(hexValue ?? 0xffffff) >>> 0;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

/**
 * V2 Baked-AO Greedy Micro-Voxel Layer Geometry Builder powered by `VoxelCraftGrid`.
 * Produces indexed position, normal, and AO-modulated vertex-color buffers with outward right-handed normals.
 */
export function buildGreedyMicroVoxelLayerGeometry({
  geometryName,
  layer,
  boxes = null,
  voxelSizeMeters = WEATHER_VOXEL_SIZE_METERS,
  primaryHex = 0xdfb8be,
  secondaryHex = 0xece0df,
  stretchY = 1.0,
}) {
  const pal = makePalette(primaryHex, secondaryHex);
  let grid;
  let steppedBoxCount = 8;

  if (layer && typeof layer.sculpt === 'function') {
    const [dx, dy, dz] = layer.dims || [18, 18, 16];
    grid = new VoxelCraftGrid(dx, dy, dz, {
      voxelSizeMeters,
      materialKeys: [layer.emissive ? 'weather_emissive_glow' : SHARED_WEATHER_PARTICLE_MATERIAL_KEY],
    });
    layer.sculpt(grid, pal);
    steppedBoxCount = layer.primitiveCount || 10;
  } else if (Array.isArray(boxes) && boxes.length > 0) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < boxes.length; i += 1) {
      const [x0, y0, z0, w, h, d] = boxes[i];
      if (x0 < minX) minX = x0;
      if (y0 < minY) minY = y0;
      if (z0 < minZ) minZ = z0;
      if (x0 + w > maxX) maxX = x0 + w;
      if (y0 + h > maxY) maxY = y0 + h;
      if (z0 + d > maxZ) maxZ = z0 + d;
    }
    grid = new VoxelCraftGrid(maxX - minX + 2, maxY - minY + 2, maxZ - minZ + 2, {
      voxelSizeMeters,
      materialKeys: [SHARED_WEATHER_PARTICLE_MATERIAL_KEY],
    });
    for (let i = 0; i < boxes.length; i += 1) {
      const [x0, y0, z0, w, h, d, role] = boxes[i];
      const col = role === 'secondary' ? pal.secondary : pal.primary;
      grid.box(
        x0 - minX + 1,
        y0 - minY + 1,
        z0 - minZ + 1,
        x0 - minX + w,
        y0 - minY + h,
        z0 - minZ + d,
        col
      );
    }
    steppedBoxCount = boxes.length;
  } else {
    grid = new VoxelCraftGrid(8, 8, 8, {
      voxelSizeMeters,
      materialKeys: [SHARED_WEATHER_PARTICLE_MATERIAL_KEY],
    });
    grid.box(2, 2, 2, 5, 5, 5, pal.primary);
  }

  const meshed = grid.meshWithBakedAO({
    aoStrength: 0.94,
    heightGroundShade: 0.14,
    pivotOrigin: 'center',
  });

  const buf = meshed.buffers[0] || {
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };

  const yStretch = Math.max(1.0, Number(stretchY || 1.0));
  const posArray = buf.positions;
  const normArray = buf.normals;
  const colArray = buf.colors;
  const idxArray = buf.indices;

  let boundMinX = Infinity;
  let boundMinY = Infinity;
  let boundMinZ = Infinity;
  let boundMaxX = -Infinity;
  let boundMaxY = -Infinity;
  let boundMaxZ = -Infinity;

  for (let i = 0; i + 2 < posArray.length; i += 3) {
    posArray[i + 1] *= yStretch;
    const vx = posArray[i];
    const vy = posArray[i + 1];
    const vz = posArray[i + 2];
    if (vx < boundMinX) boundMinX = vx;
    if (vy < boundMinY) boundMinY = vy;
    if (vz < boundMinZ) boundMinZ = vz;
    if (vx > boundMaxX) boundMaxX = vx;
    if (vy > boundMaxY) boundMaxY = vy;
    if (vz > boundMaxZ) boundMaxZ = vz;
  }

  enforceOutwardRightHandedWinding(posArray, normArray, idxArray);

  const vertexCount = buf.vertexCount;
  const quadCount = buf.quadCount;

  let geometryDisposed = false;
  const geometry = {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: vertexCount },
      normal: { array: normArray, itemSize: 3, count: vertexCount },
      color: { array: colArray, itemSize: 3, count: vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { x: boundMinX, y: boundMinY, z: boundMinZ },
      max: { x: boundMaxX, y: boundMaxY, z: boundMaxZ },
    },
    userData: {
      geometryMode: 'instanced_micro_voxel',
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount,
      greedyQuadCount: quadCount,
      vertexCount,
      triangleCount: buf.triangleCount,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };

  return geometry;
}

/**
 * Deterministically samples initial 3D particle positions, velocities, scales, colors,
 * and column-major 4x4 instance matrices inside the entry's grounded local bounds (min.y = 0).
 */
export function sampleDeterministicCurtainField({
  profile,
  bounds,
  sampleCount = 64,
  variantSeed = 0,
  layerSalt = 0,
}) {
  const count = Math.max(8, Math.min(256, Math.round(Number(sampleCount || 64))));
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const colorsRgb = new Float32Array(count * 3);
  const colorsHex = new Uint32Array(count);
  const matrices = new Float32Array(count * 16);

  const spanX = bounds.max.x - bounds.min.x;
  const spanY = bounds.max.y - bounds.min.y;
  const spanZ = bounds.max.z - bounds.min.z;
  const padX = Math.min(0.4, spanX * 0.04);
  const padY = Math.min(0.25, spanY * 0.02);
  const padZ = Math.min(0.4, spanZ * 0.04);

  const slantRad = profile.windVectorSpec.slantAngleRad;
  const cosSlant = Math.cos(slantRad);
  const sinSlant = Math.sin(slantRad);
  const seedKey = `${profile.id}:${variantSeed | 0}:${layerSalt | 0}`;

  for (let i = 0; i < count; i += 1) {
    const rx = deterministicRoll01(seedKey, i * 19 + 5);
    const ry = deterministicRoll01(seedKey, i * 29 + 13);
    const rz = deterministicRoll01(seedKey, i * 37 + 23);
    const rYaw = deterministicRoll01(seedKey, i * 43 + 31);

    const px = bounds.min.x + padX + rx * Math.max(0.1, spanX - padX * 2);
    const py = bounds.min.y + padY + ry * Math.max(0.1, spanY - padY * 2);
    const pz = bounds.min.z + padZ + rz * Math.max(0.1, spanZ - padZ * 2);

    const traj = profile.sampleParticleTrajectoryOffset(i + layerSalt * 97, (variantSeed % 17) * 0.35);
    const s = Math.max(0.35, traj.scaleM / (WEATHER_VOXEL_SIZE_METERS * 1.65));
    const rgb = hexToRgb01(traj.colorHex);

    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;

    velocities[i * 3] = traj.vx;
    velocities[i * 3 + 1] = traj.vy;
    velocities[i * 3 + 2] = traj.vz;

    scales[i] = traj.scaleM;
    colorsHex[i] = traj.colorHex >>> 0;
    colorsRgb[i * 3] = rgb[0];
    colorsRgb[i * 3 + 1] = rgb[1];
    colorsRgb[i * 3 + 2] = rgb[2];

    const yaw = rYaw * Math.PI * 2;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);

    // Column-major 4x4 transform combining yaw, wind-slant tilt, uniform voxel scale, and translation
    const mOffset = i * 16;
    matrices[mOffset + 0] = cy * cosSlant * s;
    matrices[mOffset + 1] = sinSlant * s;
    matrices[mOffset + 2] = -sy * cosSlant * s;
    matrices[mOffset + 3] = 0;

    matrices[mOffset + 4] = -cy * sinSlant * s;
    matrices[mOffset + 5] = cosSlant * s;
    matrices[mOffset + 6] = sy * sinSlant * s;
    matrices[mOffset + 7] = 0;

    matrices[mOffset + 8] = sy * s;
    matrices[mOffset + 9] = 0;
    matrices[mOffset + 10] = cy * s;
    matrices[mOffset + 11] = 0;

    matrices[mOffset + 12] = px;
    matrices[mOffset + 13] = py;
    matrices[mOffset + 14] = pz;
    matrices[mOffset + 15] = 1;
  }

  return Object.freeze({
    sampleCount: count,
    positions,
    velocities,
    scales,
    colorsRgb,
    colorsHex,
    matrices,
  });
}

function createOwnedParticleMaterial(profile, layer) {
  let matDisposed = false;
  const pc = profile.particleCurtainSpec;
  return {
    isMaterial: true,
    type: 'VoxelWeatherInstancedMaterial',
    name: `${SHARED_WEATHER_PARTICLE_MATERIAL_KEY}_${layer.layerId}`,
    sharedMaterialKey: SHARED_WEATHER_PARTICLE_MATERIAL_KEY,
    vertexColors: true,
    transparent: pc.opacity < 1.0 || layer.emissive === true,
    opacity: pc.opacity,
    depthWrite: pc.opacity >= 0.95 && !layer.emissive,
    emissiveHex: layer.emissive ? pc.secondaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? Math.max(0.25, pc.emissiveStrength) : pc.emissiveStrength,
    roughness: 0.78,
    metalness: 0.04,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the V2 `v2_sculpted` instanced micro-voxel prototype scene graph
 * with 26-neighbor Baked Vertex AO and deterministic initial particle field.
 */
export function buildWeatherCurtainVisual(entry, profile, ctx = {}, blueprintOverrideKey = null) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const sampleCount = Number(ctx?.sampleCount ?? 64);

  const layers = resolvePrototypeLayers(profile.particleCurtainSpec.morphology, blueprintOverrideKey);
  const pc = profile.particleCurtainSpec;

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const instancedChildren = [];

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalGreedyQuads = 0;
  let totalTriangles = 0;

  const sharedMat =
    ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials[SHARED_WEATHER_PARTICLE_MATERIAL_KEY] || null
      : null;

  for (let layerIdx = 0; layerIdx < layers.length; layerIdx += 1) {
    const layer = layers[layerIdx];
    const geometry = buildGreedyMicroVoxelLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      layer,
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      primaryHex: pc.primaryHex,
      secondaryHex: pc.secondaryHex,
      stretchY: pc.stretchAlongVelocityFactor,
    });
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    let material = sharedMat;
    if (!material) {
      material = createOwnedParticleMaterial(profile, layer);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` }));
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    const layerSampleCount = layerIdx === 0 ? sampleCount : Math.max(16, Math.round(sampleCount * 0.5));
    const field = sampleDeterministicCurtainField({
      profile,
      bounds: entry.bounds,
      sampleCount: layerSampleCount,
      variantSeed,
      layerSalt: layerIdx,
    });

    const instancedNode = {
      isObject3D: true,
      isMesh: true,
      isInstancedMesh: true,
      type: 'InstancedMesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: false,
      receiveShadow: false,
      frustumCulled: false,
      count: field.sampleCount,
      geometry,
      material,
      instanceMatrix: {
        array: field.matrices,
        itemSize: 16,
        count: field.sampleCount,
        needsUpdate: true,
      },
      instanceColor: {
        array: field.colorsRgb,
        itemSize: 3,
        count: field.sampleCount,
        needsUpdate: true,
      },
      particleField: field,
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
        castShadow: false,
      },
    };

    instancedChildren.push(instancedNode);
    totalPrimitives += geometry.userData.steppedBoxCount;
    totalVertices += geometry.userData.vertexCount;
    totalGreedyQuads += geometry.userData.greedyQuadCount;
    totalTriangles += geometry.userData.triangleCount;
  }

  const stats = Object.freeze({
    hasBakedAO: true,
    voxelSizeMeters: entry.budget.voxelSizeMeters,
    primitiveCount: totalPrimitives,
    greedyQuadCount: totalGreedyQuads,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    drawCallCount: instancedChildren.length,
    totalSampledInstances: instancedChildren.reduce((acc, ch) => acc + ch.count, 0),
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    craftTier: 'v2_sculpted',
    castShadow: false,
    receiveShadow: false,
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    stats,
    children: instancedChildren,
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      weatherStateKey: profile.weatherStateKey,
      seasonAffinity: profile.seasonAffinity,
      morphology: pc.morphology,
      polityId,
      variantSeed,
      surfaceNormalOverlaySpec: profile.surfaceNormalOverlaySpec,
      windVectorSpec: profile.windVectorSpec,
      explorationAndCombatModifiers: profile.getExplorationAndCombatModifierBundle(),
      stats,
    },
  };

  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;

    for (let i = 0; i < instancedChildren.length; i += 1) {
      instancedChildren[i].instanceMatrix = null;
      instancedChildren[i].instanceColor = null;
      instancedChildren[i].particleField = null;
    }
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    stats,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
