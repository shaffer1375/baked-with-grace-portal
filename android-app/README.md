# Baked with Grace Android App

Android WebView shell for https://bakedwithgrace-ia.com/.

Package: `com.bakedwithgrace.app`

Version: `1.0.0`

The app keeps the Baked with Grace website and Bakesy ordering pages inside the app. Phone, email, social, map, and other external links open in their appropriate Android apps. File uploads, cookies, JavaScript, DOM storage, back navigation, safe browsing, TLS validation, and an offline fallback are supported.

Build locally with Android SDK 35 and Java 17:

```bash
gradle -p android-app assembleDebug
```

The GitHub Actions workflow uploads an installable debug-signed APK artifact after Android app changes.
