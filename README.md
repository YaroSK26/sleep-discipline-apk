# Sleep Discipline

An Android-only Expo development build for the Xiaomi Redmi Note 13 Pro. The schedule and wake QR code are stored on the phone. The app uses a native foreground service for the bedtime overlay and wake alarm.

## New Year’s Eve

Every year, the sleep session whose bedtime falls on December 31 is skipped in the phone’s local time zone. Both wake alarms attached to that session are skipped, even if they fall on January 1. With a 22:00 bedtime and a 06:30 wake time, the December 31 morning alarm rings as usual, the phone stays unlocked on December 31 evening, and normal bedtime resumes at 22:00 on January 1.

Use **Skip dates → Add date** to skip individual nights. Select the date the bedtime starts, then return to the main screen and tap **Save**. The primary and secondary wake alarms for those nights are also skipped. Remove a date from the list and save to restore its schedule.

## Build for Android

Install an LTS release of Node.js supported by React Native 0.88, such as Node 24.3 or newer in the Node 24 series, and JDK 17 or 21. In Android Studio’s SDK Manager, install Android SDK Platform 37.0, Build Tools 37.0.0, NDK 27.1.12297006, and CMake 3.22.1. Set `JAVA_HOME` and `ANDROID_HOME` to your JDK and Android SDK directories.

Install the pinned project dependencies and generate the Android project:

```powershell
npm.cmd ci
npx.cmd expo prebuild --platform android
```

The native dependencies include `expo-dev-client`, `expo-camera`, `expo-crypto`, `expo-modules-core`, `expo-system-ui`, `expo-build-properties`, `@react-native-community/datetimepicker`, `react-native-safe-area-context`, and `react-native-svg`. The wake QR graphic uses `react-native-qrcode-svg`. Android’s AlarmManager, SharedPreferences, MediaPlayer, and vibrator provide scheduling, storage, sound, and vibration.

For development, connect the phone with USB debugging enabled and run `npx.cmd expo run:android`. To build an APK that includes the JavaScript bundle and runs without Metro:

```powershell
Set-Location android
.\gradlew.bat assembleRelease "-PreactNativeArchitectures=arm64-v8a"
Set-Location ..
```

Find the APK at `android/app/build/outputs/apk/release/app-release.apk`. The generated Expo project uses the development signing key for the local release build. For repeat sideloaded updates, use the same signing key for each build. Copy the APK to the phone and open it, allowing installation from the file app when HyperOS asks. Alternatively, run `adb install -r android/app/build/outputs/apk/release/app-release.apk`.

An EAS preview profile is also available with `npx.cmd eas-cli build -p android --profile preview`. EAS Build requires an Expo account and uploads the build sources to EAS.

## First-time setup on HyperOS

1. Open **Permissions** in the app. Enable Autostart and background pop-up windows in the app’s HyperOS settings. Set Battery Saver to **No restrictions** and lock Sleep Discipline in Recent Apps if your version of HyperOS offers that option.
2. Grant **Display over other apps**, **Alarms & reminders**, **Notifications**, and **Full-screen alarms**.
3. Generate the wake QR code. Print a screenshot or display it on another device, then use **Test scanning** to grant camera access and confirm the code works.
4. Set bedtime and wake time, then tap **Save**. Use a short daytime trial to check locking over another app, the emergency unlock, and QR dismissal with the screen off before relying on the alarm overnight.

The bedtime overlay covers ordinary apps. Android retains control of the system UI and emergency access. Full-screen wake behavior depends on HyperOS permissions, and wake sound follows the phone’s alarm volume and Do Not Disturb settings.

## Verify the schedule

```powershell
npm.cmd run typecheck
New-Item -ItemType Directory -Force .android-build/test-classes
javac -d .android-build/test-classes modules/sleep-discipline/android/src/main/java/com/sleepdiscipline/nativebridge/NightSchedule.java tests/NightScheduleTest.java
java -cp .android-build/test-classes NightScheduleTest
```
