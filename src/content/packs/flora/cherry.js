import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const CHERRY_ORIGIN_Y = -0.24;

export function cherry(id, ctx) {
  const g = grid(176, 158, 156, 0.04);
  const bark = paint('timber', 0x492b30);
  const barkDark = paint('timber', 0x341d22);
  const moss = paint('thatch', 0x466b35);
  const blossomHex = [
    0x9c3e5b,
    0xbe5674,
    0xd96b88,
    0xe77893,
    0xf794ad,
    0xffb7bf,
    0xffd2c9,
    0xffe6de,
  ];

  // 8 asymmetric flaring sakura anchor roots descending to y = 0 (-0.24m below ground collar y = 6)
  for (let i = 0; i < 8; i += 1) {
    const a = i * 2.38 + 0.2;
    const reach = 25 + (i % 3) * 5;
    const p = (r, y) => [88 + r * Math.cos(a), y, 78 + r * Math.sin(a)];
    const rootTipY = i % 2 === 0 ? 0 : 1;
    strand(
      g,
      [p(reach, rootTipY), p(reach * 0.6, 6), p(8, 17), p(3, 30)],
      i % 2 === 0 ? bark : barkDark,
      2.6,
      'timber'
    );
    if (i % 2 === 0) {
      const [mx, , mz] = p(reach * 0.52, 7);
      g.ellipsoid(mx, 7, mz, 3.0, 1.5, 2.8, i % 4 === 0 ? moss : blossomHex[5], 'foliage');
    }
  }

  // Gnarled ancient cherry trunk with three organic bends (y = 5..76)
  strand(g, [[88, 5, 78], [82, 32, 79], [91, 57, 81], [86, 76, 77]], bark, 6.8, 'timber');
  strand(g, [[90, 8, 77], [84, 33, 78], [92, 55, 80]], barkDark, 4.4, 'timber');

  // 8 spreading crooked boughs & billowing multi-depth sakura blossom clouds
  for (let i = 0; i < 8; i += 1) {
    const a = i * 2.38;
    const r = 58 - i * 3;
    const y = 84 + i * 6;
    const p = (k, h, t = 0) => [
      87 + k * Math.cos(a) - t * Math.sin(a),
      h,
      78 + k * Math.sin(a) + t * Math.cos(a),
    ];
    strand(g, [[88, 50 + i * 3, 79], p(r * 0.46, y - 25, -5), p(r * 0.82, y - 18, 4), p(r, y)], bark, 2.8, 'timber');
    for (const s of [-1, 1]) {
      const tip = p(r + s * 4, y + 6 * s, s * 13);
      strand(g, [p(r * 0.82, y - 18, 4), tip], barkDark, 1.5, 'timber');
      const puffs = (i + (s > 0 ? 1 : 0)) % 3 === 0 ? 1 : 2;
      for (let j = 0; j < puffs; j += 1) {
        const x = tip[0] + Math.sin(j * 2.5 + i) * 6;
        const z = tip[2] + Math.cos(j * 2.5 + i) * 6;
        const cy = tip[1] + j * 5;
        g.ellipsoid(x, cy, z, 12.2, 7.8, 11.0, (u, v, w) => {
          const k = (Math.floor(u / 7) + Math.floor(w / 7) + Math.floor(v / 5)) % 3;
          const idx = Math.min(
            blossomHex.length - 1,
            Math.max(0, Math.floor((v - tip[1] + 7) / 3.4) + k - 1)
          );
          return blossomHex[idx];
        }, 'foliage');
      }
    }
  }
  // High airy crown blossom cluster
  strand(g, [[86, 76, 77], [85, 132, 76]], bark, 2.4, 'timber');
  g.ellipsoid(85, 136, 76, 13.5, 8.5, 12.5, (u, v, w) => {
    const idx = Math.min(7, Math.max(2, Math.floor((v - 127) / 2.8)));
    return blossomHex[idx];
  }, 'foliage');

  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + CHERRY_ORIGIN_Y).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + CHERRY_ORIGIN_Y).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + CHERRY_ORIGIN_Y).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}
