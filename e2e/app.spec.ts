import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
/** No accessibility violation, and nothing wider than the screen. Ionic scrolls inside the page, so that scroller is measured too. */
async function check(page: Page) {
  await page.waitForTimeout(700); // page and card transitions are fading in, which axe would read as low contrast
  await page.evaluate(axe);
  const bad = await page.evaluate(async () => (await (window as never as { axe: { run: (o: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run({ rules: { 'target-size': { enabled: true }, 'label-content-name-mismatch': { enabled: true } } })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`));
  expect(bad).toEqual([]);
  for (const width of [320, 375, 820, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `page at ${width}`).toBeLessThanOrEqual(0);
    expect(await page.evaluate(async () => { const c = [...document.querySelectorAll<HTMLIonContentElement>('.ion-page:not(.ion-page-hidden) ion-content')].at(-1)!, s = await c.getScrollElement(); return s.scrollWidth - s.clientWidth; }), `content at ${width}`).toBeLessThanOrEqual(0);
  }
}
const go = (page: Page, name: string) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
const analyze = (page: Page) => page.getByRole('button', { name: 'Analyze Symptoms' }).click();
const results = (page: Page) => page.getByRole('button', { name: 'See My Results' }).click();
/**
 * The heading of the page on screen. While one page replaces another, both are there for a moment, and a slow machine can look
 * just then. So this takes the newest one, and every check on it waits until the right page has arrived.
 */
async function title(page: Page) { const shown = page.locator('ion-router-outlet > .ion-page:not(.ion-page-hidden)'); await expect(shown).toHaveCount(1); return shown.last().getByRole('heading', { level: 1 }); }
const pick = (page: Page, question: string, answer: string) => page.getByRole('group', { name: question }).getByRole('button', { name: answer, exact: true }).click();
async function start(page: Page, text: string, age = '34') {
  await page.goto('/home'); await page.getByLabel('Describe your symptoms').fill(text); await page.getByLabel('Age', { exact: true }).fill(age);
}

test('the landing page leads to the check, and claims only what is true', async ({ page }) => {
  await page.goto('/');
  await expect(await title(page)).toHaveText('Know what yourbody istelling you.');
  await expect(page.getByText('Sample result')).toBeVisible();
  expect(await page.locator('ion-content').innerText()).not.toMatch(/AI|accuracy|80\+|94/);
  await check(page);
  await page.getByRole('button', { name: 'Analyze My Symptoms' }).click();
  await expect(await title(page)).toHaveText('What’s bothering you?');
});

test('from words to a result, with questions that change it', async ({ page }) => {
  await start(page, 'Throbbing headache and I feel sick. No fever.');
  await page.getByLabel('Since when').selectOption({ label: 'Today or yesterday' });
  await check(page);
  await analyze(page);
  await pick(page, 'Do bright lights bother you?', 'Yes');
  await check(page);
  await results(page);
  await expect(await title(page)).toHaveText('See a Doctor Soon');
  await expect(await title(page)).toBeFocused();
  await expect(page.getByRole('listitem').filter({ hasText: 'Migraine on nhs.uk' })).toContainText('Fits well');
  await expect(page.getByRole('img', { name: 'Urgency: Doctor soon' })).toBeVisible();
  await check(page);
  expect(await page.locator('.results').innerText()).not.toContain('%');
  await page.getByRole('button', { name: 'Save, copy or share' }).click();
  await page.getByRole('button', { name: 'Save on this device' }).click();
  await expect(page.getByText('Analysis saved to history')).toBeVisible();
  await go(page, 'History');
  await page.getByRole('button', { name: /See a Doctor Soon/ }).click();
  await expect(page.locator('pre')).toContainText('Does not have: high temperature');
  await go(page, 'Profile');
  await expect(await title(page)).toHaveText('Your profile');
  await expect(page.getByRole('textbox', { name: 'Age' })).toHaveValue('34');
  await check(page);
  await page.getByRole('button', { name: 'Erase', exact: true }).click(); await page.getByRole('button', { name: 'Erase it all' }).click();
  await go(page, 'History');
  await expect(page.getByText('No analyses yet')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('diagnex')))).toEqual([]);
});

test('danger signs interrupt at once, with the right number', async ({ page }) => {
  await page.goto('/home');
  await page.getByLabel('Describe your symptoms').fill('chest pain and sweating');
  await expect(page.getByRole('alert')).toContainText('This may be an emergency', { timeout: 300 });
  await expect(page.getByRole('alert')).toBeInViewport({ ratio: 1 });
  expect(await page.getByRole('alert').evaluate((e) => [getComputedStyle(e).opacity, getComputedStyle(e).animationName])).toEqual(['1', 'none']);
  await check(page);
  await page.getByRole('button', { name: 'Show what to do' }).click();
  await expect(await title(page)).toHaveText('Get Emergency Help Now');
  await expect(page.getByRole('link', { name: 'Call 112' })).toHaveAttribute('href', 'tel:112');
  await expect(page.getByRole('link', { name: 'Call 112' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: 'Read the source' }).first()).toHaveAttribute('href', /nhs\.uk/);
  await check(page);
});

test('an answer to a later question can still raise the alarm', async ({ page }) => {
  await start(page, 'headache'); await analyze(page);
  await pick(page, 'Did the headache start suddenly', 'Yes');
  await expect(page.getByRole('alert')).toContainText('This may be an emergency');
  await results(page); await expect(await title(page)).toHaveText('Get Emergency Help Now');
});

test('thoughts of suicide lead to a helpline', async ({ page }) => {
  await page.goto('/home');
  await page.getByLabel('Describe your symptoms').fill('I want to end my life');
  await page.getByRole('button', { name: 'Show what to do' }).click();
  await expect(await title(page)).toHaveText('Please Talk to Someone Now');
  await expect(page.getByRole('link', { name: 'Call Tele MANAS, 14416' })).toBeVisible();
  await expect(page.getByText('Possible Conditions')).toHaveCount(0);
  await check(page);
});

test('pain raises the advice and never lowers it', async ({ page }) => {
  await start(page, 'runny nose, sneezing, sore throat and cough'); await analyze(page); await results(page);
  await expect(await title(page)).toHaveText('Monitor at Home');
  await go(page, 'Check');
  await page.locator('ion-segment-button[value=severe]').click(); await analyze(page);
  const see = page.getByRole('button', { name: 'See My Results' }); if (await see.isVisible()) await see.click();
  await expect(await title(page)).toHaveText('See a Doctor Soon');
  await expect(page.getByText('You rated your symptoms severe')).toBeVisible();
});

test('every dead end explains itself', async ({ page }) => {
  await page.goto('/home');
  await analyze(page);
  await expect(page.getByRole('alert')).toContainText('Write what you feel');
  await page.getByLabel('Describe your symptoms').fill('everything is strange somehow');
  await expect(page.getByText('Nothing recognised yet')).toBeVisible();
  await analyze(page);
  await expect(page.getByRole('alert')).toContainText('No symptom was recognised');
  await page.getByRole('button', { name: 'Cough', exact: true }).first().click();
  await analyze(page);
  await expect(page.getByRole('alert')).toContainText('Enter your age');
  await expect(page.getByLabel('Age', { exact: true })).toBeFocused();
  await page.getByLabel('Age', { exact: true }).fill('7'); await analyze(page);
  await expect(page.getByRole('alert')).toContainText('aged 12 and over');
  await page.getByLabel('Age', { exact: true }).fill('40'); await page.getByRole('textbox', { name: 'Temp' }).fill('385');
  await expect(page.getByText('between 30 and 43')).toBeVisible();
  await analyze(page); await expect(page.getByRole('alert')).toContainText('correct the marked readings');
  await page.getByRole('textbox', { name: 'Temp' }).fill('101.3');
  await expect(page.getByText('101.3°F is 38.5°C.')).toBeVisible();
  await analyze(page);
  await expect(page.getByRole('button', { name: 'See My Results' })).toBeVisible();
  await expect(page.getByText('Do you have a high temperature')).toHaveCount(0);
  await results(page);
  await expect(await title(page)).toBeVisible();
});

test('what was heard can be corrected', async ({ page }) => {
  await page.goto('/home');
  await page.getByLabel('Describe your symptoms').fill('sore throat, no cough');
  await page.getByRole('button', { name: 'Cough, change to yes' }).click();
  await expect(page.getByRole('button', { name: 'Cough, remove' })).toBeVisible();
  await page.getByRole('button', { name: 'Sore throat, remove' }).click();
  await expect(page.getByRole('button', { name: 'Sore throat, change to yes' })).toBeVisible();
  await page.getByLabel('Find a symptom').fill('throwing up');
  await page.getByRole('button', { name: 'Being sick' }).click();
  await expect(page.getByRole('button', { name: 'Being sick, remove' })).toBeVisible();
  await check(page);
});

const answer = { elements: [
  { type: 'node', id: 1, lat: 18.53, lon: 73.85, tags: { amenity: 'hospital', name: 'Test Hospital', emergency: 'yes', phone: '+91 20 1234 5678' } }, { type: 'way', id: 2, center: { lat: 18.6, lon: 73.9 }, tags: { amenity: 'hospital', name: 'Far Hospital' } },
  { type: 'node', id: 3, lat: 18.521, lon: 73.851, tags: { amenity: 'pharmacy', name: 'Corner Pharmacy', opening_hours: 'Mo-Sa 09:00-21:00' } }, { type: 'node', id: 4, lat: 18.52, lon: 73.85, tags: { amenity: 'clinic' } }, { type: 'node', id: 5, lat: 18.52, lon: 73.85, tags: { amenity: 'doctors', name: 'Dr Test' } }, { type: 'node', id: 6, lat: 18.52, lon: 73.86, tags: { amenity: 'clinic', name: 'Clinic' } }] };

test('care by location: sends a rounded position and sorts by distance', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']); await context.setGeolocation({ latitude: 18.520432, longitude: 73.856743 });
  let sent = '';
  await page.route('**/api/interpreter', (r) => { sent = decodeURIComponent(r.request().postData()!); return r.fulfill({ json: answer }); });
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.goto('/doctors');
  await page.getByRole('button', { name: 'Use my location' }).click();
  await expect(page.locator('.places').getByRole('heading', { level: 3 })).toHaveText(['Test Hospital', 'Far Hospital']);
  await expect(page.getByRole('link', { name: 'OpenStreetMap contributors' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Far Hospital' }).click(); await expect(page.locator('.places .on')).toContainText('Far Hospital');
  expect(sent).toContain('18.52,73.86'); expect(sent).not.toContain('18.520432');
  await expect(page.getByRole('link', { name: 'Call Test Hospital' })).toHaveAttribute('href', 'tel:+912012345678');
  await expect(page.getByRole('button', { name: 'Clinics 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Pharmacies 1' }).click();
  await expect(page.getByText('Mon-Sat 09:00-21:00')).toBeVisible();
  await check(page);
});

test('care without a location: a place, a misspelling and a busy service', async ({ page }) => {
  await page.addInitScript(() => { navigator.geolocation.getCurrentPosition = (_, fail) => fail!({ code: 1 } as GeolocationPositionError); });
  let found: unknown[] = []; let status = 200;
  await page.route('**/search?**', (r) => r.fulfill({ json: found })); await page.route('**/api/interpreter', (r) => r.fulfill({ status, json: { elements: [] } }));
  await page.goto('/doctors');
  await page.getByRole('button', { name: 'Use my location' }).click();
  await expect(page.getByRole('alert')).toContainText('You did not share your location, and that is fine');
  const search = async (t: string) => { await page.getByLabel('Or enter a place').fill(t); await page.getByRole('button', { name: 'Search' }).click(); };
  await search('Punne'); await expect(page.getByRole('alert')).toContainText('No place called "Punne"');
  found = [{ lat: '18.52', lon: '73.85', display_name: 'Pune, Maharashtra, India' }];
  await search('Pune'); await expect(page.getByText('nothing within 40 km')).toBeVisible();
  status = 429; await search('Pune'); await expect(page.getByRole('alert')).toContainText('busy');
});

test('works offline after the first visit, and asks nobody else', async ({ page, context }) => {
  const others: string[] = []; page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4195') && !r.url().startsWith('data:')) others.push(r.url()); });
  await page.goto('/home'); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(async () => (await caches.keys()).length > 0 && (await (await caches.open((await caches.keys())[0]!)).keys()).length > 5);
  await context.setOffline(true); await page.reload();
  await page.getByLabel('Describe your symptoms').fill('sneezing and itchy eyes'); await page.getByLabel('Age', { exact: true }).fill('30'); await analyze(page); await results(page);
  await expect(page.getByRole('img', { name: /^Urgency/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hay fever' })).toBeVisible();
  expect(others).toEqual([]);
});

test('damaged saved data does not break the app', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('diagnex.profile', '{"age":5,"country":"ZZ"'); localStorage.setItem('diagnex.history', '[1,{"x":2}]'); });
  await page.goto('/history'); await expect(page.getByText('No analyses yet')).toBeVisible();
  await page.goto('/#/about'); await check(page);
});

test('a check saved by the first version can still be opened', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('diagnex_profile', JSON.stringify({ name: 'Sample', age: '52', gender: 'Male' })); localStorage.setItem('diagnex_history', JSON.stringify([{ id: '1', timestamp: '2026-06-01T10:00:00.000Z', symptoms: 'Fever, Cough', result: { severity: 'high', severityLabel: 'Seek Care Today', conditions: [{ name: 'Influenza', likelihood: 40 }] } }])); });
  await page.goto('/history'); await expect(page.getByRole('button', { name: /Influenza/ })).toContainText('Seek Care Today');
  await page.goto('/home'); await expect(page.getByLabel('Age', { exact: true })).toHaveValue('52');
});

// --- Restored screens and upgrades --------------------------------------------------------

const SAVED = [
  { id: 'a', at: '2026-12-20T09:00:00.000Z', level: 'soon', symptoms: ['Cough', 'Shortness of breath'], matches: ['Chest infection'], summary: 'Temperature: 37.4 °C\nPulse: 88 per minute' },
  { id: 'b', at: '2026-12-18T09:00:00.000Z', level: 'today', symptoms: ['High temperature', 'Cough'], matches: ['Flu'], summary: 'x', readings: { temperature: 39.2, pulse: 104, oxygen: 95 } },
];

test('the guide warns at once, and takes symptoms to the check', async ({ page }) => {
  await page.goto('/home');
  await page.getByRole('button', { name: 'Open the guide' }).click();
  const box = page.getByLabel('Message'), guide = page.getByRole('dialog', { name: 'Diagnex guide' });
  await expect(box).toBeFocused();
  await box.fill('where do I find the PDF?'); await box.press('Enter');
  await expect(guide.getByRole('button', { name: 'Open Results' })).toBeVisible();
  await box.fill('chest pain and sweating'); await box.press('Enter');
  await expect(guide.getByRole('alert')).toContainText('This may be an emergency', { timeout: 300 });
  await expect(guide.getByRole('link', { name: 'Call 112' })).toHaveAttribute('href', 'tel:112');
  await check(page);
  await page.keyboard.press('Escape'); await expect(page.getByRole('button', { name: 'Open the guide' })).toBeFocused();
  await page.getByRole('button', { name: 'Open the guide' }).click(); await guide.getByRole('button', { name: 'Show what to do' }).click();
  await expect(await title(page)).toHaveText('Get Emergency Help Now');
});

test('the body map offers the symptoms of an area, by mouse and keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await page.goto('/home'); await expect(page.getByRole('group', { name: 'Body map' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Body map' }).click();
  await page.getByRole('button', { name: 'Tummy', exact: true }).click();
  await page.getByRole('group', { name: 'Tummy', exact: true }).getByRole('button', { name: 'Constipation' }).click();
  await expect(page.getByRole('button', { name: 'Constipation, remove' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tummy, 1 chosen' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Lower back' }).focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('group', { name: 'Lower back' }).getByRole('button', { name: 'Back pain' })).toBeVisible();
  await check(page);
  // On a phone, the symptoms of an area come into view by themselves.
  await page.setViewportSize({ width: 375, height: 800 }); await page.getByRole('button', { name: 'Front', exact: true }).click(); await page.getByRole('button', { name: 'Legs and feet' }).click({ position: { x: 25, y: 40 } });
  await expect(page.getByRole('group', { name: 'Legs and feet' }).getByRole('button').first()).toBeInViewport();
});

test('history compares two checks, shows readings, and deletes', async ({ page }) => {
  await page.addInitScript((h) => { if (!localStorage.length) localStorage.setItem('diagnex.history', JSON.stringify(h)); }, SAVED);
  await page.goto('/history');
  for (const box of await page.getByRole('checkbox').all()) await box.check();
  const compare = page.getByRole('region', { name: 'Less urgent than before' });
  await expect(compare).toContainText('Shortness of breath'); await expect(compare).toContainText(/39\.2 °C.* to .*37\.4 °C/);
  await expect(page.getByRole('img', { name: /^Temperature: 39.2 °C on 18 Dec, 37.4 °C on 20 Dec/ })).toBeVisible();
  await check(page);
  await page.getByRole('button', { name: /Chest infection/ }).click(); await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Chest infection')).toHaveCount(0);
});

test('the PDF report downloads with one click, also offline', async ({ page, context }) => {
  await page.goto('/home'); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(async () => (await caches.keys()).length > 0 && (await (await caches.open((await caches.keys())[0]!)).keys()).length > 5);
  await page.reload(); await context.setOffline(true);
  await page.getByLabel('Describe your symptoms').fill('sneezing and itchy eyes'); await page.getByLabel('Age', { exact: true }).fill('30'); await analyze(page); await results(page);
  const file = page.waitForEvent('download'); await page.getByRole('button', { name: 'Download Full Report (PDF)' }).click();
  const bytes = readFileSync(await (await file).path());
  expect((await file).suggestedFilename()).toMatch(/^Diagnex-report-\d{4}-\d\d-\d\d\.pdf$/); expect(bytes.subarray(0, 5).toString()).toBe('%PDF-'); expect(bytes.length).toBeGreaterThan(20_000);
});

test('the emergency card shows the profile, saves as a picture, and prints alone', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Full name').fill('Asha Rao'); await page.getByLabel('Blood type').selectOption('O+'); await page.getByLabel('Known allergies').fill('Penicillin'); await page.getByLabel('Emergency contact').fill('Ravi 98000');
  const card = page.getByRole('region', { name: 'Emergency Card' }); for (const t of ['Asha Rao', 'O+', 'Penicillin', 'Ravi 98000']) await expect(card).toContainText(t);
  await check(page);
  const file = page.waitForEvent('download'); await page.getByRole('button', { name: 'Save picture' }).click(); expect((await file).suggestedFilename()).toBe('Diagnex-emergency-card.png');
  await page.emulateMedia({ media: 'print' }); await expect(page.locator('.print-only')).toBeVisible(); await expect(page.locator('ion-app')).toBeHidden();
});

test('conditions in the strips open by click and by keyboard, and rest for reduced motion', async ({ page }) => {
  await page.goto('/');
  const strip = page.getByRole('group', { name: /^Conditions/ }).first(); await strip.scrollIntoViewIfNeeded();
  await strip.getByRole('button', { name: 'Common cold' }).focus(); await page.keyboard.press('ArrowRight'); await expect(strip.getByRole('button', { name: 'Flu', exact: true })).toBeFocused();
  await expect(strip.getByRole('button', { name: 'Flu', exact: true })).toBeInViewport();
  await page.keyboard.press('Enter'); await expect(page.getByRole('dialog', { name: 'Flu' })).toContainText('Read on nhs.uk');
  await check(page);
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog', { name: 'Flu' })).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload();
  expect(await page.locator('.marquee-content').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test.describe('without the offline copy', () => {
  test.use({ serviceWorkers: 'block' });
  test('a chart that cannot load never takes the advice with it', async ({ page }) => {
    await page.route('**/assets/Charts-*.js', (r) => r.abort());
    await start(page, 'headache'); await analyze(page); await results(page);
    await expect(await title(page)).toHaveText(/./); await page.getByRole('heading', { name: 'Visual Insights' }).scrollIntoViewIfNeeded();
    await expect(page.getByText('The charts could not be loaded')).toBeVisible(); await expect(page.getByRole('heading', { name: 'Recommendations' })).toBeVisible();
  });
});

test('every page names itself in the tab', async ({ page }) => {
  for (const [path, name] of [['/history', 'History'], ['/doctors', 'Find care'], ['/profile', 'Profile'], ['/results', 'Results'], ['/about', 'How it works']] as const) { await page.goto(path); await expect(page).toHaveTitle(`${name} - Diagnex`); }
});

test('cards turn with the mouse and the keyboard, show a back, and settle upright', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 }); await page.goto('/'); await expect(await title(page)).toBeVisible();
  const card = page.locator('.tilt-wrap'), angle = () => card.evaluate((e) => Number(/rotateY\((-?[\d.]+)/.exec(e.style.transform)?.[1] ?? 0)), box = (await card.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 340, y, { steps: 12 });
  await expect.poll(angle).toBeGreaterThan(150); await expect(card).toHaveClass(/flipped/);
  await page.mouse.up(); await page.mouse.move(5, 5); await expect.poll(angle, { timeout: 6000 }).toBe(0); await expect(card).not.toHaveClass(/flipped|grabbed/);
  await card.focus(); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight'); await expect(card).toHaveClass(/flipped/); await page.keyboard.press('Escape'); await expect(card).not.toHaveClass(/flipped/);
  // A link on a card is still a link.
  await start(page, 'runny nose, sneezing, sore throat and cough'); await analyze(page); await results(page);
  await expect(page.getByRole('link', { name: 'Common cold on nhs.uk' })).toHaveAttribute('href', /nhs\.uk/);
  const popup = page.context().waitForEvent('page'); await page.context().route('https://www.nhs.uk/**', (r) => r.fulfill({ body: 'ok' })); await page.getByRole('link', { name: 'Common cold on nhs.uk' }).click(); expect((await popup).url()).toContain('nhs.uk');
});

test('a whole check works with the keyboard alone', async ({ page }) => {
  await page.goto('/home'); await page.getByLabel('Describe your symptoms').focus(); await page.keyboard.type('throbbing headache');
  const to = async (what: ReturnType<Page['getByRole']>) => { for (let i = 0; i < 80; i++) { if (await what.evaluate((e) => e === document.activeElement || !!e.shadowRoot?.activeElement || e.getRootNode() instanceof ShadowRoot && (e.getRootNode() as ShadowRoot).activeElement === e)) return; await page.keyboard.press('Tab'); } throw new Error('never reached by keyboard'); };
  await to(page.getByLabel('Age', { exact: true })); await page.keyboard.type('34');
  await to(page.getByRole('slider')); await page.keyboard.press('ArrowRight'); await expect(page.locator('.pain b')).toHaveText('2');
  await to(page.getByRole('button', { name: 'Analyze Symptoms' })); await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'A few questions first' })).toBeFocused();
  await to(page.getByRole('button', { name: 'See My Results' })); await page.keyboard.press('Enter');
  await expect(await title(page)).toBeFocused();
});

test('charts, map and PDF stay out of the first download, and the main file stays small', async ({ page }) => {
  const scripts: string[] = []; page.on('request', (r) => { if (r.resourceType() === 'script' && !r.serviceWorker()) scripts.push(r.url()); });
  await page.goto('/home'); await expect(await title(page)).toBeVisible();
  expect(scripts.filter((u) => /Charts|CareMap|report/.test(u))).toEqual([]);
  const main = readdirSync('dist/assets').filter((f) => /^index-.*\.js$/.test(f)); expect(main).toHaveLength(1);
  expect(gzipSync(readFileSync(`dist/assets/${main[0]}`)).length).toBeLessThan(240_000);
});

test('the front page is never more than one step away, and its body map leads to the check', async ({ page }) => {
  await page.goto('/#/'); await expect(await title(page)).toHaveText(/Know what your/); // the address used by version 2
  for (const name of ['Check', 'Results', 'History', 'Find Care', 'Profile']) { await go(page, name); await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })).toHaveAttribute('aria-current', 'page'); }
  await go(page, 'Home'); await expect(await title(page)).toHaveText(/Know what your/);
  await page.getByRole('button', { name: 'Tummy', exact: true }).click(); await page.getByRole('group', { name: 'Tummy', exact: true }).getByRole('button', { name: 'Bloating' }).click();
  await page.getByRole('button', { name: 'Check 1 symptom' }).click(); await expect(page.getByRole('button', { name: 'Bloating, remove' })).toBeVisible();
  await page.getByRole('link', { name: 'Diagnex, front page' }).last().click(); await expect(await title(page)).toHaveText(/Know what your/);
});

test('the front page warns about danger too', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Chest', exact: true }).click(); await page.getByRole('button', { name: /^Squeezing or crushing/ }).click();
  await expect(page.getByRole('alert')).toContainText('This may be an emergency', { timeout: 300 }); await expect(page.getByRole('alert').getByRole('button')).toBeInViewport({ ratio: 1 });
  await check(page); await page.getByRole('button', { name: 'Show what to do' }).click(); await expect(await title(page)).toHaveText('Get Emergency Help Now');
});

test('the navigation is at the top on computers, at the bottom on phones, and covers nothing', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Main' }); await page.goto('/profile');
  await page.setViewportSize({ width: 1280, height: 800 }); expect((await nav.boundingBox())!.y).toBeLessThan(20);
  await page.setViewportSize({ width: 320, height: 700 }); const box = (await nav.boundingBox())!; expect(box.y).toBeGreaterThan(600); expect(await nav.getByRole('link').evaluateAll((l) => l.every((a) => a.scrollWidth <= a.clientWidth))).toBe(true);
  const last = page.getByRole('button', { name: 'Erase', exact: true }); await page.evaluate(async () => { const c = [...document.querySelectorAll<HTMLIonContentElement>('.ion-page:not(.ion-page-hidden) ion-content')].at(-1)!; await c.scrollToBottom(0); }); const b = (await last.boundingBox())!; expect(b.y + b.height).toBeLessThan(box.y);
});
