$ErrorActionPreference = "Stop"

# Define Paths
$MobileDir = "E:\Compitition\khidmat-ai\mobile"
$BuildToolsDir = Join-Path $MobileDir ".build-tools"
$SdkDir = Join-Path $BuildToolsDir "android-sdk"
$CmdlineToolsDir = Join-Path $SdkDir "cmdline-tools"

# Create directories
Write-Host "=== STEP 1: Creating Build Tools Directories ==="
New-Item -ItemType Directory -Force -Path $BuildToolsDir | Out-Null
New-Item -ItemType Directory -Force -Path $SdkDir | Out-Null
New-Item -ItemType Directory -Force -Path $CmdlineToolsDir | Out-Null

# 1. Download & Extract OpenJDK 17
$JdkZip = Join-Path $BuildToolsDir "openjdk17.zip"

# Find if there is already an extracted JDK directory (name like *jdk*)
$ExtractedJdkFolder = Get-ChildItem -Path $BuildToolsDir -Directory | Where-Object { $_.Name -like "*jdk*" } | Select-Object -First 1

if ($ExtractedJdkFolder) {
    $JdkDir = $ExtractedJdkFolder.FullName
    Write-Host "Found existing extracted JDK folder at: $JdkDir"
} else {
    $JdkDir = Join-Path $BuildToolsDir "jdk"
}

$JdkCheckFile = Join-Path $JdkDir "bin\java.exe"
if (-not (Test-Path $JdkCheckFile)) {
    Write-Host "OpenJDK 17 is missing. Setting up OpenJDK 17..."
    
    # If a previous 'jdk' folder exists, clean it up
    if (Test-Path $JdkDir) {
        Remove-Item -Path $JdkDir -Recurse -Force -ErrorAction SilentlyContinue
    }

    if (-not (Test-Path $JdkZip)) {
        Write-Host "Downloading OpenJDK 17..."
        $JdkUrl = "https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse"
        
        # Use curl.exe if available as it is faster and doesn't buffer in memory
        if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
            Write-Host "Using curl.exe for downloading..."
            curl.exe -L -o $JdkZip $JdkUrl
        } else {
            Write-Host "Using Invoke-WebRequest for downloading..."
            Invoke-WebRequest -Uri $JdkUrl -OutFile $JdkZip -UseBasicParsing
        }
    } else {
        Write-Host "Found existing openjdk17.zip in build tools cache. Skipping download."
    }
    
    Write-Host "Extracting OpenJDK 17 ZIP..."
    # Extract directly into .build-tools root using native tar.exe to avoid file locks
    tar.exe -xf "$JdkZip" -C "$BuildToolsDir"
    
    # Locate the extracted jdk folder dynamically
    $ExtractedJdkFolder = Get-ChildItem -Path $BuildToolsDir -Directory | Where-Object { $_.Name -like "*jdk*" } | Select-Object -First 1
    if ($ExtractedJdkFolder) {
        $JdkDir = $ExtractedJdkFolder.FullName
        $JdkCheckFile = Join-Path $JdkDir "bin\java.exe"
        Write-Host "Located extracted JDK folder: $JdkDir"
    } else {
        Write-Error "ERROR: Failed to find extracted JDK folder!"
    }
    
    if (Test-Path $JdkZip) {
        Remove-Item -Path $JdkZip -Force -ErrorAction SilentlyContinue
    }
    Write-Host "OpenJDK 17 setup complete!"
} else {
    Write-Host "OpenJDK 17 is already installed and verified at $JdkCheckFile."
}

# 2. Download & Extract Android Command-Line Tools
$SdkZip = Join-Path $BuildToolsDir "cmdline-tools.zip"
$LatestDir = Join-Path $CmdlineToolsDir "latest"
$SdkCheckFile = Join-Path $LatestDir "bin\sdkmanager.bat"
if (-not (Test-Path $SdkCheckFile)) {
    Write-Host "Android SDK Command-Line Tools missing. Setting up..."
    
    if (Test-Path $LatestDir) {
        Remove-Item -Path $LatestDir -Recurse -Force -ErrorAction SilentlyContinue
    }
    New-Item -ItemType Directory -Force -Path $LatestDir | Out-Null

    if (-not (Test-Path $SdkZip)) {
        Write-Host "Downloading Android SDK Command-Line Tools..."
        $SdkUrl = "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip"
        
        if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
            Write-Host "Using curl.exe for downloading..."
            curl.exe -L -o $SdkZip $SdkUrl
        } else {
            Write-Host "Using Invoke-WebRequest for downloading..."
            Invoke-WebRequest -Uri $SdkUrl -OutFile $SdkZip -UseBasicParsing
        }
    } else {
        Write-Host "Found existing cmdline-tools.zip in build tools cache. Skipping download."
    }
    
    Write-Host "Extracting Command-Line Tools ZIP directly to 'latest'..."
    # Extract using native tar.exe with strip-components=1 to avoid folders rename/move locks!
    tar.exe -xf "$SdkZip" -C "$LatestDir" --strip-components=1
    
    if (Test-Path $SdkZip) {
        Remove-Item -Path $SdkZip -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Android Command-Line Tools setup complete!"
} else {
    Write-Host "Android Command-Line Tools already installed at $SdkCheckFile."
}

# 3. Configure Dynamic Environment Variables for this session
Write-Host "=== STEP 2: Configuring Session Environment Variables ==="
$env:JAVA_HOME = $JdkDir
$env:ANDROID_HOME = $SdkDir
$env:PATH = "$JdkDir\bin;$LatestDir\bin;" + $env:PATH

# Double check executable paths
Write-Host "Verifying Java installation..."
java -version
Write-Host "Verifying SDK Manager..."
sdkmanager.bat --version

# 4. Accept Android SDK Licenses
Write-Host "=== STEP 3: Accepting Android SDK Licenses ==="
$null = iex "cmd.exe /c `"echo y| sdkmanager.bat --licenses`""

# 5. Install required Platform 34 and Build-Tools 34.0.0
Write-Host "=== STEP 4: Installing Android API Platforms & Build Tools ==="
sdkmanager.bat "platforms;android-34" "build-tools;34.0.0" "platform-tools"

# 6. Ensure NPM Dependencies are Installed
Write-Host "=== STEP 5: Running NPM Install ==="
Set-Location -Path $MobileDir
npm install

# 7. Run Expo Prebuild to Generate Native Android Directory
Write-Host "=== STEP 6: Running Expo Prebuild ==="
npx expo prebuild --platform android --clean

# 8. Set local.properties in android folder
$AndroidDir = Join-Path $MobileDir "android"
if (Test-Path $AndroidDir) {
    Write-Host "Creating local.properties for Gradle..."
    $LocalPropsPath = Join-Path $AndroidDir "local.properties"
    $SdkEscaped = $SdkDir -replace '\\', '\\\\'
    $LocalPropsContent = "sdk.dir=$SdkEscaped"
    Set-Content -Path $LocalPropsPath -Value $LocalPropsContent
} else {
    Write-Error "ERROR: Prebuild did not successfully generate 'android' directory!"
}

# 9. Compile the APK
Write-Host "=== STEP 7: Compiling APK ==="
Set-Location -Path $AndroidDir
.\gradlew.bat assembleRelease

# 10. Copy and verify the final APK
$ApkPath = Join-Path $AndroidDir "app\build\outputs\apk\release\app-release.apk"
$DestApkPath = Join-Path $MobileDir "khidmat-ai-release.apk"
if (Test-Path $ApkPath) {
    Copy-Item -Path $ApkPath -Destination $DestApkPath -Force
    Write-Host "=========================================="
    Write-Host "SUCCESS! Standalone APK compiled locally."
    Write-Host "Output path: $DestApkPath"
    Write-Host "=========================================="
} else {
    Write-Error "ERROR: Compiled APK was not found at $ApkPath"
}
