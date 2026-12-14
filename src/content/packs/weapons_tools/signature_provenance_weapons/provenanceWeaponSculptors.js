/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/provenanceWeaponSculptors.js
 * 36 dedicated 3D stepped micro-voxel weapon sculptors across 9 weapon families for
 * Wave 8 Round C9 Subagent 5 (`pack_c9_signature_provenance_weapons`).
 *
 * Every sculptor builds an unmistakable silhouette grounded at vy === 0, maintains
 * 100% 6-connected voxel adjacency (`prunedFloatingVoxelCount === 0`), utilizes both
 * material buckets (0 = matte grip/wood/bone/patina, 1 = forged bimetallic/edge/gem),
 * and exposes all 11 palette color gradations (`exposedDistinctColorCount >= 10`).
 */

function spiralGripColor(p, vy, vx = 0) {
  return ((vy + vx) & 1) === 0 ? p.gripLeather : p.gripCord;
}

/* ============================================================================
 * FAMILY 1: LONGSWORDS & GREATSWORDS (4)
 * ========================================================================== */

function sculptDawnGiltridgeLongsword(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Faceted sun-crown pommel with ivory bone collar (grounded y=0)
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.box(cx - 1, 2, cz, cx + 1, 3, cz, p.boneOrWood, 0);

  // Spiral calfskin & cord grip
  vol.box(cx - 1, 3, cz, cx + 1, 9, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);

  // Stepped sun-wing gilt crossguard + garnet cabochon & highlight
  vol.box(cx - 5, 10, cz - 1, cx + 5, 11, cz + 1, (vx) =>
    Math.abs(vx - cx) >= 4 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.symBox(5, 11, cz, 6, 12, cz, p.bimetallicMain, 1);
  vol.box(cx - 1, 10, cz - 1, cx + 1, 12, cz + 1, p.bimetallicDeep, 1);
  vol.set(cx, 11, cz + 1, p.gemCore, 1);
  vol.set(cx, 12, cz + 1, p.gemGlow, 1);

  // Fullered steel blade with raised gilt-brass central spine ridge
  vol.box(cx - 2, 12, cz, cx + 2, 37, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 2) return p.edgeBright;
    if (dx === 1) return (vy & 3) === 0 ? p.metalDark : p.metalLight;
    return p.metalMid;
  }, 1);
  vol.box(cx, 13, cz - 1, cx, 35, cz + 1, (vx, vy) =>
    (vy % 5 === 0 ? p.bimetallicDeep : p.bimetallicMain),
  1);

  // Stepped acute tip
  vol.box(cx - 1, 38, cz, cx + 1, 41, cz, (vx) =>
    vx === cx ? p.metalMid : p.edgeBright,
  1);
  vol.box(cx, 42, cz, cx, 43, cz, p.edgeBright, 1);
}

function sculptVerdantHollowRapierblade(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved hardwood & gilt pommel
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.boneOrWood,
  0);
  vol.box(cx, 2, cz, cx + 3, 3, cz, p.bimetallicMain, 1);

  // Deerhide cord grip + sweeping leaf knuckle-bow on +X
  vol.box(cx - 1, 3, cz, cx + 1, 10, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);
  vol.box(cx + 3, 3, cz, cx + 4, 11, cz, (vx) =>
    vx === cx + 4 ? p.bimetallicMain : p.bimetallicDeep,
  1);

  // Twin-leaf swept guard & emerald cabochon
  vol.box(cx - 5, 11, cz - 1, cx + 5, 12, cz + 1, p.bimetallicMain, 1);
  vol.symBox(5, 12, cz, 6, 13, cz, p.bimetallicDeep, 1);
  vol.set(cx, 11, cz + 1, p.gemCore, 1);
  vol.set(cx, 12, cz + 1, p.gemGlow, 1);

  // Veinsilver blade with two genuine pierced hollow windows along center
  vol.box(cx - 2, 13, cz, cx + 2, 38, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 2) return p.edgeBright;
    if (dx === 1) return (vy & 1) === 0 ? p.metalLight : p.metalMid;
    return p.metalDark;
  }, 1);
  // Carve hollow weight-relief lattice cutouts while keeping sturdy outer ribs
  vol.box(cx, 18, cz, cx, 23, cz, 0, 0);
  vol.box(cx, 26, cz, cx, 31, cz, 0, 0);
  vol.box(cx - 1, 24, cz - 1, cx + 1, 25, cz + 1, p.bimetallicMain, 1);

  // Leaf-tapered needle point
  vol.box(cx - 1, 39, cz, cx + 1, 42, cz, (vx) =>
    vx === cx ? p.metalLight : p.edgeBright,
  1);
  vol.box(cx, 43, cz, cx, 44, cz, p.edgeBright, 1);
}

function sculptFrostridgeColdBroadsword(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Angular ironwolf pommel with pale bone inlay
  vol.box(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, (vx, vy) =>
    vy === 1 && vx === cx ? p.boneOrWood : p.bimetallicDeep,
  1);
  vol.box(cx - 1, 2, cz, cx + 1, 9, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);

  // Upturned frost-fang quillons and ice-quartz jewel
  vol.box(cx - 4, 10, cz - 1, cx + 4, 11, cz + 1, p.bimetallicMain, 1);
  vol.symBox(4, 11, cz - 1, 6, 13, cz + 1, (vx, vy) =>
    vy === 13 ? p.boneOrWood : p.bimetallicDeep,
  1);
  vol.set(cx, 10, cz + 1, p.gemCore, 1);
  vol.set(cx, 11, cz + 1, p.gemGlow, 1);

  // Broad parallel cold-quenched blade with 4 stepped frost-arris ridge facets
  vol.box(cx - 3, 12, cz, cx + 3, 35, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 3) return p.edgeBright;
    if (dx === 2) return p.metalLight;
    if (dx === 1) return (vy % 4 === 0 ? p.metalDark : p.metalMid);
    return p.metalDark;
  }, 1);
  vol.box(cx, 13, cz - 1, cx, 33, cz + 1, (vx, vy) =>
    ((vy >> 2) & 1) === 0 ? p.metalLight : p.bimetallicMain,
  1);

  // Broad angular diamond tip
  vol.box(cx - 2, 36, cz, cx + 2, 38, cz, (vx) =>
    Math.abs(vx - cx) === 2 ? p.edgeBright : p.metalMid,
  1);
  vol.box(cx - 1, 39, cz, cx + 1, 40, cz, p.edgeBright, 1);
  vol.set(cx, 41, cz, p.edgeBright, 1);
}

function sculptRedbronzeSmeltGreatsword(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy brass counterweight pommel & long two-hand asbestos-wrapped grip
  vol.box(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.boneOrWood,
  1);
  vol.box(cx - 1, 3, cz, cx + 1, 12, cz, (vx, vy) =>
    vy === 7 ? p.boneOrWood : spiralGripColor(p, vy, vx),
  0);

  // Wide downward-stepped red-bronze crossguard
  vol.box(cx - 6, 13, cz - 1, cx + 6, 14, cz + 1, p.bimetallicMain, 1);
  vol.symBox(6, 11, cz, 8, 13, cz, p.bimetallicDeep, 1);
  vol.set(cx, 13, cz + 1, p.gemCore, 1);
  vol.set(cx, 14, cz + 1, p.gemGlow, 1);

  // Leather-wrapped ricasso + lugged parrying hooks at y=19..20
  vol.box(cx - 2, 15, cz - 1, cx + 2, 19, cz + 1, (vx, vy) =>
    Math.abs(vx - cx) === 2 ? p.bimetallicDeep : p.metalDark,
  1);
  vol.symBox(3, 19, cz, 5, 20, cz, p.bimetallicMain, 1);

  // Colossal red-bronze jacketed dark-steel blade with molten heat channel
  vol.box(cx - 3, 20, cz, cx + 3, 42, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 3) return p.edgeBright;
    if (dx === 2) return p.metalLight;
    if (dx === 1) return (vy % 3 === 0 ? p.bimetallicDeep : p.bimetallicMain);
    return (vy & 1) === 0 ? p.gemCore : p.metalMid;
  }, 1);
  vol.box(cx, 21, cz - 1, cx, 39, cz + 1, (vx, vy) =>
    (vy % 4 === 0 ? p.gemGlow : p.metalDark),
  1);

  // Heavy greatsword point
  vol.box(cx - 2, 43, cz, cx + 2, 45, cz, (vx) =>
    Math.abs(vx - cx) === 2 ? p.edgeBright : p.bimetallicMain,
  1);
  vol.box(cx - 1, 46, cz, cx + 1, 47, cz, p.edgeBright, 1);
}

/* ============================================================================
 * FAMILY 2: SABERS & HUNTING BLADES (4)
 * ========================================================================== */

function sculptGreysailNavalCutlass(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Walnut & brass capstan pommel + oiled rayskin grip
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.boneOrWood,
  0);
  vol.box(cx - 1, 2, cz, cx + 1, 9, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);

  // 3D curved brass half-basket knuckle shell shielding +Z side
  vol.box(cx - 2, 2, cz + 1, cx + 2, 3, cz + 3, p.bimetallicDeep, 1);
  vol.box(cx - 2, 3, cz + 3, cx + 2, 10, cz + 3, (vx, vy) =>
    ((vx + vy) & 1) === 0 ? p.bimetallicMain : p.bimetallicDeep,
  1);
  vol.box(cx - 2, 9, cz - 2, cx + 2, 10, cz + 3, p.bimetallicMain, 1);
  vol.set(cx + 2, 6, cz + 3, p.gemCore, 1);
  vol.set(cx - 2, 6, cz + 3, p.gemGlow, 1);

  // Stepped forward-bellied single-edged naval cutlass blade (+Z cutting edge, -Z thick spine)
  vol.box(cx, 10, cz - 1, cx, 21, cz + 2, (vx, vy, vz) => {
    if (vz === cz + 2) return p.edgeBright;
    if (vz === cz + 1) return p.metalLight;
    if (vz === cz) return p.metalMid;
    return p.metalDark;
  }, 1);
  vol.box(cx, 20, cz, cx, 31, cz + 4, (vx, vy, vz) => {
    if (vz === cz + 4) return p.edgeBright;
    if (vz >= cz + 2) return p.metalLight;
    if (vz === cz + 1) return p.metalMid;
    return p.metalDark;
  }, 1);
  // Clipped upswept boarding tip
  vol.box(cx, 31, cz + 1, cx, 35, cz + 4, (vx, vy, vz) =>
    vz >= cz + 3 ? p.edgeBright : p.metalMid,
  1);
  vol.box(cx, 35, cz + 1, cx, 37, cz + 2, p.edgeBright, 1);
}

function sculptDuneseaGiltShamshir(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Down-turned eagle-beak horn pommel
  vol.box(cx - 1, 0, cz - 2, cx + 1, 2, cz, (vx, vy, vz) =>
    vz === cz - 2 ? p.bimetallicMain : p.boneOrWood,
  0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 9, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);

  // Slim gilt cross-quillons with turquoise center jewel
  vol.box(cx - 1, 9, cz - 4, cx + 1, 10, cz + 4, (vx, vy, vz) =>
    Math.abs(vz - cz) >= 3 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.set(cx + 1, 9, cz, p.gemCore, 1);
  vol.set(cx - 1, 9, cz, p.gemGlow, 1);

  // Deeply curved 4-stage stepped scimitar blade with gilt & turquoise spine inlay
  const segments = [
    [10, 18, cz - 1, cz + 2],
    [17, 25, cz, cz + 3],
    [24, 32, cz + 1, cz + 5],
    [31, 37, cz + 3, cz + 6],
  ];
  for (let i = 0; i < segments.length; i += 1) {
    const [y0, y1, z0, z1] = segments[i];
    vol.box(cx, y0, z0, cx, y1, z1, (vx, vy, vz) => {
      if (vz === z1) return p.edgeBright;
      if (vz === z1 - 1) return p.metalLight;
      if (vz === z0) return (vy % 4 === 0 ? p.gemCore : p.bimetallicMain);
      return (vy & 1) === 0 ? p.metalMid : p.metalDark;
    }, 1);
  }
  vol.box(cx, 37, cz + 5, cx, 39, cz + 6, p.edgeBright, 1);
}

function sculptWoodshadowTwinHuntknife(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded ranger walnut & antler twin-rest block connecting both knives
  vol.box(cx - 6, 0, cz - 2, cx + 6, 2, cz + 2, (vx, vy) =>
    vy === 2 ? p.boneOrWood : p.gripCord,
  0);
  vol.set(cx, 2, cz + 2, p.gemCore, 1);
  vol.set(cx, 1, cz + 2, p.gemGlow, 1);

  // Left main hunting kukri (x = cx - 4, taller forward-bellied blade with gut-hook spine)
  const lx = cx - 4;
  vol.box(lx - 1, 2, cz - 1, lx + 1, 9, cz + 1, (vx, vy) =>
    (vy % 3 === 1 ? p.bimetallicMain : spiralGripColor(p, vy, vx)),
  0);
  vol.box(lx - 1, 9, cz - 2, lx + 1, 10, cz + 2, p.boneOrWood, 0);
  vol.box(lx, 10, cz - 1, lx, 22, cz + 2, (vx, vy, vz) =>
    vz === cz + 2 ? p.edgeBright : vz === cz + 1 ? p.metalLight : p.metalDark,
  1);
  vol.box(lx, 21, cz - 2, lx, 31, cz + 3, (vx, vy, vz) => {
    if (vz === cz + 3) return p.edgeBright;
    if (vz === cz - 2 && (vy & 1) === 0) return p.bimetallicDeep;
    return vz >= cz + 1 ? p.metalLight : p.metalMid;
  }, 1);
  vol.box(lx, 31, cz, lx, 33, cz + 2, p.edgeBright, 1);

  // Right companion skinning blade (x = cx + 4, compact straighter utility hunter)
  const rx = cx + 4;
  vol.box(rx - 1, 2, cz - 1, rx + 1, 8, cz + 1, (vx, vy) =>
    (vy % 3 === 0 ? p.bimetallicDeep : spiralGripColor(p, vy, vx)),
  0);
  vol.box(rx - 1, 8, cz - 2, rx + 1, 9, cz + 2, p.bimetallicMain, 1);
  vol.box(rx, 9, cz - 1, rx, 24, cz + 2, (vx, vy, vz) => {
    if (vz === cz + 2) return p.edgeBright;
    if (vz === cz + 1) return p.metalLight;
    if (vz === cz) return p.metalMid;
    return p.metalDark;
  }, 1);
  vol.box(rx, 24, cz, rx, 26, cz + 1, p.edgeBright, 1);
}

function sculptObsidianRiftCleaver(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bone-collared pommel & gator-hide heavy grip
  vol.box(cx - 1, 0, cz - 2, cx + 1, 2, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 10, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);
  vol.box(cx - 2, 10, cz - 2, cx + 2, 11, cz + 2, p.boneOrWood, 0);
  vol.set(cx + 2, 11, cz, p.gemCore, 1);
  vol.set(cx - 2, 11, cz, p.gemGlow, 1);

  // Heavy forged iron backing spine widening toward brutal squared cleaver head
  vol.box(cx - 1, 12, cz - 3, cx + 1, 37, cz + 1, (vx, vy, vz) =>
    vz === cz - 3 ? p.bimetallicDeep : (vy % 4 === 0 ? p.bimetallicMain : p.metalMid),
  1);
  vol.box(cx, 25, cz + 1, cx, 38, cz + 3, p.bimetallicMain, 1);
  // Carve dorsal hook notch near top back
  vol.box(cx - 1, 33, cz - 3, cx + 1, 34, cz - 2, 0, 0);

  // Glossy volcanic obsidian shark-teeth socketed along +Z cutting edge
  for (let y = 13; y <= 35; y += 3) {
    const zFront = y >= 25 ? cz + 5 : cz + 3;
    const zBase = y >= 25 ? cz + 3 : cz + 1;
    vol.box(cx, y, zBase, cx, y + 1, zFront, (vx, vy, vz) =>
      vz === zFront ? p.edgeBright : vy === y ? p.metalDark : p.metalLight,
    1);
  }
}

/* ============================================================================
 * FAMILY 3: WARHAMMERS & HEAVY MAULS (4)
 * ========================================================================== */

function sculptCopperanvilRunicBlockhammer(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Iron butt-cap & ash shaft wrapped in cowhide with copper bands
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 27, cz + 1, (vx, vy) => {
    if (vy >= 5 && vy <= 14) return spiralGripColor(p, vy, vx);
    if (vy === 15 || vy === 26) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Rectangular dwarven block hammerhead on -X framed in copper with golden rune plaque
  vol.box(cx - 7, 27, cz - 3, cx + 2, 35, cz + 3, (vx, vy, vz) => {
    const isEdge =
      (vy === 27 || vy === 35) || (vz === cz - 3 || vz === cz + 3);
    if (vx === cx - 7) return p.edgeBright;
    if (isEdge) return vx <= cx - 5 ? p.bimetallicMain : p.bimetallicDeep;
    if ((vz === cz - 3 || vz === cz + 3) === false && vy >= 30 && vy <= 32 && vx >= cx - 5 && vx <= cx - 3) {
      return p.gemCore;
    }
    return ((vx + vy) & 1) === 0 ? p.metalLight : p.metalDark;
  }, 1);
  vol.box(cx - 5, 30, cz - 3, cx - 3, 32, cz + 3, (vx, vy) =>
    vy === 31 ? p.gemGlow : p.gemCore,
  1);
  vol.box(cx - 4, 29, cz - 2, cx - 2, 33, cz + 2, p.metalMid, 1);

  // Rear armor-piercing beak fluke on +X & top spike
  vol.box(cx + 2, 30, cz - 1, cx + 6, 33, cz + 1, p.metalLight, 1);
  vol.box(cx + 6, 28, cz, cx + 7, 31, cz, p.edgeBright, 1);
  vol.box(cx - 1, 35, cz - 1, cx + 1, 37, cz + 1, p.bimetallicMain, 1);
}

function sculptBelltowerBronzeRamhammer(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Walnut long haft with crimson velvet grips & brass shock-collars
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalMid, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 29, cz + 1, (vx, vy) => {
    if ((vy >= 6 && vy <= 12) || (vy >= 17 && vy <= 22)) return spiralGripColor(p, vy, vx);
    if (vy === 13 || vy === 23 || vy === 28) return p.metalLight;
    return p.boneOrWood;
  }, 0);

  // Monumental bell-bronze battering ram head with verdigris flutes & sun relief
  vol.box(cx - 7, 29, cz - 4, cx + 5, 37, cz + 4, (vx, vy, vz) => {
    if (vx === cx - 7) return p.edgeBright;
    if (vy === 29 || vy === 37) return p.metalDark;
    if ((vy === 32 || vy === 34) && (vz === cz - 4 || vz === cz + 4)) return p.bimetallicMain;
    if (vz === cz - 4 || vz === cz + 4) return p.bimetallicDeep;
    return p.metalLight;
  }, 1);
  // Raised sun-crest medallion on striking face & crimson ruby belfry crest
  vol.box(cx - 8, 31, cz - 2, cx - 7, 35, cz + 2, p.metalMid, 1);
  vol.set(cx - 8, 33, cz, p.gemGlow, 1);
  vol.box(cx + 5, 32, cz - 1, cx + 7, 34, cz + 1, p.edgeBright, 1);
  vol.box(cx - 2, 37, cz - 2, cx + 2, 40, cz + 2, p.metalMid, 1);
  vol.set(cx, 39, cz + 2, p.gemCore, 1);
}

function sculptStormquartzFacetedMaul(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Rubberwood haft spiraled with copper grounding wire
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 28, cz + 1, (vx, vy) => {
    if (vy >= 5 && vy <= 21) return spiralGripColor(p, vy, vx);
    if (vy === 22 || vy === 27) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Eight-faceted storm-quartz core gripped inside brass claw-ribs
  vol.box(cx - 5, 29, cz - 4, cx + 5, 39, cz + 4, (vx, vy, vz) => {
    const onRib = (vy === 29 || vy === 39) && (Math.abs(vx - cx) <= 2 || Math.abs(vz - cz) <= 1);
    if (onRib) return p.bimetallicMain;
    if (Math.abs(vx - cx) === 5 && Math.abs(vz - cz) === 4) return p.bimetallicDeep;
    return ((vx + vy + vz) & 1) === 0 ? p.gemCore : p.gemGlow;
  }, 1);

  // Twin steel conductor striking faces on -X and +X + top lightning finial
  vol.symBox(6, 30, cz - 3, 8, 38, cz + 3, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 8) return p.edgeBright;
    return (vy & 1) === 0 ? p.metalLight : p.metalMid;
  }, 1);
  vol.symBox(5, 32, cz - 2, 6, 36, cz + 2, p.metalDark, 1);
  vol.box(cx - 1, 39, cz - 1, cx + 1, 41, cz + 1, p.edgeBright, 1);
}

function sculptCragboneSiegeGreatmaul(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy iron spike-butt & hemp-corded two-hand pole
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 29, cz + 1, (vx, vy) => {
    if (vy >= 6 && vy <= 22) return spiralGripColor(p, vy, vx);
    return p.boneOrWood;
  }, 0);

  // Colossal fossilized beast-bone siege head strapped in black-iron bands
  vol.box(cx - 7, 29, cz - 5, cx + 7, 40, cz + 5, (vx, vy, vz) => {
    if (Math.abs(vx - cx) <= 1 || vy === 34) return p.metalDark;
    if (Math.abs(vx - cx) === 4) return p.metalMid;
    if (vy === 29 || vy === 40) return p.bimetallicDeep;
    return ((vy + vz) & 1) === 0 ? p.edgeBright : p.bimetallicMain;
  }, 0);

  // Four pyramidal steel breach-studs on front (-X) & rear (+X) faces + ember rune core
  vol.symBox(8, 31, cz - 3, 9, 33, cz - 1, p.metalLight, 1);
  vol.symBox(8, 31, cz + 1, 9, 33, cz + 3, p.metalLight, 1);
  vol.symBox(8, 36, cz - 3, 9, 38, cz - 1, p.metalLight, 1);
  vol.symBox(8, 36, cz + 1, 9, 38, cz + 3, p.metalLight, 1);
  vol.set(cx, 35, cz + 5, p.gemCore, 1);
  vol.set(cx, 36, cz + 5, p.gemGlow, 1);
  vol.box(cx - 2, 40, cz - 2, cx + 2, 43, cz + 2, p.metalDark, 1);
}

/* ============================================================================
 * FAMILY 4: SPEARS & HALBERDS (4)
 * ========================================================================== */

function sculptSilvermoonBirchSpear(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Veinsilver butt-spike & waxed white-birch shaft with emerald silk grip
  vol.box(cx, 0, cz, cx, 3, cz, p.metalMid, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 34, cz + 1, (vx, vy) => {
    if (vy >= 12 && vy <= 23) return spiralGripColor(p, vy, vx);
    if (vy === 33) return p.bimetallicDeep;
    return p.boneOrWood;
  }, 0);

  // Emerald socket, turquoise moon-gem, and twin upturned crescent lug-wings
  vol.box(cx - 2, 34, cz - 1, cx + 2, 37, cz + 1, p.bimetallicMain, 1);
  vol.set(cx, 35, cz + 1, p.gemCore, 1);
  vol.set(cx, 36, cz + 1, p.gemGlow, 1);
  vol.symBox(3, 36, cz, 5, 37, cz, p.metalLight, 1);
  vol.symBox(5, 37, cz, 6, 40, cz, p.edgeBright, 1);

  // Long veinsilver willow-leaf spearhead
  vol.box(cx - 2, 37, cz, cx + 2, 45, cz, (vx) => {
    const dx = Math.abs(vx - cx);
    return dx === 2 ? p.edgeBright : dx === 1 ? p.metalLight : p.metalDark;
  }, 1);
  vol.box(cx - 1, 45, cz, cx + 1, 49, cz, (vx) =>
    vx === cx ? p.metalMid : p.edgeBright,
  1);
  vol.box(cx, 49, cz, cx, 51, cz, p.edgeBright, 1);
}

function sculptFrostpassArmorbreakPike(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Weighted iron butt-ferrule & ironwood shaft
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 29, cz + 1, (vx, vy) => {
    if (vy >= 10 && vy <= 21) return spiralGripColor(p, vy, vx);
    if (vy === 28) return p.bimetallicDeep;
    return p.boneOrWood;
  }, 0);

  // Flared octagonal steel & brass vamplate hand-shield
  vol.box(cx - 5, 29, cz - 3, cx + 5, 30, cz + 3, p.bimetallicMain, 1);
  vol.box(cx - 3, 29, cz - 5, cx + 3, 30, cz + 5, p.metalMid, 1);
  vol.box(cx - 3, 30, cz - 3, cx + 3, 32, cz + 3, p.bimetallicDeep, 1);
  vol.set(cx, 31, cz + 3, p.gemCore, 1);
  vol.set(cx, 32, cz + 3, p.gemGlow, 1);

  // Rigid four-ribbed diamond-section armor-piercing lance point
  vol.box(cx - 2, 32, cz, cx + 2, 43, cz, (vx) =>
    Math.abs(vx - cx) === 2 ? p.edgeBright : p.metalLight,
  1);
  vol.box(cx, 32, cz - 2, cx, 43, cz + 2, (vx, vy, vz) =>
    Math.abs(vz - cz) === 2 ? p.edgeBright : p.metalDark,
  1);
  vol.box(cx - 1, 44, cz - 1, cx + 1, 48, cz + 1, p.metalLight, 1);
  vol.box(cx, 48, cz, cx, 51, cz, p.edgeBright, 1);
}

function sculptCoralTidepartTrident(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Sea-bronze butt & dark ebony shaft wrapped in rayskin cord
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 32, cz + 1, (vx, vy) => {
    if (vy >= 11 && vy <= 23) return spiralGripColor(p, vy, vx);
    if (vy === 31) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Patinated sea-bronze wave crossbar inlaid with red coral cabochons
  vol.box(cx - 7, 32, cz - 1, cx + 7, 34, cz + 1, (vx, vy) =>
    vy === 32 ? p.metalDark : p.metalMid,
  1);
  vol.symSet(4, 33, cz + 1, p.gemCore, 1);
  vol.set(cx, 33, cz + 1, p.gemGlow, 1);

  // Two barbed outer bronze tines + taller central spear tine
  vol.symBox(6, 34, cz, 7, 45, cz, (vx) =>
    Math.abs(vx - cx) === 7 ? p.edgeBright : p.metalLight,
  1);
  vol.symSet(5, 42, cz, p.bimetallicMain, 1);
  vol.symSet(6, 46, cz, p.edgeBright, 1);

  vol.box(cx - 1, 34, cz, cx + 1, 47, cz, (vx) =>
    vx === cx ? p.bimetallicMain : p.edgeBright,
  1);
  vol.box(cx, 48, cz, cx, 49, cz, p.edgeBright, 1);
}

function sculptRedironFlamegrainHalberd(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass-capped ash shaft with forged iron langets
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 32, cz + 1, (vx, vy) => {
    if (vy >= 10 && vy <= 22) return spiralGripColor(p, vy, vx);
    if (vy >= 27 && vx !== cx) return p.metalMid;
    return p.boneOrWood;
  }, 0);

  // Central halberd socket with ember jewel
  vol.box(cx - 2, 32, cz - 1, cx + 2, 42, cz + 1, p.metalDark, 1);
  vol.set(cx, 37, cz + 1, p.gemCore, 1);
  vol.set(cx, 38, cz + 1, p.gemGlow, 1);

  // Broad crescent moon axe-blade on -X with flame-grain Damascus banding
  vol.box(cx - 7, 32, cz, cx - 2, 43, cz, (vx, vy) => {
    if (vx === cx - 7) return p.edgeBright;
    if (vx === cx - 6) return p.metalLight;
    return ((vx + vy) % 3 === 0) ? p.bimetallicMain : p.bimetallicDeep;
  }, 1);
  vol.box(cx - 8, 31, cz, cx - 6, 34, cz, p.edgeBright, 1);
  vol.box(cx - 8, 41, cz, cx - 6, 44, cz, p.edgeBright, 1);

  // Rear armor-hooking beak on +X & tall armor-piercing top spike
  vol.box(cx + 2, 36, cz, cx + 6, 39, cz, p.bimetallicMain, 1);
  vol.box(cx + 6, 34, cz, cx + 7, 37, cz, p.edgeBright, 1);
  vol.box(cx - 1, 42, cz, cx + 1, 48, cz, (vx) =>
    vx === cx ? p.bimetallicDeep : p.metalLight,
  1);
  vol.box(cx, 49, cz, cx, 51, cz, p.edgeBright, 1);
}

/* ============================================================================
 * FAMILY 5: BATTLEAXES & HATCHETS (4)
 * ========================================================================== */

function sculptHighlandTwinbladeGreataxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Square brass pommel counterweight & two-hand oak haft
  vol.box(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 27, cz + 1, (vx, vy) => {
    if (vy >= 6 && vy <= 18) return spiralGripColor(p, vy, vx);
    return p.boneOrWood;
  }, 0);

  // Central socket with ruby stud & top crown spike
  vol.box(cx - 2, 27, cz - 1, cx + 2, 39, cz + 1, p.metalDark, 1);
  vol.set(cx, 33, cz + 1, p.gemCore, 1);
  vol.set(cx, 34, cz + 1, p.gemGlow, 1);
  vol.box(cx - 1, 39, cz, cx + 1, 43, cz, p.bimetallicMain, 1);

  // Symmetrical double-bitted swept wings inlaid with brass mountain chevrons
  vol.symBox(3, 28, cz, 8, 38, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 8) return p.metalLight;
    if (dx + Math.abs(vy - 33) === 7) return p.bimetallicMain;
    return p.metalMid;
  }, 1);
  vol.symBox(8, 25, cz, 10, 41, cz, (vx) =>
    Math.abs(vx - cx) >= 9 ? p.edgeBright : p.metalLight,
  1);
}

function sculptNorthmarchWolftoothAxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved bone pommel & ash handle with thick fur hand-warmer cuff
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 23, cz + 1, (vx, vy) => {
    if (vy >= 5 && vy <= 13) return spiralGripColor(p, vy, vx);
    return p.bimetallicMain;
  }, 0);
  vol.box(cx - 2, 14, cz - 2, cx + 2, 17, cz + 2, p.gripLeather, 0);

  // Iron socket + white beast-bone dorsal brace + frost-blue stud
  vol.box(cx - 2, 23, cz - 1, cx + 2, 30, cz + 1, p.metalDark, 1);
  vol.box(cx - 4, 30, cz - 1, cx + 2, 31, cz + 1, p.boneOrWood, 0);
  vol.set(cx, 27, cz + 1, p.gemCore, 1);
  vol.set(cx, 28, cz + 1, p.gemGlow, 1);

  // Deep downward-hooked bearded blade on -X & notched wolf-tooth back spike on +X
  vol.box(cx - 6, 22, cz, cx - 2, 30, cz, (vx) =>
    vx === cx - 6 ? p.edgeBright : vx === cx - 5 ? p.metalLight : p.metalMid,
  1);
  vol.box(cx - 7, 17, cz, cx - 5, 24, cz, (vx) =>
    vx === cx - 7 ? p.edgeBright : p.metalLight,
  1);
  vol.box(cx + 2, 26, cz, cx + 5, 29, cz, (vx) =>
    vx === cx + 5 ? p.bimetallicDeep : p.metalMid,
  1);
}

function sculptVerdigrisCragcleaveAxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bone-pegged bronze butt & palm-corded ironwood haft
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 26, cz + 1, (vx, vy) => {
    if (vy >= 6 && vy <= 17) return spiralGripColor(p, vy, vx);
    if (vy === 20) return p.boneOrWood;
    return p.bimetallicMain;
  }, 0);

  // Heavy ancient bronze head with verdigris recessed cheeks & bright golden bevel
  vol.box(cx - 2, 26, cz - 1, cx + 4, 34, cz + 1, (vx) =>
    vx >= cx + 3 ? p.bimetallicMain : p.metalDark,
  1);
  vol.set(cx, 30, cz + 1, p.gemCore, 1);
  vol.set(cx, 31, cz + 1, p.gemGlow, 1);

  vol.box(cx - 8, 24, cz, cx - 2, 38, cz, (vx, vy) => {
    if (vx === cx - 8) return p.edgeBright;
    if (vx === cx - 7) return p.metalLight;
    return ((vx + vy) & 1) === 0 ? p.metalMid : p.metalDark;
  }, 1);
}

function sculptCinderveinBlackExecutionaxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Red-copper butt collar & black-hide two-hand haft
  vol.box(cx - 2, 0, cz - 1, cx + 2, 2, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 27, cz + 1, (vx, vy) => {
    if (vy >= 6 && vy <= 19) return spiralGripColor(p, vy, vx);
    if (vy === 20 || vy === 26) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Matte black-iron socket, top halberd spike, and rear counterweight hook
  vol.box(cx - 2, 27, cz - 1, cx + 2, 41, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 41, cz, cx + 1, 45, cz, p.metalLight, 1);
  vol.box(cx + 2, 31, cz, cx + 5, 35, cz, p.bimetallicDeep, 1);
  vol.set(cx, 34, cz + 1, p.gemCore, 1);
  vol.set(cx, 35, cz + 1, p.gemGlow, 1);

  // Towering executioner wing laced with glowing molten cinder-gold ore veins
  vol.box(cx - 9, 25, cz, cx - 2, 42, cz, (vx, vy) => {
    if (vx === cx - 9) return p.edgeBright;
    if (vx === cx - 8) return p.metalLight;
    if ((vx + vy) % 5 === 0) return p.gemCore;
    if ((vx + vy) % 4 === 0) return p.bimetallicMain;
    return ((vx + vy) & 1) === 0 ? p.metalMid : p.metalDark;
  }, 1);
}

/* ============================================================================
 * FAMILY 6: LONGBOWS & HEAVY ARBALESTS (4)
 * ========================================================================== */

function sculptEmeraldboughRecurveLongbow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded lower carved jade & horn siyah tip (y=0..3)
  vol.box(cx - 1, 0, cz - 4, cx + 1, 3, cz - 2, (vx, vy) =>
    vy === 1 ? p.gemCore : p.boneOrWood,
  1);

  // Stepped S-curve laminated yew & horn lower limb -> suede riser -> upper limb -> upper siyah
  const limbSteps = [
    [3, 8, cz - 2, cz],
    [8, 14, cz, cz + 2],
    [14, 19, cz + 2, cz + 4],
    [19, 27, cz + 3, cz + 5],
    [27, 32, cz + 2, cz + 4],
    [32, 38, cz, cz + 2],
    [38, 43, cz - 2, cz],
  ];
  for (let i = 0; i < limbSteps.length; i += 1) {
    const [y0, y1, z0, z1] = limbSteps[i];
    const isRiser = i === 3;
    vol.box(cx - 1, y0, z0, cx + 1, y1, z1, (vx, vy, vz) => {
      if (isRiser) {
        if (vy === 23) return p.bimetallicMain;
        return spiralGripColor(p, vy, vx);
      }
      if (vz === z1) return p.metalMid;
      if (vz === z0) return p.boneOrWood;
      return p.metalDark;
    }, isRiser ? 0 : 1);
  }
  vol.set(cx + 1, 23, cz + 5, p.gemGlow, 1);
  vol.set(cx - 1, 23, cz + 5, p.bimetallicDeep, 1);

  // Upper jade siyah tip & continuous 6-connected flaxen bowcord connecting lower & upper nocks
  vol.box(cx - 1, 42, cz - 4, cx + 1, 45, cz - 2, (vx, vy) =>
    vy === 44 ? p.gemCore : p.metalLight,
  1);
  vol.box(cx, 2, cz - 4, cx, 43, cz - 4, p.edgeBright, 1);
}

function sculptSilversinewWhitehornBow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded lower white-horn siyah nock
  vol.box(cx - 1, 0, cz - 4, cx + 1, 3, cz - 2, p.edgeBright, 0);

  // Wide reflexed steppe horn limbs with vermilion lacquer bands & sunken grip
  const hornArc = [
    [3, 8, cz - 2, cz + 1],
    [8, 14, cz + 1, cz + 4],
    [14, 18, cz + 3, cz + 5],
    [18, 24, cz + 2, cz + 4],
    [24, 28, cz + 3, cz + 5],
    [28, 34, cz + 1, cz + 4],
    [34, 39, cz - 2, cz + 1],
  ];
  for (let i = 0; i < hornArc.length; i += 1) {
    const [y0, y1, z0, z1] = hornArc[i];
    const isGrip = i === 3;
    vol.box(cx - 1, y0, z0, cx + 1, y1, z1, (vx, vy, vz) => {
      if (isGrip) {
        return vy === 21 ? p.boneOrWood : spiralGripColor(p, vy, vx);
      }
      if (vy % 4 === 0) return p.bimetallicMain;
      if (vy % 5 === 0) return p.bimetallicDeep;
      if (vz === z1) return p.metalLight;
      return vz === z0 ? p.metalDark : p.metalMid;
    }, 0);
  }
  vol.set(cx + 1, 21, cz + 4, p.gemCore, 1);

  // Upper white-horn siyah & gleaming veinsilver bowcord
  vol.box(cx - 1, 38, cz - 4, cx + 1, 41, cz - 2, p.edgeBright, 0);
  vol.box(cx, 2, cz - 4, cx, 39, cz - 4, (vx, vy) =>
    (vy & 1) === 0 ? p.gemGlow : p.edgeBright,
  1);
}

function sculptBrasswheelRepeatingCrossbow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded walnut shoulder stock & bronze trigger lever
  vol.box(cx - 2, 0, cz - 2, cx + 2, 10, cz + 1, (vx, vy) =>
    vy <= 1 ? p.bimetallicDeep : p.boneOrWood,
  0);
  vol.box(cx - 1, 10, cz - 1, cx + 1, 30, cz + 1, p.boneOrWood, 0);
  vol.box(cx, 11, cz - 4, cx, 16, cz - 1, p.bimetallicMain, 1);

  // Top-mounted removable mahogany repeating bolt magazine + cyan sight prism
  vol.box(cx - 2, 15, cz + 1, cx + 2, 28, cz + 5, (vx, vy) =>
    (vy % 4 === 0 ? p.bimetallicDeep : spiralGripColor(p, vy, vx)),
  0);
  vol.set(cx, 28, cz + 5, p.gemCore, 1);
  vol.set(cx, 29, cz + 5, p.gemGlow, 1);
  vol.box(cx, 30, cz, cx, 33, cz + 1, p.edgeBright, 1);

  // Transverse steel prod limbs + twin stepped brass pulley blocks + taut steel cables
  vol.box(cx - 8, 25, cz - 1, cx + 8, 27, cz + 1, (vx) =>
    Math.abs(vx - cx) >= 6 ? p.metalLight : p.metalDark,
  1);
  vol.symBox(8, 24, cz - 2, 10, 28, cz + 2, (vx, vy) =>
    vy === 26 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.symBox(2, 18, cz, 8, 19, cz, p.metalMid, 1);
  vol.symBox(8, 19, cz, 9, 24, cz, p.metalMid, 1);
}

function sculptFrostboneSiegeArbalest(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Upright display stance grounded on heavy cold-iron foot-stirrup at y=0..5
  vol.box(cx - 3, 0, cz - 1, cx + 3, 1, cz + 1, p.metalDark, 1);
  vol.symBox(3, 1, cz - 1, 3, 5, cz + 1, p.metalMid, 1);
  vol.box(cx - 3, 5, cz - 1, cx + 3, 6, cz + 1, p.metalDark, 1);

  // Heavy ironwood tiller clad in carved white beast-bone cheekplates
  vol.box(cx - 2, 6, cz - 1, cx + 2, 34, cz + 2, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 2 && vy >= 11 && vy <= 26) return p.boneOrWood;
    if (vz === cz + 2 && vy >= 12 && vy <= 30) return p.edgeBright;
    return spiralGripColor(p, vy, vx);
  }, 0);

  // Wide laminated cold-steel siege prod + bone wingtips + taut cable to central latch
  vol.box(cx - 10, 9, cz - 1, cx + 10, 11, cz + 1, (vx) =>
    Math.abs(vx - cx) >= 7 ? p.metalLight : p.metalMid,
  1);
  vol.symBox(10, 9, cz - 1, 11, 12, cz + 1, p.boneOrWood, 0);
  vol.symBox(2, 20, cz + 1, 10, 21, cz + 1, p.metalLight, 1);
  vol.symBox(10, 12, cz + 1, 10, 20, cz + 1, p.metalLight, 1);

  // Twin brass windlass crank handles & frost-gem rangefinder near rear stock
  vol.symBox(2, 27, cz, 5, 28, cz, p.bimetallicMain, 1);
  vol.symBox(5, 25, cz, 5, 29, cz, p.bimetallicDeep, 1);
  vol.set(cx, 22, cz + 3, p.gemCore, 1);
  vol.set(cx, 23, cz + 3, p.gemGlow, 1);
}

/* ============================================================================
 * FAMILY 7: ARCANE & ASTRAL STAVES (4)
 * ========================================================================== */

function sculptAstrolabeBrasshoopStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass butt-ferrule & ebony shaft inlaid with veinsilver star dots
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 34, cz + 1, (vx, vy) => {
    if (vy >= 14 && vy <= 24) return spiralGripColor(p, vy, vx);
    if (vy % 6 === 0 && vx === cx) return p.edgeBright;
    return p.boneOrWood;
  }, 0);

  // Outer brass square-octagonal gimbal frame (y=34..48)
  vol.box(cx - 5, 34, cz - 1, cx + 5, 35, cz + 1, p.metalMid, 1);
  vol.box(cx - 5, 47, cz - 1, cx + 5, 48, cz + 1, p.metalLight, 1);
  vol.symBox(5, 35, cz - 1, 6, 47, cz + 1, (vx, vy) =>
    (vy & 1) === 0 ? p.metalLight : p.metalDark,
  1);
  vol.box(cx, 48, cz, cx, 49, cz, p.edgeBright, 1);

  // Orthogonal veinsilver meridian frame + cardinal axles + suspended lapis star-core
  vol.box(cx - 1, 36, cz - 4, cx + 1, 37, cz + 4, p.bimetallicDeep, 1);
  vol.box(cx - 1, 45, cz - 4, cx + 1, 46, cz + 4, p.bimetallicMain, 1);
  vol.box(cx, 37, cz - 4, cx, 45, cz - 3, p.bimetallicMain, 1);
  vol.box(cx, 37, cz + 3, cx, 45, cz + 4, p.bimetallicMain, 1);

  // 6-connected cardinal gimbal axle pins holding central lapis-lazuli core
  vol.box(cx - 5, 41, cz, cx + 5, 41, cz, p.bimetallicDeep, 1);
  vol.box(cx - 1, 40, cz - 1, cx + 1, 42, cz + 1, (vx, vy) =>
    vy === 41 ? p.gemGlow : p.gemCore,
  1);
}

function sculptSilvermirrorMoonwoodStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Gilt-bronze butt & pale moonwood shaft with spiral silver grooves & velvet grip
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 32, cz + 1, (vx, vy) => {
    if (vy >= 13 && vy <= 23) return spiralGripColor(p, vy, vx);
    if ((vx + vy) % 5 === 0) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Asymmetrical stepped crescent moonwood cradle curving around -X
  vol.box(cx - 4, 32, cz - 1, cx + 3, 34, cz + 1, p.bimetallicMain, 1);
  vol.box(cx - 6, 34, cz - 1, cx - 4, 44, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 4, 44, cz - 1, cx + 3, 46, cz + 1, p.boneOrWood, 0);
  vol.box(cx + 2, 45, cz, cx + 4, 47, cz, p.bimetallicMain, 1);

  // Polished veinsilver mirror plaque anchored inside crescent cradle with moonstone bezel
  vol.box(cx - 4, 34, cz, cx + 3, 44, cz, (vx, vy) => {
    if (vx === cx + 3 || vy === 34 || vy === 44) return p.metalDark;
    if ((vx + vy) % 4 === 0) return p.edgeBright;
    return ((vx + vy) & 1) === 0 ? p.metalLight : p.metalMid;
  }, 1);
  vol.set(cx, 39, cz + 1, p.gemCore, 1);
  vol.set(cx - 1, 40, cz + 1, p.gemGlow, 1);
}

function sculptAzureclusterGeodeStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bone base ferrule & gnarled bog-root shaft wrapped in copper wire
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 32, cz + 1, (vx, vy) => {
    if (vy >= 12 && vy <= 22) return spiralGripColor(p, vy, vx);
    if (vy >= 28) return (vy & 1) === 0 ? p.bimetallicMain : p.bimetallicDeep;
    return p.gripCord;
  }, 0);
  // Hanging apothecary carved bone talisman tag on +X
  vol.box(cx + 2, 29, cz, cx + 3, 30, cz, p.bimetallicMain, 1);
  vol.box(cx + 3, 25, cz, cx + 3, 29, cz, p.boneOrWood, 0);

  // Branching root claws clasping multi-spired raw blue fluorite geode cluster
  vol.symBox(2, 32, cz - 2, 3, 37, cz + 2, p.gripCord, 0);
  vol.box(cx - 2, 32, cz - 2, cx + 2, 42, cz + 2, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? p.metalMid : p.metalDark,
  1);
  vol.box(cx - 1, 42, cz - 1, cx + 1, 47, cz + 1, (vx, vy) =>
    vy >= 45 ? p.edgeBright : p.metalLight,
  1);
  vol.box(cx - 4, 35, cz - 1, cx - 2, 43, cz + 1, p.gemCore, 1);
  vol.box(cx + 2, 36, cz - 1, cx + 4, 44, cz + 1, p.gemGlow, 1);
}

function sculptTidalshellNautilusStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass stone-spike & drift-ironwood shaft with patinated bronze wave ferrules
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 32, cz + 1, (vx, vy) => {
    if (vy >= 13 && vy <= 23) return spiralGripColor(p, vy, vx);
    if (vy === 24 || vy === 31) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Stepped spiral nautilus shell head showing iridescent pearl & aqua chambers
  vol.box(cx - 4, 32, cz - 2, cx + 4, 44, cz + 2, (vx, vy, vz) => {
    if (Math.abs(vz - cz) === 2) {
      if (Math.abs(vx - cx) <= 1 && vy >= 36 && vy <= 40) return p.gemGlow;
      return ((vx + vy) & 1) === 0 ? p.edgeBright : p.metalLight;
    }
    return (vy & 1) === 0 ? p.metalMid : p.metalDark;
  }, 1);
  vol.box(cx - 2, 44, cz - 1, cx + 3, 46, cz + 1, p.metalLight, 1);

  // Branching red coral side sprigs & bronze wave collar
  vol.box(cx - 6, 35, cz, cx - 4, 41, cz, p.gemCore, 1);
  vol.set(cx - 7, 39, cz, p.gemCore, 1);
  vol.box(cx + 4, 34, cz, cx + 6, 39, cz, p.gemCore, 1);
}

/* ============================================================================
 * FAMILY 8: DAGGERS & STILETTOS (4)
 * ========================================================================== */

function sculptCaptainWhaleboneDirk(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass anchor-cap pommel with sea-sapphire stud + carved ivory whalebone grip
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.set(cx, 1, cz + 1, p.gemCore, 1);
  vol.box(cx - 1, 2, cz, cx + 1, 8, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);
  vol.box(cx - 1, 8, cz - 1, cx + 1, 9, cz + 1, p.boneOrWood, 0);

  // Reversed S-curved brass quillons + sapphire highlight
  vol.box(cx - 4, 9, cz - 1, cx + 4, 10, cz + 1, p.bimetallicMain, 1);
  vol.box(cx - 4, 7, cz, cx - 3, 9, cz, p.bimetallicDeep, 1);
  vol.box(cx + 3, 10, cz, cx + 4, 12, cz, p.bimetallicDeep, 1);
  vol.set(cx, 10, cz + 1, p.gemGlow, 1);

  // Stout double-edged fullered naval dirk blade
  vol.box(cx - 2, 11, cz, cx + 2, 23, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    if (dx === 2) return p.edgeBright;
    if (dx === 1) return p.metalLight;
    return (vy & 1) === 0 ? p.metalDark : p.metalMid;
  }, 1);
  vol.box(cx - 1, 24, cz, cx + 1, 26, cz, p.edgeBright, 1);
  vol.set(cx, 27, cz, p.edgeBright, 1);
}

function sculptVerdantFullerStiletto(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Lower & upper octagonal brass rondel plates framing narrow shagreen grip
  vol.box(cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, p.bimetallicDeep, 1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 2, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 3, cz, cx + 1, 8, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);
  vol.box(cx - 3, 9, cz - 2, cx + 3, 10, cz + 2, p.bimetallicMain, 1);
  vol.set(cx, 9, cz + 2, p.gemCore, 1);
  vol.set(cx, 10, cz + 2, p.gemGlow, 1);

  // Cruciform three-ribbed armor-piercing blued-green stiletto needle
  vol.box(cx - 1, 11, cz, cx + 1, 25, cz, (vx) =>
    vx === cx ? p.metalDark : p.edgeBright,
  1);
  vol.box(cx, 11, cz - 1, cx, 24, cz + 1, (vx, vy, vz) =>
    vz === cz ? p.metalDark : ((vy & 1) === 0 ? p.metalLight : p.metalMid),
  1);
  vol.box(cx, 26, cz, cx, 29, cz, p.edgeBright, 1);
}

function sculptNightstalkRavenTwindaggers(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded dark slate & antler display cross-rest holding paired daggers
  vol.box(cx - 6, 0, cz - 1, cx + 6, 2, cz + 1, (vx, vy) =>
    vy === 2 ? p.boneOrWood : p.metalDark,
  0);
  vol.set(cx, 1, cz + 1, p.gemCore, 1);
  vol.set(cx, 2, cz + 1, p.gemGlow, 1);

  // Left dagger (-X): forward-curved matte-raven slasher
  const lx = cx - 4;
  vol.box(lx - 1, 2, cz, lx + 1, 8, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);
  vol.box(lx - 2, 8, cz - 1, lx + 2, 9, cz + 1, p.bimetallicDeep, 1);
  vol.box(lx - 1, 10, cz, lx + 1, 21, cz, (vx) =>
    vx === lx - 1 ? p.edgeBright : vx === lx ? p.metalMid : p.metalDark,
  1);
  vol.box(lx - 2, 20, cz, lx, 26, cz, (vx) =>
    vx === lx - 2 ? p.edgeBright : p.metalLight,
  1);

  // Right dagger (+X): comb-notched sword-breaker parrying dagger
  const rx = cx + 4;
  vol.box(rx - 1, 2, cz, rx + 1, 8, cz, (vx, vy) => spiralGripColor(p, vy, vx), 0);
  vol.box(rx - 2, 8, cz - 1, rx + 2, 9, cz + 1, p.bimetallicMain, 1);
  vol.box(rx - 1, 10, cz, rx + 2, 24, cz, (vx) =>
    vx === rx - 1 ? p.edgeBright : vx === rx + 2 ? p.metalLight : p.metalMid,
  1);
  // Carve 3 deep blade-catching comb teeth along +X outer spine
  vol.set(rx + 2, 13, cz, 0, 0);
  vol.set(rx + 2, 16, cz, 0, 0);
  vol.set(rx + 2, 19, cz, 0, 0);
  vol.set(rx, 25, cz, p.edgeBright, 1);
}

function sculptAmberinlayHunterDagger(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Resin-amber pommel jewel set in brass + contoured rosewood handle
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.gemCore,
  1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 9, cz + 1, (vx, vy) => {
    if (vy === 5 && vx === cx) return p.boneOrWood;
    return spiralGripColor(p, vy, vx);
  }, 0);

  // Brass finger-choil bolster with glowing amber cabochon
  vol.box(cx - 3, 9, cz - 1, cx + 3, 10, cz + 1, p.bimetallicMain, 1);
  vol.set(cx, 10, cz + 1, p.gemGlow, 1);

  // Wide-bellied Damascus clip-point hunting blade
  vol.box(cx - 2, 11, cz, cx + 2, 22, cz, (vx, vy) => {
    if (vx === cx + 2) return p.edgeBright;
    if (vx === cx - 2) return p.metalDark;
    return ((vx + vy) % 3 === 0) ? p.metalLight : p.metalMid;
  }, 1);
  vol.box(cx - 1, 23, cz, cx + 1, 25, cz, (vx) =>
    vx >= cx ? p.edgeBright : p.metalMid,
  1);
  vol.set(cx + 1, 26, cz, p.edgeBright, 1);
}

/* ============================================================================
 * FAMILY 9: GREATSHIELDS & BUCKLER TARGES (4)
 * ========================================================================== */

function sculptHolycrestGiltTowershield(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Three grounded iron rest-spikes at base y=0..2
  vol.box(cx - 1, 0, cz, cx + 1, 2, cz + 1, p.metalDark, 1);
  vol.symBox(6, 0, cz - 1, 7, 2, cz, p.metalDark, 1);

  // Curved cathedral-arch steel towershield with oak backing & gilt perimeter frame
  vol.box(cx - 6, 2, cz, cx + 6, 31, cz + 1, (vx, vy, vz) => {
    if (vz === cz) return p.boneOrWood;
    if (vy <= 3 || vy >= 30) return p.bimetallicMain;
    return ((vx + vy) & 1) === 0 ? p.metalLight : p.metalMid;
  }, 1);
  vol.symBox(7, 3, cz - 1, 8, 29, cz, (vx, vy) =>
    Math.abs(vx - cx) === 8 ? p.bimetallicDeep : p.metalLight,
  1);
  vol.box(cx - 4, 31, cz, cx + 4, 33, cz + 1, p.bimetallicMain, 1);

  // Armored vision slit + raised gilt-brass crown & ruby sunburst relief on +Z face
  vol.box(cx - 3, 26, cz, cx + 3, 26, cz + 1, p.metalDark, 1);
  vol.box(cx - 3, 13, cz + 2, cx + 3, 20, cz + 2, (vx, vy) =>
    vy === 20 && (Math.abs(vx - cx) & 1) === 1 ? p.edgeBright : p.bimetallicMain,
  1);
  vol.box(cx - 1, 15, cz + 3, cx + 1, 18, cz + 3, (vx, vy) =>
    vy === 17 ? p.gemGlow : p.gemCore,
  1);

  // Rear leather arm-straps on -Z
  vol.symBox(3, 12, cz - 2, 4, 21, cz - 1, (vx, vy) => spiralGripColor(p, vy, vx), 0);
}

function sculptRedanvilRivetedPavise(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin grounded tunnel-brace iron spikes
  vol.symBox(5, 0, cz, 7, 2, cz + 1, p.metalDark, 1);

  // Rectangular double-plate iron pavise with red-copper perimeter & top spear-rest notch
  vol.box(cx - 8, 2, cz - 1, cx + 8, 28, cz + 1, (vx, vy, vz) => {
    if (vz === cz - 1) return p.boneOrWood;
    const onBorder = Math.abs(vx - cx) >= 7 || vy <= 3 || vy >= 27;
    if (onBorder) {
      return ((vx + vy) % 4 === 0) ? p.gemGlow : p.bimetallicMain;
    }
    return ((vx + vy) & 1) === 0 ? p.metalMid : p.metalLight;
  }, 1);
  vol.box(cx + 3, 26, cz - 1, cx + 5, 28, cz + 1, 0, 0);

  // Prominent 3D stepped square dwarven anvil boss on +Z face
  vol.box(cx - 3, 11, cz + 2, cx + 3, 19, cz + 2, p.bimetallicDeep, 1);
  vol.box(cx - 2, 13, cz + 3, cx + 3, 17, cz + 3, (vx) =>
    vx === cx + 3 ? p.edgeBright : p.metalDark,
  1);
  vol.set(cx, 15, cz + 4, p.gemCore, 1);

  // Rear leather & cord forearm braces
  vol.symBox(3, 10, cz - 3, 4, 19, cz - 2, (vx, vy) => spiralGripColor(p, vy, vx), 0);
}

function sculptWhitebirchRattanTarge(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded bronze bottom rim cleat
  vol.box(cx - 3, 0, cz, cx + 3, 1, cz + 1, p.bimetallicDeep, 1);

  // Stepped octagonal woven white-birch & oiled-rattan targe body framed in bronze
  vol.box(cx - 7, 4, cz, cx + 7, 17, cz + 1, (vx, vy, vz) => {
    if (vz === cz) return p.boneOrWood;
    if (Math.abs(vx - cx) === 7) return p.bimetallicMain;
    return ((vx + vy) & 1) === 0 ? p.boneOrWood : p.metalMid;
  }, 0);
  vol.box(cx - 5, 1, cz, cx + 5, 4, cz + 1, (vx, vy) =>
    vy === 1 ? p.bimetallicMain : p.metalDark,
  0);
  vol.box(cx - 5, 17, cz, cx + 5, 20, cz + 1, (vx, vy) =>
    vy === 20 ? p.bimetallicMain : p.metalDark,
  0);

  // Raised veinsilver & emerald leaf umbo boss at shield center
  vol.box(cx - 2, 8, cz + 2, cx + 2, 13, cz + 2, (vx, vy) =>
    Math.abs(vx - cx) === 2 || vy === 8 || vy === 13 ? p.metalLight : p.edgeBright,
  1);
  vol.set(cx, 10, cz + 3, p.gemCore, 1);
  vol.set(cx, 11, cz + 3, p.gemGlow, 1);

  // Rear green-leather grip straps
  vol.symBox(2, 7, cz - 2, 3, 14, cz - 1, (vx, vy) => spiralGripColor(p, vy, vx), 0);
}

function sculptFrostpassBonewallShield(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin grounded cold-iron ice spikes
  vol.symBox(5, 0, cz, 6, 2, cz + 1, p.metalDark, 1);

  // Cold-iron backing plate with grey felt padding on rear
  vol.box(cx - 8, 2, cz - 1, cx + 8, 27, cz + 1, (vx, vy, vz) => {
    if (vz === cz - 1) return p.boneOrWood;
    if (vy === 10 || vy === 20) return p.metalDark;
    return p.metalMid;
  }, 1);

  // Five vertical beast-rib bone pillars + 5 outward-angled upper bone horns
  const ribOffsets = [-6, -3, 0, 3, 6];
  for (let i = 0; i < ribOffsets.length; i += 1) {
    const rx = cx + ribOffsets[i];
    vol.box(rx, 3, cz + 2, rx, 27, cz + 2, (vx, vy) =>
      (vy === 10 || vy === 20) ? p.metalLight : ((vy & 1) === 0 ? p.bimetallicMain : p.bimetallicDeep),
    0);
    vol.box(rx, 27, cz + 2, rx, 30, cz + 3, p.edgeBright, 0);
  }
  vol.set(cx, 15, cz + 3, p.gemCore, 1);
  vol.set(cx, 16, cz + 3, p.gemGlow, 1);

  // Rear thick felt & leather arm braces
  vol.symBox(3, 9, cz - 3, 4, 19, cz - 2, (vx, vy) => spiralGripColor(p, vy, vx), 0);
}

export const PROVENANCE_WEAPON_SCULPTORS = Object.freeze({
  // 1. Longswords & Greatswords (4)
  dawn_giltridge_longsword: sculptDawnGiltridgeLongsword,
  verdant_hollow_rapierblade: sculptVerdantHollowRapierblade,
  frostridge_cold_broadsword: sculptFrostridgeColdBroadsword,
  redbronze_smelt_greatsword: sculptRedbronzeSmeltGreatsword,

  // 2. Sabers & Hunting Blades (4)
  greysail_naval_cutlass: sculptGreysailNavalCutlass,
  dunesea_gilt_shamshir: sculptDuneseaGiltShamshir,
  woodshadow_twin_huntknife: sculptWoodshadowTwinHuntknife,
  obsidian_rift_cleaver: sculptObsidianRiftCleaver,

  // 3. Warhammers & Heavy Mauls (4)
  copperanvil_runic_blockhammer: sculptCopperanvilRunicBlockhammer,
  belltower_bronze_ramhammer: sculptBelltowerBronzeRamhammer,
  stormquartz_faceted_maul: sculptStormquartzFacetedMaul,
  cragbone_siege_greatmaul: sculptCragboneSiegeGreatmaul,

  // 4. Spears & Halberds (4)
  silvermoon_birch_spear: sculptSilvermoonBirchSpear,
  frostpass_armorbreak_pike: sculptFrostpassArmorbreakPike,
  coral_tidepart_trident: sculptCoralTidepartTrident,
  rediron_flamegrain_halberd: sculptRedironFlamegrainHalberd,

  // 5. Battleaxes & Hatchets (4)
  highland_twinblade_greataxe: sculptHighlandTwinbladeGreataxe,
  northmarch_wolftooth_axe: sculptNorthmarchWolftoothAxe,
  verdigris_cragcleave_axe: sculptVerdigrisCragcleaveAxe,
  cindervein_black_executionaxe: sculptCinderveinBlackExecutionaxe,

  // 6. Longbows & Heavy Arbalests (4)
  emeraldbough_recurve_longbow: sculptEmeraldboughRecurveLongbow,
  silversinew_whitehorn_bow: sculptSilversinewWhitehornBow,
  brasswheel_repeating_crossbow: sculptBrasswheelRepeatingCrossbow,
  frostbone_siege_arbalest: sculptFrostboneSiegeArbalest,

  // 7. Arcane & Astral Staves (4)
  astrolabe_brasshoop_staff: sculptAstrolabeBrasshoopStaff,
  silvermirror_moonwood_staff: sculptSilvermirrorMoonwoodStaff,
  azurecluster_geode_staff: sculptAzureclusterGeodeStaff,
  tidalshell_nautilus_staff: sculptTidalshellNautilusStaff,

  // 8. Daggers & Stilettos (4)
  captain_whalebone_dirk: sculptCaptainWhaleboneDirk,
  verdant_fuller_stiletto: sculptVerdantFullerStiletto,
  nightstalk_raven_twindaggers: sculptNightstalkRavenTwindaggers,
  amberinlay_hunter_dagger: sculptAmberinlayHunterDagger,

  // 9. Greatshields & Buckler Targes (4)
  holycrest_gilt_towershield: sculptHolycrestGiltTowershield,
  redanvil_riveted_pavise: sculptRedanvilRivetedPavise,
  whitebirch_rattan_targe: sculptWhitebirchRattanTarge,
  frostpass_bonewall_shield: sculptFrostpassBonewallShield,
});
