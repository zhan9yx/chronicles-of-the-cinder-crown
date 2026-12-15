import { worldFrameInputs } from './WorldFrameInputs.js';

const phases = ['clock', 'simulation', 'quests', 'world', 'presentation'];

// _beginSessionFrame and tickSeedQuests are solo paths. In a room, local
// simulation needs an explicitly assigned host callback. A host with an
// existing stepAuthoritativeSimulation must also delegate its shared clock.
function plan(frame, owner = {}) {
  if (!owner || typeof owner !== 'object') return null;
  const proto = Object.getPrototypeOf(owner);
  if (proto !== Object.prototype && proto !== null) return null;
  const {sessionId, authority, paused, inTitle, underground, dtSec} = frame;
  const solo = authority === 'solo';
  const local = {clock:true, simulation:solo, quests:solo, world:solo};
  for (const [name, source] of Object.entries(owner)) {
    if (!Object.hasOwn(local, name) || (source !== 'local' && source !== 'network')) return null;
    local[name] = source === 'local';
  }

  const active = sessionId !== null && authority !== 'guest' && !paused && !inTitle && dtSec > 0;
  return {
    clock: active && local.clock,
    simulation: active && !underground && local.simulation,
    // Forward underground to tickSeedQuests for its existing deadline-only path.
    quests: active && local.quests,
    world: active && !underground && local.world,
    presentation: true,
  };
}

/**
 * The simulation callback owns the single _beginSessionFrame / scheduler.runFrame
 * entry. The world callback delegates to tickUnifiedWorld once, leaving its
 * variable step and threshold intact. Presentation only projects confirmed state.
 * Pass ownership alongside the eight frame fields, e.g.
 * run({...worldFrameInputs(snapshot), owner:{clock:'network'}}).
 */
export class FramePhases {
  #steps;
  #lastFrame = new Map();
  #running = false;

  constructor({steps}) {
    const callbacks = {...steps};
    if (Object.keys(callbacks).length !== phases.length)
      throw new TypeError('Expected exactly five frame steps');
    for (const name of phases) {
      const step = callbacks[name];
      if (typeof step !== 'function' || Object.prototype.toString.call(step) !== '[object Function]')
        throw new TypeError('Expected synchronous frame step ' + name);
    }
    this.#steps = callbacks;
  }

  run(input) {
    if (!this.#steps || this.#running) return {ran:[], skipped:[...phases]};
    this.#running = true;
    try {
      const frame = worldFrameInputs(input);
      if (frame.ok === false) return frame;
      const enabled = plan(frame, input.owner);
      if (!enabled) return {ok:false, reason:'invalid_owner'};
      const {sessionId, frameId} = frame;
      if (frameId <= (this.#lastFrame.get(sessionId) ?? -1))
        return {ran:[], skipped:[...phases]};

      // A throwing step can already have committed effects. Close the frame
      // before the first callback and resume only on a newer frame.
      this.#lastFrame.set(sessionId, frameId);
      const ran = [], skipped = [];
      for (const name of phases) {
        if (!this.#steps || !enabled[name]) {
          skipped.push(name);
          continue;
        }
        const step = this.#steps[name];
        const result = step(frame);
        if (typeof result?.then === 'function')
          throw new TypeError('Asynchronous frame result from ' + name);
        ran.push(name);
      }
      return {ran, skipped};
    } finally {
      this.#running = false;
    }
  }

  dispose() {
    this.#steps = null;
    this.#lastFrame.clear();
  }
}
