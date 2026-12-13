// Prevents an extra console window on Windows in release builds
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use serde_json::Value;
use std::fs::{self, File, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager, State};

const DEFAULT_STEAM_APP_ID: u32 = 3289410;
const CANONICAL_SLOTS: [&str; 5] = ["slot_1", "slot_2", "slot_3", "autosave", "quicksave"];
const CANONICAL_CAMPAIGN_SLOTS: [&str; 9] = [
    "initial",
    "slot_1",
    "slot_2",
    "slot_3",
    "autosave_1",
    "autosave_2",
    "autosave_3",
    "quicksave_1",
    "quicksave_2",
];

static LAST_UNIQUE_NANOS: Mutex<u128> = Mutex::new(0);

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
    pub ok: bool,
    pub slot_name: String,
    pub campaign_id: Option<String>,
    pub path: String,
    pub bytes_written: usize,
    pub backup_rotated: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotLoadResult {
    pub slot_name: String,
    pub campaign_id: String,
    pub payload_json: String,
    pub recovered_from_backup: bool,
    pub path: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlotSummary {
    pub slot_name: String,
    pub campaign_id: Option<String>,
    pub exists: bool,
    pub corrupted: bool,
    pub backup_available: bool,
    pub schema_version: u32,
    pub revision: u64,
    pub saved_at: u64,
    pub saved_at_utc: String,
    pub hero_name: String,
    pub hero_race_id: String,
    pub hero_class: String,
    pub origin_id: String,
    pub level: u32,
    pub difficulty_id: String,
    pub region_id: String,
    pub region_name: String,
    pub day_count: u32,
    pub time_of_day: String,
    pub play_time_seconds: u64,
    pub gold: u64,
    pub world_seed: String,
    pub party_size: u32,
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

fn sanitize_identifier(raw: &str, fallback: &str) -> String {
    let cleaned: String = raw
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .map(|c| c.to_ascii_lowercase())
        .take(64)
        .collect();
    let trimmed = cleaned.trim_matches(|c| c == '_' || c == '-');
    if trimmed.is_empty() {
        fallback.to_string()
    } else {
        trimmed.to_string()
    }
}

fn sanitize_slot_name(slot_name: &str) -> String {
    sanitize_identifier(slot_name, "quicksave")
}

fn sanitize_campaign_id(campaign_id: &str) -> String {
    sanitize_identifier(campaign_id, "default_campaign")
}

fn backup_path_for(target: &Path) -> PathBuf {
    let mut os = target.as_os_str().to_os_string();
    os.push(".bak");
    PathBuf::from(os)
}

fn next_unique_nanos() -> u128 {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(1);
    let mut guard = LAST_UNIQUE_NANOS.lock().unwrap_or_else(|e| e.into_inner());
    let next = if now <= *guard { *guard + 1 } else { now };
    *guard = next;
    next
}

fn make_unique_temp_path(target: &Path) -> Result<PathBuf, String> {
    let parent = target
        .parent()
        .ok_or_else(|| "存档路径缺少父目录".to_string())?;
    let stem = target
        .file_stem()
        .and_then(|s| s.to_str())
        .filter(|s| !s.is_empty())
        .unwrap_or("save");
    let pid = std::process::id();
    let nanos = next_unique_nanos();
    Ok(parent.join(format!("{stem}.{pid}.{nanos}.tmp")))
}

fn is_valid_save_json_bytes(bytes: &[u8]) -> bool {
    if bytes.is_empty() {
        return false;
    }
    serde_json::from_slice::<Value>(bytes)
        .map(|v| v.is_object())
        .unwrap_or(false)
}

fn is_valid_save_json_str(raw: &str) -> bool {
    is_valid_save_json_bytes(raw.as_bytes())
}

#[cfg(unix)]
fn sync_parent_dir(parent: &Path) {
    if let Ok(dir_handle) = File::open(parent) {
        let _ = dir_handle.sync_all();
    }
}

#[cfg(not(unix))]
fn sync_parent_dir(_parent: &Path) {}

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

fn resolve_campaign_slot_path_in_dir(
    saves_dir: &Path,
    campaign_id: &str,
    slot_name: &str,
) -> (String, String, PathBuf) {
    let safe_campaign = sanitize_campaign_id(campaign_id);
    let safe_slot = sanitize_slot_name(slot_name);
    let mut path = saves_dir.join("campaigns").join(&safe_campaign);
    if safe_slot == "initial" {
        path.push("initial.json");
    } else if safe_slot == "autosave" || safe_slot.starts_with("autosave_") {
        path.push("autosave");
        path.push(format!("{safe_slot}.json"));
    } else if safe_slot == "quicksave" || safe_slot.starts_with("quicksave_") {
        path.push("quicksave");
        path.push(format!("{safe_slot}.json"));
    } else {
        path.push("manual");
        path.push(format!("{safe_slot}.json"));
    }
    (safe_campaign, safe_slot, path)
}

fn write_temp_and_rename_raw(target: &Path, bytes: &[u8]) -> Result<(), String> {
    let parent = target
        .parent()
        .ok_or_else(|| "备份目标路径缺少父目录".to_string())?;
    fs::create_dir_all(parent).map_err(|e| format!("创建备份目录失败: {e}"))?;
    let tmp_path = make_unique_temp_path(target)?;
    let write_res = (|| -> Result<(), String> {
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&tmp_path)
            .map_err(|e| format!("创建临时备份文件失败: {e}"))?;
        file.write_all(bytes)
            .map_err(|e| format!("写入临时备份文件失败: {e}"))?;
        file.sync_all()
            .map_err(|e| format!("刷新临时备份文件落盘失败: {e}"))?;
        drop(file);
        fs::rename(&tmp_path, target).map_err(|e| format!("原子替换备份文件失败: {e}"))?;
        sync_parent_dir(parent);
        Ok(())
    })();
    if write_res.is_err() {
        let _ = fs::remove_file(&tmp_path);
    }
    write_res
}

#[derive(Debug, PartialEq, Eq)]
struct AtomicWriteOutcome {
    backup_rotated: bool,
}

fn write_file_atomically_with_hook<F>(
    target: &Path,
    bytes: &[u8],
    before_commit_hook: F,
) -> Result<AtomicWriteOutcome, String>
where
    F: FnOnce(&Path) -> Result<(), String>,
{
    if !is_valid_save_json_bytes(bytes) {
        return Err("拒绝写入无效或截断的存档 JSON 数据".to_string());
    }

    let parent = target
        .parent()
        .ok_or_else(|| "存档路径缺少父目录".to_string())?;
    fs::create_dir_all(parent).map_err(|e| format!("创建存档父目录失败: {e}"))?;

    let tmp_path = make_unique_temp_path(target)?;
    let result = (|| -> Result<AtomicWriteOutcome, String> {
        // 1. Create unique same-directory temp file, write full payload, and fsync (`sync_all`)
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&tmp_path)
            .map_err(|e| format!("创建同目录唯一临时存档失败: {e}"))?;
        file.write_all(bytes)
            .map_err(|e| format!("写入临时存档文件失败: {e}"))?;

        // Testable mid-write failure hook before sync/rename
        before_commit_hook(&tmp_path)?;

        file.sync_all()
            .map_err(|e| format!("同步临时存档至磁盘失败 (fsync): {e}"))?;
        drop(file);

        // 2. Read back and verify exact byte integrity + JSON parse before swapping
        let readback =
            fs::read(&tmp_path).map_err(|e| format!("临时存档回读校验失败: {e}"))?;
        if readback.as_slice() != bytes || !is_valid_save_json_bytes(&readback) {
            return Err("临时存档回读字节校验不匹配，已中止替换以保护旧档".to_string());
        }

        // 3. Retain previous valid save as `<slot>.json.bak` prior to atomic swap
        let mut backup_rotated = false;
        if target.exists() {
            if let Ok(prev_bytes) = fs::read(target) {
                if is_valid_save_json_bytes(&prev_bytes) {
                    let bak_path = backup_path_for(target);
                    write_temp_and_rename_raw(&bak_path, &prev_bytes)?;
                    backup_rotated = true;
                }
            }
        }

        // 4. Atomic rename within the same directory/filesystem (NEVER fall back to truncating target!)
        fs::rename(&tmp_path, target).map_err(|e| format!("原子替换正式存档文件失败: {e}"))?;

        // 5. Sync parent directory metadata
        sync_parent_dir(parent);

        Ok(AtomicWriteOutcome { backup_rotated })
    })();

    if result.is_err() {
        let _ = fs::remove_file(&tmp_path);
    }

    result
}

fn write_file_atomically(target: &Path, bytes: &[u8]) -> Result<AtomicWriteOutcome, String> {
    write_file_atomically_with_hook(target, bytes, |_| Ok(()))
}

#[derive(Debug, PartialEq, Eq)]
struct LoadedSaveFile {
    content: String,
    recovered_from_backup: bool,
}

fn read_save_file_with_backup_recovery(target: &Path) -> Result<Option<LoadedSaveFile>, String> {
    let bak_path = backup_path_for(target);
    let primary_exists = target.exists();
    let bak_exists = bak_path.exists();

    if primary_exists {
        if let Ok(raw) = fs::read_to_string(target) {
            if is_valid_save_json_str(&raw) {
                return Ok(Some(LoadedSaveFile {
                    content: raw,
                    recovered_from_backup: false,
                }));
            }
        }
        // Primary exists but failed read or JSON parse -> attempt `.json.bak` recovery
        if bak_exists {
            if let Ok(bak_raw) = fs::read_to_string(&bak_path) {
                if is_valid_save_json_str(&bak_raw) {
                    return Ok(Some(LoadedSaveFile {
                        content: bak_raw,
                        recovered_from_backup: true,
                    }));
                }
            }
        }
        return Err("主存档 JSON 已损坏且无可用 .bak 备份可恢复".to_string());
    }

    if bak_exists {
        if let Ok(bak_raw) = fs::read_to_string(&bak_path) {
            if is_valid_save_json_str(&bak_raw) {
                return Ok(Some(LoadedSaveFile {
                    content: bak_raw,
                    recovered_from_backup: true,
                }));
            }
        }
    }

    Ok(None)
}

fn parse_slot_summary_from_file(
    slot_name: &str,
    campaign_id: Option<&str>,
    path: &Path,
) -> SaveSlotSummary {
    let bak_path = backup_path_for(path);
    let backup_available = bak_path.exists()
        && fs::read_to_string(&bak_path)
            .map(|s| is_valid_save_json_str(&s))
            .unwrap_or(false);

    if !path.exists() {
        return SaveSlotSummary {
            slot_name: slot_name.to_string(),
            campaign_id: campaign_id.map(|s| s.to_string()),
            exists: false,
            corrupted: false,
            backup_available,
            schema_version: 0,
            revision: 0,
            saved_at: 0,
            saved_at_utc: String::new(),
            hero_name: String::new(),
            hero_race_id: String::new(),
            hero_class: String::new(),
            origin_id: String::new(),
            level: 0,
            difficulty_id: "balanced".to_string(),
            region_id: String::new(),
            region_name: String::new(),
            day_count: 0,
            time_of_day: String::new(),
            play_time_seconds: 0,
            gold: 0,
            world_seed: String::new(),
            party_size: 0,
            file_size_bytes: 0,
        };
    }

    let file_size_bytes = fs::metadata(path).map(|m| m.len()).unwrap_or(0);
    let raw = fs::read_to_string(path).unwrap_or_default();
    let parsed_opt: Option<Value> = serde_json::from_str::<Value>(&raw)
        .ok()
        .filter(|v| v.is_object());

    let Some(parsed) = parsed_opt else {
        return SaveSlotSummary {
            slot_name: slot_name.to_string(),
            campaign_id: campaign_id.map(|s| s.to_string()),
            exists: true,
            corrupted: true,
            backup_available,
            schema_version: 0,
            revision: 0,
            saved_at: 0,
            saved_at_utc: String::new(),
            hero_name: String::new(),
            hero_race_id: String::new(),
            hero_class: String::new(),
            origin_id: String::new(),
            level: 0,
            difficulty_id: "balanced".to_string(),
            region_id: String::new(),
            region_name: String::new(),
            day_count: 0,
            time_of_day: String::new(),
            play_time_seconds: 0,
            gold: 0,
            world_seed: String::new(),
            party_size: 0,
            file_size_bytes,
        };
    };

    let schema_version = parsed
        .get("schemaVersion")
        .or_else(|| parsed.get("version"))
        .and_then(Value::as_u64)
        .unwrap_or(19) as u32;
    let revision = parsed.get("revision").and_then(Value::as_u64).unwrap_or(1);
    let saved_at = parsed.get("savedAt").and_then(Value::as_u64).unwrap_or(0);
    let saved_at_utc = parsed
        .get("savedAtUtc")
        .or_else(|| parsed.get("savedAtIso"))
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let resolved_campaign_id = campaign_id
        .map(|s| s.to_string())
        .or_else(|| {
            parsed
                .get("campaignId")
                .and_then(Value::as_str)
                .map(|s| s.to_string())
        });

    let hero_obj = parsed.get("character").or_else(|| parsed.get("hero"));
    let hero_name = hero_obj
        .and_then(|h| h.get("name"))
        .and_then(Value::as_str)
        .unwrap_or("艾尔文·星烬")
        .to_string();
    let hero_race_id = hero_obj
        .and_then(|h| h.get("raceId"))
        .and_then(Value::as_str)
        .unwrap_or("human")
        .to_string();
    let hero_class = hero_obj
        .and_then(|h| h.get("classId"))
        .and_then(Value::as_str)
        .unwrap_or("wizard")
        .to_string();
    let origin_id = hero_obj
        .and_then(|h| h.get("originId"))
        .and_then(Value::as_str)
        .unwrap_or("origin_border_hunter")
        .to_string();
    let level = hero_obj
        .and_then(|h| h.get("level"))
        .and_then(Value::as_u64)
        .unwrap_or(1) as u32;

    let world_obj = parsed.get("world");
    let difficulty_id = world_obj
        .and_then(|w| w.get("difficultyId"))
        .or_else(|| parsed.get("difficultyMode"))
        .and_then(Value::as_str)
        .unwrap_or("balanced")
        .to_string();
    let region_id = world_obj
        .and_then(|w| w.get("regionId"))
        .and_then(Value::as_str)
        .unwrap_or("anchor_mill_gorge")
        .to_string();
    let region_name = world_obj
        .and_then(|w| w.get("regionName"))
        .or_else(|| parsed.get("currentRegionName"))
        .or_else(|| parsed.get("regionName"))
        .and_then(Value::as_str)
        .unwrap_or("碎石水车峡谷驿")
        .to_string();

    let day_count = parsed
        .get("dayCount")
        .and_then(Value::as_u64)
        .or_else(|| {
            parsed
                .get("clock")
                .and_then(|c| c.get("epochDay"))
                .and_then(Value::as_u64)
                .map(|d| d + 1)
        })
        .unwrap_or(1) as u32;
    let time_of_day = parsed
        .get("timeOfDay")
        .and_then(Value::as_str)
        .unwrap_or("golden_hour")
        .to_string();
    let play_time_seconds = parsed
        .get("playTimeSeconds")
        .and_then(Value::as_u64)
        .or_else(|| {
            parsed
                .get("clock")
                .and_then(|c| c.get("totalGameSeconds"))
                .and_then(Value::as_u64)
        })
        .unwrap_or(0);
    let gold = hero_obj
        .and_then(|h| h.get("goldGp"))
        .and_then(Value::as_u64)
        .or_else(|| parsed.get("gold").and_then(Value::as_u64))
        .unwrap_or(0);
    let world_seed = world_obj
        .and_then(|w| w.get("seed"))
        .or_else(|| parsed.get("worldSeed"))
        .or_else(|| parsed.get("seed"))
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();

    let party_size = if parsed.get("character").is_some() {
        1 + parsed
            .get("party")
            .and_then(Value::as_array)
            .map(|a| a.len() as u32)
            .unwrap_or(0)
    } else {
        parsed
            .get("party")
            .and_then(Value::as_array)
            .map(|a| a.len().max(1) as u32)
            .unwrap_or(1)
    };

    SaveSlotSummary {
        slot_name: slot_name.to_string(),
        campaign_id: resolved_campaign_id,
        exists: true,
        corrupted: false,
        backup_available,
        schema_version,
        revision,
        saved_at,
        saved_at_utc,
        hero_name,
        hero_race_id,
        hero_class,
        origin_id,
        level,
        difficulty_id,
        region_id,
        region_name,
        day_count,
        time_of_day,
        play_time_seconds,
        gold,
        world_seed,
        party_size,
        file_size_bytes,
    }
}

fn list_campaign_slots_in_dir(
    saves_dir: &Path,
    campaign_id_filter: Option<&str>,
) -> Vec<SaveSlotSummary> {
    let mut results = Vec::new();
    let campaigns_root = saves_dir.join("campaigns");

    if let Some(raw_cid) = campaign_id_filter {
        let safe_cid = sanitize_campaign_id(raw_cid);
        let mut seen = std::collections::HashSet::new();

        for slot in CANONICAL_CAMPAIGN_SLOTS {
            let (_c, safe_slot, path) = resolve_campaign_slot_path_in_dir(saves_dir, &safe_cid, slot);
            seen.insert(safe_slot.clone());
            results.push(parse_slot_summary_from_file(&safe_slot, Some(&safe_cid), &path));
        }

        // Also discover any custom manual slots inside campaigns/<safe_cid>/manual/
        let manual_dir = campaigns_root.join(&safe_cid).join("manual");
        if let Ok(entries) = fs::read_dir(&manual_dir) {
            for entry in entries.flatten() {
                let path = entry.path();
                if path.extension().and_then(|s| s.to_str()) != Some("json") {
                    continue;
                }
                if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                    let safe_slot = sanitize_slot_name(stem);
                    if seen.insert(safe_slot.clone()) {
                        results.push(parse_slot_summary_from_file(
                            &safe_slot,
                            Some(&safe_cid),
                            &path,
                        ));
                    }
                }
            }
        }
        return results;
    }

    // List all campaign-scoped slots across every campaign directory
    if let Ok(campaign_dirs) = fs::read_dir(&campaigns_root) {
        for c_entry in campaign_dirs.flatten() {
            let c_path = c_entry.path();
            if !c_path.is_dir() {
                continue;
            }
            let Some(cid) = c_path.file_name().and_then(|s| s.to_str()) else {
                continue;
            };
            let initial_path = c_path.join("initial.json");
            if initial_path.exists() {
                results.push(parse_slot_summary_from_file("initial", Some(cid), &initial_path));
            }
            for bucket in ["manual", "autosave", "quicksave"] {
                let bucket_dir = c_path.join(bucket);
                if let Ok(entries) = fs::read_dir(&bucket_dir) {
                    for entry in entries.flatten() {
                        let p = entry.path();
                        if p.extension().and_then(|s| s.to_str()) != Some("json") {
                            continue;
                        }
                        if let Some(stem) = p.file_stem().and_then(|s| s.to_str()) {
                            results.push(parse_slot_summary_from_file(stem, Some(cid), &p));
                        }
                    }
                }
            }
        }
    }

    results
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
    let outcome = write_file_atomically(&path, bytes)?;
    Ok(SaveSlotWriteResult {
        ok: true,
        slot_name: safe_slot,
        campaign_id: None,
        path: path.to_string_lossy().into_owned(),
        bytes_written: bytes.len(),
        backup_rotated: outcome.backup_rotated,
    })
}

#[tauri::command]
fn load_campaign_slot(app: AppHandle, slot_name: String) -> Result<Option<String>, String> {
    let (_safe_slot, path) = resolve_save_path(&app, &slot_name)?;
    match read_save_file_with_backup_recovery(&path)? {
        Some(loaded) => Ok(Some(loaded.content)),
        None => Ok(None),
    }
}

#[tauri::command]
fn list_campaign_slots(app: AppHandle) -> Result<Vec<SaveSlotSummary>, String> {
    let saves_dir = resolve_saves_dir(&app)?;
    let mut results = Vec::with_capacity(CANONICAL_SLOTS.len() + 2);

    for slot in CANONICAL_SLOTS {
        let file_path = saves_dir.join(format!("{slot}.json"));
        results.push(parse_slot_summary_from_file(slot, None, &file_path));
    }

    if let Ok(entries) = fs::read_dir(&saves_dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|s| s.to_str()) != Some("json") {
                continue;
            }
            if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                if !CANONICAL_SLOTS.contains(&stem) {
                    results.push(parse_slot_summary_from_file(stem, None, &path));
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

// WP-02-05 Multi-Campaign Isolated Atomic Disk Commands
#[tauri::command]
fn save_campaign_scoped_slot(
    app: AppHandle,
    campaign_id: String,
    slot_name: String,
    payload_json: String,
) -> Result<SaveSlotWriteResult, String> {
    let saves_dir = resolve_saves_dir(&app)?;
    let (safe_campaign, safe_slot, path) =
        resolve_campaign_slot_path_in_dir(&saves_dir, &campaign_id, &slot_name);
    let bytes = payload_json.as_bytes();
    let outcome = write_file_atomically(&path, bytes)?;
    Ok(SaveSlotWriteResult {
        ok: true,
        slot_name: safe_slot,
        campaign_id: Some(safe_campaign),
        path: path.to_string_lossy().into_owned(),
        bytes_written: bytes.len(),
        backup_rotated: outcome.backup_rotated,
    })
}

#[tauri::command]
fn load_campaign_scoped_slot(
    app: AppHandle,
    campaign_id: String,
    slot_name: String,
) -> Result<Option<SaveSlotLoadResult>, String> {
    let saves_dir = resolve_saves_dir(&app)?;
    let (safe_campaign, safe_slot, path) =
        resolve_campaign_slot_path_in_dir(&saves_dir, &campaign_id, &slot_name);
    match read_save_file_with_backup_recovery(&path)? {
        Some(loaded) => Ok(Some(SaveSlotLoadResult {
            slot_name: safe_slot,
            campaign_id: safe_campaign,
            payload_json: loaded.content,
            recovered_from_backup: loaded.recovered_from_backup,
            path: path.to_string_lossy().into_owned(),
        })),
        None => Ok(None),
    }
}

#[tauri::command]
fn list_campaign_scoped_slots(
    app: AppHandle,
    campaign_id: Option<String>,
) -> Result<Vec<SaveSlotSummary>, String> {
    let saves_dir = resolve_saves_dir(&app)?;
    Ok(list_campaign_slots_in_dir(
        &saves_dir,
        campaign_id.as_deref(),
    ))
}

#[tauri::command]
fn delete_campaign_scoped_slot(
    app: AppHandle,
    campaign_id: String,
    slot_name: String,
    delete_backup: Option<bool>,
) -> Result<bool, String> {
    let saves_dir = resolve_saves_dir(&app)?;
    let (_safe_campaign, _safe_slot, path) =
        resolve_campaign_slot_path_in_dir(&saves_dir, &campaign_id, &slot_name);
    let mut removed = false;
    if path.exists() {
        fs::remove_file(&path).map_err(|e| format!("删除战役隔离卷宗失败: {e}"))?;
        removed = true;
    }
    if delete_backup.unwrap_or(false) {
        let bak_path = backup_path_for(&path);
        if bak_path.exists() {
            fs::remove_file(&bak_path).map_err(|e| format!("删除战役备份卷宗失败: {e}"))?;
            removed = true;
        }
    }
    Ok(removed)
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
            save_campaign_scoped_slot,
            load_campaign_scoped_slot,
            list_campaign_scoped_slots,
            delete_campaign_scoped_slot,
            save_chronicle_slot,
            load_chronicle_slot,
            get_runtime_platform
        ])
        .run(tauri::generate_context!())
        .expect("启动《烬冠之门》原生宿主容器失败");
}

#[cfg(test)]
mod tests {
    use super::*;

    struct TempTestDir {
        path: PathBuf,
    }

    impl TempTestDir {
        fn new(label: &str) -> Self {
            let pid = std::process::id();
            let nanos = next_unique_nanos();
            let path = std::env::temp_dir().join(format!(
                "cinder_crown_wp0205_{label}_{pid}_{nanos}"
            ));
            fs::create_dir_all(&path).expect("create temp test dir");
            Self { path }
        }
    }

    impl Drop for TempTestDir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.path);
        }
    }

    fn count_tmp_files(dir: &Path) -> usize {
        fs::read_dir(dir)
            .map(|entries| {
                entries
                    .flatten()
                    .filter(|e| {
                        e.path()
                            .extension()
                            .and_then(|s| s.to_str())
                            == Some("tmp")
                    })
                    .count()
            })
            .unwrap_or(0)
    }

    #[test]
    fn test_slot_name_and_campaign_id_sanitization() {
        assert_eq!(sanitize_slot_name("slot_1"), "slot_1");
        assert_eq!(sanitize_slot_name("AutoSave_2"), "autosave_2");
        assert_eq!(sanitize_slot_name("../../../etc/passwd"), "etcpasswd");
        assert_eq!(sanitize_slot_name("..\\..\\secret\\save"), "secretsave");
        assert_eq!(sanitize_slot_name("///...---___"), "quicksave");
        assert_eq!(sanitize_slot_name(""), "quicksave");

        let long_input = "a".repeat(120);
        assert_eq!(sanitize_slot_name(&long_input).len(), 64);

        assert_eq!(sanitize_campaign_id("Camp_Alpha-01"), "camp_alpha-01");
        assert_eq!(sanitize_campaign_id("../../bad"), "bad");
        assert_eq!(sanitize_campaign_id("   "), "default_campaign");
    }

    #[test]
    fn test_atomic_write_creates_target_rotates_backup_and_cleans_temp() {
        let dir = TempTestDir::new("atomic_write");
        let target = dir.path.join("slot_1.json");
        let bak = backup_path_for(&target);
        assert_eq!(bak.file_name().and_then(|s| s.to_str()), Some("slot_1.json.bak"));

        let v1 = r#"{"schemaVersion":20,"revision":1,"campaignId":"camp_a","world":{"seed":"SEED-1"}}"#;
        let out1 = write_file_atomically(&target, v1.as_bytes()).expect("v1 atomic write");
        assert!(!out1.backup_rotated);
        assert_eq!(fs::read_to_string(&target).unwrap(), v1);
        assert!(!bak.exists());
        assert_eq!(count_tmp_files(&dir.path), 0, "no temp files should remain");

        let v2 = r#"{"schemaVersion":20,"revision":2,"campaignId":"camp_a","world":{"seed":"SEED-2"}}"#;
        let out2 = write_file_atomically(&target, v2.as_bytes()).expect("v2 atomic write");
        assert!(out2.backup_rotated);
        assert_eq!(fs::read_to_string(&target).unwrap(), v2);
        assert!(bak.exists(), ".json.bak must retain previous valid save");
        assert_eq!(fs::read_to_string(&bak).unwrap(), v1);
        assert_eq!(count_tmp_files(&dir.path), 0, "no temp files should remain");
    }

    #[test]
    fn test_simulated_mid_write_failure_preserves_prior_valid_save() {
        let dir = TempTestDir::new("mid_write_fail");
        let target = dir.path.join("autosave_1.json");
        let v1 = r#"{"schemaVersion":20,"revision":1,"gold":777,"world":{"seed":"SAFE-PRIOR"}}"#;
        write_file_atomically(&target, v1.as_bytes()).expect("write initial valid save");

        let v2 = r#"{"schemaVersion":20,"revision":2,"gold":999,"world":{"seed":"INTERRUPTED-V2"}}"#;
        let mut observed_tmp: Option<PathBuf> = None;
        let err = write_file_atomically_with_hook(&target, v2.as_bytes(), |tmp| {
            observed_tmp = Some(tmp.to_path_buf());
            assert_eq!(tmp.parent(), target.parent(), "temp file must be in same directory");
            let name = tmp.file_name().and_then(|s| s.to_str()).unwrap_or("");
            assert!(
                name.starts_with("autosave_1.") && name.ends_with(".tmp"),
                "unexpected temp filename format: {name}"
            );
            Err("simulated power loss mid-write".to_string())
        })
        .expect_err("mid-write failure must return Err");

        assert!(err.contains("simulated power loss"));
        assert_eq!(
            fs::read_to_string(&target).unwrap(),
            v1,
            "existing valid save MUST remain 100% untouched after mid-write failure"
        );
        if let Some(tmp_path) = observed_tmp {
            assert!(!tmp_path.exists(), "temp file MUST be cleaned up on error");
        }
        assert_eq!(count_tmp_files(&dir.path), 0);
    }

    #[test]
    fn test_invalid_json_rejected_without_clobbering_prior_save() {
        let dir = TempTestDir::new("invalid_json");
        let target = dir.path.join("slot_2.json");
        let v1 = r#"{"schemaVersion":20,"revision":1,"world":{"seed":"INTACT"}}"#;
        write_file_atomically(&target, v1.as_bytes()).expect("write valid v1");

        let truncated = br#"{"schemaVersion":20,"world":{"seed":"CUT_OFF"#;
        let err = write_file_atomically(&target, truncated).expect_err("invalid JSON must fail");
        assert!(err.contains("拒绝写入"));
        assert_eq!(fs::read_to_string(&target).unwrap(), v1);
        assert_eq!(count_tmp_files(&dir.path), 0);
    }

    #[test]
    fn test_backup_recovery_on_corrupted_primary_json() {
        let dir = TempTestDir::new("backup_recovery");
        let target = dir.path.join("slot_3.json");
        let v1 = r#"{"schemaVersion":20,"revision":1,"world":{"seed":"BACKUP-V1"}}"#;
        let v2 = r#"{"schemaVersion":20,"revision":2,"world":{"seed":"PRIMARY-V2"}}"#;

        write_file_atomically(&target, v1.as_bytes()).expect("write v1");
        write_file_atomically(&target, v2.as_bytes()).expect("write v2");

        // Simulate external primary file corruption / truncation
        fs::write(&target, b"{\"schemaVersion\":20,\"corrupted").expect("corrupt primary");

        let recovered = read_save_file_with_backup_recovery(&target)
            .expect("backup recovery should succeed")
            .expect("backup content must be returned");
        assert!(recovered.recovered_from_backup);
        assert_eq!(recovered.content, v1);

        // Summary must accurately flag corrupted=true and backup_available=true
        let summary = parse_slot_summary_from_file("slot_3", Some("camp_test"), &target);
        assert!(summary.exists);
        assert!(summary.corrupted);
        assert!(summary.backup_available);

        // If backup is also corrupted, read must fail loudly
        fs::write(backup_path_for(&target), b"<<<GARBAGE>>>").expect("corrupt backup");
        assert!(read_save_file_with_backup_recovery(&target).is_err());
    }

    #[test]
    fn test_campaign_scoped_isolation_and_listing() {
        let dir = TempTestDir::new("campaign_isolation");

        let (cid_a, slot_a, path_a) =
            resolve_campaign_slot_path_in_dir(&dir.path, "camp_alpha", "autosave_1");
        let (cid_b, slot_b, path_b) =
            resolve_campaign_slot_path_in_dir(&dir.path, "camp_beta", "autosave_1");

        assert_eq!(cid_a, "camp_alpha");
        assert_eq!(cid_b, "camp_beta");
        assert_eq!(slot_a, "autosave_1");
        assert_eq!(slot_b, "autosave_1");
        assert_ne!(path_a, path_b, "campaigns must have strictly isolated paths");

        let payload_a = r#"{"schemaVersion":20,"revision":1,"campaignId":"camp_alpha","savedAtUtc":"2026-12-13T18:00:00Z","world":{"seed":"ALPHA-SEED"},"character":{"name":"AlphaHero","level":4,"goldGp":100}}"#;
        let payload_b = r#"{"schemaVersion":20,"revision":1,"campaignId":"camp_beta","savedAtUtc":"2026-12-13T18:05:00Z","world":{"seed":"BETA-SEED"},"character":{"name":"BetaHero","level":1,"goldGp":0}}"#;

        write_file_atomically(&path_a, payload_a.as_bytes()).expect("save camp_alpha");
        write_file_atomically(&path_b, payload_b.as_bytes()).expect("save camp_beta");

        // Campaign A's autosave_1 must remain completely untouched by Campaign B's autosave_1
        let loaded_a = read_save_file_with_backup_recovery(&path_a)
            .unwrap()
            .unwrap();
        let loaded_b = read_save_file_with_backup_recovery(&path_b)
            .unwrap()
            .unwrap();
        assert_eq!(loaded_a.content, payload_a);
        assert_eq!(loaded_b.content, payload_b);

        let alpha_list = list_campaign_slots_in_dir(&dir.path, Some("camp_alpha"));
        let alpha_auto1 = alpha_list
            .iter()
            .find(|s| s.slot_name == "autosave_1")
            .expect("autosave_1 summary present");
        assert!(alpha_auto1.exists);
        assert_eq!(alpha_auto1.world_seed, "ALPHA-SEED");
        assert_eq!(alpha_auto1.hero_name, "AlphaHero");

        let all_list = list_campaign_slots_in_dir(&dir.path, None);
        assert_eq!(all_list.len(), 2);
    }
}
