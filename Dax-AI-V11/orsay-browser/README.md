# Dax Browser TV Edition (Orsay)

A first browser-interface prototype for the Samsung Smart TV Legacy Platform used by the 2013 F-series generation. This is not a Tizen application.

## Contents
- config.xml: legacy widget metadata, including keyboard and mouse flags.
- index.html: 960 x 540 TV interface.
- css/browser.css: lightweight TV styling.
- js/browser.js: ES5-compatible controls, search, navigation, bookmarks and history.

## Current prototype behaviour
- Home screen with Google, YouTube, Wikipedia and Bing shortcuts.
- Address bar and web search.
- Website display through an iframe, where the destination allows embedding.
- Back, forward, reload and home controls.
- Save bookmarks with the star control and browse local history using localStorage.
- Keyboard Enter/Escape and remote Back-key handling.
- OPEN FULL PAGE fallback for sites that refuse iframe embedding.

## Important platform limits
The Orsay application runtime uses an older WebKit engine from the 2012-2014 generation. This app does not install a new browser engine and cannot make modern websites compatible if they require newer JavaScript, TLS, codecs or browser APIs. Some major sites block iframe embedding; use OPEN FULL PAGE where possible. Exact behaviour must be tested on the Samsung SDK 4.5 (2013) emulator and the physical UA40F6400AMXRD.

Keyboard and mouse flags are declared in the legacy widget metadata, but actual USB-device support depends on the TV firmware and input hardware.

## Build and test
1. Open this folder as a Samsung Smart TV Legacy Platform / 2013 (SDK 4.5) project in the matching legacy SDK.
2. Validate the widget metadata and package using the SDK packaging tools.
3. Run in the 2013 emulator.
4. Test on the real TV before treating it as install-ready.

No Tizen Studio package, Android APK, or modern widget package is produced by this source folder. Installation and signing depend on the legacy SDK and the TV's developer-mode firmware.

## Next stage
Verify the exact packaging format and key mappings in SDK 4.5, then test real site loading and tune the interface for the F6400.
