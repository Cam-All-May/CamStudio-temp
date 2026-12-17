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

    test(`Undo, Redo and Loop are reachable with 44px targets and Metronome is one tap away in More at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/studio');
      for (const name of ['Undo', 'Redo', 'Toggle arrangement loop']) {
        const button = page.getByRole('button', { name, exact: true });
        await expect(button).toBeVisible();
        const box = await button.boundingBox();
        expect(box!.width, name + ' width').toBeGreaterThanOrEqual(44);
        expect(box!.height, name + ' height').toBeGreaterThanOrEqual(44);
      }
      await page.getByRole('button', { name: 'More transport controls' }).click();
      await expect(page.getByRole('button', { name: 'Toggle metronome' })).toBeVisible();
      await page.keyboard.press('Escape');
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
  test(`phone dock fits without overflow and tap tempo is in More at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/studio');
    const row = await page.evaluate(() => { const r = document.querySelector('.phone-dock')!; return r.scrollWidth - r.clientWidth; });
    expect(row, 'phone dock horizontal overflow').toBeLessThanOrEqual(1);
    await page.getByRole('button', { name: 'More transport controls' }).click();
    const tap = page.getByRole('button', { name: 'Tap tempo' });
    await expect(tap).toBeVisible();
    const box = await tap.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
    expect(overflow).toBeLessThanOrEqual(width + 1);
  });
}

test.describe('beta.33 in-flow shell', () => {
  for (const [width, height] of [[320, 640], [360, 800], [390, 844], [430, 932]] as const) {
    test(`phone ${width}x${height}: bottom dock is in flow and never covers workspace content`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const route of ['/studio', '/mixer', '/vocals', '/library', '/settings', '/fx', '/home', '/record']) {
        await page.goto(route);
        await expect(page.locator('.phone-dock')).toBeVisible();
        const m = await page.evaluate(() => {
          const ws = document.querySelector('main.workspace')!.getBoundingClientRect();
          const dock = document.querySelector('.phone-dock')!.getBoundingClientRect();
          const nav = document.querySelector('.mobile-tab-bar')!.getBoundingClientRect();
          const fixed = Array.from(document.querySelectorAll('body *')).filter(el => getComputedStyle(el).position === 'fixed' && !el.closest('[role="dialog"]') && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0).map(el => el.className.toString().slice(0, 40));
          return { wsBottom: ws.bottom, dockTop: dock.top, dockBottom: dock.bottom, navTop: nav.top, navBottom: nav.bottom, vh: innerHeight, fixed };
        });
        expect(m.wsBottom, route + ' workspace ends where the dock starts').toBeLessThanOrEqual(m.dockTop + 1);
        expect(m.dockBottom, route + ' dock sits directly above nav').toBeLessThanOrEqual(m.navTop + 1);
        expect(m.navBottom).toBeLessThanOrEqual(m.vh + 1);
        expect(m.fixed.filter(c => !/record-mobile-dock/.test(c)), route + ' unexpected fixed overlays').toEqual([]);
      }
    });
  }

  test('phone clear workspace height beats the old overlay layout (was 594 px of 844)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/studio');
    const h = await page.evaluate(() => document.querySelector('main.workspace')!.getBoundingClientRect().height);
    expect(h).toBeGreaterThanOrEqual(650);
  });

  test('phone More sheet saves, exports and edits click settings and closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/studio');
    await page.getByRole('button', { name: 'More transport controls' }).click();
    const sheet = page.locator('[data-more-transport]');
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Toggle count-in' }).click();
    await expect(sheet.getByRole('button', { name: 'Toggle count-in' })).toHaveAttribute('aria-pressed', 'true');
    await sheet.getByRole('slider', { name: 'Metronome level' }).fill('10');
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await page.reload();
    await page.getByRole('button', { name: 'More transport controls' }).click();
    await expect(page.getByRole('button', { name: 'Toggle count-in' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('slider', { name: 'Metronome level' })).toHaveValue('10');
    await page.getByRole('button', { name: 'Export mix' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText(/Print your sound|Export/i);
  });

  test('desktop chrome above the workspace is under 130 px at 1440x900 (was 174 px)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/studio');
    const top = await page.evaluate(() => document.querySelector('main.workspace')!.getBoundingClientRect().top);
    expect(top).toBeLessThanOrEqual(130);
    await expect(page.getByText(/LOCAL-FIRST/)).toHaveCount(0);
  });
});

test.describe('beta.34 phone density', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mixer shows all strips in one swipeable row and each strip fits on screen', async ({ page }) => {
    await page.goto('/mixer');
    const strips = page.locator('.mixer-track-panel > article');
    await expect(strips).toHaveCount(4);
    const boxes = await strips.evaluateAll(els => els.map(el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width) }; }));
    expect(new Set(boxes.map(b => b.top)).size, 'one row').toBe(1);
    for (const b of boxes) { expect(b.height).toBeLessThanOrEqual(420); expect(b.width).toBeGreaterThanOrEqual(148); }
    const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(docOverflow).toBe(0);
    for (const key of ['mute', 'solo', 'arm']) {
      const box = await page.getByRole('button', { name: new RegExp('^' + key + ' Audio 01') }).boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44); expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('in-page Play and Stop stay as 44 px icon buttons on one row with the export action', async ({ page }) => {
    await page.goto('/mixer');
    const play = page.getByRole('button', { name: /^Play Mixer session playback/ });
    const stop = page.getByRole('button', { name: /^Stop Mixer session playback/ });
    const exportBtn = page.getByRole('button', { name: /Export stereo mix/ });
    const [a, b, c] = await Promise.all([play.boundingBox(), stop.boundingBox(), exportBtn.boundingBox()]);
    expect(a!.width).toBeGreaterThanOrEqual(44); expect(a!.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(4); expect(Math.abs(a!.y - c!.y)).toBeLessThan(6);
    await expect(page.locator('.workspace-transport .wt-label').first()).toBeHidden();
  });

  test('theme picker is a compact grid and still switches themes', async ({ page }) => {
    await page.goto('/settings');
    const tiles = page.locator('[data-settings-section="appearance"] button[data-theme]');
    await expect(tiles).toHaveCount(10);
    const tops = await tiles.evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().top)));
    expect(new Set(tops).size, 'at most four rows').toBeLessThanOrEqual(4);
    const heights = await tiles.evaluateAll(els => els.map(el => el.getBoundingClientRect().height));
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
    await tiles.nth(3).click();
    await expect(tiles.nth(3)).toHaveAttribute('aria-pressed', 'true');
  });

  test('record take dock is in the scroll flow, not fixed over the timer', async ({ page }) => {
    await page.goto('/record');
    const dock = page.locator('.record-mobile-dock');
    await expect(dock).toBeVisible();
    expect(await dock.evaluate(el => getComputedStyle(el).position)).toBe('sticky');
  });
});
