---
name: 3d-asset-factory-core
description: Author and verify an original Freeport painterly PBR GLB in a Linux or macOS checkout. Read before every category skill.
---

# Freeport Stylized Painterly PBR

Work at repository root. Keep the voxel registry, content packs, engine and contracts untouched. This skill is the shared production contract. The category skills and their runnable generators supply design references. The default runtime needs only Python 3.10+, NumPy and Pillow. No GPU, Blender, network, SciPy, shell server or model download is required to author the GLB.

## Production split

**Do not batch-generate complete character bodies.** Keep a small, manually reviewed set of master rigs. Batch tasks cover compatible garments, cloaks, armour pieces and hair, original creatures, architecture and props. Respect the existing four viewer categories. Keep props attached to their parent assembly until a separate prop category is supported. Treat a master as a read-only fitting reference. A 1.75 m master uses 7.2–7.4 heads and dedicated 1024² portrait, silklock and quilt maps. Check wearables with check_fit.py, silhouette views and a bind-pose inspection.

For apex animals import polar_palette, sweep, skull and wing from anatomy after importing studio. Follow the creature skill for the complete joint and sampling recipe. Require a line of action, a believable load-bearing footprint, tapered skull and tucked teeth, sloped brow over slit eyes, webbing sampled from the exact finger curves and subdued regional materials. Reject vertical pole-like shoulders, upright duck necks, bright grids and decorative rings on natural horns. Evaluate the face from front and 3/4 before approving.

## Dispatch and merge

1. Coordinator assigns one unique lowercase ASCII snake_case slug, category, Chinese display title, scale, silhouette brief, palette and reference script to each worker. Assign a named partner ID for a wearable. Reuse the same checkout revision and Python package versions. Give a worker this file and the matching sibling skill.
2. Each worker owns only `pilot_3d/generators/gen_<slug>.py` and `public/pilot-3d/models/<slug>.glb`. Never overwrite a flagship. Work in independent clones or separate files in one checkout. For independent clones return the script and GLB together. Discard each worker's generated manifest during merge. Avoid concurrent edits to the library.
3. The writer records metadata in `extras.pilot`, publishes by atomic rename and serializes local writers with `fcntl.flock`. After all outputs arrive run `python3 pilot_3d/lib/gltf_writer.py` once to rebuild the sorted public manifest. `pilot_3d/assets` and `pilot_3d/manifest.json` are symlinks, not additional outputs. The viewer discovers entries on reload. Never hand-edit a generated list or overwrite another worker's row.
4. Collect the validation output, SHA-256, three views, stated deviations and fit result per slug. Reject a batch with missing IDs, conflicting names, broken pairs or unresolved visual defects. Do not publish or deploy from a generation worker.

## Start with an executable reference

```sh
python3 -c 'import numpy,PIL; print(numpy.__version__,PIL.__version__)'
python3 pilot_3d/tools/test_kit.py
python3 pilot_3d/generators/gen_building_harbor_cottage.py
python3 pilot_3d/tools/validate_glb.py public/pilot-3d/models/building_freeport_harbor_cottage.glb
```

Only copy batch-eligible references. Never duplicate the character generator as a batch job. Copy the reference to a new name and change its export slug **before** executing the copy. Preserve the reference's structure. Design fresh profiles, proportions, major landmarks and detail rhythms. A recolor is insufficient.

## Geometry and materials

- Use metres, right-handed +Y up, +Z forward. Keep the origin at ground centre. A garment retains the actor origin and socket. Use CCW faces viewed from outside. One scene, one identity mesh node with material primitives, separate joint hierarchy in the same scene. Embed binary data, no URIs or engine shader dependencies.
- In a generator import `Model, np, export, cord, stud` from `studio`. Define all materials with `m.material("Oak","oak","#63372a")`. For glowing glass pass `emit=[1,.65,.28]`. For a thin membrane use `double=True, alphaMode="BLEND", opacity=.87`. Albedo and emissive are sRGB. Tangent normals and packed ORM are linear. R stores occlusion, G roughness, B metal. The writer deduplicates identical PNGs. Use one material across repeated parts.
- `m.lathe(name, [(y,rx,rz,dz,dx),...], n=16, center=(x,z), power=1, warp=fn)` takes ascending rings. The last three fields are optional. `warp(points,angles)` returns deformed XYZ. Preserve the shared seam at ±π. `power=.7` makes a rounded square.
- `m.loft(name,path,radii,n=12,steps=3)` takes one radius or ellipse pair per station, then samples a Catmull-Rom spline with parallel transport. A custom `profile(angle)` returns two same-length arrays. Avoid a zero radius, coincident stations or 180-degree reversals. Use at least 0.001 m at a tip. `caps=False` leaves the ends open.
- `m.grid(name,rows,repeat=(2,1),flip=False)` uses a rectangular array of shape (rows, columns, 3). Columns run along U. Normals follow dU cross dV. Use `m.box(name,center,size,bevel=.015)` and `m.beam(name,a,b,width,depth)` for structural trim. `cord(m,name,path,r=.004,n=6,steps=1)` follows a path. `stud(m,name,x,y,z,r)` projects along +Z.
- `m.add(name,positions,triangles,uv=None,crease=68,sharp=[(0,1)])` exposes indexed geometry, angle-weighted normal splits and explicit hard edges. UV can be N×2 or face×3×2. Omitting it uses dominant-axis box projection. Use `planar`, `cylindrical`, `loop_subdivide` or `catmull_clark` from `mesh_builder` after importing studio. Refine before UVs. Split cylindrical seams, triangulate refined quads and check counts after every pass.
- Set up `m.joint(name,parent,world_xyz)` before any geometry on a rigged asset. Start with one Root. Set `m.bone` to a joint name or callable returning up to four nonnegative weights by joint name. `blend(a,b,axis,start,end)` fades linearly. Use the rest pose, no unverified animation. Export with `export(m,slug,title,category)`, adding `socket=SOCKET` for a human and `socket=SOCKET,pair=hero_id` for a compatible garment.
- Use restrained deep teal, toasted oak, bone white, aged brass and a single strong focal accent. Large masses first, secondary changes in plane next, stitches and weathering last. Keep lighting out of albedo. Available recipes include skin, face, hair, cloth, velvet, brocade, leather, brass, iron, stone, plaster, ceramic, oak, slate, scale, membrane, fur and glass.

| Category | LOD0 triangle target | Material / unique PNG planning cap |
|---|---:|---:|
| 人物 | 22,000–45,000 master only | 16 / 36 |
| 生物 | 22,000–38,000 apex | 12 / 28 |
| 房子 | 8,000–20,000 | 16 / 32 |
| 服装 | 3,500–9,000 | 8 / 20 |

The hard ceiling for 人物 and 生物 is 50,000 each. Stay inside the target band unless an explicit review justifies more. Start at 512², use 1024² only for a justified close-up surface. One 512² RGBA8 texture plus mipmaps costs about 1.33 MiB when decoded. The validator enforces triangle ceilings. Inspect the remaining budgets in its output. No cubes as anatomy, stacks of primitives, stepped voxel silhouettes, flat solid colors, painted-on architectural relief, inverted normals, duplicate coplanar faces, floating fittings, or depth tricks to hide clipping.

## Acceptance

```sh
set -eu
slug=creature_frostwing_wyvern
file="public/pilot-3d/models/$slug.glb"
python3 pilot_3d/tools/validate_glb.py "$file"
python3 pilot_3d/tools/contact_sheet.py "$file" --angles 0 42 90 180 --size 512 --out "/tmp/$slug.png"
python3 -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],"rb").read()).hexdigest())' "$file"
```

Regenerate with the same interpreter and compare hashes. Inspect the sheet at silhouette and close-up size. This CPU preview uses actual triangles and UVs with diffuse light. It cannot certify IBL, blending, shadows or animation. The coordinator runs `python3 pilot_3d/tools/validate_glb.py public/pilot-3d/models/*.glb` and `npm run build:pages`, then opens `3d-pilot-viewer.html?model=<slug>&mode=pbr&spin=0` in a WebGL2 session, checks all angles plus dusk and wire and records any remaining issues. A headless worker must mark GPU review pending if unavailable.
