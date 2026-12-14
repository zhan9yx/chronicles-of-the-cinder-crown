---
name: 3d-creature-sculpting
description: Build an original Freeport apex creature using anatomical load paths, a narrow skull, four-spar wings where appropriate, and restrained regional PBR.
---

# Apex animals

Read the adjacent 3d-asset-factory-core skill. Work in metres with +Y up and +Z forward. Start with one unique slug and a species-specific gesture. Read the animal as a black silhouette first, then build contrast around its eyes. Preserve 22,000–38,000 triangles for an apex subject. Reject over 50,000. A small ordinary creature does not need the full budget.

## Establish the pose

1. Draw a side-view line of action through pelvis, ribs, withers, atlas and muzzle. Pick the load-bearing feet before adding ornaments. On a hunter put the chest ahead of and below the hip. For the reference the pelvis is (0,1.01,−.397) and sternum reference is (0,.77,.142). The drop over the run gives 24°. The S neck rises to Y 1.016 near Z .807 and drops into a skull centred at (0,.935,1.162). Aim the nose forward and slightly down. Keep the neck root buried inside the ribs. Never balance a small head straight above a thin vertical neck.
2. Loft through ellipses on a continuous Catmull-Rom line using 16–24 sides and 3–4 steps. Shape the pelvis, rib cage and taper into the abdomen at independent stations. Leave open space beneath the belly and an unbroken line across the shoulders. Blend Hips to Chest across the trunk. Declare all joints first. Mirror the reference points before lofting. Avoid negative node scales.
3. Break the hind leg into a full haunch, knee forward, hock behind, metatarsus forward and a load pad. Stagger the pair in Z by ±.116 m for the pilot. Move joints and geometry together. Ground pads at Y=0. Bury claw roots inside the last toe and arc each tip down with a tapered .001–.002 m ending. The tail should carry a diminishing S away from the rib cage. Attach keels using the local tangent and radius. Let the silhouette breathe between peaks.
4. For a wyvern choose a raised threat display. Elbow behind and above shoulder, wrist outward and forward, long fingers sweeping back. Leave a visible negative space under each wing. A vertical wrist-to-ground pole fails review. If a new species braces on the ground, the major forearm axis should still read diagonally from two views. Keep the wing silhouette independent of the jaw and tail. The reference spread is 4.80 m.

## Construct a face with an actual gaze

Use a broad skull at the jaw hinges followed by narrowing cheek, bridge, nasal plane and a small nose end. In the glacial recipe the terminal half-width is .062 against .185 at the temple. The jaw follows that taper. Recess the dark socket, add a thin sloped amber lens, a vertical slit and then a brow shelf. The inner end of the brow sits lower than the back corner. The sclera must not form a visible round ball. Give the jaw a thin shadow break and at most two partially nested fangs per side. Avoid uniform exposed teeth, square lips or horn jewellery. Sweep keratin horns in the direction of the spine. Vary the intervals and length of dorsal projections. Prioritize joint anatomy over decorative spikes.

## Shared helpers

A generator in pilot_3d/generators may import studio first. The following minimal code **also works using just the lib path** from the repository root. It builds a rigged skull study in memory. Expand it into a complete animal before export. Supply the supporting joints and surfaces from your species brief.

```python
import sys
sys.path.insert(0, 'pilot_3d/lib')
from mesh_builder import Model, blend, catmull
from anatomy import polar_palette, skull, wing, sweep
from gltf_writer import export
m = Model()
polar_palette(m)
m.joint('Root', None, (0,0,0))
m.joint('Hips', 'Root', (0,1.01,-.397))
m.joint('Chest','Hips',(0,.77,.142))
m.joint('Neck','Chest',(0,.91,.516))
m.joint('Skull','Neck',(0,.945,1.054))
m.joint('Jaw','Skull',(0,.86,1.166))
for s,k in [(-1,'R'),(1,'L')]:
    m.joint('Wing'+k,'Chest',(.213*s,.89,.194))
    m.joint('Wrist'+k,'Wing'+k,(.624*s,1.16,-.373))
    m.joint('Fingers'+k,'Wrist'+k,(1.108*s,1.491,.273))
# Declare any additional hind limb and tail joints here, before the first mesh.
m.bone = blend('Hips','Chest',2,-.394,.133)
m.loft('Storm', [(0,1,-.6),(0,1,-.39),(0,.79,.12),(0,.81,.41)],
       [(.16,.15),(.25,.22),(.34,.33),(.24,.24)],24,4)
m.bone = 'Neck'
m.loft('Storm',[(0,.79,.24),(0,.81,.46),(0,.94,.62),(0,1.016,.81),(0,.94,1.12)],
       [.27,.23,.20,.17,.145],22,4)
skull(m,(0,.935,1.162),1.19,'Skull','Jaw')
for s,k in [(-1,'R'),(1,'L')]:
    wing(m,s,k)
# Finish legs, tail, throat, flanks and species-specific landmarks.
# export(m, unique_slug, chinese_title, '生物')
```

- `sweep(m,sign,origin,scale)` returns a local loft function with parameters material, XYZ path, radii, sides and steps. It mirrors X before meshing. Vary the profile separately from limb length.
- `skull` is specific to a drake. It includes two swept horns. Replace its muzzle and brow geometry for a different species. `wing` assumes the provided rig coordinates. Four finger splines and a return edge share 19 stations with the corresponding panels. At U across each bay, T along the finger, move the trailing edge toward the wrist by .173 × T⁴ × sin(πU), and bow the web about .09 m at mid-span. Offset the collapsed first row inside the wrist. Check web visibility from both sides and under dusk lighting.
- `polar_palette` installs ten named materials. Storm #2f4556 and Mantle #1c2a36 use wavy overlapping plate rows, varied cell widths and subtle silver wear on lips. Roughness centres on .65. Use Frost #b8c8d4 and Gorge cool grey for the underside and recessed plate joins. Use Rime .215 on sparse faceted ice, Spur .42 from charcoal root to ivory tip, Sail #1a2634 .68 with cool thin edges, split veins and .94 alpha. Reserve warm glow for Amber. Avoid saturated green, checkerboard scales, and a uniform glossy coat.
- **New species example**. For a shadowmane direwolf omit all wing joints, horns and membranes. Place four staggered pads, ribs just behind front legs, low wedge-shaped wolf muzzle, swept triangular ears, long ruff locks and a curved heavy brush tail. Swap plate materials for `fur` oriented along growth. Keep the same controlled contrast around the eyes. For a reef leviathan replace limbs with swept fins, maintain a long continuous backbone and define a consistent grounded display pose. For a griffin use a hooked beak and rows of broad overlapping primary feathers anchored to curved wing digits. Never just recolor the wyvern.

## Gate

```sh
set -eu
slug=creature_frostwing_wyvern
file="public/pilot-3d/models/$slug.glb"
python3 pilot_3d/tools/validate_glb.py "$file"
python3 pilot_3d/tools/contact_sheet.py "$file" --angles 0 30 90 162 220 --size 480 --tilt .15 --out "/tmp/$slug.png"
```

Substitute the assigned output. Reject a stiff neck, weight carried on points, limbs intersecting the face, wing holes, tooth rows, a round stare, repeated pipes for armour, or noisy high-contrast material everywhere. Inspect at 160 px and in close-up. Check both membrane faces, specular response, shadow contacts and alpha sorting in the viewer. Report GPU review pending if unavailable.
