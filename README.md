# Sleep Discipline

Minimalistická aplikácia pre Android, ktorá ti pomáha držať sa večierky a ráno vstať. Nastavíš si čas spánku a budíka, QR kód na vypnutie budíka a dátumy, keď chceš rozvrh vynechať.

## Čo aplikácia vie

- **Večierka** zobrazí uzamykaciu obrazovku nad ostatnými aplikáciami.
- **Budík** zvoní a vibruje. Vypneš ho naskenovaním svojho QR kódu. Môžeš si pridať aj druhý budík, najviac päť minút pred hlavným alebo po ňom.
- **Kalendár výnimiek** umožňuje preskočiť vybrané noci vrátane ich budíkov.
- **Núdzové odomknutie** sprístupní mobil na päť minút po ručnom prepísaní zobrazeného kódu. Dĺžku kódu si nastavíš od 50 do 100 znakov.

Rozvrh aj QR kód sa ukladajú v telefóne.

## Stiahnutie a inštalácia

Hotové APK je určené pre telefóny s **Androidom 8.1 alebo novším** a procesorom **ARM64**.

1. Stiahni alebo skopíruj súbor `app-release.apk` do telefónu. Po lokálnom zostavení je v priečinku `android/app/build/outputs/apk/release/`.
2. Otvor APK v aplikácii **Súbory**. Ak si Android vypýta povolenie na inštaláciu z tohto zdroja, povoľ ho.
3. Ťukni na **Inštalovať** a otvor **Sleep Discipline**.

Ak máš telefón pripojený cez USB a zapnuté ladenie USB, môžeš APK nainštalovať aj z terminálu.

```powershell
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

## Prvé nastavenie

1. V aplikácii otvor **Permissions** a povoľ zobrazovanie nad inými aplikáciami, budíky a pripomienky, upozornenia a celoobrazovkové budíky, ak ich tvoja verzia Androidu ponúka.
2. Otvor **Set up wake QR code → Generate**. Zobraz QR kód na inom zariadení alebo ho vytlač. Cez **Test scanning** povoľ prístup ku kamere a over, že ho telefón načíta.
3. Nastav **Bedtime** a **Wake-up**, potom stlač **Save**. Rozvrh funguje aj po návrate na plochu. Ak telefón obmedzuje beh aplikácií na pozadí, povoľ ho v nastaveniach batérie pre Sleep Discipline.
4. Ak chceš vynechať konkrétnu noc, otvor **Skip dates → Add date** a vyber dátum začiatku večierky. Vráť sa na hlavnú obrazovku a stlač **Save**. Bežný rozvrh obnovíš odstránením dátumu zo zoznamu a opätovným uložením.

Na prvú skúšku nastav večierku o dve minúty a budík o desať minút. Prejdi na plochu a over, že sa zobrazí uzamykacia obrazovka, núdzový kód odomkne mobil a QR kód vypne budík.

## Zostavenie APK zo zdrojového kódu

Na zostavenie potrebuješ Node.js 24.3 alebo novší v rade 24, JDK 17 alebo 21 a Android SDK. V Android Studiu doinštaluj SDK Platform 37.0, Build Tools 37.0.0, NDK 27.1.12297006 a CMake 3.22.1. Nastav premenné `JAVA_HOME` a `ANDROID_HOME`.

Otvor PowerShell v priečinku projektu a spusti nasledujúce príkazy.

```powershell
npm.cmd ci
npx.cmd expo prebuild --platform android
Set-Location android
.\gradlew.bat assembleRelease "-PreactNativeArchitectures=arm64-v8a"
Set-Location ..
```

Výsledné APK nájdeš v `android/app/build/outputs/apk/release/app-release.apk`. Funguje samostatne aj bez Metro.

### Kontrola projektu

```powershell
npm.cmd run typecheck
New-Item -ItemType Directory -Force .android-build/test-classes
javac -d .android-build/test-classes modules/sleep-discipline/android/src/main/java/com/sleepdiscipline/nativebridge/NightSchedule.java tests/NightScheduleTest.java
java -cp .android-build/test-classes NightScheduleTest
```
