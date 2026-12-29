# Publishing

## Release a version

`npm run app:publish` asks for the version and the release notes, updates the version files, pushes to `main` with a version tag, and starts the **Play Store release** workflow. It needs the GitHub CLI, signed in with write access.

The workflow builds and signs the bundle and sends it to Google Play for review. After the upload, it creates a [GitHub release](https://github.com/StoreVia/Srmapi-Native/releases) that links to Google Play.

If the workflow fails, fix the cause and choose **Re-run failed jobs** on that run. Running `npm run app:publish` again would start a new version.

You can also start the workflow from the Actions tab. The track `none` only builds and sends nothing to Google.

## Secrets

Create a GitHub environment named `play-store` that only allows the `main` branch, with these secrets:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The upload keystore, encoded as base64 |
| `ANDROID_SIGNING_PROPERTIES` | The contents of `credentials/signing.properties` |
| `GOOGLE_SERVICES_JSON` | The contents of `google-services.json` |
| `PLAY_SERVICE_ACCOUNT_JSON` | The key of a Google service account that may release the app in Play Console |
| `OWNER_HASH` | The value of `EXPO_PUBLIC_OWNER_HASH`, for the [owner page](owner-page.md) |

Repository secrets with the same names also work. Workflows started by pull requests from forks cannot read either kind.

## Build on your own computer

1. Put your upload keystore in `credentials/`. Git ignores everything in this folder except the two example files. Keep a backup of the keystore somewhere safe.
2. Copy `credentials/example.signing.properties` to `credentials/signing.properties` and fill in your real values. `storeFile` is the file name inside `credentials/`. `credentials/example.keystore` only shows the format and must not be used to publish.
3. Raise `version` and `android.versionCode` in `app.json`.
4. Run `npm run bundle:play`. The bundle is written to `android/app/build/outputs/bundle/release/app-release.aab`.

Without `credentials/signing.properties` the release build is signed with the debug key, which Google Play rejects.