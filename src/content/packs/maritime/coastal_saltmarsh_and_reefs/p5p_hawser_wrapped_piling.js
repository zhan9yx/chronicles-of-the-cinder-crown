/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p5p_hawser_wrapped_piling.js
 * Phase 5 (Wave P5B29) Maritime Coastal Saltmarsh Prop Upgrade:
 * `c10_cst_hawser_wrapped_piling` (麻绳停泊桩 / Hawser-Wrapped Timber Dock Piling).
 * Pack: `pack_c10_coastal_saltmarsh_and_reefs`.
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

export const entryId = 'c10_cst_hawser_wrapped_piling';
export const ASSET_ID = entryId;
export const ASSET_META = Object.freeze({
    id: 'c10_cst_hawser_wrapped_piling',
    name: '麻绳停泊桩',
    nameEn: 'Hawser-Wrapped Timber Dock Piling',
    lore: '三根高低错落捆扎的浸水重木码头停泊桩群，桩脚附着灰白藤壶与暗绿海苔，木栈底盘盘绕粗麻缆绳；主桩中上段缠满粗麻绳索与铁箍系缆环，顶盖青铜帽停驻灰白海鸥，侧面铁钩悬暖光黄铜防风码头导航灯，随海风轻摆粗麻绳尾。',
    category: 'prop',
    functionalSlotType: 'decor',
    actionId: 'moor_vessel_to_hawser_piling',
    tags: Object.freeze(['maritime', 'coastal', 'prop', 'dock_piling', 'mooring']),
});

const VS = 0.018;
const GRID_W = 81;
const GRID_H = 112;
const GRID_D = 77;

// Exact occupied footprint envelope: X = 4..76 (1.314m), Z = 4..72 (1.242m)
const ENV_X0 = 4;
const ENV_X1 = 76;
const ENV_Z0 = 4;
const ENV_Z1 = 72;
const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 40.5 -> wx(40) === 0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 38.5 -> wz(38) === 0

// Kinetic wind-swaying hemp hawser tail hanging from front iron mooring ring on piling P2
const ROPE_X = 22;
const ROPE_Z = 56;
const ROPE_PIVOT_Y = 44;
const ROPE_NODE = 'hawser_wind_rope_tail';

const wx = (vx) => Number(((vx + 0.5 - OCC_MID_X) * VS).toFixed(4));
const wy = (vy) => Number((vy * VS).toFixed(4));
const wz = (vz) => Number(((vz + 0.5 - OCC_MID_Z) * VS).toFixed(4));

const PALETTE = Object.freeze({
    deckDark: 0x453425,
    deckMid: 0x634d39,
    deckLight: 0x7d654e,
    woodSoaked: 0x261d16,
    woodDark: 0x3b2a1e,
    woodMid: 0x573f2c,
    woodWeathered: 0x735b46,
    algaeDark: 0x224024,
    algaeGreen: 0x386332,
    barnacleGrey: 0x9fa6ab,
    barnacleWhite: 0xd5dce0,
    ironDark: 0x23272e,
    ironRust: 0x593728,
    copperPatina: 0x4b7d6f,
    brassDeep: 0x8f6b24,
    brassGold: 0xdba944,
    brassBright: 0xf7d46c,
    hempDark: 0x8c6f42,
    hempMid: 0xb5945b,
    hempLight: 0xd1b379,
    gullWhite: 0xf2f5f7,
    gullGrey: 0x8d99a6,
    gullWingTip: 0x2d333b,
    gullBeak: 0xf09c26,
    gullRedSpot: 0xd93426,
    amberGlow: 0xffc857,
    bulbCore: 0xffefad,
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
    shortName: 'hawser_wrapped_piling',
    category: 'prop',
    functionalSlotType: 'decor',
    footprintW: 1,
    footprintD: 1,
    heightM: 1.94,
    voxelSizeMeters: VS,
    groundOffsetY: 0,
    minY: 0,
    bounds: Object.freeze({
        min: Object.freeze({ x: -0.66, y: 0, z: -0.63 }),
        max: Object.freeze({ x: 0.66, y: 1.94, z: 0.63 }),
    }),
});

export const furnishingMeta = Object.freeze({
    role: 'harbor_mooring_piling',
    interactionType: 'moor_vessel_to_hawser_piling',
    wallAffinity: false,
    surfaceTopY: wy(4),
    lightRadiusM: 4.8,
    supportRects: Object.freeze([
        Object.freeze({
            id: 'wharf_plank_deck',
            xMin: -0.62,
            xMax: 0.62,
            zMin: -0.58,
            zMax: 0.58,
            y: wy(5),
        }),
    ]),
    interactionSockets: Object.freeze([
        makeSocket(
            'sock_mooring_cleat_front',
            'Tie Mooring Hawser to Piling',
            [0, 0, 0.94],
            [wx(ROPE_X), wy(ROPE_PIVOT_Y), wz(ROPE_Z)],
            [0, 0, 1.02]
        ),
        makeSocket(
            'sock_hawser_rope_tail',
            'Wind-Swaying Hawser Rope Tail',
            [wx(ROPE_X), 0, 0.92],
            [wx(ROPE_X), wy(ROPE_PIVOT_Y), wz(ROPE_Z)],
            [wx(ROPE_X), 0, 1.00],
            ROPE_NODE
        ),
    ]),
});

export const kineticParts = Object.freeze([
    Object.freeze({
        node: ROPE_NODE,
        mode: 'wind',
        axis: Object.freeze([1, 0, 0]),
        amplitudeRad: 0.18,
        speedRadPerSec: 1.35,
        pivotLocal: Object.freeze({
            x: wx(ROPE_X),
            y: wy(ROPE_PIVOT_Y),
            z: wz(ROPE_Z),
        }),
    }),
]);

export const atomicSpec = Object.freeze({
    version: 1,
    ports: Object.freeze([
        Object.freeze({
            id: 'station_harbor_mooring_piling',
            kind: 'station',
            domain: 'maritime',
            socket: 'sock_mooring_cleat_front',
            at: Object.freeze([wx(ROPE_X), wy(ROPE_PIVOT_Y), wz(ROPE_Z)]),
        }),
        Object.freeze({
            id: 'control_hawser_rope_tail',
            kind: 'control',
            socket: 'sock_hawser_rope_tail',
            node: ROPE_NODE,
            at: Object.freeze([wx(ROPE_X), wy(ROPE_PIVOT_Y), wz(ROPE_Z)]),
        }),
    ]),
});

// =============================================================================
// DETERMINISTIC VOXEL SCULPTING HELPERS
// =============================================================================

function setVox(g, x, y, z, surface, hex, mat = 'default') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
    g.set(ix, iy, iz, paint(surface, hex)(ix, iy, iz), mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = 'default') {
    const painter = paint(surface, hex);
    const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
    const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
    const az = Math.max(0, Math.floor(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
    for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
            for (let x = ax; x <= bx; x++) {
                g.set(x, y, z, painter(x, y, z), mat);
            }
        }
    }
}

function fillCylY(g, cx, cz, y0, y1, r, surface, hex, mat = 'default') {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
        for (let dz = -ri; dz <= ri; dz++) {
            for (let dx = -ri; dx <= ri; dx++) {
                if (dx * dx + dz * dz <= r2) {
                    setVox(g, cx + dx, y, cz + dz, surface, hex, mat);
                }
            }
        }
    }
}

// =============================================================================
// GEOMETRY BUILDERS
// =============================================================================

function buildWharfDeckAndCoiledHawser(g, isLod1) {
    // 1. Heavy weathered wooden dock stringers (y = 0..1) & cross-planks (y = 2..4)
    fillBox(g, ENV_X0, 0, ENV_Z0 + 2, ENV_X1, 1, ENV_Z0 + 8, 'timber', PALETTE.woodSoaked);
    fillBox(g, ENV_X0, 0, 35, ENV_X1, 1, 41, 'timber', PALETTE.woodSoaked);
    fillBox(g, ENV_X0, 0, ENV_Z1 - 8, ENV_X1, 1, ENV_Z1 - 2, 'timber', PALETTE.woodSoaked);

    // Individual weathered wharf planks along X with plank-seam grooves & iron spikes
    for (let z = ENV_Z0; z <= ENV_Z1; z++) {
        const isSeam = (z - ENV_Z0) % 9 === 8;
        const plankIdx = Math.floor((z - ENV_Z0) / 9);
        for (let x = ENV_X0; x <= ENV_X1; x++) {
            const topY = isSeam ? 3 : 4;
            for (let y = 2; y <= topY; y++) {
                let hex = plankIdx % 2 === 0 ? PALETTE.deckMid : PALETTE.deckLight;
                if (y < 4 || x <= ENV_X0 + 3 || x >= ENV_X1 - 3 || z <= ENV_Z0 + 3 || z >= ENV_Z1 - 3) {
                    hex = PALETTE.deckDark;
                }
                setVox(g, x, y, z, 'timber', hex);
            }
            // Rusty iron deck nails near stringers
            if (!isLod1 && !isSeam && (z - ENV_Z0) % 9 === 4 && (x === 10 || x === 70)) {
                setVox(g, x, 4, z, 'metal', PALETTE.ironRust, 'forged_metal');
            }
        }
    }

    // 2. Large Coiled Hemp Hawser resting on front-right deck corner (COIL_X = 56, COIL_Z = 54, y = 5..10)
    const coilX = 56;
    const coilZ = 54;
    for (let ring = 0; ring < 3; ring++) {
        const rBase = 5.5 + ring * 3.4;
        const yCenter = 6 + (ring === 1 ? 1 : 0);
        const steps = 64;
        for (let s = 0; s < steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const cx = Math.round(coilX + Math.cos(ang) * rBase);
            const cz = Math.round(coilZ + Math.sin(ang) * rBase);
            const twist = ((s + ring * 3) % 3);
            const hex = twist === 0 ? PALETTE.hempLight : (twist === 1 ? PALETTE.hempMid : PALETTE.hempDark);
            fillBox(g, cx - 1, 5, cz - 1, cx + 1, yCenter + 1, cz + 1, 'plaster', hex);
        }
    }
    // Second upper coil tier nestled cleanly on top (y = 8..10)
    if (!isLod1) {
        const steps = 48;
        for (let s = 0; s < steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const cx = Math.round(coilX + Math.cos(ang) * 8.2);
            const cz = Math.round(coilZ + Math.sin(ang) * 8.2);
            const hex = (s % 2 === 0) ? PALETTE.hempLight : PALETTE.hempMid;
            fillBox(g, cx - 1, 8, cz - 1, cx + 1, 10, cz + 1, 'plaster', hex);
        }
    }
    // Leading hawser line connecting deck coil cleanly to the piling cluster base (X = 36..49, Z = 44..52, y = 5..7)
    for (let i = 0; i <= 14; i++) {
        const lx = 36 + i;
        const lz = 44 + Math.round(i * 0.65);
        fillBox(g, lx - 1, 5, lz - 1, lx + 1, 7, lz + 1, 'plaster', i % 2 === 0 ? PALETTE.hempMid : PALETTE.hempDark);
    }
}

function buildBundledTimberPilings(g, isLod1) {
    // Three heavy staggered water-logged timber pilings
    const pilings = [
        { cx: 34, cz: 34, r: 9.2, h: 90, copperCap: true },   // Main tall piling
        { cx: 22, cz: 46, r: 7.8, h: 72, copperCap: false },  // Medium front-left piling
        { cx: 49, cz: 28, r: 7.6, h: 58, copperCap: false },  // Shorter rear-right piling
    ];

    for (const p of pilings) {
        const ri = Math.ceil(p.r);
        for (let y = 0; y <= p.h; y++) {
            // Slight organic taper & weathered bevel at very top
            const topBevel = y >= p.h - 2 ? (y - (p.h - 2)) * 0.65 : 0;
            const curR = p.r - topBevel;
            for (let dz = -ri; dz <= ri; dz++) {
                for (let dx = -ri; dx <= ri; dx++) {
                    const dist = Math.hypot(dx, dz);
                    if (dist > curR) continue;
                    const ang = Math.atan2(dz, dx);
                    const grain = Math.sin(ang * 9 + y * 0.08);

                    let hex;
                    if (y <= 18) {
                        // Dark tidal soaked wood
                        hex = grain > 0.3 ? PALETTE.woodDark : PALETTE.woodSoaked;
                    } else if (y <= 34) {
                        hex = grain > 0.2 ? PALETTE.woodMid : PALETTE.woodDark;
                    } else {
                        hex = grain > 0.35 ? PALETTE.woodWeathered : (grain < -0.35 ? PALETTE.woodDark : PALETTE.woodMid);
                    }
                    setVox(g, p.cx + dx, y, p.cz + dz, 'timber', hex);
                }
            }
        }

        // Barnacles & dark wet sea-moss encrusted around the waterline base (y = 5..23)
        for (let y = 5; y <= 23; y++) {
            const steps = isLod1 ? 16 : 36;
            for (let s = 0; s < steps; s++) {
                const ang = (s / steps) * Math.PI * 2;
                const bx = Math.round(p.cx + Math.cos(ang) * (p.r + 0.3));
                const bz = Math.round(p.cz + Math.sin(ang) * (p.r + 0.3));
                const hash = Math.abs(Math.sin(bx * 1.7 + y * 2.3 + bz * 1.3));
                if (y <= 15 && hash > 0.78) {
                    setVox(g, bx, y, bz, 'ashlar', hash > 0.89 ? PALETTE.barnacleWhite : PALETTE.barnacleGrey);
                } else if (y <= 21 && hash < 0.28) {
                    setVox(g, bx, y, bz, 'plaster', hash < 0.14 ? PALETTE.algaeGreen : PALETTE.algaeDark);
                }
            }
        }

        // Weathered verdigris copper cap on tall piling, forged-iron rim band on medium/short pilings
        if (p.copperCap) {
            fillCylY(g, p.cx, p.cz, p.h + 1, p.h + 2, p.r - 0.8, 'metal', PALETTE.copperPatina, 'forged_metal');
            fillCylY(g, p.cx, p.cz, p.h + 3, p.h + 3, p.r - 2.0, 'metal', PALETTE.brassDeep, 'forged_metal');
        } else {
            fillCylY(g, p.cx, p.cz, p.h - 4, p.h - 2, p.r + 0.4, 'metal', PALETTE.ironDark, 'forged_metal');
        }
    }

    // Heavy Forged-Iron Binding Hoops clamping all three pilings together (y = 28..31 & y = 50..53)
    for (const bandY of [28, 50]) {
        for (const p of pilings) {
            if (bandY > p.h - 4) continue;
            const steps = 40;
            for (let s = 0; s < steps; s++) {
                const ang = (s / steps) * Math.PI * 2;
                const ix = Math.round(p.cx + Math.cos(ang) * (p.r + 0.6));
                const iz = Math.round(p.cz + Math.sin(ang) * (p.r + 0.6));
                fillBox(g, ix, bandY, iz, ix, bandY + 2, iz, 'metal', (s % 5 === 0) ? PALETTE.ironRust : PALETTE.ironDark, 'forged_metal');
            }
        }
    }

    // Thick Helical Hemp Hawser Coils wrapped tightly around the mid-upper piling bundle (y = 34..49)
    for (const p of [pilings[0], pilings[1]]) {
        const turns = 4;
        const steps = isLod1 ? 80 : 160;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const ang = t * Math.PI * 2 * turns;
            const ry = 35 + Math.round(t * 14);
            const rx = Math.round(p.cx + Math.cos(ang) * (p.r + 1.1));
            const rz = Math.round(p.cz + Math.sin(ang) * (p.r + 1.1));
            const hex = (i % 3 === 0) ? PALETTE.hempLight : ((i % 3 === 1) ? PALETTE.hempMid : PALETTE.hempDark);
            fillBox(g, rx - 1, ry - 1, rz - 1, rx + 1, ry + 1, rz + 1, 'plaster', hex);
        }
    }

    // Stout Forged-Iron Mooring Ring & Cleat Bracket on Front Face of Piling P2 (X = 22, Z = 54..57, y = 43..47)
    fillBox(g, ROPE_X - 2, 44, 52, ROPE_X + 2, 47, 56, 'metal', PALETTE.ironDark, 'forged_metal');
    setVox(g, ROPE_X, 44, ROPE_Z, 'metal', PALETTE.brassGold, 'forged_metal');
}

function buildPerchedSeagull(g, isLod1) {
    // Pure-voxel coastal seagull perched atop main piling P1 (X = 34, Z = 34, y = 94..108)
    const gx = 34;
    const gz = 34;

    // Two slender orange legs & webbed feet resting cleanly on copper cap (y = 94..96)
    fillBox(g, gx - 2, 94, gz, gx - 2, 96, gz + 1, 'plaster', PALETTE.gullBeak);
    fillBox(g, gx + 2, 94, gz, gx + 2, 96, gz + 1, 'plaster', PALETTE.gullBeak);
    setVox(g, gx - 2, 94, gz + 2, 'plaster', PALETTE.gullBeak);
    setVox(g, gx + 2, 94, gz + 2, 'plaster', PALETTE.gullBeak);

    // Plump white seagull torso (y = 97..101, Z = 30..39)
    fillBox(g, gx - 3, 97, gz - 4, gx + 3, 100, gz + 4, 'plaster', PALETTE.gullWhite);
    fillBox(g, gx - 2, 101, gz - 3, gx + 2, 101, gz + 3, 'plaster', PALETTE.gullWhite);
    // Grey folded mantle & wings on left/right flanks with dark wingtips extending back
    fillBox(g, gx - 4, 98, gz - 5, gx - 3, 101, gz + 2, 'plaster', PALETTE.gullGrey);
    fillBox(g, gx + 3, 98, gz - 5, gx + 4, 101, gz + 2, 'plaster', PALETTE.gullGrey);
    fillBox(g, gx - 2, 101, gz - 5, gx + 2, 101, gz + 1, 'plaster', PALETTE.gullGrey);
    // Dark charcoal wingtips & tail feathers at rear (Z = 25..29)
    fillBox(g, gx - 2, 99, gz - 8, gx + 2, 100, gz - 5, 'plaster', PALETTE.gullWingTip);
    fillBox(g, gx - 1, 98, gz - 9, gx + 1, 99, gz - 8, 'plaster', PALETTE.gullWhite);

    // White neck & head facing forward (+Z) (y = 102..107, Z = 36..40)
    fillBox(g, gx - 2, 102, gz + 2, gx + 2, 103, gz + 5, 'plaster', PALETTE.gullWhite);
    fillBox(g, gx - 2, 104, gz + 2, gx + 2, 107, gz + 6, 'plaster', PALETTE.gullWhite);
    // Glossy dark eyes
    if (!isLod1) {
        setVox(g, gx - 2, 105, gz + 5, 'plaster', PALETTE.gullWingTip);
        setVox(g, gx + 2, 105, gz + 5, 'plaster', PALETTE.gullWingTip);
    }
    // Yellow-orange beak with tiny crimson spot near tip (Z = 41..44)
    fillBox(g, gx - 1, 104, gz + 7, gx + 1, 105, gz + 9, 'plaster', PALETTE.gullBeak);
    setVox(g, gx, 104, gz + 10, 'plaster', PALETTE.gullRedSpot);
}

function buildHarborNavigationLantern(g, isLod1) {
    // Stormproof Brass & Glass Harbor Navigation Lantern hanging from wrought-iron side hook on main piling P1
    // Bracket projects right from P1 (X = 42..54, Z = 34, y = 78..81)
    const lx = 53;
    const lz = 34;

    fillBox(g, 42, 79, lz - 1, lx + 2, 81, lz + 1, 'metal', PALETTE.ironDark, 'forged_metal');
    // Curved lower iron scroll support
    for (let i = 0; i <= 7; i++) {
        fillBox(g, 42 + i, 72 + i, lz, 43 + i, 73 + i, lz, 'metal', PALETTE.ironDark, 'forged_metal');
    }
    // Vertical brass hanger bail down to lantern chimney (y = 75..79)
    fillBox(g, lx, 75, lz, lx, 79, lz, 'metal', PALETTE.brassGold, 'forged_metal');

    // Brass vented chimney dome cap (y = 71..75)
    fillBox(g, lx - 1, 74, lz - 1, lx + 1, 75, lz + 1, 'metal', PALETTE.brassBright, 'forged_metal');
    fillBox(g, lx - 3, 72, lz - 3, lx + 3, 73, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
    fillBox(g, lx - 4, 71, lz - 4, lx + 4, 71, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');

    // Four sturdy brass corner guard bars (y = 63..70)
    for (const dx of [-3, 3]) {
        for (const dz of [-3, 3]) {
            fillBox(g, lx + dx, 63, lz + dz, lx + dx, 70, lz + dz, 'metal', PALETTE.brassGold, 'forged_metal');
        }
    }

    // Large 5x7x5 warm-amber emissive navigation lamp core (y = 64..70), glowing brightly 360 degrees at night!
    fillBox(g, lx - 2, 64, lz - 2, lx + 2, 70, lz + 2, 'plaster', PALETTE.amberGlow, 'emissive_glow');
    if (!isLod1) {
        fillBox(g, lx - 1, 65, lz - 1, lx + 1, 69, lz + 1, 'plaster', PALETTE.bulbCore, 'emissive_glow');
    }

    // Heavy brass oil reservoir base & bottom ring (y = 60..63)
    fillBox(g, lx - 4, 62, lz - 4, lx + 4, 63, lz + 4, 'metal', PALETTE.brassGold, 'forged_metal');
    fillBox(g, lx - 3, 60, lz - 3, lx + 3, 61, lz + 3, 'metal', PALETTE.brassDeep, 'forged_metal');
}

function buildWindRopeTailGrid() {
    // Centered odd grid (9 x 25 x 9, center = 4, 4, top eye loop at y = 23..24)
    const sg = new VoxelCraftGrid(9, 25, 9, { voxelSizeMeters: VS });
    const C = 4;

    // Top iron shackle & spliced hemp eye loop (y = 20..24)
    fillBox(sg, C, 22, C, C, 24, C, 'metal', PALETTE.ironDark, 'forged_metal');
    fillBox(sg, C - 1, 19, C - 1, C + 1, 21, C + 1, 'plaster', PALETTE.hempMid);

    // Heavy braided hanging hemp hawser tail with gentle S-curve (y = 6..19)
    for (let y = 6; y <= 19; y++) {
        const swayZ = Math.round(1.2 * Math.sin((y / 19) * Math.PI));
        const hex = (y % 3 === 0) ? PALETTE.hempLight : ((y % 3 === 1) ? PALETTE.hempMid : PALETTE.hempDark);
        fillBox(sg, C - 1, y, C + swayZ - 1, C + 1, y, C + swayZ + 1, 'plaster', hex);
    }

    // Heavy Monkey-Fist Mooring Knot & Brass Weight Ring at bottom (y = 0..5)
    fillBox(sg, C - 2, 2, C - 2, C + 2, 5, C + 2, 'plaster', PALETTE.hempLight);
    fillBox(sg, C - 1, 1, C - 1, C + 1, 1, C + 1, 'plaster', PALETTE.hempDark);
    setVox(sg, C, 0, C, 'metal', PALETTE.brassGold, 'forged_metal');

    return sg;
}

function attachKineticChild(parentHandle, nodeName, subGrid, worldPivot, shiftY, lodLevel) {
    const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
        lodLevel,
        roughness: 0.68,
        metalness: 0.25,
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
    buildWharfDeckAndCoiledHawser(g, isLod1);
    buildBundledTimberPilings(g, isLod1);
    buildPerchedSeagull(g, isLod1);
    buildHarborNavigationLantern(g, isLod1);

    const ropeGrid = buildWindRopeTailGrid();

    effectiveCtx?.inspectGrid?.(g, 'root');
    effectiveCtx?.inspectGrid?.(ropeGrid, ROPE_NODE);

    const handle = finish(resolvedId, g, effectiveCtx, {
        roughness: 0.64,
        metalness: 0.36,
        groundOffsetY: 0,
        furnishingMeta,
        atomicSpec,
        kineticParts,
    });

    attachKineticChild(
        handle,
        ROPE_NODE,
        ropeGrid,
        [wx(ROPE_X), wy(ROPE_PIVOT_Y), wz(ROPE_Z)],
        +(-23.5 * VS).toFixed(5),
        lodLevel
    );

    return handle;
}

export const buildVisual = build;
export default build;
