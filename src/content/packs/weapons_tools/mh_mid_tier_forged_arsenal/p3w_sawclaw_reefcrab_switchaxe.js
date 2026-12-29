/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_sawclaw_reefcrab_switchaxe.js
 * Wave P3A22 - Monster-Forged Switch-Axe (AtomicSpec v1 `item`):
 * `c11_mhg_sawclaw_reefcrab_switchaxe` - 锯螯礁蟹斩击斧
 * (Sawclaw Reefcrab Transforming Switch-Axe).
 *
 * Sculpted at 8mm voxel resolution (<= 0.010m, ~1.58m heavy transforming switch-axe resting
 * directly on its forged-steel pommel spike at Y = 0 without any welded base):
 *  - Coral-red and ocean-blue reefcrab giant pincer axe head fitted with razor-bright serrated
 *    forged-steel saw teeth (`metallic_forged`), counter-claw dactyl spur, and calcified tubercles.
 *  - Exposed brass folding-transformation hinge, meshing toothed cogwheels, and ratchet latch
 *    linking the pivoting claw head to a two-stage telescopic forged-steel shaft.
 *  - Caged translucent aquamarine sea-crystal phial (`translucent_crystal`) with a glowing
 *    bioluminescent sea-cyan charge core (`emissive_rune`) feeding energy veins into the blade.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_sawclaw_reefcrab_switchaxe';
export const entryId = id;

const VS = 0.008; // 8mm heavy monster-forged switch-axe craft (<= 0.010m)
const DIM_X = 78; // 0.624m grid span
const DIM_Y = 202; // 1.616m grid span
const DIM_Z = 22; // 0.176m grid span
const CX = 30;
const CZ = 11;

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SCALE = 'scale';
const MAT_FUR = 'fur';
const MAT_PLASTER = 'plaster';
const MAT_CRYSTAL = 'glass';
const MAT_GLOW = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.52, 1.56, 0.12]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'switchaxe',
      'axe',
      'mh_forged',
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

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function drawCog(g, cx, cy, zPlane, radius, matRim, matHub, lodLevel, rimMatKey = MAT_BRASS, hubMatKey = MAT_METAL) {
  const r2 = radius * radius;
  const innerR2 = Math.max(1, (radius - 1.8) * (radius - 1.8));
  const teeth = Math.max(6, Math.round(radius * 1.8));
  for (let dx = -radius - 1; dx <= radius + 1; dx++) {
    for (let dy = -radius - 1; dy <= radius + 1; dy++) {
      const d2 = dx * dx + dy * dy;
      const ang = Math.atan2(dy, dx);
      const onTooth = lodLevel === 0 && Math.cos(ang * teeth) > 0.3 && d2 > r2 && d2 <= (radius + 1.1) * (radius + 1.1);
      const onRim = d2 <= r2 && d2 >= innerR2;
      const onSpoke = d2 < innerR2 && (Math.abs(dx) <= 0.6 || Math.abs(dy) <= 0.6);
      const onHub = d2 <= 2.3;
      if (!onTooth && !onRim && !onSpoke && !onHub) continue;
      g.set(cx + dx, cy + dy, zPlane, onHub ? matHub : matRim, onHub ? hubMatKey : rimMatKey);
    }
  }
}

function buildSawclawSwitchaxe(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Coral-red & ocean-blue reefcrab chitin, brass clockwork & sea-crystal palette (>= 12 tones)
  const coralDeep = 0x8f1a1c;
  const coralMid = coarse(paint('ashlar', 0xc92e28), 2);
  const coralBright = 0xe85a38;
  const coralRidge = 0xf58c5e;

  const reefBlueDeep = 0x1e495e;
  const reefBlueMid = coarse(paint('ashlar', 0x337591), 2);
  const reefBlueLight = 0x5ea6bf;
  const shellIvory = 0xe8dec5;

  const leatherDark = 0x262d33;
  const leatherKelp = 0x2f4d43;

  const ironDark = 0x252a33;
  const steelMid = 0x5b6675;
  const steelBright = 0xc5d0db;
  const steelSawEdge = 0xeaf2f7;
  const brassBright = 0xe6b94c;
  const brassMid = 0xb88932;
  const bronzeDark = 0x73521e;

  const crystalDeep = 0x229ea8;
  const crystalBright = 0x72f0ed;
  const glowCyan = 0x5cffff;

  // ---------------------------------------------------------------------------
  // 1. Forged-steel pommel spike & two-stage telescopic shaft (y = 0..136)
  // ---------------------------------------------------------------------------
  // Conical forged-steel pommel resting flush on Y = 0 (y = 0..11)
  for (let y = 0; y <= 11; y++) {
    const r = y <= 6 ? 0.9 + (y / 6) * 2.1 : y <= 9 ? 3.1 : 3.5;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const col = y === 10 ? brassBright : y <= 6 ? steelMid : ironDark;
        g.set(CX + dx, y, CZ + dz, col, y === 10 ? MAT_BRASS : MAT_METAL);
      }
    }
  }

  // Lower inner telescopic steel tube (y = 12..67) + kelp-leather lower handgrip (y = 18..43)
  for (let y = 12; y <= 67; y++) {
    const isGrip = y >= 18 && y <= 43;
    const isRing = y === 17 || y === 44;
    const r = isRing ? 3.2 : isGrip ? 2.9 : 2.4;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isRing) {
          g.set(CX + dx, y, CZ + dz, brassMid, MAT_BRASS);
        } else if (isGrip) {
          g.set(CX + dx, y, CZ + dz, (y % 3 === 0) ? leatherDark : leatherKelp, MAT_FUR);
        } else {
          // Machined telescopic slide-groove lines
          const isGroove = (dx === 0 || dz === 0) && Math.hypot(dx, dz) >= 1.8;
          g.set(CX + dx, y, CZ + dz, isGroove ? ironDark : steelMid, MAT_METAL);
        }
      }
    }
  }

  // Brass telescopic locking collar & latch lever (y = 66..74)
  for (let y = 66; y <= 74; y++) {
    const r = (y === 68 || y === 72) ? 4.2 : 3.7;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(CX + dx, y, CZ + dz, (y === 68 || y === 72) ? brassBright : bronzeDark, MAT_BRASS);
      }
    }
  }
  // Locking latch lever protruding on -X side of collar
  g.box(CX - 6, 68, CZ - 1, CX - 4, 72, CZ + 1, brassBright, MAT_BRASS);

  // Upper outer armored telescopic shaft sleeve (y = 75..107) with ocean-blue chitin guard ribs
  for (let y = 75; y <= 107; y++) {
    const isUpperGrip = y >= 81 && y <= 102;
    const r = isUpperGrip ? 3.4 : 3.2;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isUpperGrip && Math.abs(dx) <= 2) {
          g.set(CX + dx, y, CZ + dz, (y % 3 === 0) ? leatherDark : leatherKelp, MAT_FUR);
        } else if (Math.abs(dx) >= 3) {
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0) ? reefBlueLight : reefBlueMid, MAT_SCALE);
        } else {
          g.set(CX + dx, y, CZ + dz, ironDark, MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Aquamarine sea-crystal phial charge core (y = 108..128)
  // ---------------------------------------------------------------------------
  // Bottom & top brass phial endcaps
  g.box(CX - 5, 108, CZ - 4, CX + 5, 110, CZ + 4, brassBright, MAT_BRASS);
  g.box(CX - 5, 126, CZ - 4, CX + 5, 128, CZ + 4, brassBright, MAT_BRASS);
  // Translucent aquamarine phial cylinder with bioluminescent cyan core
  for (let y = 111; y <= 125; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > 4.2) continue;
        if (d <= 2.1 && y >= 113 && y <= 123) {
          g.set(CX + dx, y, CZ + dz, glowCyan, MAT_GLOW);
        } else {
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0) ? crystalBright : crystalDeep, MAT_CRYSTAL);
        }
      }
    }
    // 4 protective vertical brass phial cage bars
    for (const [bx, bz] of [[-4, -3], [-4, 3], [4, -3], [4, 3]]) {
      g.set(CX + bx, y, CZ + bz, bronzeDark, MAT_BRASS);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Brass folding-transformation hinge, meshing gears & latch (y = 128..156)
  // ---------------------------------------------------------------------------
  // Central forged-iron & brass transformation gearbox housing
  g.box(CX - 6, 129, CZ - 5, CX + 8, 152, CZ + 5, ironDark, MAT_METAL);
  g.box(CX - 5, 131, CZ - 6, CX + 7, 150, CZ - 6, bronzeDark, MAT_BRASS);
  g.box(CX - 5, 131, CZ + 6, CX + 7, 150, CZ + 6, bronzeDark, MAT_BRASS);

  // Exposed meshing brass cogwheels on both front & back faces of the folding hinge!
  for (const zFace of [CZ - 7, CZ + 7]) {
    drawCog(g, CX + 2, 142, zFace, 6, brassBright, ironDark, lodLevel);
    drawCog(g, CX - 4, 134, zFace, 4, brassMid, steelBright, lodLevel);
  }
  // Curved brass folding-arm linkage & glowing charge conduit feeding upward into claw
  strand(
    g,
    [
      [CX + 5, 132, CZ],
      [CX + 13, 138, CZ],
      [CX + 16, 150, CZ],
    ],
    brassBright,
    2.0,
    MAT_BRASS
  );
  // Sea-cyan energy conduit strip bridging phial to hinge
  g.box(CX + 5, 127, CZ - 1, CX + 7, 139, CZ + 1, glowCyan, MAT_GLOW);

  // ---------------------------------------------------------------------------
  // 4. Giant coral-red & ocean-blue reefcrab saw-claw axe blade (`+X`, y=118..195)
  // ---------------------------------------------------------------------------
  for (let y = 118; y <= 195; y++) {
    const yn = (y - 156) / 39; // -1 at lower fang -> +1 at upper pincer tip
    // Sweeping giant crab-claw crescent outer arc (peaks near x = 70 at mid-upper belly)
    const outerX = Math.round(70 - 15 * yn * yn + 4 * yn);
    // Inner concave pincer throat carving cleanly around the brass hinge
    const innerX = y >= 132 && y <= 156
      ? CX + 6
      : Math.round(CX + 10 + 18 * Math.pow(Math.abs(yn), 1.35));

    if (outerX <= innerX + 2) continue;

    // Serrated saw-claw tooth modulation along the outer cutting arc!
    const toothCycle = (y - 118) % 6;
    const sawToothExtend = (toothCycle === 0 || toothCycle === 1) ? 3 : (toothCycle === 2 ? 1 : 0);
    const bladeEdgeX = outerX + sawToothExtend;

    for (let x = innerX; x <= bladeEdgeX; x++) {
      const distFromEdge = bladeEdgeX - x;
      const distFromInner = x - innerX;

      // Cross-section thickness: thick armored crab-claw cheek tapering to sharp sawtooth blade
      let halfZ;
      if (distFromEdge <= 3) halfZ = 1;
      else if (distFromEdge <= 8) halfZ = 2;
      else halfZ = 3;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Taper top/bottom claw tips smoothly
        if (Math.abs(yn) > 0.86 && Math.abs(dz) > 1) continue;

        if (distFromEdge <= 4) {
          // Razor-bright forged-steel serrated saw-claw edge (`forged_metal`)
          const col = distFromEdge <= 1
            ? steelSawEdge
            : distFromEdge <= 2
              ? steelBright
              : steelMid;
          g.set(x, y, CZ + dz, col, MAT_METAL);
        } else if (distFromEdge >= 6 && distFromEdge <= 7 && Math.abs(dz) === halfZ && Math.abs(yn) < 0.72) {
          // Glowing sea-crystal charge vein running along the saw-claw fuller!
          g.set(x, y, CZ + dz, glowCyan, MAT_GLOW);
        } else if (distFromInner <= 5) {
          // Overlapping ocean-blue reefcrab inner armor plates
          const plateSeam = (y % 9 === 0);
          const col = plateSeam ? reefBlueDeep : (Math.abs(dz) === halfZ ? reefBlueLight : reefBlueMid);
          g.set(x, y, CZ + dz, col, MAT_SCALE);
        } else {
          // Coral-red & crimson reefcrab main carapace claw body with calcified ivory tubercles
          const isTubercle = lodLevel === 0 && Math.abs(dz) === halfZ && ((x * 5 + y * 7) % 23 === 0);
          const isRidge = (y % 11 === 0) || (distFromEdge === 5);
          const col = isTubercle
            ? shellIvory
            : isRidge
              ? coralRidge
              : (distFromEdge <= 10 ? coralBright : (Math.abs(dz) === halfZ ? coralMid : coralDeep));
          g.set(x, y, CZ + dz, col, isTubercle ? MAT_PLASTER : MAT_SCALE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Rear ocean-blue counter-claw dactyl spur (`-X` side, x = 10..CX-4, y=138..178)
  // ---------------------------------------------------------------------------
  // Curved secondary crab-pincer thumb balancing the massive front saw-claw
  strand(
    g,
    [
      [CX - 5, 146, CZ],
      [CX - 14, 154, CZ],
      [CX - 18, 166, CZ],
      [CX - 12, 178, CZ],
    ],
    reefBlueMid,
    3.0,
    MAT_SCALE
  );
  // Coral-red armored crest & sharp steel hook tip on the counter-claw
  strand(
    g,
    [
      [CX - 15, 156, CZ],
      [CX - 19, 167, CZ],
      [CX - 13, 179, CZ],
    ],
    coralBright,
    1.6,
    MAT_SCALE
  );
  g.box(CX - 14, 177, CZ - 1, CX - 10, 180, CZ + 1, steelSawEdge, MAT_METAL);
  // Brass hinge reinforcement collar at top of central spine
  g.box(CX - 4, 152, CZ - 4, CX + 5, 157, CZ + 4, brassMid, MAT_BRASS);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  buildSawclawSwitchaxe(g, lod);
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
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
