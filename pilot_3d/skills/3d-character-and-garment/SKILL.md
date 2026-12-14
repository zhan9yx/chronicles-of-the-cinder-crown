---
name: 3d-character-and-garment
description: Fit modular garments, armour and hair to the handcrafted Freeport master. Never batch-generate a character body.
---

# Handcrafted master and modular wearables

**Do not batch-generate full character bodies.**

Read `../3d-asset-factory-core/SKILL.md`. At repo root inspect `pilot_3d/generators/studio.py`, `gen_character_wayfarer.py` and `gen_garment_corsair_cloak.py` in the same folder. Use `from studio import human, blend, np, SOCKET, export` and `m=human()`. Do not reorder bones. Coordinates below are world-space metres. For paired joints the first sign is L (+X), the opposite R (−X).

| Joint | Parent | X | Y | Z |
|---|---|---:|---:|---:|
| Root | scene | 0 | 0 | 0 |
| Pelvis | Root | 0 | .890 | 0 |
| Spine | Pelvis | 0 | 1.050 | 0 |
| Chest | Spine | 0 | 1.250 | 0 |
| Neck | Chest | 0 | 1.435 | 0 |
| Head | Neck | 0 | 1.515 | 0 |
| Shoulder_L/R | Chest | ±.135 | 1.392 | 0 |
| UpperArm_L/R | Shoulder_L/R | ±.205 | 1.355 | 0 |
| Forearm_L/R | UpperArm_L/R | ±.342 | 1.105 | .012 |
| Hand_L/R | Forearm_L/R | ±.455 | .910 | .062 |
| Thigh_L/R | Pelvis | ±.099 | .880 | 0 |
| Shin_L/R | Thigh_L/R | ±.123 | .509 | .024 |
| Foot_L/R | Shin_L/R | ±.138 | .115 | 0 |
| cape.root | Chest, non-joint socket | 0 | 1.420 | 0 |

**Master proportions.** Sole 0, heel .031, cuff around .44, knee .509, trouser division around .87 (49.7% of height), belt .95–1.012, waist radii .124 × .087, chest .17 × .124, shoulder slope 1.38–1.44, chin 1.510, eye line 1.606, skull 1.724 and hair crest 1.750. The .240 m chin-to-crest measure gives 7.29 heads. Preserve the rig and use its existing handedness.

## Modular production

1. The 44,300-triangle master is hand-authored. The character lead owns the facial and anatomical source and physical proportions. Batch tasks may generate **garments, cloaks, fitted armour pieces and hairstyles only**. Never generate a complete replacement body or overwrite the reference GLB. Use `human()` to obtain the empty matching 20-joint skeleton. Keep joint order, inverse binds, metre scale, origin and non-joint cape.root. Export the assigned module with `export(m,slug,title,"服装",pair=HERO,socket=SOCKET)`. For non-cloak modules include `mount="Head"`, `mount="Chest"` or the exact corresponding bone. Bind the mesh to the same bone or an appropriate local blend.
2. Shoulders and collar fit around the existing doublet, ivory shirt and scarf. Do not add 1.42 m a second time. Anchor a back panel inside the mantle with 5 mm lining depth, then flare outward below the waist and check the side silhouette. Keep clasps forward of the shirt and ankle straps above the heel. Confirm zero intersecting faces on the reference pose without shrinking the master.
3. For a hairstyle, the hair root follows Head. Plan 24–36 locks with distinct roots, clumped crown volume, asymmetrical fringe, longer side tapers and a layered tied fall. Orient V root-to-tip for `silklock`. Keep the highest lock within 0.1 mm of the master datum. Compare a replacement against an approved hair-off version of the same master. If only the clothed and full-haired reference is available, deliver an additive accessory or flag replacement fitting as pending. Do not stack two full hairstyles or remove intersecting body faces to obtain a pass.
4. The face uses 96 radial divisions, 41 contour rows and the expanded angular chart U=.5+a/(2π)+.16 sin(a), V=(Y−1.510)/.214. The front meridian is +Z. Eye centres lie around U=.389/.611 and V=.454. Keep the lid, brow, pupil, dual glints and nose shadow registered with geometry. The 1024² recipes are portrait, silklock and quilt. Avoid painting grain into the cheek planes. Retain tapered sleeves, wrists and boot shafts, a separate heel and articulated fingers. Preserve clearance at skirt splits, belt and pouch.

## Acceptance

```sh
set -eu
a=public/pilot-3d/models/hero_freeport_wayfarer.glb
b=public/pilot-3d/models/garment_crimson_corsair_cloak.glb
python3 pilot_3d/tools/validate_glb.py "$a" "$b"
python3 pilot_3d/tools/check_fit.py "$a" "$b"
python3 pilot_3d/tools/contact_sheet.py "$a" "$b" --angles 8 90 180 265 --out /tmp/fitting.png
```

Substitute your module path for b. Require zero non-coplanar crossings, then inspect for buried surfaces, collar gaps, floating locks and transparent overlap. Review `tryon=1` in both light modes. The fit gate covers only the shared bind pose.
