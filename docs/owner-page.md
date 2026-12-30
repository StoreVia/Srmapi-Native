# Owner analytics page

The Analytics tab reads Google Analytics straight from the phone. The app holds no key: Google returns the numbers only to a Google account that has access to the analytics property. The app also shows the tab, opens the page and asks Google only for the owner's registration number, stored as a SHA-256 hash in `EXPO_PUBLIC_OWNER_HASH` when the app is built, but a changed copy of the app could skip that check. The Google account is what protects it.

1. In Google Analytics, open Admin, then Property details, and copy the property ID (digits only) to `extra.insights.propertyId` in `app.json`.
2. In Google Cloud, open the same project as Firebase and turn on the Google Analytics Data API.
3. In Google Auth Platform, set up the consent screen. Choose the Personal audience if it is offered. With External, publish the app, because sign in expires every 7 days while it is in testing.
4. In Google Auth Platform, open Clients and create an Android client with the package `com.srmapi.app` and the SHA-1 of the key that signs the build. Every signing key needs its own client: the debug key, your upload key and the Play app signing key.
5. For iPhone, also create an iOS client with the bundle ID `com.srmapi.app` and save its client ID in the GitHub secret `IOS_CLIENT_ID`. The iPhone app is built on GitHub, which also needs `OWNER_HASH` and the `GOOGLE_SERVICE_INFO_PLIST` file of the iOS app in the same Firebase project. Without `OWNER_HASH` the tab is missing, and without `IOS_CLIENT_ID` the page cannot connect to Google.
6. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_OWNER_HASH` to the SHA-256 hash of your registration number in capitals. Without it nobody sees the tab.
7. Build the app again and tap Connect Google in the Analytics tab.

Property and client IDs are not secrets.