/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/p5p_dwarven_boundary_cairn.js
 * Phase 5 (Wave P5B28) Pure-Hard-Voxel Prop Upgrade:
 * `c10_alp_dwarven_boundary_cairn` (古矮人界石 / Copperanvil Ancient Boundary Cairn).
 * Pack: `pack_c10_alpine_snow_and_highland_flora`.
 *
 * Pure deterministic hard-voxel alpine waystone monument. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_dwarven_boundary_cairn';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '古矮人界石',
    nameEn: 'Copperanvil Ancient Boundary Cairn',
    lore: '高寒古道边庄重厚重的铜砧古矮人几何叠石界碑，八角玄武岩垒石基坛配积雪、冻苔与青铜铆钉角铁，多层错缝花岗岩碑身四面深刻回纹与金蓝古符文，碑肩嵌避风青铜长明炭盆，雪帽碑顶立旋转矮人青铜指南风标。',
    category: 'prop',
    functionalSlotType: 'decor',
    interactionPurpose: 'mountain_pass_waystone',
    tags: Object.freeze(['alpine_flora', 'dwarven_cairn', 'boundary_stone', 'copperanvil', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 84; // 1.344m
const GRID_H = 128; // 2.048m
const GRID_D = 84; // 1.344m

// Exact main-grid occupied envelope: X in [10..73], Z in [10..73], Y >= 0
const ENV_X0 = 10;
const ENV_X1 = 73;
const ENV_Z0 = 10;
const ENV_Z1 = 73;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 42.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 42.0
const CX = 41.5;
const CZ = 41.5;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const VANE_NODE = 'dwarven_compass_vane';
const VANE_BASE_Y = 98;

const PAL = Object.freeze({
    // Basalt plinth & granite monolith stones
    basaltDeep: 0x262a30,
    basaltMid: 0x393f47,
    basaltLight: 0x4f5761,
    graniteDark: 0x5c646e,
    graniteMid: 0x76808c,
    graniteLight: 0x95a0ad,
    // Dwarven bronze, oxidized patina & forged iron
    bronzeDark: 0x6b4b22,
    bronzeMid: 0xa67832,
    bronzeBright: 0xdba94c,
    bronzePatina: 0x467a6d,
    ironDark: 0x22262e,
    ironMid: 0x3d4452,
    // Alpine snow, glacial ice & hardy frost moss/lichen
    snowBright: 0xf2f6fa,
    snowShade: 0xd4e0ec,
    snowIce: 0xa8c8e2,
    frostMoss: 0x3b5c42,
    lichenGold: 0x9c8b38,
    // Emissive ancient runes (gold + ice-azure) & eternal brazier coals
    runeAzure: 0x56dcff,
    runeGold: 0xffcf54,
    emberAmber: 0xffa638,
    emberCore: 0xffe896,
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
    shortName: 'dwarven_boundary_cairn',
    packId: 'pack_c10_alpine_snow_and_highland_flora',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'prop',
    functionalSlotType: 'decor',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.95,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    role: 'dwarven_boundary_cairn',
    functionalSlotType: 'decor',
    interactionPurpose: 'mountain_pass_waystone',
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_cairn_read_front',
            '古矮人界碑正面符文拓读位',
            [0, 0, 0.96],
            [0, wy(46), wz(58)],
            [0, 0, 1.14],
        ),
        makeSocket(
            'sock_cairn_brazier',
            '碑肩避风青铜长明炭盆取暖位',
            [0, 0, 0.92],
            [0, wy(71), wz(58)],
            [0, 0, 1.12],
        ),
        makeSocket(
            'sock_cairn_compass_vane',
            '碑顶矮人青铜指南风标观风位',
            [0.78, 0, 0.78],
            [0, wy(VANE_BASE_Y + 12), 0],
            [0.98, 0, 0.98],
            VANE_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: VANE_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.45,
        speed: 0.58,
        phase: 0,
        pivot: Object.freeze([0, wy(VANE_BASE_Y), 0]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'waystone_navigation_station',
            kind: 'station',
            domain: 'navigation',
            socket: 'sock_cairn_read_front',
            at: Object.freeze([0, wy(46), wz(58)]),
        }),
        Object.freeze({
            id: 'control_dwarven_compass_vane',
            kind: 'control',
            socket: 'sock_cairn_compass_vane',
            node: VANE_NODE,
            at: Object.freeze([0, wy(VANE_BASE_Y + 12), 0]),
        }),
        Object.freeze({
            id: 'light_cairn_eternal_brazier',
            kind: 'light',
            socket: 'sock_cairn_brazier',
            at: Object.freeze([0, wy(71), wz(58)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC PAINT & SCULPT HELPERS (USES g.dimX / g.dimY / g.dimZ)
// =============================================================================

const _paintCache = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _paintCache.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _paintCache.set(key, fn);
    }
    const c = fn(x, y, z);
    return c > 0 ? c : (hex || 0x111111);
}

function setVox(g, x, y, z, surface, hex, materialKey = 'stone') {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || yi < 0 || zi < 0 || xi >= g.dimX || yi >= g.dimY || zi >= g.dimZ) return;
    g.set(xi, yi, zi, evalPaint(surface, hex, xi, yi, zi), materialKey);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, hexOrFn, materialKey = 'stone') {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
    const isFn = typeof hexOrFn === 'function';
    for (let x = xa; x <= xb; x++) {
        for (let y = ya; y <= yb; y++) {
            for (let z = za; z <= zb; z++) {
                const hex = isFn ? hexOrFn(x, y, z) : hexOrFn;
                if (hex > 0) g.set(x, y, z, evalPaint(surface, hex, x, y, z), materialKey);
            }
        }
    }
}

function octDist(dx, dz) {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    return Math.max(ax, az, (ax + az) * 0.70710678);
}

function fillOctLayer(g, y, rOuter, rInner, cb) {
    const rCeil = Math.ceil(rOuter) + 1;
    const x0 = Math.max(ENV_X0, Math.floor(CX - rCeil));
    const x1 = Math.min(ENV_X1, Math.ceil(CX + rCeil));
    const z0 = Math.max(ENV_Z0, Math.floor(CZ - rCeil));
    const z1 = Math.min(ENV_Z1, Math.ceil(CZ + rCeil));
    for (let x = x0; x <= x1; x++) {
        const dx = x - CX;
        for (let z = z0; z <= z1; z++) {
            const dz = z - CZ;
            const od = octDist(dx, dz);
            if (od <= rOuter && od >= rInner) {
                const res = cb(x, y, z, dx, dz, od);
                if (res && res.hex > 0) {
                    setVox(g, x, y, z, res.surface || 'ashlar', res.hex, res.mat || 'stone');
                }
            }
        }
    }
}

// =============================================================================
// SUB-SCULPTORS: 4-SIDED RUNES & SHOULDER BRONZE ETERNAL BRAZIER
// =============================================================================

/**
 * Carve dwarven geometric fretwork & glowing gold-blue ancient runes on a cardinal face.
 * `fx, fz` is outward normal; `faceD` is distance from (CX, CZ) to the outer face.
 */
function sculptDwarvenRuneFace(g, fx, fz, faceD, y0, y1, halfW, runeVariant = 0) {
    const rx = -fz;
    const rz = fx;
    const putFace = (u, y, depthOffset, surface, hex, mat) => {
        const x = Math.round(CX + fx * (faceD + depthOffset) + rx * u);
        const z = Math.round(CZ + fz * (faceD + depthOffset) + rz * u);
        setVox(g, x, y, z, surface, hex, mat);
    };

    // Bronze geometric meander (回纹) border frame around the rune panel
    for (let y = y0; y <= y1; y++) {
        const isStep = (y - y0) % 4 === 0;
        putFace(-halfW, y, 0, 'metal', isStep ? PAL.bronzeBright : PAL.bronzeDark, 'metal');
        putFace(halfW, y, 0, 'metal', isStep ? PAL.bronzeBright : PAL.bronzeDark, 'metal');
        if (y === y0 || y === y1) {
            for (let u = -halfW; u <= halfW; u++) {
                putFace(u, y, 0, 'metal', (Math.abs(u) % 2 === 0) ? PAL.bronzeBright : PAL.bronzeMid, 'metal');
            }
        }
    }

    // Recessed dark basalt tablet backdrop behind the luminous runes
    for (let y = y0 + 1; y <= y1 - 1; y++) {
        for (let u = -halfW + 1; u <= halfW - 1; u++) {
            putFace(u, y, 0, 'ashlar', PAL.basaltDeep, 'stone');
        }
    }

    // Glowing gold-and-azure dwarven angular runes (`emissive_rune`, 2-voxel thick glyphs)
    const midY = Math.floor((y0 + y1) * 0.5);
    for (let y = y0 + 2; y <= y1 - 2; y++) {
        const dy = y - midY;
        const absDy = Math.abs(dy);
        // Central vertical spine
        putFace(0, y, 0, 'glaze', (absDy <= 2) ? PAL.runeGold : PAL.runeAzure, 'emissive_rune');
        // Angular diamond / chevron branches (classic dwarven runic geometry)
        const branchU = Math.min(halfW - 2, Math.abs((absDy % 5) - 2) + 1);
        if (absDy % 5 <= 3) {
            const runeCol = ((absDy + runeVariant) % 3 === 0) ? PAL.runeGold : PAL.runeAzure;
            putFace(-branchU, y, 0, 'glaze', runeCol, 'emissive_rune');
            putFace(branchU, y, 0, 'glaze', runeCol, 'emissive_rune');
        }
        // Horizontal crossbars at top/mid/bottom
        if (dy === 0 || absDy === Math.floor((y1 - y0) * 0.32)) {
            for (let u = -halfW + 2; u <= halfW - 2; u++) {
                putFace(u, y, 0, 'glaze', PAL.runeGold, 'emissive_rune');
            }
        }
    }
}

/**
 * Sculpt a wind-sheltered bronze eternal guide brazier / lamp on cairn shoulder (+Z or -Z).
 */
function sculptShoulderBrazier(g, fz) {
    const cx = Math.round(CX);
    const wallZ = Math.round(CZ + fz * 12.5);
    const cupZ = wallZ + fz * 4;

    // Stepped stone & bronze corbel bracket anchoring solidly into monolith (y = 63..67)
    for (let step = 0; step <= 4; step++) {
        const zEnd = wallZ + fz * (step + 1);
        const zMin = Math.min(wallZ - fz * 2, zEnd);
        const zMax = Math.max(wallZ - fz * 2, zEnd);
        paintBox(g, cx - 3, 63 + step, zMin, cx + 3, 63 + step, zMax, 'ashlar', step === 4 ? PAL.bronzeDark : PAL.basaltMid, step === 4 ? 'metal' : 'stone');
    }

    // Bronze brazier bowl (y = 68..70)
    paintBox(g, cx - 3, 68, cupZ - 3, cx + 3, 69, cupZ + 3, 'metal', PAL.bronzeDark, 'metal');
    paintBox(g, cx - 4, 70, cupZ - 4, cx + 4, 70, cupZ + 4, 'metal', PAL.bronzeMid, 'metal');

    // Glowing eternal forge-ember core (`emissive_glow`, 5x5x5 unobstructed from Front/Back/Sides!)
    for (let y = 70; y <= 74; y++) {
        const rad = y === 74 ? 1 : 2;
        for (let dx = -rad; dx <= rad; dx++) {
            for (let dz = -rad; dz <= rad; dz++) {
                const isCore = y >= 71 && y <= 73 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
                setVox(g, cx + dx, y, cupZ + dz, 'tile', isCore ? PAL.emberCore : PAL.emberAmber, 'emissive_glow');
            }
        }
    }

    // Four slender bronze wind-shield corner posts rising from brazier rim (y = 71..76)
    for (const ox of [-3, 3]) {
        for (const oz of [-3, 3]) {
            paintBox(g, cx + ox, 71, cupZ + oz, cx + ox, 76, cupZ + oz, 'metal', PAL.bronzeDark, 'metal');
        }
    }

    // Pitched bronze wind-hood roof tied back into granite monolith (y = 77..80)
    const hoodZMin = Math.min(wallZ - fz, cupZ - 4);
    const hoodZMax = Math.max(wallZ - fz, cupZ + 4);
    paintBox(g, cx - 4, 77, hoodZMin, cx + 4, 77, hoodZMax, 'metal', PAL.bronzeMid, 'metal');
    paintBox(g, cx - 3, 78, Math.min(wallZ, cupZ - 3), cx + 3, 78, Math.max(wallZ, cupZ + 3), 'metal', PAL.bronzePatina, 'metal');
    paintBox(g, cx - 2, 79, Math.min(wallZ, cupZ - 2), cx + 2, 79, Math.max(wallZ, cupZ + 2), 'plaster', PAL.snowBright, 'matte');
    paintBox(g, cx - 1, 80, cupZ - 1, cx + 1, 80, cupZ + 1, 'plaster', PAL.snowBright, 'matte');
}

// =============================================================================
// KINETIC CHILD GRID: ROTATING DWARVEN BRONZE COMPASS WIND-VANE
// =============================================================================

function buildDwarvenCompassVaneGrid() {
    const gw = 29;
    const gh = 24;
    const gd = 29;
    const cx = 14;
    const cz = 14;
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });

    // Central turned dwarven bronze spindle (y = 0..19)
    paintBox(g, cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, 'metal', PAL.bronzeDark, 'metal');
    paintBox(g, cx, 4, cz, cx, 19, cz, 'metal', PAL.bronzeMid, 'metal');

    // Octagonal bronze compass rose arms (N/S/E/W at y = 5..6) with tiny luminous rune tips
    for (let i = -8; i <= 8; i++) {
        setVox(g, cx + i, 5, cz, 'metal', PAL.bronzeDark, 'metal');
        setVox(g, cx, 5, cz + i, 'metal', PAL.bronzeDark, 'metal');
        if (Math.abs(i) <= 4) {
            setVox(g, cx + i, 6, cz, 'metal', PAL.bronzeMid, 'metal');
            setVox(g, cx, 6, cz + i, 'metal', PAL.bronzeMid, 'metal');
        }
    }
    // 4 cardinal compass tip diamonds
    for (const [ox, oz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) {
        setVox(g, cx + ox, 6, cz + oz, 'metal', PAL.bronzeBright, 'metal');
        setVox(g, cx + ox, 7, cz + oz, 'glaze', PAL.runeAzure, 'emissive_rune');
    }

    // Decorative bronze collar orb (y = 9..11)
    paintBox(g, cx - 1, 9, cz - 1, cx + 1, 11, cz + 1, 'metal', PAL.bronzeBright, 'metal');

    // Angular dwarven rune-axe & spearhead directional wind-vane shaft (y = 14..15, X = 2..26)
    paintBox(g, 3, 14, cz, 25, 15, cz, 'metal', PAL.bronzeMid, 'metal');
    // Faceted bronze spearhead pointing +X (X = 22..27)
    setVox(g, 26, 14, cz, 'metal', PAL.bronzeBright, 'metal');
    setVox(g, 27, 14, cz, 'metal', PAL.bronzeBright, 'metal');
    paintBox(g, 22, 13, cz, 24, 16, cz, 'metal', PAL.bronzeBright, 'metal');
    paintBox(g, 21, 12, cz, 22, 17, cz, 'metal', PAL.bronzeDark, 'metal');

    // Geometric dwarven double-bit axe wind-fin tail at -X (X = 2..8, y = 11..18)
    paintBox(g, 2, 11, cz, 7, 18, cz, 'metal', (x, y) => {
        if (x === 2 || y === 11 || y === 18) return PAL.bronzeBright;
        if (x === 4 && y >= 13 && y <= 16) return PAL.bronzePatina;
        return PAL.bronzeDark;
    }, 'metal');
    // Rune-lit heart inlaid in the wind-fin center
    paintBox(g, 4, 14, cz, 5, 15, cz, 'glaze', PAL.runeGold, 'emissive_rune');

    // Top geometric dwarven diamond finial (y = 18..23)
    paintBox(g, cx - 1, 18, cz - 1, cx + 1, 19, cz + 1, 'metal', PAL.bronzeDark, 'metal');
    paintBox(g, cx - 1, 20, cz, cx + 1, 21, cz, 'metal', PAL.bronzeBright, 'metal');
    paintBox(g, cx, 20, cz - 1, cx, 21, cz + 1, 'metal', PAL.bronzeBright, 'metal');
    setVox(g, cx, 22, cz, 'glaze', PAL.runeGold, 'emissive_rune');
    setVox(g, cx, 23, cz, 'metal', PAL.bronzeBright, 'metal');

    return g;
}

function attachCompassVaneChild(handle, nodeName, childGrid, posArr, pivotArr, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.36,
        metalness: 0.76,
        groundOffsetY: 0,
    });
    const childObj = childHandle.object3D;
    childObj.name = nodeName;
    childObj.isBone = true;
    childObj.position = new Vector3(posArr[0], posArr[1], posArr[2]);
    childObj.pivot = new Vector3(pivotArr[0], pivotArr[1], pivotArr[2]);
    childObj.rotation = new Euler(0, 0, 0);
    childObj.quaternion = new Quaternion();
    childObj.scale = new Vector3(1, 1, 1);

    if (Array.isArray(childObj.buffers)) {
        for (const buf of childObj.buffers) {
            if (buf && buf.materialKey) buf.name = buf.materialKey;
        }
    }

    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childObj);
    return childObj;
}

// =============================================================================
// MAIN STATIC GRID BUILDER (PURE DETERMINISTIC HARD VOXELS)
// =============================================================================

function buildDwarvenCairnGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. OCTAGONAL STEPPED BASALT PLINTH (y = 0..22) WITH BRONZE CLAMPS, SNOW & FROST MOSS
    for (let y = 0; y <= 22; y++) {
        let rOut = 31.5;
        if (y <= 6) rOut = 31.5;
        else if (y <= 15) rOut = 25.5;
        else if (y <= 19) rOut = 21.5;
        else rOut = 18.5;

        fillOctLayer(g, y, rOut, 0, (x, yy, z, dx, dz, od) => {
            // Bronze riveted corner straps on diagonal corners of tiers 1 & 2
            const ax = Math.abs(dx);
            const az = Math.abs(dz);
            const onDiagCorner = Math.abs(ax - az) <= 2.2 && od >= rOut - 1.6;
            if (onDiagCorner && ((yy >= 1 && yy <= 5) || (yy >= 8 && yy <= 14))) {
                const isRivet = yy % 2 === 0;
                return { surface: 'metal', hex: isRivet ? PAL.bronzeBright : PAL.bronzeDark, mat: 'metal' };
            }
            // Stepped snow ledges on horizontal transitions (y = 6, y = 15, y = 19)
            if ((yy === 6 && od >= 25.0) || (yy === 15 && od >= 21.0) || (yy === 19 && od >= 18.0)) {
                const drift = Math.sin(x * 0.25 + z * 0.19) > -0.35;
                if (drift) return { surface: 'plaster', hex: (x + z) % 3 === 0 ? PAL.snowShade : PAL.snowBright, mat: 'matte' };
            }
            // Hardy alpine frost-moss & golden lichen tucked near base crevices
            if (yy >= 1 && yy <= 4 && od >= rOut - 1.2 && ((x * 7 + z * 11 + yy * 3) % 19 === 0)) {
                return { surface: 'thatch', hex: ((x + z) % 2 === 0) ? PAL.frostMoss : PAL.lichenGold, mat: 'matte' };
            }
            // Alternating dressed basalt ashlar block courses
            const course = (Math.floor(yy / 3) + Math.floor((x + z) / 6)) % 3;
            const hex = course === 0 ? PAL.basaltDeep : (course === 1 ? PAL.basaltMid : PAL.basaltLight);
            return { surface: 'ashlar', hex, mat: 'stone' };
        });
    }

    // Thick sculpted snowdrifts piled atop Tier 1 & Tier 2 ledges (y = 7..8 and y = 16..17)
    for (const [sy, rMin, rMax] of [[7, 25.4, 30.8], [16, 21.4, 25.0]]) {
        fillOctLayer(g, sy, rMax, rMin, (x, yy, z) => {
            const wave = Math.sin(x * 0.22 - z * 0.18) + Math.cos(z * 0.27);
            if (wave < -0.25) return null;
            return { surface: 'plaster', hex: wave > 0.65 ? PAL.snowBright : PAL.snowShade, mat: 'matte' };
        });
        fillOctLayer(g, sy + 1, rMax - 1.2, rMin, (x, yy, z) => {
            const wave = Math.sin(x * 0.22 - z * 0.18) + Math.cos(z * 0.27);
            if (wave < 0.45) return null;
            return { surface: 'plaster', hex: PAL.snowBright, mat: 'matte' };
        });
    }

    // 2. MULTI-TIER STAGGERED-COURSE BLUE-GRAY GRANITE OBELISK SHAFT (y = 23..84)
    for (let y = 23; y <= 84; y++) {
        // Three monumental stepped granite tiers with bevelled shadow joints at y = 44 and y = 64
        let rOut = 16.5;
        if (y === 44 || y === 64) rOut = 13.5;
        else if (y > 64) rOut = 12.8;
        else if (y > 44) rOut = 14.6;

        fillOctLayer(g, y, rOut, 0, (x, yy, z, dx, dz, od) => {
            // Heavy forged-iron binding chain collar around base of monolith (y = 23..25)
            if (yy >= 23 && yy <= 25 && od >= rOut - 1.4) {
                const isLink = ((Math.round(dx) + Math.round(dz) + yy) % 2 === 0);
                return { surface: 'metal', hex: isLink ? PAL.ironMid : PAL.ironDark, mat: 'metal' };
            }
            // Bronze stepped geometric corner studs on bevelled chamfer edges
            const ax = Math.abs(dx);
            const az = Math.abs(dz);
            const isOctEdge = Math.abs(ax - az * 0.414) < 1.3 || Math.abs(az - ax * 0.414) < 1.3;
            if (isOctEdge && od >= rOut - 1.3 && (yy % 5 === 0 || yy === 43 || yy === 63)) {
                return { surface: 'metal', hex: PAL.bronzeMid, mat: 'metal' };
            }
            // Frost lichen accents on weathered granite seams
            if (od >= rOut - 1.1 && ((x * 5 + y * 7 + z * 3) % 37 === 0)) {
                return { surface: 'thatch', hex: PAL.lichenGold, mat: 'matte' };
            }
            const course = (Math.floor(yy / 4) + Math.floor((x - z + 84) / 7)) % 3;
            const hex = course === 0 ? PAL.graniteDark : (course === 1 ? PAL.graniteMid : PAL.graniteLight);
            return { surface: 'ashlar', hex, mat: 'stone' };
        });
    }

    // 3. FOUR-SIDED DEEPLY CARVED DWARVEN MEANDER & GLOWING GOLD-BLUE ANCIENT RUNES
    const cardinals = [
        [0, 1, 0],
        [0, -1, 1],
        [1, 0, 2],
        [-1, 0, 3],
    ];
    for (const [fx, fz, variant] of cardinals) {
        // Lower monolith rune panel (y = 27..42, faceD = 16.5)
        sculptDwarvenRuneFace(g, fx, fz, 16.5, 27, 42, 5, variant);
        // Middle monolith rune panel (y = 47..62, faceD = 14.6)
        sculptDwarvenRuneFace(g, fx, fz, 14.6, 47, 62, 4, variant + 1);
    }

    // 4. WIND-SHELTERED BRONZE ETERNAL BRAZIERS ON FRONT (+Z) & BACK (-Z) SHOULDERS
    sculptShoulderBrazier(g, 1);
    sculptShoulderBrazier(g, -1);

    // 5. OVERHANGING DWARVEN CAPSTONE CORNICE & THICK ALPINE SNOW CAP (y = 85..98)
    for (let y = 85; y <= 90; y++) {
        const rCap = y === 85 ? 14.2 : (y <= 87 ? 15.8 : 16.8);
        fillOctLayer(g, y, rCap, 0, (x, yy, z, dx, dz, od) => {
            // Carved geometric dentil blocks on cornice underside (y = 86)
            if (yy === 86 && od >= rCap - 1.4 && ((Math.round(dx) + Math.round(dz)) % 2 === 0)) {
                return { surface: 'metal', hex: PAL.bronzeDark, mat: 'metal' };
            }
            if (yy === 89 && od >= rCap - 1.4) {
                return { surface: 'metal', hex: PAL.bronzePatina, mat: 'metal' };
            }
            if (yy === 90 && od >= rCap - 1.3) {
                return { surface: 'metal', hex: PAL.bronzeBright, mat: 'metal' };
            }
            return { surface: 'ashlar', hex: yy >= 88 ? PAL.graniteLight : PAL.graniteDark, mat: 'stone' };
        });
    }

    // Thick wind-sculpted alpine snow cap mounded atop capstone (y = 91..96)
    for (let y = 91; y <= 96; y++) {
        const t = (y - 91) / 5;
        const rSnow = 16.4 - t * 8.5;
        fillOctLayer(g, y, rSnow, 0, (x, yy, z, dx, dz, od) => {
            const bump = Math.sin(dx * 0.35 + dz * 0.28) * 1.1;
            if (od > rSnow + bump) return null;
            const hex = (yy === 91 && od >= rSnow - 1.4)
                ? PAL.snowIce
                : (yy >= 94 ? PAL.snowBright : PAL.snowShade);
            return { surface: 'plaster', hex, mat: 'matte' };
        });
    }

    // Central octagonal bronze socket rising cleanly through snow cap to anchor the rotating vane (y = 91..98)
    for (let y = 91; y <= VANE_BASE_Y; y++) {
        const rSock = y <= 95 ? 5.0 : (y <= 97 ? 3.8 : 2.6);
        fillOctLayer(g, y, rSock, 0, (x, yy, z, dx, dz, od) => {
            const isRim = od >= rSock - 1.1;
            return {
                surface: 'metal',
                hex: yy === VANE_BASE_Y ? PAL.bronzeBright : (isRim ? PAL.bronzeMid : PAL.bronzeDark),
                mat: 'metal',
            };
        });
    }

    return g;
}

// =============================================================================
// EXPORTED BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildDwarvenCairnGrid();
    const vaneGrid = buildDwarvenCompassVaneGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(vaneGrid, VANE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.74,
        metalness: 0.32,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachCompassVaneChild(
        handle,
        VANE_NODE,
        vaneGrid,
        [0, wy(VANE_BASE_Y), 0],
        [0, wy(VANE_BASE_Y), 0],
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
