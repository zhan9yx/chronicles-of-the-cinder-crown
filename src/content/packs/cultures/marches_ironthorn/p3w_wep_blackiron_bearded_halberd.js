/**
 * @file src/content/packs/cultures/marches_ironthorn/p3w_wep_blackiron_bearded_halberd.js
 * Wave P3A30 - Portable Weapon (AtomicSpec v1 `item`):
 * `c3_it_wep_blackiron_bearded_halberd` - 黑铁胡须战戟
 * (Blackiron Bearded Halberd).
 *
 * Sculpted at 8mm voxel resolution (<= 0.009m, ~2.04m Ironthorn Marches frontier halberd
 * resting directly on its forged black-iron butt spike at Y = 0 - NO welded display base):
 *  - Heavy hammered black-iron bearded axe head (`metallic_forged`) with pierced neck
 *    relief eye, thorn-notched spine, and frost-patterned cold-steel honed cutting edge.
 *  - Curved dorsal armor-piercing fluke hook with thorn barbs and tall diamond-section
 *    thrusting spear spike crowning the socket.
 *  - Spiked black-iron throat collars (`钉刺铁箍`), riveted shaft langets, charred-wood
 *    octagonal haft with stitched weathered-leather grip wraps, and iron butt spike.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_it_wep_blackiron_bearded_halberd';
export const entryId = id;

const VS = 0.008; // 8mm frontier forge craft (<= 0.009m)
const DIM_X = 64; // 0.512m grid span
const DIM_Y = 260; // 2.080m grid span
const DIM_Z = 24; // 0.192m grid span
const CX = 32;
const CZ = 12;

const MAT_METAL = 'iron';
const MAT_TIMBER = 'timber';
const MAT_LEATHER = 'fur';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.392, 2.04, 0.104]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'halberd',
      'polearm',
      'ironthorn',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Forged black iron (Ironthorn Marches dark scale iron)
const BLACKIRON_DEEP = 0x1c2026;
const BLACKIRON_DARK = 0x272c34;
const BLACKIRON_MID = 0x363d47;
const BLACKIRON_LIGHT = 0x4b5462;
const BLACKIRON_PAL = [BLACKIRON_DEEP, BLACKIRON_DARK, BLACKIRON_MID, BLACKIRON_LIGHT];

// Frost-patterned cold-steel cutting edge (`霜纹寒钢刃口`)
const FROST_BAND = 0x768fa6;
const FROST_STEEL = 0x9db4c9;
const FROST_BRIGHT = 0xc5daf0;
const FROST_EDGE = 0xe4f1fc;

// Charred frontier hardwood shaft (`焦木`)
const CHAR_DEEP = 0x1f1916;
const CHAR_DARK = 0x2e241f;
const CHAR_MID = 0x3f322a;
const CHAR_WARM = 0x524136;
const CHAR_PAL = [CHAR_DEEP, CHAR_DARK, CHAR_MID, CHAR_WARM];

// Stitched weathered leather grip wrap (`缠皮`)
const LEATHER_SEAM = 0x291711;
const LEATHER_DARK = 0x40241b;
const LEATHER_MID = 0x573225;
const LEATHER_LIGHT = 0x6e4130;
const LEATHER_PAL = [LEATHER_DARK, LEATHER_MID, LEATHER_LIGHT];

function setThornRing(g, cy, baseR, spikeLen) {
  // Spiked black-iron collar ring (`钉刺铁箍`)
  for (let dy = -1; dy <= 1; dy++) {
    const y = cy + dy;
    const r = dy === 0 ? baseR + 0.35 : baseR;
    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const n = hash3(CX + dx, y, CZ + dz);
        g.set(CX + dx, y, CZ + dz, pickPalette(BLACKIRON_PAL, 0.25 + n * 0.7), MAT_METAL);
      }
    }
  }
  // Four cardinal iron thorns protruding outward
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [vx, vz] of dirs) {
    for (let s = 1; s <= spikeLen; s++) {
      const gx = Math.round(CX + vx * (baseR + s * 0.85));
      const gz = Math.round(CZ + vz * (baseR + s * 0.85));
      g.set(gx, cy, gz, s === spikeLen ? FROST_STEEL : BLACKIRON_LIGHT, MAT_METAL);
    }
  }
}

function sculptHalberd(g) {
  // ---------------------------------------------------------------------------
  // 1. Forged Black-Iron Butt Spike (`铁尾锥`, y = 0..19)
  //    Rests directly on its tapered tip at Y = 0 (NO welded base)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 19; y++) {
    let r = 2.4;
    if (y === 0) r = 0.85;
    else if (y <= 10) r = 0.9 + (y / 10) * 1.55;
    else if (y <= 18) r = 2.45;
    else r = 2.8;

    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        // Diamond square-section spike tip tapering up into octagonal socket
        const ok = y <= 10
          ? (Math.abs(dx) + Math.abs(dz) <= r + 0.35)
          : (Math.hypot(dx, dz) <= r);
        if (!ok) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);
        const col = y <= 4 ? FROST_STEEL : pickPalette(BLACKIRON_PAL, 0.2 + n * 0.7);
        g.set(x, y, z, col, MAT_METAL);
      }
    }
  }
  setThornRing(g, 19, 2.75, 2);

  // ---------------------------------------------------------------------------
  // 2. Charred-Wood Octagonal Shaft & Weathered Leather Grip Wraps (y = 20..176)
  // ---------------------------------------------------------------------------
  for (let y = 20; y <= 176; y++) {
    const inLowerGrip = y >= 46 && y <= 78;
    const inUpperGrip = y >= 112 && y <= 144;
    const inGrip = inLowerGrip || inUpperGrip;

    let rx = 2.42;
    let rz = 2.15;
    if (y >= 162) {
      const flare = (y - 162) / 14;
      rx += flare * 0.45;
      rz += flare * 0.4;
    }
    if (inGrip) {
      rx += 0.32;
      rz += 0.32;
    }

    const xCeil = Math.ceil(rx + 0.5);
    const zCeil = Math.ceil(rz + 0.5);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const nx = Math.abs(dx) / rx;
        const nz = Math.abs(dz) / rz;
        if (nx > 1.0 || nz > 1.0 || nx + nz > 1.44) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Twin forged iron langet reinforcement straps running down from head (y = 148..176)
        const onLanget =
          y >= 148 &&
          y <= 176 &&
          Math.abs(dz) <= 1 &&
          Math.abs(dx) >= Math.floor(rx - 0.35);

        if (onLanget) {
          const isRivet = dz === 0 && (y === 152 || y === 160 || y === 168);
          g.set(x, y, z, isRivet ? FROST_STEEL : pickPalette(BLACKIRON_PAL, 0.25 + n * 0.65), MAT_METAL);
        } else if (inGrip) {
          // Cross-wrapped dark leather grip with forged iron tack studs
          const ang = Math.atan2(dz, dx);
          const wrap = ((y * 0.52 + (ang / Math.PI) * 1.9) % 2.4 + 2.4) % 2.4;
          const isSeam = wrap < 0.35;
          const isStud = (y % 7 === 0) && dx === 0 && Math.abs(dz) >= Math.floor(rz - 0.3);
          if (isStud) {
            g.set(x, y, z, BLACKIRON_LIGHT, MAT_METAL);
          } else if (isSeam) {
            g.set(x, y, z, LEATHER_SEAM, MAT_LEATHER);
          } else {
            g.set(x, y, z, pickPalette(LEATHER_PAL, 0.2 + n * 0.75), MAT_LEATHER);
          }
        } else {
          // Charred dark frontier oak grain
          const grain = Math.sin(y * 0.14 + dx * 1.25 - dz * 0.85) * 0.5 + 0.5;
          g.set(x, y, z, pickPalette(CHAR_PAL, grain * 0.65 + n * 0.35), MAT_TIMBER);
        }
      }
    }
  }

  // Spiked black-iron collars framing the leather grips and neck
  setThornRing(g, 45, 2.75, 2);
  setThornRing(g, 79, 2.75, 2);
  setThornRing(g, 111, 2.75, 2);
  setThornRing(g, 145, 2.75, 2);
  setThornRing(g, 174, 3.05, 3);

  // ---------------------------------------------------------------------------
  // 3. Heavy Forged Black-Iron Halberd Socket Core (y = 177..216)
  // ---------------------------------------------------------------------------
  for (let y = 177; y <= 216; y++) {
    const halfW = y >= 184 && y <= 208 ? 3.8 : 3.2;
    const halfD = y >= 184 && y <= 208 ? 3.4 : 2.9;
    const xCeil = Math.ceil(halfW);
    const zCeil = Math.ceil(halfD);

    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        if (Math.abs(dx) > halfW || Math.abs(dz) > halfD) continue;
        if (Math.abs(dx) + Math.abs(dz) > halfW + halfD - 1.5) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);
        const isRivet =
          Math.abs(dz) >= Math.floor(halfD - 0.5) &&
          Math.abs(dx) <= 1 &&
          (y === 182 || y === 196 || y === 210);
        g.set(x, y, z, isRivet ? FROST_STEEL : pickPalette(BLACKIRON_PAL, 0.25 + n * 0.65), MAT_METAL);
      }
    }
  }

  // Upper spiked throat guard collar (`铁棘护喉箍`) at base of spear spike
  setThornRing(g, 215, 3.15, 3);

  // ---------------------------------------------------------------------------
  // 4. Heavy Black-Iron Bearded Axe Blade (`厚重锻黑铁胡须宽斧刃`, +X side)
  //    Sweeping beard descending to y = 166 and rising to y = 217,
  //    with frost-patterned cold-steel cutting edge (`霜纹寒钢刃口`)
  // ---------------------------------------------------------------------------
  const AXE_MID_Y = 194;
  for (let u = 3; u <= 27; u++) {
    const tu = (u - 3) / 24; // 0 at socket -> 1 at outer edge
    // Asymmetric bearded halberd blade: sweeps sharply downward into a long beard
    const topH = 10.0 + Math.pow(tu, 0.85) * 14.0 - Math.pow(Math.max(0, tu - 0.78) / 0.22, 2) * 3.0;
    const botH = 10.5 + Math.pow(tu, 0.78) * 19.5 - Math.pow(Math.max(0, tu - 0.76) / 0.24, 2) * 4.5;

    const yMin = Math.floor(AXE_MID_Y - botH);
    const yMax = Math.ceil(AXE_MID_Y + topH);

    for (let y = yMin; y <= yMax; y++) {
      const relY = y - AXE_MID_Y;
      const ny = relY >= 0 ? relY / topH : -relY / botH;

      // Convex cleaving edge arc
      const maxUAtY = 27.4 - ny * ny * 4.8;
      if (u > maxUAtY) continue;

      // Concave neck throat cutout under the beard (classic bearded silhouette)
      if (u >= 4 && u <= 11 && relY < -9.5 - (u - 4) * 1.15) continue;
      if (u >= 4 && u <= 8 && relY > 9.5 + (u - 4) * 1.2) continue;

      // Pierced circular weight-relief eye in the upper-inner cheek
      if (Math.hypot(u - 11.5, relY - 1.5) <= 2.3) continue;

      const edgeDist = maxUAtY - u;
      let halfThick = 2.65 * (1 - tu * 0.62);
      if (edgeDist < 4.8) {
        halfThick = Math.min(halfThick, 0.55 + (edgeDist / 4.8) * 1.45);
      }
      const zSpan = Math.max(0, Math.round(halfThick));
      const x = CX + u;

      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Frost-patterned cold-steel honed cutting edge (`霜纹寒钢刃口`)
        if (edgeDist <= 1.45) {
          g.set(x, y, z, edgeDist <= 0.8 ? FROST_EDGE : FROST_BRIGHT, MAT_METAL);
          continue;
        }
        if (edgeDist <= 4.6) {
          // Wavy frost-damascus transition band along the honed bevel
          const frostWave = Math.sin(y * 0.42 + u * 0.65) * 0.9 + (n - 0.5) * 0.6;
          if (edgeDist + frostWave <= 3.1) {
            g.set(x, y, z, FROST_STEEL, MAT_METAL);
          } else {
            g.set(x, y, z, FROST_BAND, MAT_METAL);
          }
          continue;
        }

        // Forged black-iron cheek with subtle hammer-scale facets
        const hammer = Math.sin(u * 0.55 + y * 0.35) * 0.2 + n * 0.8;
        g.set(x, y, z, pickPalette(BLACKIRON_PAL, 0.15 + hammer * 0.78), MAT_METAL);
      }
    }
  }

  // Ironthorn spine teeth along top edge of bearded axe blade
  for (let i = 0; i < 3; i++) {
    const tx = CX + 9 + i * 5;
    const ty = 207 + i * 3;
    g.set(tx, ty, CZ, BLACKIRON_LIGHT, MAT_METAL);
    g.set(tx + 1, ty + 1, CZ, FROST_STEEL, MAT_METAL);
  }

  // ---------------------------------------------------------------------------
  // 5. Dorsal Armor-Piercing Hook & Thorn Fluke (`背部钩刺`, -X side, y = 182..209)
  // ---------------------------------------------------------------------------
  for (let i = 0; i <= 44; i++) {
    const f = i / 44; // 0 at socket (-X) -> 1 at curved downward beak point
    const hx = CX - (3.5 + f * 18.0);
    // Arch slightly up then hook fiercely downward like a crow's beak
    const hy = 201 + Math.sin(f * Math.PI * 0.85) * 4.5 - Math.pow(f, 1.85) * 16.5;
    const halfH = Math.max(0.55, (1 - f) * 3.1);
    const halfZ = Math.max(0.5, (1 - f * 0.75) * 2.0);

    const ySpan = Math.ceil(halfH);
    const zSpan = Math.max(0, Math.round(halfZ));
    const gx = Math.round(hx);

    for (let dy = -ySpan; dy <= ySpan; dy++) {
      if (Math.abs(dy) > halfH) continue;
      const gy = Math.round(hy + dy);
      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const gz = CZ + dz;
        const n = hash3(gx, gy, gz);
        const isFrostTip = f > 0.78 || (dy < -halfH + 0.9 && f > 0.35);
        if (isFrostTip) {
          g.set(gx, gy, gz, f > 0.9 ? FROST_EDGE : FROST_BRIGHT, MAT_METAL);
        } else {
          g.set(gx, gy, gz, pickPalette(BLACKIRON_PAL, 0.2 + n * 0.7), MAT_METAL);
        }
      }
    }
  }
  // Twin serrated iron thorns jutting upward from the dorsal hook arch
  for (let k = 0; k < 2; k++) {
    const sx = CX - 8 - k * 5;
    const sy = 206 + k;
    g.set(sx, sy, CZ, BLACKIRON_LIGHT, MAT_METAL);
    g.set(sx - 1, sy + 1, CZ, BLACKIRON_LIGHT, MAT_METAL);
    g.set(sx - 1, sy + 2, CZ, FROST_STEEL, MAT_METAL);
  }

  // ---------------------------------------------------------------------------
  // 6. Tall Faceted Armor-Piercing Spear Spike (`尖棱枪刺`, y = 216..254 => 2.040m)
  // ---------------------------------------------------------------------------
  for (let y = 216; y <= 254; y++) {
    const t = (y - 216) / 38; // 0 at upper guard -> 1 at razor tip
    const rx = Math.max(0.5, (1 - t) * 3.1 + Math.sin(t * Math.PI) * 0.35);
    const rz = Math.max(0.5, (1 - t) * 2.55);
    const xCeil = Math.ceil(rx);
    const zCeil = Math.ceil(rz);

    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        // Crisp 4-flanged diamond/cruciform armor-piercing cross-section
        const norm = Math.abs(dx) / rx + Math.abs(dz) / rz;
        if (norm > 1.12) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        const isBevelEdge = norm >= 0.72 || y >= 247;
        const isCenterRidge = (dx === 0 && Math.abs(dz) === zCeil) || (dz === 0 && Math.abs(dx) === xCeil);

        if (y >= 250) {
          g.set(x, y, z, FROST_EDGE, MAT_METAL);
        } else if (isBevelEdge || isCenterRidge) {
          g.set(x, y, z, y >= 240 ? FROST_BRIGHT : FROST_STEEL, MAT_METAL);
        } else {
          g.set(x, y, z, pickPalette(BLACKIRON_PAL, 0.2 + n * 0.65), MAT_METAL);
        }
      }
    }
  }
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  let minY = Infinity;
  const visit = (node) => {
    if (!node) return;
    const pos = node.geometry?.attributes?.position?.array;
    if (pos && pos.length >= 3) {
      const e = node.matrixWorld?.elements;
      if (e && e.length === 16) {
        const e1 = e[1], e5 = e[5], e9 = e[9], e13 = e[13];
        for (let i = 0; i < pos.length; i += 3) {
          const wy = e1 * pos[i] + e5 * pos[i + 1] + e9 * pos[i + 2] + e13;
          if (wy < minY) minY = wy;
        }
      } else {
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < minY) minY = pos[i];
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) visit(node.children[i]);
    }
  };
  visit(root);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position) {
    root.position.y -= minY;
    if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  sculptHalberd(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  entryId,
  name: '黑铁胡须战戟',
  englishName: 'Blackiron Bearded Halberd',
  category: 'weapon',
  subcategory: 'halberd',
  culture: 'marches_ironthorn',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
