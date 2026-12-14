/**
 * @file scripts/network/four-client.mjs
 * Real 4-Process Independent OS Child-Process Multiplayer Verification & Fault-Injection Harness (WP-05-08).
 *
 * Spawns 4 strictly isolated Node.js child processes via node:child_process.fork (1 Host + 3 Clients)
 * connected over a real TCP/RFC-6455 WebSocket relay server under configurable latency (100ms) and
 * random packet loss (2%), exercising:
 *   1. Pre-connect honesty (DISCONNECTED, 0 fake peers) & real 4-peer Challenge-Response handshake;
 *   2. 4-peer exploration movement, ClientReplicator3D Hermite/SLERP interpolation & WorldClock sync;
 *   3. Shop purchase, P2P item transfer, duplicate commandId replay protection & 4-way concurrent
 *      ground loot pickup race (strict asset & item count conservation, 0 duplicates, 0 double-charges);
 *   4. 4-player turn-based co-op combat (CombatService) advancing shared QuestService stage;
 *   5. Forced TCP socket drop on Client #3 -> offline quest turn-in & reward settlement -> Client #3
 *      reconnect & catch-up recovery -> 100% byte-identical SHA-256 state hash across all 4 processes.
 */

import { fork } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startLocalRelayServer } from './local-relay-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKER_SCRIPT_PATH = path.join(__dirname, 'peer-worker-entry.mjs');

function parseCliArgs(argv = process.argv.slice(2)) {
  const opts = {
    clients: 4,
    latencyMs: 100,
    loss: 0.02,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--clients' && argv[i + 1] !== undefined) {
      opts.clients = Math.max(2, Math.min(4, Number(argv[i + 1]) || 4));
      i += 1;
    } else if (arg === '--latency-ms' && argv[i + 1] !== undefined) {
      opts.latencyMs = Math.max(0, Number(argv[i + 1]) || 0);
      i += 1;
    } else if (arg === '--loss' && argv[i + 1] !== undefined) {
      opts.loss = Math.max(0, Math.min(0.5, Number(argv[i + 1]) || 0));
      i += 1;
    } else if (arg === '--json') {
      opts.json = true;
    }
  }
  return opts;
}

function createWorkerRpcHandle(child, label) {
  let seq = 1;
  const pending = new Map();

  child.on('message', (msg) => {
    if (!msg || typeof msg !== 'object' || !msg.reqId) return;
    const entry = pending.get(msg.reqId);
    if (!entry) return;
    pending.delete(msg.reqId);
    clearTimeout(entry.timer);
    if (msg.ok === false && msg.error) {
      entry.reject(new Error(`[${label} pid=${child.pid}] ${msg.error}`));
    } else {
      entry.resolve(msg);
    }
  });

  child.on('exit', (code) => {
    for (const [reqId, entry] of pending.entries()) {
      pending.delete(reqId);
      clearTimeout(entry.timer);
      entry.reject(new Error(`[${label}] exited prematurely with code ${String(code)}`));
    }
  });

  return {
    label,
    child,
    get pid() {
      return child.pid;
    },
    call(action, payload = {}, timeoutMs = 15000) {
      const reqId = `${label}_${seq++}`;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(reqId);
          reject(new Error(`[${label} pid=${child.pid}] RPC "${action}" timed out after ${timeoutMs}ms`));
        }, timeoutMs);
        pending.set(reqId, { resolve, reject, timer });
        child.send({ reqId, action, ...payload });
      });
    },
  };
}

export async function runFourClientScenario(rawOptions = {}) {
  const clientCount = Math.max(2, Math.min(4, Number(rawOptions.clients ?? 4)));
  const latencyMs = Math.max(0, Number(rawOptions.latencyMs ?? 100));
  const packetLossRate = Math.max(0, Math.min(0.5, Number(rawOptions.loss ?? 0.02)));
  const roomId = String(rawOptions.roomId || 'CINDER-NET-4P');

  const relay = await startLocalRelayServer({ port: 0 });
  const workers = [];

  try {
    // 1. Fork 4 genuinely separate OS Node.js child processes
    const peerSpecs = [];
    for (let idx = 1; idx <= clientCount; idx += 1) {
      const isHost = idx === 1;
      const peerId = `peer_${idx}`;
      const actorId = `hero_${idx}`;
      const child = fork(WORKER_SCRIPT_PATH, [], {
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
        env: { ...process.env, NODE_NO_WARNINGS: '1' },
      });
      const handle = createWorkerRpcHandle(child, peerId);
      workers.push(handle);
      peerSpecs.push({
        idx,
        peerId,
        actorId,
        role: isHost ? 'host' : 'client',
        displayName: isHost ? '队长艾莉亚' : `同伴_${idx}`,
        initialGoldGp: 100,
        initialItems: [{ id: `ration_pack_${idx}`, quantity: 2 }],
        initialPosition: { x: (idx - 1) * 2.0, y: 0, z: 0 },
      });
    }

    const pids = workers.map((w) => w.pid);
    const uniquePids = new Set(pids);
    if (uniquePids.size !== clientCount || uniquePids.has(process.pid)) {
      throw new Error(`Expected ${clientCount} distinct child OS PIDs separate from parent ${process.pid}, got ${JSON.stringify(pids)}`);
    }

    // Initialize runtimes inside all 4 child processes and assert strict DISCONNECTED & 0 fake peers
    const initReports = await Promise.all(
      workers.map((w, i) =>
        w.call('init_runtime', {
          ...peerSpecs[i],
          endpointUrl: relay.endpointUrl,
          latencyMs,
          jitterMs: Math.min(10, Math.round(latencyMs * 0.08)),
          packetLossRate,
          seed: `wp0508_worker_${i + 1}`,
        })
      )
    );

    for (const rep of initReports) {
      if (
        rep.preConnectSnapshot.state !== 'DISCONNECTED' ||
        rep.preConnectSnapshot.phase !== 'disconnected' ||
        rep.preConnectSnapshot.role !== 'offline' ||
        rep.preConnectSnapshot.peersCount !== 0
      ) {
        throw new Error(`Pre-connect honesty violation: ${JSON.stringify(rep.preConnectSnapshot)}`);
      }
    }

    // Act 1: Real Challenge-Response Handshake & 4-Peer Room Join
    const hostWorker = workers[0];
    await hostWorker.call('connect_and_join', {
      ...peerSpecs[0],
      roomId,
      endpointUrl: relay.endpointUrl,
    });

    await Promise.all(
      workers.slice(1).map((w, idx) =>
        w.call('connect_and_join', {
          ...peerSpecs[idx + 1],
          roomId,
          hostPeerId: peerSpecs[0].peerId,
          endpointUrl: relay.endpointUrl,
        })
      )
    );

    const peerCountChecks = await Promise.all(
      workers.map((w) => w.call('wait_for_peer_count', { expectedConnectedPeers: clientCount }))
    );
    for (const chk of peerCountChecks) {
      if (!chk.ok || chk.peers.length !== clientCount) {
        throw new Error(`Peer roster mismatch after handshake: ${JSON.stringify(chk)}`);
      }
    }

    // Act 2: Synchronized 4-Peer Exploration Movement, Replicator3D Interpolation & WorldClock Advance
    await Promise.all(
      workers.map((w, i) =>
        w.call('submit_command', {
          commandType: 'player/move',
          payload: {
            position: { x: (i - 1) * 2.5 + 3.0, y: 0, z: 4.0 + i * 0.5 },
            yawRad: 0.35 * i,
            animState: 'walk_stride',
          },
        })
      )
    );

    const clockRes = await hostWorker.call('submit_command', {
      commandType: 'time/advance',
      payload: { seconds: 180, reason: 'exploration' },
    });
    if (!clockRes.result?.ok) {
      throw new Error(`Failed to advance authoritative WorldClock: ${JSON.stringify(clockRes)}`);
    }

    const replicatorSamples = await Promise.all(
      workers.map((w) => w.call('sample_replicator', { dtSec: 1 / 30 }))
    );
    for (const sample of replicatorSamples) {
      if (sample.remotePeerCount !== clientCount - 1) {
        throw new Error(`Expected ${clientCount - 1} interpolated remote peers, got ${sample.remotePeerCount}`);
      }
    }

    // Act 3: Shop Purchase, Idempotent Replay Protection, P2P Trade & 4-Way Concurrent Ground Loot Pickup Race
    await hostWorker.call('submit_command', {
      commandType: 'economy/seed_merchant',
      payload: {
        merchantId: 'merchant_cinder_quartermaster',
        initialGoldGp: 500,
        items: [{ id: 'healing_draught', quantity: 4 }],
      },
    });

    await hostWorker.call('submit_command', {
      commandType: 'world/spawn_loot',
      payload: {
        dropId: 'drop_sunfire_blade_01',
        itemId: 'sunfire_longsword',
        quantity: 1,
        position: { x: 4.0, y: 0, z: 5.0 },
      },
    });

    // Client #2 buys 2 healing_draughts for 40 GP, then replays the EXACT same commandId to verify zero double-charge
    const buyCmdId = 'cmd_client2_buy_draught_idempotent_01';
    const buyFirst = await workers[1].call('submit_command', {
      commandType: 'economy/trade',
      payload: {
        buyerId: 'hero_2',
        sellerId: 'merchant_cinder_quartermaster',
        items: [{ id: 'healing_draught', quantity: 2 }],
        totalPriceGp: 40,
      },
      options: { commandId: buyCmdId },
    });
    if (!buyFirst.result?.ok) {
      throw new Error(`Shop trade failed: ${JSON.stringify(buyFirst)}`);
    }

    const buyReplay = await workers[1].call('submit_command', {
      commandType: 'economy/trade',
      payload: {
        buyerId: 'hero_2',
        sellerId: 'merchant_cinder_quartermaster',
        items: [{ id: 'healing_draught', quantity: 2 }],
        totalPriceGp: 40,
      },
      options: { commandId: buyCmdId },
    });
    if (!buyReplay.result?.ok || buyReplay.result?.idempotentReplay !== true) {
      throw new Error(`Expected duplicate trade commandId to return idempotentReplay=true: ${JSON.stringify(buyReplay)}`);
    }

    // Client #2 transfers 1 healing_draught to Client #4 (or Client #1 if 2-client run)
    const transferRecipient = clientCount >= 4 ? 'hero_4' : 'hero_1';
    const xferRes = await workers[1].call('submit_command', {
      commandType: 'inventory/transfer',
      payload: {
        fromActorId: 'hero_2',
        toActorId: transferRecipient,
        items: [{ id: 'healing_draught', quantity: 1 }],
      },
    });
    if (!xferRes.result?.ok) {
      throw new Error(`P2P inventory transfer failed: ${JSON.stringify(xferRes)}`);
    }

    // All 4 processes concurrently race to pick up the SINGLE ground drop 'drop_sunfire_blade_01'!
    const pickupRaceOutcomes = await Promise.all(
      workers.map((w, i) =>
        w.call('submit_command', {
          commandType: 'world/pickup_loot',
          payload: { dropId: 'drop_sunfire_blade_01' },
          options: { commandId: `cmd_race_pickup_peer_${i + 1}` },
        })
      )
    );
    const pickupWinners = pickupRaceOutcomes.filter((r) => r.result?.ok === true);
    const pickupLosers = pickupRaceOutcomes.filter(
      (r) => r.result?.ok === false && r.result?.code === 'ALREADY_OCCUPIED'
    );
    if (pickupWinners.length !== 1 || pickupLosers.length !== clientCount - 1) {
      throw new Error(
        `Concurrent loot pickup race must produce strictly 1 winner and ${clientCount - 1} ALREADY_OCCUPIED losers; got winners=${pickupWinners.length}, losers=${pickupLosers.length}`
      );
    }

    // Act 4: Shared Party Quest & 4-Player Turn-Based Co-op Combat (CombatService -> QuestService)
    const sharedQuestDef = {
      id: 'quest_ash_beacon_purge',
      title: '肃清灰烬烽火台劫掠者',
      stages: [
        {
          id: 'stage_slay_raiders',
          title: '击败两名灰烬劫掠者',
          nextStageId: 'stage_light_beacon',
          objectives: [
            {
              id: 'obj_kill_ash_raiders',
              type: 'kill',
              targetId: 'ash_raider',
              requiredCount: 2,
              description: '合力击败灰烬劫掠者小队',
            },
          ],
        },
        {
          id: 'stage_light_beacon',
          title: '点燃灰烬烽火台信标',
          nextStageId: null,
          objectives: [
            {
              id: 'obj_interact_cinder_beacon',
              type: 'interact',
              targetId: 'prop_cinder_beacon',
              requiredCount: 1,
              description: '激活烽火台古老火盆',
            },
          ],
        },
      ],
      rewards: {
        goldGp: 120,
        xp: 250,
        items: [{ id: 'cinder_crest_token', quantity: 1 }],
        worldFlags: ['ash_beacon_restored'],
      },
    };

    const qAccept = await hostWorker.call('submit_command', {
      commandType: 'quest/accept',
      payload: {
        questId: sharedQuestDef.id,
        questDefinition: sharedQuestDef,
      },
    });
    if (!qAccept.result?.ok) {
      throw new Error(`Failed to accept shared quest: ${JSON.stringify(qAccept)}`);
    }

    const combatStart = await hostWorker.call('submit_command', {
      commandType: 'combat/start',
      payload: {
        encounterId: 'enc_ash_beacon_01',
        enemies: [
          {
            id: 'enemy_raider_1',
            name: '灰烬劫掠者甲',
            archetypeId: 'ash_raider',
            hp: 8,
            maxHp: 8,
            ac: 10,
            position: { x: 4.5, y: 0, z: 7.0 },
          },
          {
            id: 'enemy_raider_2',
            name: '灰烬劫掠者乙',
            archetypeId: 'ash_raider',
            hp: 8,
            maxHp: 8,
            ac: 10,
            position: { x: 6.5, y: 0, z: 7.0 },
          },
        ],
      },
    });
    if (!combatStart.result?.ok) {
      throw new Error(`Failed to start co-op combat: ${JSON.stringify(combatStart)}`);
    }

    // Drive turn-based combat rounds across the respective active player processes until victory
    const workerByActorId = new Map(peerSpecs.map((spec, idx) => [spec.actorId, workers[idx]]));
    let combatState = combatStart.result.data;
    let turnGuard = 0;

    while (combatState?.inCombat && turnGuard < 16) {
      turnGuard += 1;
      const activeActorId = combatState.activeCombatantId;
      const activeWorker = workerByActorId.get(activeActorId) || hostWorker;

      // Pick first living enemy
      const livingEnemies = Object.values(combatState.combatants || {}).filter(
        (u) => u.team === 'enemy' && u.hp > 0
      );
      if (livingEnemies.length === 0) break;
      const targetEnemy = livingEnemies[0];

      // Tactical 1.5m step toward enemy
      const actorCombatant = combatState.combatants[activeActorId];
      if (actorCombatant) {
        const dx = targetEnemy.position.x - actorCombatant.position.x;
        const dz = targetEnemy.position.z - actorCombatant.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 2.0) {
          await activeWorker.call('submit_command', {
            commandType: 'combat/move',
            payload: {
              actorId: activeActorId,
              targetPos: {
                x: actorCombatant.position.x + (dx / dist) * 1.5,
                y: 0,
                z: actorCombatant.position.z + (dz / dist) * 1.5,
              },
            },
          });
        }
      }

      // Guaranteed auto-hit arcane volley (magic_missile) from active player process
      const actOut = await activeWorker.call('submit_command', {
        commandType: 'combat/action',
        payload: {
          actorId: activeActorId,
          actionId: 'magic_missile',
          targetId: targetEnemy.id,
        },
      });
      if (!actOut.result?.ok) {
        throw new Error(`Combat action failed on ${activeActorId}: ${JSON.stringify(actOut)}`);
      }
      combatState = actOut.result.data.combat;
      if (!combatState.inCombat) break;

      const endOut = await activeWorker.call('submit_command', {
        commandType: 'combat/end_turn',
        payload: { actorId: activeActorId },
      });
      if (!endOut.result?.ok) {
        throw new Error(`Combat end_turn failed on ${activeActorId}: ${JSON.stringify(endOut)}`);
      }
      combatState = endOut.result.data;
    }

    if (combatState?.inCombat) {
      throw new Error('Co-op combat did not conclude within expected turn budget');
    }

    // Verify combat defeat automatically advanced QuestService to stage_light_beacon
    const postCombatHostReport = await hostWorker.call('get_state_report');
    const postCombatQuest = postCombatHostReport.summary.quests.quest_ash_beacon_purge;
    if (!postCombatQuest || postCombatQuest.currentStageId !== 'stage_light_beacon') {
      throw new Error(
        `Expected quest_ash_beacon_purge to advance to stage_light_beacon after combat, got ${JSON.stringify(postCombatQuest)}`
      );
    }

    // Act 5: Forced TCP Socket Severance on Client #3 -> Offline Quest Event & Reward Claim -> Reconnect & 100% Convergence
    const disconnectedWorkerIdx = clientCount >= 3 ? 2 : 1; // Client #3 (peer_3) in 4-client mode
    const disconnectedPeerId = peerSpecs[disconnectedWorkerIdx].peerId;
    const disconnectedWorker = workers[disconnectedWorkerIdx];

    // Sever Client #3's TCP socket AND block reconnect temporarily so Client #3 genuinely misses live revisions
    const dropped = relay.forceDisconnectPeer(disconnectedPeerId, true);
    if (!dropped) {
      throw new Error(`Relay failed to force-drop ${disconnectedPeerId}`);
    }

    const enteredReconnecting = await disconnectedWorker.call('wait_for_state', {
      states: ['RECONNECTING'],
      timeoutMs: 4000,
    });
    if (!enteredReconnecting.ok) {
      throw new Error(`Expected ${disconnectedPeerId} to enter RECONNECTING after socket drop, got ${enteredReconnecting.state}`);
    }

    // While Client #3 is offline, Host & remaining peers advance WorldClock, activate Cinder Beacon, and turn in quest!
    await hostWorker.call('submit_command', {
      commandType: 'time/advance',
      payload: { seconds: 300, reason: 'exploration' },
    });

    const survivingClient = workers[1 === disconnectedWorkerIdx ? 0 : 1];
    const beaconEvt = await survivingClient.call('submit_command', {
      commandType: 'quest/event',
      payload: {
        eventType: 'interact',
        eventId: 'evt_light_cinder_beacon_01',
        eventPayload: { targetId: 'prop_cinder_beacon' },
      },
    });
    if (!beaconEvt.result?.ok) {
      throw new Error(`Offline-window quest event failed: ${JSON.stringify(beaconEvt)}`);
    }

    const turnInCmdId = 'cmd_party_turnin_ash_beacon_01';
    const turnInRes = await hostWorker.call('submit_command', {
      commandType: 'quest/turn_in',
      payload: {
        questId: 'quest_ash_beacon_purge',
        recipientActorId: 'hero_1',
      },
      options: { commandId: turnInCmdId },
    });
    if (!turnInRes.result?.ok) {
      throw new Error(`Quest turn-in failed: ${JSON.stringify(turnInRes)}`);
    }

    // Unblock Client #3 at the relay so its TransportLayer + HostAuthoritativeSession reconnect and recover missed state!
    relay.setBlockPeer(disconnectedPeerId, false);

    const reconnectedOk = await disconnectedWorker.call('wait_for_state', {
      states: ['CONNECTED'],
      timeoutMs: 10000,
    });
    if (!reconnectedOk.ok) {
      throw new Error(`Expected ${disconnectedPeerId} to return to CONNECTED after reconnect recovery`);
    }

    const targetHostReport = await hostWorker.call('get_state_report');
    const targetRevision = targetHostReport.serverRevision;
    const targetHash = targetHostReport.stateHash;

    // Wait for ALL 4 independent OS processes (including reconnected Client #3) to converge to targetRevision & targetHash
    const convergenceChecks = await Promise.all(
      workers.map((w) =>
        w.call('wait_for_min_revision', {
          minRevision: targetRevision,
          expectedStateHash: targetHash,
          timeoutMs: 12000,
        })
      )
    );
    for (let i = 0; i < convergenceChecks.length; i += 1) {
      if (!convergenceChecks[i].ok) {
        throw new Error(
          `Worker peer_${i + 1} failed to converge to revision ${targetRevision} / hash ${targetHash}: ${JSON.stringify(convergenceChecks[i])}`
        );
      }
    }

    const finalReports = await Promise.all(workers.map((w) => w.call('get_state_report')));
    const referenceHash = finalReports[0].stateHash;
    const referenceSummaryJson = JSON.stringify(finalReports[0].summary);

    for (let i = 1; i < finalReports.length; i += 1) {
      if (finalReports[i].state !== 'CONNECTED') {
        throw new Error(`Worker peer_${i + 1} final state is ${finalReports[i].state}, expected CONNECTED`);
      }
      if (finalReports[i].stateHash !== referenceHash) {
        throw new Error(
          `State hash mismatch between Host (${referenceHash}) and peer_${i + 1} (${finalReports[i].stateHash})`
        );
      }
      if (JSON.stringify(finalReports[i].summary) !== referenceSummaryJson) {
        throw new Error(`Authoritative state summary mismatch on peer_${i + 1}`);
      }
    }

    // Verify exact conservation of gold (cp) and unique items across the entire world
    const finalSummary = finalReports[0].summary;
    const expectedTotalCp = (clientCount * 100 + 500 + 120) * 100; // 4 players * 100gp + merchant 500gp + 120gp quest reward
    const actualTotalCp = Object.values(finalSummary.balancesCpByActor).reduce((a, b) => a + b, 0);
    if (actualTotalCp !== expectedTotalCp) {
      throw new Error(`Currency conservation failure: expected ${expectedTotalCp} cp, measured ${actualTotalCp} cp`);
    }

    let totalSunfireSwords = 0;
    let totalHealingDraughts = 0;
    let totalCrestTokens = 0;
    for (const items of Object.values(finalSummary.inventoriesByActor)) {
      for (const it of items) {
        if (it.id === 'sunfire_longsword') totalSunfireSwords += it.quantity;
        if (it.id === 'healing_draught') totalHealingDraughts += it.quantity;
        if (it.id === 'cinder_crest_token') totalCrestTokens += it.quantity;
      }
    }
    if (totalSunfireSwords !== 1 || totalHealingDraughts !== 4 || totalCrestTokens !== 1) {
      throw new Error(
        `Item conservation failure: sunfire_longsword=${totalSunfireSwords} (exp 1), healing_draught=${totalHealingDraughts} (exp 4), cinder_crest_token=${totalCrestTokens} (exp 1)`
      );
    }

    const relayStats = relay.getStats();

    // Cleanly dispose all 4 child runtimes & exit child processes
    await Promise.all(workers.map((w) => w.call('dispose_and_exit')));
    await Promise.all(
      workers.map(
        (w) =>
          new Promise((resolve) => {
            if (w.child.exitCode !== null) {
              resolve();
            } else {
              w.child.once('exit', () => resolve());
            }
          })
      )
    );
    workers.length = 0;
    await relay.close();

    return {
      ok: true,
      clients: clientCount,
      latencyMs,
      packetLossRate,
      parentPid: process.pid,
      workerPids: pids,
      convergedRevision: finalSummary.serverRevision,
      convergedStateHash: referenceHash,
      worldClockSeconds: finalSummary.worldClockSeconds,
      balancesCpByActor: finalSummary.balancesCpByActor,
      questStatus: finalSummary.quests.quest_ash_beacon_purge?.status,
      lootWinnerActorId: finalSummary.lootDrops.drop_sunfire_blade_01?.claimedByActorId,
      reconnectedPeerId: disconnectedPeerId,
      reconnectedPeerReconnectCount: finalReports[disconnectedWorkerIdx].transportTelemetry.reconnectCount,
      totalSimulatedDrops: finalReports.reduce(
        (acc, r) => acc + (r.transportTelemetry.packetsDroppedOutboundSimulated || 0),
        0
      ),
      totalRetransmissions: finalReports.reduce(
        (acc, r) => acc + (r.transportTelemetry.packetsRetransmitted || 0),
        0
      ),
      relayStats,
    };
  } finally {
    for (const w of workers) {
      try {
        if (w.child.exitCode === null) {
          w.child.kill('SIGKILL');
        }
      } catch (_e) {
        // Ignore cleanup kill error
      }
    }
    await relay.close().catch(() => {});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cli = parseCliArgs();
  runFourClientScenario(cli)
    .then((report) => {
      if (cli.json) {
        process.stdout.write(`${JSON.stringify(report)}\n`);
      } else {
        process.stdout.write(
          [
            `[four-client] PASS (${report.clients} independent OS processes: PIDs=${report.workerPids.join(',')})`,
            `  latencyMs=${report.latencyMs}ms loss=${report.packetLossRate} simulatedDrops=${report.totalSimulatedDrops} retransmits=${report.totalRetransmissions}`,
            `  worldClockSeconds=${report.worldClockSeconds}s questStatus=${report.questStatus} lootWinner=${report.lootWinnerActorId}`,
            `  reconnectedPeer=${report.reconnectedPeerId} (reconnects=${report.reconnectedPeerReconnectCount})`,
            `  convergedRevision=${report.convergedRevision} convergedStateHash=${report.convergedStateHash}`,
          ].join('\n') + '\n'
        );
      }
      process.exit(0);
    })
    .catch((err) => {
      process.stderr.write(`[four-client] FAIL: ${err instanceof Error ? err.stack || err.message : String(err)}\n`);
      process.exit(1);
    });
}
