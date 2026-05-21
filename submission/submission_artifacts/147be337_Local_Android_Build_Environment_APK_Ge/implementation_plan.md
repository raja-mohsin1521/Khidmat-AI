# Local Android Build Environment & APK Generation Plan

This plan details the process for setting up a self-contained, local Android Build Environment on your Windows machine and compiling the KhidmatAI mobile application into a working `.apk` file. 

## Approach

Since the system does not have Java (JDK) or the Android SDK installed globally, we will build a **fully automated, self-contained, portable build workspace** inside the `mobile/.build-tools/` directory. This avoids cluttering your global system paths or registry and guarantees that all required tools are perfectly matched to Expo SDK 54 requirements.

### Toolchain Specification
1. **Java Development Kit (JDK 17)**: We will download the latest Eclipse Temurin OpenJDK 17 (recommended for Expo SDK 54) in a portable ZIP format and extract it.
2. **Android SDK Command-Line Tools**: We will download the official Google Android SDK Command-line Tools (`cmdline-tools`) ZIP, extract it, and configure it correctly.
3. **Android SDK Packages**: We will automatically download the required Android Platform (`android-34`), Build Tools (`34.0.0`), and Platform Tools (`adb`, etc.) using the extracted `sdkmanager`.
4. **Expo Prebuild**: We will generate the native `android` folder in the mobile app using `npx expo prebuild`.
5. **Gradle Compile**: We will invoke `./gradlew assembleDebug` to compile a fully testable local debug APK.

---

## Proposed Steps & Scripts

We will create a master orchestration script `mobile/build-apk.ps1` to execute all steps.

### Step 1: Create Orchestrator Script `mobile/build-apk.ps1`
This PowerShell script will:
- Check if tools are already downloaded (to enable fast resumes if interrupted).
- Download and extract OpenJDK 17.
- Download and extract Android Command Line Tools.
- Arrange directory structure so `sdkmanager` runs correctly (under `cmdline-tools/latest/bin`).
- Configure dynamic environment variables for the session (`JAVA_HOME`, `ANDROID_HOME`, `PATH`).
- Auto-accept Android SDK licenses (injecting `y` into `sdkmanager --licenses`).
- Install Platform 34 and Build Tools 34.0.0.
- Run `npx expo prebuild --platform android` to generate the native codebase.
- Compile the APK by running `.\gradlew.bat assembleDebug` in the `android` folder.
- Copy the final `.apk` to a convenient location `mobile/khidmat-ai-debug.apk`.

### Step 2: Directory Layout
All build tools will reside inside a `.build-tools` folder:
- `mobile/.build-tools/jdk/` (OpenJDK 17)
- `mobile/.build-tools/android-sdk/` (Android SDK Root)
  - `mobile/.build-tools/android-sdk/cmdline-tools/latest/` (Command Line Tools)
  - `mobile/.build-tools/android-sdk/platforms/` (Android API Platforms)
  - `mobile/.build-tools/android-sdk/build-tools/` (Gradle Build Tools)

---

## Verification Plan

### Automated Tests
- The script will automatically verify:
  1. Success of JDK download and extraction.
  2. Success of SDK Command-line Tools download and extraction.
  3. Acceptance of Android SDK licenses.
  4. Native prebuild generation (`android/app` folder exists).
  5. Gradle build success.

### Manual Verification
- We will locate the compiled `.apk` file at `mobile/khidmat-ai-debug.apk`.
- We will provide a direct path to the file for easy installation on your physical device or emulator.
