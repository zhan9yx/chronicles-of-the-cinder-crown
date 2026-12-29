# Archived: Next Astra Review TODO (`NEXT_ASTRA_REVIEW_TODO.md`)

> **ARCHIVED POINTER**: This file has been superseded by [`docs/PROJECT_ROADMAP_AND_TODO.md`](PROJECT_ROADMAP_AND_TODO.md), which is now the single living roadmap, active TODO, and verification checklist for the repository.
>
> Stale historical Tauri, legacy Turn 17, and retired Hydrogen notes have been removed. Do not add new tasks here.

## Migrated Core JS / Astra Carry-Over Items

The remaining open Core JS items from Wave 4 have been migrated to Section 3 of [`docs/PROJECT_ROADMAP_AND_TODO.md`](PROJECT_ROADMAP_AND_TODO.md#3-core-js--astra-deferred-items):

1. **`crow` and `wind_sprite` `FamilyCatalog` Registration**: Register `cfam_crow_base` and `cfam_wind_sprite_base` in `ExpansionFamilies` / `src/ai/ecology/FamilyCatalog.js` (with `speciesId`, ecology, and look tables), then clear `FAMILY_CARDS_PENDING_ASTRA` and `PENDING_FAMILY_IDS` in `tests/turn21-expansion-*.test.js`.
2. **`Compound` Pupil Shape Decision**: Decide whether to adopt `pupilShape: 'Compound'` (40 Option B eye sockets across 20 arthropod species) as the 5th canonical pupil shape across `PUPIL_SHAPES`, Skill 11 Section 4.3, and Godot `facial_channels.gd`.
3. **Humanoid `attack_scale_overflow` Normalization**: Fix upright biped lunge normalization for 18 humanoid/hero bodies (`c2_rc_race_*`, `hero_body_*`) in `CreatureActions.js` and `check-motion-quality`.
