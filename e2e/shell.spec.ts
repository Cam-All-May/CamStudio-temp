import { expect, test } from '@playwright/test';

function createWav(seconds = 3): Buffer {
  const sampleRate = 8000;
  const frames = sampleRate * seconds;
  const wav = Buffer.alloc(44 + frames * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + frames * 2, 4); wav.write('WAVE', 8); wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i += 1) wav.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 220 * i) / sampleRate) * 12000), 44 + i * 2);
  return wav;
}

const themes = ['ink', 'midnight', 'graphite', 'paper', 'goldline', 'royal', 'porcelain', 'champagne', 'sapphire', 'forest'];

test.describe('beta.28 phone shell', () => {
  for (const width of [320, 360, 390]) {
    test(`track lane keeps usable clip width at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/studio');
      await expect(page.locator('.track-header').first()).toBeVisible();
      const m = await page.evaluate(() => {
        const header = document.querySelector('.track-header')!.getBoundingClientRect();
        const scroller = document.querySelector('.timeline-grid')!.closest('.overflow-auto')!.getBoundingClientRect();
        return { header: Math.round(header.width), lane: Math.round(scroller.right - header.right) };
      });
      expect(m.header).toBeLessThanOrEqual(144);
      expect(m.lane, `visible clip lane at ${width}px`).toBeGreaterThanOrEqual(width === 320 ? 140 : width === 360 ? 180 : 200);
    });

    test(`Undo, Redo, Loop and Metronome are reachable with 44px targets at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/studio');
      for (const name of ['Undo', 'Redo', 'Toggle arrangement loop', 'Toggle metronome']) {
        const button = page.getByRole('button', { name, exact: true });
        await expect(button).toBeVisible();
        const box = await button.boundingBox();
        expect(box!.width, name + ' width').toBeGreaterThanOrEqual(44);
        expect(box!.height, name + ' height').toBeGreaterThanOrEqual(44);
      }
      const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
      expect(overflow).toBeLessThanOrEqual(width + 1);
    });
  }

  test('phone Undo reverts a change and loop exposes pressed state', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/studio');
    const tracks = page.locator('.track-header');
    await expect(tracks.first()).toBeVisible();
    const before = await tracks.count();
    await page.getByRole('button', { name: 'Add audio track' }).first().click();
    await expect(tracks).toHaveCount(before + 1);
    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(tracks).toHaveCount(before);
    const loop = page.getByRole('button', { name: 'Toggle arrangement loop' });
    await expect(loop).toHaveAttribute('aria-pressed', 'false');
    await loop.click();
    await expect(loop).toHaveAttribute('aria-pressed', 'true');
  });

  test('phone project menu reaches Vocals, Effects, Bridge and Settings', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [label, path] of [['Vocals workspace', '/vocals'], ['Effects workspace', '/fx'], ['Bridge workspace', '/bridge'], ['Settings & themes', '/settings']] as const) {
      await page.goto('/studio');
      await page.getByRole('button', { name: /Untitled|session/i }).first().click();
      await page.getByRole('menuitem', { name: label }).click();
      await expect(page).toHaveURL(path);
    }
  });
});

test('transport is a labelled toolbar, not a page footer landmark', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto('/studio');
  await expect(page.getByRole('toolbar', { name: 'Transport' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toHaveCount(0);
});

test('timeline snap choice persists across reload', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  const snap = page.getByRole('combobox', { name: 'Timeline snap grid' });
  await snap.selectOption('half-bar');
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Timeline snap grid' })).toHaveValue('half-bar');
});

test('markers use in-app dialogs, never native prompt or confirm', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  const native: string[] = [];
  page.on('dialog', async dialog => { native.push(dialog.type()); await dialog.dismiss(); });
  await page.goto('/studio');
  await page.getByRole('button', { name: 'Add marker' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add marker' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox').fill('Drop');
  await dialog.getByRole('button', { name: 'Save' }).click();
  const marker = page.getByRole('button', { name: /^Drop/ });
  await expect(marker).toBeVisible();
  await marker.click({ button: 'right' });
  const remove = page.getByRole('dialog', { name: 'Remove marker' });
  await expect(remove).toBeVisible();
  await remove.getByRole('button', { name: 'Remove' }).click();
  await expect(marker).toHaveCount(0);
  expect(native).toEqual([]);
});

test('MIDI clip can be selected, renamed, duplicated, nudged and deleted, with undo', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await page.getByRole('button', { name: 'Create MIDI clip' }).click();
  await page.getByRole('dialog', { name: 'MIDI piano roll' }).getByRole('button', { name: 'Done' }).click();
  const clip = page.locator('.midi-clip');
  await expect(clip).toHaveCount(1);
  await expect(clip).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Rename MIDI clip' }).click();
  const rename = page.getByRole('dialog', { name: 'Rename MIDI clip' });
  await rename.getByRole('textbox').fill('Hook keys');
  await rename.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.midi-clip').first()).toContainText('Hook keys');

  await page.getByRole('button', { name: 'Duplicate MIDI clip' }).click();
  await expect(page.locator('.midi-clip')).toHaveCount(2);

  const left = async () => page.locator('.midi-clip[aria-pressed="true"]').evaluate(el => (el as HTMLElement).style.left);
  const before = await left();
  await page.getByRole('button', { name: 'Nudge MIDI clip later by one beat' }).click();
  expect(await left()).not.toBe(before);

  await page.getByRole('button', { name: 'Delete MIDI clip' }).click();
  await page.getByRole('dialog', { name: 'Delete MIDI clip' }).getByRole('button', { name: 'Remove' }).click();
  await expect(page.locator('.midi-clip')).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.locator('.midi-clip')).toHaveCount(2);
});

test('clip context menu is a keyboard-operable menu that closes on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await page.locator('input[type="file"][multiple]').setInputFiles({ name: 'menu.wav', mimeType: 'audio/wav', buffer: createWav() });
  const clip = page.locator('.clip').first();
  await expect(clip).toBeVisible({ timeout: 15_000 });
  await clip.click({ button: 'right' });
  const menu = page.getByRole('menu', { name: 'Clip actions' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem')).toHaveCount(5);
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem').nth(1)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
});

test.describe('themes keep the shell usable on phone and desktop', () => {
  for (const theme of themes) {
    test(`${theme} theme: no overflow, transport and track lane visible`, async ({ page }) => {
      await page.addInitScript(t => localStorage.setItem('cam-theme', t), theme);
      for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
        await page.setViewportSize(viewport);
        await page.goto('/studio');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.getByRole('toolbar', { name: 'Transport' })).toBeVisible();
        await expect(page.locator('.track-header').first()).toBeVisible();
        const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
        expect(overflow).toBeLessThanOrEqual(viewport.width + 1);
      }
    });
  }
});

test('phone shows a single Play control group; desktop keeps the workspace Play', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  await expect(page.getByRole('button', { name: /^Play / }).filter({ visible: true })).toHaveCount(1);
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await expect(page.getByRole('button', { name: 'Play Studio arrangement' })).toBeVisible();
});

test('loop range dialog validates and saves start/end, undoable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  await page.getByRole('button', { name: 'Set loop range' }).click();
  const dialog = page.getByRole('dialog', { name: 'Loop range' });
  await dialog.getByLabel('Loop start seconds').fill('4');
  await dialog.getByLabel('Loop end seconds').fill('4.1');
  await dialog.getByRole('button', { name: 'Save loop' }).click();
  await expect(dialog.getByRole('alert')).toContainText('at least');
  await dialog.getByLabel('Loop end seconds').fill('12');
  await dialog.getByRole('button', { name: 'Save loop' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Set loop range' }).click();
  await expect(page.getByLabel('Loop start seconds')).toHaveValue('4');
  await expect(page.getByLabel('Loop end seconds')).toHaveValue('12');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.getByRole('button', { name: 'Set loop range' }).click();
  await expect(page.getByLabel('Loop end seconds')).not.toHaveValue('12');
});

test('tap tempo sets the tempo after tapping stops, as one undoable change', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  const bpm = page.getByRole('spinbutton', { name: 'Tempo BPM' });
  await expect(bpm).toHaveValue('120');
  const tap = page.getByRole('button', { name: 'Tap tempo' });
  for (let i = 0; i < 4; i += 1) { await tap.click(); await page.waitForTimeout(600); }
  await expect.poll(async () => Number(await bpm.inputValue()), { timeout: 5000 }).not.toBe(120);
  const tapped = Number(await bpm.inputValue());
  expect(tapped).toBeGreaterThan(70);
  expect(tapped).toBeLessThan(110);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(bpm).toHaveValue('120');
});

for (const width of [320, 360, 390]) {
  test(`tap tempo and transport controls fit without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/studio');
    const tap = page.getByRole('button', { name: 'Tap tempo' });
    await expect(tap).toBeVisible();
    const box = await tap.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
    expect(overflow).toBeLessThanOrEqual(width + 1);
    const row = await page.evaluate(() => { const r = document.querySelector('[data-app-transport] > div')!; return r.scrollWidth - r.clientWidth; });
    expect(row, 'transport row horizontal overflow').toBeLessThanOrEqual(1);
  });
}
