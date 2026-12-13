// Prevents an extra console window on Windows in release builds
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};

const DEFAULT_STEAM_APP_ID: u32 = 3289410;
const CANONICAL_SLOTS: [&str; 5] = ["slot_1", "slot_2", "slot_3", "autosave", "quicksave"];

pub struct SteamBridgeState {
    pub app_id: u32,
    #[cfg(feature = "steam")]
    pub client: Mutex<Option<steamworks::Client>>,
    #[cfg(not(feature = "steam"))]
    pub standalone_marker: Mutex<bool>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SteamActionResponse {
    pub ok: bool,
    pub synced: bool,
    pub detail: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SteamStatusInfo {
    pub tauri_native: bool,
    pub steam_feature_compiled: bool,
    pub steam_initialized: bool,
    pub app_id: u32,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotWriteResult {
    pub slot_name: String,
    pub path: String,
    pub bytes_written: usize,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotSummary {
    pub slot_name: String,
    pub exists: bool,
    pub saved_at: u64,
    pub hero_name: String,
    pub hero_class: String,
    pub level: u32,
    pub region_name: String,
    pub day_count: u32,
    pub time_of_day: String,
    pub play_time_seconds: u64,
    pub gold: u64,
    pub world_seed: String,
    pub file_size_bytes: u64,
}

fn resolve_configured_steam_app_id() -> u32 {
    if let Ok(raw) = std::env::var("STEAM_APP_ID") {
        if let Ok(parsed) = raw.trim().parse::<u32>() {
            if parsed > 0 {
                return parsed;
            }
        }
    }
    if let Ok(txt) = fs::read_to_string("steam_appid.txt") {
        if let Ok(parsed) = txt.trim().parse::<u32>() {
            if parsed > 0 {
                return parsed;
            }
        }
    }
    DEFAULT_STEAM_APP_ID
}

fn sanitize_slot_name(slot_name: &str) -> String {
    let cleaned: String = slot_name
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .collect();
    if cleaned.is_empty() {
        "quicksave".to_string()
    } else {
        cleaned
    }
}

fn resolve_saves_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let mut dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("无法定位系统应用数据目录: {e}"))?;
    dir.push("saves");
    fs::create_dir_all(&dir).map_err(|e| format!("无法创建 Steam Cloud 存档目录: {e}"))?;
    Ok(dir)
}

fn resolve_save_path(app: &AppHandle, slot_name: &str) -> Result<(String, PathBuf), String> {
    let safe_slot = sanitize_slot_name(slot_name);
    let mut path = resolve_saves_dir(app)?;
    path.push(format!("{safe_slot}.json"));
    Ok((safe_slot, path))
}

fn write_file_atomically(target: &Path, bytes: &[u8]) -> Result<(), String> {
    let tmp_path = target.with_extension("json.tmp");
    fs::write(&tmp_path, bytes).map_err(|e| format!("写入临时存档文件失败: {e}"))?;
    if let Err(_rename_err) = fs::rename(&tmp_path, target) {
        fs::write(target, bytes).map_err(|e| format!("写入正式存档文件失败: {e}"))?;
        let _ = fs::remove_file(&tmp_path);
    }
    Ok(())
}

fn parse_slot_summary_from_file(slot_name: &str, path: &Path) -> SaveSlotSummary {
    if !path.exists() {
        return SaveSlotSummary {
            slot_name: slot_name.to_string(),
            exists: false,
            saved_at: 0,
            hero_name: String::new(),
            hero_class: String::new(),
            level: 0,
            region_name: String::new(),
            day_count: 0,
            time_of_day: String::new(),
            play_time_seconds: 0,
            gold: 0,
            world_seed: String::new(),
            file_size_bytes: 0,
        };
    }

    let file_size_bytes = fs::metadata(path).map(|m| m.len()).unwrap_or(0);
    let raw = fs::read_to_string(path).unwrap_or_default();
    let parsed: Value = serde_json::from_str(&raw).unwrap_or(Value::Null);

    let saved_at = parsed.get("savedAt").and_then(Value::as_u64).unwrap_or(0);
    let hero_obj = parsed.get("hero");
    let hero_name = hero_obj
        .and_then(|h| h.get("name"))
        .and_then(Value::as_str)
        .unwrap_or("艾尔文·星烬")
        .to_string();
    let hero_class = hero_obj
        .and_then(|h| h.get("classId"))
        .and_then(Value::as_str)
        .unwrap_or("wizard")
        .to_string();
    let level = hero_obj
        .and_then(|h| h.get("level"))
        .and_then(Value::as_u64)
        .unwrap_or(1) as u32;
    let region_name = parsed
        .get("currentRegionName")
        .and_then(Value::as_str)
        .unwrap_or("碎石水车峡谷驿")
        .to_string();
    let day_count = parsed
        .get("dayCount")
        .and_then(Value::as_u64)
        .unwrap_or(1) as u32;
    let time_of_day = parsed
        .get("timeOfDay")
        .and_then(Value::as_str)
        .unwrap_or("dusk")
        .to_string();
    let play_time_seconds = parsed
        .get("playTimeSeconds")
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let gold = parsed.get("gold").and_then(Value::as_u64).unwrap_or(0);
    let world_seed = parsed
        .get("worldSeed")
        .or_else(|| parsed.get("seed"))
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();

    SaveSlotSummary {
        slot_name: slot_name.to_string(),
        exists: true,
        saved_at,
        hero_name,
        hero_class,
        level,
        region_name,
        day_count,
        time_of_day,
        play_time_seconds,
        gold,
        world_seed,
        file_size_bytes,
    }
}

/* ==========================================================================
 * STEAMWORKS FEATURE-FLAGGED COMMANDS (COMPILES WITH OR WITHOUT STEAM SDK)
 * ========================================================================== */

#[tauri::command]
fn steam_get_status(state: State<'_, SteamBridgeState>) -> SteamStatusInfo {
    #[cfg(feature = "steam")]
    {
        let initialized = state
            .client
            .lock()
            .map(|guard| guard.is_some())
            .unwrap_or(false);
        SteamStatusInfo {
            tauri_native: true,
            steam_feature_compiled: true,
            steam_initialized: initialized,
            app_id: state.app_id,
        }
    }
    #[cfg(not(feature = "steam"))]
    {
        let _ = &state.standalone_marker;
        SteamStatusInfo {
            tauri_native: true,
            steam_feature_compiled: false,
            steam_initialized: false,
            app_id: state.app_id,
        }
    }
}

#[tauri::command]
fn steam_unlock_achievement(
    state: State<'_, SteamBridgeState>,
    ach_id: String,
) -> Result<SteamActionResponse, String> {
    let trimmed = ach_id.trim();
    if trimmed.is_empty() {
        return Err("成就标识符不可为空".to_string());
    }

    #[cfg(feature = "steam")]
    {
        let guard = state
            .client
            .lock()
            .map_err(|_| "Steamworks 状态锁读取失败".to_string())?;
        if let Some(client) = guard.as_ref() {
            let user_stats = client.user_stats();
            user_stats
                .achievement(trimmed)
                .set()
                .map_err(|_| format!("Steamworks 写入成就失败: {trimmed}"))?;
            let _ = user_stats.store_stats();
            return Ok(SteamActionResponse {
                ok: true,
                synced: true,
                detail: format!("已同步解锁 Steam 成就: {trimmed}"),
            });
        }
        Ok(SteamActionResponse {
            ok: true,
            synced: false,
            detail: format!("Steam 客户端未运行，成就已由本地卷宗记录: {trimmed}"),
        })
    }

    #[cfg(not(feature = "steam"))]
    {
        let _ = &state;
        Ok(SteamActionResponse {
            ok: true,
            synced: false,
            detail: format!("当前为独立桌面构建模式，成就已在本地归档: {trimmed}"),
        })
    }
}

#[tauri::command]
fn steam_set_rich_presence(
    state: State<'_, SteamBridgeState>,
    status_text: String,
) -> Result<SteamActionResponse, String> {
    let clean_status = status_text.trim().to_string();

    #[cfg(feature = "steam")]
    {
        let guard = state
            .client
            .lock()
            .map_err(|_| "Steamworks 状态锁读取失败".to_string())?;
        if let Some(client) = guard.as_ref() {
            let friends = client.friends();
            friends.set_rich_presence("steam_display", Some("#Status_Generic"));
            friends.set_rich_presence("status", Some(&clean_status));
            return Ok(SteamActionResponse {
                ok: true,
                synced: true,
                detail: clean_status,
            });
        }
        Ok(SteamActionResponse {
            ok: true,
            synced: false,
            detail: clean_status,
        })
    }

    #[cfg(not(feature = "steam"))]
    {
        let _ = &state;
        Ok(SteamActionResponse {
            ok: true,
            synced: false,
            detail: clean_status,
        })
    }
}

/* ==========================================================================
 * WINDOW & MULTI-SLOT STEAM CLOUD SAVE / LOAD COMMANDS
 * ========================================================================== */

#[tauri::command]
fn toggle_fullscreen(app: AppHandle) -> Result<bool, String> {
    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "未找到主渲染窗口句柄".to_string())?;
    let current = window
        .is_fullscreen()
        .map_err(|e| format!("读取全屏状态失败: {e}"))?;
    let next = !current;
    window
        .set_fullscreen(next)
        .map_err(|e| format!("切换窗口全屏模式失败: {e}"))?;
    Ok(next)
}

#[tauri::command]
fn save_campaign_slot(
    app: AppHandle,
    slot_name: String,
    payload_json: String,
) -> Result<SaveSlotWriteResult, String> {
    let (safe_slot, path) = resolve_save_path(&app, &slot_name)?;
    let bytes = payload_json.as_bytes();
    write_file_atomically(&path, bytes)?;
    Ok(SaveSlotWriteResult {
        slot_name: safe_slot,
        path: path.to_string_lossy().into_owned(),
        bytes_written: bytes.len(),
    })
}

#[tauri::command]
fn load_campaign_slot(app: AppHandle, slot_name: String) -> Result<Option<String>, String> {
    let (_safe_slot, path) = resolve_save_path(&app, &slot_name)?;
    if !path.exists() {
        return Ok(None);
    }
    let content =
        fs::read_to_string(&path).map_err(|e| format!("读取战役卷宗存档失败: {e}"))?;
    Ok(Some(content))
}

#[tauri::command]
fn list_campaign_slots(app: AppHandle) -> Result<Vec<SaveSlotSummary>, String> {
    let saves_dir = resolve_saves_dir(&app)?;
    let mut results = Vec::with_capacity(CANONICAL_SLOTS.len() + 2);

    for slot in CANONICAL_SLOTS {
        let file_path = saves_dir.join(format!("{slot}.json"));
        results.push(parse_slot_summary_from_file(slot, &file_path));
    }

    if let Ok(entries) = fs::read_dir(&saves_dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|s| s.to_str()) != Some("json") {
                continue;
            }
            if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                if !CANONICAL_SLOTS.contains(&stem) {
                    results.push(parse_slot_summary_from_file(stem, &path));
                }
            }
        }
    }

    Ok(results)
}

#[tauri::command]
fn delete_campaign_slot(app: AppHandle, slot_name: String) -> Result<bool, String> {
    let (_safe_slot, path) = resolve_save_path(&app, &slot_name)?;
    if path.exists() {
        fs::remove_file(&path).map_err(|e| format!("删除战役卷宗失败: {e}"))?;
        return Ok(true);
    }
    Ok(false)
}

// Legacy compatibility commands
#[tauri::command]
fn save_chronicle_slot(
    app: AppHandle,
    slot: String,
    payload_json: String,
) -> Result<String, String> {
    let res = save_campaign_slot(app, slot, payload_json)?;
    Ok(res.path)
}

#[tauri::command]
fn load_chronicle_slot(app: AppHandle, slot: String) -> Result<Option<String>, String> {
    load_campaign_slot(app, slot)
}

#[tauri::command]
fn get_runtime_platform() -> &'static str {
    std::env::consts::OS
}

fn main() {
    let app_id = resolve_configured_steam_app_id();

    #[cfg(feature = "steam")]
    let (steam_client_opt, _steam_single_main_thread) =
        match steamworks::Client::init_app(steamworks::AppId(app_id)) {
            Ok((client, single)) => {
                let _ = client.user_stats().request_current_stats();
                (Some(client), Some(single))
            }
            Err(_err) => (None, None),
        };

    #[cfg(feature = "steam")]
    let bridge_state = SteamBridgeState {
        app_id,
        client: Mutex::new(steam_client_opt),
    };

    #[cfg(not(feature = "steam"))]
    let bridge_state = SteamBridgeState {
        app_id,
        standalone_marker: Mutex::new(true),
    };

    tauri::Builder::default()
        .manage(bridge_state)
        .invoke_handler(tauri::generate_handler![
            steam_get_status,
            steam_unlock_achievement,
            steam_set_rich_presence,
            toggle_fullscreen,
            save_campaign_slot,
            load_campaign_slot,
            list_campaign_slots,
            delete_campaign_slot,
            save_chronicle_slot,
            load_chronicle_slot,
            get_runtime_platform
        ])
        .run(tauri::generate_context!())
        .expect("启动《烬冠之门》原生宿主容器失败");
}
