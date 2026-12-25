/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_castiron_promenade_lamp.js
 * Phase 5 (Wave P5B25) Hub Plaza Social Life Furnishing Upgrade:
 * `c9_exh_castiron_promenade_lamp` (巡街铸铁灯 / Cast-Iron Promenade Streetlamp).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

function _vec3(x = 0, y = 0, z = 0) {
  return { x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, clone() { return _vec3(this.x, this.y, this.z); } };
}
function _euler(x = 0, y = 0, z = 0, order = 'XYZ') {
  return { x, y, z, order, set(nx, ny, nz, no = this.order) { this.x = nx; this.y = ny; this.z = nz; this.order = no; return this; }, clone() { return _euler(this.x, this.y, this.z, this.order); } };
}
function _quat(x = 0, y = 0, z = 0, w = 1) {
  return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, clone() { return _quat(this.x, this.y, this.z, this.w); } };
}
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_castiron_promenade_lamp';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_castiron_promenade_lamp',
    name: '巡街铸铁灯',
    nameEn: 'Cast-Iron Promenade Streetlamp',
    lore: '八角花岗岩柱础上立黑漆铸铁古典双臂海滨大道街灯，凹槽柱身镶黄铜街区路标指牌并悬两只盛开实体红花的半圆铁艺花篮；顶部左右卷草双臂各承一盏六角黄铜琉璃风灯，柱顶设随风微摆的黄铜风向小铜标，入夜为石板步道洒下璀璨暖光。',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    actionId: 'toggle_promenade_streetlamp',
    tags: Object.freeze(['furnishings', 'hub_plaza', 'lighting', 'promenade_lamp', 'streetlamp']),
});

const VS = 0.022;
const GRID_W = 81;
const GRID_H = 148;
const GRID_D = 45;

// Exact symmetric footprint center: CX = 40, CZ = 22
const CX = 40;
const CZ = 22;
const OCC_MID_X = 40.5; // wx(40) === 0
const OCC_MID_Z = 22.5; // wz(22) === 0

// Oscillating crown brass weathervane atop the central spire
const VANE_PIVOT_Y = 128;
const VANE_NODE = 'promenade_brass_weathervane';

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    graniteDark: 0x4d525c,
    graniteMid: 0x707782,
    graniteLight: 0x989fa8,
    ironBlack: 0x1e2229,
    ironDark: 0x2c313b,
    ironMid: 0x434a57,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf7d46c,
    enamelNavy: 0x1b2f4a,
    soilDark: 0x3b281c,
    leafDark: 0x1f5929,
    leafBright: 0x37853d,
    flowerRed: 0xd92638,
    flowerPink: 0xf05d78,
    flowerGold: 0xf7c948,
    amberGlow: 0xffd066,
    bulbCore: 0xfff0ab,
});

function makeSocket(id, label, approach, contact, exit, part = null) {
    const base = {
        id,
        label,
        approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
    };
    if (part) base.part = part;
    return Object.freeze(base);
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
    id: entryId,
    shortName: 'castiron_promenade_lamp',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    footprintW: 1,
    footprintD: 1,
    heightM: 3.16,
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: 0, z: -0.28 }),
        max: Object.freeze({ x: 0.78, y: 3.16, z: 0.28 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'promenade_streetlamp',
    interactionType: 'toggle_promenade_streetlamp',
    wallAffinity: false,
    surfaceTopY: wy(7),
    lightRadiusM: 8.5,
    supportRects: Object.freeze([
        Object.freeze({
            id: 'granite_plinth_ledge',
            xMin: -0.26,
            xMax: 0.26,
            zMin: -0.26,
            zMax: 0.26,
            y: wy(8),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_lamp_switch_front',
            'Inspect Promenade Streetlamp',
            [0, 0, 0.78],
            [0, wy(52), 0.22],
            [0, 0, 0.86]
        ),
        makeSocket(
            'sock_weathervane_crown',
            'Crown Brass Weathervane',
            [0, 0, 0.78],
            [0, wy(VANE_PIVOT_Y), 0],
            [0, 0, 0.86],
            VANE_NODE
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: VANE_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitudeRad: 0.45,
        speedRadPerSec: 0.85,
        pivotLocal: Object.freeze({
            x: wx(CX),
            y: wy(VANE_PIVOT_Y),
            z: wz(CZ),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_promenade_lamp_post',
            kind: 'station',
            domain: 'civic',
            socket: 'sock_lamp_switch_front',
            at: Object.freeze([0, wy(52), 0.22]),
        }),
        Object.freeze({
            id: 'control_crown_weathervane',
            kind: 'control',
            socket: 'sock_weathervane_crown',
            node: VANE_NODE,
            at: Object.freeze([wx(CX), wy(VANE_PIVOT_Y), wz(CZ)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function resolveCanonicalMat(surface, mat) {
    if (mat && mat !== 'default') return mat;
    if (surface === 'metal') return 'forged_metal';
    if (surface === 'ashlar' || surface === 'plaster' || surface === 'timber' || surface === 'tile' || surface === 'stone' || surface === 'iron' || surface === 'brass' || surface === 'glass' || surface === 'foliage' || surface === 'soil') {
        return surface;
    }
    return 'iron';
}

function setVox(g, x, y, z, surface, hex, mat = null) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, paint(surface, hex)(ix, iy, iz), resolveCanonicalMat(surface, mat));
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
    const painter = paint(surface, hex);
    const resolvedMat = resolveCanonicalMat(surface, mat);
    const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const az = Math.max(0, Math.floor(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
            for (let x = ax; x <= bx; x++) {
                g.set(x, y, z, painter(x, y, z), resolvedMat);
            }
        }
    }
}

function fillOctagonY(g, cx, cz, y0, y1, r, surface, hex, mat = null) {
    const ri = Math.ceil(r);
    const cut = r * 1.42;
    const resolvedMat = resolveCanonicalMat(surface, mat);
    for (let y = y0; y <= y1; y++) {
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                if (Math.abs(dx) <= r && Math.abs(dz) <= r && Math.abs(dx) + Math.abs(dz) <= cut) {
                    setVox(g, cx + dx, y, cz + dz, surface, hex, resolvedMat);
                }
            }
        }
    }
}

function fillCylY(g, cx, cz, y0, y1, r, surface, hex, mat = null) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const resolvedMat = resolveCanonicalMat(surface, mat);
    for (let y = y0; y <= y1; y++) {
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                if (dx * dx + dz * dz <= r2) {
                    setVox(g, cx + dx, y, cz + dz, surface, hex, resolvedMat);
                }
            }
        }
    }
}

// =============================================================================
// GEOMETRY BUILDERS
// =============================================================================

function buildPlinthAndColumn(g, isLod1) {
    // 1. Stepped Octagonal Granite Plinth (y = 0..11)
    fillOctagonY(g, CX, CZ, 0, 5, 11.5, 'ashlar', PALETTE.graniteMid);
    fillOctagonY(g, CX, CZ, 6, 7, 11.5, 'ashlar', PALETTE.graniteLight);
    fillOctagonY(g, CX, CZ, 8, 10, 9.5, 'ashlar', PALETTE.graniteDark);
    fillOctagonY(g, CX, CZ, 11, 11, 9.0, 'ashlar', PALETTE.graniteLight);

    // Corner brass anchor studs on granite step (y = 8)
    for (const [dx, dz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
        setVox(g, CX + dx, 8, CZ + dz, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 2. Classical Cast-Iron Pedestal Drum (y = 12..34)
    fillOctagonY(g, CX, CZ, 12, 13, 7.6, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillOctagonY(g, CX, CZ, 14, 15, 7.0, 'metal', PALETTE.brassDeep, 'forged_metal');
    for (let y = 16; y <= 31; y++) {
        const t = (y - 16) / 15;
        const r = 6.6 - t * 2.2;
        const ri = Math.ceil(r);
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                const dist = Math.hypot(dx, dz);
                if (dist > r) continue;
                const ang = Math.atan2(dz, dx);
                const flute = !isLod1 && dist > r - 1.1 && Math.abs(Math.sin(ang * 4)) > 0.72;
                const hex = flute ? PALETTE.ironMid : PALETTE.ironBlack;
                setVox(g, CX + dx, y, CZ + dz, 'metal', hex, 'forged_metal');
            }
        }
    }
    fillCylY(g, CX, CZ, 23, 24, 5.8, 'metal', PALETTE.brassGold, 'forged_metal');
    fillCylY(g, CX, CZ, 32, 34, 4.8, 'metal', PALETTE.brassGold, 'forged_metal');

    // 3. Fluted Tapered Cast-Iron Main Column (y = 35..112)
    for (let y = 35; y <= 112; y++) {
        const t = (y - 35) / 77;
        const r = 3.5 - t * 0.9;
        const ri = Math.ceil(r);
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                const dist = Math.hypot(dx, dz);
                if (dist > r) continue;
                const isFlute = !isLod1 && (Math.abs(dx) === ri || Math.abs(dz) === ri);
                setVox(g, CX + dx, y, CZ + dz, 'metal', isFlute ? PALETTE.ironMid : PALETTE.ironDark, 'forged_metal');
            }
        }
    }

    // Decorative Brass Collars along column
    for (const cy of [58, 76, 84, 104, 111]) {
        fillCylY(g, CX, CZ, cy, cy + 1, 3.8, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 4. Central Crown Spire rising to weathervane pivot (y = 113..128)
    fillCylY(g, CX, CZ, 113, 115, 3.6, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillCylY(g, CX, CZ, 116, 118, 2.8, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillCylY(g, CX, CZ, 119, 124, 1.8, 'metal', PALETTE.ironDark, 'forged_metal');
    fillBox(g, CX - 1, 125, CZ - 1, CX + 1, 126, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, CX, 127, CZ, CX, 128, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
}

function buildDistrictSignposts(g, isLod1) {
    // Two directional brass-framed street signs mounted on the collar at y = 85..92
    // Sign 1: Pointing Front (+Z, Z = 25..39, y = 85..90)
    fillBox(g, CX - 1, 86, CZ + 3, CX + 1, 89, CZ + 14, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, CX - 1, 87, CZ + 4, CX + 1, 88, CZ + 13, 'metal', PALETTE.enamelNavy, 'forged_metal');
    // Arrow tip at Z = 37..39
    fillBox(g, CX, 86, CZ + 15, CX, 89, CZ + 15, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(g, CX, 87, CZ + 16, CX, 88, CZ + 17, 'metal', PALETTE.brassBright, 'forged_metal');
    if (!isLod1) {
        for (let z = CZ + 6; z <= CZ + 12; z += 2) {
            setVox(g, CX - 1, 87, z, 'metal', PALETTE.brassBright, 'forged_metal');
            setVox(g, CX + 1, 88, z, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }

    // Sign 2: Pointing Back (-Z, Z = 5..19, y = 89..94)
    fillBox(g, CX - 1, 90, CZ - 14, CX + 1, 93, CZ - 3, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, CX - 1, 91, CZ - 13, CX + 1, 92, CZ - 4, 'metal', PALETTE.enamelNavy, 'forged_metal');
    fillBox(g, CX, 90, CZ - 15, CX, 93, CZ - 15, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(g, CX, 91, CZ - 17, CX, 92, CZ - 16, 'metal', PALETTE.brassBright, 'forged_metal');
    if (!isLod1) {
        for (let z = CZ - 12; z <= CZ - 6; z += 2) {
            setVox(g, CX - 1, 91, z, 'metal', PALETTE.brassBright, 'forged_metal');
            setVox(g, CX + 1, 92, z, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }
}

function buildTwinFlowerBaskets(g, isLod1) {
    // Two semicircular wrought-iron hanging flower baskets on left (X = 28) & right (X = 52) at waist (y = 60..76)
    for (const dir of [-1, 1]) {
        const bx = CX + dir * 12;
        // Horizontal wrought-iron hanger arm from column (y = 75..76)
        const ax0 = Math.min(CX + dir * 3, bx);
        const ax1 = Math.max(CX + dir * 3, bx);
        fillBox(g, ax0, 75, CZ - 1, ax1, 76, CZ + 1, 'metal', PALETTE.ironBlack, 'forged_metal');
        // Curved scroll brace beneath arm
        for (let i = 1; i <= 6; i++) {
            const sx = CX + dir * (3 + i);
            const sy = 69 + Math.round(i * 0.9);
            setVox(g, sx, sy, CZ, 'metal', PALETTE.ironMid, 'forged_metal');
            setVox(g, sx, sy + 1, CZ, 'metal', PALETTE.ironBlack, 'forged_metal');
        }
        // Vertical iron hanger rod down to basket rim (y = 66..75)
        fillBox(g, bx, 66, CZ, bx, 75, CZ, 'metal', PALETTE.ironMid, 'forged_metal');
        setVox(g, bx, 76, CZ, 'metal', PALETTE.brassGold, 'forged_metal');

        // Semicircular iron basket bowl (y = 61..66, radius 5.2)
        for (let y = 61; y <= 66; y++) {
            const r = y === 61 ? 2.4 : (y === 62 ? 3.5 : (y === 63 ? 4.3 : 5.0));
            const ri = Math.ceil(r);
            for (let dz = -ri; dz <= ri; dz++) {
                for (let dx = -ri; dx <= ri; dx++) {
                    const dist = Math.hypot(dx, dz);
                    if (dist > r) continue;
                    const isRim = (y === 66 && dist >= r - 1.2);
                    const isCage = (dist >= r - 1.1 || y <= 62);
                    if (isRim) {
                        setVox(g, bx + dx, y, CZ + dz, 'metal', PALETTE.brassDeep, 'forged_metal');
                    } else if (isCage) {
                        setVox(g, bx + dx, y, CZ + dz, 'metal', PALETTE.ironBlack, 'forged_metal');
                    } else {
                        setVox(g, bx + dx, y, CZ + dz, 'plaster', PALETTE.soilDark);
                    }
                }
            }
        }

        // Pure-voxel sculpted evergreen leaves & blooming red/pink flowers crowning the basket (y = 66..71)
        for (let dz = -5; dz <= 5; dz++) {
            for (let dx = -5; dx <= 5; dx++) {
                const dist = Math.hypot(dx, dz);
                if (dist > 5.4) continue;
                const leafH = dist < 2.5 ? 69 : (dist < 4.2 ? 68 : 67);
                for (let y = 66; y <= leafH; y++) {
                    const isBright = ((dx + dz + y) % 2 === 0);
                    setVox(g, bx + dx, y, CZ + dz, 'plaster', isBright ? PALETTE.leafBright : PALETTE.leafDark);
                }
                // Trailing evergreen tendrils hanging 2 voxels over basket rim (6-connected)
                if (!isLod1 && dist >= 4.4 && (Math.abs(dx + dz) % 3 === 0)) {
                    setVox(g, bx + dx, 65, CZ + dz, 'plaster', PALETTE.leafDark);
                    setVox(g, bx + dx, 64, CZ + dz, 'plaster', PALETTE.leafBright);
                }
            }
        }

        // Vibrant red & rose-pink blossom clusters (y = 68..71)
        const blooms = [
            [0, 0, 70, PALETTE.flowerRed],
            [-2, -2, 69, PALETTE.flowerPink],
            [2, -2, 69, PALETTE.flowerRed],
            [-2, 2, 69, PALETTE.flowerRed],
            [2, 2, 69, PALETTE.flowerPink],
            [0, -3, 68, PALETTE.flowerRed],
            [0, 3, 68, PALETTE.flowerRed],
            [-3, 0, 68, PALETTE.flowerPink],
            [3, 0, 68, PALETTE.flowerRed],
        ];
        for (const [fx, fz, fy, fHex] of blooms) {
            fillBox(g, bx + fx - 1, fy, CZ + fz, bx + fx + 1, fy, CZ + fz, 'plaster', fHex);
            fillBox(g, bx + fx, fy, CZ + fz - 1, bx + fx, fy, CZ + fz + 1, 'plaster', fHex);
            setVox(g, bx + fx, fy + 1, CZ + fz, 'plaster', PALETTE.flowerGold);
        }
    }
}

function buildScrollworkArmsAndTwinLanterns(g, isLod1) {
    // Symmetric S-curved cast-iron scrollwork arms sweeping out to LX = 15 & RX = 65
    for (const dir of [-1, 1]) {
        const lanternX = CX + dir * 25; // 15 and 65

        // Main sweeping upper arm from column (X = CX + dir*3, y = 109) out to lantern calyx (X = lanternX, y = 109)
        for (let step = 3; step <= 25; step++) {
            const t = (step - 3) / 22;
            // Graceful S-arch dipping slightly then rising to cradle lantern
            const ay = Math.round(108 - 4 * Math.sin(t * Math.PI) + 2 * Math.sin(t * Math.PI * 2));
            const ax = CX + dir * step;
            fillBox(g, ax, ay - 1, CZ - 1, ax, ay + 1, CZ + 1, 'metal', PALETTE.ironBlack, 'forged_metal');
            if (!isLod1 && step % 4 === 0) {
                setVox(g, ax, ay + 1, CZ, 'metal', PALETTE.brassDeep, 'forged_metal');
            }
        }

        // Lower volute scrollwork brace connecting column (y = 97) to mid-arm (step = 15, y = 105)
        for (let step = 3; step <= 16; step++) {
            const t = (step - 3) / 13;
            const sy = Math.round(97 + 8 * Math.pow(t, 0.75));
            const sx = CX + dir * step;
            fillBox(g, sx, sy, CZ - 1, sx, sy + 1, CZ + 1, 'metal', PALETTE.ironMid, 'forged_metal');
        }
        // Decorative brass rosette boss inside the scroll triangle
        fillBox(g, CX + dir * 8, 102, CZ - 1, CX + dir * 10, 104, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        // Vertical tie strut inside scroll so rosette is 100% 6-connected
        fillBox(g, CX + dir * 9, 100, CZ, CX + dir * 9, 107, CZ, 'metal', PALETTE.ironBlack, 'forged_metal');

        // --- Hexagonal Brass & Glass Promenade Lantern atop lanternX (y = 108..135) ---
        // Flared brass calyx cup (y = 108..112)
        fillCylY(g, lanternX, CZ, 108, 109, 3.0, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillOctagonY(g, lanternX, CZ, 110, 111, 4.2, 'metal', PALETTE.brassGold, 'forged_metal');
        fillOctagonY(g, lanternX, CZ, 112, 113, 5.2, 'metal', PALETTE.ironBlack, 'forged_metal');

        // Six/four slender vertical brass mullions (y = 114..124) framing open radiant faces
        for (const dx of [-4, 4]) {
            for (const dz of [-4, 4]) {
                fillBox(g, lanternX + dx, 114, CZ + dz, lanternX + dx, 124, CZ + dz, 'metal', PALETTE.brassGold, 'forged_metal');
            }
        }
        // Upper lantern cornice rim
        fillOctagonY(g, lanternX, CZ, 124, 125, 6.2, 'metal', PALETTE.brassGold, 'forged_metal');

        // Large warm-gold emissive lantern glass core: 5x9x5 (y = 115..123), visible 360 degrees at night!
        fillBox(g, lanternX - 2, 115, CZ - 2, lanternX + 2, 123, CZ + 2, 'plaster', PALETTE.amberGlow, 'emissive_glow');
        if (!isLod1) {
            fillBox(g, lanternX - 1, 116, CZ - 1, lanternX + 1, 122, CZ + 1, 'plaster', PALETTE.bulbCore, 'emissive_glow');
        }

        // Stepped domed hexagonal iron & brass lantern roof (y = 126..132)
        fillOctagonY(g, lanternX, CZ, 126, 127, 5.4, 'metal', PALETTE.ironBlack, 'forged_metal');
        fillOctagonY(g, lanternX, CZ, 128, 129, 4.0, 'metal', PALETTE.ironDark, 'forged_metal');
        fillOctagonY(g, lanternX, CZ, 130, 131, 2.5, 'metal', PALETTE.brassDeep, 'forged_metal');
        fillBox(g, lanternX - 1, 132, CZ - 1, lanternX + 1, 133, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(g, lanternX, 134, CZ, lanternX, 135, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
    }
}

function buildWeathervaneGrid() {
    // Centered odd grid (19 x 15 x 7, center = 9, 3) for ZERO double offset
    const sg = new VoxelCraftGrid(19, 15, 7, { voxelSizeMeters: VS });
    const C_X = 9;
    const C_Z = 3;

    // Central rotating brass sleeve & finial spire (y = 0..14)
    fillBox(sg, C_X - 1, 0, C_Z - 1, C_X + 1, 3, C_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(sg, C_X, 4, C_Z, C_X, 13, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(sg, C_X, 14, C_Z, 'metal', PALETTE.brassGold, 'forged_metal');

    // Horizontal cardinal crossbar along Z (Z = 0..6, y = 4)
    fillBox(sg, C_X, 4, 0, C_X, 4, 6, 'metal', PALETTE.brassDeep, 'forged_metal');
    setVox(sg, C_X, 5, 0, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(sg, C_X, 5, 6, 'metal', PALETTE.brassBright, 'forged_metal');

    // Ornate Weathervane Arrow along X (X = 0..18, y = 8..9)
    fillBox(sg, 1, 8, C_Z, 17, 9, C_Z, 'metal', PALETTE.brassGold, 'forged_metal');
    // Left pointed arrowhead (X = 0..3)
    fillBox(sg, 2, 7, C_Z, 3, 10, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(sg, 1, 8, C_Z, 1, 9, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(sg, 0, 8, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');

    // Right decorative scrolled pennant fin (X = 13..18, y = 6..11)
    fillBox(sg, 14, 6, C_Z, 18, 11, C_Z, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillBox(sg, 14, 7, C_Z, 17, 10, C_Z, 'metal', PALETTE.brassGold, 'forged_metal');
    sg.clearBox(15, 8, C_Z, 16, 9, C_Z); // decorative pierced window
    setVox(sg, 18, 6, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(sg, 18, 11, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.34,
        metalness: 0.82,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        if (shiftY !== 0) {
            const pos = buf.positions;
            if (pos) {
                for (let i = 1; i < pos.length; i += 3) {
                    pos[i] += shiftY;
                }
            }
            if (buf.bounds?.min && buf.bounds?.max) {
                buf.bounds.min.y = +(buf.bounds.min.y + shiftY).toFixed(5);
                buf.bounds.max.y = +(buf.bounds.max.y + shiftY).toFixed(5);
            }
        }
        const key = buf.materialKey || nodeName;
        buf.materialKey = key;
        buf.name = key;
    }
    const [px, py, pz] = worldPivot;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: _vec3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: _euler(0, 0, 0),
        quaternion: _quat(0, 0, 0, 1),
        scale: _vec3(1, 1, 1),
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}

// =============================================================================
// MAIN BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id.length > 0 ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;
    const isLod1 = lodLevel >= 1;

    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    buildPlinthAndColumn(g, isLod1);
    buildDistrictSignposts(g, isLod1);
    buildTwinFlowerBaskets(g, isLod1);
    buildScrollworkArmsAndTwinLanterns(g, isLod1);

    const vaneGrid = buildWeathervaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.42,
        metalness: 0.72,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(
        handle,
        VANE_NODE,
        vaneGrid,
        [wx(CX), wy(VANE_PIVOT_Y), wz(CZ)],
        0,
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
