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
const GREYHARBOR_SOLID_SLABS = [
  { id: 'slab_acropolis_crown', district: 'acropolis_citadel', x0: 160, x1: 476, z0: -1250, z1: -1048, y: 136, tier: 'citadel' },
  { id: 'slab_keep_bastion', district: 'acropolis_citadel', x0: 502, x1: 622, z0: -1250, z1: -1124, y: 152, tier: 'citadel' },
  { id: 'slab_rampart_upper', district: 'inner_rampart_crescent', x0: 94, x1: 356, z0: -1014, z1: -816, y: 78, tier: 'inner_city' },
  { id: 'slab_guild_west', district: 'artisan_guild_terrace', x0: -181, x1: 102, z0: -802, z1: -558, y: 42, tier: 'guild' },
  { id: 'slab_guild_east', district: 'artisan_guild_terrace', x0: 166, x1: 326, z0: -802, z1: -530, y: 36, tier: 'guild' },
  { id: 'slab_guild_spine', district: 'artisan_guild_terrace', x0: 108, x1: 201, z0: -802, z1: -592, y: 44, tier: 'guild' },
  { id: 'slab_lower_city_mkt', district: 'market_plaza', x0: -130, x1: 240, z0: -586, z1: -414, y: 12, tier: 'market' },
  { id: 'slab_customs_quay', district: 'customs_quay', x0: 150, x1: 256, z0: -260, z1: -70, y: 2, tier: 'harbor' },
  { id: 'slab_west_wharf', district: 'harbor_sea_gate', x0: -314, x1: -146, z0: -260, z1: -66, y: 2, tier: 'harbor' },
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
        const hs = Math.max(fp[0], fp[1]) * 0.5 + 8.0;
        addBox(b.posM[1], b.posM[0] - hs, b.posM[0] + hs, b.posM[2] - hs, b.posM[2] + hs);
      }
      for (const p of mp.props || []) {
        if (p.district !== d.id) continue;
        if (String(p.clusterId || '').startsWith('harbor_vessel_')) continue;
        addBox(p.posM[1], p.posM[0] - 6.0, p.posM[0] + 6.0, p.posM[2] - 6.0, p.posM[2] + 6.0);
      }
      for (const pl of mp.plazas || []) {
        if (pl.district !== d.id) continue;
        const ro = (pl.outerRadiusM || 14.0) + 10.0;
        addBox(pl.centerXYZ[1], pl.centerXYZ[0] - ro, pl.centerXYZ[0] + ro, pl.centerXYZ[2] - ro, pl.centerXYZ[2] + ro);
      }
      for (const cam of mp.masterplan_cameras || []) {
        if (cam.district !== d.id || cam.cameraMode === 'panorama') continue;
        const py = cam.pavementYM ?? d.elevationBandM[0];
        addBox(py, cam.eyeM[0] - 8.0, cam.eyeM[0] + 8.0, cam.eyeM[2] - 8.0, cam.eyeM[2] + 8.0);
      }
      for (const [yk, tb] of tierBoxes.entries()) {
        // Hydrator expands each tierBox by ±6.0m; keep compiled blocks strictly inside the
        // rendered slab (`±4.5m`) so buildings sit solidly on the existing terrace deck
        // right up to the parapet without expanding any slab outward!
        const sx0 = tb.x0 - 4.5;
        const sx1 = tb.x1 + 4.5;
        const sz0 = tb.z0 - 4.5;
        const sz1 = tb.z1 + 4.5;
        if (sx1 - sx0 >= 16.0 && sz1 - sz0 >= 16.0) {
          out.push({
            id: `slab_${d.id}_y${Math.round(tb.y)}`,
            district: d.id,
            x0: sx0,
            x1: sx1,
            z0: sz0,
            z1: sz1,
            y: tb.y,
            tier: d.archetype,
          });
        }
      }
    }
    return out;
  }

  let solidSlabs = (cityId === 'pilot_port_hydro_megacity')
    ? GREYHARBOR_SOLID_SLABS.map((s) => ({ ...s }))
    : computeOuterSolidSlabs();

  function refreshSolidSlabs() {
    if (cityId !== 'pilot_port_hydro_megacity') {
      solidSlabs.length = 0;
      for (const s of computeOuterSolidSlabs()) solidSlabs.push(s);
    }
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

  function hitsFlagshipCorridor(box, y, margin = 1.0) {
    for (const fh of flagshipHalls) {
      if (Math.abs(y - fh.pos[1]) > 4.5) continue;
      if (aabbOverlapsXZ(box, fh.box, 0) || aabbDistanceXZ(box, fh.box) < margin) return true;
      // Check portal walkthrough corridor
      const cx = 0.5 * (box.x0 + box.x1);
      const cz = 0.5 * (box.z0 + box.z1);
      const rx = cx - fh.thresh[0];
      const rz = cz - fh.thresh[2];
      const fwd = rx * fh.fx + rz * fh.fz;
      const lat = Math.abs(rx * (-fh.fz) + rz * fh.fx);
      const br = Math.hypot(box.hx, box.hz);
      if (fwd >= -2.5 - br && fwd <= 22.0 + br && lat <= fh.portalW * 0.5 + 2.4 + br) {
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
    if (hitsWater(box, posM[1])) return null;
    if (hitsProtectedOrInfra(box, posM[1])) return null;
    if (hitsFlagshipCorridor(box, posM[1], opts.flagshipMargin ?? 1.2)) return null;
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
    if (hitsWater(box, posM[1])) return null;
    if (hitsProtectedOrInfra(box, posM[1])) return null;
    if (hitsFlagshipCorridor(box, posM[1], 0.85)) return null;
    if (hitsCameras(box, false)) return null;

    // Against roads (>= halfCarriage + 0.38m)
    for (const seg of roadSegs) {
      const rMinY = seg.minY - 0.5;
      const rMaxY = seg.maxY + 2.8;
      if (box.y1 <= rMinY || box.y0 >= rMaxY) continue;
      const d = segmentDistanceToAabbXZ(seg.a[0], seg.a[2], seg.b[0], seg.b[2], box);
      if (d < seg.halfCarriage + 0.40) return null;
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

  const baseBldCount = mp.buildings.length;
  const basePropCount = mp.props.length;

  const idx = buildSpatialIndex(mp, catalogById, mod3bSpans, mod3bUz);
  const facLayer = (tier) => (tier === 'citadel' ? palette.citadelFacadeBindingLayer : palette.facadeBindingLayer);

  const blockStats = {
    sanctuary_precinct_block: 0,
    civic_plaza_enclosure: 0,
    commercial_frontage_row: 0,
    citadel_bailey_compound: 0,
    residential_courtyard_compound: 0,
    pocket_courtyard: 0,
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
  // PASS 1: `sanctuary_precinct_block` around ALL Grand Flagship Halls &
  //         major standalone civic/citadel monuments!
  // =========================================================================
  const sancTmpl = templates.sanctuary_precinct_block;
  for (const fh of idx.flagshipHalls) {
    const blockId = `blk_sanctuary_${fh.id}`;
    const y = fh.pos[1];
    const yaw = fh.yawDeg;
    const hw = fh.dims[0] * 0.5;
    const hd = fh.dims[1] * 0.5;
    const fl = facLayer('citadel');
    let placedParts = 0;

    // 1a. Symmetrical flanking cloister wings tightly hugging both flanks (`2.4m` colonnade gap!)
    const wingAsset = resolvePaletteSlot(palette, 'structure', 'guild_wing');
    const wingFp = idx.footprintFor(wingAsset);
    const wingLat = hw + wingFp[1] * 0.5 + 2.4;
    for (const side of [-1, 1]) {
      for (const lz of [hd * 0.22, -hd * 0.45]) {
        const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, side * wingLat, lz);
        if (idx.tryAddBuilding({
          prefix: 'sanc_wing',
          assetId: wingAsset,
          district: fh.district,
          lotId: `${blockId}_wing_${side < 0 ? 'w' : 'e'}`,
          posM: [wx, y, wz],
          yawDeg: yaw + (side < 0 ? 90 : -90),
          role: 'guild_hall',
          facadeBindingLayer: fl,
          opts: { flagshipMargin: 1.5 },
        })) {
          placedParts++;
        }
      }
    }

    // 1b. Continuous 3-sided colonnade & stone perimeter wall framing the sanctuary forecourt & rear garden
    const colAsset = resolvePaletteSlot(palette, 'wall', 'colonnade_segment');
    const colFp = idx.footprintFor(colAsset);
    const wallStep = colFp[0] + 0.55;
    const frontZ = hd + 6.5;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const lx = side * (fh.portalW * 0.5 + 4.4 + k * wallStep);
        const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, lx, frontZ);
        if (idx.tryAddBuilding({
          prefix: 'sanc_col',
          assetId: colAsset,
          district: fh.district,
          lotId: `${blockId}_front_col_${side < 0 ? 'w' : 'e'}_${k}`,
          posM: [wx, y, wz],
          yawDeg: yaw,
          role: 'acropolis_colonnade',
          facadeBindingLayer: fl,
          opts: { flagshipMargin: 1.0 },
        })) {
          placedParts++;
        }
      }
      // Side perimeter returns
      const sideX = hw + 6.2;
      for (const lz of [hd + 2.8, -hd - 2.8]) {
        const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, side * sideX, lz);
        if (idx.tryAddBuilding({
          prefix: 'sanc_side',
          assetId: colAsset,
          district: fh.district,
          lotId: `${blockId}_side_${side < 0 ? 'w' : 'e'}`,
          posM: [wx, y, wz],
          yawDeg: yaw + (side < 0 ? 90 : -90),
          role: 'streetwall_connector',
          facadeBindingLayer: fl,
          opts: { flagshipMargin: 1.0 },
        })) {
          placedParts++;
        }
      }
    }
    // Rear colonnade screen behind apse
    const rearZ = -(hd + 5.8);
    for (const rx of [-wallStep, 0, wallStep]) {
      const [wx, wz] = localToWorldXZ(fh.pos[0], fh.pos[2], yaw, rx, rearZ);
      if (idx.tryAddBuilding({
        prefix: 'sanc_rear',
        assetId: colAsset,
        district: fh.district,
        lotId: `${blockId}_rear`,
        posM: [wx, y, wz],
        yawDeg: yaw + 180,
        role: 'acropolis_colonnade',
        facadeBindingLayer: fl,
        opts: { flagshipMargin: 1.0 },
      })) {
        placedParts++;
      }
    }

    // 1c. Sanctuary courtyard props (braziers flanking portal, fountains, trees+collars, hedges, benches)
    const propPlaced = stampTemplateProps(sancTmpl, fh.pos[0], y, fh.pos[2], yaw, fh.district, blockId, 'sanc');
    if (placedParts + propPlaced > 0) blockStats.sanctuary_precinct_block++;
  }

  // =========================================================================
  // PASS 2: `civic_plaza_enclosure` wrapping EVERY circular plaza rim!
  //         Frames plazas with tight radial/orthogonal arcades, pavilions,
  //         colonnades, balustrades, trees & benches (leaving road throats open!).
  // =========================================================================
  const plazaArcAssets = [
    { key: 'arcade_pavilion', role: 'market_arcade' },
    { key: 'guild_wing', role: 'guild_hall' },
    { key: 'manor', role: 'noble_manor' },
    { key: 'rowhouse_alt', role: 'commercial_shophouse' },
  ];
  for (const pl of mp.plazas || []) {
    const [pcx, pcy, pcz] = pl.centerXYZ;
    const pr = pl.outerRadiusM;
    const blockId = `blk_plaza_enc_${pl.id}`;
    const fl = facLayer(pl.district.includes('acropolis') || pl.district.includes('sanctuary') || pl.district.includes('citadel') ? 'citadel' : 'market');
    let placedInPlaza = 0;

    // Try 12 angular sectors (30 deg steps + 45 deg diagonals) so diagonal corners around
    // road-crossed plazas (like plaza_acropolis_colonnade) always receive architectural enclosure!
    const sectorDegs = [35, 145, 215, 325, 0, 90, 180, 270, 58, 122, 238, 302];
    for (let si = 0; si < sectorDegs.length; si++) {
      const angDeg = sectorDegs[si];
      const angRad = degToRad(angDeg);
      const ux = Math.sin(angRad);
      const uz = Math.cos(angRad);
      const inwardYaw = normYawDeg(angDeg + 180);
      const spec = plazaArcAssets[si % plazaArcAssets.length];
      const aid = resolvePaletteSlot(palette, 'structure', spec.key);
      const fp = idx.footprintFor(aid);

      // Compute exact rotated AABB half-extent so corner clears plaza outerRadiusM by ~0.75m!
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
        role: spec.role,
        facadeBindingLayer: fl,
        opts: { plazaMargin: 0.45, roadClearExtra: 0.55 },
      });
      if (!bRec) {
        // Fallback 1: orthogonal yaw snapped to nearest 90 deg (minimizes AABB corner overhang!)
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
          role: spec.role,
          facadeBindingLayer: fl,
          opts: { plazaMargin: 0.45, roadClearExtra: 0.55 },
        });
      }
      if (bRec) {
        placedInPlaza++;
      } else {
        // Fallback 2: sculpted architectural colonnade arcade screen hugging the plaza rim!
        const colAid = resolvePaletteSlot(palette, 'wall', 'colonnade_segment');
        const colFp = idx.footprintFor(colAid);
        const cBox = rotatedAabbXZ([0, pcy, 0], colFp, inwardYaw);
        const colDist = pr + Math.abs(ux) * cBox.hx + Math.abs(uz) * cBox.hz + 0.70;
        if (idx.tryAddBuilding({
          prefix: 'plaza_col',
          assetId: colAid,
          district: pl.district,
          lotId: `${blockId}_col_${si}`,
          posM: [pcx + ux * colDist, pcy, pcz + uz * colDist],
          yawDeg: inwardYaw,
          role: 'acropolis_colonnade',
          facadeBindingLayer: fl,
          opts: { plazaMargin: 0.40, roadClearExtra: 0.50 },
        })) {
          placedInPlaza++;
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
        const bR = Math.max(pl.reservedEventRing.outerRadiusM + 2.4, pr - 3.0);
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
      let pickIdx = (si * 3 + (side > 0 ? 2 : 0)) % seqPool.length;
      let rowPlaced = 0;
      let propTick = 0;

      while (sCursor < seg.len - 4.0) {
        const spec = seqPool[pickIdx % seqPool.length];
        const aid = resolvePaletteSlot(palette, 'structure', spec.key);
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
          rowPlaced++;
          pickIdx++;
          // Add sidewalk frontage props (awnings, stalls, cafe tables, barrels, lamps) offset cleanly from entrance!
          const propLat = seg.halfRoadCurb + 0.55;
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
          // Try a narrower real shop/townhouse before stepping — NEVER line bare streets with lone arches!
          const slimAid = resolvePaletteSlot(palette, 'structure', isCitadel ? 'manor' : 'shop_b');
          const slimFp = idx.footprintFor(slimAid);
          const slimCenter = sCursor + slimFp[0] * 0.5;
          if (slimAid !== aid && slimCenter + slimFp[0] * 0.5 <= seg.len - 1.5) {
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
              rowPlaced++;
              sCursor += slimFp[0] + partyGapM;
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
  const maxBuildingsTarget = isGreyharbor ? 880 : 680;
  const slabBudgets = {
    slab_acropolis_crown: 14,
    slab_keep_bastion: 6,
    slab_rampart_upper: 11,
    slab_guild_west: 16,
    slab_guild_east: 9,
    slab_guild_spine: 4,
    slab_lower_city_mkt: 10,
    slab_customs_quay: 5,
    slab_west_wharf: 6,
  };

  // Priority order: sparse upper citadel/acropolis & inner-city/guild slabs first!
  const sortedSlabs = [...idx.solidSlabs].sort((a, b) => {
    const score = (s) => (s.tier === 'citadel' ? 4 : s.tier === 'inner_city' ? 3 : s.tier === 'guild' ? 2 : 1);
    return score(b) - score(a);
  });

  // 5a. Full U/O-shaped Walled Residential Courtyard Compounds ("小区 / 合院")
  //     plus compact 4-house courtyard blocks so EVERY district bay gets real multi-building fabric!
  for (const slab of sortedSlabs) {
    if (mp.buildings.length >= maxBuildingsTarget) break;
    const fl = facLayer(slab.tier);
    const slabW = slab.x1 - slab.x0;
    const slabD = slab.z1 - slab.z0;
    if (slabW < 18 || slabD < 18) continue;

    const maxOnSlab = slabBudgets[slab.id] ?? 10;
    let placedOnSlab = 0;

    // Sort candidate centers closest to roads / open slabs (prefer high-visibility street-front parcels first!)
    const candidates = [];
    const stepGx = Math.max(12.0, laneStepX * 0.44);
    const stepGz = Math.max(11.0, laneStepZ * 0.44);
    for (let gx = slab.x0 + 10; gx <= slab.x1 - 10; gx += stepGx) {
      for (let gz = slab.z0 + 9; gz <= slab.z1 - 9; gz += stepGz) {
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
        if (Math.hypot(gx - cc[0], gz - cc[1]) < Math.min(laneStepX, laneStepZ) * 0.78) {
          tooCloseToSibling = true;
          break;
        }
      }
      if (tooCloseToSibling) continue;
      if (idx.minBuildingDistXZ(gx, gz, slab.y) < 8.5) continue;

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
      const fullSpecs = [
        { sid: 'rear_c', aid: manorA, role: 'noble_manor', lx: 0, lz: -courtHalfZ, lyaw: 0 },
        { sid: 'rear_w', aid: rowA, role: 'residential_rowhouse', lx: -rearShiftX, lz: -courtHalfZ, lyaw: 0 },
        { sid: 'rear_e', aid: rowB, role: 'residential_rowhouse', lx: rearShiftX, lz: -courtHalfZ, lyaw: 0 },
        { sid: 'front_w', aid: rowB, role: 'residential_rowhouse', lx: -frontShiftX, lz: courtHalfZ, lyaw: 0 },
        { sid: 'front_e', aid: rowA, role: 'residential_rowhouse', lx: frontShiftX, lz: courtHalfZ, lyaw: 0 },
      ];
      const compactShiftX = (fpA[0] * 0.5 + fpB[0] * 0.5 + 0.65) * 0.5;
      const compactHalfZ = Math.max(fpA[1], fpB[1]) * 0.5 + 3.4;
      const compactSpecs = [
        { sid: 'rear_w', aid: rowA, role: 'residential_rowhouse', lx: -compactShiftX, lz: -compactHalfZ, lyaw: 0 },
        { sid: 'rear_e', aid: rowB, role: 'residential_rowhouse', lx: compactShiftX, lz: -compactHalfZ, lyaw: 0 },
        { sid: 'front_w', aid: wingA, role: 'artisan_workshop', lx: -compactShiftX, lz: compactHalfZ, lyaw: 0 },
        { sid: 'front_e', aid: rowA, role: 'residential_rowhouse', lx: compactShiftX, lz: compactHalfZ, lyaw: 0 },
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
      for (const ls of chosenSpecs) {
        const [wx, wz] = localToWorldXZ(gx, gz, yaw, ls.lx, ls.lz);
        if (idx.tryAddBuilding({
          prefix: 'court',
          assetId: ls.aid,
          district: slab.district,
          lotId: `${blockId}_${ls.sid}`,
          posM: [wx, slab.y, wz],
          yawDeg: yaw + ls.lyaw,
          role: ls.role,
          facadeBindingLayer: fl,
        })) {
          placedStructs++;
        }
      }

      if (placedStructs >= 2) {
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
  //     EVERY remaining bare concrete void (`minBuildingDistXZ >= 9.0m`) across all slabs!
  const slimShopB = resolvePaletteSlot(palette, 'structure', 'shop_b');
  const fpSlim = idx.footprintFor(slimShopB);
  const pairShiftX = fpA[0] * 0.5 + fpB[0] * 0.5 + 0.65;
  const slimPairShiftX = fpSlim[0] * 0.5 + fpM[0] * 0.5 + 0.65;
  const maxTotalCap = maxBuildingsTarget + 160;
  for (const slab of sortedSlabs) {
    if (mp.buildings.length >= maxTotalCap) break;
    const fl = facLayer(slab.tier);
    const maxPockets = isGreyharbor ? (slab.tier === 'citadel' ? 28 : 24) : 28;
    let pocketsPlaced = 0;
    const blockedPts = [];

    for (let iter = 0; iter < maxPockets * 5 && pocketsPlaced < maxPockets && mp.buildings.length < maxTotalCap; iter++) {
      // Find the single largest empty concrete void on this slab!
      let bestPt = null;
      let bestClear = 9.0;
      for (let gx = slab.x0 + 6; gx <= slab.x1 - 6; gx += 6.0) {
        for (let gz = slab.z0 + 6; gz <= slab.z1 - 6; gz += 6.0) {
          let isBlocked = false;
          for (const bp of blockedPts) {
            if (Math.hypot(gx - bp[0], gz - bp[1]) < 5.5) {
              isBlocked = true;
              break;
            }
          }
          if (isBlocked) continue;
          const d = idx.minBuildingDistXZ(gx, gz, slab.y);
          if (d > bestClear) {
            const nr = idx.nearestRoadForPoint(gx, gz, slab.y);
            if (nr && nr.dist < nr.seg.halfRoadCurb + 4.4) continue;
            let inPlaza = false;
            for (const pl of mp.plazas || []) {
              if (Math.abs(slab.y - pl.centerXYZ[1]) <= 3.5 && Math.hypot(gx - pl.centerXYZ[0], gz - pl.centerXYZ[2]) < pl.outerRadiusM + 4.8) {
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
      // Try baseYaw first, then orthogonal baseYaw+90 so tight edge/corner aprons always fit a 2-3 house terrace row!
      for (const tryYaw of [baseYaw, normYawDeg(baseYaw + 90)]) {
        yaw = tryYaw;
        const candidatesSpec = [
          { suf: 'a', aid: (blockSeq % 2 === 0) ? rowA : wingA, lx: -pairShiftX * 0.5, lz: -1.6 },
          { suf: 'b', aid: (blockSeq % 3 === 0) ? manorA : rowB, lx: pairShiftX * 0.5, lz: -1.6 },
          { suf: 'c', aid: slimShopB, lx: pairShiftX * 1.45, lz: -1.6 },
        ];
        for (const cs of candidatesSpec) {
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, cs.lx, cs.lz);
          if (idx.tryAddBuilding({
            prefix: 'pock',
            assetId: cs.aid,
            district: slab.district,
            lotId: `${blockId}_${cs.suf}`,
            posM: [wx, slab.y, wz],
            yawDeg: yaw,
            role: 'residential_rowhouse',
            facadeBindingLayer: fl,
          })) {
            placedCnt++;
          }
        }
        if (placedCnt > 0) break;
        // Compact centered slim pair fallback for narrow 14-18m terrace aprons
        for (const cs2 of [
          { suf: 'sa', aid: slimShopB, lx: -slimPairShiftX * 0.5, lz: 0.0 },
          { suf: 'sb', aid: manorA, lx: slimPairShiftX * 0.5, lz: 0.0 },
        ]) {
          const [wx, wz] = localToWorldXZ(gx, gz, yaw, cs2.lx, cs2.lz);
          if (idx.tryAddBuilding({
            prefix: 'pock',
            assetId: cs2.aid,
            district: slab.district,
            lotId: `${blockId}_${cs2.suf}`,
            posM: [wx, slab.y, wz],
            yawDeg: yaw,
            role: 'residential_rowhouse',
            facadeBindingLayer: fl,
          })) {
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
        const [tx, tz] = localToWorldXZ(gx, gz, yaw, -3.2, 4.6);
        idx.tryAddCoSeatedTreeAndCollar({
          prefix: 'pock',
          treeAssetId: resolvePaletteSlot(palette, 'prop', 'tree'),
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
