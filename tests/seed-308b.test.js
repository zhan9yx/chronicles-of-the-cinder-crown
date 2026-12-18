import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '308b.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

const SQUAD_COUNT = 4;
const SEATS_PER_SQUAD = 6;
const DEFAULT_FRIENDLY_FIRE_CORRIDOR_M = 0.75;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

function clamp01(v) {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function intelligenceTierFrom(intelligence) {
  const v = clamp01(intelligence);
  if (v < 0.20) return 'Instinct';
  if (v < 0.40) return 'Low';
  if (v < 0.65) return 'Medium';
  if (v < 0.85) return 'High';
  return 'Mastermind';
}

function tierRank(tier) {
  return ['Instinct', 'Low', 'Medium', 'High', 'Mastermind'].indexOf(tier);
}

function satisfiesLimbs(limbs, req) {
  const arms = (limbs.left_arm_intact ? 1 : 0) + (limbs.right_arm_intact ? 1 : 0);
  switch (req) {
    case 'None':
      return true;
    case 'OneArm':
      return arms >= 1;
    case 'TwoArms':
      return Boolean(limbs.left_arm_intact && limbs.right_arm_intact);
    case 'Legs':
      return Boolean(limbs.legs_intact);
    case 'Voice':
      return Boolean(limbs.voice_intact);
    case 'OneArmAndLegs':
      return arms >= 1 && Boolean(limbs.legs_intact);
    default:
      return false;
  }
}

function isPerceivable(target) {
  return Boolean(
    target.visible &&
      target.in_line_of_sight &&
      !target.in_blind_spot &&
      !target.stealthed,
  );
}

function hasValidPath(target) {
  return typeof target.reachable_path_m === 'number' && Number.isFinite(target.reachable_path_m) && target.reachable_path_m >= 0;
}

function hasValidFlankPath(target) {
  return Boolean(
    target.flank_path_clear &&
      typeof target.flank_path_m === 'number' &&
      Number.isFinite(target.flank_path_m) &&
      target.flank_path_m >= 0,
  );
}

function hasValidCommander(orders) {
  return Boolean(
    orders.commander_id &&
      orders.commander_id.trim().length > 0 &&
      orders.commander_present &&
      orders.commander_alive &&
      orders.commander_authorized,
  );
}

function orderForActionKind(kind) {
  switch (kind) {
    case 'GuardAlly':
    case 'HealAlly':
      return 'ProtectAlly';
    case 'KiteMove':
    case 'Disengage':
    case 'Idle':
      return 'KiteBack';
    case 'FlankStrike':
      return 'FlankTarget';
    case 'EnvTrapTrigger':
      return 'TriggerEnvTrap';
    case 'CommanderRally':
      return 'CommanderRally';
    default:
      return 'ChargeNearest';
  }
}

// --- Mirrors rust/seed_core/src/combat_tactics.rs::decide ---

function decide(senses, cooldowns, role, orders) {
  const selfU = senses.self_unit;
  const p = {
    aggression: clamp01(selfU.personality.aggression),
    curiosity: clamp01(selfU.personality.curiosity),
    sociability: clamp01(selfU.personality.sociability),
    courage: clamp01(selfU.personality.courage),
    greed: clamp01(selfU.personality.greed),
    loyalty: clamp01(selfU.personality.loyalty),
    intelligence: clamp01(selfU.personality.intelligence),
  };
  const tier = intelligenceTierFrom(p.intelligence);
  const habits = { fire_fearing: false, pack_social: false, territorial: false, ...selfU.habits };
  const rejected = [];
  const tags = [`tier:${tier.toLowerCase()}`];
  if (habits.fire_fearing) tags.push('habit:fire_fearing');
  if (habits.pack_social) tags.push('habit:pack_social');
  if (habits.territorial) tags.push('habit:territorial');

  if (!selfU.is_alive || selfU.hp_ratio01 <= 0 || selfU.is_incapacitated) {
    tags.push('actor_incapacitated');
    return {
      actor_id: selfU.actor_id,
      intelligence_tier: tier,
      habits,
      order: 'KiteBack',
      target_unit_id: null,
      action_id: 'idle',
      action_kind: 'Idle',
      score: 0,
      override_applied: false,
      commander_order_honored: false,
      limb_fallback_triggered: false,
      observed_targets_count: 0,
      observed_actions_count: 0,
      rejected_reasons: rejected,
      reason_tags: tags,
    };
  }

  // 1. Target observation pass (blind-spot anti-cheat).
  const visibleEnemies = [];
  for (const t of senses.target_observations) {
    if (t.team === selfU.team || !(Number.isFinite(t.hp_ratio01) && t.hp_ratio01 > 0)) continue;
    if (!isPerceivable(t)) {
      rejected.push(`blind_spot_excluded:${t.unit_id}`);
      continue;
    }
    visibleEnemies.push(t);
  }
  const visibleAllies = senses.target_observations.filter(
    (t) =>
      t.team === selfU.team &&
      t.unit_id !== selfU.actor_id &&
      Number.isFinite(t.hp_ratio01) &&
      t.hp_ratio01 > 0 &&
      t.visible &&
      !t.in_blind_spot,
  );
  const observedTargetsCount = visibleEnemies.length + visibleAllies.length;

  // 2. Action observation pass (cooldown + limb legality).
  let limbBlockedPrimary = false;
  const legalActions = [];
  for (const act of senses.action_observations) {
    const cd = cooldowns[act.action_id] ?? 0;
    if (cd > 0) {
      rejected.push(`cooldown_active:${act.action_id}`);
      continue;
    }
    if (!satisfiesLimbs(selfU.limbs, act.required_limbs)) {
      rejected.push(`limb_blocked:${act.action_id}`);
      if (role === 'Ranger' && act.kind === 'RangedShot') {
        limbBlockedPrimary = true;
      } else if (act.kind === 'MeleeStrike' || act.kind === 'RangedShot') {
        limbBlockedPrimary = true;
      }
      continue;
    }
    legalActions.push(act);
  }
  const observedActionsCount = legalActions.length;

  // 3. Player manual override (only for player-controlled self).
  if (orders.player_override) {
    const ov = orders.player_override;
    if (selfU.is_player_controlled) {
      const act = legalActions.find((a) => a.action_id === ov.action_id);
      if (act) {
        const targetOk =
          ov.target_unit_id == null ||
          visibleEnemies.some((e) => e.unit_id === ov.target_unit_id) ||
          visibleAllies.some((a) => a.unit_id === ov.target_unit_id) ||
          ov.target_unit_id === selfU.actor_id;
        if (targetOk) {
          tags.push('player_manual_override');
          return {
            actor_id: selfU.actor_id,
            intelligence_tier: tier,
            habits,
            order: ov.order ?? orderForActionKind(act.kind),
            target_unit_id: ov.target_unit_id ?? null,
            action_id: act.action_id,
            action_kind: act.kind,
            score: 1,
            override_applied: true,
            commander_order_honored: false,
            limb_fallback_triggered: limbBlockedPrimary,
            observed_targets_count: observedTargetsCount,
            observed_actions_count: observedActionsCount,
            rejected_reasons: rejected,
            reason_tags: tags,
          };
        }
        rejected.push(`override_target_unperceivable:${ov.action_id}`);
      } else {
        rejected.push(`override_action_unavailable:${ov.action_id}`);
      }
    } else {
      rejected.push('player_override_ignored_for_npc');
    }
  }

  // 4. Commander authority check.
  const commanderValid = hasValidCommander(orders);
  if (orders.commander_id && !commanderValid) {
    rejected.push('commander_absent_or_unauthorized');
  }

  const pickOffensive = (target, preferFlank) => {
    if (!hasValidPath(target)) return null;
    const dist = target.reachable_path_m;
    let best = null;
    let bestFit = -Infinity;
    for (const act of legalActions) {
      if (!['MeleeStrike', 'RangedShot', 'CastSpell', 'FlankStrike'].includes(act.kind)) continue;
      if (orders.avoid_friendly_fire !== false && (act.causes_friendly_fire || target.friendly_fire_risk)) {
        rejected.push(`friendly_fire_blocked:${act.action_id}:${target.unit_id}`);
        continue;
      }
      if (habits.fire_fearing && act.is_fire_based) {
        rejected.push(`habit_fire_fearing_blocked:${act.action_id}`);
        continue;
      }
      if (dist < (act.min_range_m ?? 0) || dist > act.max_range_m) continue;
      let fit = 0.5;
      if (preferFlank && act.kind === 'FlankStrike') fit += 0.35;
      if (role === 'Ranger' && act.kind === 'RangedShot') fit += 0.30;
      else if (role === 'Mage' && act.kind === 'CastSpell') fit += 0.30;
      else if (['Warrior', 'Tank', 'Assassin'].includes(role) && ['MeleeStrike', 'FlankStrike'].includes(act.kind)) {
        fit += 0.25;
      }
      if (fit > bestFit) {
        bestFit = fit;
        best = act;
      }
    }
    return best;
  };

  const candidates = [];

  if (commanderValid) {
    if (orders.focus_target_id) {
      const target = visibleEnemies.find((e) => e.unit_id === orders.focus_target_id);
      if (target) {
        if (!hasValidPath(target)) {
          rejected.push(`focus_path_blocked:${target.unit_id}`);
        } else {
          const act = pickOffensive(target, false);
          if (act) {
            candidates.push({
              order: orders.assigned_order ?? 'FocusHealer',
              target_id: target.unit_id,
              action_id: act.action_id,
              action_kind: act.kind,
              score: 0.96 + p.loyalty * 0.12 + (habits.pack_social ? 0.08 : 0),
              commander_honored: true,
              tag: 'commander_focus_order',
            });
          }
        }
      } else {
        rejected.push(`focus_target_not_visible:${orders.focus_target_id}`);
      }
    }
  }

  if (tierRank(tier) >= tierRank('Medium')) {
    const trapAct = legalActions.find((a) => a.kind === 'EnvTrapTrigger' || a.triggers_wet_or_oil);
    if (trapAct) {
      for (const trap of senses.env_traps ?? []) {
        if (!trap.visible || trap.in_blind_spot) {
          rejected.push(`trap_in_blind_spot:${trap.trap_id}`);
          continue;
        }
        if (typeof trap.trigger_path_m !== 'number' || !Number.isFinite(trap.trigger_path_m)) {
          rejected.push(`trap_path_blocked:${trap.trap_id}`);
          continue;
        }
        if (trap.trigger_path_m > trapAct.max_range_m) {
          rejected.push(`trap_out_of_range:${trap.trap_id}`);
          continue;
        }
        if (orders.avoid_friendly_fire !== false && (trap.allies_in_zone?.length ?? 0) > 0) {
          rejected.push(`trap_friendly_fire:${trap.trap_id}`);
          continue;
        }
        if (habits.fire_fearing && (trap.hazard_kind === 'Oil' || trap.hazard_kind === 'WaterAndOil')) {
          rejected.push(`trap_habit_fire_fearing:${trap.trap_id}`);
          continue;
        }
        const visibleEnemyId = (trap.enemies_in_zone ?? []).find((eid) =>
          visibleEnemies.some((e) => e.unit_id === eid),
        );
        if (!visibleEnemyId) {
          rejected.push(`trap_no_visible_enemy:${trap.trap_id}`);
          continue;
        }
        const tierBonus = tier === 'Mastermind' ? 0.24 : tier === 'High' ? 0.18 : 0.04;
        const hazBonus = trap.hazard_kind === 'WaterAndOil' ? 0.18 : trap.hazard_kind === 'Oil' ? 0.14 : 0.10;
        candidates.push({
          order: 'TriggerEnvTrap',
          target_id: visibleEnemyId,
          action_id: trapAct.action_id,
          action_kind: trapAct.kind,
          score: 0.66 + tierBonus + hazBonus + p.curiosity * 0.06,
          commander_honored: false,
          tag: 'env_trap_exploit',
        });
      }
    }

    const healers = visibleEnemies
      .filter((e) => e.role === 'Healer' && hasValidPath(e))
      .sort((a, b) => a.reachable_path_m - b.reachable_path_m || a.unit_id.localeCompare(b.unit_id));
    if (healers.length > 0) {
      const act = pickOffensive(healers[0], false);
      if (act) {
        const tierBonus = tier === 'Mastermind' ? 0.22 : tier === 'High' ? 0.17 : 0.06;
        candidates.push({
          order: 'FocusHealer',
          target_id: healers[0].unit_id,
          action_id: act.action_id,
          action_kind: act.kind,
          score: 0.64 + tierBonus + p.intelligence * 0.10,
          commander_honored: false,
          tag: 'focus_visible_healer',
        });
      }
    }
  }

  const nearestReachable = visibleEnemies
    .filter((e) => hasValidPath(e))
    .sort((a, b) => a.reachable_path_m - b.reachable_path_m || a.unit_id.localeCompare(b.unit_id))[0];
  if (nearestReachable) {
    const act = pickOffensive(nearestReachable, false);
    if (act) {
      candidates.push({
        order: 'ChargeNearest',
        target_id: nearestReachable.unit_id,
        action_id: act.action_id,
        action_kind: act.kind,
        score: 0.42 + p.aggression * 0.18 + p.courage * 0.08,
        commander_honored: false,
        tag: 'attack_nearest_reachable',
      });
    }
  }

  candidates.sort(
    (a, b) =>
      b.score - a.score ||
      a.action_id.localeCompare(b.action_id) ||
      String(a.target_id ?? '').localeCompare(String(b.target_id ?? '')),
  );

  if (candidates.length > 0) {
    const best = candidates[0];
    tags.push(best.tag);
    if (limbBlockedPrimary) tags.push('limb_fallback_move');
    return {
      actor_id: selfU.actor_id,
      intelligence_tier: tier,
      habits,
      order: best.order,
      target_unit_id: best.target_id,
      action_id: best.action_id,
      action_kind: best.action_kind,
      score: round4(Math.max(0, best.score)),
      override_applied: false,
      commander_order_honored: best.commander_honored,
      limb_fallback_triggered: limbBlockedPrimary,
      observed_targets_count: observedTargetsCount,
      observed_actions_count: observedActionsCount,
      rejected_reasons: rejected,
      reason_tags: tags,
    };
  }

  tags.push('no_legal_action_idle');
  return {
    actor_id: selfU.actor_id,
    intelligence_tier: tier,
    habits,
    order: 'KiteBack',
    target_unit_id: null,
    action_id: 'idle',
    action_kind: 'Idle',
    score: 0,
    override_applied: false,
    commander_order_honored: false,
    limb_fallback_triggered: limbBlockedPrimary,
    observed_targets_count: observedTargetsCount,
    observed_actions_count: observedActionsCount,
    rejected_reasons: rejected,
    reason_tags: tags,
  };
}

// --- Mirrors rust/seed_core/src/raid_planner.rs ---

function planFourSquadRaid(brief) {
  const cmd = brief.commander;
  const cmdValid = Boolean(
    cmd && cmd.commander_id?.trim() && cmd.present_in_encounter && cmd.alive && cmd.authorized,
  );
  const ordered = brief.squads
    .filter((s) => s.squad_index < SQUAD_COUNT)
    .sort((a, b) => a.squad_index - b.squad_index);

  if (!cmdValid) {
    return {
      encounter_id: brief.encounter_id,
      tick: brief.tick,
      commander_active: false,
      commander_id: null,
      squad_directives: ordered.map((sq) => ({
        squad_index: sq.squad_index,
        directive: 'Autonomous',
        tactics_order: 'ChargeNearest',
        target_unit_id: null,
        protect_unit_id: null,
        issued_by_commander: null,
        reason: 'autonomous_no_commander',
      })),
      warnings: ['commander_absent_no_orders_issued'],
    };
  }

  let vipAssigned = false;
  let trapAssigned = false;
  let flankAssigned = false;
  const directives = [];
  for (const sq of ordered) {
    if (sq.avg_hp_ratio01 < 0.45) {
      directives.push({
        squad_index: sq.squad_index,
        directive: 'RallyRegroup',
        tactics_order: 'CommanderRally',
        target_unit_id: null,
        protect_unit_id: brief.vip_ally_id ?? null,
        issued_by_commander: cmd.commander_id,
        reason: 'low_squad_hp_rally',
      });
    } else if (!vipAssigned && brief.vip_ally_id && sq.has_tank) {
      vipAssigned = true;
      directives.push({
        squad_index: sq.squad_index,
        directive: 'ProtectVip',
        tactics_order: 'ProtectAlly',
        target_unit_id: null,
        protect_unit_id: brief.vip_ally_id,
        issued_by_commander: cmd.commander_id,
        reason: 'tank_squad_guards_vip',
      });
    } else if (!trapAssigned && brief.trap_target_id && sq.trap_hazard_available && sq.friendly_fire_safe) {
      trapAssigned = true;
      directives.push({
        squad_index: sq.squad_index,
        directive: 'EnvTrapSetup',
        tactics_order: 'TriggerEnvTrap',
        target_unit_id: brief.trap_target_id,
        protect_unit_id: null,
        issued_by_commander: cmd.commander_id,
        reason: 'safe_env_trap_execution',
      });
    } else if (!flankAssigned && brief.enemy_healer_id && sq.flank_corridor_open) {
      flankAssigned = true;
      directives.push({
        squad_index: sq.squad_index,
        directive: 'FlankManeuver',
        tactics_order: 'FlankTarget',
        target_unit_id: brief.enemy_healer_id,
        protect_unit_id: null,
        issued_by_commander: cmd.commander_id,
        reason: 'open_corridor_flank_healer',
      });
    } else {
      directives.push({
        squad_index: sq.squad_index,
        directive: 'FocusTarget',
        tactics_order: 'FocusHealer',
        target_unit_id: brief.primary_target_id ?? null,
        protect_unit_id: null,
        issued_by_commander: cmd.commander_id,
        reason: 'focus_primary_reachable',
      });
    }
  }

  return {
    encounter_id: brief.encounter_id,
    tick: brief.tick,
    commander_active: true,
    commander_id: cmd.commander_id,
    squad_directives: directives,
    warnings: [],
  };
}

// --- Mirrors rust/seed_core/src/formation.rs ---

function hasFriendlyFireOnSegment(shooterPos, targetPos, allyPositions, corridorRadiusM = DEFAULT_FRIENDLY_FIRE_CORRIDOR_M) {
  const rSq = corridorRadiusM * corridorRadiusM;
  const abX = targetPos[0] - shooterPos[0];
  const abZ = targetPos[2] - shooterPos[2];
  const abLenSq = abX * abX + abZ * abZ;
  if (!Number.isFinite(abLenSq) || abLenSq <= 1e-6) return [];
  const blockers = [];
  for (const [allyId, pos] of allyPositions) {
    const apX = pos[0] - shooterPos[0];
    const apZ = pos[2] - shooterPos[2];
    const t = (apX * abX + apZ * abZ) / abLenSq;
    if (t <= 0.05 || t >= 0.98) continue;
    const cx = shooterPos[0] + abX * t;
    const cz = shooterPos[2] + abZ * t;
    const dx = pos[0] - cx;
    const dz = pos[2] - cz;
    if (dx * dx + dz * dz <= rSq) blockers.push(allyId);
  }
  return [...new Set(blockers)].sort();
}

function defaultActions() {
  return [
    { action_id: 'bow_shot', kind: 'RangedShot', min_range_m: 3.0, max_range_m: 18.0, required_limbs: 'TwoArms', causes_friendly_fire: false, triggers_wet_or_oil: false, is_fire_based: false },
    { action_id: 'sidearm_dagger', kind: 'MeleeStrike', min_range_m: 0.0, max_range_m: 2.5, required_limbs: 'OneArm', causes_friendly_fire: false, triggers_wet_or_oil: false, is_fire_based: false },
    { action_id: 'spark_oil_flask', kind: 'EnvTrapTrigger', min_range_m: 0.0, max_range_m: 14.0, required_limbs: 'OneArm', causes_friendly_fire: false, triggers_wet_or_oil: true, is_fire_based: true },
    { action_id: 'kite_step', kind: 'KiteMove', min_range_m: 0.0, max_range_m: 10.0, required_limbs: 'Legs', causes_friendly_fire: false, triggers_wet_or_oil: false, is_fire_based: false },
  ];
}

export function record308bFixture() {
  const cases = [];

  // Case 1: Target/action observation separation & blind-spot anti-cheat
  const blindRes = decide(
    {
      tick: 10,
      self_unit: {
        actor_id: 'scout_ai',
        team: 2,
        hp_ratio01: 1.0,
        rank: 'Elite',
        position: [0, 0, 0],
        personality: { aggression: 0.6, curiosity: 0.7, sociability: 0.5, courage: 0.7, greed: 0.5, loyalty: 0.5, intelligence: 0.92 },
        habits: {},
        limbs: { left_arm_intact: true, right_arm_intact: true, legs_intact: true, voice_intact: true },
        is_player_controlled: false,
        can_issue_commands: false,
        is_alive: true,
        is_incapacitated: false,
      },
      target_observations: [
        { unit_id: 'hidden_healer_in_blindspot', team: 1, hp_ratio01: 0.3, rank: 'Elite', role: 'Healer', position: [8, 0, 0], visible: true, in_line_of_sight: true, in_blind_spot: true, stealthed: false, reachable_path_m: 8.0, friendly_fire_risk: false },
        { unit_id: 'visible_warrior', team: 1, hp_ratio01: 0.9, rank: 'Common', role: 'Warrior', position: [10, 0, 0], visible: true, in_line_of_sight: true, in_blind_spot: false, stealthed: false, reachable_path_m: 10.0, friendly_fire_risk: false },
      ],
      action_observations: defaultActions(),
      env_traps: [
        { trap_id: 'oil_pool_blind', position: [8, 0, 0], hazard_kind: 'Oil', visible: true, in_blind_spot: false, trigger_path_m: 8.0, enemies_in_zone: ['hidden_healer_in_blindspot'], allies_in_zone: [] },
      ],
    },
    {},
    'Ranger',
    { avoid_friendly_fire: true },
  );
  cases.push({
    caseId: 'blind_spot_anti_cheat_and_observation_separation',
    input: { hidden_target: 'hidden_healer_in_blindspot', visible_target: 'visible_warrior' },
    expected: {
      observed_targets_count: blindRes.observed_targets_count,
      chosen_target: blindRes.target_unit_id,
      chosen_action: blindRes.action_id,
      excluded_blind_spot: blindRes.rejected_reasons.includes('blind_spot_excluded:hidden_healer_in_blindspot'),
      blocked_blind_trap: blindRes.rejected_reasons.includes('trap_no_visible_enemy:oil_pool_blind'),
    },
  });

  // Case 2: Broken-arm archer switches move from TwoArms bow_shot to OneArm sidearm_dagger
  const limbRes = decide(
    {
      tick: 20,
      self_unit: {
        actor_id: 'archer_injured',
        team: 1,
        hp_ratio01: 0.85,
        rank: 'Elite',
        position: [0, 0, 0],
        personality: { aggression: 0.6, curiosity: 0.5, sociability: 0.5, courage: 0.7, greed: 0.4, loyalty: 0.6, intelligence: 0.80 },
        habits: {},
        limbs: { left_arm_intact: false, right_arm_intact: true, legs_intact: true, voice_intact: true },
        is_player_controlled: false,
        can_issue_commands: false,
        is_alive: true,
        is_incapacitated: false,
      },
      target_observations: [
        { unit_id: 'raider_close', team: 2, hp_ratio01: 0.7, rank: 'Common', role: 'Warrior', position: [2, 0, 0], visible: true, in_line_of_sight: true, in_blind_spot: false, stealthed: false, reachable_path_m: 2.0, friendly_fire_risk: false },
      ],
      action_observations: defaultActions(),
      env_traps: [],
    },
    {},
    'Ranger',
    { avoid_friendly_fire: true },
  );
  cases.push({
    caseId: 'broken_arm_archer_switches_move',
    input: { left_arm_intact: false, right_arm_intact: true, role: 'Ranger' },
    expected: {
      limb_fallback_triggered: limbRes.limb_fallback_triggered,
      chosen_action: limbRes.action_id,
      chosen_action_kind: limbRes.action_kind,
      bow_blocked: limbRes.rejected_reasons.includes('limb_blocked:bow_shot'),
    },
  });

  // Case 3: Intelligence tier vs. independent habits + oil trap friendly-fire check
  const oilBase = {
    tick: 30,
    self_unit: {
      actor_id: 'tactician_wolf',
      team: 1,
      hp_ratio01: 1.0,
      rank: 'Elite',
      position: [0, 0, 0],
      personality: { aggression: 0.6, curiosity: 0.8, sociability: 0.5, courage: 0.7, greed: 0.4, loyalty: 0.6, intelligence: 0.90 },
      habits: { fire_fearing: false },
      limbs: { left_arm_intact: true, right_arm_intact: true, legs_intact: true, voice_intact: true },
      is_player_controlled: false,
      can_issue_commands: false,
      is_alive: true,
      is_incapacitated: false,
    },
    target_observations: [
      { unit_id: 'oiled_brute', team: 2, hp_ratio01: 0.9, rank: 'Common', role: 'Warrior', position: [8, 0, 0], visible: true, in_line_of_sight: true, in_blind_spot: false, stealthed: false, reachable_path_m: 8.0, friendly_fire_risk: false },
    ],
    action_observations: defaultActions(),
    env_traps: [
      { trap_id: 'oil_barrel_01', position: [8, 0, 0], hazard_kind: 'Oil', visible: true, in_blind_spot: false, trigger_path_m: 8.0, enemies_in_zone: ['oiled_brute'], allies_in_zone: [] },
    ],
  };
  const oilTrigger = decide(oilBase, {}, 'Ranger', { avoid_friendly_fire: true });
  const oilFireFear = decide(
    { ...oilBase, self_unit: { ...oilBase.self_unit, habits: { fire_fearing: true } } },
    {},
    'Ranger',
    { avoid_friendly_fire: true },
  );
  const oilFriendlyFire = decide(
    { ...oilBase, env_traps: [{ ...oilBase.env_traps[0], allies_in_zone: ['ally_vanguard'] }] },
    {},
    'Ranger',
    { avoid_friendly_fire: true },
  );
  cases.push({
    caseId: 'intelligence_habit_independence_and_env_trap_friendly_fire',
    input: { intelligence: 0.90, trap_id: 'oil_barrel_01' },
    expected: {
      trigger_tier: oilTrigger.intelligence_tier,
      trigger_order: oilTrigger.order,
      trigger_action: oilTrigger.action_id,
      fire_fear_tier: oilFireFear.intelligence_tier,
      fire_fear_order: oilFireFear.order,
      fire_fear_action: oilFireFear.action_id,
      ff_blocked: oilFriendlyFire.rejected_reasons.includes('trap_friendly_fire:oil_barrel_01'),
      ff_order: oilFriendlyFire.order,
    },
  });

  // Case 4: Four-squad raid planner (absent commander issues zero orders vs present commander coordinates 4 squads) + player override
  const squads = [
    { squad_index: 0, member_ids: ['s0_tank'], living_count: 1, has_healer: false, has_tank: true, avg_hp_ratio01: 0.9, reachable_to_primary: true, flank_corridor_open: false, trap_hazard_available: false, friendly_fire_safe: true },
    { squad_index: 1, member_ids: ['s1_scout'], living_count: 1, has_healer: false, has_tank: false, avg_hp_ratio01: 0.9, reachable_to_primary: true, flank_corridor_open: true, trap_hazard_available: false, friendly_fire_safe: true },
    { squad_index: 2, member_ids: ['s2_sapper'], living_count: 1, has_healer: false, has_tank: false, avg_hp_ratio01: 0.85, reachable_to_primary: true, flank_corridor_open: false, trap_hazard_available: true, friendly_fire_safe: true },
    { squad_index: 3, member_ids: ['s3_wounded'], living_count: 1, has_healer: true, has_tank: false, avg_hp_ratio01: 0.35, reachable_to_primary: true, flank_corridor_open: false, trap_hazard_available: false, friendly_fire_safe: true },
  ];
  const absentPlan = planFourSquadRaid({
    encounter_id: 'enc_four_squads',
    tick: 110,
    primary_target_id: 'boss_drake',
    enemy_healer_id: 'cult_priest',
    vip_ally_id: 'vip_sage',
    trap_target_id: 'oil_choke',
    commander: { commander_id: 'cmd_aria', present_in_encounter: false, alive: true, authorized: true, squad_index: 0 },
    squads,
  });
  const presentPlan = planFourSquadRaid({
    encounter_id: 'enc_four_squads',
    tick: 110,
    primary_target_id: 'boss_drake',
    enemy_healer_id: 'cult_priest',
    vip_ally_id: 'vip_sage',
    trap_target_id: 'oil_choke',
    commander: { commander_id: 'cmd_aria', present_in_encounter: true, alive: true, authorized: true, squad_index: 0 },
    squads,
  });

  const playerOverride = { action_id: 'kite_step', target_unit_id: null, order: 'KiteBack' };
  const playerDec = decide(
    {
      tick: 112,
      self_unit: {
        actor_id: 'player_hero',
        team: 1,
        hp_ratio01: 1.0,
        rank: 'Elite',
        position: [0, 0, 0],
        personality: { aggression: 0.7, curiosity: 0.6, sociability: 0.5, courage: 0.8, greed: 0.4, loyalty: 0.7, intelligence: 0.85 },
        habits: {},
        limbs: { left_arm_intact: true, right_arm_intact: true, legs_intact: true, voice_intact: true },
        is_player_controlled: true,
        can_issue_commands: false,
        is_alive: true,
        is_incapacitated: false,
      },
      target_observations: [
        { unit_id: 'cult_priest', team: 2, hp_ratio01: 0.8, rank: 'Elite', role: 'Healer', position: [8, 0, 0], visible: true, in_line_of_sight: true, in_blind_spot: false, stealthed: false, reachable_path_m: 8.0, friendly_fire_risk: false },
      ],
      action_observations: defaultActions(),
      env_traps: [],
    },
    {},
    'Ranger',
    {
      commander_id: 'cmd_aria',
      commander_present: true,
      commander_alive: true,
      commander_authorized: true,
      assigned_order: 'FlankTarget',
      focus_target_id: 'cult_priest',
      avoid_friendly_fire: true,
      player_override: playerOverride,
    },
  );
  const blockers = hasFriendlyFireOnSegment(
    [0, 0, 0],
    [0, 0, 10],
    [
      ['ally_in_line', [0.2, 0, 5]],
      ['ally_safe_side', [3.0, 0, 5]],
    ],
    DEFAULT_FRIENDLY_FIRE_CORRIDOR_M,
  );
  cases.push({
    caseId: 'four_squad_raid_absent_commander_player_override_and_line_of_fire',
    input: { squad_count: SQUAD_COUNT, seats_per_squad: SEATS_PER_SQUAD },
    expected: {
      absent_commander_active: absentPlan.commander_active,
      absent_all_autonomous: absentPlan.squad_directives.every((d) => d.directive === 'Autonomous' && d.issued_by_commander === null),
      present_commander_active: presentPlan.commander_active,
      present_directives: presentPlan.squad_directives.map((d) => d.directive),
      player_override_applied: playerDec.override_applied,
      player_override_action: playerDec.action_id,
      line_of_fire_blockers: blockers,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'combat_tactics_raid_planner_formation_308b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify308bFixture(fixtureObj) {
  const fresh = record308bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'combat_tactics_raid_planner_formation_308b');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_308B === '1') {
  const payload = `${JSON.stringify(record308bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('308B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-308b-'));
  try {
    const rec1 = `${JSON.stringify(record308bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record308bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/308b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 308b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify308bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('308B Rust static safety checks: zero unwrap/expect/unsafe/std::time/middle-dot/emoji and valid crate imports', () => {
  const srcDir = path.join(REPO_ROOT, 'rust', 'seed_core', 'src');
  const ownModules = ['combat_tactics.rs', 'raid_planner.rs', 'formation.rs'];

  for (const file of ownModules) {
    const fullPath = path.join(srcDir, file);
    assert.equal(fs.existsSync(fullPath), true, `${file} must exist`);
    const content = fs.readFileSync(fullPath, 'utf8');

    const codeOnly = content
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, ''))
      .join('\n');

    assert.equal(/\.unwrap\s*\(/.test(codeOnly), false, `${file} must not contain .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(codeOnly), false, `${file} must not contain .expect()`);
    assert.equal(/\bunsafe\b/.test(codeOnly), false, `${file} must not contain unsafe`);
    assert.equal(/std::time/.test(codeOnly), false, `${file} must not reference std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${file} must not contain spaced middle dot`);
    assert.equal(/\p{Extended_Pictographic}/u.test(content), false, `${file} must not contain Unicode emoji`);

    // Verify all `use crate::<mod>::{...};` or `use crate::<mod>::<sym>;` imports resolve to pub symbols
    const useRegex = /use\s+crate::([a-z0-9_]+)::(?:\{([^}]+)\}|([A-Za-z0-9_]+))\s*;/g;
    let match;
    while ((match = useRegex.exec(content)) !== null) {
      const targetMod = match[1];
      const targetPath = path.join(srcDir, `${targetMod}.rs`);
      assert.equal(fs.existsSync(targetPath), true, `${file} imports unknown module crate::${targetMod}`);
      const targetSrc = fs.readFileSync(targetPath, 'utf8');
      const rawSymbols = match[2] ? match[2].split(',') : [match[3]];
      for (const rawSym of rawSymbols) {
        const sym = rawSym.trim().split(/\s+as\s+/)[0].trim();
        if (!sym) continue;
        const pubDecl = new RegExp(`pub\\s+(?:struct|enum|fn|type|const|trait|mod)\\s+${sym}\\b`);
        assert.equal(
          pubDecl.test(targetSrc),
          true,
          `${file} imports crate::${targetMod}::${sym} which is not declared pub in ${targetMod}.rs`,
        );
      }
    }
  }

  // Verify combat_tactics.rs preserves legacy M1/M2 exports and exposes decide(...)
  const tacticsSrc = fs.readFileSync(path.join(srcDir, 'combat_tactics.rs'), 'utf8');
  assert.equal(/pub fn decide\s*\(/.test(tacticsSrc), true, 'combat_tactics.rs must export pub fn decide');
  assert.equal(/pub struct TacticsPlanner\b/.test(tacticsSrc), true, 'combat_tactics.rs must preserve TacticsPlanner');
  assert.equal(/pub struct TacticalUnit\b/.test(tacticsSrc), true, 'combat_tactics.rs must preserve TacticalUnit');

  // Verify wp_308b.rs exists and checks INSTALLED_TICKETS "308B"
  const wpPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_308b.rs');
  assert.equal(fs.existsSync(wpPath), true, 'wp_308b.rs must exist');
  const wpContent = fs.readFileSync(wpPath, 'utf8');
  assert.equal(wpContent.includes('INSTALLED_TICKETS.contains(&"308B")'), true);
  assert.equal(wpContent.includes(' \u00b7 '), false);
  assert.equal(/\p{Extended_Pictographic}/u.test(wpContent), false);
});

test('308B invariants: blind-spot anti-cheat, broken-arm fallback, habit independence, absent commander, player override, line-of-fire', () => {
  const fixture = record308bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const blind = byId.get('blind_spot_anti_cheat_and_observation_separation');
  assert.equal(blind.observed_targets_count, 1);
  assert.equal(blind.chosen_target, 'visible_warrior');
  assert.equal(blind.excluded_blind_spot, true);
  assert.equal(blind.blocked_blind_trap, true);

  const limb = byId.get('broken_arm_archer_switches_move');
  assert.equal(limb.limb_fallback_triggered, true);
  assert.equal(limb.chosen_action, 'sidearm_dagger');
  assert.equal(limb.chosen_action_kind, 'MeleeStrike');
  assert.equal(limb.bow_blocked, true);

  const oil = byId.get('intelligence_habit_independence_and_env_trap_friendly_fire');
  assert.equal(oil.trigger_tier, 'Mastermind');
  assert.equal(oil.trigger_order, 'TriggerEnvTrap');
  assert.equal(oil.fire_fear_tier, 'Mastermind');
  assert.equal(oil.fire_fear_order, 'ChargeNearest');
  assert.equal(oil.ff_blocked, true);

  const raid = byId.get('four_squad_raid_absent_commander_player_override_and_line_of_fire');
  assert.equal(raid.absent_commander_active, false);
  assert.equal(raid.absent_all_autonomous, true);
  assert.equal(raid.present_commander_active, true);
  assert.deepEqual(raid.present_directives, [
    'ProtectVip',
    'FlankManeuver',
    'EnvTrapSetup',
    'RallyRegroup',
  ]);
  assert.equal(raid.player_override_applied, true);
  assert.equal(raid.player_override_action, 'kite_step');
  assert.deepEqual(raid.line_of_fire_blockers, ['ally_in_line']);
});

test('308B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record308bFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'broken_arm_archer_switches_move',
  );
  assert.ok(target, 'expected broken_arm_archer_switches_move case');
  target.expected.chosen_action = 'bow_shot';
  assert.throws(() => verify308bFixture(tampered));
});
