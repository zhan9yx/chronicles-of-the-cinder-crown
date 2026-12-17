/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_armor_fitting_stand.js
 * Phase 5 (Wave P5B17) Pure-Hard-Voxel Furnishing Upgrade:
 * `c8_shop_furn_armor_fitting_stand` (护甲试穿架 / Articulated Armor Fitting Stand).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel armorer's fitting stand:
 * - Octagonal brass-inlaid walnut base on iron caster wheels grounded strictly at y = 0
 * - Kinetic rotating articulated wooden mannequin upper torso (`mode: 'rotate', axis: [0,1,0]`) wearing a polished half-finished steel cuirass, riveted pauldrons, quilted gambeson & draped measuring tape
 * - Side walnut & crimson-lined pedestal tray holding a sallet helmet, articulated gauntlets, adjusting mallet & rivet pliers
 * - Tall wrought-iron gooseneck workshop standing floor lamp (`emissive_glow`) illuminating front, back, and side night angles
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_armor_fitting_stand';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c8_shop_furn_armor_fitting_stand',
    name: '护甲试穿架',
    nameEn: 'Articulated Armor Fitting Stand',
    lore: '八角核桃木嵌铜带滚轮底座托起可旋转关节木人试穿假人，身着抛光钢板胸甲、铆钉护肩与软皮衬垫，腰垂皮尺铜扣，旁设头盔护手托盘与铁艺暖光落地灯。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    functionalSlotType: 'display_shelf',
    interactionActionId: 'fit_plate_harness',
    tags: Object.freeze(['premises', 'interior_shop', 'armorer', 'display_shelf', 'armor_stand']),
});

const VS = 0.015;
const GRID_W = 84;
const GRID_H = 132;
const GRID_D = 64;

// Exact occupied footprint envelope: X = 6..77 (1.08m), Z = 6..57 (0.78m)
const ENV_X0 = 6;
const ENV_X1 = 77;
const ENV_Z0 = 6;
const ENV_Z1 = 57;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 42.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 32.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const TORSO_NODE = 'armor_fitting_torso';

const PALETTE = Object.freeze({
    walnutDark: 0x3d2618,
    walnutMid: 0x633f28,
    walnutWarm: 0x875a3b,
    mannequinBeech: 0xc29768,
    mannequinShade: 0x9c744c,
    ironBlack: 0x1f242c,
    steelDark: 0x46505e,
    steelMid: 0x8896a8,
    steelPolished: 0xc8d4e3,
    steelMirror: 0xe8f0fa,
    brassDark: 0x805e24,
    brassMid: 0xc6963c,
    brassBright: 0xedd06e,
    gambesonCrimson: 0x7d2326,
    gambesonQuilt: 0x9e3438,
    linenPadding: 0xe6dac2,
    leatherDark: 0x4a291a,
    leatherStrap: 0x6e3d24,
    tapeOchre: 0xe5bc4c,
    tapeMark: 0x3b2a1a,
    lampAmber: 0xffc852,
    lampCore: 0xfff3ba,
});

// Pre-bound evaluated paint() painters (always invoked as fn(x, y, z) -> integer RGB)
const P_WALNUT_DARK = paint('timber', PALETTE.walnutDark);
const P_WALNUT_MID = paint('timber', PALETTE.walnutMid);
const P_WALNUT_WARM = paint('timber', PALETTE.walnutWarm);
const P_BEECH = paint('timber', PALETTE.mannequinBeech);
const P_BEECH_SHADE = paint('timber', PALETTE.mannequinShade);
const P_IRON = paint('metal', PALETTE.ironBlack);
const P_STEEL_DARK = paint('metal', PALETTE.steelDark);
const P_STEEL_MID = paint('metal', PALETTE.steelMid);
const P_STEEL_POL = paint('metal', PALETTE.steelPolished);
const P_STEEL_MIR = paint('metal', PALETTE.steelMirror);
const P_BRASS_DARK = paint('metal', PALETTE.brassDark);
const P_BRASS_MID = paint('metal', PALETTE.brassMid);
const P_BRASS_BRIGHT = paint('metal', PALETTE.brassBright);
const P_GAMBESON = paint('silk', PALETTE.gambesonCrimson);
const P_GAMBESON_LT = paint('silk', PALETTE.gambesonQuilt);
const P_LINEN = paint('silk', PALETTE.linenPadding);
const P_LEATHER_DARK = paint('fur', PALETTE.leatherDark);
const P_LEATHER_STRAP = paint('fur', PALETTE.leatherStrap);
const P_TAPE = paint('plaster', PALETTE.tapeOchre);
const P_TAPE_MARK = paint('plaster', PALETTE.tapeMark);
const P_LAMP_AMBER = paint('metal', PALETTE.lampAmber);
const P_LAMP_CORE = paint('metal', PALETTE.lampCore);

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
    shortName: 'armor_fitting_stand',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    signals: Object.freeze(['display', 'light']),
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.54, y: 0, z: -0.39 }),
        max: Object.freeze({ x: 0.54, y: 1.92, z: 0.39 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'armor_fitting_stand',
    functionalSlotType: 'display_shelf',
    interactionType: 'fit_plate_harness',
    surfaceTopY: wy(45),
    supportRects: Object.freeze([
        Object.freeze({ x: wx(65), z: wz(41), hx: 0.16, hz: 0.14 }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket('sock_armor_stand_fitter', '护甲试穿架正面校准位', [wx(31), 0, wz(64)], [wx(31), wy(86), wz(42)], [wx(31), 0, wz(70)]),
        makeSocket('sock_armor_helmet_tray', '侧旁头盔护手工具托盘', [wx(65), 0, wz(62)], [wx(65), wy(46), wz(41)], [wx(65), 0, wz(68)]),
        makeSocket('sock_armor_mannequin', '可旋转关节板甲假人躯干', [wx(31), 0, wz(64)], [wx(31), wy(84), wz(32)], [wx(31), 0, wz(70)], TORSO_NODE),
        makeSocket('sock_armor_floor_lamp', '铁艺工坊暖光落地灯', [wx(64), 0, wz(62)], [wx(60), wy(106), wz(24)], [wx(64), 0, wz(68)]),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: TORSO_NODE,
        mode: 'rotate',
        axis: Object.freeze([0, 1, 0]),
        speed: 0.7,
        pivot: Object.freeze([wx(31), wy(54), wz(32)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'armor_fitting_station',
            kind: 'station',
            domain: 'armorsmithing',
            socket: 'sock_armor_stand_fitter',
            at: Object.freeze([wx(31), wy(86), wz(32)]),
        }),
        Object.freeze({
            id: 'helmet_tray_surface',
            kind: 'surface',
            socket: 'sock_armor_helmet_tray',
            at: Object.freeze([wx(65), wy(46), wz(41)]),
            clearanceM: Object.freeze([0.34, 0.24, 0.28]),
            accepts: Object.freeze(['steel_helmet', 'plate_gauntlet', 'armor_mallet']),
        }),
        Object.freeze({
            id: 'control_mannequin_rotate',
            kind: 'control',
            socket: 'sock_armor_mannequin',
            node: TORSO_NODE,
            at: Object.freeze([wx(31), wy(84), wz(32)]),
        }),
        Object.freeze({
            id: 'light_workshop_floor_lamp',
            kind: 'light',
            socket: 'sock_armor_floor_lamp',
            at: Object.freeze([wx(60), wy(106), wz(24)]),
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
// KINETIC CHILD: ROTATING ARTICULATED ARMOR MANNEQUIN TORSO (mode: 'rotate')
// =============================================================================

function buildArmorTorsoGrid() {
    // 38x68x24 subgrid: quilted gambeson, polished steel plate cuirass, riveted pauldrons, leather straps, measuring tape, beechwood head
    const sx = 38;
    const sy = 68;
    const sz = 24;
    const sub = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
    const cx = 18.5;
    const cz = 11.5;

    // 1. Central brass-collared mounting waist peg (y = 0..8)
    paintBox(sub, 16, 0, 9, 21, 8, 14, P_BRASS_MID, 'metal');

    // 2. Quilted crimson & linen arming gambeson skirt & torso base (y = 4..48)
    for (let y = 4; y <= 48; y++) {
        const t = (y - 4) / 44;
        // Narrow waist around y = 16, broad chest around y = 38..46
        const rx = y < 16 ? (10.5 - (y - 4) * 0.14) : (8.8 + (y - 16) * 0.16);
        const rz = y < 16 ? (6.8 - (y - 4) * 0.08) : (5.8 + Math.sin(t * Math.PI) * 2.2);
        for (let x = 5; x <= 32; x++) {
            for (let z = 3; z <= 20; z++) {
                const nd = Math.hypot((x - cx) / rx, (z - cz) / rz);
                if (nd <= 1.0) {
                    const isHem = (y <= 6);
                    const isQuilt = ((x + y) % 4 === 0 || (x - y) % 4 === 0);
                    const p = isHem ? P_LINEN : (isQuilt ? P_GAMBESON_LT : P_GAMBESON);
                    sub.set(x, y, z, p(x, y, z), 'wood');
                }
            }
        }
    }

    // 3. Heavy brown leather waist belt with brass adjustment buckles & hanging tailor's measuring tape (y = 14..18)
    for (let x = 7; x <= 30; x++) {
        for (let z = 4; z <= 19; z++) {
            const nd = Math.hypot((x - cx) / 9.8, (z - cz) / 6.8);
            if (nd <= 1.05 && nd >= 0.82) {
                paintBox(sub, x, 14, z, x, 17, z, P_LEATHER_DARK, 'wood');
            }
        }
    }
    // Front brass belt buckle (z = 18..19)
    paintBox(sub, 16, 14, 18, 21, 17, 19, P_BRASS_BRIGHT, 'metal');
    // Draped yellow-ochre tailor's measuring tape hanging down left hip (x = 8..9, y = 2..18, z = 14..16)
    for (let y = 2; y <= 18; y++) {
        const tp = (y % 3 === 0) ? P_TAPE_MARK : P_TAPE;
        paintBox(sub, 8, y, 14, 9, y, 15, tp, 'stone');
    }

    // 4. Polished Half-Finished Steel Plate Cuirass (Breastplate + Backplate + Articulated Faulds, y = 18..47)
    for (let y = 18; y <= 47; y++) {
        const rx = 9.2 + Math.max(0, (y - 18) * 0.15);
        const rz = 6.2 + Math.sin(((y - 18) / 29) * Math.PI) * 2.5;
        for (let x = 6; x <= 31; x++) {
            for (let z = 3; z <= 21; z++) {
                const nd = Math.hypot((x - cx) / rx, (z - cz) / rz);
                // Leave a narrow gap along the right flank (x > 26 && |z - cz| < 3) showing leather fitting straps!
                const isSideGap = (x >= 27 && Math.abs(z - cz) < 2.6 && y >= 22 && y <= 40);
                if (nd <= 1.08 && nd >= 0.86) {
                    if (isSideGap) {
                        if (y === 25 || y === 31 || y === 37) {
                            sub.set(x, y, z, P_LEATHER_STRAP(x, y, z), 'wood');
                            if (Math.abs(z - cz) < 1.0) sub.set(x, y, z, P_BRASS_BRIGHT(x, y, z), 'metal');
                        }
                        continue;
                    }
                    const isTrim = (y === 18 || y === 47 || y === 22 || y === 26);
                    const isRidge = (Math.abs(x - cx) <= 1.0 && z > cz);
                    const p = isTrim ? P_BRASS_MID : (isRidge ? P_STEEL_MIR : (y > 32 ? P_STEEL_POL : P_STEEL_MID));
                    sub.set(x, y, z, p(x, y, z), 'metal');
                }
            }
        }
    }

    // 5. Layered Riveted Steel Pauldrons (Shoulders) + Articulated Beechwood Upper-Arm Stubs
    for (const side of [-1, 1]) {
        const px = side < 0 ? 5 : 32;
        // Articulated beechwood shoulder ball & upper arm stub (y = 30..44)
        for (let x = px - 3; x <= px + 3; x++) {
            for (let z = 8; z <= 15; z++) {
                if (Math.hypot(x - px, z - cz) <= 3.2) {
                    paintBox(sub, x, 30, z, x, 43, z, P_BEECH, 'wood');
                }
            }
        }
        // Multi-lame domed riveted steel pauldron capping each shoulder (y = 35..51)
        for (let y = 35; y <= 51; y++) {
            const dome = 1 - Math.abs(y - 44) / 9;
            const rad = 3.2 + Math.max(0, dome) * 3.0;
            for (let x = Math.max(0, px - 5); x <= Math.min(sx - 1, px + 5); x++) {
                for (let z = 5; z <= 18; z++) {
                    const d = Math.hypot(x - px, z - cz);
                    if (d <= rad && d >= rad - 1.8) {
                        const isLameEdge = (y === 36 || y === 41 || y === 46);
                        const isRivet = isLameEdge && (Math.abs(z - cz) < 1.2);
                        const p = isRivet ? P_BRASS_BRIGHT : (isLameEdge ? P_BRASS_DARK : (y > 44 ? P_STEEL_MIR : P_STEEL_POL));
                        sub.set(x, y, z, p(x, y, z), 'metal');
                    }
                }
            }
        }
    }

    // 6. Steel Gorget Collar, Turned Beechwood Neck & Articulated Head Form (y = 48..67)
    for (let x = 13; x <= 24; x++) {
        for (let z = 7; z <= 16; z++) {
            const r = Math.hypot(x - cx, z - cz);
            if (r <= 5.2 && r >= 3.2) {
                paintBox(sub, x, 48, z, x, 51, z, P_STEEL_POL, 'metal');
                sub.set(x, 51, z, P_BRASS_BRIGHT(x, 51, z), 'metal');
            }
            if (r <= 3.1) {
                paintBox(sub, x, 49, z, x, 55, z, P_BEECH_SHADE, 'wood');
            }
        }
    }
    // Sculpted ovoid beechwood tailor's head form (y = 55..66) + top brass finial knob
    for (let y = 55; y <= 66; y++) {
        const ny = (y - 60.5) / 5.8;
        const rad = 4.6 * Math.sqrt(Math.max(0.08, 1 - ny * ny));
        for (let x = 13; x <= 24; x++) {
            for (let z = 6; z <= 17; z++) {
                if (Math.hypot(x - cx, z - cz) <= rad) {
                    sub.set(x, y, z, (y === 60 ? P_BRASS_DARK : P_BEECH)(x, y, z), y === 60 ? 'metal' : 'wood');
                }
            }
        }
    }
    paintBox(sub, 18, 66, 11, 19, 67, 12, P_BRASS_BRIGHT, 'metal');

    return sub;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.36,
        metalness: 0.68,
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
    // 1. OCTAGONAL WALNUT & BRASS CASTER-WHEELED ARMOR STAND BASE (X = 6..56, Z = 6..57)
    // =========================================================================
    const bx = 31;
    const bz = 32;
    // Four iron & brass caster wheel brackets grounded strictly at Y = 0..4
    for (const [dx, dz] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) {
        paintBox(g, bx + dx - 2, 0, bz + dz - 2, bx + dx + 2, 3, bz + dz + 2, P_IRON, 'metal');
        paintBox(g, bx + dx - 1, 1, bz + dz - 1, bx + dx + 1, 2, bz + dz + 1, P_BRASS_MID, 'metal');
    }
    // Chamfered octagonal walnut plinth (Y = 3..10, radius 25 touching ENV_X0=6, ENV_Z0=6, ENV_Z1=57)
    for (let x = ENV_X0; x <= 56; x++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            const dx = Math.abs(x - bx);
            const dz = Math.abs(z - bz);
            const oct = Math.max(dx, dz, (dx + dz) * 0.72);
            if (oct <= 25.0) {
                const isRim = oct >= 23.0;
                const isBrassRing = oct >= 21.0 && oct <= 22.8;
                paintBox(g, x, 3, z, x, 8, z, isRim ? P_WALNUT_DARK : P_WALNUT_MID, 'wood');
                if (oct <= 23.5) {
                    g.set(x, 9, z, (isBrassRing ? P_BRASS_MID : P_WALNUT_WARM)(x, 9, z), isBrassRing ? 'metal' : 'wood');
                }
            }
        }
    }
    // Stepped turned walnut central support column (Y = 10..54) with iron scroll struts & brass ratchet ring
    for (let y = 10; y <= 54; y++) {
        const rad = y <= 16 ? 7.2 : (y >= 46 ? 4.8 : 3.6);
        for (let x = bx - 8; x <= bx + 8; x++) {
            for (let z = bz - 8; z <= bz + 8; z++) {
                const r = Math.hypot(x - bx, z - bz);
                if (r <= rad) {
                    const isCollar = (y === 16 || y === 32 || (y >= 46 && y <= 51));
                    g.set(x, y, z, (isCollar ? P_BRASS_MID : P_WALNUT_DARK)(x, y, z), isCollar ? 'metal' : 'wood');
                }
            }
        }
    }
    // Four wrought-iron diagonal bracing brackets around the lower column (Y = 9..24)
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        for (let i = 0; i <= 12; i++) {
            const sx = bx + dx * (16 - i);
            const sz = bz + dz * (16 - i);
            const sy = 9 + Math.round(i * 1.15);
            paintBox(g, sx - 1, sy, sz - 1, sx + 1, sy + 2, sz + 1, P_IRON, 'metal');
        }
    }
    // Brass height-locking wing-bolt protruding from ratchet collar (Y = 48..50)
    paintBox(g, bx + 4, 48, bz - 1, bx + 8, 50, bz + 1, P_BRASS_BRIGHT, 'metal');

    // Grounded walnut & brass connecting runner linking the main octagon to right-side tray & floor lamp (zero detached cells!)
    paintBox(g, 48, 0, 14, ENV_X1, 3, 50, P_WALNUT_DARK, 'wood');
    paintBox(g, 49, 3, 15, ENV_X1 - 1, 4, 49, P_WALNUT_MID, 'wood');
    paintBox(g, 49, 4, 15, ENV_X1 - 1, 4, 15, P_BRASS_DARK, 'metal');
    paintBox(g, 49, 4, 49, ENV_X1 - 1, 4, 49, P_BRASS_DARK, 'metal');

    // =========================================================================
    // 2. RIGHT-FRONT HELMET & GAUNTLET TRAY STAND + ADJUSTING HAMMER & PLIERS
    // =========================================================================
    const tx = 65;
    const tz = 41;
    // Turned walnut pedestal post & brass base collar (Y = 4..42)
    paintBox(g, tx - 3, 4, tz - 3, tx + 3, 8, tz + 3, P_BRASS_DARK, 'metal');
    paintBox(g, tx - 2, 8, tz - 2, tx + 2, 42, tz + 2, P_WALNUT_DARK, 'wood');
    // Molded walnut & crimson-velvet lined fitting tray (X = 54..76, Z = 32..50, Y = 42..46)
    paintBox(g, 54, 42, 32, 76, 45, 50, P_WALNUT_MID, 'wood');
    clearBox(g, 56, 45, 34, 74, 45, 48);
    paintBox(g, 56, 44, 34, 74, 44, 48, P_GAMBESON, 'wood');
    paintBox(g, 54, 45, 32, 76, 45, 32, P_BRASS_MID, 'metal');
    paintBox(g, 54, 45, 50, 76, 45, 50, P_BRASS_MID, 'metal');

    // Polished Steel Sallet Helmet resting on left half of tray (X = 56..66, Z = 34..43, Y = 45..57)
    for (let y = 45; y <= 57; y++) {
        const ny = (y - 45) / 12;
        const rad = Math.sqrt(Math.max(0.05, 1 - ny * ny * 0.85)) * 5.2;
        for (let x = 56; x <= 66; x++) {
            for (let z = 34; z <= 43; z++) {
                const r = Math.hypot(x - 61, z - 38.5);
                if (r <= rad && r >= rad - 1.6) {
                    const isVisorSlit = (y === 50 && z >= 42 && Math.abs(x - 61) <= 3);
                    if (isVisorSlit) continue;
                    const p = (y === 45 || y === 46) ? P_BRASS_BRIGHT : (y > 53 ? P_STEEL_MIR : P_STEEL_POL);
                    g.set(x, y, z, p(x, y, z), 'metal');
                }
            }
        }
    }
    // Pair of articulated steel gauntlets on right half of tray (X = 68..74, Z = 35..43, Y = 45..49)
    paintBox(g, 68, 45, 35, 74, 47, 38, P_STEEL_POL, 'metal');
    paintBox(g, 69, 47, 36, 72, 48, 37, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 68, 45, 40, 74, 47, 43, P_STEEL_POL, 'metal');
    paintBox(g, 69, 47, 41, 72, 48, 42, P_BRASS_BRIGHT, 'metal');
    // Armorer's adjusting mallet & forged rivet pliers at front edge of tray (Z = 45..48)
    paintBox(g, 57, 45, 46, 65, 46, 47, P_WALNUT_WARM, 'wood');
    paintBox(g, 57, 45, 45, 59, 48, 48, P_BRASS_MID, 'metal');
    paintBox(g, 67, 45, 45, 73, 46, 46, P_STEEL_DARK, 'metal');
    paintBox(g, 67, 45, 47, 73, 46, 48, P_STEEL_DARK, 'metal');

    // =========================================================================
    // 3. REAR-RIGHT WROUGHT-IRON WORKSHOP STANDING FLOOR LAMP (BRIGHT ALL-ANGLE NIGHT!)
    // =========================================================================
    const lx = 68;
    const lz = 18;
    // Heavy cast-iron & brass stepped lamp foot (Y = 4..12)
    paintBox(g, lx - 5, 4, lz - 5, lx + 5, 7, lz + 5, P_IRON, 'metal');
    paintBox(g, lx - 3, 8, lz - 3, lx + 3, 11, lz + 3, P_BRASS_DARK, 'metal');
    // Tall slender forged-iron standard pole rising to Y = 122
    paintBox(g, lx - 1, 11, lz - 1, lx + 1, 122, lz + 1, P_IRON, 'metal');
    paintBox(g, lx - 2, 56, lz - 2, lx + 2, 58, lz + 2, P_BRASS_MID, 'metal');
    paintBox(g, lx - 2, 96, lz - 2, lx + 2, 98, lz + 2, P_BRASS_MID, 'metal');
    // Graceful curving gooseneck arm arching over toward the armor stand (X = 68 -> 58, Y = 122 -> 114, Z = 18 -> 24)
    for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const mt = 1 - t;
        const ax = Math.round(mt * mt * lx + 2 * mt * t * 65 + t * t * 58);
        const ay = Math.round(mt * mt * 122 + 2 * mt * t * 130 + t * t * 116);
        const az = Math.round(mt * mt * lz + 2 * mt * t * 20 + t * t * 24);
        paintBox(g, ax - 1, ay - 1, az - 1, ax + 1, ay + 1, az + 1, (i % 4 === 0) ? P_BRASS_BRIGHT : P_IRON, 'metal');
    }
    // Flared wrought-iron & brass workshop lamp shade (X = 53..63, Y = 110..115, Z = 19..29)
    paintBox(g, 56, 114, 22, 60, 115, 26, P_BRASS_MID, 'metal');
    paintBox(g, 54, 111, 20, 62, 113, 28, P_IRON, 'metal');
    paintBox(g, 53, 110, 19, 63, 110, 19, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 53, 110, 29, 63, 110, 29, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 53, 110, 19, 53, 110, 29, P_BRASS_BRIGHT, 'metal');
    paintBox(g, 63, 110, 19, 63, 110, 29, P_BRASS_BRIGHT, 'metal');
    // Bright 5x6x5 warm golden emissive_glow bulb shining unobstructed in Front, Back, AND Side (+90°) night views!
    paintBox(g, 56, 104, 22, 60, 109, 26, P_LAMP_AMBER, 'emissive_glow');
    paintBox(g, 57, 105, 23, 59, 108, 25, P_LAMP_CORE, 'emissive_glow');

    // Secondary compact brass inspection lamp mounted at mid-height on lamp pole (Y = 59..65, Z = 20..24)
    paintBox(g, lx - 1, 59, lz + 1, lx + 1, 61, lz + 4, P_BRASS_MID, 'metal');
    paintBox(g, lx - 1, 62, lz + 2, lx + 1, 65, lz + 4, P_LAMP_AMBER, 'emissive_glow');

    return g;
}

export function build(id = entryId, ctx = {}) {
    const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
    const resolvedId = typeof id === 'string' && id ? id : entryId;
    const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
    const lodLevel = effectiveCtx.lodLevel;

    const g = buildBaseGrid();
    const torsoGrid = buildArmorTorsoGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(torsoGrid, TORSO_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.44,
        metalness: 0.52,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Attach pivot-centered kinetic rotating armor mannequin torso (zero double-offset, Vector3 {x,y,z} position)
    attachKineticChild(handle, TORSO_NODE, torsoGrid, [wx(31), wy(54), wz(32)], [wx(31), wy(54), wz(32)], lodLevel);

    return handle;
}

export const buildVisual = build;
export default build;
