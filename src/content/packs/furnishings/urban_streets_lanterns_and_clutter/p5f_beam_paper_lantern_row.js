/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_beam_paper_lantern_row.js
 * Phase 5 (Wave P5B02) Furnishing/Lighting Upgrade:
 * `c10_urb_beam_paper_lantern_row` (木梁纸灯串 / Timber-Beam Paper Lantern Row).
 * Pack: `pack_c10_urban_streets_lanterns_and_clutter`.
 *
 * Pure deterministic hard-voxel module. Zero side effects at module top-level.
 */

function Vector3(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
Vector3.prototype.set = function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; };
Vector3.prototype.copy = function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; };
Vector3.prototype.clone = function () { return new Vector3(this.x, this.y, this.z); };
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
Euler.prototype.set = function (x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; };
Euler.prototype.copy = function (e) { this.x = e.x; this.y = e.y; this.z = e.z; this.order = e.order ?? 'XYZ'; return this; };
Euler.prototype.clone = function () { return new Euler(this.x, this.y, this.z, this.order); };
function Quaternion(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
Quaternion.prototype.set = function (x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; };
Quaternion.prototype.copy = function (q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; };
Quaternion.prototype.clone = function () { return new Quaternion(this.x, this.y, this.z, this.w); };
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_beam_paper_lantern_row';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_urb_beam_paper_lantern_row',
    name: '木梁纸灯串',
    nameEn: 'Timber-Beam Paper Lantern Row',
    lore: '双立柱榫接雕花横梁，梁下并排垂挂三盏朱红与暖杏油纸灯笼，黑漆木箍配金黄穗须，烘托夜市热闹烟火。',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    interactionActionId: 'light_festival_paper_lanterns',
    tags: Object.freeze(['furnishing', 'urban', 'lighting', 'paper_lantern', 'night_market']),
});

const VS = 0.025;
const GRID_W = 104;
const GRID_H = 100;
const GRID_D = 32;

// Exact occupied footprint envelope: X = 4..99 (2.40m), Z = 4..27 (0.60m)
const ENV_X0 = 4;
const ENV_X1 = 99;
const ENV_Z0 = 4;
const ENV_Z1 = 27;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 52.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 16.0

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const WEST_LANTERN_NODE = 'lantern_west_vermilion';
const CENTER_LANTERN_NODE = 'lantern_center_apricot';
const EAST_LANTERN_NODE = 'lantern_east_vermilion';

const PALETTE = Object.freeze({
    stoneDark: 0x4b5059,
    stoneMid: 0x6b727d,
    stoneLight: 0x9198a3,
    stoneJoint: 0x353940,
    woodDark: 0x4a2c18,
    woodMid: 0x734627,
    woodWarm: 0x965f37,
    lacquerBlack: 0x1e1918,
    ironDark: 0x262324,
    ironMid: 0x453e3d,
    brassGold: 0xebb83e,
    brassDeep: 0x9c6e1c,
    roofTileDark: 0x2c323b,
    roofTileMid: 0x414a57,
    vermilionRed: 0xd9362e,
    vermilionDeep: 0xa6231e,
    apricotWarm: 0xffb85c,
    apricotDeep: 0xd98c36,
    tasselGold: 0xf2c94c,
    glowWarm: 0xffe49e,
    glowApricot: 0xffc86b,
    glowCrimson: 0xff8052,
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
    shortName: 'beam_paper_lantern_row',
    category: 'furnishing',
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -1.2, y: 0, z: -0.3 }),
        max: Object.freeze({ x: 1.2, y: 2.4, z: 0.3 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'street_lantern_arch',
    interactionType: 'light_festival_paper_lanterns',
    wallAffinity: false,
    lightRadiusM: 7.5,
    interactionSockets: Object.freeze([
        makeSocket('sock_lantern_west', '西侧朱红油纸灯笼', [wx(29), 0, wz(34)], [wx(29), wy(58), wz(15.5)], [wx(29), 0, wz(38)], WEST_LANTERN_NODE),
        makeSocket('sock_lantern_center', '中轴暖杏主纸灯笼', [wx(52), 0, wz(34)], [wx(52), wy(56), wz(15.5)], [wx(52), 0, wz(38)], CENTER_LANTERN_NODE),
        makeSocket('sock_lantern_east', '东侧朱红油纸灯笼', [wx(75), 0, wz(34)], [wx(75), wy(58), wz(15.5)], [wx(75), 0, wz(38)], EAST_LANTERN_NODE),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: WEST_LANTERN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.14,
        speed: 1.2,
        pivot: Object.freeze([wx(29), wy(73.5), wz(15.5)]),
    }),
    Object.freeze({
        node: CENTER_LANTERN_NODE,
        mode: 'oscillate',
        axis: Object.freeze([0, 0, 1]),
        amplitude: 0.12,
        speed: 1.05,
        pivot: Object.freeze([wx(52), wy(73.5), wz(15.5)]),
    }),
    Object.freeze({
        node: EAST_LANTERN_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitude: 0.14,
        speed: 1.28,
        pivot: Object.freeze([wx(75), wy(73.5), wz(15.5)]),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'light_lantern_west',
            kind: 'light',
            socket: 'sock_lantern_west',
            node: WEST_LANTERN_NODE,
            at: Object.freeze([wx(29), wy(58), wz(15.5)]),
        }),
        Object.freeze({
            id: 'light_lantern_center',
            kind: 'light',
            socket: 'sock_lantern_center',
            node: CENTER_LANTERN_NODE,
            at: Object.freeze([wx(52), wy(56), wz(15.5)]),
        }),
        Object.freeze({
            id: 'light_lantern_east',
            kind: 'light',
            socket: 'sock_lantern_east',
            node: EAST_LANTERN_NODE,
            at: Object.freeze([wx(75), wy(58), wz(15.5)]),
        }),
    ]),
});

function hash3(x, y, z) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function stoneTone(x, y, z) {
    if ((x % 8 === 0) || (z % 6 === 0)) return PALETTE.stoneJoint;
    const n = hash3(x, y, z);
    if (n < 0.32) return PALETTE.stoneDark;
    if (n > 0.72) return PALETTE.stoneLight;
    return PALETTE.stoneMid;
}

function woodTone(x, y, z) {
    const n = hash3(x, y, z);
    if (n < 0.3) return PALETTE.woodDark;
    if (n > 0.74) return PALETTE.woodWarm;
    return PALETTE.woodMid;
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

    // 1. Grounded Bluestone Street Threshold Curb (exact envelope X=4..99, Z=4..27, y=0..2)
    paintBox(g, ENV_X0, 0, ENV_Z0, ENV_X1, 2, ENV_Z1, 'ashlar', stoneTone, 'stone');
    // Recessed orthogonal cobblestone walkway strip between the two posts
    paintBox(g, 22, 2, 7, 81, 2, 24, 'ashlar', (x, y, z) => {
        const row = Math.floor(z / 4);
        const sx = x + ((row & 1) * 3);
        if ((z % 4 === 0) || (sx % 6 === 0)) return PALETTE.stoneJoint;
        return ((Math.floor(sx / 6) + row) & 1) === 0 ? PALETTE.stoneDark : PALETTE.stoneMid;
    }, 'stone');

    // 2. Twin Carved Stone Drum Pedestals & Mortised Timber Posts (cx = 12 & 91, cz = 15..16)
    for (const cx of [12, 91]) {
        paintBox(g, cx - 6, 3, 9, cx + 6, 7, 22, 'ashlar', stoneTone, 'stone');
        paintBox(g, cx - 5, 8, 10, cx + 5, 13, 21, 'ashlar', PALETTE.stoneLight, 'stone');
        // Forged-iron & brass collar at post foot
        paintBox(g, cx - 4, 14, 11, cx + 4, 16, 20, 'metal', PALETTE.ironDark, 'forged_metal');
        paintBox(g, cx - 4, 15, 11, cx + 4, 15, 20, 'metal', PALETTE.brassGold, 'forged_metal');

        // Main chamfered cedar timber post (y=17..86)
        paintBox(g, cx - 3, 17, 12, cx + 3, 86, 19, 'timber', woodTone, 'timber');
        // Iron strap bands with brass rivets along the post
        for (const by of [34, 62]) {
            paintBox(g, cx - 4, by, 11, cx + 4, by + 2, 20, 'metal', PALETTE.ironDark, 'forged_metal');
            paintBox(g, cx - 1, by + 1, 11, cx + 1, by + 1, 20, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Twin Grounded Foot-Bollard Warm Market Lamps beside the posts (emissive_glow 2x3x2 >= 2x2x2)
    for (const lx of [20, 81]) {
        paintBox(g, lx, 3, 14, lx + 3, 6, 17, 'ashlar', PALETTE.stoneDark, 'stone');
        paintBox(g, lx, 7, 14, lx + 3, 7, 17, 'metal', PALETTE.ironDark, 'forged_metal');
        paintBox(g, lx + 1, 8, 15, lx + 2, 10, 16, 'plaster', PALETTE.glowWarm, 'emissive_glow');
        paintBox(g, lx, 11, 14, lx + 3, 12, 17, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    // 3. Carved Mortised Knee Braces & Double-Tier Timber Crossbeam (y=64..86)
    for (let s = 0; s < 10; s++) {
        const y = 65 + s;
        // Left inner brace (x = 16..25)
        paintBox(g, 15 + s, y, 14, 17 + s, y + 1, 17, 'timber', PALETTE.woodDark, 'timber');
        // Right inner brace (x = 87..78)
        paintBox(g, 86 - s, y, 14, 88 - s, y + 1, 17, 'timber', PALETTE.woodDark, 'timber');
    }
    // Lower tie-beam (x=6..97, y=75..78)
    paintBox(g, 6, 75, 13, 97, 78, 18, 'timber', woodTone, 'timber');
    // Upper main carved lintel beam (x=4..99, y=83..86)
    paintBox(g, 4, 83, 12, 99, 86, 19, 'timber', woodTone, 'timber');
    // Brass beam end-caps
    paintBox(g, 4, 83, 12, 6, 86, 19, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 97, 83, 12, 99, 86, 19, 'metal', PALETTE.brassGold, 'forged_metal');
    // Openwork carved lattice struts between lower & upper beams (y=79..82)
    for (let sx = 18; sx <= 85; sx += 7) {
        paintBox(g, sx, 79, 14, sx + 1, 82, 17, 'timber', PALETTE.woodDark, 'timber');
    }
    // Central carved gilded festival plaque on beam center (x=45..58, y=78..85)
    paintBox(g, 45, 78, 11, 58, 85, 20, 'metal', PALETTE.lacquerBlack, 'timber');
    paintBox(g, 46, 79, 11, 57, 84, 20, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 49, 80, 11, 54, 83, 20, 'plaster', PALETTE.glowWarm, 'emissive_rune');

    // 4. Miniature Pitched Tile Weather-Eave Roof atop Crossbeam (y=87..95)
    for (let s = 0; s <= 7; s++) {
        const y = 87 + s;
        const z0 = 7 + s;
        const z1 = 24 - s;
        const x0 = 5 + Math.floor(s * 0.6);
        const x1 = 98 - Math.floor(s * 0.6);
        if (z0 > z1) break;
        paintBox(g, x0, y, z0, x1, y, z1, 'tile', (px, py, pz) => (
            (px % 4 === 0) ? PALETTE.roofTileMid : PALETTE.roofTileDark
        ), 'tile');
    }
    // Upturned brass ridge crest & finial horns (y=94..96)
    paintBox(g, 9, 94, 15, 94, 95, 16, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 8, 95, 15, 10, 96, 16, 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, 93, 95, 15, 95, 96, 16, 'metal', PALETTE.brassGold, 'forged_metal');

    // 5. Three Forged-Iron & Brass Lantern Hanging Hooks under Tie-Beam (x = 29, 52, 75, y = 73..75)
    for (const hx of [29, 52, 75]) {
        paintBox(g, hx - 1, 74, 15, hx, 75, 16, 'metal', PALETTE.ironDark, 'forged_metal');
        paintBox(g, hx - 1, 73, 15, hx, 73, 16, 'metal', PALETTE.brassGold, 'forged_metal');
    }

    return g;
}

function buildPaperLanternGrid(bodyHex, bodyDeepHex, glowHex, radius, bodyHeight) {
    const dimXZ = radius * 2 + 4;
    const tasselLen = 7;
    const cordLen = 4;
    const dimY = tasselLen + bodyHeight + cordLen + 4;
    const g = new VoxelCraftGrid(dimXZ, dimY, dimXZ, { voxelSizeMeters: VS });
    const c = (dimXZ - 1) * 0.5;
    const bodyBot = tasselLen + 2;
    const bodyTop = bodyBot + bodyHeight - 1;
    const bodyMid = (bodyBot + bodyTop) * 0.5;
    const ry = bodyHeight * 0.5;

    // Top hanging cord & brass cap ring
    paintBox(g, Math.floor(c), bodyTop + 1, Math.floor(c), Math.ceil(c), dimY - 1, Math.ceil(c), 'metal', PALETTE.ironDark, 'forged_metal');
    paintBox(g, Math.floor(c) - 2, bodyTop, Math.floor(c) - 2, Math.ceil(c) + 2, bodyTop + 1, Math.ceil(c) + 2, 'metal', PALETTE.lacquerBlack, 'timber');
    paintBox(g, Math.floor(c) - 1, bodyTop + 2, Math.floor(c) - 1, Math.ceil(c) + 1, bodyTop + 2, Math.ceil(c) + 1, 'metal', PALETTE.brassGold, 'forged_metal');

    // Ellipsoidal ribbed oiled-paper lantern body with glowing inner core visible through vertical ribs
    for (let y = bodyBot; y <= bodyTop; y++) {
        const ny = (y - bodyMid) / (ry + 0.6);
        const rHere = radius * Math.sqrt(Math.max(0.15, 1 - ny * ny));
        for (let z = 0; z < dimXZ; z++) {
            for (let x = 0; x < dimXZ; x++) {
                const dist = Math.hypot(x - c, z - c);
                if (dist <= rHere) {
                    const isRim = dist >= rHere - 1.35;
                    if (!isRim) {
                        // Solid glowing inner lantern core (>= 2x2x2)
                        const col = paint('plaster', glowHex)(x, y, z);
                        g.set(x, y, z, col, 'emissive_glow');
                    } else {
                        const ang = Math.atan2(z - c, x - c);
                        const rib = Math.abs(Math.sin(ang * 4)) < 0.24;
                        const isBand = (y === bodyBot || y === bodyTop);
                        if (isBand) {
                            g.set(x, y, z, paint('timber', PALETTE.lacquerBlack)(x, y, z), 'timber');
                        } else if (rib) {
                            g.set(x, y, z, paint('timber', bodyDeepHex)(x, y, z), 'timber');
                        } else {
                            // Translucent glowing oiled-paper panels on all 4 sides
                            g.set(x, y, z, paint('plaster', y % 2 === 0 ? bodyHex : glowHex)(x, y, z), 'emissive_glow');
                        }
                    }
                }
            }
        }
    }

    // Bottom lacquer wooden hoop, brass tassel bead & golden tassel fringe (hard voxels)
    paintBox(g, Math.floor(c) - 2, bodyBot - 1, Math.floor(c) - 2, Math.ceil(c) + 2, bodyBot, Math.ceil(c) + 2, 'timber', PALETTE.lacquerBlack, 'timber');
    paintBox(g, Math.floor(c), bodyBot - 2, Math.floor(c), Math.ceil(c), bodyBot - 2, Math.ceil(c), 'metal', PALETTE.brassGold, 'forged_metal');
    paintBox(g, Math.floor(c), 1, Math.floor(c), Math.ceil(c), bodyBot - 3, Math.ceil(c), 'tile', PALETTE.tasselGold, 'tile');

    return { grid: g, pivotLocalY: (dimY - 1.5) * VS };
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, pivotLocalY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.55,
        metalness: 0.22,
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
    const westLantern = buildPaperLanternGrid(PALETTE.vermilionRed, PALETTE.vermilionDeep, PALETTE.glowCrimson, 5, 13);
    const centerLantern = buildPaperLanternGrid(PALETTE.apricotWarm, PALETTE.apricotDeep, PALETTE.glowWarm, 6, 15);
    const eastLantern = buildPaperLanternGrid(PALETTE.vermilionRed, PALETTE.vermilionDeep, PALETTE.glowCrimson, 5, 13);

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(westLantern.grid, WEST_LANTERN_NODE);
    effectiveCtx?.inspectGrid?.(centerLantern.grid, CENTER_LANTERN_NODE);
    effectiveCtx?.inspectGrid?.(eastLantern.grid, EAST_LANTERN_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.72,
        metalness: 0.25,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    // Pivot-centered kinetic paper lanterns (ZERO double offset)
    attachKineticChild(handle, WEST_LANTERN_NODE, westLantern.grid, [wx(29), wy(73.5), wz(15.5)], +westLantern.pivotLocalY.toFixed(5), lodLevel);
    attachKineticChild(handle, CENTER_LANTERN_NODE, centerLantern.grid, [wx(52), wy(73.5), wz(15.5)], +centerLantern.pivotLocalY.toFixed(5), lodLevel);
    attachKineticChild(handle, EAST_LANTERN_NODE, eastLantern.grid, [wx(75), wy(73.5), wz(15.5)], +eastLantern.pivotLocalY.toFixed(5), lodLevel);

    handle.voxelSizeMeters = VS;
    handle.metrics = Object.freeze({
        ...handle.stats,
        voxelSizeMeters: VS,
        minY: handle.bounds?.min?.y ?? 0,
        bounds: handle.bounds,
        megaFixtureJustification: '2.40x2.425x0.600m archway beam fixture (>2.4m height); VS=0.025m aligned with pack index override',
    });

    return handle;
}

export const buildVisual = build;
export default build;
