# 03 — Seamless Articulated Voxel Rigs, Wearable Garments & Special Material Channels

> **Target Stack**: Three.js + WebGL2 + Tauri (`Chronicles of the Cinder Crown` / `烬冠之门`)  
> **Scope**: Implementation-ready architecture fixes derived from direct inspection of `VoxelV3RigKernel.js`, `AnatomyLoft.js`, `HumpbackExemplar.js`, `WyvernExemplar.js`, `CreatureMotionDriver.js`, `CreatureActions.js`, `VoxelCraftKernel.js`, `MaterialChannels.js`, `PackWorldHydrator.js`, `GarmentFitResolver.js`, `SoftClothAttachment3D.js`, `Rig.d.ts`, and `v3-anatomy.mjs`.

---

## 1. Root-Cause Diagnosis & Fix: Multi-Segment Joint Splitting & Empty Mouth Interior

### 1.1 Exact Codebase Root Causes

| Defect | Exact Code Location | Quantitative Mechanism |
| :--- | :--- | :--- |
| **Wyvern `special` (`fly`) rips front & rear halves apart** | `VoxelV3RigKernel.js:82-83`, `WyvernExemplar.js:81` | `winged_drake.special === 'fly'`. Line 82 matches **both** `pelvis` (`parent: root`) and `torso` (`parent: pelvis`) and adds `p.y += vs * 5 * Math.sin(4*t)` to **each**. `torso` translates `±5` voxels (`±12.5 cm`) vertically in `pelvis`-local space every wingbeat, shearing the entire front half off the pelvis. |
| **Child spine/torso dislocation & stacked pitch** | `CreatureMotionDriver.js:16, 79-89` | `body: /^(body\|pelvis\|torso\|chest\|spine)$/` matches `torso` AND all five whale segments `spine_0..4`. Lines 80–84 apply local translations (`p.y += d.breath*breath`, `p.x += d.lateral*wave`) and full windup pitch (`r.x -= 0.29` rad = `-16.6°`) to **every child segment**, dislocating sockets and compounding bends. |
| **Razor-thin flat-cut overlap vs large cross-section radii** | `HumpbackExemplar.js:30-35, 42-47`, `WyvernExemplar.js:80-96`, `AnatomyLoft.js:35-46` | Both exemplars loft flat axial planes at full outer radius with `2–3` voxel overlap. A flat cylinder of radius $R$ splits on the tension side once $R\sin|\theta| > L_{\text{parent}} + L_{\text{child}}\cos|\theta|$:<br>• **Whale `spine_0->spine_1`** (`z=55`, $R_y=38$, overlap `3+2=5`): splits at **7.5°** (`0.13 rad`); `swim`/`attack_breach_slam`/`attack_tail_sweep` drive `10°–41.5°`!<br>• **Whale `spine_0->head`** (`z=114`, $R_y=33$, overlap `2+3=5`): splits at **8.7°**; `attack` drives `+14.3°` (`0.25 rad`).<br>• **Wyvern `torso->neck_0`** (`z=40`, $R_y=18$, overlap `2+2=4`): splits at **12.8°**; `attack` drives `14.3°` + torso `-9.2°`.<br>• **Wyvern `neck_1->head`** (`z=78`, $R_y=10.5$, overlap `2+1=3`): splits at **16.6°**; `idle:'preen'` drives `r.y = +0.86 rad` (**49.3°**) solely on `head`! |
| **Hollow / flat-slab mouth interior & throat tear** | `HumpbackExemplar.js:42-64`, `WyvernExemplar.js:95-110`, `VoxelV3RigKernel.js:97`, `CreatureActions.js:105-109` | `head` and `jaw` are sliced by a flat plane (`y = 41 + 0.047*(z-111)` / `y = 100`) with zero palatal vault, zero tongue, zero baleen/upper fangs, and zero sealed pharynx wall. Whale `jaw` hinges at `[0,41,114]` (`33` voxels above belly `y=8`), so a `+36°` gape swings rear throat voxels backward by $33\sin 36^\circ = 19.4$ voxels, tearing open the throat/belly pleats. Jaw animation uses symmetric `((1-cos)/2)^3` or `sin^2`, stays shut during `windup`, and is unhooked from `attack_breach_slam` / `attack_charge`. |

### 1.2 Exact Geometric & Animation Fixes

#### A. Recessed Anatomical Ball-Socket Core Plugs (`AnatomyLoft.js`)
Never overlap two bones at 100% outer radius (causes Z-fighting at rest and stepped lip poke-through on compression). Keep outer shells meeting cleanly at `zPivot ± 1`, and add a helper `loftSocketPlug(profile, zPivot, dir, plugLen, shade)` inside `AnatomyLoft.js`:

1. **Minimum Plug Length Formula (LOD-Safe)**:
   $$L_{\text{plug}} = \left\lceil R_{\max} \cdot \tan(\theta_{\max}) \right\rceil + \text{lodStep}$$
   where $R_{\max} = \max(r_x, r_y)$ at `zPivot`, $\theta_{\max}$ is the joint's clamped max rotation, and `lodStep` (e.g., `3` on colossal/wyvern rigs) guarantees LOD1 downsampling retains $\ge 1$ full coarse voxel of socket engagement.
   - **Whale (`spine_0..4`, $R=38$, $\theta_{\max}=14^\circ$, `lodStep=3`)**: $L_{\text{plug}} = \lceil 38\tan 14^\circ \rceil + 3 = \mathbf{13\text{ voxels}}$ (parent outer collar `3` + recessed child ball-plug `10` voxels inside parent).
   - **Wyvern (`pelvis->torso`, `torso->neck_0`, $R=18$, $\theta_{\max}=22^\circ$, `lodStep=3`)**: $L_{\text{plug}} = \lceil 18\tan 22^\circ \rceil + 3 = \mathbf{11\text{ voxels}}$ (recessed child plug `8` + parent collar `3`).
   - **Small Limbs / Neck / Wing Joints ($R \le 12$)**: stamp a solid **spherical condyle core** of radius $R - 1$ centered exactly on `pivot`, immune to gaps up to $\pm 45^\circ$.
2. **Parabolic Radial Inset Profile** (eliminates compression poke-through & seam flicker):
   For $t = |z - z_p| / L_{\text{plug}} \in [0, 1]$ extending along `dir` into the parent cavity:
   $$s(t) = \left(1 - \frac{1.5}{\max(5, R)}\right)\sqrt{1 - 0.72\,t^2}, \qquad (r_x', r_y') = s(t)\cdot(r_x, r_y)$$
   Shade the plug at `0.78×` exterior skin luminance so stretched bends reveal natural dark-creased joint dermis rather than a hollow crack.

#### B. Root-Only Translation Rule & Per-Joint Anatomical Angle Clamps
1. **Strict Translation Invariant (`VoxelV3RigKernel.js` & `CreatureMotionDriver.js`)**:
   - Compute `isRootBody = (n.parentId === 'root')` (single primary body bone: `pelvis` on quadrupeds/wyverns, `spine_0` on aquatic).
   - **ONLY `isRootBody` (`bone.main`)** may offset `p.x / p.y / p.z` (`fly` bob, `breath` bob, `stride` hop, `attack` lunge). Every child bone (`torso`, `spine_1..4`, `neck_*`, `head`, `tail_*`) MUST keep `p = pivotLocal` strictly immutable (`Δp ≡ 0`).
   - Distribute multi-bone poses (e.g. `windup` pitch `-0.29`, `idle:'preen'` yaw `+0.86`) across the kinematic chain (`neck_0` 40%, `neck_1` 35%, `head` 25%) rather than dumping full angle onto a single distal bone.
2. **Final-Pass Clamp Contract (`node.limits`)**:
   Attach `limits: { rx:[min,max], ry:[min,max], rz:[min,max] }` to every bone in `VoxelV3RigKernel.js` and enforce right before `object3D.rotation.set(r.x, r.y, r.z)`:

| Bone Role | Pitch `rx` (rad) | Yaw `ry` (rad) | Roll `rz` (rad) | Required Plug Margin |
| :--- | :---: | :---: | :---: | :---: |
| `pelvis -> torso` | `[-0.24, +0.20]` | `[-0.22, +0.22]` | `[-0.18, +0.18]` | `>= 0.28·R + lodStep` |
| `spine_1..4` (aquatic) | `[-0.24, +0.24]` | `[-0.26, +0.26]` | `[-0.14, +0.14]` | `>= 0.28·R + lodStep` |
| `neck_0 / neck_1` | `[-0.32, +0.36]` | `[-0.35, +0.35]` | `[-0.20, +0.20]` | `>= 0.38·R + lodStep` |
| `head` | `[-0.35, +0.40]` | `[-0.45, +0.45]` | `[-0.24, +0.24]` | `>= 0.48·R + lodStep` |
| `jaw` (whale / wyvern) | `[0.00, +0.58]` / `[0.00, +0.72]` | `[0, 0]` | `[0, 0]` | Condyle drum + gular pocket |
| `tail_0..3` | `[-0.32, +0.32]` | `[-0.42, +0.42]` | `[-0.22, +0.22]` | `>= 0.45·R + lodStep` |

#### C. Sculpted Oral Cavity & Anatomical Jaw Hinge Contract
1. **True Mandibular Condyle Hinge**:
   - **Humpback Whale**: move `jaw` pivot forward/ventral from `[0,41,114]` to **`[0,35,128]`** (just rear-below eye at `z=131, y=47`). Keep the gular throat base (`z ∈ [111,128]`) on `head`/`spine_0`, and sculpt a recessed spherical hinge drum (`r = 13` centered at `[0,35,128]`) so a `33°` gape rotates cleanly inside the throat pleats with zero tear.
   - **Wyvern**: place hinge at `[0,99,85]` with rear mandibular condyle plug (`z ∈ [81,88]`) nested inside `head` cheek walls.
2. **Upper Vault, Sealed Pharynx & Dentition/Baleen (in `head`)**:
   - Carve an **arched palatal vault** upward `4–7` voxels into the rostrum (`|x| < rx(z) - 3`, `y ∈ [lip, lip + vaultH(z)]`), shaded deep mucosa (`0x69303b` / whale `0x5b3642`).
   - Seal the rear oral backstop (`z ∈ [zHinge+1, zHinge+5]`) with a dark solid **pharynx wall** (`0x261218`) spanning full oral width/height so camera angles never see empty sky through the throat.
   - Populate upper margins: **Whale** hangs vertical **baleen comb plates** (`0x3a3d44` base -> `0xcbc4b2` bristle tips, `stride = 2` in `z`, depth `5–7` voxels tucked inside lower lip); **Wyvern** adds curved **maxillary fangs** (`ivory`) opposing lower jaw teeth.
3. **Hollowed Lower Trough & Tongue (in `jaw`)**:
   - Carve interior mandible (`|x| < rx(z) - 3`, `y ∈ [lip - troughH, lip - 1]`) into a U-shaped trough with dark raised gum rims, then sculpt a **crowned muscular tongue** with a central midline furrow (`0x9e4c5a` / whale `0x8c5662`, rising `+2..+4` voxels above trough floor).
4. **Asymmetric Anticipation-Chomp-Rebound Envelope (`CreatureActions.js`)**:
   - **`attack_bite` / `attack` / `attack_breach_slam`**: open wide during `windup` (`θ = θ_max * smooth(u^0.7)`), snap shut fast on `strike` (`θ = θ_max * (1 - smooth(s^1.9)) + 0.04*sin(PI*s)`), settling cleanly during `recovery`.
   - **`roar`**: fast ramp (`0..0.22s`), sustained gape with `±0.05·sin(22t)` vocal tremor (`0.22..0.75s`), smooth close (`0.75..1.0s`).

### 1.3 Automated Admission Gate (`v3-anatomy.mjs` / `v3-measure.mjs` -> `eng:v3-admission`)

Currently `v3-measure.mjs:41` (`connected()`) and `v3-anatomy.mjs` inspect **bind pose only**. Add two headless CPU checks (< 3 ms per rig, zero WebGL required):

1. **`posedJointGapAudit(handle, grids)`**:
   - Pre-extract each child bone's **seam ring** (solid boundary voxels within `3` voxels of `child.origin`) and mark each parent grid's 1-voxel dilated occupancy bitset.
   - Sample extreme frames across `['idle','walk','run','attack', special, ...availableActions]` (peak windup, peak strike, cycle extrema `t = 0.25, 0.5, 0.75`).
   - **Rule 1 (`rig_child_joint_dislocation`)**: fail if any bone with `parentId !== 'root'` moves `|pos - pivotLocal| > 0.5 * vs`.
   - **Rule 2 (`posed_joint_split_gap`)**: compute $M_{\text{rel}} = M_{\text{parent}}^{-1} M_{\text{child}}$, transform child seam-ring points into parent grid coordinates, and measure max nearest-occupied voxel distance. Fail if `maxGapVoxels > Math.max(1.5, lodStep * 0.75)`.
2. **`oralCavityIntegrityAudit(handle, grids)`** (runs whenever `joints.jaw` exists):
   - **Rule 3 (`flat_unsculpted_mouth_interior`)**: inspect top-exposed voxels on `jaw` and bottom-exposed voxels on `head` ahead of `zHinge`. Fail if vertical relief std-dev $\sigma_y < 0.85$ voxels OR fewer than `2` distinct interior mucosa/tongue/tooth colors exist relative to exterior skin.
   - **Rule 4 (`hollow_mouth_see_through` & `jaw_hinge_throat_tear`)**: pose `jaw` at max `roar`/`attack_bite` gape; trace a `5×5` axial ray bundle from snout (`+Z`) toward `-Z` through the open mouth aperture — fail if any ray escapes behind `head` without hitting a solid pharynx voxel, or if rear `jaw` voxels protrude `> 2` voxels outside `head`/`spine_0` throat bounds.

---

## 2. Playable Avatar Rig + True Wearable Garments & Weapons

### 2.1 Root Cause of Static Mannequin Exhibits & Dual-Mode Wearable Contract

Session 2 wardrobe assets (`src/content/packs/wardrobe/mastercraftPart1.js`, `route_c_soft_cloth_parts/mastercraftPart2.js`, `legacy_wardrobe_zone_meta/mastercraftPart1.js`) currently look like shop mannequins because `v3-measure.mjs` enforces **single-component 6-BFS connectivity grounded at `y = 0`** across all static packs—forcing sculptors to fuse wooden tripod stands, walnut bust pedestals, and plinths (`stampTripodStand`, `stampBevelPlinth`) directly into garment voxel grids.

**Contract Separation (`wearable` vs `exhibit`)**:
- **Hard Rule**: Wearable garment grids MUST contain **zero** stand/plinth/mannequin voxels.
- Every wearable asset's `buildVisual(ctx)` supports two modes:
  1. `ctx.mode === 'wearable'` *(equip & avatar preview default)*: returns `rigSchema: 'voxel_v3_wearable'` with `wearableParts` keyed by `CanonicalSocketId`, optional `clothPanels[]`, `garmentMeta` (`slot`, `shellLayer: L1..L4`, `coverageMask`, `dyeChannels`), and `attachmentProfile`.
  2. `ctx.mode === 'exhibit'` *(shop display / world loot pedestal)*: mounts `wearableParts` in bind pose onto a **shared pooled `displayStand` child group** (`name: '__display_stand'`, `userData.isDisplayStand = true`), which the equipper strips/disposes immediately (`stand.removeFromParent()`).
- **Admission Update (`v3-measure.mjs`)**: for `kind === 5` wearables (`garmentMeta` present), validate 6-connectivity **independently per `wearableParts[socketId]`** in socket-local space rather than requiring a single grounded monolith.

### 2.2 Standardized 20-Bone Avatar Rig & 17-Race Non-Shear Fit Pipeline

Align 1:1 with `src/contracts/Rig.d.ts` (`CanonicalBoneId` + `CanonicalSocketId`) and `src/physics/GarmentFitResolver.js` (`PLAYABLE_17_RACE_IDS`):

```text
root (footPlaneY = 0)
 └─ pelvis ── [belt.L / belt.R (hip_scabbard), skirt/tasset sockets]
     ├─ spine ─► chest ── [cape.root (back_cloak), back.high, back.low]
     │            ├─ neck ─► head (helm, eyewear, hair)
     │            ├─ shoulder.L/R (50%-blend pauldrons)
     │            └─ upperArm.L/R ─► forearm.L/R ─► hand.L/R ─► grip.L/R
     └─ thigh.L/R ─► shin.L/R ─► foot.L/R
```

**Single-Sculpt 17-Race Fit Formula** (cached via `GarmentFitResolver`'s LRU key `${raceId}|${morphHash}|${garmentId}|${shellLayer}|v${rigVersion}`):
1. Author every garment **once** in Reference Human Bind Space (`stature = 1.76 m`, garment pitch `0.012–0.018 m`, socket-local origins).
2. On equip (never per-frame!), compute per-bone fit transform from `BodyProfile` (`breadth`, `depth`, `waist`, `hip`, `armLength`, `legLength`, `headScale`) + monotonic layer clearance `offsetMeters` (`L1: 8–15mm < L2: 18–30mm < L3: 32–50mm < L4: 52–90mm`):
   - **Fitted Garment Shells** (`cuirass`, `sleeves`, `trousers`, `boots`): bake non-uniform per-bone scale $(s_x, s_y, s_z)$ + outward normal inflation `offsetMeters` directly into the cached `BufferGeometry` positions (zero runtime shader cost, crisp voxel planes preserved).
   - **Rigid Props & Helmets (`inheritScale: false`)**: apply uniform scalar `headScale` / `clamp(stature/1.76, 0.88, 1.12)` ONLY—preventing Dwarf (`breadth 1.24, stature 0.84`) or Elf (`breadth 0.93, stature 1.03`) proportions from shearing swords, shields, or crowns.
3. **18-Partition Body-Mask Culling**: call `computeOutfitBodyRegionMask()` to hide underlying skin partitions covered by `L1–L3` garments while preserving `HEAD`, `NECK`, `HAND_L/R` and `8–15 mm` overlap rings across culled/exposed borders.

### 2.3 Optimal Deformation Architecture: Hybrid Micro-Voxel + Flowing Cloth (60 FPS WebGL2)

| Approach | Voxel Aesthetic | Animation Quality | 60 FPS Cost | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| Static monolithic exhibit (current) | Crisp | Unwearable / mannequin | 1 DC | **Reject** |
| Full `SkinnedMesh` on voxel grid | **Broken** (skews cubes into rubbery shear, breaks greedy merge) | Smooth but mushy | High (bone matrices + unmerged verts) | **Reject** |
| **Hybrid Segmented-Voxel + Layered Soft Cloth** | **100% crisp voxel** | **Clean limb articulation + flowing hems** | **Low (batched/LOD)** | **Adopt** |

1. **Tier 1 — Segmented Articulated Micro-Voxel Shells** (`helm`, `cuirass`, `pauldrons`, `upper_sleeves`, `gauntlets`, `waist_belt`, `trouser_thighs`, `greaves`, `boots`):
   - Each piece binds rigidly to its anatomical bone socket with a **recessed 2–3 voxel inner cuff collar** (`24–45 mm`, using Section 1.2's parabolic inset rule) extending past the proximal joint pivot (`elbow`, `knee`, `ankle`, `wrist`, `waist`). Elbows flexing `130°` and knees flexing `120°` never reveal air gaps or skin clipping.
   - **Pauldrons & Hip Tassets**: drive via **half-angle slerp constraint** (`q_pauldron = slerp(q_chest, q_upperArm, 0.45)`, pitch-clamped away from neck) so shoulder plates lift naturally during overhead swings without impaling the torso.
2. **Tier 2 — Flowing Soft Fabric Panels** (`capes`, `cloaks`, `skirts/robes below waist`, `scarves`, `tabards`, `ribbons`):
   - Keep shoulder clasps, collars, and waistbands as crisp **Tier 1 micro-voxel shells** (`chest` / `pelvis`).
   - Attach the hanging fabric panel (`6×8` to `10×12` ribbon mesh with voxel-palette vertex colors & flat/faceted normal lighting matching voxel aesthetics) using a **2-tier distance runtime**:
     - **Near Player & Hero NPCs (`dist < 12 m`)**: existing `SoftClothAttachment3D` (`HIGH`/`MEDIUM` Verlet solver), upgraded to update `thigh_L`/`thigh_R` collision capsules each frame from live thigh bone rotations so sprinting legs kick skirts/cloaks outward cleanly.
     - **Mid/Far NPCs & Crowds (`12 m <= dist < 95 m`)**: new **`cloth_wearable`** GPU shader extending `MaterialChannels.js`'s `cloth_wind` with per-character attributes/uniforms:
       - `uMoveVel` (character local horizontal velocity -> aerodynamic backward drag $\propto w^2 \cdot \mathbf{v}_{\text{local}}$)
       - `uLegSwing` (`vec2(thighPitchL, thighPitchR)` -> analytical cosine push-out on skirt/cloak lower hem vertices where `freeEdge > 0.35`, pushing fabric outward in phase with stride)
       - Pinned top collar weight $w = \text{smoothstep}(0.06, 0.95, 1.0 - \text{uv.y})^{1.6}$ guarantees zero seam gap at the voxel collar!
3. **Tier 3 — Weapons, Shields & 1st-Person Viewmodel Contract**:
   - Author every weapon/shield with grip center at `(0,0,0)` (blade/head `+Y`, edge `+Z`, shield outward normal `+Z`) and populate `Rig.d.ts` `AttachmentProfile`:
     $$W_{\text{item}} = W_{\text{bone}} \cdot L_{\text{socket}} \cdot L_{\text{grip}}^{-1}$$
   - Declare `stowSocket` (`back.high` for greatswords/staves/bows/shields; `belt.L`/`belt.R` for 1H blades/daggers) + `exclusiveChannels` (`BACK_CENTER`, `HAND_R/L`) for instant draw/sheathe reparenting.
   - Add `firstPersonViewmodel: { offset:[x,y,z], euler:[rx,ry,rz], scale, swayGain }` per weapon class, rendered in a dedicated near-camera viewmodel pass (depth-cleared, displaying player's equipped `forearm` + `gauntlet` shells + weapon) to eliminate wall clipping.

---

## 3. Special Material & Shader Channels (Slime / Emissive / Crystal / Iridescent)

### 3.1 Critical Mesher Fix & Unified Material Bucket Taxonomy

**Hidden Bug in `VoxelCraftKernel.js:824`**:
`if (grid.isSolid(nPos[0], nPos[1], nPos[2])) continue;` treats **translucent voxels as opaque occluders**! Placing an opaque slime nucleus inside `translucent_gel` culls every face of the nucleus (making it invisible!), and embedding a `translucent_crystal` gem in a steel hilt culls the metal behind it (leaving a see-through hole).

**Exact 4-Line Mesher Fix (`VoxelCraftGrid.meshWithBakedAO`)**:
Precompute `translucentMask[matId] = /translucent|gel|crystal|glass|water/i.test(materialKeys[matId - 1])`:
```js
const nVox = grid.get(nPos[0], nPos[1], nPos[2]);
if (nVox !== 0) {
  const nMat = (nVox >>> 24) & 0xff;
  // Opaque is culled ONLY by opaque; translucent is culled by any solid neighbor (zero internal slices).
  if (translucentMask[curMat] || !translucentMask[nMat]) continue;
}
```

**Unified Bucket Consolidation**: Replace `PackWorldHydrator.js:1124` (`_getOrCreateMaterial`, which hardcodes orange `0xffb347` emissive on every `glow`/`emissive` key and fragments materials) with a **single authoritative `MaterialChannels.resolve(materialKey)`** exposing **9 shared GPU materials total** (zero per-asset shader compilation, full batching at 60 FPS):

| Channel Bucket | Render Pass / Depth | Key WebGL2 Behavior | Primary Use Cases |
| :--- | :--- | :--- | :--- |
| `opaque_voxel` | Opaque / `depthWrite:true` | Matte PBR (`roughness:0.87, metalness:0.04`), baked AO vertex colors | Terrain, wood, stone, fabric, skin |
| `metallic_forged` | Opaque / `depthWrite:true` | Crisp metal PBR (`roughness:0.26, metalness:0.86`) + PMREM env + optional blade-axis specular anisotropy | Blades, plate armor, brass/gold trim |
| `iridescent_scale` | Opaque / `depthWrite:true` | PBR (`roughness:0.36, metalness:0.28`) + 4-ALU thin-film cosine Fresnel shift | Wyvern/dragon scales, beetle chitin, astral silk |
| `emissive_rune` | Opaque / `depthWrite:true` | **Vertex-color-driven HDR** (`1.2–2.6×`, no hardcoded orange!) + subtle phase pulse | Enchanted runes, eyes, molten cracks, slime nuclei |
| `translucent_gel` | Transparent `order:2` / `depthWrite:false` | Vertex harmonic wobble (grounded `y=0`), Fresnel rim opacity, fake thickness & wet specular | Slimes, oozes, jellyfish, alchemical vats |
| `translucent_crystal` | Transparent `order:1` / `depthWrite:true` (or FrontSide alpha) | Single-pass sharp specular (`pow(NdotH,128)`), Fresnel edge reflection, **zero RT refraction** | Ice blades, crystal staves, gem/amber armor |
| `glass_window` | Transparent `order:1` / `depthWrite:false` | Existing day/night warm interior glow (`this.glow`) | Recessed architectural windows |
| `cloth_wind` / `cloth_wearable` | Opaque DoubleSide | Existing flag wind + wearable velocity drag & thigh-kick displacement | Banners, cloaks, skirts, ribbons |
| `water_surface` | Transparent `order:2` / `depthWrite:false` | Existing animated ripples + foam + sky Fresnel | Ponds, cascades, fountains |

### 3.2 Desktop 60-FPS WebGL2 Shader Specifications

1. **`translucent_gel` (Two-Layer Living Slime)**:
   - **Inner Core Layer**: author nucleus, eyes, floating bubbles, and swallowed bones/coins in the **same voxel grid** tagged `opaque_voxel` or `emissive_rune`. Because of the Section 3.1 mesher fix, they emit into the opaque pass (`depthWrite: true`) and show cleanly through the outer shell!
   - **Outer Gel Vertex Wobble** (volume-preserving, feet locked at `y = 0`):
     ```glsl
     float h = clamp((position.y - uBaseY) / max(0.08, uHeight), 0.0, 1.0);
     float ph = uTime * 3.4 + dot(worldOrigin.xz, vec2(1.7, 2.3));
     float sy = 1.0 + 0.075 * h * sin(ph);
     float sxz = inversesqrt(sy); // preserves silhouette volume
     vec3 p = vec3(position.x * sxz, position.y * sy, position.z * sxz);
     p.xz += h * 0.025 * vec2(sin(ph * 1.3 + position.y * 8.0), cos(ph * 1.1 + position.y * 7.0));
     ```
   - **Outer Gel Fragment** (Fresnel surface tension + wrap SSS + wet specular, single pass; optional `BackSide` `order:1, alpha:0.22` depth pass only when `dist < 25m`):
     ```glsl
     float ndv = clamp(dot(N, V), 0.0, 1.0);
     float fresnel = pow(1.0 - ndv, 2.8);
     float wrapDiff = clamp((dot(N, L) + 0.45) / 1.45, 0.0, 1.0);
     float spec = pow(max(dot(N, normalize(L + V)), 0.0), 64.0) * 0.7;
     vec3 col = vColor * (0.38 + 0.72 * wrapDiff) + mix(vColor * 0.5, vec3(0.88, 0.96, 1.0), 0.55) * fresnel + spec;
     float alpha = clamp(0.42 + 0.46 * fresnel, 0.36, 0.88);
     ```
2. **`emissive_rune` (Multi-Hue Selective Bloom, 1 Draw Call)**:
   - Uses `MeshStandardMaterial.onBeforeCompile` (or unlit `ShaderMaterial`) replacing `totalEmissiveRadiance`:
     ```glsl
     float phase = fract(sin(dot(floor(worldOrigin * 2.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 6.2831;
     float pulse = 0.82 + 0.18 * sin(uTime * 2.8 + phase);
     vec3 hdr = vColor * uRuneGain * pulse; // uRuneGain = 1.85 -> triggers selective bloom > 1.0
     ```
   - Supports arbitrary per-voxel colors (frost cyan, magma gold, void magenta, venom lime) in **one batched material**—no per-color material clones!
3. **`translucent_crystal` (Zero-RT-Copy Gem/Ice Shader)**:
   - Never use `MeshPhysicalMaterial.transmission` (triggers a full opaque scene re-render). Instead compute faceted crystal sparkle + Fresnel alpha in a single pass:
     ```glsl
     float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.4);
     float glint = pow(max(dot(N, normalize(L + V)), 0.0), 128.0) * 1.15;
     vec3 col = mix(vColor * (0.55 + 0.55 * max(dot(N, L), 0.0)), vec3(0.86, 0.94, 1.0), fresnel * 0.75) + glint;
     float alpha = mix(0.56, 0.95, fresnel);
     ```
4. **`iridescent_scale` (4-ALU Thin-Film Interference)**:
   - Inject into `MeshStandardMaterial` `onBeforeCompile` before `#include <dithering_fragment>`:
     ```glsl
     float fres = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.2);
     vec3 thinFilm = 0.5 + 0.5 * cos(6.28318 * (fres * 0.85 + vec3(0.0, 0.33, 0.67)));
     outgoingLight += thinFilm * vColor * fres * 0.42;
     ```

### 3.3 Session 2 Material-Tagging Convention (Zero Custom Shaders for Content Authors)

Content packs tag materials exclusively via the 5th argument of `g.set(x, y, z, colorHex, matKey)` (or `box`/`ellipsoid`/`strand`). `MaterialChannels.resolveChannel(matKey)` deterministically maps both new canonical keys and legacy Session 2 keys:

| Session 2 `matKey` Token(s) | Routed `MaterialChannels` Bucket | Mesher Flags |
| :--- | :--- | :--- |
| `1` / `matte_voxel` / `fabric` / `timber` / `ashlar` / `skin` | `opaque_voxel` | Opaque, Baked AO ON |
| `forged_metal` / `metal` / `blade_steel` / `brass` / `iron` | `metallic_forged` | Opaque, Baked AO ON |
| `iridescent_scale` / `carapace_irid` / `silk_irid` | `iridescent_scale` | Opaque, Baked AO ON |
| `emissive_rune` / `emissive_core` / `emissive_eye` / `emissive_gem` / `emissive_glow` | `emissive_rune` | Opaque, Baked AO OFF (full RGB) |
| `translucent_gel` / `slime_gel` / `ooze_gel` | `translucent_gel` | Translucent (`translucentMask=1`), Baked AO OFF |
| `translucent_crystal` / `ice_crystal` / `amber_gem` / `stained_glass` / `frost_web` | `translucent_crystal` | Translucent (`translucentMask=1`), Baked AO OFF |
| `emissive_glass` / `glass_window` | `glass_window` | Translucent (`translucentMask=1`), Night-glow |

Optional asset-level `materialParams` (never breaks batching; read once at hydration or packed into instance attribute): `{ gelHeightM, runePulseHz, iridTintShift, clothDragGain }`.

---

## 4. Implementation Priority Checklist for Astra Architect

1. **P0 — Fix Rig Splitting in Kernel & Driver** (`VoxelV3RigKernel.js`, `CreatureMotionDriver.js`, `CreatureActions.js`): restrict `p.x/y/z` offsets strictly to `bone.main` (`parentId === 'root'`), distribute `windup`/`preen` across parent-child chains, and enforce final-pass `node.limits` angle clamps.
2. **P0 — Upgrade Exemplars & `AnatomyLoft.js`** (`AnatomyLoft.js`, `HumpbackExemplar.js`, `WyvernExemplar.js`): add `loftSocketPlug()` with LOD-safe overlap (`>= R·tan(θ_max) + lodStep`), rebuild Whale & Wyvern mouths with recessed palatal vaults, sealed pharynx walls, baleen/upper fangs, hollowed lower jaw troughs, tongues, anatomical condyle hinges (`[0,35,128]` on Whale), and anticipation-chomp jaw curves.
3. **P0 — Ship Posed Admission Gates** (`v3-anatomy.mjs`, `v3-measure.mjs`): enable `posedJointGapAudit` & `oralCavityIntegrityAudit` inside `eng:v3-admission`, and switch `kind === 5` wearables to per-socket 6-connectivity checks.
4. **P1 — Unify `MaterialChannels.js` & Mesher Culling** (`VoxelCraftKernel.js`, `MaterialChannels.js`, `PackAssetRuntime.js`, `PackWorldHydrator.js`): apply the 4-line opaque-vs-translucent culling fix, add the 9-bucket material table (removing hardcoded `0xffb347`), and author a Living Slime Golden Exemplar (`translucent_gel` + internal `emissive_rune` core).
5. **P1 — Deploy Dual-Mode Wearable Contract & Hybrid Cloth** (`GarmentFitResolver.js`, `SoftClothAttachment3D.js`, `MaterialChannels.js`, wardrobe/armor packs): decouple `__display_stand` from `wearableParts`, wire 20-bone socket fitting + 50%-blend pauldrons + `cloth_wearable` GPU crowd shader, and add 1st-person viewmodel offsets to `AttachmentProfile`.
