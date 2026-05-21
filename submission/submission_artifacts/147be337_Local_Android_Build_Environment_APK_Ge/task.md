# Build Mobile App APK Checklist

- [x] Create portable build tools directory (`mobile/.build-tools/`)
- [x] Download and extract portable OpenJDK 17
- [x] Download and extract Android SDK Command-Line Tools
- [x] Set up directory structure for SDK Manager (`cmdline-tools/latest`)
- [x] Configure dynamic environment variables and auto-accept Android licenses
- [x] Install Android Platform 34 and Build Tools 34.0.0 via SDK Manager
- [x] Run `npx expo prebuild` to generate native Android files
- [x] Compile the APK using `gradlew assembleDebug`
- [x] Copy the generated APK to `mobile/khidmat-ai-debug.apk`
