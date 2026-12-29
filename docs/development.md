# Development

You need Node 22, and Android Studio or Xcode. The app uses native modules, so Expo Go does not work.

## Run the app

1. Run `npm install`.
2. Create your own Firebase project with the Android package `com.srmapi.app` and the iPhone bundle ID `com.srmapi.in`. Put its `google-services.json` and `GoogleService-Info.plist` in the project folder.
3. Run `npm run android` or `npm run ios`.

`android/` and `ios/` are generated from `app.json` and are not committed. The owner's private statistics page is optional and has [its own guide](owner-page.md).

## Check the code

`npm run check` runs the type check, lint and tests. The same check runs on GitHub for every pull request.

## Reload times

Each page has its own reload time in `src/records/resources.ts`. The attendance code, marks and results pages also reload every time you open them. Timed reloads stop while the app is in the background.