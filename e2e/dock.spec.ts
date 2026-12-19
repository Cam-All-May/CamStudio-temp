import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 } });

const openView = async (page: Page) => { await page.getByRole('button', { name: 'View and layout' }).click(); };
const preset = async (page: Page, name: string) => { await openView(page); await page.getByRole('menuitem', { name, exact: true }).click(); };
const width = async (page: Page, zone: string) => Math.round((await page.locator(`[data-dock-zone="${zone}"]`).boundingBox())!.width);

test.beforeEach(async ({ page }) => { await page.goto('/studio'); await expect(page.getByRole('button', { name: 'View and layout' })).toBeVisible(); });

test('View menu toggles panels and docks the Browser on the left with selectable tracks', async ({ page }) => {
  await openView(page);
  await page.getByRole('menuitemcheckbox', { name: 'Browser', exact: true }).click();
  const zone = page.locator('[data-dock-zone="left"]');
  await expect(zone).toBeVisible();
  const row = zone.getByRole('button', { name: /Audio 02/ });
  await row.click();
  await expect(row).toHaveAttribute('aria-pressed', 'true');
  await openView(page);
  await page.getByRole('menuitemcheckbox', { name: 'Browser', exact: true }).click();
  await expect(zone).toHaveCount(0);
});

test('Mix layout docks three panels and the right dock resizes from the keyboard', async ({ page }) => {
  await preset(page, 'Mix');
  await expect(page.locator('[data-dock-zone="left"]')).toBeVisible();
  const right = page.locator('[data-dock-zone="right"]');
  await expect(right.getByRole('tab')).toHaveCount(2);
  const before = await width(page, 'right');
  const splitter = page.getByRole('separator', { name: 'Resize right dock' });
  await splitter.focus();
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  expect(await width(page, 'right')).toBe(before + 32);
  await page.keyboard.press('Home');
  expect(await width(page, 'right')).toBe(240);
  await right.getByRole('tab', { name: 'Meters' }).click();
  await expect(page.getByTestId('panel-meters')).toBeVisible();
});

test('docked Inspector replaces the embedded Studio inspector instead of duplicating it', async ({ page }) => {
  await expect(page.getByText('Track inspector')).toHaveCount(1);
  await openView(page);
  await page.getByRole('menuitemcheckbox', { name: 'Inspector' }).click();
  await expect(page.locator('[data-dock-zone="right"]').getByText('Track inspector')).toBeVisible();
  await expect(page.getByText('Track inspector')).toHaveCount(1);
});

test('floating windows move by mouse and keyboard, resize, and dock back with Enter', async ({ page }) => {
  await preset(page, 'Floating');
  const win = page.locator('[data-dock-float="inspector"]');
  await expect(win).toBeVisible();
  const title = win.locator('.dock-title');
  const a = (await win.boundingBox())!;
  const t = (await title.boundingBox())!;
  await page.mouse.move(t.x + 40, t.y + 16); await page.mouse.down(); await page.mouse.move(t.x + 240, t.y + 156, { steps: 8 }); await page.mouse.up();
  const b = (await win.boundingBox())!;
  expect(Math.abs(b.x - a.x - 200)).toBeLessThan(3); expect(Math.abs(b.y - a.y - 140)).toBeLessThan(3);
  await title.focus(); await page.keyboard.press('ArrowRight');
  expect(Math.round((await win.boundingBox())!.x - b.x)).toBe(16);
  await page.keyboard.press('Shift+ArrowRight');
  expect(Math.round((await win.boundingBox())!.width - b.width)).toBe(16);
  await page.keyboard.press('Enter');
  await expect(win).toHaveCount(0);
  await expect(page.locator('[data-dock-zone="right"]')).toBeVisible();
});

test('dragging a docked tab strip out floats it and dropping at the edge docks it again', async ({ page }) => {
  await openView(page); await page.getByRole('menuitemcheckbox', { name: 'Browser', exact: true }).click();
  const grip = page.locator('[data-dock-zone="left"] .dock-grip');
  const g = (await grip.boundingBox())!;
  await page.mouse.move(g.x + 4, g.y + 10); await page.mouse.down(); await page.mouse.move(g.x + 400, g.y + 200, { steps: 10 }); await page.mouse.up();
  await expect(page.locator('[data-dock-float="browser"]')).toBeVisible();
  await expect(page.locator('[data-dock-zone="left"]')).toHaveCount(0);
  const t = (await page.locator('[data-dock-float="browser"] .dock-title').boundingBox())!;
  await page.mouse.move(t.x + 30, t.y + 12); await page.mouse.down();
  await page.mouse.move(1430, 400, { steps: 12 });
  await expect(page.locator('.dock-drop-hint')).toContainText('Dock right');
  await page.mouse.up();
  await expect(page.locator('[data-dock-zone="right"]')).toBeVisible();
  await expect(page.locator('[data-dock-float="browser"]')).toHaveCount(0);
});

test('layout persists across reload and corrupted storage falls back safely', async ({ page }) => {
  await preset(page, 'Compose');
  await page.reload();
  await expect(page.locator('[data-dock-zone="left"]')).toBeVisible();
  await expect(page.locator('[data-dock-zone="right"]')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('cam-dock-layout-v1', '{"version":1,"panels":{"inspector":{"placement":"docked","zone":"top","rect":"x"}},"zones":7}'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'View and layout' })).toBeVisible();
  await page.evaluate(() => localStorage.setItem('cam-dock-layout-v1', 'not json'));
  await page.reload();
  await expect(page.locator('[data-dock-zone]')).toHaveCount(0);
});

test('CoProducer runs offline commands, navigates, and asks before anything destructive', async ({ page }) => {
  await openView(page); await page.getByRole('menuitemcheckbox', { name: 'CoProducer' }).click();
  const box = page.getByRole('textbox', { name: 'Ask CoProducer' });
  await box.fill('delete clip');
  const first = page.getByRole('list', { name: 'Suggestions' }).getByRole('button').first();
  await expect(first).toContainText('Delete selected clip');
  await first.click();
  await expect(page.getByTestId('panel-assistant').getByRole('status')).toContainText('Press it again to confirm');
  await box.fill('open mixer');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/mixer$/);
});

test('docks do not cause horizontal overflow and stay out of the way at 1024 px', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await preset(page, 'Mix');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  const main = (await page.locator('main.workspace').boundingBox())!;
  expect(main.width).toBeGreaterThan(300);
});

test('phone has no dock chrome at all', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('cam-dock-layout-v1', JSON.stringify({ version: 1, panels: { browser: { placement: 'docked', zone: 'left' } } })));
  await page.goto('/studio');
  await expect(page.getByRole('button', { name: 'View and layout' })).toBeHidden();
  await expect(page.locator('[data-dock-zone], [data-dock-float]')).toHaveCount(0);
  await ctx.close();
});

test.describe('beta.36 merged Arrange/Edit, menu bar, Mixer and FX Browser', () => {
  test('old /edit link redirects into Studio Edit mode and the mode switch round-trips', async ({ page }) => {
    await page.goto('/edit');
    await expect(page).toHaveURL(/\/studio\?mode=edit$/);
    const group = page.getByRole('group', { name: 'Workspace mode' });
    await expect(group.getByRole('button', { name: 'Edit' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: 'Edit session' })).toBeVisible();
    await group.getByRole('button', { name: 'Arrange' }).click();
    await expect(page).toHaveURL(/\/studio$/);
    await expect(page.getByRole('heading', { name: 'Session studio' })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Workspaces' });
    await expect(nav.getByRole('link', { name: 'Studio', exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Edit', exact: true })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: /Import & Backup/ })).toHaveCount(0);
  });

  test('File menu holds import, backup and the Import & Backup workspace', async ({ page }) => {
    await page.getByRole('button', { name: 'File menu' }).click();
    for (const name of ['Create a new session', 'Save project locally', 'Import audio', 'Restore from CAMX backup', 'Export stereo mix', 'Export project backup (.camx)']) await expect(page.getByRole('menuitem', { name })).toBeVisible();
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('menuitem', { name: 'Restore from CAMX backup' }).click();
    await chooser;
    await page.getByRole('button', { name: 'File menu' }).click();
    await page.getByRole('menuitem', { name: 'Open Import & Backup workspace' }).click();
    await expect(page).toHaveURL(/\/bridge$/);
  });

  test('Edit menu adds a track and undo takes it back', async ({ page }) => {
    await preset(page, 'Mix');
    const strips = page.getByTestId('panel-mixer').getByRole('group');
    const before = await strips.count();
    await page.getByRole('button', { name: 'Edit menu' }).click();
    await page.getByRole('menuitem', { name: 'Add audio track' }).click();
    await expect(strips).toHaveCount(before + 1);
    await page.getByRole('button', { name: 'Edit menu' }).click();
    await page.getByRole('menuitem', { name: 'Undo', exact: true }).click();
    await expect(strips).toHaveCount(before);
  });

  test('Mixer dock: mute toggles, level is keyboard-adjustable without losing focus, and undo reverts', async ({ page }) => {
    await preset(page, 'Mix');
    const mixer = page.getByTestId('panel-mixer');
    const mute = mixer.getByRole('button', { name: 'Mute Audio 01' });
    await expect(mute).toHaveAttribute('aria-pressed', 'false');
    await mute.click();
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(mute).toHaveAttribute('aria-pressed', 'false');
    const level = mixer.getByRole('slider', { name: 'Audio 01 level in decibels' });
    await level.focus();
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
    await expect(level).toBeFocused();
    await expect(page.getByTestId('panel-mixer').getByRole('group', { name: 'Audio 01 channel' }).locator('output').first()).toHaveText('0.3 dB');
    await level.blur();
    await expect(level).toHaveValue('0.3');
  });

  test('FX Browser searches presets and loads one onto the selected track with confirmation and undo', async ({ page }) => {
    await preset(page, 'Sound design');
    const panel = page.getByTestId('panel-fx');
    await expect(panel).toBeVisible();
    const undo = page.getByRole('button', { name: 'Undo', exact: true });
    await expect(undo).toBeDisabled();
    const first = panel.getByRole('list', { name: 'Presets' }).getByRole('button').first();
    const label = (await first.getAttribute('aria-label'))!;
    expect(label).toMatch(/^Load .+ on Audio 01$/);
    const name = label.replace(/^Load /, '').replace(/ on Audio 01$/, '');
    await panel.getByRole('searchbox', { name: 'Search presets' }).fill(name);
    let message = '';
    page.once('dialog', d => { message = d.message(); void d.accept(); });
    await panel.getByRole('button', { name: label }).first().click();
    await expect.poll(() => message).toContain(name);
    await expect(undo).toBeEnabled();
    await panel.getByRole('searchbox', { name: 'Search presets' }).fill('zzzz-no-such-preset');
    await expect(panel.getByText('0 matches')).toBeVisible();
  });

  for (const w of [768, 1024, 1280, 1600]) {
    test(`top bar controls never overlap at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto('/studio');
      await expect(page.getByRole('button', { name: 'File menu' })).toBeVisible();
      const overlaps = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('.app-topbar button')].map(e => ({ n: e.getAttribute('aria-label') || e.textContent?.trim().slice(0, 16) || '?', r: e.getBoundingClientRect() })).filter(b => b.r.width > 0);
        const out: string[] = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i].r, b = boxes[j].r; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`${boxes[i].n} / ${boxes[j].n}`); }
        return out;
      });
      expect(overlaps).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
});
