# Publishing

## Release a version

`npm run app:publish` asks for the version and the release notes, updates the version files and `changelog.json`, pushes to `main` with a version tag, and starts the **Play Store release** workflow. It needs the GitHub CLI, signed in with write access.

The workflow builds and signs the bundle and sends it to Google Play for review. After the upload, it creates a [GitHub release](https://github.com/StoreVia/Srmapi-Native/releases) with the release notes, `updates.json` and the unsigned iPhone app. The app reads `updates.json` when it opens and shows the notes of every newer version, so a version is announced as soon as its GitHub release exists, even if Google Play is still reviewing it.

If the workflow fails, fix the cause and choose **Re-run failed jobs** on that run. Running `npm run app:publish` again would start a new version.

You can also start the workflow from the Actions tab. The track `none` only builds and sends nothing to Google.

## iPhone app

The workflow generates the iOS project on a GitHub Mac, builds it without signing and adds `Srmapi-<version>-ios-unsigned.ipa` to the version's GitHub release. iPhones only install signed apps, so whoever downloads the file has to sign it with their own Apple account, for example with a sideloading tool. The build stops early if the Firebase file belongs to another app or project, so change the project ID in `play-release.yml` when you use your own.

To build only the iPhone app for a version that is already published, start the workflow from the Actions tab with that version and the platform `ios`. Nothing is sent to Google.

## Secrets

Create a GitHub environment named `play-store` that only allows the `main` branch, with these secrets:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The upload keystore, encoded as base64 |
| `ANDROID_SIGNING_PROPERTIES` | The contents of `credentials/signing.properties` |
| `GOOGLE_SERVICES_JSON` | The contents of `google-services.json` |
| `GOOGLE_SERVICE_INFO_PLIST` | The contents of `GoogleService-Info.plist`, for the iPhone app `com.srmapi.app` |
| `PLAY_SERVICE_ACCOUNT_JSON` | The key of a Google service account that may release the app in Play Console |
| `IOS_CLIENT_ID` | The iOS OAuth client ID, for the [owner page](owner-page.md) on iPhone |
| `OWNER_HASH` | The value of `EXPO_PUBLIC_OWNER_HASH`, for the [owner page](owner-page.md) |

Repository secrets with the same names also work. Workflows started by pull requests from forks cannot read either kind.

## Build on your own computer

1. Put your upload keystore in `credentials/`. Git ignores everything in this folder except the two example files. Keep a backup of the keystore somewhere safe.
2. Copy `credentials/example.signing.properties` to `credentials/signing.properties` and fill in your real values. `storeFile` is the file name inside `credentials/`. `credentials/example.keystore` only shows the format and must not be used to publish.
3. Raise `version` and `android.versionCode` in `app.json`.
4. Run `npm run bundle:play`. The bundle is written to `android/app/build/outputs/bundle/release/app-release.aab`.

Without `credentials/signing.properties` the release build is signed with the debug key, which Google Play rejects.