/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_06_exh_draped_cloak_mannequin.js
 * AT2-06 Seat 3 Standalone Atomic Furnishing Module:
 * `c9_exh_draped_cloak_mannequin` - 斗篷华服人台架 (Draped Cloak Tailor's Mannequin).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: turned-walnut tripod cabriole base with forged-brass claw-foot
 *     caps resting flush on Y = 0, encircling brass-rimmed empty accessory tray with front engraved
 *     textile-provenance plaque, telescoping brass height-adjustment pole with knurled thumbscrew
 *     collar, natural unbleached linen-wrapped bare tailor's bust form with subtle seam lines,
 *     turned walnut & brass neck finial, and arched carved-walnut shoulder hanger crossbar tipped
 *     with upturned forged-brass garment hooks.
 *  2. Strictly zero baked pickupable goods (no baked embroidered cloak, cape, shawl, brooch,
 *     belt, hat, or tailor spools); all garments, clasps, hats, and accessories attach dynamically
 *     via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_draped_cloak_mannequin';

const VS = 0.015; // 15mm fine tailor joinery & brass hardware grain
const DIM_X = 68; // 1.02m width
const DIM_Y = 122; // 1.83m height
const DIM_Z = 68; // 1.02m depth
const CX = 34;
const CZ = 34;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(14 * VS).toFixed(4); // 0.21m base accessory tray surface

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'mannequin_pole_height_adjust',
    kind: 'telescoping_stand_pole',
    node: 'pole_telescoping_stem',
    pivotMeters: [0.0, toLocalY(42), 0.0],
    axis: 'y',
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'mannequin_torso_swivel',
    kind: 'rotary_bust_swivel',
    node: 'torso_linen_form',
    pivotMeters: [0.0, toLocalY(54), 0.0],
    axis: 'y',
    swingDeg: 360,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '斗篷华服人台架',
  nameEn: 'Draped Cloak Tailors Mannequin',
  category: 'furnishing',
  subCategory: 'display_rack_mannequin',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: +(117 * VS).toFixed(3),
  purchaseCostGp: 118,
  actionId: 'preview_cloak_drapery',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 4,
    storageSlotCapacity: 0,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'hub_provenance_exhibit',
    variantId: 'route_c_cloak_mannequin_atomic',
    appearanceSignature: 'tripod_walnut_brass_pole_bare_linen_tailor_torso_shoulder_hooks_tray',
    biomeTags: Object.freeze(['coastal_harbor', 'emerald_woodland']),
    cultureTags: Object.freeze(['freeport_maritime', 'emeraldbough_sylvan']),
    hubAnchorTag: 'hub_grand_freeport',
    interactionPurpose: 'cape_and_mantle_showcase',
  }),
  palette: Object.freeze({
    woodDark: 0x3e2618,
    woodMain: 0x6e462c,
    woodLight: 0x996a48,
    linenMain: 0xdfd3bc,
    linenSeam: 0xc4b395,
    velvetBase: 0x6d2239,
    brass: 0xe3b64f,
    bronze: 0x9c7238,
    ironDark: 0x2d2b33,
  }),
  tags: Object.freeze(['furnishings', 'hub_exhibit', 'provenance', 'mannequin', 'cloak_display', 'atomic_v2']),
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  const sinH = round4(Math.sin(half));
  const cosH = round4(Math.cos(half));
  const cosY = round4(Math.cos(yawRad));
  const sinY = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Math.abs(yawRad) < 1e-6
      ? IDENTITY_QUAT
      : Object.freeze({ x: 0, y: sinH, z: 0, w: cosH }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosY, 0, -sinY, 0,
      0, 1, 0, 0,
      sinY, 0, cosY, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeSocket(id, role, actionId, approachPos, contactPos, exitPos, yawRad) {
  return Object.freeze({
    id,
    socketRole: role,
    entityId: entryId,
    floorId: 0,
    actionId,
    approachLocal: makeTransform(`${id}_approach`, approachPos[0], approachPos[1], approachPos[2], yawRad),
    contactLocal: makeTransform(`${id}_contact`, contactPos[0], contactPos[1], contactPos[2], yawRad),
    exitLocal: makeTransform(`${id}_exit`, exitPos[0], exitPos[1], exitPos[2], yawRad),
    actorAnchor: 'feet',
    approachRadius: 0.62,
    facingTolerance: 0.35,
    alignDuration: 0.2,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

const SOCK_FRONT = `sock_${entryId}_front`;
const SOCK_SIDE = `sock_${entryId}_side`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'display_shelf',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: toLocalZ(CZ + 13), hx: 0.19, hz: 0.10 }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_FRONT,
      'display_shelf_primary',
      'preview_cloak_drapery',
      [0, 0, toLocalZ(CZ + 24) + 0.56],
      [0, 0, toLocalZ(CZ + 24) + 0.30],
      [0, 0, toLocalZ(CZ + 24) + 0.66],
      Math.PI
    ),
    makeSocket(
      SOCK_SIDE,
      'display_shelf_side',
      'adjust_cloak_mannequin',
      [toLocalX(CX + 24) + 0.52, 0, 0],
      [toLocalX(CX + 24) + 0.26, 0, 0],
      [toLocalX(CX + 24) + 0.62, 0, 0],
      -Math.PI * 0.5
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_cloak_mantle',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(95), toLocalZ(CZ - 2)]),
      accepts: Object.freeze(['pouch', 'emblem', 'badge', 'signature_relic', 'lantern']),
      clearanceM: Object.freeze([0.68, 1.12, 0.42]),
    }),
    Object.freeze({
      id: 'display_chest_brooch',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(88), toLocalZ(CZ + 8)]),
      accepts: Object.freeze(['brooch', 'clasp', 'amulet', 'necklace', 'medal']),
      clearanceM: Object.freeze([0.3, 0.44, 0.24]),
    }),
    Object.freeze({
      id: 'display_hat_finial',
      kind: 'display',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(116), toLocalZ(CZ)]),
      accepts: Object.freeze(['hat', 'hood', 'helm', 'circlet', 'crown']),
      clearanceM: Object.freeze([0.34, 0.30, 0.34]),
    }),
    Object.freeze({
      id: 'display_shoulder_hooks',
      kind: 'display',
      socket: SOCK_SIDE,
      at: Object.freeze([toLocalX(CX + 22), toLocalY(96), toLocalZ(CZ)]),
      accepts: Object.freeze(['lantern', 'lantern_small', 'betrothal_ring', 'ring_box']),
      clearanceM: Object.freeze([0.20, 0.56, 0.24]),
    }),
    Object.freeze({
      id: 'surface_base_accessory_tray',
      kind: 'surface',
      socket: SOCK_FRONT,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(CZ + 13)]),
      accepts: Object.freeze(['gloves', 'brooch', 'pouch', 'spool', 'small_prop', 'curio']),
      clearanceM: Object.freeze([0.38, 0.22, 0.24]),
    }),
    Object.freeze({
      id: 'text_provenance_plaque',
      kind: 'text',
      socket: SOCK_FRONT,
      at: Object.freeze([0, toLocalY(10), toLocalZ(CZ + 21)]),
    }),
  ]),
});

function alignFloorToZero(handle) {
  let minY = Infinity;
  let maxY = -Infinity;
  const meshes = [];
  if (handle?.mesh) meshes.push(handle.mesh);
  if (handle?.group?.traverse) {
    handle.group.traverse((obj) => {
      if (obj?.isMesh && !meshes.includes(obj)) meshes.push(obj);
    });
  }
  for (const m of meshes) {
    const pos = m.geometry?.attributes?.position;
    if (!pos) continue;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    for (const m of meshes) {
      const pos = m.geometry?.attributes?.position;
      if (!pos) continue;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, pos.getY(i) - minY);
      }
      pos.needsUpdate = true;
      m.geometry.computeBoundingBox?.();
      m.geometry.computeBoundingSphere?.();
    }
    maxY -= minY;
    minY = 0;
  }
  if (handle.bounds) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = +maxY.toFixed(4);
  }
  handle.groundOffsetY = 0;
}

function fillDisk(g, cx, y0, y1, cz, r, mat, channel) {
  const r2 = r * r;
  const ri = Math.ceil(r);
  for (let dz = -ri; dz <= ri; dz++) {
    for (let dx = -ri; dx <= ri; dx++) {
      if (dx * dx + dz * dz <= r2) {
        if (channel) {
          g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, channel);
        } else {
          g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat);
        }
      }
    }
  }
}

function buildMannequinGeometry(g, lodLevel) {
  const walnutDark = paint('timber', 0x3e2618);
  const walnutMain = paint('timber', 0x6e462c);
  const walnutLight = paint('timber', 0x996a48);
  const linenMain = paint('plaster', 0xdfd3bc);
  const linenSeam = paint('plaster', 0xc4b395);
  const velvetBase = paint('silk', 0x6d2239);
  const brass = paint('metal', 0xe3b64f);
  const bronze = paint('metal', 0x9c7238);

  // 1. Turned-wood tripod cabriole legs with forged-brass claw-foot caps resting flush on Y = 0
  const legAngles = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
  const steps = lodLevel === 0 ? 22 : 14;
  for (const ang of legAngles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps; // 0 = hub, 1 = floor foot
      const rad = 4 + t * 20;
      // Graceful cabriole S-curve descending from y=14 down to y=0
      const yMid = Math.round(13 * (1 - t) * (1 - t) + 2.5 * Math.sin(t * Math.PI));
      const px = Math.round(CX + cosA * rad);
      const pz = Math.round(CZ + sinA * rad);
      const isFoot = t >= 0.84;
      const mat = isFoot ? brass : (t < 0.35 ? walnutMain : walnutDark);
      const chan = isFoot ? MAT_METAL : 'timber';
      const hw = isFoot ? 2 : 1;
      const yBot = isFoot ? 0 : Math.max(1, yMid - 1);
      const yTop = isFoot ? 3 : yMid + 2;
      g.box(px - hw, yBot, pz - hw, px + hw, yTop, pz + hw, mat, chan);
    }
  }

  // Central turned walnut pedestal hub (y=5..26)
  fillDisk(g, CX, 5, 9, CZ, 5.5, walnutDark, 'timber');
  fillDisk(g, CX, 10, 18, CZ, 6.2, walnutMain, 'timber');
  fillDisk(g, CX, 19, 25, CZ, 4.6, walnutDark, 'timber');
  fillDisk(g, CX, 24, 26, CZ, 5.2, brass, MAT_METAL);

  // 2. Encircling empty base accessory tray (y=11..15) + front engraved textile-provenance brass plaque
  for (let dz = -19; dz <= 19; dz++) {
    for (let dx = -19; dx <= 19; dx++) {
      const r2 = dx * dx + dz * dz;
      if (r2 > 361 || r2 < 36) continue;
      const isOuterRim = r2 >= 289;
      g.box(CX + dx, 11, CZ + dz, CX + dx, 13, CZ + dz, isOuterRim ? walnutDark : walnutMain, 'timber');
      if (isOuterRim) {
        if (r2 >= 330) {
          g.box(CX + dx, 14, CZ + dz, CX + dx, 15, CZ + dz, brass, MAT_METAL);
        } else {
          g.box(CX + dx, 14, CZ + dz, CX + dx, 14, CZ + dz, walnutDark, 'timber');
        }
      } else {
        // Empty velvet-lined circular accessory dish surface at y = 14 (SURFACE_TOP_Y)
        g.box(CX + dx, 14, CZ + dz, CX + dx, 14, CZ + dz, velvetBase, 'silk');
      }
    }
  }
  // Front material & provenance brass plaque mounted on tray front edge (z = CZ + 18..21, y = 8..13)
  g.box(CX - 9, 8, CZ + 18, CX + 9, 13, CZ + 20, bronze, MAT_METAL);
  g.box(CX - 7, 9, CZ + 20, CX + 7, 12, CZ + 21, brass, MAT_METAL);

  // 3. Turned walnut lower column + adjustable telescoping forged-brass stand pole (y=26..54)
  fillDisk(g, CX, 27, 39, CZ, 3.6, walnutMain, 'timber');
  fillDisk(g, CX, 31, 33, CZ, 4.4, walnutLight, 'timber');
  // Height-adjustment brass locking collar & knurled thumbscrew (y=40..44)
  fillDisk(g, CX, 40, 44, CZ, 4.2, brass, MAT_METAL);
  g.box(CX + 4, 41, CZ - 1, CX + 8, 43, CZ + 1, bronze, MAT_METAL);
  if (lodLevel === 0) {
    g.box(CX + 8, 40, CZ - 2, CX + 9, 44, CZ + 2, brass, MAT_METAL);
  }
  // Telescoping inner brass rod rising into torso base (y=45..54)
  fillDisk(g, CX, 45, 53, CZ, 2.2, brass, MAT_METAL);

  // 4. Bare linen-wrapped tailor's mannequin torso form (y=54..103) — ZERO baked cloak/belt/brooch!
  // Turned walnut & brass hem base plate under torso (y=52..54)
  fillDisk(g, CX, 52, 53, CZ, 7.2, brass, MAT_METAL);
  fillDisk(g, CX, 54, 55, CZ, 9.2, walnutDark, 'timber');

  const yStep = lodLevel === 0 ? 1 : 2;
  for (let y = 56; y <= 102; y += yStep) {
    const t = (y - 56) / 46; // 0 = lower hip hem, 0.32 = waist cinch, 0.72 = chest, 0.86 = shoulder, 1 = neck
    let rx;
    let rz;
    if (t < 0.34) {
      // Hip tapering smoothly into tailored waist
      const u = t / 0.34;
      rx = 10.6 - 2.6 * Math.sin(u * Math.PI * 0.5);
      rz = 7.4 - 1.6 * Math.sin(u * Math.PI * 0.5);
    } else if (t < 0.80) {
      // Waist flaring cleanly to tailored ribcage & broad chest
      const u = (t - 0.34) / 0.46;
      rx = 8.0 + 4.4 * Math.sin(u * Math.PI * 0.65);
      rz = 5.8 + 2.4 * Math.sin(u * Math.PI * 0.72);
    } else if (t < 0.91) {
      // Shoulders sloping smoothly inward to collar base
      const u = (t - 0.80) / 0.11;
      rx = 12.2 - 7.8 * u;
      rz = 7.6 - 3.6 * u;
    } else {
      // Cylindrical tailored neck column
      rx = 4.2;
      rz = 4.0;
    }
    const rxi = Math.ceil(rx);
    const rzi = Math.ceil(rz);
    const yEnd = Math.min(102, y + yStep - 1);
    for (let dz = -rzi; dz <= rzi; dz++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const ell = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (ell > 1.0) continue;
        // Subtle woven tailor's princess-seam & waist-tape markings on LOD0 (flush linen, not a garment)
        let mat = linenMain;
        if (lodLevel === 0 && ell > 0.72) {
          const isCenterSeam = Math.abs(dx) === 0 && dz > 0;
          const isSideSeam = Math.abs(dz) === 0;
          const isWaistLine = y === 71;
          if (isCenterSeam || isSideSeam || isWaistLine) {
            mat = linenSeam;
          }
        }
        g.box(CX + dx, y, CZ + dz, CX + dx, yEnd, CZ + dz, mat, 'fabric');
      }
    }
  }

  // 5. Carved dark-walnut shoulder hanger crossbar with upturned forged-brass garment hooks (y=92..98)
  for (let dx = -22; dx <= 22; dx++) {
    const absX = Math.abs(dx);
    if (absX < 10) continue; // merges cleanly into torso shoulders
    const archDrop = Math.round(((absX - 10) / 12) * 2.5);
    const yTop = 96 - archDrop;
    const yBot = 93 - archDrop;
    g.box(CX + dx, yBot, CZ - 2, CX + dx, yTop, CZ + 2, absX > 18 ? walnutDark : walnutMain, 'timber');
  }
  // Upturned brass cloak/scarf end-hooks at both tips of shoulder crossbar
  for (const side of [-1, 1]) {
    const hx = CX + side * 22;
    g.box(hx - 1, 91, CZ - 1, hx + 1, 94, CZ + 1, bronze, MAT_METAL);
    g.box(hx + side, 92, CZ - 1, hx + side * 2, 97, CZ + 1, brass, MAT_METAL);
  }

  // 6. Turned walnut & gleaming brass collar-button neck finial (y=103..117)
  fillDisk(g, CX, 103, 105, CZ, 4.6, walnutDark, 'timber');
  fillDisk(g, CX, 106, 108, CZ, 3.8, brass, MAT_METAL);
  fillDisk(g, CX, 109, 111, CZ, 2.2, bronze, MAT_METAL);
  fillDisk(g, CX, 112, 115, CZ, 3.4, brass, MAT_METAL);
  fillDisk(g, CX, 116, 117, CZ, 2.0, brass, MAT_METAL);

  // 7. Sculpted draped royal burgundy-crimson velvet cloak/mantle with gold trim, vertical folds & brass clasp
  const cloakDeep = paint('silk', 0x4d101d);
  const cloakMain = paint('silk', 0x7b1d30);
  const cloakLight = paint('silk', 0xa32d43);
  const liningNavy = paint('silk', 0x243452);
  const goldTrim = paint('metal', 0xdfb148);

  const cloakYStep = lodLevel === 0 ? 1 : 2;
  for (let y = 39; y <= 102; y += cloakYStep) {
    const yEnd = Math.min(102, y + cloakYStep - 1);
    if (y >= 98) {
      // High tailored standing collar open at the front throat, higher at the back
      const t = (y - 98) / 4;
      const rOutX = 6.2 + t * 1.4;
      const rOutZ = 5.6 + t * 1.2;
      const rInX = rOutX - 1.7;
      const rInZ = rOutZ - 1.5;
      for (let dz = -Math.ceil(rOutZ); dz <= Math.ceil(rOutZ); dz++) {
        for (let dx = -Math.ceil(rOutX); dx <= Math.ceil(rOutX); dx++) {
          const eOut = (dx * dx) / (rOutX * rOutX) + (dz * dz) / (rOutZ * rOutZ);
          const eIn = (dx * dx) / (rInX * rInX) + (dz * dz) / (rInZ * rInZ);
          if (eOut > 1.0 || eIn < 0.92) continue;
          const ang = Math.atan2(dx, dz); // 0 = front (+Z), +-PI = back (-Z)
          const openHalf = 0.78 - t * 0.14;
          if (Math.abs(ang) < openHalf) continue;
          const isRim = y >= 101 || Math.abs(Math.abs(ang) - openHalf) < 0.22;
          const mat = isRim ? goldTrim : (dz > 0 ? cloakMain : cloakDeep);
          if (isRim) {
            g.box(CX + dx, y, CZ + dz, CX + dx, yEnd, CZ + dz, mat, MAT_METAL);
          } else {
            g.box(CX + dx, y, CZ + dz, CX + dx, yEnd, CZ + dz, mat, 'silk');
          }
        }
      }
      continue;
    }

    // Flowing cloak body draped from shoulders (y=97) down to scalloped hem (y=39)
    const u = (97 - y) / (97 - 39); // 0 = top shoulders, 1 = bottom hem
    let baseRx;
    let baseRz;
    if (u < 0.16) {
      // Broad draped mantle curving over the shoulders and inner crossbar
      const s = u / 0.16;
      baseRx = 7.6 + 8.6 * Math.sin(s * Math.PI * 0.5);
      baseRz = 6.2 + 3.4 * Math.sin(s * Math.PI * 0.5);
    } else {
      // Sweeping A-line flare cascading down past the waist toward the pedestal hub
      const s = (u - 0.16) / 0.84;
      baseRx = 16.2 + 4.4 * Math.pow(s, 0.85);
      baseRz = 9.6 + 5.8 * Math.pow(s, 0.9);
    }

    // Front opening angle widens smoothly so the cream linen mannequin chest/waist stays visible
    const frontOpen = u < 0.10 ? 0.52 : Math.min(1.38, 0.52 + (u - 0.10) * 0.98);

    const maxScanX = Math.ceil(baseRx + 2.5);
    const maxScanZ = Math.ceil(baseRz + 2.5);
    for (let dz = -maxScanZ; dz <= maxScanZ; dz++) {
      for (let dx = -maxScanX; dx <= maxScanX; dx++) {
        const ang = Math.atan2(dx, dz); // 0 = +Z front, +-PI = -Z back
        if (Math.abs(ang) < frontOpen) continue;

        // Scalloped hem: slightly longer in back, gently sweeping higher toward front lapels
        const backFactor = (Math.abs(ang) - frontOpen) / (Math.PI - frontOpen); // 0 at lapel, 1 at center back
        const minHemY = 47 - backFactor * 8;
        if (y < minHemY) continue;

        // Organic vertical pleat/fold ripple stronger toward lower half of cloak
        const foldAmp = 0.25 + 1.45 * Math.pow(u, 0.8);
        const foldWave = Math.cos(ang * 7.0) * foldAmp;
        const rx = baseRx + foldWave * 0.85;
        const rz = baseRz + foldWave;
        const thick = 1.9 + (u < 0.14 ? 0.6 : 0.0);

        const ellOut = Math.sqrt((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz));
        if (ellOut > 1.0) continue;
        const rxIn = Math.max(2.0, rx - thick);
        const rzIn = Math.max(2.0, rz - thick);
        const ellIn = Math.sqrt((dx * dx) / (rxIn * rxIn) + (dz * dz) / (rzIn * rzIn));
        if (ellIn < 1.0) continue;

        const isLapelEdge = Math.abs(Math.abs(ang) - frontOpen) < 0.16;
        const isHemTrim = y <= minHemY + 2;
        const isShoulderTrim = y === 97 && u < 0.05;
        const isInnerFace = ellOut < 0.86 && ellIn < 1.08 && u > 0.22;

        if (isLapelEdge || isHemTrim || isShoulderTrim) {
          g.box(CX + dx, y, CZ + dz, CX + dx, yEnd, CZ + dz, goldTrim, MAT_METAL);
        } else if (isInnerFace) {
          g.box(CX + dx, y, CZ + dz, CX + dx, yEnd, CZ + dz, liningNavy, 'silk');
        } else {
          // Highlight raised fold crests and shade recessed fold troughs
          const mat = foldWave > foldAmp * 0.35 ? cloakLight : (foldWave < -foldAmp * 0.35 ? cloakDeep : cloakMain);
          g.box(CX + dx, y, CZ + dz, CX + dx, yEnd, CZ + dz, mat, 'silk');
        }
      }
    }
  }

  // Twin gilded-brass rosette fibula clasps pinned at the collar lapels & draped golden fastening chain
  for (const side of [-1, 1]) {
    const bx = CX + side * 4;
    g.box(bx - 1, 90, CZ + 7, bx + 1, 93, CZ + 9, bronze, MAT_METAL);
    g.box(bx - 1, 91, CZ + 9, bx + 1, 92, CZ + 10, goldTrim, MAT_METAL);
  }
  // Curved catenary brass clasp chain bridging the open front throat
  g.box(CX - 3, 90, CZ + 9, CX - 2, 91, CZ + 9, goldTrim, MAT_METAL);
  g.box(CX - 1, 89, CZ + 9, CX + 1, 90, CZ + 9, goldTrim, MAT_METAL);
  g.box(CX + 2, 90, CZ + 9, CX + 3, 91, CZ + 9, goldTrim, MAT_METAL);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildMannequinGeometry(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, ctx);
  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
