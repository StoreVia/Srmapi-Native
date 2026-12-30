<div align="center">

<img src="docs/images/app-icon.svg" width="112" alt="Srmapi app icon">

# Srmapi

**Attendance, timetable, marks and CGPA for SRM University AP students**

Free and open source. On Google Play for Android, with an unsigned iPhone build in [Releases](https://github.com/StoreVia/Srmapi-Native/releases). Your password goes only to the college site.

<a href="https://play.google.com/store/apps/details?id=com.srmapi.app"><img src="docs/images/google-play.svg" height="48" alt="Open in Google Play"></a>

[Releases](https://github.com/StoreVia/Srmapi-Native/releases) · [Development](docs/development.md) · [Contributing](CONTRIBUTING.md) · [Privacy](https://srmapi.mrpan.in/privacy/mobile)

</div>

<br>

<p align="center">
  <img src="store-assets/phone-screenshots/01-attendance.png" width="32%" alt="Attendance for every subject, with the classes you can skip">
  <img src="store-assets/phone-screenshots/03-timetable.png" width="32%" alt="Timetable with the current and next class">
  <img src="store-assets/phone-screenshots/06-cgpa-calculator.png" width="32%" alt="CGPA calculator with a projected CGPA">
</p>

## Features

<table>
  <tr>
    <td width="33%" valign="top"><img src="docs/images/icons/attendance.svg" width="40" alt=""><br><br><b>Attendance</b><br>Plan bunks, add future classes, and try a What If.</td>
    <td width="33%" valign="top"><img src="docs/images/icons/code.svg" width="40" alt=""><br><br><b>Attendance code</b><br>Submit the class code and see today's classes update below it.</td>
    <td width="33%" valign="top"><img src="docs/images/icons/hourly.svg" width="40" alt=""><br><br><b>Hourly and history</b><br>Every hour of every day, and a daily history kept on the phone.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/images/icons/timetable.svg" width="40" alt=""><br><br><b>Timetable</b><br>Your week, the class you are in, the next one, and your subjects.</td>
    <td valign="top"><img src="docs/images/icons/marks.svg" width="40" alt=""><br><br><b>Marks and results</b><br>Internal marks, semester results and past internals on one page.</td>
    <td valign="top"><img src="docs/images/icons/cgpa.svg" width="40" alt=""><br><br><b>CGPA calculator</b><br>Try a grade and watch your CGPA change.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/images/icons/feedback.svg" width="40" alt=""><br><br><b>Feedback</b><br>End term feedback for all subjects at once.</td>
    <td valign="top"><img src="docs/images/icons/calendar.svg" width="40" alt=""><br><br><b>Academic calendar</b><br>Holidays, exams and other dates, updated without an app update.</td>
    <td valign="top"><img src="docs/images/icons/accounts.svg" width="40" alt=""><br><br><b>Several accounts</b><br>Save more than one account and switch between them.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/images/icons/compare.svg" width="40" alt=""><br><br><b>Compare</b><br>Your internal marks next to the average of your section or campus.</td>
    <td valign="top"><img src="docs/images/icons/files.svg" width="40" alt=""><br><br><b>Files</b><br>Question papers, slides and notes for every course.</td>
    <td valign="top"><img src="docs/images/icons/vacant.svg" width="40" alt=""><br><br><b>Vacant rooms</b><br>Classrooms that are free now or at any hour of the week.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/images/icons/faculty.svg" width="40" alt=""><br><br><b>Faculty</b><br>Ratings, anonymous comments and teaching timetables of the faculty.</td>
    <td valign="top"><img src="docs/images/icons/widgets.svg" width="40" alt=""><br><br><b>Widgets and themes</b><br>Next class, timetable, attendance and files on the Android home screen, in dark or light.</td>
  </tr>
</table>

## How it works

<p align="center"><img src="docs/images/how-it-works.svg" width="100%" alt="Your phone, then the captcha, then the SRM AP student portal, then the pages in the app"></p>

1. **Sign in.** Your registration number and password are kept in the phone's secure storage. They are sent only to the college site.
2. **Captcha.** The portal shows a captcha at sign in. The app compares each character with a small set of templates that ships inside it, so the image never leaves your phone.
3. **Student portal.** The app talks to `student.srmap.edu.in` over HTTPS, the way a browser does, and picks the data out of the pages it gets back. When the college ends your session, the app signs in again once in the background and repeats the request.
4. **App pages.** A saved page opens at once. It is downloaded again when it is old or when you reload it, and an open page updates by itself.
5. **Srmapi server.** Only Files, Compare, Vacant Rooms and Faculty use it. Files sends no account details. The others ask first, then send your college session, never your password. Comments on faculty are saved without your name or registration number, while ratings keep the registration number so you can change them. When the server is down, every other page keeps working.

## Project structure

| Folder | What it holds |
| --- | --- |
| `src/app` | Routes only. Each file points to a screen |
| `src/features` | One folder for each part of the app, with everything only it uses |
| `src/records` | College pages kept on the phone and when they reload |
| `src/server` | The Srmapi server: Files, Compare, Vacant Rooms and Faculty |
| `src/portal` | The college site: sign in, captcha, requests and page readers |
| `src/storage` | Secure storage, files and preferences |
| `src/shared` | Reusable interface parts, helpers and settings |

A folder may only use the folders below it in this table, and lint checks this. The dark and light colors are in `src/shared/theme`. The Android widgets are a native module in `modules/srmapi-widgets`.

## Start developing

```sh
git clone https://github.com/StoreVia/Srmapi-Native.git
cd Srmapi-Native
npm install
npm run check
```

[Development](docs/development.md) covers running the app on a phone or emulator. [Publishing](docs/publishing.md) covers signing and Google Play releases. Bug reports, ideas and pull requests are welcome, and [Contributing](CONTRIBUTING.md) explains how to send them.

## License

[MIT](LICENSE). You can use, change, share and sell it freely, as long as the copyright notice stays with it. The icons on this page are from [Lucide](https://lucide.dev), under the [ISC License](docs/images/icons/LICENSE).

Srmapi is an unofficial app. It is not owned, run or endorsed by SRM University AP.