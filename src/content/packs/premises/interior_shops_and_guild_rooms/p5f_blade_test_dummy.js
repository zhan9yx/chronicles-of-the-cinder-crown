/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_blade_test_dummy.js
 * Phase 5 (Wave P5B18) Furnishing Upgrade:
 * `c8_shop_furn_blade_test_dummy` (试剑木人桩 / Armory Oak Blade-Test Dummy).
 * Pack: `pack_c8_interior_shops_and_guild_rooms`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_blade_test_dummy';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '试剑木人桩',
    nameEn: 'Armory Oak Blade-Test Dummy',
    lore: '铁角加固十字重橡木底座托起带斜向刀剑斩痕的练武橡木桩体，躯干紧裹多层金黄稻草靶捆与麻绳并绘红白靶心，肩部装配不对称摆动双木臂（一臂持铁箍木盾、一臂持包皮横木），旁设插有双把练习钢剑与磨刀石的木架及兵铺暖光铁艺提灯。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    tags: Object.freeze(['premises', 'armory', 'furnishing', 'training_dummy', 'sword_test', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 104; // 1.664m
const GRID_H = 124; // 1.984m
const GRID_D = 76;  // 1.216m

const ENV_X0 = 8;
const ENV_X1 = 95;
const ENV_Z0 = 8;
const ENV_Z1 = 67;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.0

const POST_CX = 40;
const POST_CZ = 38;

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const ARMS_NODE = 'dummy_sparring_arms';

const PAL = Object.freeze({
    oakCharred: 0x2e1c11,
    oakDeep: 0x472d1b,
    oakMid: 0x69452a,
    oakWarm: 0x8a5e3b,
    woodSlash: 0xc9a06c,
    strawDark: 0xa67e32,
    strawWarm: 0xcfa348,
    strawGold: 0xebbf5e,
    hempRope: 0xb59562,
    leatherDark: 0x4f2318,
    leatherWarm: 0x753826,
    crimsonTarget: 0x9e2228,
    ivoryTarget: 0xeae0cc,
    ironDeep: 0x1a1e26,
    ironMid: 0x343c4a,
    steelMid: 0x8c97a8,
    steelBright: 0xc4cedb,
    brassDark: 0x9c7224,
    brassBright: 0xdca944,
    whetstone: 0x6f7c8a,
    lampAmber: 0xffc85c,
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
    shortName: 'blade_test_dummy',
    packId: 'pack_c8_interior_shops_and_guild_rooms',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    footprintW: 2,
    footprintD: 1,
    heightM: 1.87,
    purchaseCostGp: 94,
    requiresFrontAccessClearance: true,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    functionalSlotType: 'workbench_anvil',
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_dummy_front_spar',
            '木人桩正面试剑劈砍位',
            [wx(POST_CX), 0, 1.02],
            [wx(POST_CX), wy(70), 0.46],
            [wx(POST_CX), 0, 1.18],
        ),
        makeSocket(
            'sock_dummy_weapon_rack',
            '东侧试剑木架与磨刀石取用位',
            [0.54, 0, 0.88],
            [wx(82), wy(30), wz(45)],
            [0.66, 0, 1.04],
        ),
        makeSocket(
            'sock_dummy_sparring_arms',
            '木人桩旋转护盾与横木臂摆动位',
            [wx(POST_CX), 0, 0.96],
            [wx(POST_CX), wy(88), wz(POST_CZ)],
            [wx(POST_CX), 0, 1.12],
            ARMS_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: ARMS_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 1, 0]),
        amplitude: 0.42,
        speed: 1.35,
        phase: 0,
        pivot: Object.freeze([wx(POST_CX), wy(88), wz(POST_CZ)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'blade_test_dummy_station',
            kind: 'station',
            domain: 'weapon_training',
            socket: 'sock_dummy_front_spar',
            at: Object.freeze([wx(POST_CX), wy(70), wz(POST_CZ)]),
        }),
        Object.freeze({
            id: 'armory_whetstone_shelf',
            kind: 'surface',
            socket: 'sock_dummy_weapon_rack',
            at: Object.freeze([wx(82), wy(16), wz(48)]),
            clearanceM: Object.freeze([0.36, 0.28, 0.34]),
            accepts: Object.freeze(['sword', 'dagger', 'whetstone']),
        }),
        Object.freeze({
            id: 'control_dummy_sparring_arms',
            kind: 'control',
            socket: 'sock_dummy_sparring_arms',
            node: ARMS_NODE,
            at: Object.freeze([wx(POST_CX), wy(88), wz(POST_CZ)]),
        }),
        Object.freeze({
            id: 'light_armory_lantern_post',
            kind: 'light',
            socket: 'sock_dummy_weapon_rack',
            at: Object.freeze([wx(80), wy(76), wz(21)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC PAINT & VOXEL PRIMITIVES
// =============================================================================

const _paintCache = new Map();
function evalPaint(surface, hex, x, y, z) {
    const key = `${surface}:${hex}`;
    let fn = _paintCache.get(key);
    if (!fn) {
        fn = paint(surface, hex);
        _paintCache.set(key, fn);
    }
    return fn(x, y, z);
}

function setVox(g, x, y, z, surface, hex, mat = 'matte') {
    if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
    g.set(x, y, z, evalPaint(surface, hex, x, y, z), mat);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, hexOrFn, mat = 'matte') {
    const lx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
    const lx1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ly0 = Math.max(0, Math.floor(Math.min(y0, y1)));
    const ly1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const lz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
    const lz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    const isFn = typeof hexOrFn === 'function';
    for (let y = ly0; y <= ly1; y++) {
        for (let z = lz0; z <= lz1; z++) {
            for (let x = lx0; x <= lx1; x++) {
                const c = isFn ? hexOrFn(x, y, z) : hexOrFn;
                if (c) g.set(x, y, z, evalPaint(surface, c, x, y, z), mat);
            }
        }
    }
}

function attachCenteredArmsChild(parentHandle, nodeName, childGrid, worldPos, worldPivot, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.72,
        metalness: 0.34,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    let minY = Infinity;
    let maxY = -Infinity;
    for (const b of rawBufs) {
        const pos = b?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
            if (pos[i] < minY) minY = pos[i];
            if (pos[i] > maxY) maxY = pos[i];
        }
    }
    const shiftY = (Number.isFinite(minY) && Number.isFinite(maxY)) ? -(minY + maxY) * 0.5 : 0;

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i];
            shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
            shiftedPos[i + 2] = oldPos[i + 2];
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'wood',
        };
    });

    const node = {
        name: nodeName,
        isBone: true,
        position: new Vector3(worldPos[0], worldPos[1], worldPos[2]),
        pivot: [worldPivot[0], worldPivot[1], worldPivot[2]],
        rotation: new Euler(0, 0, 0),
        quaternion: new Quaternion(),
        scale: new Vector3(1, 1, 1),
        buffers,
        children: [],
    };
    if (!Array.isArray(parentHandle.object3D.children)) parentHandle.object3D.children = [];
    parentHandle.object3D.children.push(node);
    return node;
}

// =============================================================================
// KINETIC CHILD: ASYMMETRIC ROTATING/OSCILLATING SHIELD & LEATHER-BATON ARMS
// =============================================================================

function buildSparringArmsGrid() {
    const cw = 61; // symmetric X = 0..60 (center at x = 30 -> 0.976m total span)
    const ch = 23; // center at y = 11
    const cd = 21; // center at z = 10
    const g = new VoxelCraftGrid(cw, ch, cd, { voxelSizeMeters: VS });

    const cx = 30;
    const cy = 11;
    const cz = 10;

    // 1. Central Forged-Iron & Brass Rotating Pivot Collar wrapping dummy neck (r = 7..9)
    for (let y = cy - 3; y <= cy + 3; y++) {
        for (let z = cz - 9; z <= cz + 9; z++) {
            for (let x = cx - 9; x <= cx + 9; x++) {
                const r = Math.hypot(x - cx, z - cz);
                if (r >= 6.8 && r <= 9.2) {
                    const isRim = y === cy - 3 || y === cy + 3;
                    setVox(g, x, y, z, 'metal', isRim ? PAL.brassBright : PAL.ironDeep, 'metal');
                }
            }
        }
    }

    // 2. West Arm (-X, X = 4..23): Oak Support Arm holding Round Iron-Banded Wooden Shield
    paintBox(g, 5, cy - 2, cz - 2, 23, cy + 2, cz + 2, 'timber', PAL.oakMid, 'wood');
    paintBox(g, 12, cy - 2, cz - 2, 14, cy + 2, cz + 2, 'metal', PAL.ironDeep, 'metal');
    // Forward-angled arm mount bracket to shield back (Z = cz+2..cz+5)
    paintBox(g, 5, cy - 2, cz + 2, 9, cy + 2, cz + 5, 'metal', PAL.ironMid, 'metal');

    // Round Iron-Rimmed Oak Training Shield facing +Z (centered at X = 9, Y = 11, Z = 15..18, radius 10.2)
    const shCx = 10;
    const shCy = 11;
    for (let y = 0; y < ch; y++) {
        for (let x = 0; x <= 21; x++) {
            const dx = x - shCx;
            const dy = y - shCy;
            const r = Math.hypot(dx, dy);
            if (r <= 10.2) {
                const isRim = r >= 8.6;
                const isBoss = r <= 2.6;
                // Shield wooden core (Z = 15..16)
                const plankCol = (x % 3 === 0) ? PAL.oakDeep : PAL.oakWarm;
                setVox(g, x, y, 15, isRim ? 'metal' : 'timber', isRim ? PAL.ironDeep : plankCol, isRim ? 'metal' : 'wood');
                // Front painted crimson/oak shield face & iron rim (Z = 17)
                if (isRim) {
                    const rivet = (Math.abs(dx) < 1.5 || Math.abs(dy) < 1.5);
                    setVox(g, x, y, 17, 'metal', rivet ? PAL.brassBright : PAL.ironMid, 'metal');
                } else if (isBoss) {
                    setVox(g, x, y, 17, 'metal', PAL.ironMid, 'metal');
                    setVox(g, x, y, 18, 'metal', PAL.brassBright, 'metal');
                    if (r <= 1.4) setVox(g, x, y, 19, 'metal', PAL.ironDeep, 'metal');
                } else {
                    const quad = (dx < 0) === (dy >= 0);
                    setVox(g, x, y, 17, 'timber', quad ? PAL.crimsonTarget : PAL.oakWarm, 'wood');
                }
            }
        }
    }

    // 3. East Arm (+X, X = 38..60): Longer Leather-Wrapped Parrying Crossbar Baton
    paintBox(g, 38, cy - 2, cz - 2, 57, cy + 2, cz + 2, 'timber', PAL.oakMid, 'wood');
    // Stitched leather impact padding sleeve (X = 43..56, slightly thicker)
    paintBox(g, 43, cy - 3, cz - 3, 56, cy + 3, cz + 3, 'fur', (x, y, z) => {
        if (x === 45 || x === 50 || x === 54) return PAL.hempRope;
        return ((x + y + z) % 4 === 0) ? PAL.leatherDark : PAL.leatherWarm;
    }, 'matte');
    // Heavy forged iron counterbalance cap & brass studs at outer tip (X = 57..60)
    paintBox(g, 57, cy - 2, cz - 2, 60, cy + 2, cz + 2, 'metal', PAL.ironDeep, 'metal');
    setVox(g, 60, cy, cz, 'metal', PAL.brassBright, 'metal');

    return g;
}

// =============================================================================
// ROOT STATIC DUMMY: CROSS OAK BASE, SLASHED POST, STRAW TORSO, SWORD RACK & LAMP
// =============================================================================

function buildBaseDummyGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

    // 1. Iron-Reinforced Cross Heavy Oak Base & East Rack Platform (Y = 0..6, grounded at Y = 0)
    // East-West cross sleeper (X = 8..72, Z = 32..44)
    paintBox(g, 8, 0, 32, 72, 6, 44, 'timber', (x, y) =>
        (y === 0 ? PAL.oakCharred : (y === 6 ? PAL.oakWarm : PAL.oakDeep)), 'wood');
    // North-South cross sleeper (X = 34..46, Z = 8..67)
    paintBox(g, 34, 0, 8, 46, 6, 67, 'timber', (x, y) =>
        (y === 0 ? PAL.oakCharred : (y === 6 ? PAL.oakWarm : PAL.oakDeep)), 'wood');
    // Integrated East armory platform runner linking cross-base to weapon rack & lantern (X = 68..95, Z = 16..56)
    paintBox(g, 68, 0, 16, 95, 5, 56, 'timber', (x, y, z) =>
        (y === 0 ? PAL.oakCharred : (x % 6 === 0 || z % 8 === 0 ? PAL.oakDeep : PAL.oakMid)), 'wood');

    // Forged wrought-iron corner caps & brass anchor bolts on cross-sleeper ends
    const endCaps = [
        [8, 12, 32, 44],
        [68, 72, 32, 44],
        [34, 46, 8, 12],
        [34, 46, 63, 67],
    ];
    for (const [x0, x1, z0, z1] of endCaps) {
        paintBox(g, x0, 0, z0, x1, 7, z1, 'metal', PAL.ironDeep, 'metal');
        setVox(g, Math.floor((x0 + x1) * 0.5), 7, Math.floor((z0 + z1) * 0.5), 'metal', PAL.brassBright, 'metal');
    }

    // Central Octagonal Forged-Iron Post Socket & 4 Diagonal Buttress Braces (Y = 7..22)
    for (let y = 7; y <= 18; y++) {
        for (let z = POST_CZ - 9; z <= POST_CZ + 9; z++) {
            for (let x = POST_CX - 9; x <= POST_CX + 9; x++) {
                if (Math.hypot(x - POST_CX, z - POST_CZ) <= 8.6) {
                    const isRivet = (y === 10 || y === 15) && (Math.abs(x - POST_CX) <= 1 || Math.abs(z - POST_CZ) <= 1);
                    setVox(g, x, y, z, 'metal', isRivet ? PAL.brassBright : PAL.ironDeep, 'metal');
                }
            }
        }
    }
    // Four solid diagonal oak & iron-strapped buttress struts
    for (let step = 0; step <= 13; step++) {
        const sy = 7 + step;
        const reach = 22 - step;
        paintBox(g, POST_CX - reach, sy, POST_CZ - 2, POST_CX - Math.max(6, reach - 4), sy + 1, POST_CZ + 2, 'timber', PAL.oakDeep, 'wood');
        paintBox(g, POST_CX + Math.max(6, reach - 4), sy, POST_CZ - 2, POST_CX + reach, sy + 1, POST_CZ + 2, 'timber', PAL.oakDeep, 'wood');
        paintBox(g, POST_CX - 2, sy, POST_CZ - reach, POST_CX + 2, sy + 1, POST_CZ - Math.max(6, reach - 4), 'timber', PAL.oakDeep, 'wood');
        paintBox(g, POST_CX - 2, sy, POST_CZ + Math.max(6, reach - 4), POST_CX + 2, sy + 1, POST_CZ + reach, 'timber', PAL.oakDeep, 'wood');
    }

    // 2. Stout Martial Oak Training Post with Diagonal Blade Slash Scars (Y = 18..116)
    for (let y = 18; y <= 115; y++) {
        let rad = 6.2;
        if (y >= 95 && y <= 110) rad = 7.4; // Carved dummy head
        else if (y > 110) rad = Math.max(2.5, 7.4 - (y - 110) * 1.1); // Iron skullcap dome
        else if (y >= 88 && y <= 94) rad = 5.4; // Neck waist inside rotating arm collar

        for (let z = POST_CZ - 8; z <= POST_CZ + 8; z++) {
            for (let x = POST_CX - 8; x <= POST_CX + 8; x++) {
                const dx = x - POST_CX;
                const dy = y;
                const dz = z - POST_CZ;
                const r = Math.hypot(dx, dz);
                if (r > rad) continue;

                // Diagonal sword-slash notches on lower oak trunk (Y = 24..44)
                if (y >= 24 && y <= 44 && dz > 2) {
                    const slash1 = Math.abs((y - 30) - dx * 0.7) < 0.9;
                    const slash2 = Math.abs((y - 39) + dx * 0.65) < 0.9;
                    if ((slash1 || slash2) && r >= rad - 1.4) {
                        setVox(g, x, y, z, 'endgrain', PAL.woodSlash, 'wood');
                        continue;
                    }
                }

                // Riveted iron training skullcap on dummy head (Y = 105..115)
                if (y >= 105) {
                    const isBrowBand = y === 105 || y === 106;
                    const isRivet = y === 106 && ((x + z) % 3 === 0);
                    setVox(g, x, y, z, 'metal', isRivet ? PAL.brassBright : (isBrowBand ? PAL.ironMid : PAL.ironDeep), 'metal');
                    continue;
                }

                // Carved face visor cross-slit on head front (Y = 98..103, dz > 4)
                if (y >= 98 && y <= 103 && dz >= 5 && (Math.abs(dx) <= 1 || y === 101)) {
                    setVox(g, x, y, z, 'timber', PAL.oakCharred, 'wood');
                    continue;
                }

                const col = ((x + y) % 5 === 0) ? PAL.oakMid : PAL.oakWarm;
                setVox(g, x, y, z, 'timber', col, 'wood');
            }
        }
    }
    // Brass helm spike finial at top of dummy head (Y = 116)
    paintBox(g, POST_CX - 1, 115, POST_CZ - 1, POST_CX + 1, 116, POST_CZ + 1, 'metal', PAL.brassBright, 'metal');

    // 3. Multi-Layered Golden Straw Target Torso Bundle, Hemp Rope Bindings & Bullseye (Y = 46..87)
    const ropeYs = new Set([49, 50, 60, 61, 72, 73, 83, 84]);
    for (let y = 46; y <= 87; y++) {
        const t = (y - 66.5) / 21;
        const baseR = 11.4 - 1.6 * t * t;
        const isRope = ropeYs.has(y);
        const effR = isRope ? baseR + 0.5 : baseR;

        for (let z = POST_CZ - 13; z <= POST_CZ + 13; z++) {
            for (let x = POST_CX - 13; x <= POST_CX + 13; x++) {
                const dx = x - POST_CX;
                const dz = z - POST_CZ;
                const r = Math.hypot(dx, dz);
                if (r > effR || r < 5.2) continue;

                // Diagonal sword-cut gash across front-right straw torso
                if (dz > 5 && Math.abs((y - 60) - dx * 0.85) < 0.8 && r > effR - 1.4 && !isRope) {
                    continue;
                }

                if (isRope && r >= baseR - 0.5) {
                    setVox(g, x, y, z, 'thatch', PAL.hempRope, 'matte');
                    continue;
                }

                // Painted crimson & ivory bullseye target rings on front chest (+Z face)
                if (dz > 7 && r >= baseR - 1.2) {
                    const tr = Math.hypot(dx, y - 68);
                    if (tr <= 2.3) {
                        setVox(g, x, y, z, 'plaster', PAL.crimsonTarget, 'matte');
                        continue;
                    }
                    if (tr <= 4.4) {
                        setVox(g, x, y, z, 'plaster', PAL.ivoryTarget, 'matte');
                        continue;
                    }
                    if (tr <= 6.4) {
                        setVox(g, x, y, z, 'plaster', PAL.crimsonTarget, 'matte');
                        continue;
                    }
                }

                const reed = (x * 3 + z * 5) % 4;
                const col = reed === 0 ? PAL.strawDark : (reed === 1 ? PAL.strawWarm : PAL.strawGold);
                setVox(g, x, y, z, 'thatch', col, 'matte');
            }
        }
    }

    // 4. East Compact Trial-Sword Rack with Two Practice Steel Swords & Whetstone (X = 72..93, Z = 34..54, Y = 6..58)
    // Mortised oak side uprights & lower whetstone shelf
    paintBox(g, 73, 6, 36, 75, 42, 40, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 90, 6, 36, 92, 42, 40, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 73, 6, 48, 75, 22, 52, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 90, 6, 48, 92, 22, 52, 'timber', PAL.oakDeep, 'wood');
    // Lower solid oak shelf (Y = 12..14, X = 73..92, Z = 36..52)
    paintBox(g, 73, 12, 36, 92, 14, 52, 'timber', PAL.oakMid, 'wood');
    // Upper notched sword-rest rail (Y = 36..39, X = 73..92, Z = 37..39)
    paintBox(g, 73, 36, 37, 92, 39, 39, 'timber', PAL.oakWarm, 'wood');
    paintBox(g, 73, 37, 36, 92, 38, 36, 'metal', PAL.ironDeep, 'metal');

    // Two Upright Practice Steel Swords standing in the rack (X = 78..80 & X = 85..87, Z = 39..41, Y = 15..58)
    for (const sx of [79, 86]) {
        // Steel blade resting point-down on shelf (Y = 15..44)
        paintBox(g, sx, 15, 40, sx + 1, 44, 41, 'metal', (x, y) =>
            (x === sx ? PAL.steelBright : PAL.steelMid), 'metal');
        // Forged iron & brass crossguard (Y = 45..46, width 7 voxels)
        paintBox(g, sx - 2, 45, 39, sx + 3, 46, 42, 'metal', PAL.ironDeep, 'metal');
        setVox(g, sx - 2, 45, 40, 'metal', PAL.brassBright, 'metal');
        setVox(g, sx + 3, 45, 40, 'metal', PAL.brassBright, 'metal');
        // Leather-wrapped sword grip (Y = 47..54)
        paintBox(g, sx, 47, 40, sx + 1, 54, 41, 'fur', PAL.leatherDark, 'matte');
        // Brass wheel pommel (Y = 55..57)
        paintBox(g, sx - 1, 55, 39, sx + 2, 57, 42, 'metal', PAL.brassBright, 'metal');
    }

    // Whetstone Block in Wooden Honing Box + Small Brass Oil Can on Front Shelf (X = 75..89, Z = 45..51, Y = 15..21)
    paintBox(g, 75, 15, 45, 84, 17, 51, 'timber', PAL.oakDeep, 'wood');
    paintBox(g, 76, 17, 46, 83, 20, 50, 'ashlar', PAL.whetstone, 'stone');
    // Small brass oil flask beside whetstone (X = 86..89, Z = 46..49, Y = 15..21)
    paintBox(g, 86, 15, 46, 89, 19, 49, 'metal', PAL.brassDark, 'metal');
    paintBox(g, 87, 20, 47, 88, 21, 48, 'metal', PAL.brassBright, 'metal');

    // 5. Tall Armory Warm-Glow Wrought-Iron Hanging Lantern Post on NE Platform (X = 78..92, Z = 17..26, Y = 6..92)
    paintBox(g, 83, 6, 18, 91, 10, 26, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 86, 11, 21, 88, 88, 23, 'metal', (x, y) =>
        (y % 14 === 0 ? PAL.brassBright : PAL.ironMid), 'metal');
    // Overhanging iron lantern bracket arm reaching west toward dummy (X = 79..88, Y = 85..88)
    paintBox(g, 79, 86, 21, 88, 88, 23, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 83, 83, 22, 85, 85, 22, 'metal', PAL.ironMid, 'metal');
    paintBox(g, 86, 89, 21, 88, 92, 23, 'metal', PAL.brassBright, 'metal');
    // Suspended armory lantern hood & 5x7x5 glowing amber core (X = 78..82, Y = 73..84, Z = 19..24)
    paintBox(g, 80, 83, 21, 81, 85, 22, 'metal', PAL.brassBright, 'metal');
    paintBox(g, 78, 80, 19, 82, 82, 24, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 78, 73, 19, 82, 79, 24, 'tile', PAL.lampAmber, 'emissive_glow');
    for (const lx of [78, 82]) {
        for (const lz of [19, 24]) {
            paintBox(g, lx, 73, lz, lx, 79, lz, 'metal', PAL.ironDeep, 'metal');
        }
    }
    paintBox(g, 78, 71, 19, 82, 72, 24, 'metal', PAL.ironDeep, 'metal');
    setVox(g, 80, 70, 21, 'metal', PAL.brassBright, 'metal');

    // 5b. Secondary West-End Low Armory Guard Lamp on Cross-Base (X = 9..13, Z = 36..40, Y = 8..24)
    paintBox(g, 9, 8, 36, 13, 14, 40, 'metal', PAL.ironDeep, 'metal');
    paintBox(g, 10, 15, 37, 12, 20, 39, 'tile', PAL.lampAmber, 'emissive_glow');
    paintBox(g, 9, 21, 36, 13, 22, 40, 'metal', PAL.ironDeep, 'metal');
    setVox(g, 11, 23, 38, 'metal', PAL.brassBright, 'metal');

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

    const g = buildBaseDummyGrid();
    const armsGrid = buildSparringArmsGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(armsGrid, ARMS_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.74,
        metalness: 0.3,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachCenteredArmsChild(
        handle,
        ARMS_NODE,
        armsGrid,
        [wx(POST_CX), wy(88), wz(POST_CZ)],
        [wx(POST_CX), wy(88), wz(POST_CZ)],
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
