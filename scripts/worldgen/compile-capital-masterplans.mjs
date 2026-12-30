#!/usr/bin/env node
/**
 * Deterministic Architectural Block-Template Capital Masterplan Compiler.
 *
 * Reads:
 *   - data/worldgen/urban_block_templates.v1.json (Unified 7-template SSOT)
 *   - godot/data/full_catalog_registry.json (100% verified world_glb boundsM)
 *   - godot/data/v5_masterplans/mod3b_capital_spans.v1.json (clear of modular spans)
 *   - godot/data/v5_masterplans/mod3b_urban_zones.v1.json (clear of urban zone clusters)
 *   - All 5 capital masterplans under data/worldgen/capitals/*_masterplan.v1.json
 *
 * Compiles cohesive, road-aligned, enclosed architectural blocks (sanctuary precincts,
 * civic plaza enclosures, continuous commercial frontage rows, citadel bailey yards,
 * and walled residential courtyard compounds "小区 / 合院") across every district of
 * all 5 capitals, eliminating bare concrete slabs and sparse Monopoly-piece scatter
 * while preserving 100% of existing landmarks, cameras, sightlines, flagship halls,
 * protected volumes, road carriageways, plaza event rings, and schema invariants.
 *
 * Idempotent: strips any previous `blk_*` compiled items before recompiling cleanly.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  rotatedAabbXZ,
  aabbDistanceXZ,
  aabbOverlapsXZ,
  segmentDistanceToAabbXZ,
  pointInBoundsXZ,
  rayIntersectsBox3D,
  validateMasterplanData,
} from '../engineering/check-capital-masterplan.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const TEMPLATES_PATH = path.join(REPO_ROOT, 'data/worldgen/urban_block_templates.v1.json');
const CATALOG_PATH = path.join(REPO_ROOT, 'godot/data/full_catalog_registry.json');
const REGISTRY_PATH = path.join(REPO_ROOT, 'data/worldgen/capitals/capitals_registry.v1.json');
const SCHEMA_PATH = path.join(REPO_ROOT, 'data/worldgen/capitals/capital_masterplan.schema.json');
const ATLAS_PATH = path.join(REPO_ROOT, 'godot/data/world_atlas_v1.json');
const SURFACE_PATH = path.join(REPO_ROOT, 'data/asset_standards/surface_binding.v2.json');
const FACADE_PATH = path.join(REPO_ROOT, 'data/asset_standards/facade_binding.v1.json');
const MOD3B_SPANS_PATH = path.join(REPO_ROOT, 'godot/data/v5_masterplans/mod3b_capital_spans.v1.json');
const MOD3B_UZ_PATH = path.join(REPO_ROOT, 'godot/data/v5_masterplans/mod3b_urban_zones.v1.json');

const CAPITAL_FILES = [
  'data/worldgen/capitals/greyharbor_masterplan.v1.json',
  'data/worldgen/capitals/copperanvil_masterplan.v1.json',
  'data/worldgen/capitals/emeraldbough_masterplan.v1.json',
  'data/worldgen/capitals/ironthorn_masterplan.v1.json',
  'data/worldgen/capitals/morningstar_masterplan.v1.json',
];

// Exact 10 Grand Flagship Hall envelopes & portal walkthrough axes (locked to seed_grand_flagship_halls.gd)
const FLAGSHIP_WALKWAY_CLEARANCE_M = 7.5;
const FLAGSHIP_HALLS_BY_CITY = {
  pilot_port_hydro_megacity: [
    { id: 'gh_grand_maritime_exchange', district: 'customs_quay', pos: [170, 2, -226], dims: [20, 24, 13.5], yawDeg: 0, portalW: 4.4 },
    { id: 'gh_cinder_crown_audience_nave', district: 'acropolis_citadel', pos: [372, 136, -1064], dims: [20, 28, 16.0], yawDeg: 180, portalW: 4.8 },
  ],
  capital_morningstar_dawncrest: [
    { id: 'dc_sun_terrace_royal_basilica', district: 'dawncrest_sanctuary_hill', pos: [4002, 34, 657], dims: [20, 28, 16.0], yawDeg: 0, portalW: 4.8 },
    { id: 'dc_grand_wine_council_hall', district: 'dawncrest_chancery_promenade', pos: [4002, 22, 874], dims: [18, 24, 13.5], yawDeg: 180, portalW: 4.0 },
  ],
  capital_emeraldbough_whitebirch: [
    { id: 'wb_great_canopy_conservatory', district: 'whitebirch_lyric_gardens', pos: [4279, 60, -2125], dims: [20, 26, 14.5], yawDeg: 270, portalW: 4.4 },
    { id: 'wb_grand_library_hall', district: 'whitebirch_silvermirror_terrace', pos: [4340, 68, -2154], dims: [18, 24, 14.0], yawDeg: 90, portalW: 4.0 },
  ],
  capital_copperanvil_ironvein: [
    { id: 'iv_ribbed_basalt_great_forge_hall', district: 'ironvein_assay_foundry_plaza', pos: [-4493, 128, -1691], dims: [20, 26, 15.0], yawDeg: 270, portalW: 4.8 },
    { id: 'iv_veinsilver_assay_guild_hall', district: 'ironvein_mint_armory_terrace', pos: [-4394, 136, -1829], dims: [18, 22, 13.5], yawDeg: 90, portalW: 4.0 },
  ],
  capital_ironthorn_frostgate: [
    { id: 'fg_warlord_mead_hall', district: 'frostgate_hunters_ward', pos: [-1099, 216, -5541], dims: [18, 26, 13.5], yawDeg: 90, portalW: 4.0 },
    { id: 'fg_bastion_assembly_hall', district: 'frostgate_magistrate_citadel', pos: [-967, 228, -5657], dims: [20, 26, 14.5], yawDeg: 0, portalW: 4.4 },
  ],
};

// Exact water exclusion rectangles matching V5CapitalMasterplanHydrator._build_coastal_water()
const WATER_RECTS_BY_CITY = {
  pilot_port_hydro_megacity: [
    { x0: -1400, x1: 1320, z0: -340, z1: 560, maxY: 1.5 },
  ],
  capital_morningstar_dawncrest: [
    { x0: 3640, x1: 4400, z0: 1054, z1: 1260, maxY: 18.0 },
  ],
  capital_emeraldbough_whitebirch: [
    { x0: 4344, x1: 4440, z0: -2070, z1: -1986, maxY: 59.0 },
    { x0: 4420, x1: 4458, z0: -2168, z1: -2138, maxY: 71.0 },
  ],
  capital_copperanvil_ironvein: [],
  capital_ironthorn_frostgate: [],
};

// Exact Greyharbor solid walkable terrace slabs matching V5CapitalMasterplanHydrator._build_district_terraces()
// Inset >= 5.5m inside every outer crenelated parapet wall so ZERO buildings overhang or clip parapets!
const GREYHARBOR_SOLID_SLABS = [
  { id: 'slab_acropolis_crown', district: 'acropolis_citadel', x0: 162.5, x1: 473.5, z0: -1248.5, z1: -1052.5, y: 136, tier: 'citadel' },
  { id: 'slab_high_reservoir', district: 'acropolis_citadel', x0: 298.0, x1: 390.0, z0: -1334.0, z1: -1258.0, y: 148, tier: 'citadel' },
  { id: 'slab_keep_bastion', district: 'acropolis_citadel', x0: 504.5, x1: 619.5, z0: -1248.5, z1: -1126.5, y: 152, tier: 'citadel' },
  { id: 'slab_rampart_upper', district: 'inner_rampart_crescent', x0: 96.5, x1: 353.5, z0: -1011.5, z1: -818.5, y: 78, tier: 'inner_city' },
  { id: 'slab_guild_west', district: 'artisan_guild_terrace', x0: -178.5, x1: 99.5, z0: -799.5, z1: -560.5, y: 42, tier: 'guild' },
  { id: 'slab_guild_east', district: 'artisan_guild_terrace', x0: 168.5, x1: 323.5, z0: -799.5, z1: -532.5, y: 36, tier: 'guild' },
  { id: 'slab_guild_spine', district: 'artisan_guild_terrace', x0: 110.5, x1: 198.5, z0: -799.5, z1: -594.5, y: 44, tier: 'guild' },
  { id: 'slab_lower_city_mkt', district: 'market_plaza', x0: -130.0, x1: 240.0, z0: -586.0, z1: -414.0, y: 12, tier: 'market' },
  { id: 'slab_customs_quay', district: 'customs_quay', x0: 152.0, x1: 254.0, z0: -258.0, z1: -72.0, y: 2, tier: 'harbor' },
  { id: 'slab_west_wharf', district: 'harbor_sea_gate', x0: -312.0, x1: -148.0, z0: -258.0, z1: -68.0, y: 2, tier: 'harbor' },
];

// Protected Citadel Skyline Sightlines (Greyharbor H3/V1 -> L18/L20)
const EXTRA_SIGHTLINES_BY_CITY = {
  pilot_port_hydro_megacity: [
    { eye: [-204, 43.62, -548], tgt: [192, 136, -1144] },
    { eye: [-204, 43.62, -548], tgt: [544, 152, -1184] },
    { eye: [-420, 48.0, 480], tgt: [192, 136, -1144] },
    { eye: [-420, 48.0, 480], tgt: [544, 152, -1184] },
    { eye: [344, 137.65, -1066], tgt: [344, 148, -1148] },
  ],
};

// Audited plaza enclosing edges in check-capital-masterplan.mjs (never pollute with discontinuous additions)
const AUDITED_PLAZA_EDGES = new Set([
  'mkt_north_arcade', 'mkt_west_colonnade', 'mkt_south_row',
  'ms_mkt_north_arcade', 'ms_mkt_west_colonnade', 'ms_mkt_south_row',
  'eb_mkt_west_row', 'eb_mkt_east_row',
  'ca_assay_north_edge', 'ca_assay_west_edge', 'ca_assay_south_edge',
  'it_muster_west_edge', 'it_muster_east_edge',
]);

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function normYawDeg(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return round2(d);
}

function degToRad(d) {
  return (d * Math.PI) / 180;
}

function radToDeg(r) {
  return (r * 180) / Math.PI;
}

function localToWorldXZ(originX, originZ, yawDeg, lx, lz) {
  // Matches Godot Transform3D(Basis(Vector3.UP, yawRad), origin) * Vector3(lx, 0, lz):
  // x' = x*cos(a) + z*sin(a), z' = -x*sin(a) + z*cos(a)
  const rad = degToRad(yawDeg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    originX + lx * c + lz * s,
    originZ - lx * s + lz * c,
  ];
}

function forwardXZFromYawDeg(yawDeg) {
  const rad = degToRad(yawDeg);
  return [Math.sin(rad), Math.cos(rad)];
}

function pointDistToSeg2D(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-8) return { dist: Math.hypot(px - ax, pz - az), t: 0, qx: ax, qz: az };
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
  const qx = ax + dx * t;
  const qz = az + dz * t;
  return { dist: Math.hypot(px - qx, pz - qz), t, qx, qz };
}

function yBandsOverlap(a, b) {
  return a.y0 < b.y1 - 0.05 && b.y0 < a.y1 - 0.05;
}

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function buildSpatialIndex(mp, catalogById, mod3bSpans, mod3bUz) {
  const cityId = mp.cityId;
  const bounds = mp.masterplanBoundsXZ;
  const minBldClear = Math.max(0.28, (mp.streetwallRules?.minBuildingClearanceM ?? 0.2) + 0.08);
  const minDoorClear = (mp.streetwallRules?.minDoorwayClearanceM ?? 1.5) + 0.25;

  const buildings = [];
  const props = [];
  const buildingIds = new Set();
  const propIds = new Set();

  const registerBuilding = (b) => {
    const box = rotatedAabbXZ(b.posM, b.footprintM, b.yawDeg);
    buildings.push({ b, box });
    buildingIds.add(b.id);
  };

  const registerProp = (p) => {
    const box = rotatedAabbXZ(p.posM, p.footprintM, p.yawDeg);
    props.push({ p, box });
    propIds.add(p.id);
  };

  for (const b of mp.buildings) registerBuilding(b);
  for (const p of mp.props) registerProp(p);

  // Flagship halls & portal corridors
  const flagshipHalls = (FLAGSHIP_HALLS_BY_CITY[cityId] || []).map((fh) => {
    const box = rotatedAabbXZ(fh.pos, fh.dims, fh.yawDeg);
    const [fx, fz] = forwardXZFromYawDeg(fh.yawDeg);
    const hd = fh.dims[1] * 0.5;
    const thresh = [fh.pos[0] + fx * hd, fh.pos[1], fh.pos[2] + fz * hd];
    return { ...fh, box, fx, fz, thresh };
  });

  // Mod3B modular spans (polylines)
  const spanSegs = [];
  const capSpans = mod3bSpans?.capitals?.[cityId];
  for (const sp of (capSpans?.spans || capSpans || [])) {
    const pts = sp.pointsXYZ || sp.points || [];
    for (let i = 0; i < pts.length - 1; i++) {
      spanSegs.push({ a: pts[i], b: pts[i + 1], id: sp.id });
    }
  }

  // Mod3B UrbanZoneClusters item points
  const uzItems = [];
  const capUz = mod3bUz?.capitals?.[cityId];
  for (const z of capUz?.zones || []) {
    for (const it of z.items || []) {
      const p = it.posM || it.pos || it.position;
      if (Array.isArray(p) && p.length >= 3) {
        uzItems.push({ x: p[0], y: p[1], z: p[2], r: 2.2 });
      }
    }
  }

  // Protected volumes
  const pvs = (mp.protectedVolumes || []).map((pv) => ({
    id: pv.id,
    x0: pv.boundsXZ[0],
    z0: pv.boundsXZ[1],
    x1: pv.boundsXZ[2],
    z1: pv.boundsXZ[3],
    y0: pv.minY,
    y1: pv.maxY,
  }));

  const waterRects = WATER_RECTS_BY_CITY[cityId] || [];
  const extraRays = EXTRA_SIGHTLINES_BY_CITY[cityId] || [];

  // Precompute road segments
  const roadSegs = [];
  for (const r of mp.roads || []) {
    const cs = r.crossSection || {};
    const halfCarriage = (cs.carriagewayWidthM || r.widthM * 0.6) * 0.5;
    const halfRoadCurb = halfCarriage + (cs.gutterWidthM || 0) + (cs.curbWidthM || 0);
    const halfFull = halfRoadCurb + (cs.sidewalkWidthM || 1.2) + (cs.frontageApronWidthM || 0);
    const pts = r.centerlineXYZ || [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (len < 0.5) continue;
      roadSegs.push({
        road: r,
        a,
        b,
        len,
        ux: (b[0] - a[0]) / len,
        uz: (b[2] - a[2]) / len,
        halfCarriage,
        halfRoadCurb,
        halfFull,
        minY: Math.min(a[1], b[1]),
        maxY: Math.max(a[1], b[1]),
      });
    }
  }

  function computeOuterSolidSlabs() {
    const out = [];
    let minCityElev = Infinity;
    for (const d of mp.districts || []) {
      const eb = d.elevationBandM || [0, 0];
      if (eb[0] < minCityElev) minCityElev = eb[0];
    }
    if (!Number.isFinite(minCityElev)) minCityElev = 0;

    for (const d of mp.districts || []) {
      const tierBoxes = new Map();
      const addBox = (yVal, bx0, bx1, bz0, bz1) => {
        const yk = Math.round(yVal * 2.0);
        if (!tierBoxes.has(yk)) {
          tierBoxes.set(yk, { y: yVal, x0: bx0, x1: bx1, z0: bz0, z1: bz1 });
        } else {
          const tb = tierBoxes.get(yk);
          tb.x0 = Math.min(tb.x0, bx0);
          tb.x1 = Math.max(tb.x1, bx1);
          tb.z0 = Math.min(tb.z0, bz0);
          tb.z1 = Math.max(tb.z1, bz1);
        }
      };
      for (const b of mp.buildings || []) {
        if (b.district !== d.id) continue;
        if (b.role === 'grand_stair' || String(b.assetId || '').includes('stair_spine')) continue;
        const fp = b.footprintM || [4, 4, 4];
        const hs = Math.max(fp[0], fp[1]) * 0.5 + 4.0;
        addBox(b.posM[1], b.posM[0] - hs, b.posM[0] + hs, b.posM[2] - hs, b.posM[2] + hs);
      }
      for (const p of mp.props || []) {
        if (p.district !== d.id) continue;
        if (String(p.clusterId || '').startsWith('harbor_vessel_')) continue;
        addBox(p.posM[1], p.posM[0] - 3.5, p.posM[0] + 3.5, p.posM[2] - 3.5, p.posM[2] + 3.5);
      }
      for (const pl of mp.plazas || []) {
        if (pl.district !== d.id) continue;
        const ro = (pl.outerRadiusM || 14.0) + 6.0;
        addBox(pl.centerXYZ[1], pl.centerXYZ[0] - ro, pl.centerXYZ[0] + ro, pl.centerXYZ[2] - ro, pl.centerXYZ[2] + ro);
      }
      for (const cam of mp.masterplan_cameras || []) {
        if (cam.district !== d.id || cam.cameraMode === 'panorama') continue;
        const py = cam.pavementYM ?? d.elevationBandM[0];
        addBox(py, cam.eyeM[0] - 6.5, cam.eyeM[0] + 6.5, cam.eyeM[2] - 6.5, cam.eyeM[2] + 6.5);
      }
      const db = d.boundsXZ || null;
      for (const [yk, tb] of tierBoxes.entries()) {
        // Matches V5CapitalMasterplanHydrator._build_district_terraces() exact outer-capital padding
        // (`bld +4.0, prop +3.5, slab ±3.5`, clamped to boundsXZ ± 4.0m on elevated decks) so
        // ZERO useless 14-20m empty concrete halos remain outside outermost buildings!
        let renderX0 = tb.x0 - 3.5;
        let renderX1 = tb.x1 + 3.5;
        let renderZ0 = tb.z0 - 3.5;
        let renderZ1 = tb.z1 + 3.5;
        if (db && db.length >= 4 && tb.y > minCityElev + 1.5) {
          renderX0 = Math.max(renderX0, db[0] - 4.0);
          renderZ0 = Math.max(renderZ0, db[1] - 4.0);
          renderX1 = Math.min(renderX1, db[2] + 4.0);
          renderZ1 = Math.min(renderZ1, db[3] + 4.0);
          if (cityId === 'capital_morningstar_dawncrest' && d.id === 'dawncrest_chancery_promenade') {
            if (tb.y >= 21.5) renderZ1 = Math.min(renderZ1, 882.0);
            else if (tb.y >= 19.5) renderZ1 = Math.min(renderZ1, 903.5);
          }
        }
        const inset = (tb.y > minCityElev + 1.5) ? 3.2 : 2.4;
        const slabId = `slab_${d.id}_y${Math.round(tb.y)}`;
        // Match unified Copperanvil & Ironthorn continuous terraced decks (ZERO sunken concrete pits!)
        if (cityId === 'capital_copperanvil_ironvein') {
          if (slabId === 'slab_ironvein_blast_forge_street_y128') {
            renderX0 = Math.min(renderX0, -4468.0);
            renderX1 = Math.max(renderX1, -4254.0);
            renderZ0 = Math.min(renderZ0, -1816.0);
            renderZ1 = Math.max(renderZ1, -1680.0);
          } else if (slabId === 'slab_ironvein_deepforge_railworks_y128') {
            renderX0 = Math.min(renderX0, -4316.0);
            renderX1 = Math.max(renderX1, -4145.0);
            renderZ0 = Math.min(renderZ0, -1895.0);
            renderZ1 = Math.max(renderZ1, -1768.0);
          }
        } else if (cityId === 'capital_ironthorn_frostgate') {
          if (slabId === 'slab_frostgate_supply_street_y208') {
            renderX0 = Math.min(renderX0, -1085.0);
            renderX1 = Math.max(renderX1, -722.0);
            renderZ0 = Math.min(renderZ0, -5574.0);
            renderZ1 = Math.max(renderZ1, -5326.0);
          }
        } else if (cityId === 'capital_emeraldbough_whitebirch') {
          if (slabId === 'slab_whitebirch_botanical_market_glade_y52') {
            renderX0 = Math.min(renderX0, 4235.0);
            renderZ1 = Math.max(renderZ1, -1982.0);
          }
        }
        out.push({
          id: slabId,
          district: d.id,
          x0: renderX0 + inset,
          x1: renderX1 - inset,
          z0: renderZ0 + inset,
          z1: renderZ1 - inset,
          renderX0,
          renderX1,
          renderZ0,
          renderZ1,
          y: tb.y,
          tier: d.archetype,
        });
      }
    }
    // Relax inset strictly along interior edges where another same-elevation slab abuts (no parapet/cliff!),
    // eliminating dead 8-14m cracks between neighboring same-elevation districts!
    for (const s of out) {
      for (const o of out) {
        if (o === s || Math.abs(o.y - s.y) > 0.5) continue;
        const zOverlaps = Math.min(s.renderZ1, o.renderZ1) - Math.max(s.renderZ0, o.renderZ0) > 12.0;
        const xOverlaps = Math.min(s.renderX1, o.renderX1) - Math.max(s.renderX0, o.renderX0) > 12.0;
        if (zOverlaps) {
          if (o.renderX0 <= s.renderX1 + 4.0 && o.renderX1 >= s.renderX1 - 8.0) s.x1 = Math.max(s.x1, s.renderX1 - 0.5);
          if (o.renderX1 >= s.renderX0 - 4.0 && o.renderX0 <= s.renderX0 + 8.0) s.x0 = Math.min(s.x0, s.renderX0 + 0.5);
        }
        if (xOverlaps) {
          if (o.renderZ0 <= s.renderZ1 + 4.0 && o.renderZ1 >= s.renderZ1 - 8.0) s.z1 = Math.max(s.z1, s.renderZ1 - 0.5);
          if (o.renderZ1 >= s.renderZ0 - 4.0 && o.renderZ0 <= s.renderZ0 + 8.0) s.z0 = Math.min(s.z0, s.renderZ0 + 0.5);
        }
      }
    }
    // Add explicit bridge support pad on Morningstar's flat y=18 terrace linking Sunmeadow Market & Auction Promenade
    if (cityId === 'capital_morningstar_dawncrest') {
      out.push({
        id: 'slab_dawncrest_central_court_y18',
        district: 'dawncrest_auction_promenade',
        x0: 3960.0,
        x1: 4075.0,
        z0: 907.5,
        z1: 936.0,
        renderX0: 3955.0,
        renderX1: 4080.0,
        renderZ0: 904.0,
        renderZ1: 942.0,
        y: 18.0,
        tier: 'market',
      });
    }
    // Add unified mid-tier central alpine bastion terrace on Ironthorn (y=216) matching hydrator
    if (cityId === 'capital_ironthorn_frostgate') {
      out.push({
        id: 'slab_frostgate_central_bastion_y216',
        district: 'frostgate_garrison_barracks',
        x0: -1008.0,
        x1: -892.0,
        z0: -5568.0,
        z1: -5510.0,
        renderX0: -1012.0,
        renderX1: -888.0,
        renderZ0: -5574.0,
        renderZ1: -5506.0,
        y: 216.0,
        tier: 'inner_city',
      });
    }
    return out.filter((s) => (s.x1 - s.x0) >= 12.0 && (s.z1 - s.z0) >= 12.0);
  }

  const solidSlabs = (cityId === 'pilot_port_hydro_megacity')
    ? GREYHARBOR_SOLID_SLABS.map((s) => ({ ...s, renderX0: s.x0 - 5.5, renderX1: s.x1 + 5.5, renderZ0: s.z0 - 5.5, renderZ1: s.z1 + 5.5 }))
    : computeOuterSolidSlabs();

  // Refresh outer slabs strictly clamped to boundsXZ after Pass 3 so Passes 5 & 6 fill every rendered apron!
  function refreshSolidSlabs() {
    if (cityId === 'pilot_port_hydro_megacity') return;
    const fresh = computeOuterSolidSlabs();
    solidSlabs.length = 0;
    for (const s of fresh) solidSlabs.push(s);
  }

  // Reject any building intruding on or sitting flush against a higher/lower elevation retaining step!
  function hitsElevationStep(box, y, margin = 3.8) {
    for (const s of solidSlabs) {
      if (Math.abs(s.y - y) < 1.5) continue;
      // If a HIGHER terrace slab overlaps or abuts this lower-tier building box, reject!
      if (s.y > y + 1.2) {
        if (box.x1 + margin > s.renderX0 && box.x0 - margin < s.renderX1 &&
            box.z1 + margin > s.renderZ0 && box.z0 - margin < s.renderZ1) {
          return true;
        }
      }
    }
    return false;
  }

  function hasNearbySameAsset(assetId, px, pz, y, radiusM = 19.0) {
    for (const { b } of buildings) {
      if (b.assetId !== assetId) continue;
      if (Math.abs(b.posM[1] - y) > 6.0) continue;
      if (Math.hypot(b.posM[0] - px, b.posM[2] - pz) < radiusM) return true;
    }
    return false;
  }

  // Helper: check if all 4 corners + center of `box` are supported by solid slabs at matching elevation
  // (cleanly bridges invisible same-elevation district seams without ever overhanging a cliff!)
  function findSupportingSlab(box, y, preferredDistrict = '') {
    const cx = 0.5 * (box.x0 + box.x1);
    const cz = 0.5 * (box.z0 + box.z1);
    const pts = [
      [cx, cz],
      [box.x0, box.z0],
      [box.x1, box.z0],
      [box.x1, box.z1],
      [box.x0, box.z1],
    ];
    let centerSlab = null;
    for (const [px, pz] of pts) {
      let ptSupported = null;
      for (const s of solidSlabs) {
        if (Math.abs(s.y - y) > 0.6) continue;
        if (px >= s.x0 && px <= s.x1 && pz >= s.z0 && pz <= s.z1) {
          if (s.district === preferredDistrict) {
            ptSupported = s;
            break;
          }
          if (!ptSupported) ptSupported = s;
        }
      }
      if (!ptSupported) return null;
      if (px === cx && pz === cz) centerSlab = ptSupported;
    }
    return centerSlab;
  }

  function hitsFlagshipCorridor(box, y, margin = FLAGSHIP_WALKWAY_CLEARANCE_M) {
    for (const fh of flagshipHalls) {
      if (Math.abs(y - fh.pos[1]) > 6.5) continue;
      if (aabbOverlapsXZ(box, fh.box, 0) || aabbDistanceXZ(box, fh.box) < margin) return true;
      // Check portal walkthrough corridor
      const cx = 0.5 * (box.x0 + box.x1);
      const cz = 0.5 * (box.z0 + box.z1);
      const rx = cx - fh.thresh[0];
      const rz = cz - fh.thresh[2];
      const fwd = rx * fh.fx + rz * fh.fz;
      const lat = Math.abs(rx * (-fh.fz) + rz * fh.fx);
      const br = Math.hypot(box.hx, box.hz);
      if (fwd >= -2.5 - br && fwd <= 24.0 + br && lat <= fh.portalW * 0.5 + 3.0 + br) {
        return true;
      }
    }
    return false;
  }

  function hitsWater(box, y) {
    for (const w of waterRects) {
      if (y > w.maxY) continue;
      if (box.x1 + 2.5 > w.x0 && box.x0 - 2.5 < w.x1 && box.z1 + 2.5 > w.z0 && box.z0 - 2.5 < w.z1) {
        return true;
      }
    }
    return false;
  }

  function hitsProtectedOrInfra(box, y) {
    for (const pv of pvs) {
      if (yBandsOverlap(box, pv) && aabbOverlapsXZ(box, pv, 0.5)) return true;
    }
    for (const seg of spanSegs) {
      const sMinY = Math.min(seg.a[1], seg.b[1]) - 1.0;
      const sMaxY = Math.max(seg.a[1], seg.b[1]) + 8.0;
      if (box.y1 <= sMinY || box.y0 >= sMaxY) continue;
      if (segmentDistanceToAabbXZ(seg.a[0], seg.a[2], seg.b[0], seg.b[2], box) < 3.6) return true;
    }
    for (const u of uzItems) {
      if (Math.abs(y - u.y) > 4.0) continue;
      const cx = Math.max(box.x0, Math.min(box.x1, u.x));
      const cz = Math.max(box.z0, Math.min(box.z1, u.z));
      if (Math.hypot(u.x - cx, u.z - cz) < u.r + 0.6) return true;
    }
    return false;
  }

  function hitsCameras(box, isBuilding) {
    for (const cam of mp.masterplan_cameras || []) {
      const minClear = isBuilding ? (cam.minWallClearanceM ?? 1.5) + 0.6 : 1.2;
      if (cam.eyeM[1] >= box.y0 - 1.2 && cam.eyeM[1] <= box.y1 + 1.2) {
        const cx = Math.max(box.x0, Math.min(box.x1, cam.eyeM[0]));
        const cz = Math.max(box.z0, Math.min(box.z1, cam.eyeM[2]));
        if (Math.hypot(cam.eyeM[0] - cx, cam.eyeM[2] - cz) < minClear) return true;
      }
      if (isBuilding) {
        // Expand box slightly for camera LOS safety margin
        const padBox = {
          x0: box.x0 - 0.5, x1: box.x1 + 0.5,
          y0: box.y0 - 0.2, y1: box.y1 + 0.8,
          z0: box.z0 - 0.5, z1: box.z1 + 0.5,
        };
        const hit = rayIntersectsBox3D(cam.eyeM, cam.targetM, padBox);
        if (hit && hit.tMin > 0.005 && hit.tMin < 0.95) return true;
      }
    }
    if (isBuilding) {
      for (const ray of extraRays) {
        const padBox = {
          x0: box.x0 - 1.0, x1: box.x1 + 1.0,
          y0: box.y0, y1: box.y1 + 2.0,
          z0: box.z0 - 1.0, z1: box.z1 + 1.0,
        };
        const hit = rayIntersectsBox3D(ray.eye, ray.tgt, padBox);
        if (hit && hit.tMin > 0.005 && hit.tMin < 0.95) return true;
      }
    }
    return false;
  }

  function nearestRoadForPoint(px, pz, y) {
    let best = null;
    let bestDist = Infinity;
    for (const seg of roadSegs) {
      if (Math.abs(y - 0.5 * (seg.a[1] + seg.b[1])) > 6.5) continue;
      const d = pointDistToSeg2D(px, pz, seg.a[0], seg.a[2], seg.b[0], seg.b[2]);
      if (d.dist < bestDist) {
        bestDist = d.dist;
        best = { seg, ...d };
      }
    }
    if (!best && roadSegs.length > 0) {
      for (const seg of roadSegs) {
        const d = pointDistToSeg2D(px, pz, seg.a[0], seg.a[2], seg.b[0], seg.b[2]);
        if (d.dist < bestDist) {
          bestDist = d.dist;
          best = { seg, ...d };
        }
      }
    }
    return best;
  }

  function canPlaceBuilding(posM, footprintM, yawDeg, preferredDistrict, opts = {}) {
    if (!pointInBoundsXZ(posM[0], posM[2], bounds)) return null;
    const box = rotatedAabbXZ(posM, footprintM, yawDeg);
    if (box.x0 < bounds[0] + 2 || box.x1 > bounds[2] - 2 || box.z0 < bounds[1] + 2 || box.z1 > bounds[3] - 2) {
      return null;
    }
    const slab = findSupportingSlab(box, posM[1], preferredDistrict);
    if (!slab) return null;
    if (hitsElevationStep(box, posM[1], opts.stepMargin ?? 3.8)) return null;
    if (hitsWater(box, posM[1])) return null;
    if (hitsProtectedOrInfra(box, posM[1])) return null;
    if (hitsFlagshipCorridor(box, posM[1], opts.flagshipMargin ?? FLAGSHIP_WALKWAY_CLEARANCE_M)) return null;
    if (hitsCameras(box, true)) return null;

    // Against roads (must stay clear of carriageway + gutter + curb + 0.35m)
    const roadClear = opts.roadClearExtra ?? 0.45;
    for (const seg of roadSegs) {
      const rMinY = seg.minY - 0.5;
      const rMaxY = seg.maxY + 3.8;
      if (box.y1 <= rMinY || box.y0 >= rMaxY) continue;
      const d = segmentDistanceToAabbXZ(seg.a[0], seg.a[2], seg.b[0], seg.b[2], box);
      if (d < seg.halfRoadCurb + roadClear) return null;
    }

    // Against plazas (keep buildings strictly outside outerRadiusM + 0.4m!)
    const plazaClear = opts.plazaMargin ?? 0.5;
    for (const pl of mp.plazas || []) {
      const [pcx, pcy, pcz] = pl.centerXYZ;
      if (Math.abs(posM[1] - pcy) > 3.5) continue;
      const cx = Math.max(box.x0, Math.min(box.x1, pcx));
      const cz = Math.max(box.z0, Math.min(box.z1, pcz));
      const d = Math.hypot(pcx - cx, pcz - cz);
      if (d < pl.outerRadiusM + plazaClear) return null;
    }

    // Against all existing buildings (tight party-wall clearance >= minBldClear)
    const bMargin = opts.buildingMargin ?? minBldClear;
    for (const { box: other } of buildings) {
      if (!yBandsOverlap(box, other)) continue;
      if (aabbOverlapsXZ(box, other, 0) || aabbDistanceXZ(box, other) < bMargin) return null;
    }

    // Against all existing props (>= 0.35m clearance AND entrance clearance!)
    const [fx, fz] = forwardXZFromYawDeg(yawDeg);
    const entDist = footprintM[1] * 0.5 + 0.9;
    const entX = posM[0] + fx * entDist;
    const entZ = posM[2] + fz * entDist;
    for (const { p, box: pBox } of props) {
      if (yBandsOverlap(box, pBox)) {
        if (aabbOverlapsXZ(box, pBox, 0) || aabbDistanceXZ(box, pBox) < 0.35) return null;
      }
      if (Math.abs(p.posM[1] - posM[1]) <= 2.0) {
        const cx = Math.max(pBox.x0, Math.min(pBox.x1, entX));
        const cz = Math.max(pBox.z0, Math.min(pBox.z1, entZ));
        if (Math.hypot(entX - cx, entZ - cz) < minDoorClear) return null;
      }
    }

    return { box, slab, entranceWorldPos: [round2(entX), round2(posM[1]), round2(entZ)] };
  }

  function canPlaceProp(posM, footprintM, yawDeg, preferredDistrict, coSeatedId = null) {
    if (!pointInBoundsXZ(posM[0], posM[2], bounds)) return null;
    const box = rotatedAabbXZ(posM, footprintM, yawDeg);
    const slab = findSupportingSlab(box, posM[1], preferredDistrict);
    if (!slab) return null;
    if (hitsElevationStep(box, posM[1], 1.8)) return null;
    if (hitsWater(box, posM[1])) return null;
    if (hitsProtectedOrInfra(box, posM[1])) return null;
    if (hitsFlagshipCorridor(box, posM[1], 2.2)) return null;
    if (hitsCameras(box, false)) return null;

    // Against roads (>= halfRoadCurb + 0.35m so benches/props NEVER clip stone curbs!)
    for (const seg of roadSegs) {
      const rMinY = seg.minY - 0.5;
      const rMaxY = seg.maxY + 2.8;
      if (box.y1 <= rMinY || box.y0 >= rMaxY) continue;
      const d = segmentDistanceToAabbXZ(seg.a[0], seg.a[2], seg.b[0], seg.b[2], box);
      if (d < seg.halfRoadCurb + 0.35) return null;
    }

    // Against plazas reservedEventRing
    for (const pl of mp.plazas || []) {
      const [pcx, pcy, pcz] = pl.centerXYZ;
      if (Math.abs(posM[1] - pcy) > 3.0) continue;
      const { innerRadiusM, outerRadiusM } = pl.reservedEventRing;
      const nearX = Math.max(box.x0, Math.min(box.x1, pcx));
      const nearZ = Math.max(box.z0, Math.min(box.z1, pcz));
      const minD = Math.hypot(pcx - nearX, pcz - nearZ);
      const farX = Math.abs(pcx - box.x0) > Math.abs(pcx - box.x1) ? box.x0 : box.x1;
      const farZ = Math.abs(pcz - box.z0) > Math.abs(pcz - box.z1) ? box.z0 : box.z1;
      const maxD = Math.hypot(pcx - farX, pcz - farZ);
      if (minD < outerRadiusM + 0.15 && maxD > innerRadiusM - 0.15) return null;
    }

    // Against buildings (>= 0.32m) AND every building doorway (>= minDoorClear)
    for (const { b, box: bBox } of buildings) {
      if (yBandsOverlap(box, bBox)) {
        if (aabbOverlapsXZ(box, bBox, 0) || aabbDistanceXZ(box, bBox) < 0.32) return null;
      }
      const [ex, ey, ez] = b.entranceWorldPos;
      if (Math.abs(posM[1] - ey) <= 2.0) {
        const cx = Math.max(box.x0, Math.min(box.x1, ex));
        const cz = Math.max(box.z0, Math.min(box.z1, ez));
        if (Math.hypot(ex - cx, ez - cz) < minDoorClear) return null;
      }
    }

    // Against other props (>= 0.30m unless coSeatedId match)
    for (const { p, box: pBox } of props) {
      if (coSeatedId && p.id === coSeatedId) continue;
      if (!yBandsOverlap(box, pBox)) continue;
      if (aabbOverlapsXZ(box, pBox, 0) || aabbDistanceXZ(box, pBox) < 0.30) return null;
    }

    return { box, slab };
  }

  function footprintFor(assetId) {
    const e = catalogById.get(assetId);
    if (!e || e.worldBakeRoute !== 'world_glb') {
      throw new Error(`Invalid or non-world_glb assetId: ${assetId}`);
    }
    return [round3(e.boundsM[0]), round3(e.boundsM[2]), round3(e.boundsM[1])];
  }

  let nextIdSeq = 1;
  function tryAddBuilding({
    prefix,
    assetId,
    district,
    lotId,
    posM,
    yawDeg,
    role,
    facadeBindingLayer,
    opts = {},
  }) {
    const fp = footprintFor(assetId);
    const cleanPos = [round2(posM[0]), round2(posM[1]), round2(posM[2])];
    const cleanYaw = normYawDeg(yawDeg);
    const chk = canPlaceBuilding(cleanPos, fp, cleanYaw, district, opts);
    if (!chk) return null;

    const nr = nearestRoadForPoint(cleanPos[0], cleanPos[2], cleanPos[1]);
    const roadId = nr ? nr.seg.road.id : (mp.roads[0]?.id || 'road_default');
    // Keep frontageSide='none' on audited continuous streetwalls so existing audited spans stay untouched
    const frontageSide = 'none';
    const bid = `blk_${prefix}_${String(nextIdSeq++).padStart(4, '0')}`;
    const stories = Math.max(1, Math.min(10, Math.round(fp[2] / 3.4)));
    const rec = {
      id: bid,
      assetId,
      district: chk.slab.district,
      lotId,
      posM: cleanPos,
      yawDeg: cleanYaw,
      footprintM: fp,
      streetFrontageEdge: roadId,
      frontageSide,
      entranceWorldPos: chk.entranceWorldPos,
      facadeBindingLayer,
      role,
      stories,
    };
    mp.buildings.push(rec);
    registerBuilding(rec);
    return rec;
  }

  function tryAddProp({
    prefix,
    assetId,
    district,
    clusterId,
    propRole,
    surfaceZone,
    posM,
    yawDeg,
    coSeatedWith = null,
  }) {
    const fp = footprintFor(assetId);
    const cleanPos = [round2(posM[0]), round2(posM[1]), round2(posM[2])];
    const cleanYaw = normYawDeg(yawDeg);
    const chk = canPlaceProp(cleanPos, fp, cleanYaw, district, coSeatedWith);
    if (!chk) return null;

    const pid = `blk_prop_${prefix}_${String(nextIdSeq++).padStart(4, '0')}`;
    const rec = {
      id: pid,
      assetId,
      district: chk.slab.district,
      clusterId,
      propRole,
      posM: cleanPos,
      yawDeg: cleanYaw,
      footprintM: fp,
      surfaceZone,
    };
    if (coSeatedWith) rec.coSeatedWith = coSeatedWith;
    mp.props.push(rec);
    registerProp(rec);
    return rec;
  }

  function tryAddCoSeatedTreeAndCollar({
    prefix,
    treeAssetId,
    collarAssetId,
    district,
    clusterId,
    posM,
    yawDeg,
  }) {
    const treeFp = footprintFor(treeAssetId);
    const collarFp = footprintFor(collarAssetId);
    const cleanPos = [round2(posM[0]), round2(posM[1]), round2(posM[2])];
    const cleanYaw = normYawDeg(yawDeg);
    const chkT = canPlaceProp(cleanPos, treeFp, cleanYaw, district, null);
    if (!chkT) return false;
    const chkC = canPlaceProp(cleanPos, collarFp, 0, district, null);
    if (!chkC) return false;

    const seq = nextIdSeq++;
    const tid = `blk_prop_${prefix}_tree_${String(seq).padStart(4, '0')}`;
    const cid = `blk_prop_${prefix}_collar_${String(seq).padStart(4, '0')}`;
    const tRec = {
      id: tid,
      assetId: treeAssetId,
      district: chkT.slab.district,
      clusterId,
      propRole: 'tree_canopy',
      posM: cleanPos,
      yawDeg: cleanYaw,
      footprintM: treeFp,
      surfaceZone: 'tree_pit',
      coSeatedWith: cid,
    };
    const cRec = {
      id: cid,
      assetId: collarAssetId,
      district: chkC.slab.district,
      clusterId,
      propRole: 'tree_pit_collar',
      posM: cleanPos,
      yawDeg: 0,
      footprintM: collarFp,
      surfaceZone: 'tree_pit',
      coSeatedWith: tid,
    };
    mp.props.push(tRec, cRec);
    registerProp(tRec);
    registerProp(cRec);
    return true;
  }

  function minBuildingDistXZ(px, pz, y) {
    let best = Infinity;
    for (const { b, box } of buildings) {
      if (b && (b.role === 'streetwall_connector' || b.role === 'acropolis_colonnade')) continue;
      if (Math.abs(y - box.y0) > 6.0) continue;
      const cx = Math.max(box.x0, Math.min(box.x1, px));
      const cz = Math.max(box.z0, Math.min(box.z1, pz));
      const d = Math.hypot(px - cx, pz - cz);
      if (d < best) best = d;
    }
    for (const fh of flagshipHalls) {
      if (Math.abs(y - fh.pos[1]) > 6.0) continue;
      const cx = Math.max(fh.box.x0, Math.min(fh.box.x1, px));
      const cz = Math.max(fh.box.z0, Math.min(fh.box.z1, pz));
      const d = Math.hypot(px - cx, pz - cz);
      if (d < best) best = d;
    }
    return best;
  }

  function minPropDistXZ(px, pz, y) {
    let best = Infinity;
    for (const { box } of props) {
      if (Math.abs(y - box.y0) > 4.5) continue;
      const cx = Math.max(box.x0, Math.min(box.x1, px));
      const cz = Math.max(box.z0, Math.min(box.z1, pz));
      const d = Math.hypot(px - cx, pz - cz);
      if (d < best) best = d;
    }
    return best;
  }

  return {
    buildings,
    props,
    flagshipHalls,
    roadSegs,
    solidSlabs,
    refreshSolidSlabs,
    footprintFor,
    nearestRoadForPoint,
    canPlaceBuilding,
    canPlaceProp,
    tryAddBuilding,
    tryAddProp,
    tryAddCoSeatedTreeAndCollar,
    minBuildingDistXZ,
    minPropDistXZ,
    hasNearbySameAsset,
  };
}

function resolvePaletteSlot(palette, kind, key) {
  if (kind === 'structure') return palette.structures[key] || palette.structures.rowhouse;
  if (kind === 'wall') return palette.walls[key] || palette.walls.wall_segment;
  return palette.props[key] || palette.props.hedge_planter;
}

function compileCapital(mp, templatesDoc, catalogById, mod3bSpans, mod3bUz) {
  const cityId = mp.cityId;
  const archetypeKey = templatesDoc.capitalArchetypeMap[cityId] || 'maritime_harbor';
  const palette = templatesDoc.culturalPalettes[archetypeKey];
  const templates = templatesDoc.templates;

  // Idempotent strip of previously compiled block-template placements
  mp.buildings = (mp.buildings || []).filter((b) => !String(b.id || '').startsWith('blk_'));
  mp.props = (mp.props || []).filter((p) => !String(p.id || '').startsWith('blk_prop_'));

  // Purge ALL culturally mismatched pastel-teal turret granaries (`c7_town_granary_t3`) from Ironthorn
  if (cityId === 'capital_ironthorn_frostgate') {
    const rep = catalogById.get('c3_it_bld_smoked_larch_pelt_storehouse');
    if (rep && rep.worldBakeRoute === 'world_glb') {
      for (const b of mp.buildings) {
        if (b.assetId === 'c7_town_granary_t3') {
          b.assetId = rep.id;
          b.footprintM = [round3(rep.boundsM[0]), round3(rep.boundsM[2]), round3(rep.boundsM[1])];
        }
      }
    }
    // Replace any bright spring-green broadleaf/birch plaza trees with frost-dusted winter conifers
    const winterConifer = catalogById.get('eco_can_snow_laden_fir_boughs');
    if (winterConifer && winterConifer.worldBakeRoute === 'world_glb') {
      const wFp = [round3(winterConifer.boundsM[0]), round3(winterConifer.boundsM[2]), round3(winterConifer.boundsM[1])];
      for (const p of mp.props) {
        if (p.propRole === 'tree_canopy' && /birch|oak|broadleaf|sapling|apple|poplar|beech|willow/i.test(String(p.assetId || ''))) {
          p.assetId = winterConifer.id;
          p.footprintM = wFp.slice();
        }
      }
    }
  }

  // Curated base-building shifts guaranteeing >= 7.5m architectural walkway clearance around ALL
  // SeedGrandFlagshipHalls cathedrals while preserving 100% of required landmarks and interior IDs!
  const curatedBaseBuildingPosByCity = {
    capital_morningstar_dawncrest: {
      bld_ms_twin_belfry_sanctuary: [4031.5, 34, 682],
      bld_ms_sanctuary_cloister_n: [4027.5, 34, 652],
      bld_ms_cathedral_rotunda: [3979, 34, 685],
      bld_ms_chancery_flank_sw: [3981.5, 20, 896],
      bld_ms_chancery_memorial_arch: [4020, 20, 896],
      bld_ms_sun_crown_chancery: [3994, 22, 848.8],
    },
    capital_ironthorn_frostgate: {
      bld_it_citadel_keep_crown: [-941, 228, -5662],
      bld_it_bastion_magistrate_ward: [-941, 228, -5636],
      bld_it_citadel_council_w: [-978, 228, -5630.4],
      bld_it_heated_stone_stables: [-1096, 216, -5562],
      bld_it_smoked_larch_storehouse: [-1126, 216, -5530],
    },
    capital_copperanvil_ironvein: {
      bld_ca_assay_s_02: [-4537.0, 128, -1706.84],
      bld_ca_assay_s_03: [-4549.7, 128, -1707.41],
      bld_ca_assay_s_04: [-4560.5, 128, -1707.69],
      bld_ca_mint_smithy_sw: [-4418.0, 136, -1826.0],
    },
  };
  const bldShifts = curatedBaseBuildingPosByCity[cityId] || {};
  for (const b of mp.buildings) {
    const newPos = bldShifts[b.id];
    if (!newPos) continue;
    const dx = newPos[0] - b.posM[0];
    const dy = newPos[1] - b.posM[1];
    const dz = newPos[2] - b.posM[2];
    b.posM = [round2(newPos[0]), round2(newPos[1]), round2(newPos[2])];
    if (Array.isArray(b.entranceWorldPos) && b.entranceWorldPos.length >= 3) {
      b.entranceWorldPos = [
        round2(b.entranceWorldPos[0] + dx),
        round2(b.entranceWorldPos[1] + dy),
        round2(b.entranceWorldPos[2] + dz),
      ];
    }
  }

  // Curated base-prop polish:
  // - Greyharbor Grand Maritime Exchange: shift foreground crate stacks to left/right flanking edges
  // - Greyharbor, Emeraldbough, Ironthorn plazas: pull outer plaza-rim benches cleanly outside halfRoadCurb + 0.35m
  const curatedBasePropPosByCity = {
    pilot_port_hydro_megacity: {
      prop_quay_cargo_01: [161.5, 2, -205.5],
      prop_quay_cargo_02: [178.5, 2, -205.5],
      prop_quay_cargo_03: [179.5, 2, -208.5],
      prop_quay_cargo_04: [161.5, 2, -208.5],
      w2_greyharbor_pl0_isl_1: [62.0, 12, -444.3],
      w2_greyharbor_pl2_isl_1: [351.2, 136, -1072.8],
    },
    capital_emeraldbough_whitebirch: {
      w2_emeraldbough_pl0_isl_9: [4288.4, 52, -2035.6],
      w2_emeraldbough_pl1_isl_9: [4255.0, 60, -2139.6],
      prop_eb_cons_bench_01: [4479.0, 60, -2057.2],
    },
    capital_ironthorn_frostgate: {
      w2_ironthorn_pl0_isl_9: [-946.9, 208, -5454.8],
    },
  };
  const propShifts = curatedBasePropPosByCity[cityId] || {};
  for (const p of mp.props) {
    const newPos = propShifts[p.id];
    if (newPos) {
      p.posM = [round2(newPos[0]), round2(newPos[1]), round2(newPos[2])];
    }
  }

  // Systematic guard: prune any non-essential non-audited building still intruding inside ANY
  // flagship hall's >= 7.5m architectural walkway clearance halo (safety net for future edits).
  const cityFlagships = (FLAGSHIP_HALLS_BY_CITY[cityId] || []).map((fh) => ({
    ...fh,
    box: rotatedAabbXZ(fh.pos, fh.dims, fh.yawDeg),
  }));
  if (cityFlagships.length > 0) {
    mp.buildings = mp.buildings.filter((b) => {
      if (AUDITED_PLAZA_EDGES.has(b.streetFrontageEdge)) return true;
      const bbox = rotatedAabbXZ(b.posM, b.footprintM, b.yawDeg);
      for (const fh of cityFlagships) {
        if (Math.abs(b.posM[1] - fh.pos[1]) > 6.5) continue;
        if (aabbOverlapsXZ(bbox, fh.box, 0) || aabbDistanceXZ(bbox, fh.box) < FLAGSHIP_WALKWAY_CLEARANCE_M) {
          return false;
        }
      }
      return true;
    });
  }

  const baseBldCount = mp.buildings.length;
  const basePropCount = mp.props.length;

  const idx = buildSpatialIndex(mp, catalogById, mod3bSpans, mod3bUz);
  const facLayer = (tier) => (tier === 'citadel' ? palette.citadelFacadeBindingLayer : palette.facadeBindingLayer);

  const varietyPool = (Array.isArray(palette.rowVarietyPool) && palette.rowVarietyPool.length >= 4)
    ? palette.rowVarietyPool
    : [
        palette.structures.rowhouse,
        palette.structures.rowhouse_alt,
        palette.structures.manor,
        palette.structures.shop_a,
        palette.structures.shop_b,
        palette.structures.shop_c,
        palette.structures.tavern,
        palette.structures.guild_wing,
      ].filter(Boolean);

  function pickVariedAsset(pool, seedIdx, px, pz, y, prevAid = '') {
    const n = pool.length;
    if (n === 0) return resolvePaletteSlot(palette, 'structure', 'rowhouse');
    // Tier 1: distinct from prevAid AND no identical asset within 18m
    for (let k = 0; k < n; k++) {
      const aid = pool[(seedIdx + k) % n];
      if (aid === prevAid) continue;
      if (!idx.hasNearbySameAsset(aid, px, pz, y, 18.0)) return aid;
    }
    // Tier 2: distinct from prevAid AND no identical asset within 11m
    for (let k = 0; k < n; k++) {
      const aid = pool[(seedIdx + k) % n];
      if (aid === prevAid) continue;
      if (!idx.hasNearbySameAsset(aid, px, pz, y, 11.0)) return aid;
    }
    // Tier 3: strictly distinct from immediate neighbor
    for (let k = 0; k < n; k++) {
      const aid = pool[(seedIdx + k) % n];
      if (aid !== prevAid) return aid;
    }
    return pool[seedIdx % n];
  }

  const blockStats = {
    sanctuary_precinct_block: 0,
    civic_plaza_enclosure: 0,
    commercial_frontage_row: 0,
    citadel_bailey_compound: 0,
    residential_courtyard_compound: 0,
    pocket_courtyard: 0,
    landscaped_terrace_park: 0,
  };

  let blockSeq = 1;

  // Helper: stamp a single template's courtyardProps at (originX, y, originZ, yawDeg)
  function stampTemplateProps(tmpl, originX, y, originZ, yawDeg, district, blockId, prefix) {
    const seenCoSeat = new Set();
    let placed = 0;
    for (const pr of tmpl.courtyardProps || []) {
      if (pr.coSeatedSlotId) {
        if (seenCoSeat.has(pr.slotId)) continue;
        const partner = (tmpl.courtyardProps || []).find((x) => x.slotId === pr.coSeatedSlotId);
        if (partner) {
          seenCoSeat.add(pr.slotId);
          seenCoSeat.add(partner.slotId);
          const treeSlot = pr.propRole === 'tree_canopy' ? pr : partner;
          const collarSlot = pr.propRole === 'tree_pit_collar' ? pr : partner;
          const [wx, wz] = localToWorldXZ(originX, originZ, yawDeg, treeSlot.localPosXZ[0], treeSlot.localPosXZ[1]);
          if (idx.tryAddCoSeatedTreeAndCollar({
            prefix,
            treeAssetId: resolvePaletteSlot(palette, 'prop', treeSlot.slotKey),
            collarAssetId: resolvePaletteSlot(palette, 'prop', collarSlot.slotKey),
            district,
            clusterId: blockId,
            posM: [wx, y + (treeSlot.elevationOffsetM || 0), wz],
            yawDeg: yawDeg + (treeSlot.localYawDeg || 0),
          })) {
            placed += 2;
          }
          continue;
        }
      }
      const [wx, wz] = localToWorldXZ(originX, originZ, yawDeg, pr.localPosXZ[0], pr.localPosXZ[1]);
      const aid = resolvePaletteSlot(palette, 'prop', pr.slotKey);
      if (idx.tryAddProp({
        prefix,
        assetId: aid,
        district,
        clusterId: blockId,
        propRole: pr.propRole,
        surfaceZone: pr.surfaceZone,
        posM: [wx, y + (pr.elevationOffsetM || 0), wz],
        yawDeg: yawDeg + (pr.localYawDeg || 0),
      })) {
        placed++;
      }
    }
    return placed;
  }

  // =========================================================================
  // PASS 1: `sanctuary_precinct_block` around ALL Grand Flagship Halls!
  //         Strictly respects >= 5.0m flagship clearance halo AND uses low
  //         continuous walls/hedges/trees/braziers (ZERO standalone floating white arches!).
  // =========================================================================
  const sancTmpl = templates.sanctuary_precinct_block;
  for (let fhi = 0; fhi < idx.flagshipHalls.length; fhi++) {
    const fh = idx.flagshipHalls[fhi];
    const blockId = `blk_sanctuary_${fh.id}`;
    const y = fh.pos[1];
    const yaw = fh.yawDeg;
    const hw = fh.dims[0] * 0.5;
    const hd = fh.dims[1] * 0.5;
    const fl = facLayer('citadel');
    let placedParts = 0;

    // 1a. Symmetrical flanking cloister wings cleanly separated >= 7.5m from flagship walls!
    let prevWing = '';
    for (const side of [-1, 1]) {
      for (const lz of [hd * 0.25, -hd * 0.52]) {
        const wingAid = pickVariedAsset(varietyPool, fhi * 3 + (side < 0 ? 0 : 2) + (lz < 0 ? 1 : 0), fh.pos[0], fh.pos[2], y, prevWing);
        const wingFp = idx.footprintFor(wingAid);
        const wingLat = hw + wingFp[1] * 0.5 + 8.0;
        const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, side * wingLat, lz);
        if (idx.tryAddBuilding({
          prefix: 'sanc_wing',
          assetId: wingAid,
          district: fh.district,
          lotId: `${blockId}_wing_${side < 0 ? 'w' : 'e'}`,
          posM: [wx, y, wz],
          yawDeg: yaw + (side < 0 ? 90 : -90),
          role: 'guild_hall',
          facadeBindingLayer: fl,
          opts: { flagshipMargin: FLAGSHIP_WALKWAY_CLEARANCE_M },
        })) {
          prevWing = wingAid;
          placedParts++;
        }
      }
    }

    // 1b. Continuous low courtyard garden borders, balustrades, hedges & shade trees
    //     framing the sanctuary forecourt & flanks (ZERO standalone floating white arches!)
    const lowWallAsset = resolvePaletteSlot(palette, 'wall', 'wall_segment');
    const lowWallFp = idx.footprintFor(lowWallAsset);
    const wallStep = lowWallFp[0] + 0.45;
    const frontZ = hd + 7.2;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const lx = side * (fh.portalW * 0.5 + 5.4 + k * wallStep);
        const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, lx, frontZ);
        if (idx.tryAddProp({
          prefix: 'sanc_bal',
          assetId: resolvePaletteSlot(palette, 'prop', k === 0 ? 'hedge_planter' : 'balustrade'),
          district: fh.district,
          clusterId: blockId,
          propRole: k === 0 ? 'planter' : 'bollard',
          surfaceZone: 'plaza',
          posM: [wx, y, wz],
          yawDeg: yaw,
        })) {
          placedParts++;
        }
      }
      // Sanctuary flank shade trees + braziers cleanly clear of flagship walls
      const sideX = hw + 4.8;
      for (const lz of [hd * 0.65, -hd * 0.15, -hd * 0.85]) {
        const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, side * sideX, lz);
        if (idx.tryAddCoSeatedTreeAndCollar({
          prefix: 'sanc_grove',
          treeAssetId: resolvePaletteSlot(palette, 'prop', lz < 0 ? 'tree_alt' : 'tree'),
          collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
          district: fh.district,
          clusterId: blockId,
          posM: [wx, y, wz],
          yawDeg: yaw + (side < 0 ? 45 : -45),
        })) {
          placedParts += 2;
        }
      }
    }

    // 1c. Sanctuary courtyard props (braziers flanking portal, fountains, trees+collars, hedges, benches)
    const propPlaced = stampTemplateProps(sancTmpl, fh.pos[0], y, fh.pos[2], yaw, fh.district, blockId, 'sanc');
    if (placedParts + propPlaced > 0) blockStats.sanctuary_precinct_block++;
  }

  // =========================================================================
  // PASS 1.5: Bespoke Masterplan Foreground & Sanctuary Apron Blocks
  //           Eliminates EVERY visually prominent foreground concrete apron:
  //           - Greyharbor Acropolis bottom-left street frontage + south cloister promenade + east compound
  //           - Emeraldbough bottom-left mossy bastion sylvan botanical grove & pavilion
  //           - Morningstar north market terrace cypress/oak/lilac royal garden border
  //           - Copperanvil bottom-right bastion guild forge compound & unified pit forge rows
  //           - Ironthorn bottom-left footbridge guardhouse block & lower-right garrison compound
  // =========================================================================
  if (cityId === 'pilot_port_hydro_megacity') {
    const flCit = facLayer('citadel');
    const wallAid = resolvePaletteSlot(palette, 'wall', 'wall_segment');
    // 1.5a. Acropolis bottom-left foreground walled townhouse compound (`x = 246..312, z = -1072..-1056`)
    //       Double-tier block so visible foreground (`x = 280..314, z = -1068..-1055`) is rich enclosed architecture!
    let prevFg = '';
    const fgSlots = [
      [246, -1070.5, 180], [258.6, -1070.5, 180], [271.2, -1070.5, 180],
      [283.8, -1070.5, 180], [296.4, -1070.5, 180],
      [282.0, -1058.5, 0], [294.5, -1058.5, 90], [304.5, -1058.5, 90],
    ];
    for (let fi = 0; fi < fgSlots.length; fi++) {
      const [fx, fz, fyaw] = fgSlots[fi];
      const aid = pickVariedAsset(varietyPool, 17 + fi, fx, fz, 136, prevFg);
      if (idx.tryAddBuilding({
        prefix: 'acro_fg',
        assetId: aid,
        district: 'acropolis_citadel',
        lotId: `blk_courtyard_acropolis_fg_row_${fi}`,
        posM: [fx, 136, fz],
        yawDeg: fyaw,
        role: fi % 2 === 0 ? 'noble_manor' : 'residential_rowhouse',
        facadeBindingLayer: flCit,
        opts: { flagshipMargin: FLAGSHIP_WALKWAY_CLEARANCE_M },
      })) {
        prevFg = aid;
      }
    }
    // Walled south promenade garden bordering the foreground block cleanly inside z1=-1052.5
    for (let wi = 0; wi < 6; wi++) {
      const wx = 252 + wi * 10.2;
      idx.tryAddBuilding({
        prefix: 'acro_fg_w',
        assetId: wallAid,
        district: 'acropolis_citadel',
        lotId: `blk_courtyard_acropolis_fg_wall_${wi}`,
        posM: [wx, 136, -1055.0],
        yawDeg: 0,
        role: 'streetwall_connector',
        facadeBindingLayer: flCit,
      });
      idx.tryAddCoSeatedTreeAndCollar({
        prefix: 'acro_fg_g',
        treeAssetId: resolvePaletteSlot(palette, 'prop', wi % 2 === 0 ? 'tree' : 'tree_alt'),
        collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
        district: 'acropolis_citadel',
        clusterId: 'blk_courtyard_acropolis_fg',
        posM: [wx + 3.8, 136, -1061.5],
        yawDeg: wi * 45,
      });
    }
    // 1.5b. Bottom-right corridor walled cloister garden & promenade between south avenue & cathedral
    //       (`x = 324..360, z = -1067..-1055`, strictly >= 6.0m clear of cathedral west wall & inside z1=-1052.5!)
    const southCloisterPts = [
      [327, -1057.5, 'tree'], [335, -1056.5, 'hedge'], [342, -1057.5, 'tree_alt'],
      [350, -1057.5, 'tree'], [357, -1057.5, 'hedge'],
      [331, -1063.0, 'fountain'], [337, -1062.0, 'bench'], [354, -1063.5, 'tree_alt'],
      [348, -1063.5, 'planter'], [326, -1064.5, 'lamp'], [357, -1066.5, 'bench'],
      // East cloister promenade between cathedral east wall (x=382) and east compound (x=408)
      [391, -1058.0, 'tree'], [398, -1058.0, 'hedge'], [395, -1066.0, 'fountain'],
      [391, -1073.5, 'tree_alt'], [399, -1073.5, 'bench'],
      [414, -1056.0, 'tree'], [428, -1056.0, 'tree_alt'], [442, -1056.0, 'tree'], [456, -1056.0, 'tree_alt'],
    ];
    for (let sci = 0; sci < southCloisterPts.length; sci++) {
      const [sx, sz, kind] = southCloisterPts[sci];
      if (kind === 'tree' || kind === 'tree_alt') {
        idx.tryAddCoSeatedTreeAndCollar({
          prefix: 'acro_cloister',
          treeAssetId: resolvePaletteSlot(palette, 'prop', kind),
          collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
          district: 'acropolis_citadel',
          clusterId: 'blk_sanctuary_gh_cinder_crown_audience_nave',
          posM: [sx, 136, sz],
          yawDeg: sci * 37,
        });
      } else {
        const keyMap = { hedge: 'hedge_planter', planter: 'step_planter', bench: 'bench', lamp: 'streetlamp', fountain: 'fountain' };
        const roleMap = { hedge: 'planter', planter: 'planter', bench: 'bench', lamp: 'streetlamp', fountain: 'dry_fountain' };
        idx.tryAddProp({
          prefix: 'acro_cloister',
          assetId: resolvePaletteSlot(palette, 'prop', keyMap[kind]),
          district: 'acropolis_citadel',
          clusterId: 'blk_sanctuary_gh_cinder_crown_audience_nave',
          propRole: roleMap[kind],
          surfaceZone: 'plaza',
          posM: [sx, 136, sz],
          yawDeg: 0,
        });
      }
    }
    // Continuous low stone cloister screen walls cleanly inset at z = -1055.0 (well inside z1=-1052.5!)
    for (const wx of [324, 333, 342, 351, 392, 404, 418, 432, 446, 460]) {
      idx.tryAddBuilding({
        prefix: 'acro_prom_w',
        assetId: wallAid,
        district: 'acropolis_citadel',
        lotId: `blk_sanctuary_acropolis_prom_wall_${wx}`,
        posM: [wx, 136, -1054.5],
        yawDeg: 0,
        role: 'streetwall_connector',
        facadeBindingLayer: flCit,
      });
    }
    // 1.5c. East Acropolis Sanctuary Courtyard Compound cleanly >= 6.2m east of cathedral (`x = 398..466, z = -1096..-1062`)
    let prevEast = '';
    const eastSlots = [
      [408, -1064, 180], [422, -1064, 180], [436, -1064, 180], [450, -1064, 180], [463, -1064, 180],
      [404, -1084, 0], [419, -1084, 0], [434, -1084, 0], [449, -1084, 0], [463, -1084, 0],
    ];
    for (let ei = 0; ei < eastSlots.length; ei++) {
      const [ex, ez, eyaw] = eastSlots[ei];
      const aid = pickVariedAsset(varietyPool, 29 + ei, ex, ez, 136, prevEast);
      if (idx.tryAddBuilding({
        prefix: 'acro_east',
        assetId: aid,
        district: 'acropolis_citadel',
        lotId: `blk_courtyard_acropolis_east_${ei}`,
        posM: [ex, 136, ez],
        yawDeg: eyaw,
        role: ei % 2 === 0 ? 'noble_manor' : 'residential_rowhouse',
        facadeBindingLayer: flCit,
        opts: { flagshipMargin: FLAGSHIP_WALKWAY_CLEARANCE_M },
      })) {
        prevEast = aid;
      }
    }
  } else if (cityId === 'capital_emeraldbough_whitebirch') {
    // P1 Polish: Lush sylvan botanical garden pavilions + dense birch/oak/poplar grove on bottom-left bastion lawn!
    const flMkt = facLayer('market');
    const pavAidA = pickVariedAsset(varietyPool, 3, 4246, -2002, 52, '');
    idx.tryAddBuilding({
      prefix: 'eb_lawn_pav',
      assetId: pavAidA,
      district: 'whitebirch_botanical_market_glade',
      lotId: 'blk_courtyard_eb_botanical_lawn_pav_0',
      posM: [4246, 52, -2002],
      yawDeg: 90,
      role: 'market_arcade',
      facadeBindingLayer: flMkt,
    });
    const pavAidB = pickVariedAsset(varietyPool, 7, 4246, -2026, 52, pavAidA);
    idx.tryAddBuilding({
      prefix: 'eb_lawn_pav',
      assetId: pavAidB,
      district: 'whitebirch_botanical_market_glade',
      lotId: 'blk_courtyard_eb_botanical_lawn_pav_1',
      posM: [4246, 52, -2026],
      yawDeg: 90,
      role: 'market_arcade',
      facadeBindingLayer: flMkt,
    });
    const ebTrees = ['tree', 'tree_alt', 'tree_c', 'tree_d'].filter((k) => palette.props[k]);
    const ebGrovePts = [
      [4242, -1990], [4250, -1990], [4242, -2014], [4252, -2014],
      [4242, -2038], [4251, -2038], [4242, -2049], [4252, -2049],
    ];
    for (let gi = 0; gi < ebGrovePts.length; gi++) {
      const [gx, gz] = ebGrovePts[gi];
      idx.tryAddCoSeatedTreeAndCollar({
        prefix: 'eb_lawn_grove',
        treeAssetId: resolvePaletteSlot(palette, 'prop', ebTrees[gi % ebTrees.length]),
        collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
        district: 'whitebirch_botanical_market_glade',
        clusterId: 'blk_park_eb_botanical_lawn',
        posM: [gx, 52, gz],
        yawDeg: gi * 43,
      });
      idx.tryAddProp({
        prefix: 'eb_lawn_bed',
        assetId: resolvePaletteSlot(palette, 'prop', gi % 2 === 0 ? 'bloom_shrub' : 'garden_bed'),
        district: 'whitebirch_botanical_market_glade',
        clusterId: 'blk_park_eb_botanical_lawn',
        propRole: 'planter',
        surfaceZone: 'plaza',
        posM: [gx + 3.2, 52, gz + 2.2],
        yawDeg: 0,
      });
    }
  } else if (cityId === 'capital_morningstar_dawncrest') {
    // P1 Polish: Flowering lilac & shade oak border along north market terrace edge facing the royal garden
    const msTrees = ['tree', 'tree_alt', 'tree_c', 'tree_d'].filter((k) => palette.props[k]);
    for (let mi = 0; mi < 12; mi++) {
      const mx = 3850 + mi * 9.5;
      idx.tryAddCoSeatedTreeAndCollar({
        prefix: 'ms_garden_rim',
        treeAssetId: resolvePaletteSlot(palette, 'prop', msTrees[mi % msTrees.length]),
        collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
        district: 'dawncrest_sunmeadow_market_ring',
        clusterId: 'blk_park_ms_royal_strip',
        posM: [mx, 18, 895.5],
        yawDeg: mi * 31,
      });
    }
  } else if (cityId === 'capital_copperanvil_ironvein') {
    // Pack unified north forge yard (`z = -1802..-1756`, formerly the two sunken pits!),
    // back row behind left street (`z = -1700..-1688`), and bottom-right bastion (`ironvein_canyon_gate`)!
    const flForge = facLayer('guild');
    const wallAid = resolvePaletteSlot(palette, 'wall', 'wall_segment');
    let prevCa = '';
    const caForgeLots = [
      // Former center-left sunken pit (now unified y=128 heavy foundry yard!)
      [-4444, -1764, 0], [-4430, -1764, 0], [-4416, -1764, 0], [-4402, -1764, 0], [-4388, -1764, 0],
      [-4444, -1792, 0], [-4430, -1792, 0], [-4416, -1792, 0], [-4402, -1792, 0], [-4388, -1792, 0],
      // Former center-right sunken pit (now unified y=128 ironworks compound!)
      [-4352, -1764, 0], [-4338, -1764, 0], [-4324, -1764, 0], [-4310, -1764, 0], [-4296, -1764, 0], [-4282, -1764, 0],
      [-4352, -1792, 0], [-4338, -1792, 0], [-4324, -1792, 0], [-4310, -1792, 0], [-4296, -1792, 0], [-4282, -1792, 0],
      // Back-row walled foundry sheds behind left foreground street (`z = -1696`)
      [-4444, -1696, 180], [-4428, -1696, 180], [-4412, -1696, 180], [-4396, -1696, 180],
      [-4380, -1696, 180], [-4364, -1696, 180], [-4348, -1696, 180], [-4332, -1696, 180],
      [-4316, -1696, 180], [-4300, -1696, 180], [-4284, -1696, 180], [-4268, -1696, 180],
      // Bottom-right walled guild forge bastion (`ironvein_deepforge_railworks` / `ironvein_canyon_gate`)
      [-4252, -1792, 90], [-4236, -1792, 0], [-4220, -1792, 0], [-4204, -1792, 0],
      [-4252, -1818, 90], [-4236, -1818, 0], [-4220, -1818, 0],
    ];
    for (let ci = 0; ci < caForgeLots.length; ci++) {
      const [cx, cz, cyaw] = caForgeLots[ci];
      const aid = pickVariedAsset(varietyPool, 11 + ci, cx, cz, 128, prevCa);
      if (idx.tryAddBuilding({
        prefix: 'ca_forge_blk',
        assetId: aid,
        district: 'ironvein_blast_forge_street',
        lotId: `blk_courtyard_ironvein_foundry_${ci}`,
        posM: [cx, 128, cz],
        yawDeg: cyaw,
        role: ci % 3 === 0 ? 'artisan_workshop' : 'commercial_shophouse',
        facadeBindingLayer: flForge,
      })) {
        prevCa = aid;
      }
      if (ci % 2 === 0) {
        idx.tryAddBuilding({
          prefix: 'ca_forge_w',
          assetId: wallAid,
          district: 'ironvein_blast_forge_street',
          lotId: `blk_courtyard_ironvein_foundry_w_${ci}`,
          posM: [cx, 128, cz + (cyaw === 0 ? 11.0 : -11.0)],
          yawDeg: cyaw,
          role: 'streetwall_connector',
          facadeBindingLayer: flForge,
        });
      }
    }
  } else if (cityId === 'capital_ironthorn_frostgate') {
    // Pack Ironthorn's unified y=208 lower alpine bastion deck:
    // - Bottom-left guardhouse/barracks courtyard around the footbridge (`x = -1076..-965, z = -5360..-5336`)
    // - Lower-right garrison compound under garrison_barracks (`x = -885..-735, z = -5450..-5400`)
    // - West yard behind far-left street row (`x = -1076..-1012, z = -5450..-5402`)
    const flAlpine = facLayer('guild');
    const wallAid = resolvePaletteSlot(palette, 'wall', 'wall_segment');
    let prevIt = '';
    const itLots = [
      // Bottom-left guardhouse/barracks block around footbridge
      [-1068, -5348, 180], [-1052, -5348, 180], [-1036, -5348, 180], [-1020, -5348, 180],
      [-1004, -5348, 180], [-988, -5348, 180], [-972, -5348, 180],
      // Lower-right garrison courtyard compound (formerly empty concrete trough!)
      [-880, -5412, 0], [-864, -5412, 0], [-848, -5412, 0], [-832, -5412, 0],
      [-816, -5412, 0], [-800, -5412, 0], [-784, -5412, 0], [-768, -5412, 0], [-752, -5412, 0],
      [-880, -5442, 180], [-864, -5442, 180], [-848, -5442, 180], [-832, -5442, 180],
      [-816, -5442, 180], [-800, -5442, 180], [-784, -5442, 180], [-768, -5442, 180], [-752, -5442, 180],
      // West bastion yard behind left street row
      [-1070, -5414, 0], [-1054, -5414, 0], [-1038, -5414, 0], [-1022, -5414, 0],
      [-1070, -5442, 180], [-1054, -5442, 180], [-1038, -5442, 180], [-1022, -5442, 180],
    ];
    for (let ii = 0; ii < itLots.length; ii++) {
      const [ix, iz, iyaw] = itLots[ii];
      const aid = pickVariedAsset(varietyPool, 7 + ii, ix, iz, 208, prevIt);
      if (idx.tryAddBuilding({
        prefix: 'it_garr_blk',
        assetId: aid,
        district: 'frostgate_supply_street',
        lotId: `blk_courtyard_ironthorn_garrison_${ii}`,
        posM: [ix, 208, iz],
        yawDeg: iyaw,
        role: ii % 3 === 0 ? 'guild_hall' : 'residential_rowhouse',
        facadeBindingLayer: flAlpine,
      })) {
        prevIt = aid;
      }
      if (ii % 2 === 0) {
        idx.tryAddBuilding({
          prefix: 'it_garr_w',
          assetId: wallAid,
          district: 'frostgate_supply_street',
          lotId: `blk_courtyard_ironthorn_garrison_w_${ii}`,
          posM: [ix, 208, iz + (iyaw === 0 ? 11.5 : -11.5)],
          yawDeg: iyaw,
          role: 'streetwall_connector',
          facadeBindingLayer: flAlpine,
        });
      }
    }
    // Central y=216 stepped alpine bastion court flanking the grand stair (`x = -1004..-896, z = -5560..-5518`)
    for (const [cx, cz, cyaw] of [[-992, -5536, 90], [-978, -5548, 0], [-922, -5548, 0], [-908, -5536, -90]]) {
      const aid = pickVariedAsset(varietyPool, Math.abs(cx), cx, cz, 216, prevIt);
      if (idx.tryAddBuilding({
        prefix: 'it_mid_blk',
        assetId: aid,
        district: 'frostgate_garrison_barracks',
        lotId: `blk_courtyard_ironthorn_mid_${Math.abs(cx)}`,
        posM: [cx, 216, cz],
        yawDeg: cyaw,
        role: 'guild_hall',
        facadeBindingLayer: flAlpine,
      })) {
        prevIt = aid;
      }
    }
  }

  // =========================================================================
  // PASS 2: `civic_plaza_enclosure` wrapping EVERY circular plaza rim!
  //         Frames plazas with varied architectural arcades/pavilions + lush
  //         shade trees, planters, balustrades & benches (ZERO floating white arches!).
  // =========================================================================
  const plazaArcRoles = ['market_arcade', 'guild_hall', 'noble_manor', 'commercial_shophouse'];
  for (let pli = 0; pli < (mp.plazas || []).length; pli++) {
    const pl = mp.plazas[pli];
    const [pcx, pcy, pcz] = pl.centerXYZ;
    const pr = pl.outerRadiusM;
    const blockId = `blk_plaza_enc_${pl.id}`;
    const fl = facLayer(pl.district.includes('acropolis') || pl.district.includes('sanctuary') || pl.district.includes('citadel') ? 'citadel' : 'market');
    let placedInPlaza = 0;
    let prevPlazaAid = '';

    const sectorDegs = [35, 145, 215, 325, 0, 90, 180, 270, 58, 122, 238, 302];
    for (let si = 0; si < sectorDegs.length; si++) {
      const angDeg = sectorDegs[si];
      const angRad = degToRad(angDeg);
      const ux = Math.sin(angRad);
      const uz = Math.cos(angRad);
      const inwardYaw = normYawDeg(angDeg + 180);
      const probeX = pcx + ux * (pr + 8.0);
      const probeZ = pcz + uz * (pr + 8.0);
      const aid = pickVariedAsset(varietyPool, pli * 5 + si * 2, probeX, probeZ, pcy, prevPlazaAid);
      const role = plazaArcRoles[si % plazaArcRoles.length];
      const fp = idx.footprintFor(aid);

      const testBox = rotatedAabbXZ([0, pcy, 0], fp, inwardYaw);
      const diagExtra = Math.abs(ux) * testBox.hx + Math.abs(uz) * testBox.hz;
      const radialDist = pr + diagExtra + 0.85;
      const wx = pcx + ux * radialDist;
      const wz = pcz + uz * radialDist;

      let bRec = idx.tryAddBuilding({
        prefix: 'plaza_enc',
        assetId: aid,
        district: pl.district,
        lotId: `${blockId}_sec_${si}`,
        posM: [wx, pcy, wz],
        yawDeg: inwardYaw,
        role,
        facadeBindingLayer: fl,
        opts: { plazaMargin: 0.45, roadClearExtra: 0.55 },
      });
      if (!bRec) {
        const orthoYaw = normYawDeg(Math.round(inwardYaw / 90) * 90);
        const oBox = rotatedAabbXZ([0, pcy, 0], fp, orthoYaw);
        const oRad = pr + Math.abs(ux) * oBox.hx + Math.abs(uz) * oBox.hz + 0.90;
        bRec = idx.tryAddBuilding({
          prefix: 'plaza_enc',
          assetId: aid,
          district: pl.district,
          lotId: `${blockId}_sec_${si}`,
          posM: [pcx + ux * oRad, pcy, pcz + uz * oRad],
          yawDeg: orthoYaw,
          role,
          facadeBindingLayer: fl,
          opts: { plazaMargin: 0.45, roadClearExtra: 0.55 },
        });
      }
      if (bRec) {
        prevPlazaAid = aid;
        placedInPlaza++;
      } else {
        // Architectural landscape rim: co-seated shade tree + planter + balustrade (NEVER a floating white arch!)
        const tx = pcx + ux * (pr + 2.4);
        const tz = pcz + uz * (pr + 2.4);
        if (idx.tryAddCoSeatedTreeAndCollar({
          prefix: 'plaza_grove',
          treeAssetId: resolvePaletteSlot(palette, 'prop', si % 2 === 0 ? 'tree' : 'tree_alt'),
          collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
          district: pl.district,
          clusterId: blockId,
          posM: [tx, pcy, tz],
          yawDeg: inwardYaw,
        })) {
          placedInPlaza++;
        } else {
          idx.tryAddProp({
            prefix: 'plaza_hedge',
            assetId: resolvePaletteSlot(palette, 'prop', 'hedge_planter'),
            district: pl.district,
            clusterId: blockId,
            propRole: 'planter',
            surfaceZone: 'plaza',
            posM: [pcx + ux * (pr + 1.4), pcy, pcz + uz * (pr + 1.4)],
            yawDeg: inwardYaw,
          });
        }
      }

      // Plaza rim balustrade / planter / bench / shade tree ring at outer plaza edge (outside event ring!)
      if (si < 8) {
        const rimAngRad = degToRad(angDeg + 15.0);
        const rx = pcx + Math.sin(rimAngRad) * (pr - 1.35);
        const rz = pcz + Math.cos(rimAngRad) * (pr - 1.35);
        const rimYaw = normYawDeg(angDeg + 15.0 + 180);
        if (si % 2 === 0) {
          idx.tryAddCoSeatedTreeAndCollar({
            prefix: 'plaza_rim',
            treeAssetId: resolvePaletteSlot(palette, 'prop', 'tree'),
            collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
            district: pl.district,
            clusterId: blockId,
            posM: [pcx + Math.sin(rimAngRad) * (pr + 1.8), pcy, pcz + Math.cos(rimAngRad) * (pr + 1.8)],
            yawDeg: rimYaw,
          });
        } else {
          idx.tryAddProp({
            prefix: 'plaza_rim',
            assetId: resolvePaletteSlot(palette, 'prop', 'step_planter'),
            district: pl.district,
            clusterId: blockId,
            propRole: 'planter',
            surfaceZone: 'plaza',
            posM: [rx, pcy, rz],
            yawDeg: rimYaw,
          });
        }
        const bR = Math.min(pr - 2.6, Math.max(pl.reservedEventRing.outerRadiusM + 2.4, pr - 3.4));
        idx.tryAddProp({
          prefix: 'plaza_bench',
          assetId: resolvePaletteSlot(palette, 'prop', 'bench'),
          district: pl.district,
          clusterId: blockId,
          propRole: 'bench',
          surfaceZone: 'plaza',
          posM: [pcx + ux * bR, pcy, pcz + uz * bR],
          yawDeg: inwardYaw,
        });
      }
    }
    if (placedInPlaza > 0) blockStats.civic_plaza_enclosure++;
  }

  // =========================================================================
  // PASS 3: Continuous Road-Hugging `commercial_frontage_row` Streetwalls
  //         along EVERY level road segment in ALL 5 capitals!
  //         - Exact 0° street-tangent alignment
  //         - <= 1.2m sidewalk setback
  //         - Tight 0.55..1.15m gable-to-gable urban spacing!
  // =========================================================================
  const commShopSeq = [
    { key: 'tavern', role: 'tavern_inn' },
    { key: 'shop_a', role: 'commercial_shophouse' },
    { key: 'rowhouse', role: 'residential_rowhouse' },
    { key: 'shop_b', role: 'commercial_shophouse' },
    { key: 'manor', role: 'noble_manor' },
    { key: 'shop_c', role: 'commercial_shophouse' },
    { key: 'rowhouse_alt', role: 'commercial_shophouse' },
    { key: 'shop_d', role: 'commercial_shophouse' },
  ];
  const citadelFrontageSeq = [
    { key: 'manor', role: 'noble_manor' },
    { key: 'guild_wing', role: 'guild_hall' },
    { key: 'arcade_pavilion', role: 'acropolis_colonnade' },
    { key: 'rowhouse', role: 'residential_rowhouse' },
    { key: 'rowhouse_alt', role: 'noble_manor' },
    { key: 'shop_b', role: 'artisan_workshop' },
  ];

  const shopConnAsset = resolvePaletteSlot(palette, 'wall', 'shop_connector');
  const colConnAsset = resolvePaletteSlot(palette, 'wall', 'colonnade_segment');
  const partyGapM = 0.65; // Ultra-tight European urban party-wall spacing!

  for (let si = 0; si < idx.roadSegs.length; si++) {
    const seg = idx.roadSegs[si];
    const r = seg.road;
    // Skip steep bridges, grand stairs, or sloped ramps (buildings must sit level on flat terrace segments!)
    const dy = Math.abs(seg.b[1] - seg.a[1]);
    if (r.kind === 'bridge_span' || r.kind === 'grand_stair_spine' || dy > 1.2 || seg.len < 16.0) continue;

    const y = round2(0.5 * (seg.a[1] + seg.b[1]));
    const isCitadel = r.district.includes('acropolis') || r.district.includes('citadel') || r.district.includes('sanctuary') || r.district.includes('silvermirror') || r.district.includes('beacon');
    const seqPool = isCitadel ? citadelFrontageSeq : commShopSeq;
    const fl = facLayer(isCitadel ? 'citadel' : 'market');
    // Left normal to tangent (ux, uz) is (-uz, ux)
    const nx = -seg.uz;
    const nz = seg.ux;

    for (const side of [-1, 1]) {
      const blockId = `blk_frontage_${r.id}_s${si}_${side < 0 ? 'L' : 'R'}`;
      // Facing back toward the road centerline
      const faceX = -nx * side;
      const faceZ = -nz * side;
      const faceYawDeg = normYawDeg(radToDeg(Math.atan2(faceX, faceZ)));
      let sCursor = 3.5;
      let pickIdx = (si * 3 + (side > 0 ? 4 : 0)) % varietyPool.length;
      let rowPlaced = 0;
      let propTick = 0;
      let lastRowAid = '';

      while (sCursor < seg.len - 4.0) {
        const probeS = sCursor + 5.5;
        const probeX = seg.a[0] + seg.ux * probeS + nx * side * (seg.halfRoadCurb + 6.0);
        const probeZ = seg.a[2] + seg.uz * probeS + nz * side * (seg.halfRoadCurb + 6.0);
        const spec = seqPool[pickIdx % seqPool.length];
        const aid = pickVariedAsset(varietyPool, pickIdx, probeX, probeZ, y, lastRowAid);
        const fp = idx.footprintFor(aid);
        const bw = fp[0];
        const bd = fp[1];
        const halfSpan = bw * 0.5;
        if (sCursor + halfSpan > seg.len - 1.5) break;

        // Place building center along segment at sCenter, hugging sidewalk curb tightly (`<= 1.1m` setback!)
        const sCenter = sCursor + halfSpan;
        const baseX = seg.a[0] + seg.ux * sCenter;
        const baseZ = seg.a[2] + seg.uz * sCenter;
        const curbSetback = Math.min(1.15, Math.max(0.65, (r.crossSection?.sidewalkWidthM || 1.4) * 0.55));
        const latDist = seg.halfRoadCurb + curbSetback + bd * 0.5;
        const wx = baseX + nx * side * latDist;
        const wz = baseZ + nz * side * latDist;

        const bRec = idx.tryAddBuilding({
          prefix: 'row',
          assetId: aid,
          district: r.district,
          lotId: `${blockId}_${rowPlaced}`,
          posM: [wx, y, wz],
          yawDeg: faceYawDeg,
          role: spec.role,
          facadeBindingLayer: fl,
          opts: { roadClearExtra: 0.42, plazaMargin: 0.6 },
        });

        if (bRec) {
          lastRowAid = aid;
          rowPlaced++;
          pickIdx++;
          // Add sidewalk frontage props (awnings, stalls, cafe tables, barrels, lamps) offset cleanly from entrance & curb!
          const propLat = seg.halfRoadCurb + 0.90;
          const pOffAlong = halfSpan * 0.62 * (propTick % 2 === 0 ? 1 : -1);
          const px = seg.a[0] + seg.ux * (sCenter + pOffAlong) + nx * side * propLat;
          const pz = seg.a[2] + seg.uz * (sCenter + pOffAlong) + nz * side * propLat;
          const propChoice = propTick % 4;
          if (propChoice === 0) {
            idx.tryAddProp({
              prefix: 'row_f',
              assetId: resolvePaletteSlot(palette, 'prop', isCitadel ? 'hedge_planter' : 'awning'),
              district: r.district,
              clusterId: blockId,
              propRole: isCitadel ? 'planter' : 'striped_awning',
              surfaceZone: 'frontage',
              posM: [px, y, pz],
              yawDeg: faceYawDeg,
            });
          } else if (propChoice === 1) {
            idx.tryAddProp({
              prefix: 'row_f',
              assetId: resolvePaletteSlot(palette, 'prop', isCitadel ? 'bench' : 'cafe_table'),
              district: r.district,
              clusterId: blockId,
              propRole: isCitadel ? 'bench' : 'seating_table',
              surfaceZone: 'sidewalk',
              posM: [px, y, pz],
              yawDeg: faceYawDeg,
            });
          } else if (propChoice === 2) {
            idx.tryAddProp({
              prefix: 'row_f',
              assetId: resolvePaletteSlot(palette, 'prop', isCitadel ? 'step_planter' : 'barrel_cask'),
              district: r.district,
              clusterId: blockId,
              propRole: isCitadel ? 'planter' : 'barrel_cask',
              surfaceZone: 'frontage',
              posM: [px, y, pz],
              yawDeg: faceYawDeg,
            });
          } else {
            idx.tryAddProp({
              prefix: 'row_f',
              assetId: resolvePaletteSlot(palette, 'prop', 'streetlamp'),
              district: r.district,
              clusterId: blockId,
              propRole: 'streetlamp',
              surfaceZone: 'sidewalk',
              posM: [px, y, pz],
              yawDeg: faceYawDeg,
            });
          }
          propTick++;
          sCursor += bw + partyGapM;
        } else {
          // Try a different varied real shop/townhouse before stepping — NEVER repeat clones or drop lone arches!
          const slimAid = pickVariedAsset(varietyPool, pickIdx + 3, probeX, probeZ, y, lastRowAid || aid);
          const slimFp = idx.footprintFor(slimAid);
          const slimCenter = sCursor + slimFp[0] * 0.5;
          if (slimAid !== aid && slimAid !== lastRowAid && slimCenter + slimFp[0] * 0.5 <= seg.len - 1.5) {
            const cLat = seg.halfRoadCurb + curbSetback + slimFp[1] * 0.5;
            const cwx = seg.a[0] + seg.ux * slimCenter + nx * side * cLat;
            const cwz = seg.a[2] + seg.uz * slimCenter + nz * side * cLat;
            if (idx.tryAddBuilding({
              prefix: 'row_slim',
              assetId: slimAid,
              district: r.district,
              lotId: `${blockId}_slim_${rowPlaced}`,
              posM: [cwx, y, cwz],
              yawDeg: faceYawDeg,
              role: isCitadel ? 'noble_manor' : 'commercial_shophouse',
              facadeBindingLayer: fl,
              opts: { roadClearExtra: 0.42, plazaMargin: 0.55 },
            })) {
              lastRowAid = slimAid;
              rowPlaced++;
              sCursor += slimFp[0] + partyGapM;
              pickIdx++;
              continue;
            }
          }
          sCursor += 4.5;
          pickIdx++;
        }
      }

      if (rowPlaced >= 2) blockStats.commercial_frontage_row++;
    }
  }

  // Refresh outer capital solidSlabs now that Passes 1-3 have placed sanctuary wings,
  // plaza enclosures, and street frontage rows, so Passes 4-5 fill 100% of every rendered slab corner!
  idx.refreshSolidSlabs();

  // =========================================================================
  // PASS 4: `citadel_bailey_compound` on Citadel / Keep / Bastion Terraces!
  // =========================================================================
  const baileyTmpl = templates.citadel_bailey_compound;
  for (const slab of idx.solidSlabs) {
    const isBaileyTarget = (
      slab.id === 'slab_keep_bastion' ||
      slab.district.includes('clocktower_acropolis') ||
      slab.district.includes('magistrate_citadel') ||
      slab.district.includes('beacon_ridge') ||
      slab.district.includes('knights_concord') ||
      slab.district.includes('silvermirror') ||
      slab.district.includes('acropolis_citadel')
    );
    if (!isBaileyTarget) continue;
    const fl = facLayer('citadel');
    const step = 18.0;
    let baileyPlacedOnSlab = 0;

    for (let gx = slab.x0 + 16; gx <= slab.x1 - 16 && baileyPlacedOnSlab < 1; gx += step) {
      for (let gz = slab.z0 + 14; gz <= slab.z1 - 14 && baileyPlacedOnSlab < 1; gz += step) {
        if (idx.minBuildingDistXZ(gx, gz, slab.y) < 12.0) continue;
        const nr = idx.nearestRoadForPoint(gx, gz, slab.y);
        let yaw = 0;
        if (nr) {
          const toRoadX = nr.qx - gx;
          const toRoadZ = nr.qz - gz;
          const roadYaw = radToDeg(Math.atan2(nr.seg.ux, nr.seg.uz));
          const perpA = normYawDeg(roadYaw + 90);
          const perpB = normYawDeg(roadYaw - 90);
          const [ax, az] = forwardXZFromYawDeg(perpA);
          yaw = (ax * toRoadX + az * toRoadZ) >= 0 ? perpA : perpB;
        }
        const blockId = `blk_bailey_${slab.district}_${blockSeq++}`;
        let fitPreview = 0;
        for (const st of baileyTmpl.structures) {
          const aid = resolvePaletteSlot(palette, 'structure', st.slotKey);
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, st.localPosXZ[0], st.localPosXZ[1]);
          if (idx.canPlaceBuilding([wx, slab.y, wz], idx.footprintFor(aid), yaw + st.localYawDeg, slab.district)) {
            fitPreview++;
          }
        }
        if (fitPreview < 3) continue;

        let structCnt = 0;
        for (const st of baileyTmpl.structures) {
          const aid = resolvePaletteSlot(palette, 'structure', st.slotKey);
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, st.localPosXZ[0], st.localPosXZ[1]);
          if (idx.tryAddBuilding({
            prefix: 'bailey',
            assetId: aid,
            district: slab.district,
            lotId: `${blockId}_${st.slotId}`,
            posM: [wx, slab.y, wz],
            yawDeg: yaw + st.localYawDeg,
            role: st.role,
            facadeBindingLayer: fl,
          })) {
            structCnt++;
          }
        }
        if (structCnt >= 2) {
          for (const wl of baileyTmpl.perimeterWalls) {
            const aid = resolvePaletteSlot(palette, 'wall', wl.slotKey);
            const [wx, wz] = localToWorldXZ(gx, gz, yaw, wl.localPosXZ[0], wl.localPosXZ[1]);
            idx.tryAddBuilding({
              prefix: 'bailey_w',
              assetId: aid,
              district: slab.district,
              lotId: `${blockId}_${wl.slotId}`,
              posM: [wx, slab.y, wz],
              yawDeg: yaw + wl.localYawDeg,
              role: wl.role,
              facadeBindingLayer: fl,
            });
          }
          stampTemplateProps(baileyTmpl, gx, slab.y, gz, yaw, slab.district, blockId, 'bailey');
          blockStats.citadel_bailey_compound++;
          baileyPlacedOnSlab++;
        }
      }
    }
  }

  // =========================================================================
  // PASS 5: `residential_courtyard_compound` ("小区 / 合院") + Tight Urban
  //         Block Tiling across ALL remaining open terrace slabs!
  //         Maintains crisp 5-7m urban alleys between walled courtyard blocks
  //         while packing 0.55-1.15m party-wall spacing inside every block!
  // =========================================================================
  const resTmpl = templates.residential_courtyard_compound;
  const wallAsset = resolvePaletteSlot(palette, 'wall', 'wall_segment');
  const gateAsset = resolvePaletteSlot(palette, 'wall', 'courtyard_gate');
  const partyAsset = resolvePaletteSlot(palette, 'wall', 'party_wall');
  const colAsset = resolvePaletteSlot(palette, 'wall', 'colonnade_segment');

  const rowA = resolvePaletteSlot(palette, 'structure', 'rowhouse');
  const rowB = resolvePaletteSlot(palette, 'structure', 'rowhouse_alt');
  const manorA = resolvePaletteSlot(palette, 'structure', 'manor');
  const wingA = resolvePaletteSlot(palette, 'structure', 'guild_wing');
  const fpA = idx.footprintFor(rowA);
  const fpB = idx.footprintFor(rowB);
  const fpM = idx.footprintFor(manorA);
  const fpGate = idx.footprintFor(gateAsset);
  const fpWall = idx.footprintFor(wallAsset);

  // Exact party-wall offsets inside each compound (`0.68m` eaves gap!)
  const rearShiftX = fpM[0] * 0.5 + fpA[0] * 0.5 + 0.68;
  const frontShiftX = fpGate[0] * 0.5 + fpA[0] * 0.5 + 0.72;
  const courtHalfZ = Math.max(fpA[1], fpB[1], fpM[1]) * 0.5 + 4.2;
  const wallSideX = Math.max(rearShiftX + fpA[0] * 0.5, frontShiftX + fpB[0] * 0.5) - fpWall[1] * 0.5;
  const blockSpanX = rearShiftX * 2 + fpA[0];
  const blockSpanZ = courtHalfZ * 2 + Math.max(fpA[1], fpB[1]);

  // Crisp 4.4m urban lane separation between adjacent compounds (real dense European urban rhythm!)
  const laneStepX = blockSpanX + 4.4;
  const laneStepZ = blockSpanZ + 4.2;

  const isGreyharbor = cityId === 'pilot_port_hydro_megacity';
  const maxBuildingsTarget = isGreyharbor ? 1160 : 980;
  const slabBudgets = {
    slab_acropolis_crown: 28,
    slab_high_reservoir: 14,
    slab_keep_bastion: 12,
    slab_rampart_upper: 18,
    slab_guild_west: 18,
    slab_guild_east: 14,
    slab_guild_spine: 6,
    slab_lower_city_mkt: 14,
    slab_customs_quay: 6,
    slab_west_wharf: 8,
  };

  // Priority order: sparse upper citadel/acropolis & inner-city/guild slabs first!
  const sortedSlabs = [...idx.solidSlabs].sort((a, b) => {
    const score = (s) => (s.tier === 'citadel' ? 4 : s.tier === 'inner_city' ? 3 : s.tier === 'guild' ? 2 : 1);
    return score(b) - score(a);
  });

  // 5a. Full U/O-shaped Walled Residential Courtyard Compounds ("小区 / 合院")
  //     with strict per-slot architectural variety (ZERO adjacent copy-paste clones!)
  for (const slab of sortedSlabs) {
    if (mp.buildings.length >= maxBuildingsTarget) break;
    const fl = facLayer(slab.tier);
    const slabW = slab.x1 - slab.x0;
    const slabD = slab.z1 - slab.z0;
    if (slabW < 18 || slabD < 18) continue;

    const maxOnSlab = slabBudgets[slab.id] ?? 22;
    let placedOnSlab = 0;

    // Sort candidate centers closest to roads / open slabs (prefer high-visibility street-front parcels first!)
    const candidates = [];
    const stepGx = Math.max(11.0, laneStepX * 0.42);
    const stepGz = Math.max(10.0, laneStepZ * 0.42);
    for (let gx = slab.x0 + 9; gx <= slab.x1 - 9; gx += stepGx) {
      for (let gz = slab.z0 + 8; gz <= slab.z1 - 8; gz += stepGz) {
        const nr = idx.nearestRoadForPoint(gx, gz, slab.y);
        const roadDist = nr ? nr.dist : 60.0;
        candidates.push({ gx, gz, nr, roadDist });
      }
    }
    candidates.sort((a, b) => a.roadDist - b.roadDist);

    const committedCenters = [];
    for (const cand of candidates) {
      if (placedOnSlab >= maxOnSlab || mp.buildings.length >= maxBuildingsTarget) break;
      const { gx, gz, nr } = cand;

      // Enforce crisp urban lane spacing between neighboring courtyard blocks
      let tooCloseToSibling = false;
      for (const cc of committedCenters) {
        if (Math.hypot(gx - cc[0], gz - cc[1]) < Math.min(laneStepX, laneStepZ) * 0.72) {
          tooCloseToSibling = true;
          break;
        }
      }
      if (tooCloseToSibling) continue;
      if (idx.minBuildingDistXZ(gx, gz, slab.y) < 7.5) continue;

      let yaw = 0;
      if (nr) {
        const toRoadX = nr.qx - gx;
        const toRoadZ = nr.qz - gz;
        const roadYaw = radToDeg(Math.atan2(nr.seg.ux, nr.seg.uz));
        const perpA = normYawDeg(roadYaw + 90);
        const perpB = normYawDeg(roadYaw - 90);
        const [ax, az] = forwardXZFromYawDeg(perpA);
        yaw = (ax * toRoadX + az * toRoadZ) >= 0 ? perpA : perpB;
      }

      const blockId = `blk_courtyard_${slab.district}_${blockSeq++}`;
      const baseSeed = blockSeq * 5;
      const v0 = pickVariedAsset(varietyPool, baseSeed + 0, gx, gz, slab.y, '');
      const v1 = pickVariedAsset(varietyPool, baseSeed + 1, gx, gz, slab.y, v0);
      const v2 = pickVariedAsset(varietyPool, baseSeed + 2, gx, gz, slab.y, v1);
      const v3 = pickVariedAsset(varietyPool, baseSeed + 3, gx, gz, slab.y, v2);
      const v4 = pickVariedAsset(varietyPool, baseSeed + 4, gx, gz, slab.y, v3);

      const fullSpecs = [
        { sid: 'rear_c', aid: v0, role: 'noble_manor', lx: 0, lz: -courtHalfZ, lyaw: 0, isFront: false },
        { sid: 'rear_w', aid: v1, role: 'residential_rowhouse', lx: -rearShiftX, lz: -courtHalfZ, lyaw: 0, isFront: false },
        { sid: 'rear_e', aid: v2, role: 'residential_rowhouse', lx: rearShiftX, lz: -courtHalfZ, lyaw: 0, isFront: false },
        { sid: 'front_w', aid: v3, role: 'residential_rowhouse', lx: -frontShiftX, lz: courtHalfZ, lyaw: 0, isFront: true },
        { sid: 'front_e', aid: v4, role: 'residential_rowhouse', lx: frontShiftX, lz: courtHalfZ, lyaw: 0, isFront: true },
      ];
      const compactShiftX = (fpA[0] * 0.5 + fpB[0] * 0.5 + 0.65) * 0.5;
      const compactHalfZ = Math.max(fpA[1], fpB[1]) * 0.5 + 3.4;
      const compactSpecs = [
        { sid: 'rear_w', aid: v0, role: 'residential_rowhouse', lx: -compactShiftX, lz: -compactHalfZ, lyaw: 0, isFront: false },
        { sid: 'rear_e', aid: v1, role: 'residential_rowhouse', lx: compactShiftX, lz: -compactHalfZ, lyaw: 0, isFront: false },
        { sid: 'front_w', aid: v2, role: 'artisan_workshop', lx: -compactShiftX, lz: compactHalfZ, lyaw: 0, isFront: true },
        { sid: 'front_e', aid: v3, role: 'residential_rowhouse', lx: compactShiftX, lz: compactHalfZ, lyaw: 0, isFront: true },
      ];

      let chosenSpecs = fullSpecs;
      let chosenHalfZ = courtHalfZ;
      let chosenWallX = wallSideX;
      let fitPreview = 0;
      for (const ls of fullSpecs) {
        const [wx, wz] = localToWorldXZ(gx, gz, yaw, ls.lx, ls.lz);
        if (idx.canPlaceBuilding([wx, slab.y, wz], idx.footprintFor(ls.aid), yaw + ls.lyaw, slab.district)) {
          fitPreview++;
        }
      }
      if (fitPreview < 3) {
        let fitCompact = 0;
        for (const ls of compactSpecs) {
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, ls.lx, ls.lz);
          if (idx.canPlaceBuilding([wx, slab.y, wz], idx.footprintFor(ls.aid), yaw + ls.lyaw, slab.district)) {
            fitCompact++;
          }
        }
        if (fitCompact < 3) continue;
        chosenSpecs = compactSpecs;
        chosenHalfZ = compactHalfZ;
        chosenWallX = compactShiftX + fpA[0] * 0.5 - fpWall[1] * 0.5;
      }

      let placedStructs = 0;
      let frontPlaced = 0;
      let lastPlacedAid = '';
      for (const ls of chosenSpecs) {
        const [wx, wz] = localToWorldXZ(gx, gz, yaw, ls.lx, ls.lz);
        const effAid = idx.hasNearbySameAsset(ls.aid, wx, wz, slab.y, 16.0)
          ? pickVariedAsset(varietyPool, baseSeed + placedStructs + 2, wx, wz, slab.y, lastPlacedAid)
          : ls.aid;
        if (idx.tryAddBuilding({
          prefix: 'court',
          assetId: effAid,
          district: slab.district,
          lotId: `${blockId}_${ls.sid}`,
          posM: [wx, slab.y, wz],
          yawDeg: yaw + ls.lyaw,
          role: ls.role,
          facadeBindingLayer: fl,
        })) {
          lastPlacedAid = effAid;
          placedStructs++;
          if (ls.isFront) frontPlaced++;
        }
      }

      if (placedStructs >= 2) {
        // ONLY mount an integrated courtyard entry arch when BOTH front flanking buildings exist!
        if (frontPlaced >= 2) {
          const gateZ = chosenHalfZ + fpA[1] * 0.30;
          const [gwx, gwz] = localToWorldXZ(gx, gz, yaw, 0, gateZ);
          idx.tryAddBuilding({
            prefix: 'court_gate',
            assetId: gateAsset,
            district: slab.district,
            lotId: `${blockId}_gate`,
            posM: [gwx, slab.y, gwz],
            yawDeg: yaw,
            role: 'streetwall_connector',
            facadeBindingLayer: fl,
          });
        }
        for (const side of [-1, 1]) {
          const [swx, swz] = localToWorldXZ(gx, gz, yaw, side * chosenWallX, 0);
          idx.tryAddBuilding({
            prefix: 'court_wall',
            assetId: wallAsset,
            district: slab.district,
            lotId: `${blockId}_sidewall_${side < 0 ? 'w' : 'e'}`,
            posM: [swx, slab.y, swz],
            yawDeg: yaw + (side < 0 ? 90 : -90),
            role: 'streetwall_connector',
            facadeBindingLayer: fl,
          });
        }
        stampTemplateProps(resTmpl, gx, slab.y, gz, yaw, slab.district, blockId, 'court');
        blockStats.residential_courtyard_compound++;
        committedCenters.push([gx, gz]);
        placedOnSlab++;
      }
    }
  }

  // 5b. Dense 2-to-3-House Walled Townhouse & Pocket Courtyard Sweep eliminating
  //     EVERY remaining buildable bare concrete void (`minBuildingDistXZ >= 7.2m`) across all slabs!
  const slimShopB = resolvePaletteSlot(palette, 'structure', 'shop_b');
  const fpSlim = idx.footprintFor(slimShopB);
  const pairShiftX = fpA[0] * 0.5 + fpB[0] * 0.5 + 0.65;
  const slimPairShiftX = fpSlim[0] * 0.5 + fpM[0] * 0.5 + 0.65;
  const maxTotalCap = maxBuildingsTarget + 320;
  for (const slab of sortedSlabs) {
    if (mp.buildings.length >= maxTotalCap) break;
    const fl = facLayer(slab.tier);
    const maxPockets = isGreyharbor ? (slab.tier === 'citadel' ? 76 : 42) : 64;
    let pocketsPlaced = 0;
    const blockedPts = [];

    for (let iter = 0; iter < maxPockets * 5 && pocketsPlaced < maxPockets && mp.buildings.length < maxTotalCap; iter++) {
      // Find the single largest empty concrete void on this slab!
      let bestPt = null;
      let bestClear = 6.5;
      for (let gx = slab.x0 + 4.5; gx <= slab.x1 - 4.5; gx += 4.8) {
        for (let gz = slab.z0 + 4.5; gz <= slab.z1 - 4.5; gz += 4.8) {
          let isBlocked = false;
          for (const bp of blockedPts) {
            if (Math.hypot(gx - bp[0], gz - bp[1]) < 5.0) {
              isBlocked = true;
              break;
            }
          }
          if (isBlocked) continue;
          const d = idx.minBuildingDistXZ(gx, gz, slab.y);
          if (d > bestClear) {
            const nr = idx.nearestRoadForPoint(gx, gz, slab.y);
            if (nr && nr.dist < nr.seg.halfRoadCurb + 4.2) continue;
            let inPlaza = false;
            for (const pl of mp.plazas || []) {
              if (Math.abs(slab.y - pl.centerXYZ[1]) <= 3.5 && Math.hypot(gx - pl.centerXYZ[0], gz - pl.centerXYZ[2]) < pl.outerRadiusM + 4.6) {
                inPlaza = true;
                break;
              }
            }
            if (inPlaza) continue;
            bestClear = d;
            bestPt = { gx, gz, nr };
          }
        }
      }
      if (!bestPt) break;

      const { gx, gz, nr } = bestPt;
      let baseYaw = 0;
      if (nr) {
        const toRoadX = nr.qx - gx;
        const toRoadZ = nr.qz - gz;
        const roadYaw = radToDeg(Math.atan2(nr.seg.ux, nr.seg.uz));
        const perpA = normYawDeg(roadYaw + 90);
        const perpB = normYawDeg(roadYaw - 90);
        const [ax, az] = forwardXZFromYawDeg(perpA);
        baseYaw = (ax * toRoadX + az * toRoadZ) >= 0 ? perpA : perpB;
      }

      const blockId = `blk_pocket_${slab.district}_${blockSeq++}`;
      let yaw = baseYaw;
      let placedCnt = 0;
      let prevPockAid = '';
      for (const tryYaw of [baseYaw, normYawDeg(baseYaw + 90)]) {
        yaw = tryYaw;
        const offsets = [
          { suf: 'a', lx: -pairShiftX * 0.5, lz: -1.6 },
          { suf: 'b', lx: pairShiftX * 0.5, lz: -1.6 },
          { suf: 'c', lx: pairShiftX * 1.45, lz: -1.6 },
        ];
        for (let oi = 0; oi < offsets.length; oi++) {
          const cs = offsets[oi];
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, cs.lx, cs.lz);
          const pAid = pickVariedAsset(varietyPool, blockSeq * 3 + oi, wx, wz, slab.y, prevPockAid);
          if (idx.tryAddBuilding({
            prefix: 'pock',
            assetId: pAid,
            district: slab.district,
            lotId: `${blockId}_${cs.suf}`,
            posM: [wx, slab.y, wz],
            yawDeg: yaw,
            role: 'residential_rowhouse',
            facadeBindingLayer: fl,
          })) {
            prevPockAid = pAid;
            placedCnt++;
          }
        }
        if (placedCnt > 0) break;
        // Compact centered slim pair fallback for narrow terrace aprons
        for (let oi = 0; oi < 2; oi++) {
          const lx = (oi === 0 ? -1 : 1) * slimPairShiftX * 0.5;
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, lx, 0.0);
          const pAid = pickVariedAsset(varietyPool, blockSeq * 3 + oi + 4, wx, wz, slab.y, prevPockAid);
          if (idx.tryAddBuilding({
            prefix: 'pock',
            assetId: pAid,
            district: slab.district,
            lotId: `${blockId}_s${oi}`,
            posM: [wx, slab.y, wz],
            yawDeg: yaw,
            role: 'residential_rowhouse',
            facadeBindingLayer: fl,
          })) {
            prevPockAid = pAid;
            placedCnt++;
          }
        }
        if (placedCnt > 0) break;
      }

      if (placedCnt > 0) {
        const [gx2, gz2] = localToWorldXZ(gx, gz, yaw, 0, 5.4);
        idx.tryAddBuilding({
          prefix: 'pock_w',
          assetId: wallAsset,
          district: slab.district,
          lotId: `${blockId}_wall_front`,
          posM: [gx2, slab.y, gz2],
          yawDeg: yaw,
          role: 'streetwall_connector',
          facadeBindingLayer: fl,
        });
        const [tx, tz] = localToWorldXZ(gx, gz, yaw, -3.4, 4.6);
        idx.tryAddCoSeatedTreeAndCollar({
          prefix: 'pock',
          treeAssetId: resolvePaletteSlot(palette, 'prop', (blockSeq % 2 === 0) ? 'tree' : 'tree_alt'),
          collarAssetId: resolvePaletteSlot(palette, 'prop', 'tree_collar'),
          district: slab.district,
          clusterId: blockId,
          posM: [tx, slab.y, tz],
          yawDeg: yaw,
        });
        const [bx, bz] = localToWorldXZ(gx, gz, yaw, 3.2, 4.6);
        idx.tryAddProp({
          prefix: 'pock',
          assetId: resolvePaletteSlot(palette, 'prop', 'bench'),
          district: slab.district,
          clusterId: blockId,
          propRole: 'bench',
          surfaceZone: 'frontage',
          posM: [bx, slab.y, bz],
          yawDeg: yaw,
        });
        const [lx, lz] = localToWorldXZ(gx, gz, yaw, 0.0, 2.8);
        idx.tryAddProp({
          prefix: 'pock',
          assetId: resolvePaletteSlot(palette, 'prop', 'streetlamp'),
          district: slab.district,
          clusterId: blockId,
          propRole: 'streetlamp',
          surfaceZone: 'frontage',
          posM: [lx, slab.y, lz],
          yawDeg: yaw,
        });
        blockStats.pocket_courtyard++;
        pocketsPlaced++;
      } else {
        blockedPts.push([gx, gz]);
      }
    }
  }

  // =========================================================================
  // PASS 6: Deliberate Landscaped Terraced Parks, Cloister Gardens & Cultural
  //         Work Yards eliminating EVERY remaining bare flat concrete slab!
  //         - Emeraldbough: lush sylvan birch/oak groves, herb beds, bloom planters & trellises
  //         - Copperanvil: volcanic forge yards (ore carts, bellows forges, anvils, braziers & cranes)
  //         - Morningstar: sunlit colonnaded sanctuary gardens, shade oaks, planters & market stalls
  //         - Ironthorn: alpine snow-spruce/fir groves, braziers, supply caissons & feast benches
  //         - Greyharbor: Mediterranean walled promenade gardens, shade oaks, hedges & benches
  // =========================================================================
  // Refresh slabs one final time so Pass 6 landscapes EVERY rendered perimeter apron cleanly!
  idx.refreshSolidSlabs();
  const parkSlabs = [...idx.solidSlabs].sort((a, b) => {
    const score = (s) => (s.tier === 'citadel' ? 4 : s.tier === 'inner_city' ? 3 : s.tier === 'guild' ? 2 : 1);
    return score(b) - score(a);
  });
  const isSylvan = archetypeKey === 'sylvan_cloister';
  const isVolcanic = archetypeKey === 'volcanic_forge';
  const isAlpine = archetypeKey === 'alpine_bastion';
  const isSunstone = archetypeKey === 'sunstone_arcade';
  const treeKeys = ['tree', 'tree_alt', 'tree_c', 'tree_d'].filter((k) => palette.props[k]);
  const collarAsset = resolvePaletteSlot(palette, 'prop', 'tree_collar');
  const maxParkProps = isSylvan ? 2600 : (isVolcanic || isAlpine ? 2200 : 2200);
  let parkPropsAdded = 0;

  for (const slab of parkSlabs) {
    if (parkPropsAdded >= maxParkProps) break;
    const stepP = isSylvan ? 4.4 : (isVolcanic || isAlpine ? 5.2 : 5.4);
    let parkNodesOnSlab = 0;
    const maxParkNodesOnSlab = isSylvan ? 380 : 340;

    for (let gx = slab.x0 + 2.0; gx <= slab.x1 - 2.0 && parkPropsAdded < maxParkProps && parkNodesOnSlab < maxParkNodesOnSlab; gx += stepP) {
      for (let gz = slab.z0 + 2.0; gz <= slab.z1 - 2.0 && parkPropsAdded < maxParkProps && parkNodesOnSlab < maxParkNodesOnSlab; gz += stepP) {
        const bDist = idx.minBuildingDistXZ(gx, gz, slab.y);
        const pDist = idx.minPropDistXZ(gx, gz, slab.y);
        if (bDist < (isSylvan ? 2.9 : 3.4) || pDist < (isSylvan ? 2.4 : 2.8)) continue;

        const nr = idx.nearestRoadForPoint(gx, gz, slab.y);
        if (nr && nr.dist < nr.seg.halfRoadCurb + 1.6) continue;
        let inPlazaEvent = false;
        for (const pl of mp.plazas || []) {
          if (Math.abs(slab.y - pl.centerXYZ[1]) <= 3.5 && Math.hypot(gx - pl.centerXYZ[0], gz - pl.centerXYZ[2]) < pl.outerRadiusM + 1.5) {
            inPlazaEvent = true;
            break;
          }
        }
        if (inPlazaEvent) continue;

        const cellHash = Math.abs(Math.round(gx * 7 + gz * 13)) % 12;
        const blockId = `blk_park_${slab.district}_${blockSeq++}`;
        let parkYaw = 0;
        if (nr) {
          parkYaw = normYawDeg(radToDeg(Math.atan2(nr.seg.ux, nr.seg.uz)));
        }

        if (isVolcanic) {
          // Industrial forge yard: ore carts, bellows forges, drop hammers, anvils, braziers & cliff pines
          let ok = false;
          if (cellHash % 5 === 0) {
            ok = idx.tryAddCoSeatedTreeAndCollar({
              prefix: 'park',
              treeAssetId: resolvePaletteSlot(palette, 'prop', treeKeys[cellHash % treeKeys.length]),
              collarAssetId: collarAsset,
              district: slab.district,
              clusterId: blockId,
              posM: [gx, slab.y, gz],
              yawDeg: cellHash * 31,
            });
          } else {
            const vChoices = [
              { key: 'cargo_crate', role: 'cargo_crate' },
              { key: 'garden_bed', role: 'shopfront_display' },
              { key: 'yard_machinery_a', role: 'shopfront_display' },
              { key: 'yard_machinery_b', role: 'shopfront_display' },
              { key: 'brazier', role: 'gate_brazier' },
              { key: 'hedge_planter', role: 'planter' },
              { key: 'barrel_cask', role: 'barrel_cask' },
            ];
            const pick = vChoices[cellHash % vChoices.length];
            ok = !!idx.tryAddProp({
              prefix: 'park',
              assetId: resolvePaletteSlot(palette, 'prop', pick.key),
              district: slab.district,
              clusterId: blockId,
              propRole: pick.role,
              surfaceZone: 'frontage',
              posM: [gx, slab.y, gz],
              yawDeg: parkYaw + (cellHash % 4) * 90,
            });
          }
          if (ok) {
            parkPropsAdded++;
            parkNodesOnSlab++;
          }
        } else if (isSylvan) {
          // Lush botanical canopy groves + herb beds + bloom planters + bamboo shade trellises + stone lanterns
          let ok = false;
          if (cellHash % 2 === 0 || cellHash === 3 || cellHash === 9) {
            ok = idx.tryAddCoSeatedTreeAndCollar({
              prefix: 'park',
              treeAssetId: resolvePaletteSlot(palette, 'prop', treeKeys[cellHash % treeKeys.length]),
              collarAssetId: collarAsset,
              district: slab.district,
              clusterId: blockId,
              posM: [gx, slab.y, gz],
              yawDeg: cellHash * 37,
            });
            // Nest a lush bloom shrub or bench right beside the grove tree
            if (ok) {
              parkPropsAdded += 2;
              idx.tryAddProp({
                prefix: 'park_sub',
                assetId: resolvePaletteSlot(palette, 'prop', cellHash % 4 === 0 ? 'bloom_shrub' : 'garden_bed'),
                district: slab.district,
                clusterId: blockId,
                propRole: 'planter',
                surfaceZone: 'frontage',
                posM: [gx + 3.2, slab.y, gz + 1.8],
                yawDeg: parkYaw,
              });
            }
          } else {
            const sChoices = [
              { key: 'garden_bed', role: 'planter' },
              { key: 'trellis_canopy', role: 'striped_awning' },
              { key: 'step_planter', role: 'planter' },
              { key: 'hedge_planter', role: 'planter' },
              { key: 'bench', role: 'bench' },
              { key: 'streetlamp', role: 'streetlamp' },
            ];
            const pick = sChoices[cellHash % sChoices.length];
            ok = !!idx.tryAddProp({
              prefix: 'park',
              assetId: resolvePaletteSlot(palette, 'prop', pick.key),
              district: slab.district,
              clusterId: blockId,
              propRole: pick.role,
              surfaceZone: 'plaza',
              posM: [gx, slab.y, gz],
              yawDeg: parkYaw,
            });
            if (ok) parkPropsAdded++;
          }
          if (ok) parkNodesOnSlab++;
        } else if (isAlpine) {
          // Cold snow-evergreen groves + garrison supply caissons + braziers + feast benches
          let ok = false;
          if (cellHash % 3 !== 2) {
            ok = idx.tryAddCoSeatedTreeAndCollar({
              prefix: 'park',
              treeAssetId: resolvePaletteSlot(palette, 'prop', treeKeys[cellHash % treeKeys.length]),
              collarAssetId: collarAsset,
              district: slab.district,
              clusterId: blockId,
              posM: [gx, slab.y, gz],
              yawDeg: cellHash * 29,
            });
            if (ok) parkPropsAdded += 2;
          } else {
            const aChoices = [
              { key: 'brazier', role: 'gate_brazier' },
              { key: 'military_prop', role: 'cargo_crate' },
              { key: 'bench_alt', role: 'bench' },
              { key: 'cargo_crate', role: 'cargo_crate' },
              { key: 'hedge_planter', role: 'planter' },
            ];
            const pick = aChoices[cellHash % aChoices.length];
            ok = !!idx.tryAddProp({
              prefix: 'park',
              assetId: resolvePaletteSlot(palette, 'prop', pick.key),
              district: slab.district,
              clusterId: blockId,
              propRole: pick.role,
              surfaceZone: 'plaza',
              posM: [gx, slab.y, gz],
              yawDeg: parkYaw,
            });
            if (ok) parkPropsAdded++;
          }
          if (ok) parkNodesOnSlab++;
        } else {
          // Morningstar & Greyharbor: Mediterranean/Sunstone terraced promenade gardens + stalls + shade oaks
          let ok = false;
          if (cellHash % 3 === 0 || cellHash % 3 === 1) {
            ok = idx.tryAddCoSeatedTreeAndCollar({
              prefix: 'park',
              treeAssetId: resolvePaletteSlot(palette, 'prop', treeKeys[cellHash % treeKeys.length]),
              collarAssetId: collarAsset,
              district: slab.district,
              clusterId: blockId,
              posM: [gx, slab.y, gz],
              yawDeg: cellHash * 41,
            });
            if (ok) {
              parkPropsAdded += 2;
              idx.tryAddProp({
                prefix: 'park_sub',
                assetId: resolvePaletteSlot(palette, 'prop', (cellHash % 2 === 0) ? 'hedge_planter' : 'bench'),
                district: slab.district,
                clusterId: blockId,
                propRole: (cellHash % 2 === 0) ? 'planter' : 'bench',
                surfaceZone: 'plaza',
                posM: [gx + 3.0, slab.y, gz - 1.6],
                yawDeg: parkYaw,
              });
            }
          } else {
            const gChoices = isSunstone
              ? [
                  { key: 'market_stall', role: 'market_stall' },
                  { key: 'cafe_table', role: 'seating_table' },
                  { key: 'step_planter', role: 'planter' },
                  { key: 'bench', role: 'bench' },
                  { key: 'balustrade', role: 'bollard' },
                ]
              : [
                  { key: 'hedge_planter', role: 'planter' },
                  { key: 'step_planter', role: 'planter' },
                  { key: 'bench', role: 'bench' },
                  { key: 'cafe_table', role: 'seating_table' },
                  { key: 'balustrade', role: 'bollard' },
                ];
            const pick = gChoices[cellHash % gChoices.length];
            ok = !!idx.tryAddProp({
              prefix: 'park',
              assetId: resolvePaletteSlot(palette, 'prop', pick.key),
              district: slab.district,
              clusterId: blockId,
              propRole: pick.role,
              surfaceZone: 'plaza',
              posM: [gx, slab.y, gz],
              yawDeg: parkYaw,
            });
            if (ok) parkPropsAdded++;
          }
          if (ok) parkNodesOnSlab++;
        }
      }
    }
    if (parkNodesOnSlab > 0) blockStats.landscaped_terrace_park++;
  }

  return {
    cityId,
    archetypeKey,
    baseBldCount,
    newBldCount: mp.buildings.length,
    addedBuildings: mp.buildings.length - baseBldCount,
    basePropCount,
    newPropCount: mp.props.length,
    addedProps: mp.props.length - basePropCount,
    blockStats,
  };
}

function main() {
  const dryRun = process.argv.includes('--dry-run');
  const capArgIdx = process.argv.indexOf('--capitals');
  const capFilter = capArgIdx >= 0 && process.argv[capArgIdx + 1]
    ? new Set(process.argv[capArgIdx + 1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
    : null;
  const templatesDoc = loadJson(TEMPLATES_PATH);
  const catalog = loadJson(CATALOG_PATH);
  const registry = loadJson(REGISTRY_PATH);
  const schema = loadJson(SCHEMA_PATH);
  const atlas = loadJson(ATLAS_PATH);
  const surfaceBinding = loadJson(SURFACE_PATH);
  const facadeBinding = loadJson(FACADE_PATH);
  const mod3bSpans = fs.existsSync(MOD3B_SPANS_PATH) ? loadJson(MOD3B_SPANS_PATH) : {};
  const mod3bUz = fs.existsSync(MOD3B_UZ_PATH) ? loadJson(MOD3B_UZ_PATH) : {};
  const catalogById = new Map((catalog.entries || []).map((e) => [e.id, e]));

  const summaries = [];
  let allOk = true;

  for (const relPath of CAPITAL_FILES) {
    if (capFilter) {
      const baseKey = path.basename(relPath).replace('_masterplan.v1.json', '').toLowerCase();
      if (!capFilter.has(baseKey)) continue;
    }
    const absPath = path.join(REPO_ROOT, relPath);
    const mp = loadJson(absPath);
    const comp = compileCapital(mp, templatesDoc, catalogById, mod3bSpans, mod3bUz);

    const audit = validateMasterplanData({
      masterplan: mp,
      registry,
      schema,
      catalog,
      atlas,
      surfaceBinding,
      facadeBinding,
    });

    if (!audit.ok) {
      allOk = false;
      console.error(`[FAIL] ${comp.cityId} validation failed with ${audit.errors.length} errors:`);
      for (const e of audit.errors.slice(0, 20)) {
        console.error(`  - ${e.code}: ${e.detail}`);
      }
    } else if (!dryRun) {
      fs.writeFileSync(absPath, `${JSON.stringify(mp, null, 2)}\n`, 'utf8');
    }

    summaries.push({
      file: relPath,
      ok: audit.ok,
      errors: audit.errors.length,
      ...comp,
    });
  }

  console.log(JSON.stringify({ ok: allOk, dryRun, capitals: summaries }, null, 2));
  process.exit(allOk ? 0 : 1);
}

main();
