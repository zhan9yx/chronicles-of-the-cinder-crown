/**
 * @file scripts/release/EnvironmentProbe.mjs
 * Honest host environment, browser/WebKit runtime, hardware GPU timer, and
 * dependency detector for WP-05-09 Release QA Matrix (contractVersion = 1).
 *
 * Redline invariant:
 * - Missing host runtimes (e.g. macOS Safari or Apple WKWebView/Tauri on a Linux
 *   container) MUST NEVER be reported as PASS; they MUST be marked as NOT_RUN or
 *   BLOCKED with explicit machine-readable reasons and manual hardware checklists.
 * - GPU frame timing MUST record gpuMeasured: false when a real hardware WebGL2
 *   EXT_disjoint_timer_query_webgl2 session is unavailable.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const RELEASE_MATRIX_DIMENSIONS = Object.freeze([
  Object.freeze({
    id: 'chrome_chromium',
    label: 'Chrome / Chromium',
    minimumVerificationZh: '正式构建静态与导入图完整性、核心可玩旅程、CPU帧耗时分位数',
    requiredForRelease: true,
    requiresHardwareHost: false,
  }),
  Object.freeze({
    id: 'safari',
    label: 'Safari',
    minimumVerificationZh: 'WebGL2着色器与纹理图集、指针与IME输入、中文字体回退、IndexedDB存储配额',
    requiredForRelease: true,
    requiresHardwareHost: true,
  }),
  Object.freeze({
    id: 'macos_wkwebview',
    label: 'macOS WKWebView',
    minimumVerificationZh: 'Tauri原生包构建、Retina DPR=2高分屏渲染、跨局资源释放生命周期与原生落盘锁',
    requiredForRelease: true,
    requiresHardwareHost: true,
  }),
  Object.freeze({
    id: 'viewport_1280x800',
    label: '1280x800',
    minimumVerificationZh: '紧凑布局零底部裁切、四步创角转台按钮零竖排挤压、键盘与手柄焦点栈循环',
    requiredForRelease: true,
    requiresHardwareHost: false,
  }),
  Object.freeze({
    id: 'viewport_1440x900_retina',
    label: '1440x900 Retina',
    minimumVerificationZh: 'DPR=2 (2880x1800) 17场景视觉基线、HUD覆盖率预算与3600帧主性能基准',
    requiredForRelease: true,
    requiresHardwareHost: false,
  }),
  Object.freeze({
    id: 'viewport_1920x1080',
    label: '1920x1080',
    minimumVerificationZh: '标准桌面1080p 17场景视觉回归与9模式互斥HUD零重叠布局',
    requiredForRelease: true,
    requiresHardwareHost: false,
  }),
  Object.freeze({
    id: 'legacy_saves_v1_v19',
    label: '历史存档 (V1-V19)',
    minimumVerificationZh: 'V1-V19典型存档迁移水合、合法0金币与空背包保真、冲突备份、坏档与未来版本只读拒绝',
    requiredForRelease: true,
    requiresHardwareHost: false,
  }),
  Object.freeze({
    id: 'multiplayer_four_client',
    label: '联机 (四端与断线恢复)',
    minimumVerificationZh: '真实ConnectionState契约反伪造校验、四端100ms延迟/2%丢包同步及断线重连恢复',
    requiredForRelease: false,
    requiresHardwareHost: false,
  }),
  Object.freeze({
    id: 'long_run_soak_60m',
    label: '长稳运行 (60分钟混合游玩)',
    minimumVerificationZh: '60分钟等效全链路混合游玩仿真、P50/P95/P99帧耗时、堆内存轨迹与销毁后零句柄/监听器泄漏',
    requiredForRelease: true,
    requiresHardwareHost: false,
  }),
]);

export const SAFARI_MANUAL_VERIFICATION_CHECKLIST = Object.freeze([
  '在真实 macOS 14+ Safari 17/18 打开正式构建包，确认 WebGL2 上下文、阴影贴图与 140 款服饰图集零着色器编译警告。',
  '在四步创角向导测试中文拼音 IME 输入（compositionstart/compositionend），确认快捷键在组词期间零误触抢占。',
  '核验中文字体栈（衬线标题与等宽数值 tabular-nums）在 Safari 字体渲染下无基线偏移或单字竖排折行。',
  '验证 Safari IndexedDB / localStorage 存档原子写入、SHA-256/CRC32 读回校验与无痕模式配额不足时的优雅错误横幅。',
  '验证首次用户手势解锁 WebAudio 音景总线及切换标签页（visibilitychange）时的音频暂停与恢复。',
  '在 1440x900 Retina 视口下运行内置 FrameProbe 3600 帧采样，确认稳定 60 FPS 且 P95 <= 16.7ms。',
]);

export const MACOS_WKWEBVIEW_MANUAL_VERIFICATION_CHECKLIST = Object.freeze([
  '在 Apple Silicon / Intel macOS 宿主执行 cargo test --manifest-path src-tauri/Cargo.toml 与 npm run tauri:build。',
  '启动原生 .app 包，确认 WKWebView Retina DPR=2 帧缓冲尺寸（2880x1800）与 CSS 视口（1440x900）严格对齐。',
  '验证原生文件系统存档原子写锁（写临时文件 -> fsync -> rename）与 Steam Cloud 同步目录边界。',
  '连续执行 5 轮「标题 -> 新游戏 -> 城镇/瀑布/战斗 -> 返回标题」，通过 Instruments 确认 WKWebView GPU 纹理与音频句柄零持续增长。',
  '验证手柄（DualSense / Xbox Controller）在原生 WKWebView Gamepad API 下的焦点环导航与死区响应。',
  '采集实机 EXT_disjoint_timer_query_webgl2 或 Metal System Trace GPU 耗时，确认标准质量档 GPU 帧耗时 <= 11.0ms。',
]);

function findExecutableInPath(binaryName, envPath = process.env.PATH || '') {
  const dirs = String(envPath)
    .split(path.delimiter)
    .map((d) => d.trim())
    .filter(Boolean);

  for (const dir of dirs) {
    const candidate = path.join(dir, binaryName);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch (_err) {
      // Continue scanning PATH entries
    }
  }
  return null;
}

/**
 * Probes the current execution host honestly without fabricating missing browsers,
 * OS capabilities, or GPU hardware timers.
 *
 * @param {object} [options]
 * @param {string} [options.repoRoot]
 * @param {string} [options.overridePlatform]
 * @param {object} [options.overrideCapabilities]
 */
export function probeReleaseEnvironment(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || REPO_ROOT);
  const platform = options.overridePlatform || os.platform();
  const arch = os.arch();
  const osRelease = os.release();
  const cpuList = os.cpus() || [];
  const cpuModel = cpuList[0]?.model ? String(cpuList[0].model).trim() : 'Unknown CPU';
  const cpuCores = cpuList.length || 1;
  const totalMemMib = Math.round(os.totalmem() / (1024 * 1024));

  const chromiumBin =
    findExecutableInPath('chromium') ||
    findExecutableInPath('google-chrome') ||
    findExecutableInPath('chromium-browser');
  const cargoBin = findExecutableInPath('cargo');
  const rustcBin = findExecutableInPath('rustc');

  const isMacOs = platform === 'darwin';
  const safariAppExists =
    isMacOs &&
    (fs.existsSync('/Applications/Safari.app') ||
      fs.existsSync('/System/Cryptexes/App/System/Applications/Safari.app'));

  const hasGuiDisplay = Boolean(
    isMacOs || process.env.DISPLAY || process.env.WAYLAND_DISPLAY
  );

  // Headless Linux Node/CI container has no physical WebGL2 hardware timer query attached
  const hasHardwareWebGl2Gpu = Boolean(
    options.overrideCapabilities?.hasHardwareWebGl2Gpu ?? false
  );

  const fourClientScriptPath = path.join(repoRoot, 'scripts', 'network', 'four-client.mjs');
  const hasNetworkFourClientScript =
    options.overrideCapabilities?.hasNetworkFourClientScript !== undefined
      ? Boolean(options.overrideCapabilities.hasNetworkFourClientScript)
      : fs.existsSync(fourClientScriptPath);

  const tauriCargoTomlPath = path.join(repoRoot, 'src-tauri', 'Cargo.toml');
  const hasTauriManifest = fs.existsSync(tauriCargoTomlPath);

  const capabilities = {
    isMacOs,
    isLinux: platform === 'linux',
    hasNodeRuntime: true,
    hasChromiumBinary: Boolean(
      options.overrideCapabilities?.hasChromiumBinary ?? Boolean(chromiumBin)
    ),
    chromiumBinaryPath: chromiumBin,
    hasSafariRuntime: Boolean(
      options.overrideCapabilities?.hasSafariRuntime ?? safariAppExists
    ),
    hasCargoToolchain: Boolean(
      options.overrideCapabilities?.hasCargoToolchain ?? Boolean(cargoBin && rustcBin)
    ),
    cargoBinaryPath: cargoBin,
    rustcBinaryPath: rustcBin,
    hasTauriManifest,
    hasMacOsWkWebViewRuntime: Boolean(
      options.overrideCapabilities?.hasMacOsWkWebViewRuntime ??
        Boolean(isMacOs && cargoBin && rustcBin && hasTauriManifest)
    ),
    hasGuiDisplay,
    hasHardwareWebGl2Gpu,
    gpuMeasured: hasHardwareWebGl2Gpu,
    hasNetworkFourClientScript,
    fourClientScriptPath: hasNetworkFourClientScript ? fourClientScriptPath : null,
  };

  return {
    probedAtUtc: new Date().toISOString(),
    host: {
      platform,
      arch,
      osRelease,
      nodeVersion: process.version,
      runtimeEngine: 'node_headless',
      cpuModel,
      cpuCores,
      totalMemoryMib: totalMemMib,
    },
    capabilities,
  };
}

/**
 * Evaluates honest environment availability for Safari and macOS WKWebView dimensions.
 */
export function evaluateApplePlatformGate(dimensionId, envProbe) {
  const caps = envProbe?.capabilities || {};
  const hostDesc = `${envProbe?.host?.platform || 'unknown'}-${envProbe?.host?.arch || 'unknown'} (${envProbe?.host?.osRelease || ''})`;

  if (dimensionId === 'safari') {
    if (!caps.hasSafariRuntime) {
      return {
        id: 'safari',
        label: 'Safari',
        status: 'BLOCKED',
        blockerCode: 'MISSING_MACOS_SAFARI_HOST',
        automatedRunPossible: false,
        gpuMeasured: false,
        reason: `当前执行宿主为 ${hostDesc}，无 macOS Safari 浏览器与 Apple WebGL2 图形栈，严禁伪造 PASS，已诚实标记为 BLOCKED 并列入实机放行阻断项。`,
        manualVerificationChecklist: [...SAFARI_MANUAL_VERIFICATION_CHECKLIST],
      };
    }
    return {
      id: 'safari',
      label: 'Safari',
      status: 'NOT_RUN',
      blockerCode: 'SAFARI_WEBDRIVER_SESSION_NOT_ATTACHED',
      automatedRunPossible: false,
      gpuMeasured: false,
      reason: '检测到 macOS Safari.app，但当前无人值守命令行未挂载 safaridriver WebGL2 会话，需按实机清单复核后签字放行。',
      manualVerificationChecklist: [...SAFARI_MANUAL_VERIFICATION_CHECKLIST],
    };
  }

  if (dimensionId === 'macos_wkwebview') {
    if (!caps.hasMacOsWkWebViewRuntime) {
      const missingParts = [];
      if (!caps.isMacOs) missingParts.push('macOS Apple WKWebView 宿主');
      if (!caps.hasCargoToolchain) missingParts.push('Rust cargo/rustc 工具链');
      if (!caps.hasTauriManifest) missingParts.push('src-tauri/Cargo.toml');
      return {
        id: 'macos_wkwebview',
        label: 'macOS WKWebView',
        status: 'BLOCKED',
        blockerCode: 'MISSING_APPLE_WKWEBVIEW_TAURI_HOST',
        automatedRunPossible: false,
        gpuMeasured: false,
        reason: `当前执行宿主为 ${hostDesc}，缺少 ${missingParts.join('、')}，无法构建并启动原生 Tauri WKWebView 应用包，严禁伪造 PASS，已诚实标记为 BLOCKED。`,
        manualVerificationChecklist: [...MACOS_WKWEBVIEW_MANUAL_VERIFICATION_CHECKLIST],
      };
    }
    return {
      id: 'macos_wkwebview',
      label: 'macOS WKWebView',
      status: 'NOT_RUN',
      blockerCode: 'NATIVE_WKWEBVIEW_GUI_SESSION_REQUIRED',
      automatedRunPossible: false,
      gpuMeasured: false,
      reason: '检测到 macOS 与 Rust 工具链，需在 Retina 图形会话中运行 Tauri 原生包完成 WKWebView 生命周期与 GPU 实测签收。',
      manualVerificationChecklist: [...MACOS_WKWEBVIEW_MANUAL_VERIFICATION_CHECKLIST],
    };
  }

  throw new Error(`Unsupported Apple platform gate dimension: "${dimensionId}"`);
}

export default {
  REPO_ROOT,
  RELEASE_MATRIX_DIMENSIONS,
  SAFARI_MANUAL_VERIFICATION_CHECKLIST,
  MACOS_WKWEBVIEW_MANUAL_VERIFICATION_CHECKLIST,
  probeReleaseEnvironment,
  evaluateApplePlatformGate,
};
