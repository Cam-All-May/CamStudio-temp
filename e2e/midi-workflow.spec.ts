import { expect, test, type Page } from '@playwright/test';

function smf(): Buffer {
  const track = [0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20, 0, 0x90, 60, 100, 0x83, 0x60, 0x80, 60, 0, 0, 0xff, 0x2f, 0];
  return Buffer.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0x01, 0xe0, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length, ...track]);
}

async function makeClip(page: Page) {
  await page.getByRole('button', { name: 'Create MIDI clip' }).click();
  await page.getByRole('dialog', { name: 'MIDI piano roll' }).getByRole('button', { name: 'Close piano roll' }).click();
  await expect(page.locator('.midi-clip')).toHaveCount(1);
}
const leftOf = (page: Page) => page.locator('.midi-clip').first().evaluate(el => parseFloat((el as HTMLElement).style.left));

test('MIDI clip drags on the timeline, does not open the piano roll, and undoes', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await makeClip(page);
  const before = await leftOf(page);
  const box = (await page.locator('.midi-clip').first().boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 140, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole('dialog', { name: 'MIDI piano roll' })).toHaveCount(0);
  expect(await leftOf(page)).toBeGreaterThan(before + 60);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  expect(await leftOf(page)).toBeCloseTo(before, 0);
});

test('a plain click still opens the piano roll', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await makeClip(page);
  await page.locator('.midi-clip').first().click();
  await expect(page.getByRole('dialog', { name: 'MIDI piano roll' })).toBeVisible();
});

test('MIDI inspector edits name and mute for the selected clip', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await makeClip(page);
  const inspector = page.getByTestId('midi-inspector');
  await expect(inspector).toBeVisible();
  const name = inspector.getByRole('textbox', { name: 'MIDI clip name' });
  await name.fill('Bassline');
  await name.press('Enter');
  await expect(page.locator('.midi-clip').first()).toContainText('Bassline');
  await inspector.getByRole('button', { name: 'Mute clip' }).click();
  await expect(inspector.getByRole('button', { name: /Muted/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(inspector.getByRole('button', { name: 'Mute clip' })).toBeVisible();
});

test('MIDI clip exports a valid .mid file', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await makeClip(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export MIDI file' }).click()]);
  expect(download.suggestedFilename()).toMatch(/\.mid$/);
  const path = await download.path();
  const bytes = await import('node:fs').then(fs => fs.readFileSync(path!));
  expect(bytes.subarray(0, 4).toString('latin1')).toBe('MThd');
  expect(bytes.length).toBeGreaterThan(30);
});

test('MIDI import adds a clip with notes and rejects bad files with a message', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await expect(page.locator('.midi-clip')).toHaveCount(0);
  await page.locator('input[data-midi-file-input]').setInputFiles({ name: 'riff.mid', mimeType: 'audio/midi', buffer: smf() });
  await expect(page.locator('.midi-clip')).toHaveCount(1);
  await expect(page.locator('.midi-clip').first()).toContainText('· 1');
  await page.locator('input[data-midi-file-input]').setInputFiles({ name: 'broken.mid', mimeType: 'audio/midi', buffer: Buffer.from('not a midi file at all') });
  await expect(page.getByText(/Not a Standard MIDI File|truncated|damaged/)).toBeVisible();
  await expect(page.locator('.midi-clip')).toHaveCount(1);
});

test('count-in and metronome level persist across reload', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  const countIn = page.getByRole('button', { name: 'Toggle count-in' });
  await expect(countIn).toHaveAttribute('aria-pressed', 'false');
  await countIn.click();
  await page.getByRole('slider', { name: 'Metronome level' }).fill('12');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Toggle count-in' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('slider', { name: 'Metronome level' })).toHaveValue('12');
});

for (const width of [768, 1024, 1366]) {
  test(`transport with count-in and level fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/studio');
    await expect(page.getByRole('button', { name: 'Toggle count-in' })).toBeVisible();
    const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
    expect(overflow).toBeLessThanOrEqual(width + 1);
    const row = await page.evaluate(() => { const r = document.querySelector('[data-app-transport] > div')!; return r.scrollWidth - r.clientWidth; });
    expect(row).toBeLessThanOrEqual(1);
  });
}
