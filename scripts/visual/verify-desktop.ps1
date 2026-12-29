<#
.SYNOPSIS
User-invoked Windows native Forward+ GPU Visual Verification Gate (M1-01).

.DESCRIPTION
Runs the shipped Godot >= 4.7 desktop binary on an authorized Windows GPU host
(e.g. NVIDIA RTX 4060) with `--visual-tour=delivery` across BOTH strictly
separated capture profiles:
  1. `native_1080p` (1920x1080 native 1:1 3D backbuffer, HiDPI auto-scaling bypassed)
  2. `default_player_scaling` (actual player default HiDPI / 3D scaling policy)

Each profile captures all 12 frozen base cameras x 6 mandatory all-conditions
states (dawn_clear, noon_clear, overcast, rain, dusk, night) = 72 native GPU
shots, then runs `scripts/visual/check-delivery-visual-receipts.mjs` to enforce
fail-closed receipt validation (rejecting Dummy/Mock/CPU-replay, mixed scaling
profiles, missing shots, or dusk-compensated midday/overcast).

.EXAMPLE
powershell -ExecutionPolicy Bypass -File scripts\visual\verify-desktop.ps1

.EXAMPLE
powershell -ExecutionPolicy Bypass -File scripts\visual\verify-desktop.ps1 -Quality High -Profile native_1080p

.EXAMPLE
powershell -ExecutionPolicy Bypass -File scripts\visual\verify-desktop.ps1 -BuildRelease
#>

[CmdletBinding()]
param(
    [string]$GodotBin = $env:GODOT_BIN,
    [ValidateSet("Low", "Medium", "High", "Ultra")]
    [string]$Quality = "High",
    [string]$OutDir = "",
    [ValidateSet("both", "native_1080p", "default_player_scaling")]
    [string]$Profile = "both",
    [string]$Cameras = "",
    [string]$Conditions = "",
    [ValidateSet("vulkan", "d3d12", "opengl3")]
    [string]$RenderingDriver = "vulkan",
    [ValidateSet("safe", "unsafe", "separate")]
    [string]$RenderThread = "safe",
    [switch]$Fullscreen,
    [switch]$BuildRelease,
    [switch]$LowRam,
    [switch]$AllowUnoptimizedDll,
    [switch]$SkipValidate,
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir "..\..")).Path
$GodotDir = Join-Path $RepoRoot "godot"
$RustDir = Join-Path $RepoRoot "rust"
$ValidatorScript = Join-Path $RepoRoot "scripts\visual\check-delivery-visual-receipts.mjs"
$StrictDeliveryGateScript = Join-Path $RepoRoot "scripts\engineering\check-delivery-visuals.mjs"
$TourConfigPath = Join-Path $GodotDir "data\visual_tour_delivery.json"

function Test-GodotVersionMeetsMin {
    param([string]$VersionText)
    if ($VersionText -match '^(\d+)\.(\d+)') {
        $maj = [int]$Matches[1]
        $min = [int]$Matches[2]
        return ($maj -gt 4 -or ($maj -eq 4 -and $min -ge 7))
    }
    return $false
}

function Find-GodotBinary {
    param([string]$ExplicitPath)
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath)) {
        if (-not (Test-Path $ExplicitPath -PathType Leaf)) {
            throw "GodotBin '$ExplicitPath' does not exist."
        }
        return (Resolve-Path $ExplicitPath).Path
    }

    $candidates = New-Object System.Collections.Generic.List[string]
    foreach ($cmdName in @("godot4.exe", "godot.exe", "godot4", "godot")) {
        $cmd = Get-Command $cmdName -ErrorAction SilentlyContinue
        if ($cmd -and $cmd.Source) {
            $candidates.Add($cmd.Source)
        }
    }

    $searchGlobs = @(
        "C:\Program Files\Godot\Godot*.exe",
        "C:\Tools\Godot\Godot*.exe",
        (Join-Path $env:LOCALAPPDATA "Programs\Godot\Godot*.exe"),
        (Join-Path $env:USERPROFILE "scoop\shims\godot.exe")
    )
    foreach ($glob in $searchGlobs) {
        if (-not [string]::IsNullOrWhiteSpace($glob)) {
            Get-ChildItem -Path $glob -ErrorAction SilentlyContinue | ForEach-Object {
                $candidates.Add($_.FullName)
            }
        }
    }

    foreach ($cand in ($candidates | Select-Object -Unique)) {
        if (Test-Path $cand -PathType Leaf) {
            $ver = (& $cand --version 2>$null | Select-Object -First 1)
            if ($ver -and (Test-GodotVersionMeetsMin -VersionText $ver.Trim())) {
                return $cand
            }
        }
    }
    throw "Godot >= 4.7 binary not found. Pass -GodotBin C:\path\to\Godot_v4.7.exe or set GODOT_BIN."
}

function Resolve-GitCommit {
    try {
        $sha = (& git -C $RepoRoot rev-parse HEAD 2>$null | Select-Object -First 1)
        if (-not [string]::IsNullOrWhiteSpace($sha)) {
            return $sha.Trim()
        }
    } catch {
    }
    return "unknown"
}

if (-not (Test-Path $TourConfigPath -PathType Leaf)) {
    throw "Missing delivery visual tour config: $TourConfigPath"
}
if (-not (Test-Path $ValidatorScript -PathType Leaf)) {
    throw "Missing delivery visual receipt validator: $ValidatorScript"
}
if (-not (Test-Path $StrictDeliveryGateScript -PathType Leaf)) {
    throw "Missing M4-03 strict delivery visuals gate: $StrictDeliveryGateScript"
}

if ([string]::IsNullOrWhiteSpace($OutDir)) {
    $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $OutDir = Join-Path $RepoRoot "artifacts\delivery\visual_receipts\$stamp"
} elseif (-not [System.IO.Path]::IsPathRooted($OutDir)) {
    $OutDir = Join-Path $RepoRoot $OutDir
}

$GodotExe = if ($DryRun -and [string]::IsNullOrWhiteSpace($GodotBin)) { "godot.exe" } else { Find-GodotBinary -ExplicitPath $GodotBin }
$CommitSha = Resolve-GitCommit

function Invoke-SafeRustReleaseBuild {
    param([switch]$UseLowRamProfile)
    $cargoCmd = Get-Command cargo -ErrorAction SilentlyContinue
    if (-not $cargoCmd) {
        throw "cargo not found on PATH. Install Rust toolchain before passing -BuildRelease."
    }
    $prevJobs = $env:CARGO_BUILD_JOBS
    $env:CARGO_BUILD_JOBS = "2"
    try {
        $buildArgs = if ($UseLowRamProfile) {
            @("build", "--profile", "release-lowram")
        } else {
            @("build", "--release")
        }
        $targetSubdir = if ($UseLowRamProfile) { "release-lowram" } else { "release" }
        Write-Host "[verify-desktop] Building Rust GDExtension with safe low-RAM settings (CARGO_BUILD_JOBS=2, cargo $($buildArgs -join ' '))..."
        if ($DryRun) {
            return
        }
        Push-Location $RustDir
        try {
            & cargo @buildArgs
            if ($LASTEXITCODE -ne 0) {
                throw "Rust low-RAM Release build failed with exit code $LASTEXITCODE"
            }
        } finally {
            Pop-Location
        }
        $builtDll = Join-Path $RustDir "target\$targetSubdir\seed_gdext.dll"
        $releaseDir = Join-Path $RustDir "target\release"
        $releaseDllPath = Join-Path $releaseDir "seed_gdext.dll"
        $debugDirPath = Join-Path $RustDir "target\debug"
        $debugDllPath = Join-Path $debugDirPath "seed_gdext.dll"
        if (-not (Test-Path $builtDll -PathType Leaf)) {
            throw "Expected built DLL not found at $builtDll"
        }
        if ($builtDll -ne $releaseDllPath) {
            if (-not (Test-Path $releaseDir -PathType Container)) { New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null }
            Copy-Item -Path $builtDll -Destination $releaseDllPath -Force
        }
        if (-not (Test-Path $debugDirPath -PathType Container)) { New-Item -ItemType Directory -Path $debugDirPath -Force | Out-Null }
        Copy-Item -Path $builtDll -Destination $debugDllPath -Force
        Write-Host "[verify-desktop] Synced optimized seed_gdext.dll -> target\release & target\debug"
    } finally {
        if ($null -eq $prevJobs) {
            Remove-Item Env:CARGO_BUILD_JOBS -ErrorAction SilentlyContinue
        } else {
            $env:CARGO_BUILD_JOBS = $prevJobs
        }
    }
}

function Test-RustDllOptimized {
    param([string]$GodotBinary)
    if ($DryRun) {
        return
    }
    $probePath = Join-Path ([System.IO.Path]::GetTempPath()) ("seed_opt_probe_" + [System.Diagnostics.Process]::GetCurrentProcess().Id + ".gd")
    $probeSrc = @"
extends SceneTree
func _initialize():
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		print("SEED_DLL_PROBE missing=true")
		quit(0)
		return
	var rt = ClassDB.instantiate(&"SeedRuntimeNode")
	var opt = str(rt.call("get_build_opt_level")) if rt.has_method("get_build_opt_level") else "unknown"
	var prof = str(rt.call("get_build_profile")) if rt.has_method("get_build_profile") else "unknown"
	var is_opt = bool(rt.call("is_optimized_build")) if rt.has_method("is_optimized_build") else (opt != "0")
	print("SEED_DLL_PROBE opt_level=%s profile=%s is_optimized=%s" % [opt, prof, str(is_opt)])
	rt.free()
	quit(0)
"@
    Set-Content -Path $probePath -Value $probeSrc -Encoding UTF8
    try {
        $probeOut = (& $GodotBinary --headless --path $GodotDir --script $probePath 2>&1 | Out-String)
        if ($probeOut -match "SEED_DLL_PROBE\s+opt_level=(\S+)\s+profile=(\S+)\s+is_optimized=(\S+)") {
            $optLvl = $Matches[1]
            $profName = $Matches[2]
            $isOpt = ($Matches[3].ToLower() -eq "true")
            Write-Host "[verify-desktop] Active Rust GDExtension: opt_level=$optLvl profile=$profName is_optimized=$isOpt"
            if (-not $isOpt -or $optLvl -eq "0") {
                if ($AllowUnoptimizedDll) {
                    Write-Warning "[verify-desktop] Active seed_gdext.dll is opt-level=$optLvl (UNOPTIMIZED, 20-40x slower), continuing because -AllowUnoptimizedDll was passed."
                } else {
                    throw (
                        "Refusing to run with UNOPTIMIZED seed_gdext.dll (opt_level=$optLvl, profile=$profName)! " +
                        "Unoptimized seed_core is 20-40x slower and triggers >5 min boot freezes. " +
                        "Rebuild safely with: powershell -ExecutionPolicy Bypass -File scripts\visual\verify-desktop.ps1 -BuildRelease " +
                        "(or `cd rust; `$env:CARGO_BUILD_JOBS=2; cargo build --release`)."
                    )
                }
            }
        } elseif ($probeOut -match "SEED_DLL_PROBE\s+missing=true") {
            Write-Warning "[verify-desktop] SeedRuntimeNode GDExtension not loaded; run with -BuildRelease to compile seed_gdext.dll."
        }
    } finally {
        Remove-Item -Path $probePath -ErrorAction SilentlyContinue
    }
}

if ($BuildRelease -or $LowRam) {
    Invoke-SafeRustReleaseBuild -UseLowRamProfile:$LowRam
}

# Sync Rust GDExtension release DLL -> debug DLL if present (Godot CLI loads debug entries)
$ReleaseDll = Join-Path $RustDir "target\release\seed_gdext.dll"
$DebugDir = Join-Path $RustDir "target\debug"
$DebugDll = Join-Path $DebugDir "seed_gdext.dll"
if (-not $DryRun -and (Test-Path $ReleaseDll -PathType Leaf)) {
    if (-not (Test-Path $DebugDir -PathType Container)) {
        New-Item -ItemType Directory -Path $DebugDir -Force | Out-Null
    }
    if (-not (Test-Path $DebugDll -PathType Leaf) -or (Get-Item $ReleaseDll).LastWriteTimeUtc -gt (Get-Item $DebugDll).LastWriteTimeUtc) {
        Copy-Item -Path $ReleaseDll -Destination $DebugDll -Force
    }
}

Test-RustDllOptimized -GodotBinary $GodotExe

Write-Host "[verify-desktop] Repo: $RepoRoot"
Write-Host "[verify-desktop] Godot: $GodotExe"
Write-Host "[verify-desktop] Quality: $Quality | Profile: $Profile | Commit: $CommitSha"
Write-Host "[verify-desktop] Output root: $OutDir"

if (-not $DryRun) {
    $GodotVer = (& $GodotExe --version 2>$null | Select-Object -First 1)
    if (-not (Test-GodotVersionMeetsMin -VersionText $GodotVer.Trim())) {
        throw "Detected Godot version '$GodotVer', but >= 4.7 is required."
    }
    $ClassCache = Join-Path $GodotDir ".godot\global_script_class_cache.cfg"
    if (-not (Test-Path $ClassCache -PathType Leaf)) {
        Write-Host "[verify-desktop] Initializing Godot class cache (headless)..."
        & $GodotExe --headless --path $GodotDir --import --quit
        if ($LASTEXITCODE -ne 0) {
            throw "Godot headless import failed with exit code $LASTEXITCODE"
        }
    }
    New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

function Test-PrimaryMonitorIs1080p {
    try {
        Add-Type -AssemblyName System.Windows.Forms -ErrorAction SilentlyContinue
        $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
        if ($bounds -and $bounds.Width -eq 1920 -and $bounds.Height -eq 1080) {
            return $true
        }
        return $false
    } catch {
        try {
            $vc = Get-CimInstance -ClassName Win32_VideoController -ErrorAction SilentlyContinue |
                Where-Object { $_.CurrentHorizontalResolution -gt 0 -and $_.CurrentVerticalResolution -gt 0 } |
                Select-Object -First 1
            if ($vc -and $vc.CurrentHorizontalResolution -eq 1920 -and $vc.CurrentVerticalResolution -eq 1080) {
                return $true
            }
        } catch {
        }
    }
    return $false
}

function Invoke-DeliveryCapturePass {
    param(
        [string]$PassProfile,
        [string]$PassOutDir
    )

    if (-not $DryRun) {
        New-Item -ItemType Directory -Path $PassOutDir -Force | Out-Null
    }

    $godotArgs = New-Object System.Collections.Generic.List[string]
    $godotArgs.Add("--path")
    $godotArgs.Add($GodotDir)
    $godotArgs.Add("--rendering-driver")
    $godotArgs.Add($RenderingDriver)
    $godotArgs.Add("--render-thread")
    $godotArgs.Add($RenderThread)
    if ($PassProfile -eq "native_1080p") {
        # On 1920x1080 panels, --fullscreen prevents the Windows taskbar/chrome from cropping 1920x1080 to ~1886x1061.
        # On >1080p panels (e.g. 2560x1440 / 2560x1600 / 4K), --fullscreen would override --resolution in Godot 4,
        # so use --windowed --position 0,0 --resolution 1920x1080 (paired with in-engine borderless mode).
        if ($Fullscreen -or (Test-PrimaryMonitorIs1080p)) {
            $godotArgs.Add("--fullscreen")
        } else {
            $godotArgs.Add("--windowed")
        }
        $godotArgs.Add("--position")
        $godotArgs.Add("0,0")
        $godotArgs.Add("--resolution")
        $godotArgs.Add("1920x1080")
    }
    $godotArgs.Add("--")
    $godotArgs.Add("--visual-tour=delivery")
    $godotArgs.Add("--tour-profile=$PassProfile")
    $godotArgs.Add("--quality=$Quality")
    $godotArgs.Add("--visual-tour-out=$PassOutDir")
    $godotArgs.Add("--visual-tour-quit=1")
    $godotArgs.Add("--commit=$CommitSha")
    if (-not [string]::IsNullOrWhiteSpace($Cameras)) {
        $godotArgs.Add("--cameras=$Cameras")
    }
    if (-not [string]::IsNullOrWhiteSpace($Conditions)) {
        $godotArgs.Add("--conditions=$Conditions")
    }

    Write-Host "[verify-desktop] Starting native GPU pass '$PassProfile' -> $PassOutDir"
    Write-Host "[verify-desktop] Command: $GodotExe $($godotArgs -join ' ')"
    if ($DryRun) {
        return
    }

    & $GodotExe @godotArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Godot visual tour pass '$PassProfile' failed with exit code $LASTEXITCODE"
    }
}

$NativeOutDir = Join-Path $OutDir "native_1080p"
$PlayerOutDir = Join-Path $OutDir "default_player_scaling"

if ($Profile -eq "both" -or $Profile -eq "native_1080p") {
    Invoke-DeliveryCapturePass -PassProfile "native_1080p" -PassOutDir $NativeOutDir
}
if ($Profile -eq "both" -or $Profile -eq "default_player_scaling") {
    Invoke-DeliveryCapturePass -PassProfile "default_player_scaling" -PassOutDir $PlayerOutDir
}

if (-not $SkipValidate) {
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    if (-not $DryRun -and -not $nodeCmd) {
        throw "Node.js is required to run check-delivery-visual-receipts.mjs."
    }

    $valArgs = New-Object System.Collections.Generic.List[string]
    $valArgs.Add($ValidatorScript)
    if ($Profile -eq "both") {
        $valArgs.Add("--native-dir")
        $valArgs.Add($NativeOutDir)
        $valArgs.Add("--player-scaling-dir")
        $valArgs.Add($PlayerOutDir)
    } elseif ($Profile -eq "native_1080p") {
        $valArgs.Add("--dir")
        $valArgs.Add($NativeOutDir)
        $valArgs.Add("--profile")
        $valArgs.Add("native_1080p")
    } else {
        $valArgs.Add("--dir")
        $valArgs.Add($PlayerOutDir)
        $valArgs.Add("--profile")
        $valArgs.Add("default_player_scaling")
    }

    Write-Host "[verify-desktop] Validating M1-01 delivery receipts: node $($valArgs -join ' ')"
    if (-not $DryRun) {
        & node @valArgs
        if ($LASTEXITCODE -ne 0) {
            throw "M1-01 delivery visual receipt validation FAILED (exit code $LASTEXITCODE)."
        }
    }

    if ([string]::IsNullOrWhiteSpace($Cameras) -and [string]::IsNullOrWhiteSpace($Conditions)) {
        $m4Args = New-Object System.Collections.Generic.List[string]
        $m4Args.Add($StrictDeliveryGateScript)
        $m4Args.Add("--manifest")
        $m4Args.Add($TourConfigPath)
        if ($Profile -eq "both") {
            $m4Args.Add("--native-receipts")
            $m4Args.Add((Join-Path $NativeOutDir "tour_receipt.json"))
            $m4Args.Add("--scaling-receipts")
            $m4Args.Add((Join-Path $PlayerOutDir "tour_receipt.json"))
        } elseif ($Profile -eq "native_1080p") {
            $m4Args.Add("--native-receipts")
            $m4Args.Add((Join-Path $NativeOutDir "tour_receipt.json"))
        } else {
            $m4Args.Add("--scaling-receipts")
            $m4Args.Add((Join-Path $PlayerOutDir "tour_receipt.json"))
        }
        $m4Args.Add("--strict")
        $m4Args.Add("--verify-files")
        $m4Args.Add("--json")

        Write-Host "[verify-desktop] Validating M4-03 strict delivery gate: node $($m4Args -join ' ')"
        if (-not $DryRun) {
            & node @m4Args
            if ($LASTEXITCODE -ne 0) {
                throw "M4-03 strict delivery visuals gate FAILED (exit code $LASTEXITCODE)."
            }
        }
    } else {
        Write-Host "[verify-desktop] Skipping M4-03 full-coverage strict gate because -Cameras/-Conditions filter is active."
    }
}

Write-Host "[verify-desktop] PASS: Native GPU delivery visual verification complete."
exit 0
