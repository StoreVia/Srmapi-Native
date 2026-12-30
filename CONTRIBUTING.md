# Contributing to Srmapi

Bug reports, ideas and pull requests are welcome.

## Report a bug or suggest a feature

Open an [issue](https://github.com/StoreVia/Srmapi-Native/issues). For a bug, say:

- which page it happens on and what you expected
- your phone, its Android or iOS version, and the app version from Settings
- the steps that make it happen

Never post your registration number, password, session ID, or a screenshot that shows them. If you found a security problem, email srmapi.dev@gmail.com instead of opening an issue.

## Send a change

1. For anything larger than a small fix, open an issue first so we can agree on it.
2. Fork the repository and create a branch from `main`.
3. Set the project up as described in [Development](docs/development.md).
4. Make the change, and add or update tests for the logic you touch.
5. Run `npm run check`. It must pass, and it also runs on every pull request.
6. Open a pull request that says what changed and how you tested it. Add screenshots for changes people can see.

## Rules for the app

- Student data goes only to the college site. The Srmapi server is used by Files, Compare, Vacant Rooms and Faculty alone, through `src/server`. Don't send student data anywhere else, and never send a password to it.
- Keep network use low. Use the saved pages in `src/records` before downloading again.
- Passwords stay in secure storage on the phone.
- Test data must be invented. Don't put real names, registration numbers or pages from an account in tests.
- Import `Text` from `@/shared/ui/Text` and create styles with `createThemedStyles` from `@/shared/theme/styles`, so pages fit every screen size in dark and light. Pages that are always black use `createStyles` from `@/shared/lib/scale`.

## Where files go

Put a file with the feature that uses it. Move it to `src/shared` only when a second feature needs it and it knows nothing about either one.

Every feature uses the same folder names, and only the ones it needs:

| Path in `src/features/<name>` | What goes there |
| --- | --- |
| `screens/` | One file for each page, named `SomethingScreen.tsx` |
| `components/` | Parts of those pages |
| `hooks/` | React state and effects |
| `lib/` | Plain logic without React, with its tests in `lib/__tests__` |
| `data/`, `assets/` | Fixed content and images |
| `types.ts` | Types shared inside the feature |
| `index.ts` | The only file other features may import |

- A route in `src/app` is one line that points to a screen.
- Use relative imports inside a feature and `@/` everywhere else.

## Code style

- No comments in code. Use clear names instead.
- Each import on one line.
- Each stylesheet entry on one line.
- Function parameters on one line unless the line gets very long.
- No empty line at the end of a file.

## Files that must stay private

Git ignores `google-services.json`, `GoogleService-Info.plist`, `.env` files except `.env.example`, and everything in `credentials/` except `example.keystore` and `example.signing.properties`. Never add keys, passwords or signing files to a commit.

## License

By contributing, you agree that your work is shared under the [MIT License](LICENSE).