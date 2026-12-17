/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_bleached_bone_sand_mound.js
 * Phase 5 (Wave P5B30) Pure-Hard-Voxel Prop Upgrade:
 * `c10_dsv_bleached_bone_sand_mound` (巨兽枯骨沙堆 / Sunbleached Behemoth Bone Sand Mound).
 * Pack: `pack_c10_desert_oasis_and_volcanic_landforms`.
 *
 * Pure deterministic hard-voxel desert landmark prop. Zero side effects at module top-level.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_bleached_bone_sand_mound';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: entryId,
    name: '巨兽枯骨沙堆',
    nameEn: 'Sunbleached Behemoth Bone Sand Mound',
    lore: '大漠流沙掩埋的远古巨兽苍白枯骨沙堆，带波浪风纹的金赭沙丘破沙耸出弧形象牙白巨兽肋骨弓与半埋裂纹残颅，沙脚散落沙岩碎块与灰绿沙漠荆棘，骨弓背阴沙窝藏着半埋青铜沙漏灯与微光琥珀磷晶，一侧斜插系着风化红褐残旗的商队路标木矛。',
    category: 'prop',
    functionalSlotType: 'decor',
    interactionPurpose: 'shelter_in_rib_shade_and_inspect_weathered_bones',
    tags: Object.freeze(['biomes', 'desert_oasis', 'bone_mound', 'prop', 'c10', 'phase5']),
});

const VS = 0.016; // 16mm fine micro-voxel
const GRID_W = 120; // 1.920m
const GRID_H = 104; // 1.664m
const GRID_D = 96;  // 1.536m

// Exact main-grid occupied envelope: X in [8..111], Z in [8..87], Y >= 0
const ENV_X0 = 8;
const ENV_X1 = 111;
const ENV_Z0 = 8;
const ENV_Z1 = 87;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 60.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 48.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PENNANT_NODE = 'caravan_spear_pennant';
const SPEAR_TOP_X = 24;
const SPEAR_PENNANT_Y = 72;
const SPEAR_TOP_Z = 38;

const PAL = Object.freeze({
    // Wind-rippled golden ochre desert sand
    sandLight: 0xe6c37e,
    sandGold: 0xd4a459,
    sandOchre: 0xb8813c,
    sandShadow: 0x8f5d2b,
    // Weathered sandstone & redrock scree
    redrockDark: 0x6e3e28,
    redrockMid: 0x915638,
    sandstoneTan: 0xba8b5c,
    // Sun-bleached behemoth bone & ivory cracks
    boneIvory: 0xf0e9d8,
    boneCream: 0xdcd2bc,
    boneWeather: 0xb8ab94,
    boneCrack: 0x6b5f50,
    // Arid desert camelthorn scrub
    scrubWood: 0x5c4835,
    thornDark: 0x4b6142,
    thornSage: 0x6b8259,
    desertBloom: 0xb84a68,
    // Caravan bronze hourglass lantern, spear & tattered crimson pennant
    bronzeDark: 0x6b4b22,
    bronzeMid: 0xa87932,
    bronzeBright: 0xdfb254,
    spearWood: 0x694226,
    spearWrap: 0x452817,
    ironTip: 0x464e59,
    pennantCrimson: 0x8f2924,
    pennantRust: 0x6b1f1b,
    pennantGold: 0xc9963e,
    // Glowing amber desert phosphor crystals & hourglass lantern core
    amberCrystal: 0xe08a24,
    amberGlow: 0xffb845,
    amberCore: 0xffe694,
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
    shortName: 'bleached_bone_sand_mound',
    packId: 'pack_c10_desert_oasis_and_volcanic_landforms',
    name: ASSET_META.name,
    nameEn: ASSET_META.nameEn,
    lore: ASSET_META.lore,
    category: 'prop',
    functionalSlotType: 'decor',
    footprintW: 2,
    footprintD: 2,
    heightM: 1.40,
    voxelSizeM: VS,
    signals: Object.freeze(['station', 'light']),
    minY: 0,
    tags: ASSET_META.tags,
});

export const furnishingMeta = Object.freeze({
    role: 'bleached_bone_sand_mound',
    functionalSlotType: 'decor',
    interactionPurpose: 'shelter_in_rib_shade_and_inspect_weathered_bones',
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_bone_mound_shade',
            '巨兽肋骨阴凉沙窝歇脚勘察位',
            [0, 0, 0.98],
            [wx(55), wy(18), wz(52)],
            [0, 0, 1.18],
        ),
        makeSocket(
            'sock_caravan_hourglass_lamp',
            '半埋青铜沙漏灯与琥珀磷晶位',
            [wx(55), 0, 0.94],
            [wx(55), wy(20), wz(52)],
            [wx(55), 0, 1.14],
        ),
        makeSocket(
            'sock_caravan_spear_pennant',
            '商队路标木矛残旗观风位',
            [wx(SPEAR_TOP_X) - 0.35, 0, wz(SPEAR_TOP_Z) + 0.65],
            [wx(SPEAR_TOP_X), wy(SPEAR_PENNANT_Y), wz(SPEAR_TOP_Z)],
            [wx(SPEAR_TOP_X) - 0.55, 0, wz(SPEAR_TOP_Z) + 0.85],
            PENNANT_NODE,
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: PENNANT_NODE,
        mode: 'wind',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.24,
        speed: 1.55,
        phase: 0,
        pivot: Object.freeze([wx(SPEAR_TOP_X), wy(SPEAR_PENNANT_Y), wz(SPEAR_TOP_Z)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'desert_landmark_station',
            kind: 'station',
            domain: 'exploration',
            socket: 'sock_bone_mound_shade',
            at: Object.freeze([wx(55), wy(18), wz(52)]),
        }),
        Object.freeze({
            id: 'control_caravan_spear_pennant',
            kind: 'control',
            socket: 'sock_caravan_spear_pennant',
            node: PENNANT_NODE,
            at: Object.freeze([wx(SPEAR_TOP_X), wy(SPEAR_PENNANT_Y), wz(SPEAR_TOP_Z)]),
        }),
        Object.freeze({
            id: 'light_desert_hourglass_and_phosphor',
            kind: 'light',
            socket: 'sock_caravan_hourglass_lamp',
            at: Object.freeze([wx(55), wy(20), wz(52)]),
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
    for (let x = xa; x <= xb; x++) {
        for (let y = ya; y <= yb; y++) {
            for (let z = za; z <= zb; z++) {
                g.clear(x, y, z);
            }
        }
    }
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

function paintSphere(g, cx, cy, cz, r, surface, hexOrFn, materialKey = 'stone') {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const isFn = typeof hexOrFn === 'function';
    for (let dx = -ri; dx <= ri; dx++) {
        for (let dy = -ri; dy <= ri; dy++) {
            for (let dz = -ri; dz <= ri; dz++) {
                if (dx * dx + dy * dy + dz * dz <= r2) {
                    const x = Math.round(cx + dx);
                    const y = Math.round(cy + dy);
                    const z = Math.round(cz + dz);
                    const hex = isFn ? hexOrFn(x, y, z) : hexOrFn;
                    if (hex > 0) setVox(g, x, y, z, surface, hex, materialKey);
                }
            }
        }
    }
}

function boneColor(x, y, z) {
    if ((x * 7 + y * 13 + z * 5) % 29 === 0) return PAL.boneCrack;
    if ((x + y * 2 + z) % 7 === 0) return PAL.boneWeather;
    return ((x + z) % 3 === 0) ? PAL.boneCream : PAL.boneIvory;
}

// =============================================================================
// SUB-SCULPTORS: RIB ARCHES, SKULL, SCRUB, HOURGLASS LANTERN & PHOSPHOR CRYSTALS
// =============================================================================

function sculptRibArch(g, baseX, baseZ, archHeight, forwardReach, tiltX, ribRadius) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Parabolic rib sweeping up from spine (z = baseZ), curving over hollow, and dipping toward front sand
        const rx = baseX + Math.sin(t * Math.PI) * tiltX + t * (tiltX * 0.4);
        const ry = 14 + Math.sin(t * Math.PI * 0.86) * archHeight;
        const rz = baseZ + t * forwardReach;
        const rad = ribRadius * (1.0 - t * 0.36);
        paintSphere(g, rx, ry, rz, rad, 'ashlar', boneColor, 'stone');
    }
}

function sculptDesertThornScrub(g, bx, by, bz) {
    // Rooted gnarled woody base anchored solidly down into sand (by - 2..by + 2)
    paintBox(g, bx - 1, by - 2, bz - 1, bx + 1, by + 2, bz + 1, 'timber', PAL.scrubWood, 'wood');
    const branches = [
        [-1, 1, 0, 5],
        [1, 1, 1, 6],
        [0, 1, -1, 5],
        [-1, 1, -1, 4],
        [1, 1, -1, 4],
    ];
    for (const [dx, dy, dz, len] of branches) {
        let cx = bx;
        let cy = by + 1;
        let cz = bz;
        for (let step = 1; step <= len; step++) {
            // 6-connected staircase stepping
            cy += (step % 2 === 0) ? dy : 0;
            setVox(g, cx, cy, cz, 'timber', PAL.scrubWood, 'wood');
            cx += dx;
            setVox(g, cx, cy, cz, 'thatch', (step % 2 === 0) ? PAL.thornSage : PAL.thornDark, 'matte');
            cz += dz;
            setVox(g, cx, cy, cz, 'thatch', PAL.thornSage, 'matte');
            if (step >= len - 1) {
                setVox(g, cx, cy + 1, cz, 'thatch', step === len ? PAL.desertBloom : PAL.thornSage, 'matte');
            }
        }
    }
}

function sculptPhosphorCrystalCluster(g, bx, by, bz, tall = 10) {
    // Base amber-crystal root embedded solidly into sand
    paintBox(g, bx - 2, by - 2, bz - 2, bx + 2, by + 1, bz + 2, 'glaze', PAL.amberCrystal, 'matte');
    // Main tall glowing phosphor prism
    for (let dy = 0; dy <= tall; dy++) {
        const rad = dy >= tall - 2 ? 0 : 1;
        for (let dx = -rad; dx <= rad; dx++) {
            for (let dz = -rad; dz <= rad; dz++) {
                if (Math.abs(dx) + Math.abs(dz) <= rad + 1) {
                    const isCore = dy >= 2 && dy <= tall - 1 && dx === 0 && dz === 0;
                    setVox(g, bx + dx, by + dy, bz + dz, 'glaze', isCore ? PAL.amberCore : PAL.amberGlow, 'emissive_glow');
                }
            }
        }
    }
    // Two secondary angled phosphor shards (6-connected)
    for (let i = 1; i <= 6; i++) {
        const ox = Math.floor(i * 0.5);
        setVox(g, bx + 1 + ox, by + i - 1, bz, 'glaze', PAL.amberGlow, 'emissive_glow');
        setVox(g, bx + 1 + ox, by + i, bz, 'glaze', PAL.amberGlow, 'emissive_glow');
    }
    for (let i = 1; i <= 5; i++) {
        const oz = Math.floor(i * 0.5);
        setVox(g, bx - 1, by + i - 1, bz + 1 + oz, 'glaze', PAL.amberGlow, 'emissive_glow');
        setVox(g, bx - 1, by + i, bz + 1 + oz, 'glaze', PAL.amberCore, 'emissive_glow');
    }
}

// =============================================================================
// KINETIC CHILD GRID: WIND-FLUTTERING TATTERED CRIMSON CARAVAN PENNANT
// =============================================================================

function buildCaravanPennantGrid() {
    const gw = 19; // X = 0..18 (mounting collar at X = 17..18, tattered streamer flowing -X to X = 0)
    const gh = 11; // Y = 0..10
    const gd = 5;  // Z = 0..4 (centered at Z = 2)
    const g = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });
    const cz = 2;

    // Brass mounting collar rings on the right edge (X = 17..18, Y = 1..9, Z = 1..3)
    paintBox(g, 17, 1, cz - 1, 18, 2, cz + 1, 'metal', PAL.bronzeBright, 'metal');
    paintBox(g, 17, 8, cz - 1, 18, 9, cz + 1, 'metal', PAL.bronzeBright, 'metal');
    paintBox(g, 17, 3, cz, 18, 7, cz, 'silk', PAL.pennantRust, 'matte');

    // Weathered crimson-rust swallowtail cloth streamer flowing west (X = 0..16)
    for (let x = 0; x <= 16; x++) {
        const distFromPole = 16 - x;
        const zWave = cz + Math.round(Math.sin(distFromPole * 0.42) * 0.8);
        const topY = 9 - Math.floor(distFromPole * 0.14);
        const botY = 1 + Math.floor(distFromPole * 0.12);
        for (let y = botY; y <= topY; y++) {
            // Swallowtail V-notch cutout at the trailing tip (x <= 4)
            if (x <= 4 && Math.abs(y - 5) <= (4 - x)) continue;
            const isGoldBorder = y === topY || y === botY;
            const hex = isGoldBorder
                ? PAL.pennantGold
                : (((x + y) % 4 === 0) ? PAL.pennantRust : PAL.pennantCrimson);
            setVox(g, x, y, zWave, 'silk', hex, 'matte');
            // 6-connected overlap across wave step
            setVox(g, x, y, cz, 'silk', hex, 'matte');
        }
    }

    return g;
}

function attachPennantChild(handle, nodeName, childGrid, worldPos, worldPivot, lodLevel) {
    const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
        lodLevel,
        roughness: 0.78,
        metalness: 0.18,
        groundOffsetY: 0,
    });
    const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
    // buildCraftAssetHandle centers X on occupied bbox midpoint (9.5) and grounds minY = 0 (midY = 5.5).
    // Shift X by -8.5 * VS so the right-edge collar (x = 18) attaches flush to the spear at localX = 0,
    // and shift Y by -5.0 * VS so the pennant centers vertically on SPEAR_PENNANT_Y.
    const shiftX = -(8.5 * VS);
    const shiftY = -(5.0 * VS);

    const buffers = rawBufs.map((b) => {
        const oldPos = b.positions;
        const shiftedPos = new Float32Array(oldPos.length);
        for (let i = 0; i < oldPos.length; i += 3) {
            shiftedPos[i] = oldPos[i] + shiftX;
            shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
            shiftedPos[i + 2] = oldPos[i + 2];
        }
        return {
            ...b,
            positions: shiftedPos,
            name: b.materialKey || b.name || 'matte',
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
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(node);
    return node;
}

// =============================================================================
// MAIN STATIC GRID BUILDER (PURE DETERMINISTIC HARD VOXELS)
// =============================================================================

function buildBoneSandMoundGrid() {
    const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
    const dcx = 59.5;
    const dcz = 47.5;
    const drx = 51.5; // spans X = 8..111
    const drz = 39.5; // spans Z = 8..87

    // 1. WIND-RIPPLED GOLDEN OCHRE SAND DUNE BASE (Y = 0..22)
    for (let x = ENV_X0; x <= ENV_X1; x++) {
        for (let z = ENV_Z0; z <= ENV_Z1; z++) {
            const nx = (x - dcx) / drx;
            const nz = (z - dcz) / drz;
            const d2 = nx * nx + nz * nz;
            if (d2 > 1.0) continue;

            // Smooth sand dune mound with higher back-left ridge and sheltered front-center hollow
            const baseProfile = Math.pow(1.0 - d2, 0.72) * 18.0;
            const backRidge = Math.exp(-((nx + 0.15) * (nx + 0.15) * 2.5 + (nz + 0.35) * (nz + 0.35) * 4.0)) * 6.5;
            const shadeHollow = Math.exp(-((nx + 0.08) * (nx + 0.08) * 7.0 + (nz - 0.12) * (nz - 0.12) * 7.0)) * 5.2;
            const ripple = Math.sin(x * 0.32 + z * 0.24) * 1.1;
            const topY = Math.max(1, Math.round(1.5 + baseProfile + backRidge - shadeHollow + ripple));

            for (let y = 0; y <= topY; y++) {
                let hex = PAL.sandGold;
                if (y === topY) {
                    if (ripple > 0.45) hex = PAL.sandLight;
                    else if (ripple < -0.45) hex = PAL.sandOchre;
                    else hex = PAL.sandGold;
                } else if (y <= 2) {
                    hex = PAL.sandShadow;
                } else {
                    hex = PAL.sandOchre;
                }
                setVox(g, x, y, z, 'plaster', hex, 'matte');
            }
        }
    }

    // Weathered sandstone & redrock scree chunks embedded around dune foot
    const rocks = [
        [20, 6, 30, 4.2],
        [96, 5, 24, 3.8],
        [88, 6, 70, 4.5],
        [32, 5, 72, 3.6],
        [68, 4, 76, 3.2],
    ];
    for (const [rx, ry, rz, rad] of rocks) {
        paintSphere(g, rx, ry, rz, rad, 'ashlar', (x, y) => (y >= ry + 1 ? PAL.sandstoneTan : (y <= ry - 1 ? PAL.redrockDark : PAL.redrockMid)), 'stone');
    }

    // 2. HALF-BURIED ARTICULATED VERTEBRAL SPINE RIDGE (X = 24..84, Z = 26..34, Y = 14..26)
    for (let x = 26; x <= 82; x += 6) {
        const zOff = Math.round(Math.sin((x - 26) * 0.07) * 3);
        const vz = 28 + zOff;
        // Vertebral centrum drum
        paintSphere(g, x, 17, vz, 3.2, 'ashlar', boneColor, 'stone');
        // Dorsal neural spine fin rising from vertebra
        paintBox(g, x - 1, 18, vz - 1, x + 1, 24, vz, 'ashlar', boneColor, 'stone');
    }
    // Connecting spinal bone bridge along the buried ridge
    for (let x = 26; x <= 82; x++) {
        const zOff = Math.round(Math.sin((x - 26) * 0.07) * 3);
        paintBox(g, x, 14, 27 + zOff, x, 18, 29 + zOff, 'ashlar', boneColor, 'stone');
    }

    // 3. FOUR TOWERING CURVED IVORY-WHITE BEHEMOTH RIB ARCHES
    sculptRibArch(g, 34, 28, 40, 40, -3.5, 2.7);
    sculptRibArch(g, 48, 30, 46, 44, -1.5, 2.9);
    sculptRibArch(g, 62, 31, 42, 42, 1.5, 2.7);
    sculptRibArch(g, 76, 29, 34, 36, 3.2, 2.4);

    // 4. HALF-BURIED CRACKED BEHEMOTH SKULL, JAWBONE & SWEPT HORNS (X = 82..106, Z = 36..62)
    // Cranium dome half-submerged in east dune slope
    paintSphere(g, 92, 17, 46, 8.2, 'ashlar', boneColor, 'stone');
    // Elongated snout & upper jaw reaching southeast
    paintBox(g, 92, 12, 48, 102, 20, 58, 'ashlar', boneColor, 'stone');
    paintBox(g, 94, 11, 56, 101, 17, 62, 'ashlar', boneColor, 'stone');
    // Hollow dark eye-socket cavities on both sides of skull
    clearBox(g, 97, 17, 44, 101, 20, 48);
    clearBox(g, 84, 17, 45, 87, 20, 49);
    // Jagged bleached fangs along snout rim
    for (const tz of [51, 55, 59]) {
        paintBox(g, 102, 11, tz, 103, 14, tz + 1, 'ashlar', PAL.boneIvory, 'stone');
        paintBox(g, 93, 11, tz, 94, 14, tz + 1, 'ashlar', PAL.boneIvory, 'stone');
    }
    // Two dramatic swept-back curved sun-bleached horns rising from skull brow (Y = 20..42)
    for (const hSide of [-1, 1]) {
        for (let i = 0; i <= 20; i++) {
            const t = i / 20;
            const hx = 92 + hSide * (4 + t * 9);
            const hy = 21 + Math.sin(t * Math.PI * 0.72) * 20;
            const hz = 43 - t * 14;
            const hRad = 2.4 * (1.0 - t * 0.58);
            paintSphere(g, hx, hy, hz, hRad, 'ashlar', (x, y) => (t > 0.75 ? PAL.boneWeather : boneColor(x, y, hz)), 'stone');
        }
    }

    // 5. HARDY GRAY-GREEN DESERT CAMELTHORN SCRUB BUSHES
    sculptDesertThornScrub(g, 22, 11, 58);
    sculptDesertThornScrub(g, 88, 11, 22);

    // 6. SHELTERED RIB-SHADE HOLLOW: CARAVAN BRONZE HOURGLASS LANTERN & GLOWING AMBER PHOSPHOR CRYSTALS
    // Half-buried Caravan Bronze Hourglass Lantern at (55, 11..25, 52)
    const lx = 55;
    const lz = 52;
    paintBox(g, lx - 3, 10, lz - 3, lx + 3, 13, lz + 3, 'metal', PAL.bronzeDark, 'metal');
    paintBox(g, lx - 4, 14, lz - 4, lx + 4, 14, lz + 4, 'metal', PAL.bronzeMid, 'metal');
    // Glowing amber hourglass glass core (`emissive_glow`, 5x7x5 unobstructed from all angles!)
    for (let y = 15; y <= 21; y++) {
        const pinch = (y === 18) ? 1 : 2;
        for (let dx = -pinch; dx <= pinch; dx++) {
            for (let dz = -pinch; dz <= pinch; dz++) {
                const isCore = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
                setVox(g, lx + dx, y, lz + dz, 'glaze', isCore ? PAL.amberCore : PAL.amberGlow, 'emissive_glow');
            }
        }
    }
    // Four slender bronze hourglass cage rods & domed bronze lantern cap (y = 15..25)
    for (const ox of [-3, 3]) {
        for (const oz of [-3, 3]) {
            paintBox(g, lx + ox, 15, lz + oz, lx + ox, 22, lz + oz, 'metal', PAL.bronzeDark, 'metal');
        }
    }
    paintBox(g, lx - 4, 22, lz - 4, lx + 4, 23, lz + 4, 'metal', PAL.bronzeMid, 'metal');
    paintBox(g, lx - 2, 24, lz - 2, lx + 2, 24, lz + 2, 'metal', PAL.bronzeBright, 'metal');
    setVox(g, lx, 25, lz, 'metal', PAL.bronzeBright, 'metal');

    // Twin glowing amber desert phosphor crystal clusters flanking the rib-shade hollow
    sculptPhosphorCrystalCluster(g, 42, 13, 45, 11);
    sculptPhosphorCrystalCluster(g, 68, 13, 44, 10);

    // 7. SLANTED CARAVAN WAYMARKER WOODEN SPEAR (X = 24..31, Z = 38..41, Y = 12..86)
    // Planted firmly in the western sand ridge and leaning slightly outward-west to (SPEAR_TOP_X, 86, SPEAR_TOP_Z)
    for (let y = 12; y <= 78; y++) {
        const t = (y - 12) / (78 - 12);
        const sx = Math.round(30 - t * 6); // 30 -> 24
        const sz = Math.round(41 - t * 3); // 41 -> 38
        const isWrap = (y >= 34 && y <= 40) || (y >= 64 && y <= 67);
        const isCollar = y === 68 || y === 77 || y === 78;
        const surf = isCollar ? 'metal' : 'timber';
        const hex = isCollar ? PAL.bronzeBright : (isWrap ? PAL.spearWrap : PAL.spearWood);
        const mat = isCollar ? 'metal' : 'wood';
        // 2x2 thick shaft guarantees 100% 6-connectivity even across slanted steps
        paintBox(g, sx, y, sz, sx + 1, y, sz + 1, surf, hex, mat);
    }
    // Forged-iron leaf-shaped spearhead atop shaft (Y = 79..86 at SPEAR_TOP_X = 24, SPEAR_TOP_Z = 38)
    paintBox(g, SPEAR_TOP_X, 79, SPEAR_TOP_Z, SPEAR_TOP_X + 1, 82, SPEAR_TOP_Z + 1, 'metal', PAL.ironTip, 'metal');
    paintBox(g, SPEAR_TOP_X, 83, SPEAR_TOP_Z, SPEAR_TOP_X, 86, SPEAR_TOP_Z, 'metal', PAL.boneIvory, 'metal');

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

    const g = buildBoneSandMoundGrid();
    const pennantGrid = buildCaravanPennantGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(pennantGrid, PENNANT_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.82,
        metalness: 0.18,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachPennantChild(
        handle,
        PENNANT_NODE,
        pennantGrid,
        [wx(SPEAR_TOP_X), wy(SPEAR_PENNANT_Y), wz(SPEAR_TOP_Z)],
        [wx(SPEAR_TOP_X), wy(SPEAR_PENNANT_Y), wz(SPEAR_TOP_Z)],
        lodLevel,
    );

    return handle;
}

export const buildVisual = build;
export default build;
