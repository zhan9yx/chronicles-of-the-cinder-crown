/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/p5f_mother_of_pearl_inlay_bench.js
 * Phase 5 (Wave P5B13) Pure-Hard-Voxel Furnishing Upgrade:
 * `c4_pi_furn_mother_of_pearl_inlay_bench` (珍珠母贝与黑曜石镶嵌手工台 / Mother-of-Pearl and Obsidian Craft Inlay Workbench).
 * Pack: `pack_c4_culture_pelagic_coral_sanctuary_regatta`.
 *
 * Pure deterministic hard-voxel pelagic artisan inlay bench:
 * - Faceted volcanic obsidian pedestal feet grounded strictly at y = 0 supporting a driftwood teak workbench
 * - Central bevel-edged obsidian work slab with a half-finished iridescent mother-of-pearl starfish compass rose inlay
 * - Six-compartment sorted nacre chip tray, micro-chisel & caliper rack, and copper pine-resin glue pot over a spirit warmer
 * - Right-side brass arbor stand with kinetic rotating sandstone & brass polishing wheel (`mode: 'rotate', axis: [0,0,1]`)
 * - Sculpted spiral conch-shell soft-glow artisan desk lamp (`emissive_glow` + `emissive_rune`) visible from front, back, and side night angles
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_pi_furn_mother_of_pearl_inlay_bench';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c4_pi_furn_mother_of_pearl_inlay_bench',
    name: '珍珠母贝与黑曜石镶嵌手工台',
    nameEn: 'Mother-of-Pearl and Obsidian Craft Inlay Workbench',
    lore: '黑曜石脚座托起漂流柚木镶嵌手工台，台面平铺正在镶嵌虹彩珍珠母贝海星罗盘纹的黑曜石板坯，旁列贝片分格盘、微雕凿架、松香胶铜锅、黄铜打磨砂轮与海螺柔光台灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'workbench_anvil',
    interactionActionId: 'craft_shell_inlay_workbench',
    tags: Object.freeze(['culture_pelagic_regatta', 'furnishing', 'workbench_anvil', 'pearl_inlay_bench', 'obsidian_tools']),
});

const VS = 0.015;
const GRID_W = 108;
const GRID_H = 92;
const GRID_D = 56;

// Exact occupied footprint envelope: X = 6..101 (1.44m), Z = 6..49 (0.66m)
const ENV_X0 = 6;
const ENV_X1 = 101;
const ENV_Z0 = 6;
const ENV_Z1 = 49;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 54.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 28.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WHEEL_NODE = 'inlay_brass_grinding_wheel';

const PALETTE = Object.freeze({
    obsidianDeep: 0x11151d,
    obsidianMid: 0x1e2533,
    obsidianGloss: 0x323d52,
    teakDark: 0x4b3322,
    teakMid: 0x785438,
    teakSunlit: 0xa37854,
    driftwoodPale: 0xb59573,
    pearlIvory: 0xf0ede6,
    pearlRose: 0xe8c7d4,
    pearlAqua: 0x9fe3de,
    pearlViolet: 0xc6bae8,
    coralPink: 0xe37d6b,
    conchCream: 0xf2d9c2,
    brassDark: 0x7f5d24,
    brassMid: 0xc4953b,
    brassBright: 0xebd070,
    copperPot: 0xb85e36,
    resinAmber: 0xd68422,
    gritStone: 0x8d8b84,
    chiselSteel: 0xb0becf,
    conchWarmGlow: 0xffd078,
    conchCore: 0xfff5cc,
    nacreRuneAqua: 0x66f0e8,
    nacreRuneCore: 0xe0fffc,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_OBS_DEEP = paint('ashlar', PALETTE.obsidianDeep);
const P_OBS_MID = paint('ashlar', PALETTE.obsidianMid);
const P_OBS_GLOSS = paint('glaze', PALETTE.obsidianGloss);
const P_TEAK_DARK = paint('timber', PALETTE.teakDark);
const P_TEAK_MID = paint('timber', PALETTE.teakMid);
const P_TEAK_SUN = paint('timber', PALETTE.teakSunlit);
const P_DRIFTWOOD = paint('timber', PALETTE.driftwoodPale);
const P_PEARL_IVORY = paint('glaze', PALETTE.pearlIvory);
const P_PEARL_ROSE = paint('glaze', PALETTE.pearlRose);
const P_PEARL_AQUA = paint('glaze', PALETTE.pearlAqua);
const P_PEARL_VIOLET = paint('glaze', PALETTE.pearlViolet);
const P_CORAL = paint('ashlar', PALETTE.coralPink);
const P_CONCH = paint('plaster', PALETTE.conchCream);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_COPPER = paint('metal', PALETTE.copperPot);
const P_RESIN = paint('glaze', PALETTE.resinAmber);
const P_GRIT = paint('ashlar', PALETTE.gritStone);
const P_STEEL = paint('metal', PALETTE.chiselSteel);
const P_LAMP_WARM = paint('metal', PALETTE.conchWarmGlow);
const P_LAMP_CORE = paint('metal', PALETTE.conchCore);
const P_RUNE_AQUA = paint('glaze', PALETTE.nacreRuneAqua);
const P_RUNE_CORE = paint('glaze', PALETTE.nacreRuneCore);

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
    shortName: 'mother_of_pearl_inlay_bench',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['station', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.33 }),
        max: Object.freeze({ x: 0.72, y: 1.32, z: 0.33 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'mother_of_pearl_inlay_bench',
    functionalSlotType: 'workbench_anvil',
    interactionType: 'craft_shell_inlay_workbench',
    surfaceTopY: wy(49),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(50), z: wz(31), hx: 0.28, hz: 0.18 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_inlay_bench_artisan', '黑曜石母贝镶嵌操作位', [wx(50), 0, wz(56)], [wx(50), wy(50), wz(44)], [wx(50), 0, wz(62)]),
        makeSocket('sock_inlay_bench_slab', '黑曜石海星罗盘镶嵌板坯', [wx(50), 0, wz(54)], [wx(50), wy(52), wz(31)], [wx(50), 0, wz(60)]),
        makeSocket('sock_inlay_grinding_wheel', '右侧黄铜细砂打磨轮', [wx(90), 0, wz(56)], [wx(90), wy(60), wz(32)], [wx(90), 0, wz(62)], WHEEL_NODE),
        makeSocket('sock_inlay_conch_lamp', '海螺贝壳柔光匠人台灯', [wx(19), 0, wz(54)], [wx(19), wy(76), wz(21)], [wx(19), 0, wz(60)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WHEEL_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        speed: 3.2,
        pivot: Object.freeze([wx(90), wy(60), wz(29.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'pearl_inlay_station',
            kind: 'station',
            domain: 'jewelcraft',
            socket: 'sock_inlay_bench_artisan',
            at: Object.freeze([wx(50), wy(50), wz(31)]),
        }),
        Object.freeze({
            id: 'obsidian_inlay_surface',
            kind: 'surface',
            socket: 'sock_inlay_bench_slab',
            at: Object.freeze([wx(50), wy(52), wz(31)]),
            clearanceM: Object.freeze([0.54, 0.3, 0.36]),
            accepts: Object.freeze(['obsidian_slab', 'pearl_shell', 'inlay_amulet']),
        }),
        Object.freeze({
            id: 'control_grinding_wheel',
            kind: 'control',
            socket: 'sock_inlay_grinding_wheel',
            node: WHEEL_NODE,
            at: Object.freeze([wx(90), wy(60), wz(29.5)]),
        }),
        Object.freeze({
            id: 'light_conch_desk_lamp',
            kind: 'light',
            socket: 'sock_inlay_conch_lamp',
            at: Object.freeze([wx(19), wy(76), wz(21)]),
        }),
    ]),
});

function paintBox(g, x0, y0, z0, x1, y1, z1, painterOrHex, matKey = 'wood') {
    const fn = typeof painterOrHex === 'function' ? painterOrHex : null;
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.set(x, y, z, fn ? fn(x, y, z) : painterOrHex, matKey);
            }
        }
    }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
                g.clear(x, y, z);
            }
        }
    }
}

// =============================================================================
// KINETIC CHILD: BRASS-RIMMED SANDSTONE GRINDING WHEEL (mode: 'rotate', axis: [0,0,1])
// =============================================================================

function buildGrindingWheelGrid() {
    // 16x16x8 subgrid: fine coral-sandstone grinding wheel, brass flange hub, spokes, and forward crank handle
    const sx = 16;
    const sy = 16;
    const sz = 8;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const c = 7.5;

    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            const dx = x - c;
            const dy = y - c;
            const r = Math.hypot(dx, dy);
            // Outer fine grinding stone rim (z = 1..4)
            if (r >= 4.2 && r <= 7.4) {
                paintBox(sub, x, y, 1, x, y, 4, (r >= 6.8 ? P_PEARL_IVORY : P_GRIT), 'stone');
            }
            // Inner brass flange & spoked arbor plate (z = 1..4)
            if (r <= 4.3) {
                paintBox(sub, x, y, 1, x, y, 4, (r <= 2.1 ? P_BRASS_BRIGHT : P_BRASS_MID), 'metal');
            }
            // Central steel axle spanning z = 0..5
            if (r <= 1.4) {
                paintBox(sub, x, y, 0, x, y, 5, P_STEEL, 'metal');
            }
        }
    }
    // Compact brass crank arm & driftwood handle projecting forward (+Z: z = 5..7)
    paintBox(sub, 7, 7, 5, 11, 8, 5, P_BRASS_BRIGHT, 'metal');
    paintBox(sub, 11, 7, 5, 12, 8, 7, P_TEAK_SUN, 'wood');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.45,
        metalness: 0.52,
        groundOffsetY: 0,
    });
    const buffers = subHandle.object3D?.buffers ?? [];
    for (const buf of buffers) {
        buf.materialKey = nodeName;
        buf.name = nodeName;
    }
    const [px, py, pz] = worldPos;
    const childGroup = {
        isObject3D: true,
        isGroup: true,
        isBone: true,
        type: 'Group',
        name: nodeName,
        position: new Vector3(px, py, pz),
        pivot: Object.freeze([...pivotLocal]),
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(0, 0, 0, 1),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
        userData: Object.freeze({
            kineticNode: nodeName,
            localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
        }),
    };
    if (!Array.isArray(handle.object3D.children)) {
        handle.object3D.children = [];
    }
    handle.object3D.children.push(childGroup);
    handle.object3D.getObjectByName = (name) => {
        if (name === handle.object3D.name) return handle.object3D;
        return handle.object3D.children.find((c) => c && c.name === name) || null;
    };
}

function buildBaseGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // =========================================================================
    // 1. VOLCANIC OBSIDIAN PEDESTAL FEET & DRIFTWOOD TEAK BENCH FRAME (Y = 0..49)
    // =========================================================================
    // Four faceted obsidian corner footings touching full envelope (ENV_X0..ENV_X1, ENV_Z0..ENV_Z1)
    const feet = [
        [ENV_X0, ENV_Z0],
        [ENV_X1 - 7, ENV_Z0],
        [ENV_X0, ENV_Z1 - 7],
        [ENV_X1 - 7, ENV_Z1 - 7],
    ];
    for (const [fx, fz] of feet) {
        paintBox(g, fx, 0, fz, fx + 7, 5, fz + 7, P_OBS_DEEP, 'stone');
        paintBox(g, fx + 1, 6, fz + 1, fx + 6, 11, fz + 6, P_OBS_MID, 'stone');
        paintBox(g, fx + 1, 10, fz + 1, fx + 6, 11, fz + 6, P_BRASS_DARK, 'metal');
        // Driftwood teak corner leg rising from obsidian collar to tabletop (Y = 12..45)
        paintBox(g, fx + 2, 12, fz + 2, fx + 5, 45, fz + 5, P_TEAK_MID, 'wood');
        // Brass mortise collar at top of leg
        paintBox(g, fx + 1, 42, fz + 1, fx + 6, 44, fz + 6, P_BRASS_MID, 'metal');
    }
    // Lower obsidian & teak tie-stretchers connecting all 4 corner footings at Y = 0..3 and Y = 14..16
    paintBox(g, ENV_X0 + 2, 0, ENV_Z0 + 2, ENV_X0 + 5, 3, ENV_Z1 - 2, P_OBS_DEEP, 'stone');
    paintBox(g, ENV_X1 - 5, 0, ENV_Z0 + 2, ENV_X1 - 2, 3, ENV_Z1 - 2, P_OBS_DEEP, 'stone');
    paintBox(g, ENV_X0 + 6, 14, ENV_Z0 + 3, ENV_X1 - 6, 16, ENV_Z0 + 5, P_TEAK_DARK, 'wood');
    paintBox(g, ENV_X0 + 6, 14, ENV_Z1 - 5, ENV_X1 - 6, 16, ENV_Z1 - 3, P_TEAK_DARK, 'wood');

    // Lower driftwood teak storage shelf (X = 11..96, Z = 10..45, Y = 14..16)
    paintBox(g, 11, 14, 10, 96, 16, 45, P_TEAK_DARK, 'wood');
    // Raw mother-of-pearl shells, rough obsidian blocks & lacquer bowl resting on lower shelf
    paintBox(g, 16, 17, 16, 30, 22, 28, P_OBS_MID, 'stone');
    paintBox(g, 18, 23, 18, 28, 26, 26, P_OBS_GLOSS, 'stone');
    // Stacked raw nacre oyster shells (X = 40..62, Z = 18..36)
    for (let i = 0; i < 3; i++) {
        const sx = 42 + i * 7;
        paintBox(g, sx, 17, 20, sx + 5, 19, 32, P_DRIFTWOOD, 'stone');
        paintBox(g, sx + 1, 20, 21, sx + 4, 20, 31, i === 1 ? P_PEARL_AQUA : P_PEARL_IVORY, 'stone');
    }
    // Lacquer varnish bowl & wooden mallet on right side of lower shelf
    paintBox(g, 74, 17, 20, 86, 23, 32, P_TEAK_SUN, 'wood');
    clearBox(g, 76, 20, 22, 84, 23, 30);
    paintBox(g, 76, 19, 22, 84, 21, 30, P_CORAL, 'stone');

    // Upper bench apron & thick laminated driftwood teak tabletop (X = 7..100, Z = 7..48, Y = 45..49)
    paintBox(g, 9, 40, 9, 98, 45, 46, P_TEAK_DARK, 'wood');
    clearBox(g, 12, 40, 12, 95, 44, 43);
    // Brass wave-inlay trim on front apron
    paintBox(g, 16, 42, 46, 91, 43, 46, P_BRASS_MID, 'metal');
    paintBox(g, 48, 41, 46, 59, 44, 46, P_PEARL_AQUA, 'stone');

    // Tabletop planks (Y = 46..49) with brass perimeter corner guards
    paintBox(g, 7, 46, 7, 100, 49, 48, P_TEAK_MID, 'wood');
    for (const sz of [17, 28, 38]) {
        paintBox(g, 7, 49, sz, 100, 49, sz, P_TEAK_DARK, 'wood');
    }
    paintBox(g, 9, 49, 10, 98, 49, 15, P_TEAK_SUN, 'wood');
    for (const [cx, cz] of [[7, 7], [97, 7], [7, 45], [97, 45]]) {
        paintBox(g, cx, 46, cz, cx + 3, 49, cz + 3, P_BRASS_MID, 'metal');
    }

    // Rear raised driftwood backsplash gallery rail with inlaid pearl wave motif (X = 8..99, Z = 8..12, Y = 50..60)
    paintBox(g, 8, 50, 8, 99, 59, 11, P_TEAK_DARK, 'wood');
    paintBox(g, 8, 59, 8, 99, 60, 12, P_BRASS_DARK, 'metal');
    for (let x = 14; x <= 92; x += 6) {
        const wyOff = (x % 12 === 0) ? 55 : 53;
        paintBox(g, x, wyOff, 11, x + 2, wyOff + 1, 11, P_PEARL_IVORY, 'stone');
        paintBox(g, x, wyOff, 8, x + 2, wyOff + 1, 8, P_PEARL_AQUA, 'stone');
    }

    // =========================================================================
    // 2. CENTER WORKPIECE: OBSIDIAN SLAB WITH MOTHER-OF-PEARL STARFISH COMPASS INLAY
    // =========================================================================
    // Bevel-edged glossy black volcanic obsidian slab (X = 33..67, Z = 18..44, Y = 50..52)
    paintBox(g, 33, 50, 18, 67, 51, 44, P_OBS_DEEP, 'stone');
    paintBox(g, 34, 52, 19, 66, 52, 43, P_OBS_GLOSS, 'stone');
    // Brass alignment clamping corners holding the obsidian slab steady
    for (const [cx, cz] of [[32, 17], [66, 17], [32, 43], [66, 43]]) {
        paintBox(g, cx, 50, cz, cx + 2, 52, cz + 2, P_BRASS_BRIGHT, 'metal');
    }

    // Iridescent 8-point Mother-of-Pearl Starfish Compass Rose inlaid flush into Y = 52!
    const scx = 50;
    const scz = 31;
    for (let x = 37; x <= 63; x++) {
        for (let z = 21; z <= 41; z++) {
            const dx = x - scx;
            const dz = z - scz;
            const r = Math.hypot(dx, dz);
            const ang = Math.atan2(dz, dx);
            // Outer brass compass ring (r = 9.5..10.5), leave bottom-right quadrant partially un-inlaid!
            if (r >= 9.3 && r <= 10.6 && !(dx > 2 && dz > 2)) {
                g.set(x, 52, z, P_BRASS_BRIGHT(x, 52, z), 'metal');
            }
            // 5-arm starfish / compass rose rays in shimmering pearl hues
            const starWave = Math.cos(ang * 5);
            const starRad = 4.6 + Math.max(0, starWave) * 5.4;
            if (r <= starRad && !(dx > 3 && dz > 3)) {
                const p = ((x + z) % 4 === 0)
                    ? P_PEARL_ROSE
                    : (((x - z) % 3 === 0) ? P_PEARL_AQUA : ((r > 6 ? P_PEARL_VIOLET : P_PEARL_IVORY)));
                g.set(x, 52, z, p(x, 52, z), 'stone');
            }
        }
    }
    // Glowing 3x3 aqua nacre heart rune inlaid at center of the starfish compass (Y = 52..53)
    paintBox(g, scx - 1, 52, scz - 1, scx + 1, 53, scz + 1, P_RUNE_AQUA, 'emissive_rune');
    g.set(scx, 53, scz, P_RUNE_CORE(scx, 53, scz), 'emissive_rune');
    // Loose uncut mother-of-pearl inlay chips & small brass tweezers beside the unfinished quadrant
    paintBox(g, 58, 53, 37, 60, 53, 38, P_PEARL_ROSE, 'stone');
    paintBox(g, 61, 53, 35, 62, 53, 36, P_PEARL_AQUA, 'stone');
    paintBox(g, 56, 53, 40, 64, 53, 40, P_BRASS_BRIGHT, 'metal');

    // =========================================================================
    // 3. LEFT SIDE: 6-COMPARTMENT NACRE CHIP TRAY & MICRO-CHISEL RACK
    // =========================================================================
    // Compartmentalized teak sorting box (X = 10..29, Z = 26..44, Y = 50..54)
    paintBox(g, 10, 50, 26, 29, 54, 44, P_TEAK_DARK, 'wood');
    clearBox(g, 11, 52, 27, 28, 54, 43);
    // Internal grid dividers creating 6 neat compartments
    paintBox(g, 16, 52, 27, 16, 54, 43, P_TEAK_MID, 'wood');
    paintBox(g, 23, 52, 27, 23, 54, 43, P_TEAK_MID, 'wood');
    paintBox(g, 11, 52, 35, 28, 54, 35, P_TEAK_MID, 'wood');
    // Fill each of the 6 compartments with distinct vibrant shell & inlay chips
    paintBox(g, 11, 52, 27, 15, 53, 34, P_PEARL_IVORY, 'stone');
    paintBox(g, 17, 52, 27, 22, 53, 34, P_PEARL_AQUA, 'stone');
    paintBox(g, 24, 52, 27, 28, 53, 34, P_PEARL_ROSE, 'stone');
    paintBox(g, 11, 52, 36, 15, 53, 43, P_PEARL_VIOLET, 'stone');
    paintBox(g, 17, 52, 36, 22, 53, 43, P_CORAL, 'stone');
    paintBox(g, 24, 52, 36, 28, 53, 43, P_BRASS_BRIGHT, 'metal');

    // Micro-chisel & inlay graver rack mounted along rear-left gallery (X = 28..45, Z = 12..16, Y = 50..62)
    paintBox(g, 28, 50, 12, 45, 53, 16, P_TEAK_SUN, 'wood');
    paintBox(g, 28, 57, 12, 45, 58, 15, P_BRASS_MID, 'metal');
    paintBox(g, 28, 50, 12, 29, 59, 15, P_TEAK_DARK, 'wood');
    paintBox(g, 44, 50, 12, 45, 59, 15, P_TEAK_DARK, 'wood');
    for (let i = 0; i < 5; i++) {
        const tx = 31 + i * 3;
        paintBox(g, tx, 53, 13, tx, 57, 14, P_STEEL, 'metal');
        paintBox(g, tx, 58, 13, tx, 62, 14, i % 2 === 0 ? P_TEAK_MID : P_OBS_MID, 'wood');
    }

    // =========================================================================
    // 4. RIGHT SIDE: COPPER PINE-RESIN GLUE POT & BRASS GRINDING WHEEL ARBOR STAND
    // =========================================================================
    // Tripod brass spirit-warmer & copper pine-resin glue pot (X = 71..81, Z = 34..44, Y = 50..61)
    for (const [lx, lz] of [[72, 35], [80, 35], [76, 43]]) {
        paintBox(g, lx, 50, lz, lx + 1, 55, lz + 1, P_BRASS_DARK, 'metal');
    }
    paintBox(g, 73, 50, 36, 79, 51, 42, P_BRASS_MID, 'metal');
    // Warm tiny 2x2x2 spirit-wick flame warming the pine resin pot
    paintBox(g, 75, 52, 38, 77, 53, 40, P_LAMP_WARM, 'emissive_glow');
    // Riveted copper resin glue pot (Y = 54..60) brimming with glossy amber pine resin
    for (let x = 72; x <= 80; x++) {
        for (let z = 35; z <= 43; z++) {
            const r = Math.hypot(x - 76, z - 39);
            if (r <= 4.1) {
                paintBox(g, x, 54, z, x, 59, z, P_COPPER, 'metal');
                if (r <= 3.0) {
                    g.set(x, 60, z, P_RESIN(x, 60, z), 'stone');
                } else {
                    g.set(x, 60, z, P_BRASS_BRIGHT(x, 60, z), 'metal');
                }
            }
        }
    }
    // Resin dipping brush resting at an angle in the pot
    paintBox(g, 76, 60, 39, 77, 65, 40, P_DRIFTWOOD, 'wood');

    // Brass Grinding Wheel Arbor Stand supporting kinetic wheel `inlay_brass_grinding_wheel` (X = 83..97, Z = 22..36, Y = 50..64)
    paintBox(g, 84, 50, 22, 96, 52, 36, P_OBS_MID, 'stone'); // catch basin base
    paintBox(g, 88, 52, 23, 92, 62, 25, P_BRASS_DARK, 'metal'); // rear pillow block
    paintBox(g, 88, 52, 34, 92, 62, 36, P_BRASS_DARK, 'metal'); // front pillow block
    paintBox(g, 89, 59, 25, 91, 61, 34, P_STEEL, 'metal');      // horizontal arbor shaft

    // =========================================================================
    // 5. SCULPTED CONCH-SHELL SOFT-GLOW ARTISAN DESK LAMP & GALLERY ACCENT LANTERN
    // =========================================================================
    // Carved obsidian & brass curved gooseneck stand on rear-left corner (X = 12..22, Z = 12..24, Y = 50..87)
    paintBox(g, 12, 50, 12, 22, 53, 21, P_OBS_DEEP, 'stone');
    paintBox(g, 14, 53, 14, 20, 55, 19, P_BRASS_MID, 'metal');
    for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const mt = 1 - t;
        const x = Math.round(mt * mt * 17 + 2 * mt * t * 14 + t * t * 20);
        const y = Math.round(mt * mt * 55 + 2 * mt * t * 88 + t * t * 84);
        const z = Math.round(mt * mt * 16 + 2 * mt * t * 15 + t * t * 21);
        paintBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, (i % 5 === 0) ? P_BRASS_BRIGHT : P_BRASS_MID, 'metal');
    }
    // Sculpted spiral coral-pink & cream conch-shell lamp shade (X = 14..26, Y = 75..88, Z = 16..27)
    for (let x = 14; x <= 26; x++) {
        for (let y = 76; y <= 88; y++) {
            for (let z = 16; z <= 27; z++) {
                const dx = (x - 20) / 6;
                const dy = (y - 82) / 5.5;
                const dz = (z - 21.5) / 5.5;
                const d = Math.hypot(dx, dy, dz);
                if (d <= 1.0 && d >= 0.68 && y >= 78) {
                    const isSpiralRib = ((x + y + z) % 3 === 0);
                    g.set(x, y, z, (isSpiralRib ? P_CORAL : P_CONCH)(x, y, z), 'stone');
                }
            }
        }
    }
    // Pointed spiral conch spire tip & iridescent aqua rune ridge on top of shell
    paintBox(g, 12, 83, 19, 15, 86, 22, P_CORAL, 'stone');
    paintBox(g, 17, 86, 20, 23, 88, 22, P_RUNE_AQUA, 'emissive_rune');
    // Bright 5x5x5 warm golden emissive_glow pearl bulb shining out from under the conch shell (Y = 73..77)
    // Open on Front, Back, AND Side (+90°) night views!
    paintBox(g, 18, 73, 19, 22, 77, 23, P_LAMP_WARM, 'emissive_glow');
    paintBox(g, 19, 74, 20, 21, 76, 22, P_LAMP_CORE, 'emissive_glow');

    // Secondary pearl-crystal accent lantern perched on rear-right gallery post (X = 91..96, Y = 60..71, Z = 9..14)
    paintBox(g, 92, 60, 10, 95, 62, 13, P_BRASS_MID, 'metal');
    paintBox(g, 92, 69, 10, 95, 71, 13, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 92, 63, 10, 95, 68, 13, P_LAMP_WARM, 'emissive_glow');
    paintBox(g, 93, 64, 11, 94, 67, 12, P_LAMP_CORE, 'emissive_glow');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const wheelGrid = buildGrindingWheelGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(wheelGrid, WHEEL_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic brass grinding wheel (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, WHEEL_NODE, wheelGrid, [wx(90), wy(52), wz(29.5)], [wx(90), wy(60), wz(29.5)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
