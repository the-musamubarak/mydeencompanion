# Writes android/keystore.properties for release signing.
# Asks for the key password (hidden as you type), checks it against the key, then saves it.
#   npm run keystore
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$android = Join-Path $root 'android'
$jks = Join-Path $android 'my-deen-release.jks'
$props = Join-Path $android 'keystore.properties'

if (-not (Test-Path $jks)) { throw "No key found at $jks. Create it first with keytool (see the README)." }

$keytool = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin\keytool.exe' } else { 'C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe' }
if (-not (Test-Path $keytool)) { throw "keytool not found at $keytool. Install Android Studio or set JAVA_HOME." }

$secure = Read-Host 'Key password (the one you chose when creating the key)' -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
if (-not $plain) { throw 'No password entered.' }

# Check it opens the key before saving (password passed through an environment variable, never printed)
$env:MDC_KS_PASS = $plain
& $keytool -list -keystore $jks -alias mydeen -storepass:env MDC_KS_PASS *> $null
$ok = $LASTEXITCODE -eq 0
Remove-Item Env:MDC_KS_PASS
if (-not $ok) {
  $plain = $null
  throw 'That password does not open the key. Try again, or delete android\my-deen-release.jks and create a new key.'
}

# Properties files treat backslashes as escapes, so double them
$escaped = $plain -replace '\\', '\\'
@"
# Release signing for My Deen Companion. Keep this file and the .jks private, and back both up.
storeFile=my-deen-release.jks
storePassword=$escaped
keyAlias=mydeen
keyPassword=$escaped
"@ | Set-Content -Path $props -Encoding ascii
$plain = $null; $escaped = $null

Write-Host "Saved. The password opens the key. Now run: npm run apk:release" -ForegroundColor Green
