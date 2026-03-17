# Aetheris Native Deployment Guide

## Distribution Targets
- **macOS**: DMG, App Bundle (Universal for Intel/Apple Silicon).
- **Windows**: MSI, EXE (NSIS).
- **Linux**: AppImage, Deb, RPM.
- **Mobile**: TestFlight (iOS), APK (Android).

## Building for Production
To generate the final standalone executable:
```bash
npm run build-app
```
The binaries will be located in `src-tauri/target/release/bundle/`.

## App Signing
- For macOS: Requires an Apple Developer ID.
- For Windows: Requires a code signing certificate to avoid "SmartScreen" warnings.

## Independent Mode
This app is designed to run **offline**. No internet is required after the initial installation.
