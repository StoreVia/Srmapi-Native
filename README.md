# Srmapi

An unofficial Android and iPhone app for the SRM University AP student portal. It talks directly to `student.srmap.edu.in`. There is no server in between.

Not owned, run or endorsed by SRM University AP.

## Features

- Attendance with bunk planning, future classes, OD/ML adjustment and a What If calculator
- Attendance code submission
- Hourly attendance and a daily attendance history kept on the phone
- Timetable and subjects
- Internal marks, past internals, semester results and a CGPA calculator
- End term feedback for all subjects at once
- Academic calendar
- Several saved accounts

## How it works

| Folder | What it holds |
| --- | --- |
| `src/app` | Routes only. Each file points to a screen |
| `src/features` | One folder for each part of the app, such as `attendance` or `timetable`, with everything only it uses |
| `src/records` | College pages kept on the phone, when they reload, and the attendance history |
| `src/portal` | The college site: sign in, captcha, requests, page readers and submissions |
| `src/storage` | Secure storage, files and preferences |
| `src/shared` | Reusable parts that know nothing about a feature: `ui`, `lib` and `config` |

A folder may only use the folders below it in this table. Lint checks this. [CONTRIBUTING.md](CONTRIBUTING.md#where-files-go) says where a new file goes.

A page is shown from the phone first and downloaded again when it is old, when you reload it, and, for the attendance code, marks and results pages, every time you open it. An open page also reloads by itself while the app is in front. The times are in `src/records/resources.ts`. When a request shows that the college site ended the session, the app signs in once in the background and repeats that request.

## Run it

You need Node 22, and Android Studio or Xcode. The app uses native modules, so Expo Go does not work.

1. Run `npm install`.
2. Create your own Firebase project with the Android package `com.srmapi.app` and the iPhone bundle ID `com.srmapi.in`, and put `google-services.json` and `GoogleService-Info.plist` in the project folder.
3. Run `npm run android` or `npm run ios`.

`android/` and `ios/` are generated from `app.json` and are not committed.

## Check it

`npm run check` runs the type check, lint and tests.

## Build for the Play Store

1. Put your upload keystore in `credentials/`. Git ignores everything in this folder except the two example files. Keep a backup of the keystore somewhere safe.
2. Copy `credentials/example.signing.properties` to `credentials/signing.properties` and fill in your real values. `storeFile` is the file name inside `credentials/`. `credentials/example.keystore` only shows the format and must not be used to publish.
3. Raise `version` and `android.versionCode` in `app.json`.
4. Run `npm run bundle:play`. The bundle is written to `android/app/build/outputs/bundle/release/app-release.aab`.

Without `credentials/signing.properties` the release build is signed with the debug key, which the Play Store rejects.

## Publish from GitHub

`npm run app:publish` asks for the version and the release notes, updates the version files, pushes to `main` and starts the **Play Store release** workflow in this repository. The workflow builds and signs the bundle and sends it to Google Play. It needs the GitHub CLI, signed in with write access.

The workflow can also be started from the Actions tab. The track `none` only builds and sends nothing to Google.

Create a GitHub environment named `play-store` that only allows the `main` branch, with these secrets:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The upload keystore, encoded as base64 |
| `ANDROID_SIGNING_PROPERTIES` | The contents of `credentials/signing.properties` |
| `GOOGLE_SERVICES_JSON` | The contents of `google-services.json` |
| `PLAY_SERVICE_ACCOUNT_JSON` | The key of a Google service account that may release the app in Play Console |
| `OWNER_HASH` | The value of `EXPO_PUBLIC_OWNER_HASH` |

Workflows started by pull requests cannot read these secrets.

## Owner analytics page

The Analytics tab reads Google Analytics straight from the phone. The app holds no key: Google returns the numbers only to a Google account that has access to the analytics property. The app also shows the tab, opens the page and asks Google only for the owner's registration number, stored as a SHA-256 hash in `EXPO_PUBLIC_OWNER_HASH` when the app is built, but a changed copy of the app could skip that check. The Google account is what protects it.

1. In Google Analytics, open Admin, then Property details, and copy the property ID (digits only) to `extra.insights.propertyId` in `app.json`.
2. In Google Cloud, open the same project as Firebase and turn on the Google Analytics Data API.
3. In Google Auth Platform, set up the consent screen. Choose the Personal audience if it is offered. With External, publish the app, because sign in expires every 7 days while it is in testing.
4. In Google Auth Platform, open Clients and create an Android client with the package `com.srmapi.app` and the SHA-1 of the key that signs the build. Every signing key needs its own client: the debug key, your upload key and the Play app signing key.
5. For iPhone, also create an iOS client with the bundle ID `com.srmapi.in` and copy its client ID to `extra.insights.iosClientId` in `app.json`.
6. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_OWNER_HASH` to the SHA-256 hash of your registration number in capitals. Without it nobody sees the tab.
7. Build the app again and tap Connect Google in the Analytics tab.

Property and client IDs are not secrets.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). You can use, change, share and sell it freely, as long as the copyright notice stays with it.