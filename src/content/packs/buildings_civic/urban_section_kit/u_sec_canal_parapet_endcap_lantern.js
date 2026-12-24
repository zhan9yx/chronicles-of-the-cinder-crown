import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_canal_parapet_endcap_lantern';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '运河石栏收口墩与铁艺矮灯座',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U08',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([1.2, 1.65, 1.2]),
  zones: Object.freeze(['canal', 'harbor', 'inner_city']),
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const W = 24;
const H = 33;
const D = 24;

const STONE_LIGHT = 0xa8a293;
const STONE_MID = 0x868176;
const STONE_DARK = 0x61615c;
const STONE_DAMP = 0x454946;
const MORTAR = 0x383a38;
const MOSS_DARK = 0x3b5230;
const MOSS_MID = 0x4f6b3d;

const IRON_DARK = 0x1e2227;
const IRON_MID = 0x2e343c;
const IRON_EDGE = 0x4d5662;
const BRASS_BASE = 0xb88f44;
const BRASS_DARK = 0x7c5e2a;

const GLASS_PANE = 0xe8c78a;
const GLOW_CORE = 0xffcf70;
const GLOW_HOT = 0xffe9a8;

const stonePaint = paint('ashlar', STONE_MID, { blockW: 6, courseH: 3, blockD: 6, variance: 0.06, mortar: true });
const capPaint = paint('ashlar', STONE_LIGHT, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.05, mortar: false });

function insideChamfer(x, z, lo, hi, cut) {
  if (x < lo || x > hi || z < lo || z > hi) return false;
  const dx = Math.min(x - lo, hi - x);
  const dz = Math.min(z - lo, hi - z);
  return (dx + dz) >= cut;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Wide flared granite pier footing (y = 0..2)
  for (let y = 0; y <= 2; y++) {
    const lo = y === 0 ? 1 : 2;
    const hi = y === 0 ? 22 : 21;
    const cut = y === 0 ? 3 : 2;
    for (let z = lo; z <= hi; z++) {
      for (let x = lo; x <= hi; x++) {
        if (!insideChamfer(x, z, lo, hi, cut)) continue;
        const isOuter = !insideChamfer(x, z, lo + 1, hi - 1, Math.max(0, cut - 1));
        const col = y === 0 ? (isOuter ? MORTAR : STONE_DAMP) : (isOuter ? STONE_DAMP : STONE_DARK);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // Moss patches tucked into lower footing chamfers
  for (const [mx, mz] of [[3, 2], [2, 4], [20, 2], [21, 19], [3, 21], [19, 21]]) {
    g.set(mx, 2, mz, ((mx + mz) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
  }

  // 2. Stepped lower collar (y = 3..4)
  for (let y = 3; y <= 4; y++) {
    for (let z = 3; z <= 20; z++) {
      for (let x = 3; x <= 20; x++) {
        if (!insideChamfer(x, z, 3, 20, 2)) continue;
        const isRim = !insideChamfer(x, z, 4, 19, 1);
        g.set(x, y, z, y === 4 && isRim ? STONE_MID : STONE_DARK, 'ashlar');
      }
    }
  }

  // 3. Main chamfered stone parapet terminal pier shaft (y = 5..14)
  for (let y = 5; y <= 14; y++) {
    for (let z = 4; z <= 19; z++) {
      for (let x = 4; x <= 19; x++) {
        if (!insideChamfer(x, z, 4, 19, 2)) continue;
        // Recessed blind panels on all 4 sides (y=7..12)
        const inPanelY = y >= 7 && y <= 12;
        const recessFront = inPanelY && z === 19 && x >= 7 && x <= 16;
        const recessBack = inPanelY && z === 4 && x >= 7 && x <= 16;
        const recessLeft = inPanelY && x === 4 && z >= 7 && z <= 16;
        const recessRight = inPanelY && x === 19 && z >= 7 && z <= 16;
        if (recessFront || recessBack || recessLeft || recessRight) continue;

        const isPanelBack = inPanelY && ((z === 18 || z === 5) && x >= 7 && x <= 16 || (x === 18 || x === 5) && z >= 7 && z <= 16);
        let col = isPanelBack ? STONE_DARK : stonePaint(x, y, z);
        if (y === 14 && (x === 4 || x === 19 || z === 4 || z === 19)) col = MORTAR;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Canal-facing iron mooring ring mounted on +Z recessed panel
  g.box(11, 9, 19, 12, 10, 19, IRON_MID, 'iron');
  g.set(11, 10, 19, BRASS_DARK, 'brass');
  g.set(12, 10, 19, BRASS_DARK, 'brass');
  strand(g, [[10, 9, 20], [10, 7, 20], [13, 7, 20], [13, 9, 20]], IRON_EDGE, 0, 'forged_metal');

  // 4. Molded overhanging cap stone (y = 15..18)
  for (let z = 2; z <= 21; z++) {
    for (let x = 2; x <= 21; x++) {
      if (!insideChamfer(x, z, 2, 21, 2)) continue;
      const isEdge = !insideChamfer(x, z, 3, 20, 1);
      g.set(x, 15, z, isEdge ? STONE_DARK : STONE_MID, 'ashlar');
      g.set(x, 16, z, isEdge ? STONE_LIGHT : capPaint(x, 16, z), 'ashlar');
    }
  }
  for (let z = 3; z <= 20; z++) {
    for (let x = 3; x <= 20; x++) {
      if (!insideChamfer(x, z, 3, 20, 2)) continue;
      const isEdge = !insideChamfer(x, z, 4, 19, 1);
      g.set(x, 17, z, isEdge ? STONE_LIGHT : capPaint(x, 17, z), 'ashlar');
    }
  }
  // Raised octagonal lantern plinth pad (y = 18)
  for (let z = 6; z <= 17; z++) {
    for (let x = 6; x <= 17; x++) {
      if (!insideChamfer(x, z, 6, 17, 3)) continue;
      const isEdge = !insideChamfer(x, z, 7, 16, 2);
      g.set(x, 18, z, isEdge ? STONE_LIGHT : STONE_MID, 'stone');
    }
  }

  // 5. Wrought-iron lantern base & 4 curved scroll brackets (y = 19..22)
  // Bolted octagonal iron base plate
  for (let z = 7; z <= 16; z++) {
    for (let x = 7; x <= 16; x++) {
      if (!insideChamfer(x, z, 7, 16, 2)) continue;
      g.set(x, 19, z, IRON_DARK, 'iron');
    }
  }
  for (const [bx, bz] of [[8, 8], [15, 8], [8, 15], [15, 15]]) {
    g.set(bx, 19, bz, BRASS_BASE, 'brass');
  }
  // Central forged iron stem
  g.box(10, 20, 10, 13, 21, 13, IRON_MID, 'iron');
  g.box(11, 20, 11, 12, 22, 12, IRON_EDGE, 'forged_metal');

  // 4 diagonal scroll brackets solidly anchored to the stone cap/iron plate and lantern tray (face-connected)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x0 = sx < 0 ? 7 : 16;
      const z0 = sz < 0 ? 7 : 16;
      // Foot anchored on stone cap/plate at y=19
      g.set(x0, 19, z0, IRON_DARK, 'iron');
      g.set(x0 + sx, 19, z0, IRON_MID, 'iron');
      g.set(x0, 19, z0 + sz, IRON_MID, 'iron');
      // Stepped scroll shoulder hugging outward then returning into the tray corner
      g.set(x0 + sx, 20, z0, IRON_EDGE, 'forged_metal');
      g.set(x0, 20, z0 + sz, IRON_EDGE, 'forged_metal');
      g.set(x0, 20, z0, IRON_MID, 'iron');
      g.set(x0, 21, z0, IRON_EDGE, 'forged_metal');
      g.set(x0 - sx, 21, z0, IRON_MID, 'iron');
      g.set(x0, 21, z0 - sz, IRON_MID, 'iron');
      g.set(x0 - sx, 21, z0 - sz, IRON_MID, 'iron');
    }
  }

  // Lantern base tray (y = 22)
  g.box(8, 22, 8, 15, 22, 15, IRON_DARK, 'iron');
  for (const [tx, tz] of [[8, 8], [15, 8], [8, 15], [15, 15]]) {
    g.set(tx, 22, tz, IRON_EDGE, 'forged_metal');
  }

  // 6. Lantern cage: iron mullions, tinted glass panes, and warm emissive inner core (y = 23..28)
  // Solid brass burner pedestal resting on the tray (NO floating flame)
  g.box(11, 23, 11, 12, 23, 12, BRASS_BASE, 'brass');
  // Warm glowing emissive core seated directly on the burner pedestal
  g.box(11, 24, 11, 12, 26, 12, GLOW_CORE, 'emissive_rune');
  g.set(11, 25, 11, GLOW_HOT, 'emissive_rune');
  g.set(12, 25, 12, GLOW_HOT, 'emissive_rune');
  g.set(11, 27, 11, GLOW_CORE, 'emissive_rune');
  g.set(12, 27, 12, GLOW_CORE, 'emissive_rune');

  // Outer glass panes on all 4 sides (y = 23..27)
  for (let y = 23; y <= 27; y++) {
    for (let i = 9; i <= 14; i++) {
      g.set(i, y, 8, GLASS_PANE, 'glass');
      g.set(i, y, 15, GLASS_PANE, 'glass');
      g.set(8, y, i, GLASS_PANE, 'glass');
      g.set(15, y, i, GLASS_PANE, 'glass');
    }
  }
  // Vertical iron corner mullions + center thin crossbars
  for (let y = 23; y <= 28; y++) {
    for (const [mx, mz] of [[8, 8], [15, 8], [8, 15], [15, 15]]) {
      g.set(mx, y, mz, IRON_DARK, 'iron');
    }
  }
  // Mid-height horizontal iron frame band at y = 25 (keeps panes framed cleanly)
  for (let i = 9; i <= 14; i++) {
    if (i === 11 || i === 12) continue;
    g.set(i, 25, 8, IRON_MID, 'iron');
    g.set(i, 25, 15, IRON_MID, 'iron');
    g.set(8, 25, i, IRON_MID, 'iron');
    g.set(15, 25, i, IRON_MID, 'iron');
  }
  // Upper cage rim frame (y = 28)
  for (let i = 8; i <= 15; i++) {
    g.set(i, 28, 8, IRON_EDGE, 'forged_metal');
    g.set(i, 28, 15, IRON_EDGE, 'forged_metal');
    g.set(8, 28, i, IRON_EDGE, 'forged_metal');
    g.set(15, 28, i, IRON_EDGE, 'forged_metal');
  }

  // 7. Overhanging stepped pyramid iron hood & finial (y = 29..32)
  for (let z = 7; z <= 16; z++) {
    for (let x = 7; x <= 16; x++) {
      const isCorner = (x === 7 || x === 16) && (z === 7 || z === 16);
      if (isCorner) continue;
      g.set(x, 29, z, (x === 7 || x === 16 || z === 7 || z === 16) ? IRON_EDGE : IRON_DARK, 'iron');
    }
  }
  g.box(9, 30, 9, 14, 30, 14, IRON_MID, 'iron');
  g.box(10, 31, 10, 13, 31, 13, IRON_EDGE, 'forged_metal');
  // Brass top cap & wrought finial
  g.box(11, 32, 11, 12, 32, 12, BRASS_BASE, 'brass');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
