---
name: 3d-architecture-pbr
description: Build Freeport half-timber harbor architecture with masonry, sculpted eaves, joinery, painted PBR and practical lights.
---

# Harbor architecture

Read `../3d-asset-factory-core/SKILL.md` and `pilot_3d/generators/gen_building_harbor_cottage.py`. Use the reference for construction order, then author a distinct footprint, roof silhouette, bay rhythm and trade-specific sign. Start from a human-scale section. The pilot is an exterior shell. Mark entries as visual doors until a real traversable interior and collision proxies have been tested.

| Element | Working dimensions in metres |
|---|---|
| Clear door | At least 1.20 wide and 2.10 high after frame and threshold. For a curved arch check height at both ±.60, not only at the apex |
| Ground floor / upper floor | 2.3–3.2 each, beams .13–.25 thick |
| Foundation and stairs | .45–.70 total, even risers, individual projecting treads |
| Window | .85–1.20 wide, 1.0–1.40 high, frame projects .10–.25 beyond glass |
| Overhang / roof | .45–.85 beyond wall, substantial ridge and 40–55 degree pitch |
| Cottage envelope | Approx. 8.5 × 7.2 plan including eaves and steps, 8.2 to highest finial |

1. Place a chamfered plinth at Y=0. Alternate projecting quoins. Divide the front facade around a recessed door. Use arched voussoirs, timber planks, iron strap hinges and a handle on the served side. Keep window glass behind the mullions and shutters, add a deep sill. A dark inset backing creates a reveal without modeling a room.
2. Compose through tenons, positive-depth posts, floor rails, diagonal knee braces and a restrained back-wall truss. Use `m.box` and `m.beam` with small bevels at silhouette edges. Use the reference's 12-triangle `block` for minor infill. Keep the rear and both gables finished.
3. Sample the roof as a grid along ridge and slope. Use ~.17 end lift and ~.26 sag across the slope. Make the underside, verge, fascia, copper ridge and overhang supports distinct. Sink the dormer roof into the host roof, frame a triangular gable, then add the chimney cap and flue pots. In a high-angle sheet inspect protruding posts and floating rafters.
4. Use `stone` for ashlar, `plaster` for lime, `oak` for posts and trim, `slate` for shingles, `iron` for straps, `ceramic` for fired pots. Orient shingle U parallel to the ridge, V downslope, roughly three tile repeats per 8 m ridge. Match the base, normals and ORM. Reuse texture sets across repeated windows. Keep the warm `glass` emissive factor below [1,1,1]. A hanging lantern needs a visible chain, cap, cage and bottom.
5. Add contextual silhouettes such as overflowing planters, a compass sign, coopered barrels and braced crates. Ground them. Preserve the door approach. Check 8k–20k triangles and count the material primitives, including small fittings.

```sh
set -eu
python3 pilot_3d/generators/gen_building_harbor_cottage.py
file=public/pilot-3d/models/building_freeport_harbor_cottage.glb
python3 pilot_3d/tools/validate_glb.py "$file"
python3 pilot_3d/tools/contact_sheet.py "$file" --angles 25 95 190 294 --tilt .30 --out /tmp/cottage.png
```

Run again with the assigned paths. Check warm glass at dusk, the eave silhouette in clay, the 1.75 m ruler beside the door, and four-sided relief in the rotating viewer. For a later world adapter derive local bounds from the entire model, including roof overhang and stairs. Keep foundation collision and doorway sockets distinct from that broad bound.
