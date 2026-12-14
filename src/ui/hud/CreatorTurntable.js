import { ACESFilmicToneMapping, WebGLRenderer } from 'three';

// Own only the transparent viewport. The rule builder and the existing studio own
// the subject, camera framing and lights. The viewport survives wizard DOM swaps.
export class CreatorTurntable {
  constructor(rig) {
    this.rig = rig;
    this.frame = null;
    this.renderer = null;
    this.draw = this.draw.bind(this);
    this.resize = this.resize.bind(this);
    this.wake = this.wake.bind(this);
  }

  attach(host) {
    if (!host || typeof WebGL2RenderingContext === 'undefined') return false;
    if (!this.renderer) {
      const canvas = host.ownerDocument.createElement('canvas');
      const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});
      if (!context) return false;
      const renderer = this.renderer = new WebGLRenderer({canvas,context,alpha:true});
      renderer.setClearColor(0,0);
      renderer.toneMapping = ACESFilmicToneMapping;
      canvas.setAttribute('aria-label','行者转台');
      canvas.addEventListener('webglcontextrestored',this.wake);
      canvas.addEventListener('pointerdown',event => {
        canvas.setPointerCapture(event.pointerId);
        this.dragX = event.clientX;
      });
      canvas.addEventListener('pointermove',event => {
        if (!canvas.hasPointerCapture(event.pointerId)) return;
        this.rig.rotateByDragDeltaPx(event.clientX - this.dragX);
        this.dragX = event.clientX;
        this.wake();
      });
      this.observer = new ResizeObserver(this.resize);
    }
    this.host = host;
    host.appendChild(this.renderer.domElement);
    this.observer.disconnect();
    this.observer.observe(host);
    this.resize();
    return true;
  }

  resize() {
    if (!this.host) return;
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.4, Math.sqrt(900000 / (w*h)));
    this.renderer.setSize(Math.floor(w*scale), Math.floor(h*scale), false);
    this.rig.camera.aspect = w/h;
    this.rig.camera.updateProjectionMatrix();
    this.wake();
  }

  wake() {
    if (!this.renderer) return;
    this.until = performance.now() + 1450;
    if (this.frame === null) {
      this.last = performance.now()-34;
      this.frame = requestAnimationFrame(this.draw);
    }
  }

  draw(now) {
    this.frame = null;
    if (!this.host?.isConnected) return;
    if (now - this.last >= 32) {
      this.rig.update(Math.min(.1,(now-this.last)/1000));
      this.renderer.render(this.rig.scene,this.rig.camera);
      this.last = now;
    }
    if (now < this.until) this.frame = requestAnimationFrame(this.draw);
  }

  dispose() {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.observer?.disconnect();
    this.host = null;
    if (!this.renderer) return;
    this.renderer.domElement.removeEventListener('webglcontextrestored',this.wake);
    this.renderer.domElement.remove();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer = null;
  }
}
