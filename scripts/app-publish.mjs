import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const REPOSITORY = 'StoreVia/Srmapi-Native';
const WORKFLOW = 'play-release.yml';
const TRACK = 'production';
const DEFAULT_NOTE = 'General bug fixes and stability improvements.';
const FILES = ['app.json', 'package.json', 'package-lock.json', 'changelog.json'];

const root = join(import.meta.dirname, '..');
const read = file => readFileSync(join(root, file), 'utf8');
const write = (file, contents) => writeFileSync(join(root, file), contents);
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const fail = message => {
  console.error(`\napp:publish: ${message}`);
  process.exit(1);
};

const { version: currentVersion, android } = JSON.parse(read('app.json')).expo;
const currentCode = android.versionCode;
const nextVersion = value => value.split('.').map((part, index, parts) => index === parts.length - 1 ? Number(part) + 1 : part).join('.');

const prompt = createInterface({ input, output, terminal: input.isTTY });
const lines = prompt[Symbol.asyncIterator]();
const ask = async question => {
  output.write(question);
  const { value, done } = await lines.next();
  return done ? '' : value.trim();
};

if (git('rev-parse', '--abbrev-ref', 'HEAD') !== 'main') fail('switch to the main branch first');
git('fetch', 'origin', 'main', '--tags');
if (git('rev-list', '--count', 'HEAD..origin/main') !== '0') fail('GitHub has newer commits, run git pull first');

const dirty = git('status', '--porcelain');
if (dirty) {
  if (FILES.some(file => dirty.split('\n').some(line => line.endsWith(` ${file}`)))) fail(`commit your changes to ${FILES.join(', ')} first`);
  console.log(`\nUncommitted changes are not included in the release:\n${dirty}`);
  if ((await ask('\nContinue anyway? (y/N) ')).toLowerCase() !== 'y') fail('stopped');
}

const released = !!git('tag', '--list', `v${currentVersion}`);
const suggested = released ? nextVersion(currentVersion) : currentVersion;
const version = await ask(`\nVersion to publish (app.json has ${currentVersion}) [${suggested}]: `) || suggested;
if (!/^\d+(\.\d+){1,3}$/.test(version)) fail(`"${version}" is not a version like 1.0.1`);
if (git('tag', '--list', `v${version}`)) fail(`${version} was already published`);
const versionCode = released ? currentCode + 1 : currentCode;

console.log(`\nRelease notes, one point per line. Press Enter on an empty line to finish.\nThis line is always added: ${DEFAULT_NOTE}`);
const points = [];
for (let line = await ask('  • '); line; line = await ask('  • ')) points.push(line.replace(/^[•\-*]\s*/, ''));
const changes = [...points, DEFAULT_NOTE];
const notes = [`What's new in ${version}`, '', ...changes.map(point => `• ${point}`)].join('\n');
if (notes.length > 500) fail(`the release notes are ${notes.length} characters, Google Play allows 500`);

console.log(`\nVersion      : ${currentVersion} → ${version}\nVersion code : ${currentCode} → ${versionCode}\nTrack        : ${TRACK}\n\n${notes}\n`);
const confirmed = (await ask('Publish this release? (y/N) ')).toLowerCase() === 'y';
prompt.close();
if (!confirmed) fail('cancelled, nothing changed');

write('changelog.json', JSON.stringify([{ version, notes: changes }, ...JSON.parse(read('changelog.json')).filter(release => release.version !== version)], null, 2));
if (version !== currentVersion || versionCode !== currentCode) {
  write('app.json', read('app.json').replace(/("version":\s*")[^"]+/, `$1${version}`).replace(/("versionCode":\s*)\d+/, `$1${versionCode}`));
  write('package.json', read('package.json').replace(/("version":\s*")[^"]+/, `$1${version}`));
  const lock = JSON.parse(read('package-lock.json'));
  lock.version = version;
  lock.packages[''].version = version;
  write('package-lock.json', `${JSON.stringify(lock, null, 2)}\n`);
}
git('commit', '-m', `Release ${version}`, '--', ...FILES);
git('tag', `v${version}`);
git('push', '--atomic', 'origin', 'main', `v${version}`);

const page = `https://github.com/${REPOSITORY}/actions/workflows/${WORKFLOW}`;
try {
  execFileSync('gh', ['workflow', 'run', WORKFLOW, '-R', REPOSITORY, '--ref', 'main', '-f', `version=${version}`, '-f', `notes=${notes}`, '-f', `track=${TRACK}`], { stdio: 'inherit' });
} catch {
  fail(`${version} is pushed but the build did not start. Run gh auth login, then start it from ${page}`);
}
console.log(`\nBuild started: ${page}\nWhen it finishes, ${version} goes to Google for review on the ${TRACK} track, and its GitHub release gets the Google Play link and the unsigned iPhone app.`);