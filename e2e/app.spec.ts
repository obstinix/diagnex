import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
async function check(page: Page) {
  await page.evaluate(axe);
  const bad = await page.evaluate(async () => (await (window as never as { axe: { run: () => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`));
  expect(bad).toEqual([]);
  for (const width of [320, 375, 820, 1280]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0); }
}
const next = (page: Page) => page.getByRole('button', { name: 'Continue' }).click();
async function start(page: Page, text: string, age = '34') {
  await page.goto('/'); await page.getByLabel('What do you feel?').fill(text); await next(page); await page.getByLabel('Age').fill(age);
}

test('from words to a result, with questions that change it', async ({ page }) => {
  await start(page, 'Throbbing headache and I feel sick. No fever.');
  await page.getByText('Today or yesterday').click();
  await check(page);
  await next(page);
  await page.getByRole('group', { name: 'Do bright lights bother you?' }).getByText('Yes').click();
  await check(page);
  await page.getByRole('button', { name: 'See the result' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make an appointment with a doctor');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('listitem').filter({ hasText: 'Migraine on nhs.uk' })).toContainText('Fits well');
  await check(page);
  await page.getByText('Read the summary').click();
  await expect(page.locator('pre')).toContainText('Does not have: high temperature');
  await page.getByRole('button', { name: 'Save on this device' }).click();
  await page.getByRole('link', { name: 'You', exact: true }).click();
  await expect(page.getByText(/Doctor’s appointment: headache/)).toBeVisible();
  await page.reload();
  await page.getByText(/Doctor’s appointment: headache/).click();
  await expect(page.locator('pre')).toContainText('Throbbing headache and I feel sick');
  await check(page);
  await page.getByRole('button', { name: 'Erase', exact: true }).click(); await page.getByRole('button', { name: 'Erase it all' }).click();
  await expect(page.getByText('Nothing saved.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('danger signs interrupt at once, with the right number', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('What do you feel?').fill('chest pain and sweating');
  await expect(page.getByRole('alert')).toContainText('This may be an emergency');
  await page.getByRole('button', { name: 'Show what to do' }).click();
  await expect(page.getByRole('link', { name: 'Call 112' })).toHaveAttribute('href', 'tel:112');
  await expect(page.getByRole('link', { name: 'Read the source' }).first()).toHaveAttribute('href', /nhs\.uk/);
  await check(page);
});

test('thoughts of suicide lead to a helpline', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('What do you feel?').fill('I want to end my life');
  await page.getByRole('button', { name: 'Show what to do' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Please talk to someone now');
  await expect(page.getByRole('link', { name: 'Call Tele MANAS, 14416' })).toBeVisible();
  await check(page);
});

test('every dead end explains itself', async ({ page }) => {
  await page.goto('/');
  await next(page);
  await expect(page.getByRole('alert')).toContainText('Write what you feel');
  await page.getByLabel('What do you feel?').fill('everything is strange somehow');
  await expect(page.getByText('Nothing recognised yet')).toBeVisible();
  await next(page);
  await expect(page.getByRole('alert')).toContainText('No symptom was recognised');
  await page.getByRole('button', { name: 'Cough', exact: true }).first().click();
  await next(page);
  await next(page);
  await expect(page.getByRole('alert')).toContainText('Enter your age');
  await page.getByLabel('Age').fill('7'); await next(page);
  await expect(page.getByRole('alert')).toContainText('aged 12 and over');
  await page.getByLabel('Age').fill('40'); await page.getByLabel('Temperature').fill('385');
  await expect(page.getByText('between 30 and 43')).toBeVisible();
  await page.getByLabel('Temperature').fill('101.3');
  await expect(page.getByText('101.3°F is 38.5°C.')).toBeVisible();
  await next(page);
  await expect(page.getByText('Do you have a high temperature')).toHaveCount(0);
  await page.getByRole('button', { name: 'See the result' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('what was heard can be corrected', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('What do you feel?').fill('sore throat, no cough');
  await page.getByRole('button', { name: 'Cough, change to yes' }).click();
  await expect(page.getByRole('button', { name: 'Cough, remove' })).toBeVisible();
  await page.getByRole('button', { name: 'Sore throat, remove' }).click();
  await expect(page.getByRole('button', { name: 'Sore throat, change to yes' })).toBeVisible();
  await page.getByText('Choose from the full list').click();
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
  await page.goto('/#/care');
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
  await page.goto('/#/care');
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
  await page.goto('/'); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(async () => (await caches.keys()).length > 0 && (await (await caches.open((await caches.keys())[0]!)).keys()).length > 5);
  await context.setOffline(true); await page.reload();
  await page.getByLabel('What do you feel?').fill('sneezing and itchy eyes'); await next(page); await page.getByLabel('Age').fill('30'); await next(page); await page.getByRole('button', { name: 'See the result' }).click();
  await expect(page.getByRole('heading', { name: 'Hay fever' })).toBeVisible();
  expect(others).toEqual([]);
});

test('damaged saved data does not break the app', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('diagnex.profile', '{"age":5,"country":"ZZ"'); localStorage.setItem('diagnex.history', '[1,{"x":2}]'); });
  await page.goto('/#/you'); await expect(page.getByText('Nothing saved.')).toBeVisible();
  await page.goto('/#/about'); await check(page);
});
