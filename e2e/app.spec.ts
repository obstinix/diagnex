import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
/** No accessibility violation, and nothing wider than the screen. Ionic scrolls inside the page, so that scroller is measured too. */
async function check(page: Page) {
  await page.waitForTimeout(700); // page and card transitions are fading in, which axe would read as low contrast
  await page.evaluate(axe);
  const bad = await page.evaluate(async () => (await (window as never as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`));
  expect(bad).toEqual([]);
  for (const width of [320, 375, 820, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `page at ${width}`).toBeLessThanOrEqual(0);
    expect(await page.evaluate(async () => { const c = [...document.querySelectorAll<HTMLIonContentElement>('.ion-page:not(.ion-page-hidden) ion-content')].at(-1)!, s = await c.getScrollElement(); return s.scrollWidth - s.clientWidth; }), `content at ${width}`).toBeLessThanOrEqual(0);
  }
}
const analyze = (page: Page) => page.getByRole('button', { name: 'Analyze Symptoms' }).click();
const results = (page: Page) => page.getByRole('button', { name: 'See My Results' }).click();
/** Waits until the page change is over and exactly one page is left on screen, then returns its heading. */
async function title(page: Page) { const shown = page.locator('ion-router-outlet > .ion-page:not(.ion-page-hidden)'); await expect(shown).toHaveCount(1); return shown.getByRole('heading', { level: 1 }); }
const pick = (page: Page, question: string, answer: string) => page.getByRole('group', { name: question }).getByRole('button', { name: answer, exact: true }).click();
async function start(page: Page, text: string, age = '34') {
  await page.goto('/home'); await page.getByLabel('Describe your symptoms').fill(text); await page.getByLabel('Age').fill(age);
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
  await page.getByRole('tab', { name: 'History' }).click();
  await page.locator('summary').first().click();
  await expect(page.locator('pre')).toContainText('Does not have: high temperature');
  await page.getByRole('tab', { name: 'Profile' }).click();
  await expect(await title(page)).toHaveText('About you');
  await expect(page.getByRole('textbox', { name: 'Age' })).toHaveValue('34');
  await check(page);
  await page.getByRole('button', { name: 'Erase', exact: true }).click(); await page.getByRole('button', { name: 'Erase it all' }).click();
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.getByText('Nothing saved.')).toBeVisible();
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
  await page.getByRole('tab', { name: 'Home' }).click();
  await page.locator('ion-segment-button[value=severe]').click(); await analyze(page);
  const go = page.getByRole('button', { name: 'See My Results' }); if (await go.isVisible()) await go.click();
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
  await expect(page.getByLabel('Age')).toBeFocused();
  await page.getByLabel('Age').fill('7'); await analyze(page);
  await expect(page.getByRole('alert')).toContainText('aged 12 and over');
  await page.getByLabel('Age').fill('40'); await page.getByLabel('Temp').fill('385');
  await expect(page.getByText('between 30 and 43')).toBeVisible();
  await analyze(page); await expect(page.getByRole('alert')).toContainText('correct the marked readings');
  await page.getByLabel('Temp').fill('101.3');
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
  await page.goto('/doctors');
  await page.getByRole('button', { name: 'Use my location' }).click();
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Test Hospital', 'Far Hospital']);
  expect(sent).toContain('18.52,73.86'); expect(sent).not.toContain('18.520432');
  await expect(page.getByRole('link', { name: 'Call Test Hospital' })).toHaveAttribute('href', 'tel:+912012345678');
  await expect(page.getByRole('button', { name: 'Clinics 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Pharmacies 1' }).click();
  await expect(page.getByText('Hours: Mo-Sa 09:00-21:00')).toBeVisible();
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
  await page.getByLabel('Describe your symptoms').fill('sneezing and itchy eyes'); await page.getByLabel('Age').fill('30'); await analyze(page); await results(page);
  await expect(page.getByRole('img', { name: /^Urgency/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hay fever' })).toBeVisible();
  expect(others).toEqual([]);
});

test('damaged saved data does not break the app', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('diagnex.profile', '{"age":5,"country":"ZZ"'); localStorage.setItem('diagnex.history', '[1,{"x":2}]'); });
  await page.goto('/history'); await expect(page.getByText('Nothing saved.')).toBeVisible();
  await page.goto('/#/about'); await check(page);
});

test('a check saved by the first version can still be opened', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('diagnex_profile', JSON.stringify({ name: 'Sample', age: '52', gender: 'Male' })); localStorage.setItem('diagnex_history', JSON.stringify([{ id: '1', timestamp: '2026-06-01T10:00:00.000Z', symptoms: 'Fever, Cough', result: { severity: 'high', severityLabel: 'Seek Care Today', conditions: [{ name: 'Influenza', likelihood: 40 }] } }])); });
  await page.goto('/history'); await expect(page.getByText('Seek Care Today: fever, cough')).toBeVisible();
  await page.goto('/home'); await expect(page.getByLabel('Age')).toHaveValue('52');
});
