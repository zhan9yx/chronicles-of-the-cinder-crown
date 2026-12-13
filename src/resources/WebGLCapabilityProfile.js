/**
 * @file src/resources/WebGLCapabilityProfile.js
 * WP-01-08 WebGL2 / WKWebView / Apple Silicon Metal capability detection,
 * accurate software-renderer classification, and safe RenderBudget +
 * ShaderQuality tier recommendation.
 *
 * Guarantees:
 * - Headless / Node safe: never crashes when `window`, `document`, `navigator`,
 *   or WebGL contexts are unavailable.
 * - Avoids the audited over-broad `/mesa/i` false positive that penalized
 *   hardware-accelerated Mesa drivers while accurately flagging true software
 *   rasterizers (SwiftShader, llvmpipe, softpipe, lavapipe, Mesa OffScreen,
 *   Microsoft Basic Render Driver, Apple Software Renderer).
 * - Cleans up temporary probe WebGL contexts immediately via `WEBGL_lose_context`
 *   so probing does not consume WKWebView's limited WebGL context budget.
 */

/**
 * Frozen safe RenderBudget presets aligned with src/contracts/Performance.d.ts
 * QualityTier ('low' | 'standard' | 'high') and WP-01-02 Retina budgets.
 */
export const RENDER_BUDGET_PRESETS = Object.freeze({
  low: Object.freeze({
    tier: 'low',
    targetDpr: 1.0,
    minDpr: 0.75,
    maxDpr: 1.0,
    shadowMapSize: 512,
    shadowUpdatePolicy: 'dirty_driven',
    msaaSamples: 0,
    bloomEnabled: false,
    postProcessingEnabled: false,
    maxTransparentPasses: 1,
    maxDrawCalls: 300,
    maxVisibleTriangles: 300000,
    maxShadowCalls: 60,
    maxEstimatedGpuMib: 256,
  }),
  standard: Object.freeze({
    tier: 'standard',
    targetDpr: 1.0,
    minDpr: 0.85,
    maxDpr: 1.5,
    shadowMapSize: 1024,
    shadowUpdatePolicy: 'dirty_driven',
    msaaSamples: 2,
    bloomEnabled: false,
    postProcessingEnabled: false,
    maxTransparentPasses: 2,
    maxDrawCalls: 450,
    maxVisibleTriangles: 500000,
    maxShadowCalls: 90,
    maxEstimatedGpuMib: 384,
  }),
  high: Object.freeze({
    tier: 'high',
    targetDpr: 1.5,
    minDpr: 1.0,
    maxDpr: 2.0,
    shadowMapSize: 2048,
    shadowUpdatePolicy: 'dirty_driven',
    msaaSamples: 4,
    bloomEnabled: true,
    postProcessingEnabled: true,
    maxTransparentPasses: 4,
    maxDrawCalls: 600,
    maxVisibleTriangles: 700000,
    maxShadowCalls: 120,
    maxEstimatedGpuMib: 512,
  }),
});

/**
 * Frozen ShaderQuality presets aligned with WP-01-03 shader tiers
 * (LOW / MEDIUM / HIGH) and contract QualityTier ('low' | 'standard' | 'high').
 */
export const SHADER_QUALITY_PRESETS = Object.freeze({
  LOW: Object.freeze({
    tier: 'LOW',
    qualityTier: 'low',
    terrainLayers: 1,
    waterQuality: 'simple',
    enableMicroRelief: false,
    enableCaustics: false,
    enableWaterfallEffects: false,
    enableRainbowArc: false,
    enableBloom: false,
  }),
  MEDIUM: Object.freeze({
    tier: 'MEDIUM',
    qualityTier: 'standard',
    terrainLayers: 2,
    waterQuality: 'standard',
    enableMicroRelief: false,
    enableCaustics: false,
    enableWaterfallEffects: true,
    enableRainbowArc: true,
    enableBloom: false,
  }),
  HIGH: Object.freeze({
    tier: 'HIGH',
    qualityTier: 'high',
    terrainLayers: 3,
    waterQuality: 'full',
    enableMicroRelief: true,
    enableCaustics: true,
    enableWaterfallEffects: true,
    enableRainbowArc: true,
    enableBloom: true,
  }),
});

/**
 * Explicit true software-rasterizer signatures.
 * Intentionally excludes bare "mesa" so hardware-accelerated Linux Mesa drivers
 * (Intel Iris/UHD, AMD RadeonSI/RADV, NVIDIA, Adreno, Panfrost) are NOT misclassified.
 */
export const SOFTWARE_RENDERER_PATTERNS = Object.freeze([
  Object.freeze({ name: 'swiftshader', pattern: /swiftshader/i }),
  Object.freeze({ name: 'llvmpipe', pattern: /llvmpipe/i }),
  Object.freeze({ name: 'softpipe', pattern: /softpipe/i }),
  Object.freeze({ name: 'lavapipe', pattern: /lavapipe/i }),
  Object.freeze({ name: 'osmesa', pattern: /\bosmesa\b/i }),
  Object.freeze({ name: 'mesa_offscreen', pattern: /mesa\s+offscreen/i }),
  Object.freeze({ name: 'mesa_x11', pattern: /mesa\s+x11/i }),
  Object.freeze({ name: 'microsoft_basic_render_driver', pattern: /microsoft\s+basic\s+render\s+driver|basic\s+render\s+driver/i }),
  Object.freeze({ name: 'apple_software_renderer', pattern: /apple\s+software\s+renderer/i }),
  Object.freeze({ name: 'software_renderer', pattern: /software\s+(renderer|rasterizer|webgl)/i }),
  Object.freeze({ name: 'webgl_fallback', pattern: /webgl\s+fallback/i }),
  Object.freeze({ name: 'virtual_svga_software', pattern: /\b(svga3d|vmware\s+svga|virtualbox)\b/i }),
]);

const HARDWARE_GPU_HINTS =
  /\b(apple\s+m\d|apple\s+gpu|metal|nvidia|geforce|quadro|rtx|gtx|radeon|radeonsi|radv|amd|intel|iris|uhd|arc|adreno|mali|powervr|panfrost|freedreno|crocus|nouveau)\b/i;

const GL_FALLBACK_ENUMS = Object.freeze({
  VENDOR: 0x1f00,
  RENDERER: 0x1f01,
  VERSION: 0x1f02,
  SHADING_LANGUAGE_VERSION: 0x8b8c,
  MAX_TEXTURE_SIZE: 0x0d33,
  MAX_RENDERBUFFER_SIZE: 0x84e8,
  MAX_SAMPLES: 0x8d57,
  MAX_COMBINED_TEXTURE_IMAGE_UNITS: 0x8b4d,
  MAX_VERTEX_UNIFORM_VECTORS: 0x8dfb,
  MAX_FRAGMENT_UNIFORM_VECTORS: 0x8dfd,
  MAX_COLOR_ATTACHMENTS: 0x8cdf,
});

function safeGlParam(gl, propName, fallbackEnum) {
  if (!gl || typeof gl.getParameter !== 'function') return null;
  try {
    const code = typeof gl[propName] === 'number' ? gl[propName] : fallbackEnum;
    if (typeof code !== 'number') return null;
    const val = gl.getParameter(code);
    return val === undefined ? null : val;
  } catch (_err) {
    return null;
  }
}

function safeNumericParam(gl, propName, fallbackEnum) {
  const val = safeGlParam(gl, propName, fallbackEnum);
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function safeGlExtension(gl, extName) {
  if (!gl || typeof gl.getExtension !== 'function') return null;
  try {
    return gl.getExtension(extName) || null;
  } catch (_err) {
    return null;
  }
}

function isWebGL2Context(gl, explicitVersion = null) {
  if (explicitVersion === 2) return true;
  if (explicitVersion === 1) return false;
  if (!gl || typeof gl !== 'object') return false;
  if (typeof globalThis.WebGL2RenderingContext === 'function') {
    try {
      if (gl instanceof globalThis.WebGL2RenderingContext) return true;
    } catch (_err) {
      // Ignore cross-realm instanceof failures
    }
  }
  if (
    typeof gl.createVertexArray === 'function' &&
    typeof gl.renderbufferStorageMultisample === 'function'
  ) {
    return true;
  }
  const versionStr = String(safeGlParam(gl, 'VERSION', GL_FALLBACK_ENUMS.VERSION) || '');
  if (/webgl\s*2\.0/i.test(versionStr)) return true;
  return false;
}

/**
 * Accurately classifies whether a WebGL renderer/vendor string represents
 * a software rasterizer vs hardware-accelerated GPU.
 *
 * @param {string} [rendererString='']
 * @param {string} [vendorString='']
 * @returns {{
 *   isSoftware: boolean,
 *   hardwareAccelerated: boolean,
 *   matchedToken: string | null,
 *   reason: string,
 * }}
 */
export function classifySoftwareRenderer(rendererString = '', vendorString = '') {
  const cleanRenderer = String(rendererString || '').trim();
  const cleanVendor = String(vendorString || '').trim();
  const combined = `${cleanRenderer} ${cleanVendor}`.trim();

  if (!combined) {
    return {
      isSoftware: false,
      hardwareAccelerated: false,
      matchedToken: null,
      reason: 'no_renderer_string',
    };
  }

  for (let i = 0; i < SOFTWARE_RENDERER_PATTERNS.length; i += 1) {
    const entry = SOFTWARE_RENDERER_PATTERNS[i];
    if (entry.pattern.test(combined)) {
      return {
        isSoftware: true,
        hardwareAccelerated: false,
        matchedToken: entry.name,
        reason: `matched_software_signature:${entry.name}`,
      };
    }
  }

  if (HARDWARE_GPU_HINTS.test(combined)) {
    return {
      isSoftware: false,
      hardwareAccelerated: true,
      matchedToken: null,
      reason: 'matched_hardware_gpu',
    };
  }

  // Masked browser renderer strings (e.g. "WebKit WebGL" in WKWebView/Safari privacy mode)
  // represent hardware-accelerated GPUs unless explicitly matched as software above.
  return {
    isSoftware: false,
    hardwareAccelerated: true,
    matchedToken: null,
    reason: 'assumed_hardware_unmasked_or_privacy_masked',
  };
}

/**
 * Safely detects runtime platform, WKWebView, Tauri host, Apple Silicon Metal,
 * and headless/Node environments without assuming browser globals exist.
 */
export function detectHostPlatform(options = {}) {
  const win = options.window !== undefined ? options.window : (typeof window !== 'undefined' ? window : null);
  const nav =
    options.navigator !== undefined
      ? options.navigator
      : (win?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null));
  const doc =
    options.document !== undefined
      ? options.document
      : (win?.document ?? (typeof document !== 'undefined' ? document : null));

  const isNodeProcess =
    typeof process !== 'undefined' &&
    Boolean(process?.versions?.node) &&
    !win;

  const userAgent = String(options.userAgent ?? nav?.userAgent ?? '');
  const platformStr = String(
    options.platform ??
      nav?.userAgentData?.platform ??
      nav?.platform ??
      (isNodeProcess && typeof process !== 'undefined' ? process.platform : '')
  );

  const isTauri = Boolean(
    options.isTauri ??
      (win && (win.__TAURI__ || win.__TAURI_INTERNALS__ || win.__TAURI_IPC__))
  );

  const isIOS = Boolean(
    options.isIOS ??
      /iPhone|iPad|iPod/i.test(userAgent)
  );
  const isMacOS = Boolean(
    options.isMacOS ??
      (!isIOS && (/Mac|Macintosh|MacIntel|darwin/i.test(platformStr) || /Macintosh|Mac OS X/i.test(userAgent)))
  );

  const isWebKitUa =
    /AppleWebKit/i.test(userAgent) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS/i.test(userAgent);
  const hasWebKitBridge = Boolean(win?.webkit?.messageHandlers);

  const isWKWebView = Boolean(
    options.isWKWebView ??
      ((isTauri && (isMacOS || isIOS)) || (hasWebKitBridge && (isMacOS || isIOS || isWebKitUa)))
  );

  const isSafari = Boolean(!isWKWebView && isWebKitUa && /Safari/i.test(userAgent));
  const isChromium = Boolean(/Chrome|Chromium|Edg|HeadlessChrome/i.test(userAgent));
  const isHeadlessBrowser = Boolean(
    options.isHeadless ??
      (isNodeProcess ||
        !doc ||
        /HeadlessChrome|Playwright|Puppeteer|jsdom/i.test(userAgent) ||
        Boolean(nav?.webdriver))
  );

  let runtimeEngine = 'other';
  if (isWKWebView) {
    runtimeEngine = 'webkit_tauri';
  } else if (isNodeProcess && !options.gl && !options.canvas && !options.renderer && !isChromium && !isSafari) {
    runtimeEngine = 'node_headless';
  } else if (isChromium) {
    runtimeEngine = 'chromium';
  } else if (isSafari) {
    runtimeEngine = 'safari';
  } else if (isNodeProcess) {
    runtimeEngine = 'node_headless';
  }

  const rawDpr =
    options.devicePixelRatio ??
    (typeof win?.devicePixelRatio === 'number' && Number.isFinite(win.devicePixelRatio) && win.devicePixelRatio > 0
      ? win.devicePixelRatio
      : 1);
  const devicePixelRatio = Math.max(0.5, Number(rawDpr) || 1);

  const rendererHint = String(options.rendererString || '');
  const isAppleSiliconRenderer = /apple\s+m\d|apple\s+gpu/i.test(rendererHint);
  const isNodeDarwinArm64 = Boolean(
    isNodeProcess && typeof process !== 'undefined' && process.platform === 'darwin' && process.arch === 'arm64'
  );
  const isAppleSilicon = Boolean(
    options.isAppleSilicon ??
      (isAppleSiliconRenderer || (isMacOS && isNodeDarwinArm64))
  );
  const isMetal = Boolean(
    options.isMetal ??
      (/metal/i.test(rendererHint) || (isAppleSilicon && isMacOS) || (isWKWebView && isMacOS))
  );

  return {
    isNode: isNodeProcess,
    isHeadless: isHeadlessBrowser,
    isTauri,
    isMacOS,
    isIOS,
    isWKWebView,
    isSafari,
    isChromium,
    isAppleSilicon,
    isMetal,
    runtimeEngine,
    userAgent,
    platform: platformStr,
    devicePixelRatio,
  };
}

/**
 * Probes WebGL2 (with WebGL1 fallback) limits, extensions, drawing buffer,
 * and context attributes safely.
 */
export function probeWebGLContext(options = {}) {
  const win = options.window !== undefined ? options.window : (typeof window !== 'undefined' ? window : null);
  const doc =
    options.document !== undefined
      ? options.document
      : (win?.document ?? (typeof document !== 'undefined' ? document : null));

  let gl = options.gl || null;
  let canvas = options.canvas || null;
  let webglVersion = 0;
  let usedFallback = false;
  let createdProbeCanvas = false;

  if (!gl && options.renderer && typeof options.renderer.getContext === 'function') {
    try {
      gl = options.renderer.getContext();
    } catch (_err) {
      gl = null;
    }
    if (!canvas && options.renderer.domElement) {
      canvas = options.renderer.domElement;
    }
  }

  if (gl) {
    webglVersion = isWebGL2Context(gl, options.webglVersion ?? null) ? 2 : 1;
    if (!canvas && gl.canvas) {
      canvas = gl.canvas;
    }
  } else {
    if (!canvas && doc && typeof doc.createElement === 'function') {
      try {
        canvas = doc.createElement('canvas');
        createdProbeCanvas = true;
      } catch (_err) {
        canvas = null;
      }
    }

    if (canvas && typeof canvas.getContext === 'function') {
      const attrs = options.contextAttributes || {
        antialias: true,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      };
      try {
        gl = canvas.getContext('webgl2', attrs);
        if (gl) {
          webglVersion = 2;
        }
      } catch (_err) {
        gl = null;
      }
      if (!gl) {
        try {
          gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
          if (gl) {
            webglVersion = 1;
            usedFallback = true;
          }
        } catch (_err) {
          gl = null;
        }
      }
    }
  }

  if (!gl) {
    const cssWidth = Number(options.viewport?.width ?? win?.innerWidth ?? 0) || 0;
    const cssHeight = Number(options.viewport?.height ?? win?.innerHeight ?? 0) || 0;
    return {
      available: false,
      webglVersion: 0,
      isWebGL2: false,
      usedFallback: false,
      contextLost: false,
      contextAttributes: null,
      vendor: '',
      renderer: '',
      unmaskedVendor: '',
      unmaskedRenderer: '',
      glVersion: '',
      shadingLanguageVersion: '',
      limits: {
        maxTextureSize: null,
        maxRenderbufferSize: null,
        maxSamples: 0,
        maxCombinedTextureImageUnits: null,
        maxVertexUniformVectors: null,
        maxFragmentUniformVectors: null,
        maxColorAttachments: null,
        maxAnisotropy: null,
      },
      extensions: {
        disjointTimerQueryWebgl2: false,
        disjointTimerQueryWebgl1: false,
        colorBufferFloat: false,
        colorBufferHalfFloat: false,
        textureFloat: false,
        textureHalfFloat: false,
        debugRendererInfo: false,
        anisotropicFiltering: false,
        loseContext: false,
      },
      gpuTimerQuerySupported: false,
      floatColorAttachmentSupported: false,
      viewport: {
        cssWidth,
        cssHeight,
        drawingBufferWidth: 0,
        drawingBufferHeight: 0,
        drawingBufferPixels: 0,
      },
    };
  }

  let contextLost = false;
  try {
    contextLost = typeof gl.isContextLost === 'function' ? Boolean(gl.isContextLost()) : false;
  } catch (_err) {
    contextLost = false;
  }

  let contextAttributes = null;
  try {
    const rawAttrs = typeof gl.getContextAttributes === 'function' ? gl.getContextAttributes() : null;
    if (rawAttrs && typeof rawAttrs === 'object') {
      contextAttributes = { ...rawAttrs };
    }
  } catch (_err) {
    contextAttributes = null;
  }

  const vendor = String(safeGlParam(gl, 'VENDOR', GL_FALLBACK_ENUMS.VENDOR) || '');
  const renderer = String(safeGlParam(gl, 'RENDERER', GL_FALLBACK_ENUMS.RENDERER) || '');
  const glVersion = String(safeGlParam(gl, 'VERSION', GL_FALLBACK_ENUMS.VERSION) || '');
  const shadingLanguageVersion = String(
    safeGlParam(gl, 'SHADING_LANGUAGE_VERSION', GL_FALLBACK_ENUMS.SHADING_LANGUAGE_VERSION) || ''
  );

  const dbgExt = safeGlExtension(gl, 'WEBGL_debug_renderer_info');
  let unmaskedVendor = '';
  let unmaskedRenderer = '';
  if (dbgExt) {
    try {
      const uvEnum = typeof dbgExt.UNMASKED_VENDOR_WEBGL === 'number' ? dbgExt.UNMASKED_VENDOR_WEBGL : 0x9245;
      const urEnum = typeof dbgExt.UNMASKED_RENDERER_WEBGL === 'number' ? dbgExt.UNMASKED_RENDERER_WEBGL : 0x9246;
      unmaskedVendor = String(gl.getParameter(uvEnum) || '');
      unmaskedRenderer = String(gl.getParameter(urEnum) || '');
    } catch (_err) {
      unmaskedVendor = '';
      unmaskedRenderer = '';
    }
  }

  const isWebGL2 = webglVersion === 2;
  const maxTextureSize = safeNumericParam(gl, 'MAX_TEXTURE_SIZE', GL_FALLBACK_ENUMS.MAX_TEXTURE_SIZE);
  const maxRenderbufferSize = safeNumericParam(
    gl,
    'MAX_RENDERBUFFER_SIZE',
    GL_FALLBACK_ENUMS.MAX_RENDERBUFFER_SIZE
  );
  const maxSamples = isWebGL2
    ? Math.max(0, safeNumericParam(gl, 'MAX_SAMPLES', GL_FALLBACK_ENUMS.MAX_SAMPLES) ?? 0)
    : 0;
  const maxCombinedTextureImageUnits = safeNumericParam(
    gl,
    'MAX_COMBINED_TEXTURE_IMAGE_UNITS',
    GL_FALLBACK_ENUMS.MAX_COMBINED_TEXTURE_IMAGE_UNITS
  );
  const maxVertexUniformVectors = safeNumericParam(
    gl,
    'MAX_VERTEX_UNIFORM_VECTORS',
    GL_FALLBACK_ENUMS.MAX_VERTEX_UNIFORM_VECTORS
  );
  const maxFragmentUniformVectors = safeNumericParam(
    gl,
    'MAX_FRAGMENT_UNIFORM_VECTORS',
    GL_FALLBACK_ENUMS.MAX_FRAGMENT_UNIFORM_VECTORS
  );
  const maxColorAttachments = isWebGL2
    ? safeNumericParam(gl, 'MAX_COLOR_ATTACHMENTS', GL_FALLBACK_ENUMS.MAX_COLOR_ATTACHMENTS)
    : 1;

  const timerQueryWebgl2Ext = isWebGL2 ? safeGlExtension(gl, 'EXT_disjoint_timer_query_webgl2') : null;
  const timerQueryWebgl1Ext = !isWebGL2 ? safeGlExtension(gl, 'EXT_disjoint_timer_query') : null;
  const colorBufferFloatExt = safeGlExtension(gl, 'EXT_color_buffer_float');
  const colorBufferHalfFloatExt = safeGlExtension(gl, 'EXT_color_buffer_half_float');
  const textureFloatExt = isWebGL2 ? true : Boolean(safeGlExtension(gl, 'OES_texture_float'));
  const textureHalfFloatExt = isWebGL2 ? true : Boolean(safeGlExtension(gl, 'OES_texture_half_float'));
  const anisoExt =
    safeGlExtension(gl, 'EXT_texture_filter_anisotropic') ||
    safeGlExtension(gl, 'WEBKIT_EXT_texture_filter_anisotropic') ||
    safeGlExtension(gl, 'MOZ_EXT_texture_filter_anisotropic');
  let maxAnisotropy = null;
  if (anisoExt) {
    const anisoEnum =
      typeof anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT === 'number'
        ? anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT
        : 0x84ff;
    maxAnisotropy = safeNumericParam(gl, 'MAX_TEXTURE_MAX_ANISOTROPY_EXT', anisoEnum);
  }
  const loseContextExt = safeGlExtension(gl, 'WEBGL_lose_context');

  const drawingBufferWidth = Number(gl.drawingBufferWidth ?? canvas?.width ?? 0) || 0;
  const drawingBufferHeight = Number(gl.drawingBufferHeight ?? canvas?.height ?? 0) || 0;
  const cssWidth = Number(options.viewport?.width ?? canvas?.clientWidth ?? win?.innerWidth ?? drawingBufferWidth) || 0;
  const cssHeight =
    Number(options.viewport?.height ?? canvas?.clientHeight ?? win?.innerHeight ?? drawingBufferHeight) || 0;

  if (createdProbeCanvas && loseContextExt && typeof loseContextExt.loseContext === 'function') {
    try {
      loseContextExt.loseContext();
    } catch (_err) {
      // Best-effort cleanup of probe context
    }
  }

  return {
    available: true,
    webglVersion,
    isWebGL2,
    usedFallback,
    contextLost,
    contextAttributes,
    vendor,
    renderer,
    unmaskedVendor,
    unmaskedRenderer,
    glVersion,
    shadingLanguageVersion,
    limits: {
      maxTextureSize,
      maxRenderbufferSize,
      maxSamples,
      maxCombinedTextureImageUnits,
      maxVertexUniformVectors,
      maxFragmentUniformVectors,
      maxColorAttachments,
      maxAnisotropy,
    },
    extensions: {
      disjointTimerQueryWebgl2: Boolean(timerQueryWebgl2Ext),
      disjointTimerQueryWebgl1: Boolean(timerQueryWebgl1Ext),
      colorBufferFloat: Boolean(colorBufferFloatExt),
      colorBufferHalfFloat: Boolean(colorBufferHalfFloatExt),
      textureFloat: Boolean(textureFloatExt),
      textureHalfFloat: Boolean(textureHalfFloatExt),
      debugRendererInfo: Boolean(dbgExt),
      anisotropicFiltering: Boolean(anisoExt),
      loseContext: Boolean(loseContextExt),
    },
    gpuTimerQuerySupported: Boolean(timerQueryWebgl2Ext || timerQueryWebgl1Ext),
    floatColorAttachmentSupported: Boolean(colorBufferFloatExt || colorBufferHalfFloatExt),
    viewport: {
      cssWidth,
      cssHeight,
      drawingBufferWidth,
      drawingBufferHeight,
      drawingBufferPixels: drawingBufferWidth * drawingBufferHeight,
    },
  };
}

/**
 * Recommends safe RenderBudget + ShaderQuality tiers based on probed
 * WebGL capabilities and host platform characteristics.
 */
export function recommendQualityFromCapabilities({ webgl, platform, software }) {
  const downgradeReasons = [];
  let qualityTier = 'high';

  const maxTex = webgl.limits?.maxTextureSize;
  const maxRb = webgl.limits?.maxRenderbufferSize;
  const maxSamples = webgl.limits?.maxSamples ?? 0;

  // Hard downgrade conditions -> 'low'
  if (!webgl.available || webgl.webglVersion === 0) {
    qualityTier = 'low';
    downgradeReasons.push('no_webgl_context');
  }
  if (webgl.webglVersion === 1 || webgl.usedFallback) {
    qualityTier = 'low';
    downgradeReasons.push('webgl1_fallback');
  }
  if (webgl.contextLost) {
    qualityTier = 'low';
    downgradeReasons.push('webgl_context_lost');
  }
  if (software.isSoftware) {
    qualityTier = 'low';
    downgradeReasons.push(`software_renderer:${software.matchedToken || 'unknown'}`);
  }
  if (typeof maxTex === 'number' && maxTex < 4096) {
    qualityTier = 'low';
    downgradeReasons.push(`low_max_texture_size:${maxTex}`);
  }
  if (typeof maxRb === 'number' && maxRb < 4096) {
    qualityTier = 'low';
    downgradeReasons.push(`low_max_renderbuffer_size:${maxRb}`);
  }

  // Standard-tier guardrails (WP-01-02 WKWebView / Retina pixel budget protection)
  if (qualityTier === 'high') {
    if (platform.isWKWebView) {
      qualityTier = 'standard';
      downgradeReasons.push('wkwebview_retina_budget_cap');
    } else if (platform.isSafari && platform.isMacOS) {
      qualityTier = 'standard';
      downgradeReasons.push('safari_metal_budget_cap');
    } else if (platform.devicePixelRatio >= 2) {
      qualityTier = 'standard';
      downgradeReasons.push('retina_fillrate_guard');
    }
    if (typeof maxTex === 'number' && maxTex < 8192) {
      qualityTier = 'standard';
      downgradeReasons.push(`medium_max_texture_size:${maxTex}`);
    }
    if (maxSamples < 4) {
      qualityTier = 'standard';
      downgradeReasons.push(`limited_msaa_samples:${maxSamples}`);
    }
    if (!webgl.floatColorAttachmentSupported) {
      qualityTier = 'standard';
      downgradeReasons.push('no_float_color_attachment');
    }
  }

  const baseBudget = RENDER_BUDGET_PRESETS[qualityTier];
  const safeShadowMapSize =
    typeof maxTex === 'number' && maxTex > 0
      ? Math.min(baseBudget.shadowMapSize, maxTex)
      : baseBudget.shadowMapSize;
  const safeMsaaSamples = webgl.isWebGL2
    ? Math.min(baseBudget.msaaSamples, Math.max(0, maxSamples))
    : 0;
  const effectiveMaxDpr = Math.min(
    baseBudget.maxDpr,
    Math.max(baseBudget.minDpr, platform.devicePixelRatio || 1.0)
  );
  const effectiveTargetDpr = Math.min(baseBudget.targetDpr, effectiveMaxDpr);

  const recommendedRenderBudget = Object.freeze({
    ...baseBudget,
    targetDpr: Number(effectiveTargetDpr.toFixed(2)),
    maxDpr: Number(effectiveMaxDpr.toFixed(2)),
    shadowMapSize: safeShadowMapSize,
    msaaSamples: safeMsaaSamples,
    effectivePixelCountAt1440x900: Math.round(1440 * effectiveTargetDpr * 900 * effectiveTargetDpr),
  });

  const shaderKey =
    qualityTier === 'low' ? 'LOW' : qualityTier === 'standard' ? 'MEDIUM' : 'HIGH';
  const recommendedShaderQuality = Object.freeze({
    ...SHADER_QUALITY_PRESETS[shaderKey],
  });

  return {
    recommendedQualityTier: qualityTier,
    recommendedRenderBudget,
    recommendedShaderQuality,
    downgradeReasons: Object.freeze(downgradeReasons),
  };
}

/**
 * Immutable WebGL & host runtime capability snapshot.
 */
export class WebGLCapabilityProfile {
  constructor(options = {}) {
    const webgl = probeWebGLContext(options);
    const effectiveRendererStr = `${webgl.unmaskedRenderer} ${webgl.renderer}`.trim();
    const effectiveVendorStr = `${webgl.unmaskedVendor} ${webgl.vendor}`.trim();
    const software = classifySoftwareRenderer(effectiveRendererStr, effectiveVendorStr);

    const platform = detectHostPlatform({
      ...options,
      rendererString: effectiveRendererStr,
    });

    // Ensure Metal flag reflects actual hardware acceleration (software rasterizer is never Metal)
    const normalizedPlatform = Object.freeze({
      ...platform,
      isAppleSilicon: Boolean(
        options.isAppleSilicon ??
          (platform.isAppleSilicon || /apple\s+m\d|apple\s+gpu/i.test(effectiveRendererStr))
      ),
      isMetal: Boolean(
        !software.isSoftware &&
          (options.isMetal ??
            (/metal/i.test(effectiveRendererStr) ||
              ((platform.isAppleSilicon || /apple\s+m\d|apple\s+gpu/i.test(effectiveRendererStr)) &&
                platform.isMacOS) ||
              (platform.isWKWebView && platform.isMacOS && webgl.available)))
      ),
    });

    const recommendation = recommendQualityFromCapabilities({
      webgl,
      platform: normalizedPlatform,
      software,
    });

    this.contractVersion = 1;
    this.available = webgl.available;
    this.webglVersion = webgl.webglVersion;
    this.isWebGL2 = webgl.isWebGL2;
    this.usedFallback = webgl.usedFallback;
    this.contextLost = webgl.contextLost;
    this.contextAttributes = webgl.contextAttributes ? Object.freeze({ ...webgl.contextAttributes }) : null;

    this.vendor = webgl.vendor;
    this.renderer = webgl.renderer;
    this.unmaskedVendor = webgl.unmaskedVendor;
    this.unmaskedRenderer = webgl.unmaskedRenderer;
    this.glVersion = webgl.glVersion;
    this.shadingLanguageVersion = webgl.shadingLanguageVersion;

    this.platform = normalizedPlatform;
    this.runtimeEngine = normalizedPlatform.runtimeEngine;
    this.isWKWebView = normalizedPlatform.isWKWebView;
    this.isAppleSilicon = normalizedPlatform.isAppleSilicon;
    this.isMetal = normalizedPlatform.isMetal;
    this.isHeadless = normalizedPlatform.isHeadless;
    this.devicePixelRatio = normalizedPlatform.devicePixelRatio;

    this.software = Object.freeze({ ...software });
    this.isSoftwareRenderer = software.isSoftware;
    this.hardwareAccelerated = Boolean(webgl.available && software.hardwareAccelerated && !software.isSoftware);

    this.limits = Object.freeze({ ...webgl.limits });
    this.maxTextureSize = webgl.limits.maxTextureSize;
    this.maxRenderbufferSize = webgl.limits.maxRenderbufferSize;
    this.maxSamples = webgl.limits.maxSamples;

    this.extensions = Object.freeze({ ...webgl.extensions });
    this.gpuTimerQuerySupported = webgl.gpuTimerQuerySupported;
    this.hasDisjointTimerQueryWebgl2 = webgl.extensions.disjointTimerQueryWebgl2;
    this.floatColorAttachmentSupported = webgl.floatColorAttachmentSupported;

    this.viewport = Object.freeze({
      ...webgl.viewport,
      devicePixelRatio: normalizedPlatform.devicePixelRatio,
    });

    this.recommendedQualityTier = recommendation.recommendedQualityTier;
    this.recommendedRenderBudget = recommendation.recommendedRenderBudget;
    this.recommendedShaderQuality = recommendation.recommendedShaderQuality;
    this.downgradeReasons = recommendation.downgradeReasons;
    this.capturedAtUtc = new Date().toISOString();
  }

  supportsTimerQuery() {
    return this.gpuTimerQuerySupported;
  }

  isDegraded() {
    return this.recommendedQualityTier === 'low' || this.usedFallback || this.isSoftwareRenderer || !this.available;
  }

  getSummary() {
    return {
      runtimeEngine: this.runtimeEngine,
      webglVersion: this.webglVersion,
      isWebGL2: this.isWebGL2,
      usedFallback: this.usedFallback,
      isWKWebView: this.isWKWebView,
      isAppleSilicon: this.isAppleSilicon,
      isMetal: this.isMetal,
      isSoftwareRenderer: this.isSoftwareRenderer,
      softwareReason: this.software.reason,
      devicePixelRatio: this.devicePixelRatio,
      maxTextureSize: this.maxTextureSize,
      maxSamples: this.maxSamples,
      hasDisjointTimerQueryWebgl2: this.hasDisjointTimerQueryWebgl2,
      recommendedQualityTier: this.recommendedQualityTier,
      recommendedTargetDpr: this.recommendedRenderBudget.targetDpr,
      recommendedShadowMapSize: this.recommendedRenderBudget.shadowMapSize,
      recommendedShaderTier: this.recommendedShaderQuality.tier,
      downgradeReasons: [...this.downgradeReasons],
    };
  }

  toJSON() {
    return {
      contractVersion: this.contractVersion,
      available: this.available,
      webglVersion: this.webglVersion,
      isWebGL2: this.isWebGL2,
      usedFallback: this.usedFallback,
      contextLost: this.contextLost,
      contextAttributes: this.contextAttributes ? { ...this.contextAttributes } : null,
      vendor: this.vendor,
      renderer: this.renderer,
      unmaskedVendor: this.unmaskedVendor,
      unmaskedRenderer: this.unmaskedRenderer,
      glVersion: this.glVersion,
      shadingLanguageVersion: this.shadingLanguageVersion,
      platform: { ...this.platform },
      software: { ...this.software },
      hardwareAccelerated: this.hardwareAccelerated,
      limits: { ...this.limits },
      extensions: { ...this.extensions },
      gpuTimerQuerySupported: this.gpuTimerQuerySupported,
      floatColorAttachmentSupported: this.floatColorAttachmentSupported,
      viewport: { ...this.viewport },
      recommendedQualityTier: this.recommendedQualityTier,
      recommendedRenderBudget: { ...this.recommendedRenderBudget },
      recommendedShaderQuality: { ...this.recommendedShaderQuality },
      downgradeReasons: [...this.downgradeReasons],
      capturedAtUtc: this.capturedAtUtc,
    };
  }
}

export function detectWebGLCapabilityProfile(options = {}) {
  return new WebGLCapabilityProfile(options);
}

export function formatCapabilitySummary(profile) {
  if (!profile) return 'WebGLCapabilityProfile(unavailable)';
  const p = typeof profile.getSummary === 'function' ? profile.getSummary() : profile;
  const glLabel = p.webglVersion === 2 ? 'WebGL2' : p.webglVersion === 1 ? 'WebGL1(fallback)' : 'NoWebGL';
  const gpuLabel = p.isSoftwareRenderer
    ? `Software(${p.softwareReason})`
    : p.isMetal
      ? (p.isAppleSilicon ? 'AppleSilicon/Metal' : 'Metal')
      : 'HardwareGPU';
  return (
    `[${p.runtimeEngine}] ${glLabel} | ${gpuLabel} | DPR ${p.devicePixelRatio} -> target ${p.recommendedTargetDpr} ` +
    `| MaxTex ${p.maxTextureSize ?? 'n/a'} | MSAA ${p.maxSamples ?? 0} ` +
    `| TimerQuery ${p.hasDisjointTimerQueryWebgl2 ? 'yes' : 'no'} ` +
    `| Budget ${p.recommendedQualityTier} / Shader ${p.recommendedShaderTier}`
  );
}
