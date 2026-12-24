import { grid, paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_courtyard_gate_iron_arch';
export const entryId = id;
export const name = 'Iron Arch Courtyard Gate Wall';
export const nameZh = '两楼间石拱熟铁院门连墙';
export const subGroup = 'alley_connector';
export const category = 'building';
export const voxelSizeMeters = 0.0625;

const W = 104;
const H = 92;
const D = 32;

const PLINTH_DARK = [0x4c4a44, 0x55524b, 0x42403b, 0x5e5b53];
const STONE_MID = [0x7e776a, 0x888072, 0x736c60, 0x908879];
const STONE_LIGHT = [0x9e9585, 0xa89f8e, 0x938b7c];
const VOUSSOIR_PAL = [0xaca290, 0xb6ac99, 0xa09684];
const KEYSTONE_PAL = [0xbdb29d, 0xc7bca7];
const MORTAR_DARK = 0x262421;
const IRON_PAL = [0x22262c, 0x2b3038, 0x363c46];
const BRASS_PAL = [0xb58e3f, 0xcca54e, 0x9a7732];
const MOSS_PAL = [0x38522d, 0x466337, 0x2d4223];
const GLASS_WARM = 0x8da6b2;
const GLOW_LANTERN = 0xffcf70;

function hash3(x, y, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blockPick(pal, x, y, z, bw, ch, seed) {
  const bx = Math.floor(x / bw);
  const by = Math.floor(y / ch);
  const bz = Math.floor(z / bw);
  return pal[Math.floor(hash3(bx, by, bz, seed) * pal.length)];
}

export function build(optsOrId = {}, maybeCtx) {
  const ctx = (typeof optsOrId === 'object' && optsOrId !== null) ? optsOrId : (maybeCtx || {});
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarXY = paint('ashlar', 0x827a6c, { plane: 'xy', blockW: 10, courseH: 5, mortar: true, variance: 0.08 });
  const ashlarZY = paint('ashlar', 0x776f62, { plane: 'zy', blockD: 8, courseH: 5, mortar: true, variance: 0.08 });

  const cx = 51.5;
  const openL = 28;
  const openR = 75;
  const springY = 34;
  const rIn = 24;
  const rOut = 30;
  const wallZ0 = 12;
  const wallZ1 = 23;

  // 1. Flanking masonry streetwall wings & thicker gate piers (grounded at y = 0)
  for (let y = 0; y <= 71; y++) {
    const isPlinth = y <= 8;
    const isDripCap = y === 9;
    const flare = isPlinth ? 2 : (isDripCap ? 1 : 0);

    for (let x = 0; x < W; x++) {
      if (x >= openL && x <= openR) continue; // Walkable archway opening!

      const isPier = (x >= 16 && x <= 27) || (x >= 76 && x <= 87);
      const baseZ0 = isPier ? wallZ0 - 2 : wallZ0;
      const baseZ1 = isPier ? wallZ1 + 2 : wallZ1;
      const z0 = Math.max(0, baseZ0 - flare);
      const z1 = Math.min(D - 1, baseZ1 + flare);

      for (let z = z0; z <= z1; z++) {
        const onSurface = x === 0 || x === W - 1 || x === openL - 1 || x === openR + 1 || z === z0 || z === z1;
        if (!onSurface && y > 0 && y < 71) {
          g.set(x, y, z, STONE_MID[0], 'stone');
          continue;
        }
        if (isDripCap) {
          g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 6, 2, 19), 'ashlar');
        } else if (isPlinth) {
          const isJoint = y % 4 === 0 || ((x + z) % 8 === 0);
          g.set(x, y, z, isJoint ? MORTAR_DARK : blockPick(PLINTH_DARK, x, y, z, 8, 4, 23), isJoint ? 'stone' : 'ashlar');
        } else {
          const isQuoin = (isPier && (x <= 18 || x >= 25 && x <= 27 || x >= 76 && x <= 78 || x >= 85)) && (y % 10 < 5);
          if (isQuoin && (z <= baseZ0 + 1 || z >= baseZ1 - 1 || x === openL - 1 || x === openR + 1)) {
            g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 6, 5, 31), 'ashlar');
          } else if (z === z0 || z === z1) {
            g.set(x, y, z, ashlarXY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, ashlarZY(x, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // Impost stone moldings at springing line (y = 32..34) on piers
  for (const [px0, px1] of [[15, 28], [75, 88]]) {
    for (let y = 32; y <= 34; y++) {
      const ext = y === 33 ? 1 : 0;
      for (let x = px0 - ext; x <= px1 + ext; x++) {
        for (let z = wallZ0 - 3 - ext; z <= wallZ1 + 3 + ext; z++) {
          if (x === px0 - ext || x === px1 + ext || z <= wallZ0 - 2 || z >= wallZ1 + 2) {
            g.set(x, y, z, blockPick(VOUSSOIR_PAL, x, y, z, 6, 2, 43), 'ashlar');
          }
        }
      }
    }
  }

  // 2. Grand semicircular stone archway + proud voussoirs + carved keystone
  for (let y = springY; y <= 71; y++) {
    for (let x = openL - 1; x <= openR + 1; x++) {
      const dx = x - cx;
      const dy = y - springY;
      const dist = Math.hypot(dx, dy);

      if (dist < rIn - 0.15) continue; // Hollow walkable archway!

      const isVoussoir = dist <= rOut;
      const angle = Math.atan2(dy, dx);
      const wedge = Math.floor(((angle + Math.PI) / Math.PI) * 17);
      const isKeystone = Math.abs(dx) <= 3.6 && dy >= rIn - 0.2 && dy <= rOut + 4.0;

      for (let z = wallZ0; z <= wallZ1; z++) {
        if (isVoussoir) {
          const isJoint = Math.abs(((angle / Math.PI) * 17) - Math.round((angle / Math.PI) * 17)) < 0.06;
          g.set(x, y, z, isJoint ? MORTAR_DARK : VOUSSOIR_PAL[Math.abs(wedge) % VOUSSOIR_PAL.length], isJoint ? 'stone' : 'ashlar');
        } else {
          g.set(x, y, z, (z === wallZ0 || z === wallZ1) ? ashlarXY(x, y, z) : STONE_MID[0], 'ashlar');
        }
      }

      if (isVoussoir) {
        const isJoint = Math.abs(((angle / Math.PI) * 17) - Math.round((angle / Math.PI) * 17)) < 0.06;
        const vCol = isJoint ? MORTAR_DARK : VOUSSOIR_PAL[Math.abs(wedge) % VOUSSOIR_PAL.length];
        g.set(x, y, wallZ0 - 1, vCol, 'ashlar');
        g.set(x, y, wallZ1 + 1, vCol, 'ashlar');
      }

      if (isKeystone) {
        const kCol = blockPick(KEYSTONE_PAL, x, y, 0, 4, 4, 53);
        for (const kz of [wallZ0 - 2, wallZ0 - 1, wallZ1 + 1, wallZ1 + 2]) {
          g.set(x, y, kz, kCol, 'ashlar');
        }
      }
    }
  }

  // Carved keystone brass shield boss
  for (const bz of [wallZ0 - 3, wallZ1 + 3]) {
    g.box(50, 61, bz, 53, 64, bz, BRASS_PAL[1], 'brass');
    g.set(51, 60, bz, BRASS_PAL[0], 'brass');
    g.set(52, 60, bz, BRASS_PAL[0], 'brass');
  }

  // 3. Stepped stone coping across top of wall & arched central pediment
  for (let x = 0; x < W; x++) {
    const isPier = (x >= 16 && x <= 27) || (x >= 76 && x <= 87);
    const baseZ0 = isPier ? wallZ0 - 3 : wallZ0 - 2;
    const baseZ1 = isPier ? wallZ1 + 3 : wallZ1 + 2;
    for (let z = baseZ0; z <= baseZ1; z++) {
      g.set(x, 72, z, blockPick(STONE_LIGHT, x, 72, z, 6, 2, 71), 'ashlar');
      g.set(x, 73, z, blockPick(VOUSSOIR_PAL, x, 73, z, 6, 2, 73), 'ashlar');
      if (z > baseZ0 && z < baseZ1) {
        g.set(x, 74, z, STONE_LIGHT[0], 'ashlar');
      }
    }
  }
  // Raised central pediment crown over archway (x = 32..71, y = 75..80)
  for (let y = 75; y <= 80; y++) {
    const inset = (y - 74) * 3;
    for (let x = 32 + inset; x <= 71 - inset; x++) {
      for (let z = wallZ0 - 1; z <= wallZ1 + 1; z++) {
        g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 8, 2, 79), 'ashlar');
      }
    }
  }
  // Twin stone pier cap finials (y = 75..87)
  for (const fx of [21, 81]) {
    const fz = 17;
    g.box(fx - 4, 75, fz - 4, fx + 5, 76, fz + 5, STONE_LIGHT[1], 'ashlar');
    g.box(fx - 2, 77, fz - 2, fx + 3, 79, fz + 3, VOUSSOIR_PAL[1], 'ashlar');
    g.ellipsoid(fx + 0.5, 82.5, fz + 0.5, 2.8, 3.0, 2.8, STONE_LIGHT[0], 'ashlar');
    g.set(fx, 86, fz, BRASS_PAL[1], 'brass');
    g.set(fx + 1, 86, fz, BRASS_PAL[1], 'brass');
  }

  // 4. Ornate Wrought-Iron Double Courtyard Gate (OPEN inward toward -Z courtyard!)
  // Hinged cleanly at (openL=28, z=12) and (openR=75, z=12), swung open to z=2
  // Leaves x = 31..72 completely unobstructed (42 voxels = 2.625m clear walkable width!)
  const buildOpenGateLeaf = (hingeX, sideDir) => {
    const leafX = hingeX + sideDir * 1;
    // Heavy forged iron hinge pintles connecting directly to stone pier
    for (const hy of [9, 21, 32]) {
      g.box(hingeX - (sideDir > 0 ? 1 : 0), hy, 11, hingeX + (sideDir > 0 ? 0 : 1), hy + 1, 13, IRON_PAL[0], 'iron');
    }
    // Outer frame rails running along Z from z = 12 out to z = 2 (open!)
    for (let y = 2; y <= 38; y++) {
      g.set(leafX, y, 12, IRON_PAL[0], 'iron'); // Hinge stile
      g.set(leafX, y, 2, IRON_PAL[1], 'iron');  // Leading meeting stile
      // Spearhead finials along top rail
      if (y === 38) {
        for (let z = 2; z <= 12; z += 2) {
          g.set(leafX, 39, z, IRON_PAL[1], 'iron');
          g.set(leafX, 40, z, BRASS_PAL[0], 'brass');
        }
      }
    }
    // Horizontal rails (bottom, lock, mid, top)
    for (let z = 2; z <= 12; z++) {
      g.set(leafX, 2, z, IRON_PAL[0], 'iron');
      g.set(leafX, 3, z, IRON_PAL[1], 'iron');
      g.set(leafX, 14, z, IRON_PAL[0], 'iron');
      g.set(leafX, 26, z, IRON_PAL[1], 'iron');
      g.set(leafX, 36, z, IRON_PAL[0], 'iron');
      g.set(leafX, 37, z, IRON_PAL[1], 'iron');
    }
    // Vertical iron pickets
    for (let z = 4; z <= 10; z += 2) {
      for (let y = 3; y <= 36; y++) {
        g.set(leafX, y, z, IRON_PAL[(y + z) % IRON_PAL.length], 'iron');
      }
    }
    // Lower panel diagonal cross-braces + brass lock ring handle
    strand(g, [[leafX, 3, 2], [leafX, 14, 12]], IRON_PAL[1], 0, 'iron');
    strand(g, [[leafX, 14, 2], [leafX, 3, 12]], IRON_PAL[1], 0, 'iron');
    g.set(leafX, 18, 3, BRASS_PAL[1], 'brass');
    g.set(leafX, 17, 3, BRASS_PAL[0], 'brass');
  };
  buildOpenGateLeaf(openL, 1);
  buildOpenGateLeaf(openR, -1);

  // 5. Ornate Iron Scrollwork Arch Transom (UPPER lunette ONLY: y = 46..57)
  // Keeps clear headroom = 46 voxels (2.875m >= 2.6m!) underneath!
  const transomZ = 17;
  const transomY = 46;
  // Horizontal iron transom bar spanning chord across arch at y = 46..47
  for (let x = openL; x <= openR; x++) {
    const dx = x - cx;
    if (Math.hypot(dx, transomY - springY) <= rIn + 1.5) {
      g.set(x, transomY, transomZ, IRON_PAL[0], 'iron');
      g.set(x, transomY + 1, transomZ, IRON_PAL[1], 'iron');
    }
  }
  // Radial sunburst iron bars from apex focal hub (cx, transomY + 1) to arch intrados
  const hubX = Math.round(cx);
  const hubY = transomY + 1;
  for (const angDeg of [25, 48, 70, 90, 110, 132, 155]) {
    const rad = (angDeg * Math.PI) / 180;
    const tx = Math.round(cx + Math.cos(rad) * 21);
    const ty = Math.round(springY + Math.sin(rad) * 24);
    if (ty >= transomY) {
      strand(g, [[hubX, hubY, transomZ], [tx, ty, transomZ]], IRON_PAL[0], 0, 'iron');
    }
  }
  // Inner concentric scrollwork arc ring
  for (let a = 15; a <= 165; a += 4) {
    const rad = (a * Math.PI) / 180;
    const sx = Math.round(cx + Math.cos(rad) * 14);
    const sy = Math.round(springY + Math.sin(rad) * 17);
    if (sy >= transomY + 1 && Math.hypot(sx - cx, sy - springY) < rIn) {
      g.set(sx, sy, transomZ, IRON_PAL[1], 'iron');
    }
  }
  // Brass centerpiece rosette medallion on transom bar
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -1; dy <= 2; dy++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) {
        g.set(hubX + dx, hubY + dy, transomZ, BRASS_PAL[(Math.abs(dx) + Math.abs(dy)) % 2], 'brass');
      }
    }
  }

  // 6. Twin wrought-iron bracket wall lanterns on outer front pier faces
  const mountPierLantern = (lx) => {
    const lz = wallZ1 + 4;
    // Bracket bolted solidly into front pier masonry (wallZ1 + 2 = 25)
    g.box(lx - 1, 41, wallZ1 + 2, lx + 1, 46, wallZ1 + 2, IRON_PAL[0], 'iron');
    for (let z = wallZ1 + 3; z <= lz; z++) {
      g.set(lx, 44, z, IRON_PAL[1], 'iron');
    }
    strand(g, [[lx, 41, wallZ1 + 2], [lx, 44, lz - 1]], IRON_PAL[0], 0, 'iron');
    // Lantern hood + cage + glass + warm glow core
    g.box(lx - 1, 42, lz - 1, lx + 1, 43, lz + 1, IRON_PAL[0], 'iron');
    for (let y = 38; y <= 41; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dz === 0 && y >= 39 && y <= 40) {
            g.set(lx, y, lz, GLOW_LANTERN, 'emissive_rune');
          } else if (Math.abs(dx) === 1 && Math.abs(dz) === 1) {
            g.set(lx + dx, y, lz + dz, IRON_PAL[0], 'iron');
          } else {
            g.set(lx + dx, y, lz + dz, GLASS_WARM, 'glass');
          }
        }
      }
    }
    g.box(lx - 1, 37, lz - 1, lx + 1, 37, lz + 1, IRON_PAL[0], 'iron');
    g.set(lx, 36, lz, BRASS_PAL[0], 'brass');
  };
  mountPierLantern(21);
  mountPierLantern(82);

  // 7. Mossy weathered plinth bases & ledge crevices
  for (let x = 0; x < W; x++) {
    if (x >= openL && x <= openR) continue;
    for (let z = 8; z <= 27; z++) {
      for (let y = 0; y <= 5; y++) {
        const n = hash3(x, y, z, 109);
        if (n < (y <= 2 ? 0.34 : 0.14)) {
          const isPier = (x >= 16 && x <= 27) || (x >= 76 && x <= 87);
          const ez0 = isPier ? wallZ0 - 4 : wallZ0 - 2;
          const ez1 = isPier ? wallZ1 + 4 : wallZ1 + 2;
          if (z === ez0 || z === ez1 || x === 0 || x === W - 1 || x === openL - 1 || x === openR + 1) {
            g.set(x, y, z, MOSS_PAL[Math.floor(n * 19) % MOSS_PAL.length], 'foliage');
          }
        }
      }
    }
  }

  return finish(id, g, ctx, {
    id,
    entryId: id,
    name,
    nameZh,
    category,
    subGroup,
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
    clearanceMeters: Object.freeze({ width: 2.625, height: 2.875, depth: 0.75 }),
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual,
});

export default entry;
