#!/usr/bin/env bash
# Builds the JusticeVerse Android app (WebView shell that ships the redesigned UI).
# Needs (Ubuntu): apt-get install android-sdk-platform-23 aapt dalvik-exchange zipalign apksigner
# Usage: ./build-apk.sh /path/to/justiceverse-release.jks   (prompts for the keystore password)
set -euo pipefail
cd "$(dirname "$0")"
KS="${1:?path to justiceverse-release.jks}"
AJ=/usr/lib/android-sdk/platforms/android-23/android.jar
(cd ../frontend && REACT_APP_BACKEND_URL= yarn build)
rm -rf assets gen obj out && mkdir -p assets gen obj out
cp -r ../frontend/build assets/www && find assets/www -name "*.map" -delete
aapt package -f -m -0 arsc -J gen -M AndroidManifest.xml -S res -A assets -I "$AJ" -F out/unsigned.apk
javac -source 8 -target 8 -bootclasspath "$AJ" -d obj src/com/justiceverse/app/MainActivity.java gen/com/justiceverse/app/R.java
dalvik-exchange --dex --output=out/classes.dex obj
(cd out && aapt add unsigned.apk classes.dex && zipalign -f -p 4 unsigned.apk aligned.apk)
apksigner sign --ks "$KS" --ks-key-alias justiceverse --out out/JusticeVerse.apk out/aligned.apk
echo "Built android/out/JusticeVerse.apk"
