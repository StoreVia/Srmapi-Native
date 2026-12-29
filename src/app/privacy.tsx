import { LegalPage } from '@/components/ui/LegalPage';
import { SUPPORT_EMAIL } from '@/config/app';

const SECTIONS = [
  { title: 'Who we are', text: 'Srmapi is an unofficial app made by students. It is not owned, run or endorsed by SRM University AP.' },
  { title: 'Where your data goes', text: 'The app talks directly to the student portal at student.srmap.edu.in. There is no Srmapi server in between, so we never receive your password, marks, attendance or profile.' },
  { title: 'What is kept on your phone', text: 'Your registration number, password, portal session and saved accounts are kept in the secure storage of your phone. The pages you open, such as attendance, timetable, marks, results, profile and photo, are saved in the private storage of the app so they open quickly and work without internet. An attendance copy is also saved for each day the app loads it. None of this is included in Android backups.' },
  { title: 'How your password is used', text: 'It is sent only to the student portal, over an encrypted connection, when you sign in and when the portal ends your session and the app signs you in again.' },
  { title: 'Usage statistics', text: 'The app uses Google Analytics for Firebase to count which pages are opened, whether actions such as submitting an attendance code or feedback worked, and basic device details such as model, system version and country. Google gives each installation a random identifier. We do not send your registration number, name, password, marks, attendance, codes or comments. This is part of the app and has no switch. It stops when you uninstall the app.' },
  { title: 'Deleting your data', text: 'In Settings you can clear the saved pages and history, or remove an account together with its password. Uninstalling the app on Android removes everything. On an iPhone, remove your accounts in Settings before uninstalling, because the system can keep secure storage after an app is removed.' },
  { title: 'Children', text: 'The app is meant for students of SRM University AP and not for children under 13.' },
  { title: 'Contact', text: `Questions or requests: ${SUPPORT_EMAIL}` }
];

export default function PrivacyScreen() {
  return <LegalPage title="Privacy Policy" updated="29 December 2026" sections={SECTIONS} />;
}