# Session 5 P2 - 7 Core Hostile Creature Families (100 Looks) QA Report

- **Pack ID**: `pack_fauna_creature_families_hostiles`
- **Exclusive Pack Directory**: `src/content/packs/fauna/creature_families_hostiles/` (11 files: `index.js` + 10 independent `fam_*.js` modules)
- **Test Suite**: `tests/creature-families-hostiles-pack.test.js`
- **Zero-Conflict Boundary**: `src/content/packs/manifest.json`, P1 `src/content/packs/fauna/creature_families_core/`, and all existing tracked files have 0 bytes modified (`git diff --stat` empty).
- **Family Coverage**: **7 / 7** hostile families, **100 / 100** reachable `FamilyCatalog` looks (`missing: []`).

## Per-Module Quality Audit Table

| Module / Asset ID | Family & Coverage | LOD0 Vertices (default / max) | LOD1 Vertices (default / max) | DrawCalls (LOD0 / LOD1) | Grounding & Probes (`minY` / `footGap` / `posed` / `oral`) | Key Anatomical & Detachable Gear Highlights |
|---|---|---|---|---|---|---|
| `fam_lizardfolk_base.js` (`cfam_lizardfolk_marsh_stalker`) | `lizardfolk` 8/28 (`common`, `veteran`) | `80,832` / `99,100` | `23,624` / `<=43,000` | `19 / 19` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | 3-segment keeled reptilian tail, `broad_crest` dorsal-cranial crest, `reed_frill` marsh gill-frills; detachable `lizard_reed_spear`, `lizard_turtle_buckler` |
| `fam_lizardfolk_elite.js` (`cfam_lizardfolk_marsh_hierarchy`) | `lizardfolk` 20/28 (`specialist` x4, `chief`) | `92,384` / `108,492` | `27,300` / `<=43,000` | `19–21 / 19–21` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | `archer`, `heavy`, `mage`, `shaman`, `chief` 3D structural silhouettes; detachable `lizard_bone_bow`, `lizard_shaman_totem` |
| `fam_orc_base.js` (`cfam_orc_camp_raider`) | `orc` 8/28 (`common`, `veteran`) | `86,840` / `<=103,760` | `25,940` / `<=32,236` | `17 / 17` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | Heavy hunched 2.0m orc physique, `broad_tusks` flared lower tusks, `ridged_brow` plateau brow crest; detachable `orc_cleaver_axe`, `orc_war_shield` |
| `fam_orc_elite.js` (`cfam_orc_warband_hierarchy`) | `orc` 20/28 (`specialist` x3, `chief`, `lord`) | `91,428` / `103,760` | `27,664` / `32,236` | `20 / 20` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | `heavy`, `archer`, `shaman`, `chief`, `lord` warband silhouettes (up to 2.24m); detachable `orc_recurve_bow`, `orc_shaman_staff` |
| `fam_kobold_base.js` (`cfam_kobold_tunnel_scout`) | `kobold` 8/20 (`common`, `veteran`) | `58,216` / `62,164` | `17,832` / `19,088` | `21 / 21` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | Agile 1.14m canine-snouted cave kobold with balance tail, `split_ear` notched pinnae, `large_ears` sonar ears; detachable `kobold_tunnel_dagger`, `kobold_mining_pick` |
| `fam_kobold_elite.js` (`cfam_kobold_warren_hierarchy`) | `kobold` 12/20 (`specialist` x2, `chief`) | `65,196` / `69,112` | `20,116` / `21,312` | `23 / 23` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | `archer`, `heavy`, `chief` warren silhouettes (1.23m); detachable `kobold_shortbow`, `kobold_alarm_bell_pack` |
| `fam_zombie_risen.js` (`cfam_zombie_crypt_shambler`) | `zombie` 8/8 (`common`, `veteran`) | `68,240` / `79,300` | `18,388` / `20,668` | `15 / 15` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | Hunched shambling undead with exposed ribcage, `sunken_jaw` recessed mandible, `reed_tangles` swamp marsh-reeds; detachable `zombie_rusted_shackle`, `zombie_grave_shroud_hood` |
| `fam_ogre_brute.js` (`cfam_ogre_crag_brute`) | `ogre` 8/8 (`common`, `veteran`) | `89,172` / `108,176` | `27,044` / `32,004` | `17 / 17` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | Towering 2.55m heavy-bellied brute, `broad_shoulders` deltoid shelves, `thick_ruff` alpine pelt mantle; detachable `ogre_stone_maul`, `ogre_bone_gutplate` |
| `fam_spider_cave.js` (`cfam_spider_cave_weaver`) | `cave_spider` 4/4 (`adult`, `young`) | `81,384` / `84,964` | `26,000` / `26,968` | `23 / 23` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | `crustacean_arachnid` 24-node rig with 8 articulated multi-segment legs all grounded at `y=0`, ocelli cluster, chelicerae fangs, `long_spinneret` extended silk spinnerets |
| `fam_bat_giant.js` (`cfam_bat_echo_giant`) | `giant_bat` 4/4 (`adult`, `young`) | `88,132` / `93,768` | `26,480` / `27,784` | `23 / 23` | `0` / `0` / `0` / `0` (`leaks=0, exp=0`) | `avian_winged` rig with 4 anatomical wing folds per side (`wing_L/R_shoulder -> inner -> wrist -> tip`), hooked thumb claws, concave scalloped patagium arcs, leaf-nose echolocation snout, `long_ear` sonar pinnae |

## Standard `manifest.json` Registration Snippet (For Local Merge)

```json
{
  "packId": "pack_fauna_creature_families_hostiles",
  "domain": "fauna",
  "entry": "./fauna/creature_families_hostiles/index.js",
  "packVersion": "1.0.0",
  "lazyLoadable": true
}
```
