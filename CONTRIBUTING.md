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
3. Set the project up as described in [Run it](README.md#run-it).
4. Make the change, and add or update tests for the logic you touch.
5. Run `npm run check`. It must pass, and it also runs on every pull request.
6. Open a pull request that says what changed and how you tested it. Add screenshots for changes people can see.

## Rules for the app

- The app talks only to the college site. Don't add a server or send student data anywhere else.
- Keep network use low. Use the saved pages in `src/store` before downloading again.
- Passwords stay in secure storage on the phone.
- Test data must be invented. Don't put real names, registration numbers or pages from an account in tests.
- Import `Text` from `@/components/ui/Text` and create styles with `createStyles` from `@/lib/scale`, so pages fit every screen size.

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