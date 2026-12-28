/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_wrought_shop_signpost.js
 * Phase 5 (Wave P5B27) Hub Plaza Social Life Furnishing Upgrade:
 * `c9_exh_wrought_shop_signpost` (铁艺商铺牌 / Wrought-Iron Custom Shop Signpost).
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

export const entryId = 'c9_exh_wrought_shop_signpost';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_exh_wrought_shop_signpost',
    name: '铁艺商铺牌',
    nameEn: 'Wrought-Iron Custom Shop Signpost',
    lore: '八角青石底座配雕花黑铁花槽并栽种金黄与玫红实体花簇，修长锻铁四棱立柱中段配营业中黄铜翻牌，顶起对称S形卷草横臂；臂下铁链垂挂蓝金镶边盾形双面木雕商铺招牌（正反雕金色天平与宝石徽记，随风微摆），横臂外端悬暖光黄铜琉璃街灯。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    actionId: 'inspect_shop_signpost',
    tags: Object.freeze(['furnishings', 'hub_plaza', 'decor', 'shop_signpost', 'wrought_iron']),
});

const VS = 0.020;
const GRID_W = 81;
const GRID_H = 136;
const GRID_D = 41;

// Exact occupied footprint envelope: X = 8..72 (1.30m), Z = 6..34 (0.58m)
const ENV_X0 = 8;
const ENV_X1 = 72;
const ENV_Z0 = 6;
const ENV_Z1 = 34;
const POST_X = 22;
const CZ = 20;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 40.5 -> wx(40) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 20.5 -> wz(20) === 0

// Wind-swaying double-sided shield shop sign suspended beneath the cantilever arm
const SIGN_X = 46;
const SIGN_Z = CZ;
const SIGN_PIVOT_Y = 113;
const SIGN_NODE = 'wrought_shop_hanging_sign';

const LANTERN_X = 68;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    bluestoneDark: 0x3b4857,
    bluestoneMid: 0x556678,
    bluestoneLight: 0x77899c,
    ironBlack: 0x1e2229,
    ironDark: 0x2c313b,
    ironMid: 0x454d5c,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf7d46c,
    signBlueDeep: 0x18345e,
    signBlueMid: 0x244e8c,
    signBlueLight: 0x3569b5,
    enamelGreen: 0x1c6b42,
    rubyGem: 0xd92638,
    emeraldGem: 0x24b35b,
    soilDark: 0x3b281c,
    leafDark: 0x1f5929,
    leafBright: 0x37853d,
    flowerGold: 0xf7c53b,
    flowerYellow: 0xffe066,
    flowerRose: 0xd92b6b,
    flowerPink: 0xf26398,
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
    shortName: 'wrought_shop_signpost',
    category: 'furnishing',
    functionalSlotType: 'decor',
    footprintW: 1,
    footprintD: 1,
    heightM: 2.66,
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.66, y: 0, z: -0.30 }),
        max: Object.freeze({ x: 0.66, y: 2.66, z: 0.30 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'shop_signpost',
    interactionType: 'inspect_shop_signpost',
    wallAffinity: false,
    surfaceTopY: wy(22),
    lightRadiusM: 5.5,
    supportRects: Object.freeze([
        Object.freeze({
            id: 'bluestone_planter_plinth',
            xMin: wx(POST_X - 13),
            xMax: wx(POST_X + 13),
            zMin: -0.26,
            zMax: 0.26,
            y: wy(7),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_signpost_front',
            'Inspect Shop Sign & Open Plaque',
            [0, 0, 0.78],
            [wx(POST_X + 8), wy(68), 0.14],
            [0, 0, 0.86]
        ),
        makeSocket(
            'sock_hanging_shop_sign',
            'Double-Sided Hanging Shop Sign',
            [wx(SIGN_X), 0, 0.74],
            [wx(SIGN_X), wy(96), 0.08],
            [wx(SIGN_X), 0, 0.82],
            SIGN_NODE
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: SIGN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitudeRad: 0.16,
        speedRadPerSec: 1.15,
        pivotLocal: Object.freeze({
            x: wx(SIGN_X),
            y: wy(SIGN_PIVOT_Y),
            z: wz(SIGN_Z),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_shop_signpost_read',
            kind: 'station',
            domain: 'commerce',
            socket: 'sock_signpost_front',
            at: Object.freeze([wx(POST_X + 8), wy(68), 0.14]),
        }),
        Object.freeze({
            id: 'control_hanging_shop_sign',
            kind: 'control',
            socket: 'sock_hanging_shop_sign',
            node: SIGN_NODE,
            at: Object.freeze([wx(SIGN_X), wy(SIGN_PIVOT_Y), wz(SIGN_Z)]),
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
    return 'timber';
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

// =============================================================================
// GEOMETRY BUILDERS
// =============================================================================

function buildBluestoneBaseAndFlowerPlanter(g, isLod1) {
    // 1. Octagonal Bluestone Plinth Base (POST_X = 22, CZ = 20, y = 0..7, X = 8..36, Z = 6..34)
    fillOctagonY(g, POST_X, CZ, 0, 5, 14.0, 'ashlar', PALETTE.bluestoneMid);
    fillOctagonY(g, POST_X, CZ, 6, 7, 13.5, 'ashlar', PALETTE.bluestoneLight);
    fillOctagonY(g, POST_X, CZ, 0, 1, 14.0, 'ashlar', PALETTE.bluestoneDark);

    // 2. Carved Black-Iron Octagonal Planter Box (y = 8..22, radius 11.2)
    fillOctagonY(g, POST_X, CZ, 8, 9, 11.6, 'metal', PALETTE.ironBlack, 'forged_metal');
    for (let y = 10; y <= 21; y++) {
        const r = 10.6 + ((y - 10) / 11) * 1.2;
        const ri = Math.ceil(r);
        const cut = r * 1.42;
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                if (Math.abs(dx) <= r && Math.abs(dz) <= r && Math.abs(dx) + Math.abs(dz) <= cut) {
                    const isWall = (Math.abs(dx) >= r - 1.5 || Math.abs(dz) >= r - 1.5 || Math.abs(dx) + Math.abs(dz) >= cut - 2.0);
                    if (isWall) {
                        const isRib = !isLod1 && (dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz));
                        setVox(g, POST_X + dx, y, CZ + dz, 'metal', isRib ? PALETTE.ironMid : PALETTE.ironBlack, 'forged_metal');
                    } else if (y >= 17) {
                        setVox(g, POST_X + dx, y, CZ + dz, 'plaster', PALETTE.soilDark);
                    } else {
                        setVox(g, POST_X + dx, y, CZ + dz, 'metal', PALETTE.ironDark, 'forged_metal');
                    }
                }
            }
        }
    }
    // Ornate brass-studded iron planter rim (y = 21..22)
    for (let dz = -12; dz <= 12; dz++) {
        for (let dx = -12; dx <= 12; dx++) {
            if (Math.abs(dx) <= 12 && Math.abs(dz) <= 12 && Math.abs(dx) + Math.abs(dz) <= 17.0) {
                const isRim = (Math.abs(dx) >= 10.5 || Math.abs(dz) >= 10.5 || Math.abs(dx) + Math.abs(dz) >= 15.2);
                if (isRim) {
                    const isStud = !isLod1 && ((dx + dz) % 4 === 0);
                    setVox(g, POST_X + dx, 22, CZ + dz, 'metal', isStud ? PALETTE.brassGold : PALETTE.ironMid, 'forged_metal');
                }
            }
        }
    }

    // 3. Pure-Voxel Lush Foliage & Blooming Golden + Magenta-Rose Flower Clusters (y = 22..28)
    for (let dz = -11; dz <= 11; dz++) {
        for (let dx = -11; dx <= 11; dx++) {
            const dist = Math.hypot(dx, dz);
            if (dist < 3.6 || dist > 11.4) continue;
            const moundH = 23 + Math.round(3.2 * Math.sin(((dist - 3.6) / 7.8) * Math.PI));
            for (let y = 22; y <= moundH; y++) {
                const hex = ((dx + dz + y) % 2 === 0) ? PALETTE.leafBright : PALETTE.leafDark;
                setVox(g, POST_X + dx, y, CZ + dz, 'plaster', hex);
            }
            // Trailing evergreen sprigs hanging over the planter rim (6-connected)
            if (!isLod1 && dist >= 10.2 && ((Math.abs(dx * 3 + dz * 5) % 5) === 0)) {
                setVox(g, POST_X + dx, 21, CZ + dz, 'plaster', PALETTE.leafDark);
                setVox(g, POST_X + dx, 20, CZ + dz, 'plaster', PALETTE.leafBright);
            }
        }
    }

    // Golden-yellow & magenta-rose flower clusters ringing the planter
    const flowerSpots = [
        [-7, -5, 27, PALETTE.flowerGold, PALETTE.flowerYellow],
        [7, -5, 27, PALETTE.flowerRose, PALETTE.flowerPink],
        [-7, 5, 27, PALETTE.flowerRose, PALETTE.flowerPink],
        [7, 5, 27, PALETTE.flowerGold, PALETTE.flowerYellow],
        [0, -8, 27, PALETTE.flowerGold, PALETTE.flowerYellow],
        [0, 8, 27, PALETTE.flowerRose, PALETTE.flowerPink],
        [-9, 0, 26, PALETTE.flowerRose, PALETTE.flowerPink],
        [9, 0, 26, PALETTE.flowerGold, PALETTE.flowerYellow],
        [-4, -7, 26, PALETTE.flowerPink, PALETTE.flowerRose],
        [4, 7, 26, PALETTE.flowerYellow, PALETTE.flowerGold],
    ];
    for (const [fx, fz, fy, hexA, hexB] of flowerSpots) {
        fillBox(g, POST_X + fx - 1, fy, CZ + fz - 1, POST_X + fx + 1, fy, CZ + fz + 1, 'plaster', hexA);
        setVox(g, POST_X + fx, fy + 1, CZ + fz, 'plaster', hexB);
    }
}

function buildIronColumnAndOpenPlaque(g, isLod1) {
    // 1. Central Square-Fluted Forged-Iron Column rising from planter core (y = 16..122)
    fillOctagonY(g, POST_X, CZ, 16, 25, 4.2, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillOctagonY(g, POST_X, CZ, 26, 28, 3.8, 'metal', PALETTE.brassDeep, 'forged_metal');

    for (let y = 29; y <= 118; y++) {
        const half = y < 60 ? 2 : 2;
        fillBox(g, POST_X - half, y, CZ - half, POST_X + half, y, CZ + half, 'metal', PALETTE.ironBlack, 'forged_metal');
        if (!isLod1) {
            setVox(g, POST_X - half, y, CZ - half, 'metal', PALETTE.ironMid, 'forged_metal');
            setVox(g, POST_X + half, y, CZ + half, 'metal', PALETTE.ironMid, 'forged_metal');
        }
    }
    // Decorative brass collars along column
    for (const cy of [42, 62, 76, 100, 114]) {
        fillBox(g, POST_X - 3, cy, CZ - 3, POST_X + 3, cy + 1, CZ + 3, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // Crown Spire Finial atop post (y = 119..132)
    fillBox(g, POST_X - 2, 119, CZ - 2, POST_X + 2, 121, CZ + 2, 'metal', PALETTE.ironDark, 'forged_metal');
    fillBox(g, POST_X - 1, 122, CZ - 1, POST_X + 1, 126, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, POST_X, 127, CZ, POST_X, 132, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
    // Fleur-de-lis side petals on spire
    fillBox(g, POST_X - 2, 125, CZ, POST_X + 2, 126, CZ, 'metal', PALETTE.brassGold, 'forged_metal');

    // 2. Mid-Post "OPEN" Brass Flip-Sign Plaque (X = 25..38, y = 64..73, Z = CZ-1..CZ+1)
    fillBox(g, POST_X + 2, 73, CZ, POST_X + 16, 73, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
    // Brass hanging rings
    setVox(g, POST_X + 5, 72, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(g, POST_X + 13, 72, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
    // Double-sided brass-framed emerald-enamel "OPEN" plaque (X = 26..37, y = 64..71)
    fillBox(g, POST_X + 4, 64, CZ - 1, POST_X + 15, 71, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, POST_X + 5, 65, CZ - 1, POST_X + 14, 70, CZ + 1, 'metal', PALETTE.enamelGreen, 'forged_metal');
    if (!isLod1) {
        // Crisp gold "OPEN" lettering strokes on both front and back faces
        for (const fz of [CZ - 1, CZ + 1]) {
            fillBox(g, POST_X + 6, 67, fz, POST_X + 8, 68, fz, 'metal', PALETTE.brassBright, 'forged_metal');
            fillBox(g, POST_X + 10, 67, fz, POST_X + 13, 68, fz, 'metal', PALETTE.brassBright, 'forged_metal');
        }
    }
}

function buildScrollworkCantileverArmAndLantern(g, isLod1) {
    // 1. Main Horizontal Wrought-Iron Cantilever Arm projecting right (X = 22..70, y = 115..117, Z = 19..21)
    fillBox(g, POST_X, 115, CZ - 1, 70, 117, CZ + 1, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillBox(g, POST_X + 2, 116, CZ - 1, 69, 116, CZ + 1, 'metal', PALETTE.ironMid, 'forged_metal');

    // Left Balancing Counter-Scroll behind post (X = 11..22, y = 110..121)
    fillBox(g, 11, 115, CZ - 1, POST_X, 117, CZ + 1, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillBox(g, 11, 112, CZ, 13, 115, CZ, 'metal', PALETTE.ironMid, 'forged_metal');
    fillBox(g, 13, 111, CZ, 16, 112, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, 15, 112, CZ, 16, 115, CZ, 'metal', PALETTE.ironBlack, 'forged_metal');

    // Upper S-Curved Scrollwork Crest atop Cantilever Arm (X = 24..64, y = 118..125)
    for (let x = 24; x <= 64; x++) {
        const t = (x - 24) / 40;
        const archY = 118 + Math.round(6 * Math.sin(t * Math.PI));
        fillBox(g, x, archY, CZ, x, archY + 1, CZ, 'metal', PALETTE.ironBlack, 'forged_metal');
        if (x % 10 === 4) {
            fillBox(g, x, 117, CZ, x, archY, CZ, 'metal', PALETTE.ironMid, 'forged_metal');
        }
    }
    // Central upper brass rosette finial above the sign
    fillBox(g, SIGN_X - 1, 123, CZ - 1, SIGN_X + 1, 125, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    setVox(g, SIGN_X, 126, CZ, 'metal', PALETTE.brassBright, 'forged_metal');

    // Lower Diagonal Scrollwork Brace from post (y = 100) to arm (X = 36, y = 115)
    for (let i = 0; i <= 14; i++) {
        const bx = POST_X + 2 + i;
        const by = 100 + Math.round(i * 1.05);
        fillBox(g, bx, by, CZ - 1, bx, by + 1, CZ + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    }
    // Decorative brass rosette inside lower bracket triangle
    fillBox(g, POST_X + 5, 108, CZ - 1, POST_X + 7, 110, CZ + 1, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, POST_X + 6, 105, CZ, POST_X + 6, 115, CZ, 'metal', PALETTE.ironBlack, 'forged_metal');

    // Twin Iron Hanging Loops beneath arm for kinetic double-sided shop sign (X = 37 & X = 55, y = 113..115)
    for (const hx of [SIGN_X - 9, SIGN_X + 9]) {
        fillBox(g, hx, 113, CZ, hx, 115, CZ, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 2. Outer-Tip Hanging Warm-Glow Brass & Glass Street Lantern (LANTERN_X = 68, y = 90..115)
    // Curled tip scroll at X = 68..71
    fillBox(g, 68, 113, CZ, 71, 117, CZ, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillBox(g, LANTERN_X, 111, CZ, LANTERN_X, 115, CZ, 'metal', PALETTE.brassGold, 'forged_metal');

    // Pagoda brass & iron lantern cap (y = 106..111)
    fillBox(g, LANTERN_X - 1, 110, CZ - 1, LANTERN_X + 1, 111, CZ + 1, 'metal', PALETTE.brassBright, 'forged_metal');
    fillOctagonY(g, LANTERN_X, CZ, 108, 109, 3.0, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillOctagonY(g, LANTERN_X, CZ, 106, 107, 4.2, 'metal', PALETTE.brassGold, 'forged_metal');

    // Four slender brass corner mullions (y = 95..105)
    for (const dx of [-3, 3]) {
        for (const dz of [-3, 3]) {
            fillBox(g, LANTERN_X + dx, 95, CZ + dz, LANTERN_X + dx, 105, CZ + dz, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Bright 5x9x5 warm-gold emissive lantern core (y = 96..104) visible front, back & sides!
    fillBox(g, LANTERN_X - 2, 96, CZ - 2, LANTERN_X + 2, 104, CZ + 2, 'plaster', PALETTE.amberGlow, 'emissive_glow');
    if (!isLod1) {
        fillBox(g, LANTERN_X - 1, 97, CZ - 1, LANTERN_X + 1, 103, CZ + 1, 'plaster', PALETTE.bulbCore, 'emissive_glow');
    }

    // Tapered brass lantern base & drop finial (y = 90..95)
    fillOctagonY(g, LANTERN_X, CZ, 94, 95, 3.8, 'metal', PALETTE.ironBlack, 'forged_metal');
    fillOctagonY(g, LANTERN_X, CZ, 92, 93, 2.4, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, LANTERN_X, 90, CZ, LANTERN_X, 91, CZ, 'metal', PALETTE.brassBright, 'forged_metal');
}

function buildHangingShopSignGrid() {
    // Centered odd grid: 29 x 33 x 5 (centerX = 14, centerZ = 2, top chain rings at y = 31..32)
    const sg = new VoxelCraftGrid(29, 33, 5, { voxelSizeMeters: VS });
    const C_X = 14;
    const C_Z = 2;

    // Twin vertical iron suspension chains at X = 5 (C_X - 9) and X = 23 (C_X + 9), y = 26..32
    fillBox(sg, C_X - 9, 26, C_Z, C_X - 9, 32, C_Z, 'metal', PALETTE.ironMid, 'forged_metal');
    fillBox(sg, C_X + 9, 26, C_Z, C_X + 9, 32, C_Z, 'metal', PALETTE.ironMid, 'forged_metal');
    setVox(sg, C_X - 9, 32, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');
    setVox(sg, C_X + 9, 32, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');

    // Ornate Shield-Shaped Double-Sided Blue & Gold Carved Shop Sign (y = 2..26)
    for (let y = 2; y <= 26; y++) {
        // Shield taper at bottom (y = 2..11), full scalloped width at upper body (y = 12..25)
        let halfW;
        if (y >= 26) {
            halfW = 11;
        } else if (y >= 12) {
            halfW = 13;
        } else {
            halfW = Math.max(1, Math.round(13 * ((y - 1) / 11)));
        }
        for (let dx = -halfW; dx <= halfW; dx++) {
            const x = C_X + dx;
            const isBorder = (Math.abs(dx) >= halfW - 1 || y <= 3 || y >= 25);
            if (isBorder) {
                fillBox(sg, x, y, C_Z - 1, x, y, C_Z + 1, 'metal', PALETTE.brassGold, 'forged_metal');
            } else {
                const blueHex = (Math.abs(dx) <= 8 && y >= 8 && y <= 22) ? PALETTE.signBlueMid : PALETTE.signBlueDeep;
                fillBox(sg, x, y, C_Z - 1, x, y, C_Z + 1, 'timber', blueHex);
            }
        }
    }
    // Bottom shield gold tip finial (y = 0..1)
    fillBox(sg, C_X, 0, C_Z, C_X, 1, C_Z, 'metal', PALETTE.brassBright, 'forged_metal');

    // Raised Double-Sided Merchant Emblem on BOTH Front (Z = 4) and Back (Z = 0):
    // Golden Balance Scale + Sparkling Ruby & Emerald Gems!
    for (const fz of [0, 4]) {
        // Central vertical golden scale pillar (y = 9..22)
        fillBox(sg, C_X, 9, fz, C_X, 22, fz, 'metal', PALETTE.brassBright, 'forged_metal');
        // Scale base pedestal (y = 8..9)
        fillBox(sg, C_X - 3, 8, fz, C_X + 3, 9, fz, 'metal', PALETTE.brassGold, 'forged_metal');
        // Horizontal golden balance beam (y = 20, X = C_X-7..C_X+7)
        fillBox(sg, C_X - 7, 20, fz, C_X + 7, 20, fz, 'metal', PALETTE.brassBright, 'forged_metal');
        // Left & right hanging scale chains + pans (y = 14..19)
        fillBox(sg, C_X - 7, 15, fz, C_X - 7, 19, fz, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(sg, C_X + 7, 15, fz, C_X + 7, 19, fz, 'metal', PALETTE.brassGold, 'forged_metal');
        fillBox(sg, C_X - 9, 14, fz, C_X - 5, 14, fz, 'metal', PALETTE.brassBright, 'forged_metal');
        fillBox(sg, C_X + 5, 14, fz, C_X + 9, 14, fz, 'metal', PALETTE.brassBright, 'forged_metal');
        // Sparkling Ruby gem on left pan & Emerald gem on right pan
        fillBox(sg, C_X - 8, 15, fz, C_X - 6, 16, fz, 'plaster', PALETTE.rubyGem);
        fillBox(sg, C_X + 6, 15, fz, C_X + 8, 16, fz, 'plaster', PALETTE.emeraldGem);
        // Top diamond jewel above scale fulcrum
        setVox(sg, C_X, 23, fz, 'plaster', PALETTE.rubyGem);
    }

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.64,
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
    buildBluestoneBaseAndFlowerPlanter(g, isLod1);
    buildIronColumnAndOpenPlaque(g, isLod1);
    buildScrollworkCantileverArmAndLantern(g, isLod1);

    const signGrid = buildHangingShopSignGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.68,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Wind-swaying double-sided shield shop sign hung directly under twin arm loops (ZERO double offset)
    attachKineticChild(
        handle,
        SIGN_NODE,
        signGrid,
        [wx(SIGN_X), wy(SIGN_PIVOT_Y), wz(SIGN_Z)],
        +(-32.0 * VS).toFixed(5),
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
