/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_echo_resonance_seal_pillar.js
 * Phase 4 (Wave P4B33) Building Upgrade:
 * `c9_dws_str_echo_resonance_seal_pillar` (回声共鸣封柱 / Echo-Resonance Hollow Seal Pillar Pavilion).
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`.
 *
 * Independent upgrade module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_echo_resonance_seal_pillar';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c9_dws_str_echo_resonance_seal_pillar',
    name: '回声共鸣封柱',
    nameEn: 'Echo-Resonance Hollow Seal Pillar',
    lore: '镇守隐藏阶梯口的空心多孔青灰音石方柱，以战锤或号角激发同频低鸣便能震落内部石销降下封门。',
    category: 'building',
    baseClass: 'LabyrinthInhabitedStructureBase',
    buildingRole: 'labyrinth_echo_seal_pillar',
    tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'acoustic_seal', 'resonance_pillar']),
});

const VS = 0.1;
const GRID_W = 104;
const GRID_H = 110;
const GRID_D = 104;

// Exact occupied footprint envelope: X = 10..93 (8.4m), Z = 10..93 (8.4m)
const ENV_X0 = 10;
const ENV_X1 = 93;
const ENV_Z0 = 10;
const ENV_Z1 = 93;
const BODY_X0 = 20;
const BODY_X1 = 83;
const BODY_Z0 = 20;
const BODY_Z1 = 83;
const GRADE = 0;
const FLOOR1 = 4;
const PLATE = 46;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 52.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number(((vy - GRADE) * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const LOWER_RING_NODE = 'echo_lower_resonator_ring';
const UPPER_RING_NODE = 'echo_upper_seal_ring';
const CROWN_ROTOR_NODE = 'echo_crown_tuning_rotor';

const PALETTE = Object.freeze({
    basaltDark: 0x262933,
    basaltMid: 0x3b404f,
    basaltLight: 0x586073,
    basaltJoint: 0x1d2029,
    slatePale: 0x8d96ab,
    slateIvory: 0xbac2d4,
    indigoSlateDark: 0x2a2f4d,
    indigoSlateMid: 0x3e4670,
    bronzeDark: 0x69502a,
    bronzeBright: 0xc99f4c,
    runeTeal: 0x3b7d8c,
    clothIndigo: 0x2f3b6e,
    clothViolet: 0x574182,
    lampEchoCyan: 0x6ce8ff,
    lampEchoViolet: 0x9b82ff,
    lampGold: 0xffd27a,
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
    shortName: 'echo_resonance_seal_pillar',
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
    minY: 0,
});

export const facadePlan = Object.freeze({
    a: BODY_X0,
    b: BODY_X1,
    c: BODY_Z0,
    d: BODY_Z1,
    grade: GRADE,
    plate: PLATE,
    voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([Number(((PLATE - FLOOR1) * VS).toFixed(4))]),
    door: Object.freeze({
        x: wx(51.5),
        y: wy(FLOOR1),
        z: wz(BODY_Z1),
        widthMeters: Number((22 * VS).toFixed(4)),
        heightMeters: Number((28 * VS).toFixed(4)),
    }),
    rooms: Object.freeze([
        Object.freeze({
            id: 'echo_resonance_seal_gallery',
            name: '回声共鸣封柱回廊',
            story: 1,
            floorY: wy(FLOOR1),
            bounds: Object.freeze({
                minX: wx(BODY_X0 + 4),
                maxX: wx(BODY_X1 - 4),
                minZ: wz(BODY_Z0 + 4),
                maxZ: wz(BODY_Z1 - 4),
            }),
        }),
    ]),
    furnitureZones: Object.freeze([]),
});

export const furnishingMeta = Object.freeze({
    category: 'labyrinth_echo_seal_pillar',
    interactionSockets: Object.freeze([
        makeSocket('sock_echo_portal', '南侧回声石拱正门', [wx(51.5), wy(FLOOR1), wz(90)], [wx(51.5), wy(FLOOR1), wz(83)], [wx(51.5), wy(FLOOR1), wz(75)]),
        makeSocket('sock_resonance_altar', '中轴青铜敲击共鸣祭台', [wx(51.5), wy(FLOOR1), wz(73)], [wx(51.5), wy(12), wz(67)], [wx(51.5), wy(FLOOR1), wz(76)]),
        makeSocket('sock_west_wave_pool', '西侧声波共鸣水池', [wx(14), wy(FLOOR1), wz(51.5)], [wx(17), wy(5.5), wz(51.5)], [wx(13), wy(FLOOR1), wz(54)]),
        makeSocket('sock_east_wave_pool', '东侧声波共鸣水池', [wx(89), wy(FLOOR1), wz(51.5)], [wx(86), wy(5.5), wz(51.5)], [wx(90), wy(FLOOR1), wz(54)]),
        makeSocket('sock_meditation_bench', '北廊音石静听长凳', [wx(51.5), wy(FLOOR1), wz(34)], [wx(51.5), wy(8), wz(29)], [wx(51.5), wy(FLOOR1), wz(36)]),
        makeSocket('sock_lower_ring', '下层青铜共鸣音环', [wx(51.5), wy(FLOOR1), wz(68)], [wx(51.5), wy(25), wz(51.5)], [wx(51.5), wy(FLOOR1), wz(71)], LOWER_RING_NODE),
        makeSocket('sock_upper_ring', '上层玄青悬浮符印环', [wx(51.5), wy(FLOOR1), wz(68)], [wx(51.5), wy(36), wz(51.5)], [wx(51.5), wy(FLOOR1), wz(71)], UPPER_RING_NODE),
        makeSocket('sock_crown_rotor', '穹顶音叉谐振转轮', [wx(51.5), wy(FLOOR1), wz(68)], [wx(51.5), wy(93), wz(51.5)], [wx(51.5), wy(FLOOR1), wz(71)], CROWN_ROTOR_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: LOWER_RING_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.55,
        pivot: Object.freeze([wx(51.5), wy(25), wz(51.5)]),
    }),
    Object.freeze({
        node: UPPER_RING_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: -0.82,
        pivot: Object.freeze([wx(51.5), wy(36), wz(51.5)]),
    }),
    Object.freeze({
        node: CROWN_ROTOR_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.42,
        speed: 1.35,
        pivot: Object.freeze([wx(51.5), wy(94), wz(51.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'door_echo_portal',
            kind: 'door',
            socket: 'sock_echo_portal',
            at: Object.freeze([wx(51.5), wy(16), wz(83)]),
        }),
        Object.freeze({
            id: 'station_resonance_altar',
            kind: 'station',
            domain: 'arcane',
            socket: 'sock_resonance_altar',
            at: Object.freeze([wx(51.5), wy(12), wz(67)]),
        }),
        Object.freeze({
            id: 'water_west_resonance_pool',
            kind: 'water',
            socket: 'sock_west_wave_pool',
            at: Object.freeze([wx(15), wy(4.5), wz(51.5)]),
        }),
        Object.freeze({
            id: 'water_east_resonance_pool',
            kind: 'water',
            socket: 'sock_east_wave_pool',
            at: Object.freeze([wx(88), wy(4.5), wz(51.5)]),
        }),
        Object.freeze({
            id: 'seat_meditation_bench',
            kind: 'seat',
            socket: 'sock_meditation_bench',
            at: Object.freeze([wx(51.5), wy(8), wz(29)]),
        }),
        Object.freeze({
            id: 'control_lower_ring',
            kind: 'control',
            socket: 'sock_lower_ring',
            node: LOWER_RING_NODE,
            at: Object.freeze([wx(51.5), wy(25), wz(51.5)]),
        }),
        Object.freeze({
            id: 'control_upper_ring',
            kind: 'control',
            socket: 'sock_upper_ring',
            node: UPPER_RING_NODE,
            at: Object.freeze([wx(51.5), wy(36), wz(51.5)]),
        }),
        Object.freeze({
            id: 'control_crown_rotor',
            kind: 'control',
            socket: 'sock_crown_rotor',
            node: CROWN_ROTOR_NODE,
            at: Object.freeze([wx(51.5), wy(94), wz(51.5)]),
        }),
    ]),
});

export const glassPanes = Object.freeze([
    // -Z Rear arched acoustic windows
    Object.freeze({ position: Object.freeze([wx(37), wy(25), wz(21.5)]), size: Object.freeze([1.0, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ce8ff, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([wx(66), wy(25), wz(21.5)]), size: Object.freeze([1.0, 1.5]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ce8ff, opacity: 0.44 }),
    // -X & +X Side acoustic reflector windows
    Object.freeze({ position: Object.freeze([wx(21.5), wy(25), wz(51.5)]), size: Object.freeze([1.6, 1.8]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([wx(81.5), wy(25), wz(51.5)]), size: Object.freeze([1.6, 1.8]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.42 }),
    // Upper oculus lantern clerestory panes (all 4 sides)
    Object.freeze({ position: Object.freeze([wx(51.5), wy(73), wz(66.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x6ce8ff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(51.5), wy(73), wz(36.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0x6ce8ff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(36.5), wy(73), wz(51.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([wx(66.5), wy(73), wz(51.5)]), size: Object.freeze([1.1, 0.9]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: 0x9b82ff, opacity: 0.5 }),
]);

export const clothParts = Object.freeze([
    // +Z Front flanking acoustic silk banners
    Object.freeze({ position: Object.freeze([wx(33), wy(31), wz(84.6)]), size: Object.freeze([0.75, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.clothIndigo, pin: 'top', amplitude: 0.07, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([wx(70), wy(31), wz(84.6)]), size: Object.freeze([0.75, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PALETTE.clothIndigo, pin: 'top', amplitude: 0.07, phase: 1.5 }),
    // -Z Rear acoustic silk banners
    Object.freeze({ position: Object.freeze([wx(51.5), wy(32), wz(18.6)]), size: Object.freeze([0.9, 1.8]), rotation: Object.freeze([0, Math.PI, 0]), tint: PALETTE.clothViolet, pin: 'top', amplitude: 0.07, phase: 2.3 }),
    // -X & +X Side acoustic resonance curtains
    Object.freeze({ position: Object.freeze([wx(18.6), wy(33), wz(34)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, -Math.PI / 2, 0]), tint: PALETTE.clothViolet, pin: 'top', amplitude: 0.06, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([wx(84.4), wy(33), wz(34)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.clothViolet, pin: 'top', amplitude: 0.06, phase: 2.9 }),
    Object.freeze({ position: Object.freeze([wx(84.4), wy(33), wz(69)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, Math.PI / 2, 0]), tint: PALETTE.clothIndigo, pin: 'top', amplitude: 0.06, phase: 3.4 }),
]);

export const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
        Object.freeze({
            id: 'west_resonance_pool',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(13) - 0.05).toFixed(4)), Number((wz(35) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(17) + 0.05).toFixed(4)), Number((wz(35) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(17) + 0.05).toFixed(4)), Number((wz(68) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(13) - 0.05).toFixed(4)), Number((wz(68) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.48,
            rimY: 0.65,
            waveM: 0.03,
        }),
        Object.freeze({
            id: 'east_resonance_pool',
            outlineXZ: Object.freeze([
                Object.freeze([Number((wx(86) - 0.05).toFixed(4)), Number((wz(35) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(90) + 0.05).toFixed(4)), Number((wz(35) - 0.05).toFixed(4))]),
                Object.freeze([Number((wx(90) + 0.05).toFixed(4)), Number((wz(68) + 0.05).toFixed(4))]),
                Object.freeze([Number((wx(86) - 0.05).toFixed(4)), Number((wz(68) + 0.05).toFixed(4))]),
            ]),
            bottomY: 0.2,
            levelY: 0.48,
            rimY: 0.65,
            waveM: 0.03,
        }),
    ]),
    flows: Object.freeze([
        Object.freeze({
            id: 'west_acoustic_spout_pour',
            kind: 'pour',
            source: Object.freeze([wx(17), wy(15.5), wz(51.5)]),
            receiver: 'west_resonance_pool',
            landingXZ: Object.freeze([wx(15), wz(51.5)]),
            widthM: 0.16,
        }),
        Object.freeze({
            id: 'east_acoustic_spout_pour',
            kind: 'pour',
            source: Object.freeze([wx(86), wy(15.5), wz(51.5)]),
            receiver: 'east_resonance_pool',
            landingXZ: Object.freeze([wx(88), wz(51.5)]),
            widthM: 0.16,
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function basaltTone(x, y, z) {
    const course = (y % 4) === 0;
    const joint = ((x + (Math.floor(y / 4) & 1) * 3 + z) % 7) === 0;
    if (course || joint) return PALETTE.basaltJoint;
    const n = hash3(x, y, z);
    if (n < 0.35) return PALETTE.basaltDark;
    if (n > 0.72) return PALETTE.basaltLight;
    return PALETTE.basaltMid;
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn, matKey = 'default') {
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof colorOrFn === 'function';
    for (let y = iy0; y <= iy1; y++) {
        for (let z = iz0; z <= iz1; z++) {
            for (let x = ix0; x <= ix1; x++) {
                const baseHex = isFn ? colorOrFn(x, y, z) : colorOrFn;
                const col = paint(surface, baseHex)(x, y, z);
                g.set(x, y, z, col, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    g.clearBox(
        Math.max(0, Math.floor(Math.min(x0, x1))),
        Math.max(0, Math.floor(Math.min(y0, y1))),
        Math.max(0, Math.floor(Math.min(z0, z1))),
        Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1))),
        Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1))),
        Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1))),
    );
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Multi-Tier Stepped Basalt Plinth (exact envelope X=10..93, Z=10..93, y=0..1)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 1, ENV_Z1, 'ashlar', basaltTone, 'default');
    // Raised pavilion floor terrace (X=18..85, Z=18..85, y=2..3)
    paintBox(g, 18, 2, 18, 85, 3, 85, 'ashlar', (x, y, z) => {
        if (y === 3 && ((x === 51 || x === 52 || z === 51 || z === 52) || (Math.abs(x - 51.5) + Math.abs(z - 51.5) < 20 && ((x + z) & 3) === 0))) {
            return PALETTE.slatePale;
        }
        return basaltTone(x, y, z);
    }, 'default');

    // Ceremonial +Z and -Z stepped approaches
    paintBox(g, 40, 2, 86, 63, 2, 91, 'ashlar', basaltTone, 'default');
    paintBox(g, 42, 3, 85, 61, 3, 88, 'ashlar', PALETTE.slatePale, 'default');
    paintBox(g, 44, 2, 12, 59, 2, 17, 'ashlar', basaltTone, 'default');

    // 2. Flanking Dry-Carved Acoustic Wave-Resonance Pools (West X=11..19, East X=84..92, Z=33..70, ZERO baked water)
    for (const [px0, px1] of [[11, 19], [84, 92]]) {
        paintBox(g, px0, 2, 33, px1, 5, 70, 'ashlar', (x, y, z) => (y === 5 ? PALETTE.slatePale : basaltTone(x, y, z)), 'default');
        clearBox(g, px0 + 2, 2, 35, px1 - 2, 5, 68);
    }

    // Four diagonal corner chime steles grounded on plinth corners (y=2..20)
    const steles = [
        [13, 89], [89, 89], [13, 13], [89, 13],
    ];
    for (const [sx, sz] of steles) {
        paintBox(g, sx - 2, 2, sz - 2, sx + 2, 6, sz + 2, 'ashlar', PALETTE.basaltDark, 'default');
        paintBox(g, sx - 1, 7, sz - 1, sx + 1, 16, sz + 1, 'ashlar', PALETTE.slatePale, 'default');
        paintBox(g, sx - 1, 13, sz - 1, sx, 14, sz, 'plaster', PALETTE.lampEchoCyan, 'emissive_rune');
        paintBox(g, sx - 1, 17, sz - 1, sx + 1, 18, sz + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 3. Four-Face Fluted Acoustic Reflector Pavilion Walls (BODY = 20..83, y = 4..45)
    paintBox(g, BODY_X0, 4, BODY_Z0, BODY_X1, 43, BODY_Z1, 'ashlar', (x, y, z) => {
        if (y === 16 || y === 34) return PALETTE.slatePale;
        return basaltTone(x, y, z);
    }, 'default');
    // Bronze cornice & eave band (y=44..45)
    paintBox(g, BODY_X0 - 1, 44, BODY_Z0 - 1, BODY_X1 + 1, 45, BODY_Z1 + 1, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, BODY_X0 - 1, 45, BODY_Z0 - 1, BODY_X1 + 1, 45, BODY_Z1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Hollow main pavilion interior gallery (y=4..45)
    clearBox(g, BODY_X0 + 4, 4, BODY_Z0 + 4, BODY_X1 - 4, 45, BODY_Z1 - 4);

    // 4 Corner Stepped Basalt & Bronze Buttress Piers
    const corners = [
        [18, 25, 78, 85],
        [78, 85, 78, 85],
        [18, 25, 18, 25],
        [78, 85, 18, 25],
    ];
    for (const [bx0, bx1, bz0, bz1] of corners) {
        paintBox(g, bx0, 4, bz0, bx1, 44, bz1, 'ashlar', basaltTone, 'default');
        paintBox(g, bx0 - 1, 15, bz0 - 1, bx1 + 1, 16, bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, bx0 - 1, 33, bz0 - 1, bx1 + 1, 34, bz1 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 4. +Z Grand Arched Ceremonial Portal (x=41..62, y=4..32, z=80..84)
    clearBox(g, 41, 4, 79, 62, 22, 85);
    for (let y = 23; y <= 33; y++) {
        const dy = y - 22;
        const span = Math.floor(Math.sqrt(Math.max(0, 11 * 11 - dy * dy)));
        if (span > 0) {
            clearBox(g, 52 - span, y, 79, 51 + span, y, 85);
        }
        const outerSpan = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dy * dy)));
        for (let sx = -outerSpan; sx <= outerSpan; sx++) {
            const r2 = sx * sx + dy * dy;
            if (r2 >= 11 * 11 && r2 <= 14 * 14) {
                const vx = 51 + sx;
                const isKey = Math.abs(sx) <= 2 && dy >= 10;
                const col = paint('ashlar', isKey ? PALETTE.bronzeBright : PALETTE.slatePale)(vx, y, 84);
                g.set(vx, y, 84, col, isKey ? 'forged_metal' : 'default');
            }
        }
    }
    // Portal flanking bronze sconces with glowing cyan resonance crystals (2x3x2 >= 2x2x2)
    for (const lx of [37, 64]) {
        paintBox(g, lx, 16, 83, lx + 2, 18, 86, 'metal', PALETTE.bronzeDark, 'forged_metal');
        paintBox(g, lx, 19, 84, lx + 2, 21, 86, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');
        paintBox(g, lx, 22, 84, lx + 2, 23, 86, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // 5. Rear (-Z) & Side (-X/+X) Arched Acoustic Windows + Water Spouts + Banner Crossbars
    // -Z Rear arched windows (x=32..42, 61..71, y=18..32)
    for (const [wx0, wx1] of [[32, 42], [61, 71]]) {
        clearBox(g, wx0, 18, 20, wx1, 32, 23);
        paintBox(g, wx0 - 1, 16, 19, wx1 + 1, 17, 21, 'ashlar', PALETTE.slatePale, 'default');
        paintBox(g, wx0 - 1, 33, 19, wx1 + 1, 34, 21, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }
    // -X West & +X East wide acoustic reflector windows (z=44..59, y=17..33)
    clearBox(g, 20, 17, 44, 23, 33, 59);
    paintBox(g, 19, 15, 43, 21, 16, 60, 'ashlar', PALETTE.slatePale, 'default');
    paintBox(g, 19, 34, 43, 21, 35, 60, 'metal', PALETTE.bronzeBright, 'forged_metal');
    clearBox(g, 80, 17, 44, 83, 33, 59);
    paintBox(g, 82, 15, 43, 84, 16, 60, 'ashlar', PALETTE.slatePale, 'default');
    paintBox(g, 82, 34, 43, 84, 35, 60, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Bronze water spouts on West & East walls feeding the flanking resonance pools (y=15..17, z=50..53)
    paintBox(g, 16, 15, 50, 20, 17, 53, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 83, 15, 50, 87, 17, 53, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // Banner crossbars on +Z, -Z, -X, +X
    paintBox(g, 29, 39, 83, 37, 40, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 66, 39, 83, 74, 40, 85, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 47, 40, 18, 56, 41, 20, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 18, 40, 30, 20, 41, 38, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 83, 40, 30, 85, 41, 38, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 83, 40, 65, 85, 41, 73, 'metal', PALETTE.bronzeBright, 'forged_metal');

    // 6. Central Openwork Hollow Echo-Resonance Seal Pillar (X=46..57, Z=46..57, y=4..68)
    // Stepped octagonal/square central plinth dais (y=4..7)
    paintBox(g, 42, 4, 42, 61, 6, 61, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 44, 7, 44, 59, 7, 59, 'metal', PALETTE.bronzeBright, 'forged_metal');
    // Hollow sound-stone square shaft (x=46..57, z=46..57, y=8..68)
    paintBox(g, 46, 8, 46, 57, 68, 57, 'ashlar', (x, y, z) => ((y % 8 === 0) ? PALETTE.slateIvory : PALETTE.basaltMid), 'default');
    // Hollow interior shaft with solid internal stone diaphragms every 16 voxels
    clearBox(g, 49, 9, 49, 54, 67, 54);
    for (const dy of [20, 36, 52]) {
        paintBox(g, 49, dy, 49, 54, dy + 1, 54, 'ashlar', PALETTE.basaltDark, 'default');
    }
    // Acoustic resonance sound-ports on all 4 pillar faces
    for (const py of [12, 28, 44]) {
        clearBox(g, 50, py, 46, 53, py + 6, 57);
        clearBox(g, 46, py, 50, 57, py + 6, 53);
    }
    // Glowing cyan-violet harmonic rune crystal column inside the hollow pillar (grounded on diaphragms)
    paintBox(g, 50, 8, 50, 53, 19, 53, 'plaster', PALETTE.lampEchoCyan, 'emissive_rune');
    paintBox(g, 50, 22, 50, 53, 35, 53, 'plaster', PALETTE.lampEchoViolet, 'emissive_rune');
    paintBox(g, 50, 38, 50, 53, 51, 53, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');

    // Interior Ceremonial Resonance Altar (+Z in front of pillar, x=47..56, z=65..70, y=4..12)
    paintBox(g, 47, 4, 65, 56, 10, 70, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 46, 11, 64, 57, 11, 71, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 50, 12, 67, 53, 13, 68, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');

    // Interior North Meditation Bench (-Z behind pillar, x=44..59, z=27..31, y=4..8)
    paintBox(g, 44, 4, 27, 47, 7, 31, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 56, 4, 27, 59, 7, 31, 'ashlar', PALETTE.basaltDark, 'default');
    paintBox(g, 43, 8, 27, 60, 8, 31, 'ashlar', PALETTE.slatePale, 'default');

    // 7. Multi-Tier Stepped Indigo-Slate Canopy Roof & Clerestory Oculus Lantern (y=46..106)
    // Stepped pyramid/hip dome roof (y=46..67, 2-voxel steps for crisp profile & lean vertex budget)
    for (let s = 0; s < 11; s++) {
        const y0 = 46 + s * 2;
        const inset = s * 2;
        const x0 = 19 + inset;
        const x1 = 84 - inset;
        const z0 = 19 + inset;
        const z1 = 84 - inset;
        if (x0 >= x1 || z0 >= z1) break;
        paintBox(g, x0, y0, z0, x1, y0 + 1, z1, 'tile', (px, py, pz) => {
            if (px === x0 || px === x1 || pz === z0 || pz === z1) return PALETTE.indigoSlateMid;
            return PALETTE.indigoSlateDark;
        }, 'default');
        // Bronze cardinal roof ribs
        paintBox(g, 51, y0, z0, 52, y0 + 1, z0 + 1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, 51, y0, z1 - 1, 52, y0 + 1, z1, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, x0, y0, 51, x0 + 1, y0 + 1, 52, 'metal', PALETTE.bronzeBright, 'forged_metal');
        paintBox(g, x1 - 1, y0, 51, x1, y0 + 1, 52, 'metal', PALETTE.bronzeBright, 'forged_metal');
    }

    // Upper Clerestory Oculus Drum (x=36..67, z=36..67, y=68..79)
    paintBox(g, 36, 68, 36, 67, 79, 67, 'ashlar', basaltTone, 'default');
    clearBox(g, 40, 69, 40, 63, 77, 63);
    // 4 Clerestory window openings (aligned with upper glassPanes)
    clearBox(g, 46, 70, 63, 57, 76, 67);
    clearBox(g, 46, 70, 36, 57, 76, 40);
    clearBox(g, 36, 70, 46, 40, 76, 57);
    clearBox(g, 63, 70, 46, 67, 76, 57);
    // Central glowing violet-cyan resonance lantern core grounded inside oculus drum (y=68..76)
    paintBox(g, 49, 68, 49, 54, 75, 54, 'plaster', PALETTE.lampEchoViolet, 'emissive_glow');

    // Upper Crown Tier & Monumental Bronze Tuning-Fork Spire (y=80..106)
    for (let s = 0; s < 5; s++) {
        const y0 = 80 + s * 2;
        const inset = s * 3;
        paintBox(g, 35 + inset, y0, 35 + inset, 68 - inset, y0 + 1, 68 - inset, 'tile', (s & 1) === 0 ? PALETTE.indigoSlateMid : PALETTE.indigoSlateDark, 'default');
    }
    // Bronze tuning-fork pedestal & twin prongs (y=90..106)
    paintBox(g, 47, 89, 47, 56, 91, 56, 'metal', PALETTE.bronzeDark, 'forged_metal');
    paintBox(g, 45, 92, 50, 58, 93, 53, 'metal', PALETTE.bronzeBright, 'forged_metal');
    // Left & right twin tuning-fork prongs rising to y=106
    paintBox(g, 45, 94, 50, 47, 106, 53, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 56, 94, 50, 58, 106, 53, 'metal', PALETTE.bronzeBright, 'forged_metal');
    // Central pedestal stem supporting CROWN_ROTOR_NODE
    paintBox(g, 51, 92, 51, 52, 94, 52, 'metal', PALETTE.bronzeDark, 'forged_metal');

    return g;
}

function buildResonatorRingGrid(radius, thickness, baseHex, glowHex) {
    const dim = (radius + 2) * 2;
    const g = new VoxelCraftGrid(dim, 4, dim, { voxelSizeMeters: VS });
    const c = (dim - 1) * 0.5;
    for (let z = 0; z < dim; z++) {
        for (let x = 0; x < dim; x++) {
            const r = Math.hypot(x - c, z - c);
            if (r >= radius - thickness && r <= radius + 0.4) {
                const isCardinal = Math.abs(x - c) <= 1.2 || Math.abs(z - c) <= 1.2;
                if (isCardinal) {
                    paintBox(g, x, 1, z, x, 2, z, 'plaster', glowHex, 'emissive_rune');
                } else {
                    paintBox(g, x, 1, z, x, 2, z, 'metal', baseHex, 'forged_metal');
                }
            }
        }
    }
    return g;
}

function buildCrownRotorGrid() {
    const g = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: VS });
    // Central glowing cyan acoustic crystal (4x4x4 >= 2x2x2)
    paintBox(g, 2, 2, 2, 5, 5, 5, 'plaster', PALETTE.lampEchoCyan, 'emissive_glow');
    // Equatorial bronze harmonic collar & 4 resonator fins
    paintBox(g, 1, 3, 3, 6, 4, 4, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 3, 3, 1, 4, 4, 6, 'metal', PALETTE.bronzeBright, 'forged_metal');
    paintBox(g, 3, 1, 3, 4, 6, 4, 'metal', PALETTE.bronzeDark, 'forged_metal');
    return g;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.42,
        metalness: 0.72,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        const pos = buf.positions;
        if (pos) {
            for (let i = 1; i < pos.length; i += 3) {
                pos[i] -= pivotLocalY;
            }
        }
        if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y - pivotLocalY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y - pivotLocalY).toFixed(5);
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
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([px, py, pz]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
    };
    parentHandle.object3D.children = parentHandle.object3D.children || [];
    parentHandle.object3D.children.push(childGroup);
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const lowerRingGrid = buildResonatorRingGrid(11, 2.0, PALETTE.bronzeBright, PALETTE.lampEchoCyan);
    const upperRingGrid = buildResonatorRingGrid(10, 2.0, PALETTE.indigoSlateMid, PALETTE.lampEchoViolet);
    const crownRotorGrid = buildCrownRotorGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(lowerRingGrid, LOWER_RING_NODE);
    effectiveCtx?.inspectGrid?.(upperRingGrid, UPPER_RING_NODE);
    effectiveCtx?.inspectGrid?.(crownRotorGrid, CROWN_ROTOR_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.76,
        metalness: 0.28,
        groundOffsetY: 0,
        facadePlan,
        interiorMeta,
        furnishingMeta,
        atomicSpec,
        glassPanes,
        clothParts,
        waterLayout,
        kineticParts,
    });

    // Pivot-centered kinetic attachments (ZERO double offset)
    attachKineticChild(handle, LOWER_RING_NODE, lowerRingGrid, [wx(51.5), wy(25), wz(51.5)], +(2.0 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, UPPER_RING_NODE, upperRingGrid, [wx(51.5), wy(36), wz(51.5)], +(2.0 * VS).toFixed(5), lodLevel);
    attachKineticChild(handle, CROWN_ROTOR_NODE, crownRotorGrid, [wx(51.5), wy(94), wz(51.5)], +(4.0 * VS).toFixed(5), lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
