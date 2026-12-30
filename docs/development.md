# Development

You need Node 22 and Android Studio. The app uses native modules, so Expo Go does not work.

## Run the app

1. Run `npm install`.
2. Create your own Firebase project with the Android package `com.srmapi.app`, and put its `google-services.json` in the project folder.
3. Connect a phone or start an emulator, and run `npm run android`. It asks which device to use, installs the app and starts the dev server on port 4000.

After that, `npm start` is enough until a native package or `app.json` changes. `npm run prebuild` updates the `android/` folder, which is generated from `app.json` and not committed. `npm run android:release` installs a release build.

The iPhone app is not built locally. GitHub generates its project and builds it during a [release](publishing.md#iphone-app). The owner's private statistics page is optional and has [its own guide](owner-page.md).

## Check the code

`npm run check` runs the type check, lint and tests. The same check runs on GitHub for every pull request.

## Settings for testing

`EXPO_PUBLIC_SERVER_URL` points Files, Compare, Vacant Rooms and Faculty at another copy of the Srmapi server, and `EXPO_PUBLIC_UPDATES_URL` points the update popup at another file. Put them in `.env`. The phone cannot reach `localhost` on your computer, so use its network address or `adb reverse`.

## Top card button

`TOP_CARD_BUTTON` in `src/shared/config/app.ts` controls the button under Relogin. Set `enabled` to `true` or `false`, and `page` to a page name from `src/shared/config/tabs.ts`. The button takes its label from that page.

## Android widgets

The widgets are native code in `modules/srmapi-widgets`. The app saves their content in `src/features/widgets` whenever the timetable or attendance changes, and clears it on logout. The timetable widgets move to the next class by themselves. Build the app again after changing the native code.

## Reload times

Each page has its own reload time in `src/records/resources.ts`. The attendance code, marks and results pages also reload every time you open them. Timed reloads stop while the app is in the background.