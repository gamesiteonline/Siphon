import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { flightPath, launchTimes, cruiseTimes, drift, thrust, ENTRY, JET_RATIO, trails } from '../../components/brand/flight.ts';
const read = path => readFileSync(path, 'utf8');
const config = JSON.parse(read('app.json')).expo;
assert.equal(config.android.package,'com.gamesiteonline.siphon');
assert.equal(config.name, 'Siphon');
assert.equal(config.scheme, 'siphon');
assert.equal(config.extra.canInstallApks, false);
assert(!config.plugins.includes('./plugins/withSelfUpdate.js'));
assert(!read('app/_layout.tsx').includes('startUpdates('));
assert(read('app/_layout.tsx').includes('startListUpdates('));
assert.match(read('components/browser/QuickSites.tsx'),/www\.pinterest\.com/);
assert.match(read('components/HeaderBar.tsx'),/cruising=\{dash\} tappable arrive/);
assert.match(read('components/HeaderBar.tsx'),/Siphon/);
assert.match(read('components/brand/MaglevMark.tsx'),/siphon-jet\.png/);
assert.equal(config.android.adaptiveIcon.foregroundImage, config.icon);
assert(config.icon.endsWith('siphon-icon.png'));
for(const times of [launchTimes,cruiseTimes]){
  assert.equal(times.at(0),0);
  assert.equal(times.at(-1),1);
  assert(times.every((v,i)=>!i||v>times[i-1]));
}
for(const screen of [320,384,720]){
  const path=flightPath(12+34*JET_RATIO,screen-12+34,34);
  const i=launchTimes.indexOf(ENTRY);
  assert.equal(launchTimes.length,path.length);
  assert(path[i-1]>=screen-12);
  assert(path[i]<=-(12+34*JET_RATIO));
  assert.equal(path.at(-1),0);
  assert.equal(path[0],0);
}
for(const a of [drift,thrust]){
  assert.equal(a.length,cruiseTimes.length);
  assert.equal(a.at(0),a.at(-1));
}
assert(trails.every(t=>t.offset>0&&t.offset+0.17<1));
console.log('Siphon identity, update isolation, shortcuts and header motion passed');
assert.equal(config.extra.privacyUrl,'https://gamesiteonline.github.io/Siphon/docs/privacy.html');
assert.equal(config.extra.homepage,'https://gamesiteonline.github.io/Siphon/');
for (const f of ['app/settings/about.tsx','constants/aboutCopy.ts','components/settings/StarTicket.tsx','utils/helpLinks.ts','utils/lists/check.ts','utils/update/check.ts']) {
 assert.doesNotMatch(read(f), /Kaos599|harshdayal\.dev|Based on Maglev|Maglev website|Maglev privacy policy|MaglevDownloader/i, f)
}
assert.match(read('app/settings/about.tsx'), /Fahad Mohammed/)
