# Builds My Deen Companion for Android and copies the result into ./apk-output
#
#   npm run apk            -> debug APK (installs on any phone for testing)
#   npm run apk:release    -> signed release APK + AAB (.aab is what the Play Store wants)
#
# Needs: Node, JDK 21 and the Android SDK (Android Studio installs both).

param([switch]$Release)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Magenta }

# Find Java: JAVA_HOME, else the JDK bundled with Android Studio
if (-not $env:JAVA_HOME) {
  $jbr = 'C:\Program Files\Android\Android Studio\jbr'
  if (Test-Path $jbr) { $env:JAVA_HOME = $jbr }
  else { throw 'Java not found. Install Android Studio, or set JAVA_HOME to a JDK 21.' }
}
# Point Gradle at the Android SDK if local.properties is missing
$localProps = Join-Path $root 'android\local.properties'
if (-not (Test-Path $localProps)) {
  $sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
  if (-not (Test-Path $sdk)) { throw "Android SDK not found at $sdk. Open Android Studio once to install it." }
  "sdk.dir=$($sdk -replace '\\','\\')" | Set-Content -Encoding ascii $localProps
}

Step 'Building the web app'
npm run build
if ($LASTEXITCODE) { throw 'Web build failed' }

Step 'Copying it into the Android project'
npx cap sync android
if ($LASTEXITCODE) { throw 'cap sync failed' }

Push-Location (Join-Path $root 'android')
try {
  if ($Release) {
    if (-not (Test-Path 'keystore.properties')) {
      throw 'android\keystore.properties is missing. Copy keystore.properties.example and fill it in (see README).'
    }
    if (Select-String -Path 'keystore.properties' -Pattern '=\s*CHANGE_ME\s*$' -Quiet) {
      throw 'android\keystore.properties still says CHANGE_ME. Put your key password on both password lines and save the file (Ctrl+S).'
    }
    Step 'Building signed release APK and AAB'
    .\gradlew.bat assembleRelease bundleRelease
  } else {
    Step 'Building debug APK'
    .\gradlew.bat assembleDebug
  }
  if ($LASTEXITCODE) { throw 'Gradle build failed' }
} finally { Pop-Location }

# Copy outputs, named with the version, into apk-output/
$version = (Select-String -Path 'android\app\build.gradle' -Pattern 'versionName "(.+)"').Matches[0].Groups[1].Value
$out = Join-Path $root 'apk-output'
New-Item -ItemType Directory -Force $out | Out-Null
$base = "MyDeenCompanion-v$version"
if ($Release) {
  Copy-Item 'android\app\build\outputs\apk\release\app-release.apk' (Join-Path $out "$base-release.apk") -Force
  Copy-Item 'android\app\build\outputs\bundle\release\app-release.aab' (Join-Path $out "$base-release.aab") -Force
} else {
  Copy-Item 'android\app\build\outputs\apk\debug\app-debug.apk' (Join-Path $out "$base-debug.apk") -Force
}

Step "Done. Files in $out"
Get-ChildItem $out | Format-Table Name, @{n='Size (MB)';e={[math]::Round($_.Length/1MB,1)}}, LastWriteTime -AutoSize
