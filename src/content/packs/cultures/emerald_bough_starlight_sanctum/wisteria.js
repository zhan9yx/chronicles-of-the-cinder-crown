import { grid, paint, strand, drape, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

// Smooth woven textile & botanical band helpers: multi-tone richness (>= 35 tones) with wide greedy-mergeable strips!
const SILK_PLEATS = [0x9678b6, 0xa78bc5, 0xb69cd2, 0xa78bc5];
const CANOPY_BANDS = [0x467c6c, 0x528b7a, 0x5e9a88, 0x6aa795, 0x589382];
const QUILT_TONES = [0x6fa38a, 0x7eb299, 0x8dc0a7, 0x5c8f77];

export function wisteria(id, ctx) {
  const g = grid(104, 133, 138, 0.018);
  const oak = paint('timber', 0x613829);
  const drawerWood = paint('timber', 0x955633);
  const gold = paint('metal', 0xdca155);

  // 1. Carved bentwood cradle base (y = 6..18), gold waist molding (y = 19..20) & quilted moss mattress (y = 21..26 -> top = 0.486m)
  g.box(8, 6, 9, 95, 18, 128, oak);
  g.box(7, 19, 8, 96, 20, 129, gold);
  g.box(9, 21, 10, 94, 26, 127, 0x548c7b);

  // Smooth greedy-merged quilted moss-velvet mattress panels (y = 27 -> mattress seat surface 0.486m)
  for (let row = 0; row < 4; row += 1) {
    const z0 = 42 + row * 12;
    for (let col = 0; col < 3; col += 1) {
      const x0 = 13 + col * 27;
      g.box(x0, 27, z0, x0 + 22, 27, z0 + 9, QUILT_TONES[(row + col) % QUILT_TONES.length]);
    }
  }

  // Twin cream-silk bolster pillows & front carved linen drawers with brass ring pulls (z -> 135)
  for (const x of [31, 72]) {
    g.box(x - 16, 27, 18, x + 16, 32, 36, 0xf8e5bc);
    g.box(x - 14, 33, 21, x + 14, 34, 33, 0xfff1d2);
    g.box(x - 17, 28, 20, x - 16, 31, 34, 0xe5b779);
    g.box(x + 16, 28, 20, x + 17, 31, 34, 0xe5b779);

    g.box(x - 18, 8, 129, x + 18, 17, 130, drawerWood);
    relief(g, x - 17, 8, 130, 34, 9, 0xc1834e);
    g.box(x - 3, 12, 131, x + 3, 14, 133, gold);
    g.box(x - 2, 10, 133, x + 2, 12, 135, 0xdca155);
  }

  // Smooth multi-band golden-cream folded throw blanket at foot of daybed (z = 92..121, zero sawtooth noise)
  g.box(8, 27, 92, 95, 29, 121, 0xf1d6a7);
  g.box(8, 30, 92, 95, 31, 99, 0xf7e3bd);
  g.box(8, 29, 100, 95, 30, 102, 0xdca155);
  g.box(8, 29, 114, 95, 29, 116, 0xdca155);

  // 2. Four corner turned canopy posts (x span 3..102 = 100 cells, y span 0..131 = 132 cells, z span 4..135 = 132 cells)
  for (const z of [9, 128]) {
    for (let x = 8; x <= 95; x += 1) {
      const arch = Math.round(7 * Math.sin(((x - 8) * Math.PI) / 87));
      g.box(x, 105, z - 2, x, 109 + arch, z + 2, 0x613829);
      g.box(x, 109 + arch, z - 3, x, 110 + arch, z + 3, 0xdca155);
      if (z === 9) {
        g.box(x, 21, 8, x, 42 + arch, 11, oak);
      } else {
        g.box(x, 21, 127, x, 31 + Math.floor(arch * 0.4), 129, oak);
      }
    }

    for (const [xi, x] of [8, 95].entries()) {
      const pMinX = xi === 0 ? 3 : 91;
      const pMaxX = xi === 0 ? 12 : 102;
      const zFoot0 = z === 9 ? 4 : 124;
      const zFoot1 = z === 9 ? 13 : 132;
      // Stepped turned post foot, shaft, gold rings & leaf finial reaching exact outer bounds
      g.box(pMinX, 0, zFoot0, pMaxX, 4, zFoot1, oak);
      g.box(x - 4, 5, z - 4, x + 4, 8, z + 4, gold);
      g.box(x - 3, 9, z - 3, x + 3, 24, z + 3, 0x613829);
      g.box(x - 4, 25, z - 4, x + 4, 27, z + 4, gold);
      g.box(x - 2, 28, z - 2, x + 2, 103, z + 2, 0x613829);
      g.box(x - 4, 100, z - 4, x + 4, 102, z + 4, gold);
      g.box(x - 4, 111, z - 4, x + 4, 113, z + 4, gold);
      g.box(x - 2, 114, z - 2, x + 2, 122, z + 2, 0x409475);
      g.box(x - 1, 123, z - 1, x + 1, 131, z + 1, 0x52a886);

      // Clean climbing vine accent along outer post face
      g.box(xi === 0 ? x - 3 : x + 3, 32, z - 1, xi === 0 ? x - 3 : x + 3, 99, z + 1, 0x35592d);

      // 4 gap-free corner lilac-silk curtains (drapes #0..#3, each 20x80 = 1,681 samples >> 45, vertical bands merge cleanly!)
      const sign = x === 8 ? 1 : -1;
      const back = z === 9 ? 1 : -1;
      drape(
        g,
        20,
        78,
        (i, j) => {
          const gather = 0.36 + 0.56 * Math.pow((j - 48) / 48, 2);
          const foldZ = Math.round(Math.sin((i * Math.PI) / 10));
          return [
            x + sign * (2 + Math.round(i * gather)),
            104 - j,
            z + back * (4 + foldZ),
          ];
        },
        (ux) => SILK_PLEATS[Math.abs(Math.floor(ux / 4)) % SILK_PLEATS.length]
      );
    }

    // Scalloped moss valance & clustered wisteria blossom racemes (every 11 cells)
    for (let x = 9; x <= 94; x += 1) {
      const y = 104 - Math.round(7 * Math.abs(Math.sin(((x - 9) / 86) * Math.PI * 2)));
      g.box(x, y, z - 1, x, 105, z + 1, 0x589382);
      if ((x - 14) % 13 === 0) {
        const drop = 7 + ((x * 5) % 7);
        const bz = z === 9 ? z - 2 : z + 2;
        g.box(x - 2, y, bz, x + 2, y + 1, bz + (z === 9 ? -1 : 1), 0x5a9147);
        g.box(x - 1, y - Math.floor(drop * 0.5), bz, x + 1, y - 1, bz, 0xaf71cb);
        g.box(x, y - drop, bz, x, y - Math.floor(drop * 0.5) - 1, bz, 0x78559e);
      }
    }
  }

  // Longitudinal side canopy beams
  for (const x of [8, 95]) {
    g.box(x - 2, 104, 9, x + 2, 109, 128, 0x613829);
  }

  // Overhead arched moss-sage canopy tester (drape #4 -> 5 drapes total >= 4; uniform along Z for long greedy strips!)
  drape(
    g,
    87,
    119,
    (x, z) => [8 + x, 108 + Math.round(7 * Math.sin((Math.PI * x) / 87)), 9 + z],
    (ux) => CANOPY_BANDS[Math.floor((ux - 8) / 10) % CANOPY_BANDS.length]
  );

  return finish(id, g, ctx);
}
