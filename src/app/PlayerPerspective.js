import { createPlayableAvatar } from '../avatar/PlayableAvatarRig.js';
import { WearableMounts } from '../avatar/WearableMounts.js';
import { AVATAR_ACTIONS } from '../avatar/AvatarActions.js';
import { createFirstPersonView } from '../avatar/FirstPersonViewmodel.js';
import { createExpressionBinding } from '../avatar/ExpressionBinding.js';
import { RENDER_DOMAINS, getObjectRenderDomain } from '../engine/hybrid/RenderDomainPolicy.js';
import { PLAYABLE_17_RACE_IDS } from '../physics/GarmentFitResolver.js';
import { PerspectiveRigController } from '../controllers/PerspectiveRigController.js';

const VALID_EXPRESSION_SLOTS = new Set(['brow', 'eyelid', 'mouth']);
const HURT_HOLD_SEC = 0.65;
const LOW_HP_INJURED_RATIO = 0.5;
const TALK_CLIPS = new Set(['talk', 'talking', 'speak', 'speaking', 'call']);
const HURT_CLIPS = new Set(['dead', 'death', 'hit_flinch', 'stagger', 'flinch']);
const ANGRY_CLIPS = new Set([
  'attack', 'roar', 'slash_l', 'slash_r', 'sweep', 'slam', 'jab', 'lunge', 'leap', 'push', 'stomp',
]);
const FOCUSED_CLIPS = new Set([
  'cast', 'special', 'spellcast', 'guard', 'parry', 'defense', 'block',
  'prowl', 'crouch', 'dodge', 'backstep', 'raise_arms', 'raiseArms', 'swim', 'climb',
]);

function readWorldPorts(game) {
  if (!game || typeof game !== 'object') return null;
  const wpDesc = Object.getOwnPropertyDescriptor(game, 'worldPorts');
  if (!wpDesc || !wpDesc.enumerable || 'get' in wpDesc || 'set' in wpDesc) return null;
  const wp = wpDesc.value;
  return wp && typeof wp === 'object' ? wp : null;
}

function isAvatarExpressionsEnabled(game) {
  const wp = readWorldPorts(game);
  if (!wp) return false;
  const desc = Object.getOwnPropertyDescriptor(wp, 'avatarExpressions');
  if (!desc || !desc.enumerable || 'get' in desc || 'set' in desc) return false;
  return desc.value === true;
}

function isObject3DNode(node) {
  return Boolean(
    node &&
      typeof node === 'object' &&
      node.isObject3D === true &&
      typeof node.add === 'function' &&
      typeof node.remove === 'function' &&
      Array.isArray(node.children)
  );
}

function isDescendantOf(node, ancestor, maxDepth = 64) {
  if (!isObject3DNode(node) || !isObject3DNode(ancestor)) return false;
  let cur = node;
  for (let depth = 0; cur && depth <= maxDepth; depth += 1) {
    if (cur === ancestor) return true;
    cur = cur.parent || null;
  }
  return false;
}

function hasVisibleChainBelow(node, root, maxDepth = 64) {
  if (!isObject3DNode(node) || !isObject3DNode(root)) return false;
  let cur = node;
  for (let depth = 0; cur && cur !== root && depth <= maxDepth; depth += 1) {
    if (cur.visible === false) return false;
    cur = cur.parent || null;
  }
  return cur === root;
}

function hasVisibleHeadSurface(head) {
  if (!isObject3DNode(head)) return false;
  for (let i = 0; i < head.children.length; i += 1) {
    const child = head.children[i];
    if (!child || typeof child !== 'object') continue;
    if (child.isMesh && child.userData?.bodyRegionId === 'HEAD') {
      return child.visible !== false;
    }
  }
  return false;
}

function hasVisibleFacialMesh(root) {
  if (!isObject3DNode(root) || root.visible === false) return false;
  const stack = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node || typeof node !== 'object' || node.visible === false) continue;
    if (node.isMesh && (!node.layers || node.layers.mask !== 0)) {
      return true;
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) {
        stack.push(node.children[i]);
      }
    }
  }
  return false;
}

function hasNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function resolveEquippedSlotMask(items) {
  let mask = null;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const raw =
      item?.garmentMeta?.hybridRenderHints?.expressionSlotMask ??
      item?.hybridRenderHints?.expressionSlotMask;
    if (!Array.isArray(raw)) continue;
    const next = [];
    let valid = true;
    for (let j = 0; j < raw.length; j += 1) {
      if (typeof raw[j] !== 'string') { valid = false; break; }
      const slot = raw[j].trim().toLowerCase();
      if (!VALID_EXPRESSION_SLOTS.has(slot)) { valid = false; break; }
      if (!next.includes(slot)) next.push(slot);
    }
    if (!valid) continue;
    mask = mask === null ? next : mask.filter((slot) => next.includes(slot));
  }
  return mask;
}

function deterministicSeed(actorId) {
  const text = typeof actorId === 'string' ? actorId : 'player';
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Keep the authored model in third person until a compatible outfit is available.
// The scene entity, picking ID, movement and combat body never change ownership.
export class PlayerPerspective {
  constructor(game,entity,lookup) {
    this.game=game;
    this.entity=entity;
    this.lookup=lookup;
    const u=entity.unit,r=game.renderer3d,cc=r.cameraController;
    const raceId=[u.raceId,u.originId].find(id=>PLAYABLE_17_RACE_IDS.includes(id));
    const channels=game.worldDirector?.packWorldHydrator?.assetRuntime?.materials;
    this.ownsChannels=!channels;
    const avatar=createPlayableAvatar({actorId:u.id,raceId,heightScale:u.heightScale,bodyBuildId:u.bodyBuildId,channels});
    this.avatar=avatar;
    this._avatarRoot=avatar.root;
    this.mounts=new WearableMounts({avatar});
    this.view=createFirstPersonView(avatar);
    this.original=Array.isArray(entity?.mesh?.children)
      ? entity.mesh.children.filter(n=>n!==entity.ringMesh)
      : [];
    this.hidden=new Map();
    if (isObject3DNode(entity?.mesh)) entity.mesh.add(avatar.root);
    avatar.root.visible=false;
    // The ordinary orbit already clamps pitch. Map that full travel onto the
    // eye's up/down range, leaving the underlying orbit and its profile intact.
    const orbit={getState:()=>{
      const u=this.rig?.progress ?? 0;
      const pitch=cc.currentPitch;
      const t=(pitch-cc.minPitch)/Math.max(0.01,cc.maxPitch-cc.minPitch);
      return {yaw:cc.currentYaw,pitch:pitch*(1-u)+(t-0.5)*2.65*u,
        distance:cc.currentDistance,target:cc.currentTarget};
    }};
    const wp=readWorldPorts(game);
    const raycastDesc=wp?Object.getOwnPropertyDescriptor(wp,'raycast'):null;
    const raycast=
      raycastDesc && !('get' in raycastDesc) && !('set' in raycastDesc) && typeof raycastDesc.value==='function'
        ? raycastDesc.value
        : (()=>null);
    this.rig=new PerspectiveRigController({orbit,camera:r.camera,view:this.view,
      sweep:(from,to)=>cc.resolveCameraCollision?.(from,to) ?? null,
      raycast});
    this._disposed=false;
    this.expressionBinding=null;
    this.expressionDisabledReason=null;
    this._expressionSlotMask=null;
    this._expressionPrepareRequested=false;
    this._expressionGeneration=0;
    this._mountedExpressionRoot=null;
    this._mountedExpressionGen=null;
    this._headRef=null;
    this._lastExprState=null;
    this._lastExprIntensity=null;
    this._lastHp=Number.isFinite(u?.hp)?u.hp:null;
    this._hurtHoldSec=0;
    this._unitRef=null;
    this._unitId=undefined;
    this._unitRaceId=undefined;
    this._unitSubraceId=undefined;
    this._exprFrameOpts={
      visible:false,
      firstPerson:false,
      occluded:false,
      cameraDistanceM:0,
      preserveOriginalEyes:true,
      slotMask:null,
    };
    this._onAvatarDispose=()=>{
      if (this._disposed) return;
      this._disposed=true;
      const root=this.avatar?.root ?? this._avatarRoot;
      root?.removeEventListener?.('avatar-dispose',this._onAvatarDispose);
      this._disposeExpressionBinding('avatar_disposed');
      this.releaseCamera();
      this.show(false);
      this.rig?.dispose?.();
      this._avatarRoot=null;
    };
    avatar.root.addEventListener('avatar-dispose',this._onAvatarDispose);
    this._ensureExpressionBinding();
    this.syncOutfit();
  }

  syncOutfit() {
    if (this._disposed || !this.mounts || this.mounts.disposed) return;
    const svc=this.game?.equipmentService;
    const rev=svc?.getRevision() ?? 0;
    if (this.revision===rev) return;
    this.revision=rev;
    const actorId=this.avatar.actorId;
    const ids=Object.values(svc?.getEquippedSlots(actorId) ?? {}).filter(Boolean);
    const items=ids.map(id=>this.lookup?.(id)).filter(Boolean);
    const result=this.mounts.replace(items);
    if (!result.ok) {
      this.game.hud?.showRegionBanner('穿戴外观未更新',result.reasonZh);
      return;
    }
    this.worn=items.length>0;
    this._expressionSlotMask=resolveEquippedSlotMask(items);
    this._exprFrameOpts.slotMask=this._expressionSlotMask;
    if (isObject3DNode(this.avatar?.root)) {
      this.avatar.root.traverse(n=>{n.userData.entity=this.entity;});
    }
  }

  _hasAttachedRoot() {
    const mesh=this.entity?.mesh;
    const root=this.avatar?.root;
    return isObject3DNode(mesh) && isObject3DNode(root) && root.parent===mesh;
  }

  _resolveAttachedHead() {
    const root=this.avatar?.root;
    if (!isObject3DNode(root)) return {head:null,reason:'missing_root'};
    const head=this.avatar?.bones?.head;
    if (head===undefined || head===null) return {head:null,reason:'missing_head'};
    if (!isObject3DNode(head)) return {head:null,reason:'invalid_head'};
    if (!isDescendantOf(head,root)) return {head:null,reason:'detached_head'};
    return {head,reason:null};
  }

  _resolveMountedExpressionRoot(head, state) {
    if (!state || state.disposed || !state.ready) {
      this._mountedExpressionRoot=null;
      this._mountedExpressionGen=null;
      return null;
    }
    if (!isObject3DNode(head)) return null;
    if (this._mountedExpressionRoot && this._mountedExpressionGen===state.generation) {
      const cached=this._mountedExpressionRoot;
      if (
        cached.parent===head &&
        getObjectRenderDomain(cached)===RENDER_DOMAINS.FACIAL_EXPRESSION &&
        cached.userData?.boneId==='head' &&
        typeof cached.userData?.expressionBindingOwner==='symbol'
      ) {
        return cached;
      }
      return null;
    }
    let match=null;
    for (let i=0;i<head.children.length;i+=1) {
      const child=head.children[i];
      if (!isObject3DNode(child)) continue;
      if (getObjectRenderDomain(child)!==RENDER_DOMAINS.FACIAL_EXPRESSION) continue;
      if (child.userData?.boneId!=='head') continue;
      if (typeof child.userData?.expressionBindingOwner!=='symbol') continue;
      if (match) return null;
      match=child;
    }
    if (!match) return null;
    this._mountedExpressionRoot=match;
    this._mountedExpressionGen=state.generation;
    return match;
  }

  _hasVisibleMountedExpression(head, state) {
    if (!head || !state || state.disposed || !state.ready) return false;
    if (!hasVisibleChainBelow(head,this.avatar.root)) return false;
    if (!hasVisibleHeadSurface(head)) return false;
    const mountedRoot=this._resolveMountedExpressionRoot(head,state);
    if (!mountedRoot || mountedRoot.parent!==head) return false;
    return hasVisibleFacialMesh(mountedRoot);
  }

  _disposeExpressionBinding(reason = null) {
    this._expressionGeneration+=1;
    if (this.expressionBinding) {
      this.expressionBinding.dispose();
      this.expressionBinding=null;
    }
    this._mountedExpressionRoot=null;
    this._mountedExpressionGen=null;
    this._headRef=null;
    this.expressionDisabledReason=reason;
    this._expressionPrepareRequested=false;
    this._lastExprState=null;
    this._lastExprIntensity=null;
  }

  _ensureExpressionBinding() {
    if (this._disposed) return null;
    if (!isAvatarExpressionsEnabled(this.game)) {
      if (this.expressionBinding) this._disposeExpressionBinding('flag_disabled');
      else this.expressionDisabledReason='flag_disabled';
      return null;
    }
    if (!this._hasAttachedRoot()) {
      if (this.expressionBinding) this._disposeExpressionBinding('missing_root');
      else {
        this._mountedExpressionRoot=null;
        this._mountedExpressionGen=null;
        this._headRef=null;
        this.expressionDisabledReason='missing_root';
      }
      return null;
    }
    const {head,reason:headReason}=this._resolveAttachedHead();
    if (!head) {
      if (this.expressionBinding) this._disposeExpressionBinding(headReason);
      else {
        this._mountedExpressionRoot=null;
        this._mountedExpressionGen=null;
        this._headRef=null;
        this.expressionDisabledReason=headReason;
      }
      return null;
    }
    const u=this.entity?.unit;
    const rawRaceId=u?.raceId;
    const rawSubraceId=u?.subraceId;
    const unitChanged=
      u!==this._unitRef ||
      u?.id!==this._unitId ||
      rawRaceId!==this._unitRaceId ||
      rawSubraceId!==this._unitSubraceId;
    const headChanged=head!==this._headRef;
    if (unitChanged || headChanged) {
      this._disposeExpressionBinding(null);
      this._headRef=head;
      if (unitChanged) {
        this._unitRef=u ?? null;
        this._unitId=u?.id;
        this._unitRaceId=rawRaceId;
        this._unitSubraceId=rawSubraceId;
        this._lastHp=Number.isFinite(u?.hp)?u.hp:null;
        this._hurtHoldSec=0;
      }
    } else if (this.expressionBinding?.getState().disposed) {
      this._expressionGeneration+=1;
      this.expressionBinding=null;
      this._mountedExpressionRoot=null;
      this._mountedExpressionGen=null;
      this._expressionPrepareRequested=false;
      this._lastExprState=null;
      this._lastExprIntensity=null;
    }
    // Pass raw u.raceId / u.subraceId strictly; never let undefined fall back to
    // `human` via `avatar.bodyProfile.raceId`.
    if (!hasNonEmptyString(rawRaceId) && !hasNonEmptyString(rawSubraceId)) {
      this.expressionDisabledReason='missing_race_id';
      return null;
    }
    if (!this.expressionBinding) {
      const rawLoader=this.game?.worldDirector?.packWorldHydrator?.loader;
      const packLoader=
        rawLoader && typeof rawLoader==='object' && typeof rawLoader.loadPack==='function'
          ? rawLoader
          : undefined;
      this.expressionBinding=createExpressionBinding({
        avatar:this.avatar,
        head,
        raceId:rawRaceId,
        subraceId:rawSubraceId,
        packLoader,
        autoPrepare:false,
        visible:false,
        firstPerson:false,
        occluded:false,
        preserveOriginalEyes:true,
        slotMask:this._expressionSlotMask,
        initialExpression:'neutral',
        seed:deterministicSeed(u?.id ?? this.avatar.actorId),
      });
      this._mountedExpressionRoot=null;
      this._mountedExpressionGen=null;
      this.expressionDisabledReason=null;
      this._expressionPrepareRequested=false;
    }
    return this.expressionBinding;
  }

  _requestExpressionPrepare(binding) {
    this._expressionPrepareRequested=true;
    const gen=this._expressionGeneration;
    binding.prepare().then(
      (res)=>{
        if (this._disposed || gen!==this._expressionGeneration || this.expressionBinding!==binding) return;
        if (!res || res.stale) return;
        if (res.ok) {
          const {head}=this._resolveAttachedHead();
          if (head) this._resolveMountedExpressionRoot(head,binding.getState());
          this.expressionDisabledReason=null;
        } else {
          this._mountedExpressionRoot=null;
          this._mountedExpressionGen=null;
          this.expressionDisabledReason=typeof res.reason==='string'?res.reason:'expression_unavailable';
        }
      },
      ()=>{
        if (this._disposed || gen!==this._expressionGeneration || this.expressionBinding!==binding) return;
        this._mountedExpressionRoot=null;
        this._mountedExpressionGen=null;
        this.expressionDisabledReason='load_failed';
      }
    );
  }

  _trackDamage(safeDt) {
    if (this._hurtHoldSec>0) {
      this._hurtHoldSec=Math.max(0,this._hurtHoldSec-safeDt);
    }
    const hp=this.entity?.unit?.hp;
    if (typeof hp==='number' && Number.isFinite(hp)) {
      if (this._lastHp!==null && hp<this._lastHp) {
        this._hurtHoldSec=HURT_HOLD_SEC;
      }
      this._lastHp=hp;
    } else {
      this._lastHp=null;
    }
  }

  _resolveExpression(resolvedClip, rawClip) {
    const u=this.entity?.unit;
    const rawKey=typeof rawClip==='string'?rawClip.trim().toLowerCase():'';
    const hp=typeof u?.hp==='number' && Number.isFinite(u.hp)?u.hp:null;
    const maxHp=typeof u?.maxHp==='number' && Number.isFinite(u.maxHp) && u.maxHp>0?u.maxHp:null;
    const hpRatio=hp!==null && maxHp!==null?hp/maxHp:null;

    if ((hp!==null && hp<=0) || HURT_CLIPS.has(rawKey) || HURT_CLIPS.has(resolvedClip) || this._hurtHoldSec>0) {
      return ['injured',1.0];
    }
    if (
      TALK_CLIPS.has(rawKey) ||
      TALK_CLIPS.has(resolvedClip) ||
      this.entity?.isSpeaking===true ||
      this.entity?.isTalking===true ||
      u?.isSpeaking===true ||
      u?.isTalking===true ||
      this.game?.interactiveDialogueUi?._isOpen===true ||
      this.game?.hud?.state?.mode==='dialogue'
    ) {
      return ['talking',1.0];
    }
    if (ANGRY_CLIPS.has(rawKey) || ANGRY_CLIPS.has(resolvedClip) || resolvedClip.startsWith('attack_')) {
      return ['angry',0.9];
    }
    if (hpRatio!==null && hpRatio<=LOW_HP_INJURED_RATIO) {
      return ['injured',Math.min(1.0,0.55+(LOW_HP_INJURED_RATIO-hpRatio))];
    }
    if (FOCUSED_CLIPS.has(rawKey) || FOCUSED_CLIPS.has(resolvedClip)) {
      return ['focused',0.8];
    }
    if (resolvedClip==='run' || rawKey==='run') {
      return ['focused',0.55];
    }
    if (resolvedClip==='sleep' || rawKey==='sleep') {
      return ['tired',1.0];
    }
    return ['neutral',1.0];
  }

  _syncExpression(safeDt, resolvedClip, rawClip, distanceM, visible, firstPerson, headOccluded) {
    const binding=this.expressionBinding;
    if (!binding || this._disposed) return null;
    const occluded=Boolean(headOccluded);
    const state=binding.getState();
    const canDrive=Boolean(visible && !firstPerson && !occluded);
    const opts=this._exprFrameOpts;
    // Keep unworn bindings hidden until a mount is ready so late async replies
    // never reveal an un-sampled rig outside the regular update() tick.
    opts.visible=Boolean(canDrive && (this.worn || state.ready));
    opts.firstPerson=Boolean(firstPerson);
    opts.occluded=occluded;
    opts.cameraDistanceM=distanceM;
    opts.preserveOriginalEyes=true;
    opts.slotMask=this._expressionSlotMask;

    if (!canDrive) {
      binding.update(0,opts);
      return binding.getState();
    }

    const [exprState,intensity]=this._resolveExpression(resolvedClip,rawClip);
    if (exprState!==this._lastExprState || Math.abs(intensity-(this._lastExprIntensity ?? -1))>1e-4) {
      const res=binding.setExpression(exprState,intensity);
      if (res.ok) {
        this._lastExprState=res.expression;
        this._lastExprIntensity=res.intensity;
      }
    }

    if (!this._expressionPrepareRequested && state.status==='idle') {
      binding.update(0,opts);
      this._requestExpressionPrepare(binding);
      return binding.getState();
    }

    binding.update(state.ready ? safeDt : 0,opts);
    return binding.getState();
  }

  show(enabled) {
    const next=Boolean(enabled) && !this._disposed && this._hasAttachedRoot();
    if (this.avatar?.root) this.avatar.root.visible=next;
    else if (!next && this._avatarRoot) this._avatarRoot.visible=false;
    if (next) {
      for (const node of this.original) {
        if (!node || typeof node!=='object') continue;
        if (!this.hidden.has(node)) this.hidden.set(node,node.visible);
        node.visible=false;
      }
    } else {
      for (const [node,visible] of this.hidden) {
        if (node && typeof node==='object') node.visible=visible;
      }
      this.hidden.clear();
      if (this.expressionBinding && !this.expressionBinding.getState().disposed) {
        this._exprFrameOpts.visible=false;
        this.expressionBinding.update(0,this._exprFrameOpts);
      }
    }
  }

  update(dt,elapsed,timelines,blocked) {
    if (this._disposed) return;
    const safeDt=typeof dt==='number' && Number.isFinite(dt) && dt>0?Math.min(dt,0.1):0;
    const r=this.game?.renderer3d;
    this.syncOutfit();
    this._trackDamage(safeDt);
    if (!this._hasAttachedRoot()) {
      this.releaseCamera();
      this.show(false);
      if (this.avatar?.root && this.mounts && !this.mounts.disposed) {
        this.mounts.update(0,0,{visible:false});
      }
      this._disposeExpressionBinding(isAvatarExpressionsEnabled(this.game)?'missing_root':'flag_disabled');
      return;
    }
    const binding=this._ensureExpressionBinding();
    const {head}=this._resolveAttachedHead();
    const headOccluded=Boolean(
      this.mounts?.mask?.partitionVisibility?.HEAD===false ||
      !head ||
      !hasVisibleChainBelow(head,this.avatar.root) ||
      !hasVisibleHeadSurface(head)
    );
    if (
      blocked ||
      !r?.cameraController ||
      r.cameraController.inDialogue ||
      r.tacticalCombatCamera?.isActiveOrTransitioning?.()
    ) {
      this.releaseCamera();
      this.show(false);
      this.mounts.update(0,0,{visible:false});
      this._syncExpression(0,'idle','idle',0,false,false,headOccluded);
      return;
    }
    if (this.rig.first || this.rig.progress>0) r.perspectiveRig=this.rig;
    else this.releaseCamera();
    const ownsCamera=r.perspectiveRig===this.rig;
    const inFirstPerson=Boolean(
      this.rig.first || this.rig.showHands || this.rig.progress>0 || ownsCamera
    );
    const entityVisible=this.entity.mesh.visible!==false;
    const distance=ownsCamera?0:r.cameraController.currentDistance;
    const safeDistance=Number.isFinite(distance)?Math.max(0,distance):0;
    const t=timelines?.find(item=>item.actorId===this.entity.id);
    const clip=t?.clip ?? this.entity.animState;
    const resolvedClip=Object.hasOwn(AVATAR_ACTIONS,clip)?clip:'idle';
    const exprVisibleInput=Boolean(binding && entityVisible && !inFirstPerson && !headOccluded);
    const exprState=this._syncExpression(
      safeDt,
      resolvedClip,
      clip,
      safeDistance,
      exprVisibleInput,
      inFirstPerson,
      headOccluded
    );
    const expressionVisible=Boolean(
      exprVisibleInput &&
      isAvatarExpressionsEnabled(this.game) &&
      this._hasVisibleMountedExpression(head,exprState)
    );
    if (exprVisibleInput && exprState?.ready && !expressionVisible) {
      const mountedRoot=this._resolveMountedExpressionRoot(head,exprState);
      if (!mountedRoot || mountedRoot.parent!==head) {
        this.expressionDisabledReason='expression_detached';
      }
    } else if (expressionVisible) {
      this.expressionDisabledReason=null;
    }
    this.show(Boolean(ownsCamera || this.worn || expressionVisible));
    if (!this.avatar.root.visible) {
      this.mounts.update(0,0,{visible:false});
      return;
    }
    this.view.sample({clip:resolvedClip,elapsedMs:t?.elapsedMs ?? elapsed*1000});
    this.mounts.update(dt,safeDistance);
    if (this.ownsChannels) this.avatar.channels.update(elapsed,this.game.worldClock?.getHourOfDayFloat?.());
  }

  releaseCamera() {
    const r=this.game?.renderer3d;
    if (r && r.perspectiveRig===this.rig) {
      r.perspectiveRig=null;
      this.rig?.suspend?.();
    }
  }

  dispose() {
    if (this._disposed) return;
    this._disposed=true;
    const root=this.avatar?.root ?? this._avatarRoot;
    root?.removeEventListener?.('avatar-dispose',this._onAvatarDispose);
    if (this.avatar && !this.avatar.root && this._avatarRoot) {
      this.avatar.root=this._avatarRoot;
    }
    this._disposeExpressionBinding('disposed');
    this.releaseCamera();
    this.show(false);
    this.rig?.dispose?.();
    this.avatar?.dispose?.();
    this._avatarRoot=null;
  }
}
