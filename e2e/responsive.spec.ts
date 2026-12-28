
import { expect, test } from '@playwright/test';

function createPreviewWav(seconds = 8): Buffer {
  const sampleRate = 8000;
  const frames = sampleRate * seconds;
  const wav = Buffer.alloc(44 + frames * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + frames * 2, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i += 1) wav.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 220 * i) / sampleRate) * 12000), 44 + i * 2);
  return wav;
}



const viewports = [
  { name: 'minimum phone', width: 320, height: 640 },
  { name: 'compact Android', width: 360, height: 800 },
  { name: 'standard phone', width: 390, height: 844 },
  { name: 'large phone', width: 430, height: 932 },
  { name: 'Windows 200% scaling', width: 683, height: 768 },
  { name: 'tablet portrait', width: 768, height: 1024 },
  { name: 'Windows 150% scaling', width: 911, height: 768 },
  { name: 'small laptop', width: 1024, height: 768 },
  { name: 'Windows laptop', width: 1366, height: 768 },
  { name: 'desktop', width: 1920, height: 1080 },
  { name: 'large desktop', width: 2560, height: 1440 },
  { name: 'ultrawide', width: 3440, height: 1440 },
  { name: '5K workstation', width: 5120, height: 2880 },
  { name: 'phone landscape compact', width: 844, height: 390 },
  { name: 'phone landscape large', width: 932, height: 430 },
] as const;

const routes = [
  '/home',
  '/studio',
  '/edit',
  '/record',
  '/vocals',
  '/mixer',
  '/fx',
  '/library',
  '/bridge',
  '/settings',
] as const;

test.describe('responsive workspace matrix', () => {
  for (const viewport of viewports) {
    test(viewport.name + ' (' + viewport.width + '×' + viewport.height + ') keeps all workspaces inside the viewport', async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.addInitScript(() => {
        const target = window as Window & { __camGetUserMediaCalls?: number };
        const counterKey = 'cam-e2e-getusermedia-calls';
        target.__camGetUserMediaCalls = Number(sessionStorage.getItem(counterKey) || '0');
        const devices = navigator.mediaDevices;
        if (devices) {
          const original = devices.getUserMedia.bind(devices);
          Object.defineProperty(devices, 'getUserMedia', {
            configurable: true,
            value: (...args: Parameters<MediaDevices['getUserMedia']>) => {
              target.__camGetUserMediaCalls = (target.__camGetUserMediaCalls ?? 0) + 1;
              sessionStorage.setItem(counterKey, String(target.__camGetUserMediaCalls));
              return original(...args);
            },
          });
        }
      });

      for (const route of routes) {
        await page.goto(route);
        if (viewport.width < 768) {
          await expect(page.locator('.app-sidebar')).toBeHidden();
          await expect(page.locator('.mobile-tab-bar')).toBeVisible();
          await expect(page.locator('.mobile-tab-link')).toHaveCount(5);
        } else {
          await expect(page.locator('.app-sidebar')).toBeVisible();
          await expect(page.locator('.mobile-tab-bar')).toBeHidden();
        }
        await expect(page.locator('.app-topbar')).toBeVisible();
        await expect(page.locator('main.workspace')).toBeVisible();
        await expect(page.getByText('Opening workspace…')).toHaveCount(0);

        const metrics = await page.evaluate(() => {
          const root = document.documentElement;
          const body = document.body;
          const workspace = document.querySelector('main.workspace');
          return {
            documentWidth: Math.max(root.scrollWidth, body.scrollWidth),
            workspaceWidth: workspace?.clientWidth ?? 0,
            workspaceScrollWidth: workspace?.scrollWidth ?? 0,
          };
        });
        expect(metrics.documentWidth, route + ' document overflow at ' + viewport.width + 'px').toBeLessThanOrEqual(viewport.width + 1);
        expect(metrics.workspaceScrollWidth, route + ' workspace overflow at ' + viewport.width + 'px').toBeLessThanOrEqual(metrics.workspaceWidth + 1);
      }

      const mediaCalls = await page.evaluate(() => Number(sessionStorage.getItem('cam-e2e-getusermedia-calls') || '0'));
      expect(mediaCalls, 'route loading must not request microphone capture').toBe(0);

      if (viewport.width >= 768) {
        const expectedSidebarWidth = viewport.width < 1024 ? 76 : 232;
        const actualSidebarWidth = await page.locator('.app-sidebar').evaluate(element => Math.round(element.getBoundingClientRect().width));
        expect(actualSidebarWidth).toBe(expectedSidebarWidth);
      }
    });
  }
});

test('phone recording and settings tabs switch their active sections', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto('/record');
  const recordTabs = page.locator('.record-mobile-tabs');
  await expect(recordTabs).toBeVisible();
  await recordTabs.getByRole('button', { name: 'Takes' }).click();
  await expect(page.locator('[data-record-workspace]')).toHaveAttribute('data-record-workspace', 'takes');
  await expect(page.locator('[data-record-panel="takes"]')).toBeVisible();

  await page.goto('/settings');
  const settingsTabs = page.locator('.settings-mobile-tabs');
  await expect(settingsTabs).toBeVisible();
  await settingsTabs.getByRole('button', { name: 'Storage' }).click();
  await expect(page.locator('[data-settings-workspace]')).toHaveAttribute('data-settings-workspace', 'storage');
  await expect(page.locator('[data-settings-section="storage"]')).toBeVisible();
});


test('mobile bottom navigation routes and exposes the primary New action', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  const nav = page.locator('.mobile-tab-bar');
  await expect(nav).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play session' })).toBeVisible();
  await page.getByRole('button', { name: 'More transport controls' }).click();
  await expect(page.getByRole('button', { name: 'Export mix' })).toBeVisible();
  await page.keyboard.press('Escape');
  await nav.getByRole('link', { name: 'Record' }).click();
  await expect(page).toHaveURL('/record');
  await nav.getByRole('button', { name: 'New project' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('tablet and desktop use the expanded workspace controls', async ({ page }) => {
  for (const width of [768, 1024, 1366, 1920, 2560, 3440, 5120]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/record');
    await expect(page.locator('.record-mobile-tabs')).toBeHidden();
    await expect(page.locator('.record-mobile-dock')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Import audio' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export mix' })).toBeVisible();
  }
});

test('phone shows the compact command menu and keeps import/export in the project menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  await expect(page.getByRole('button', { name: 'Command menu' })).toBeVisible();
  await expect(page.locator('button.desktop-only[aria-label="Import audio"]')).toBeHidden();
  await expect(page.locator('button.desktop-only[aria-label="Export mix"]')).toBeHidden();
  await page.getByRole('button', { name: 'More transport controls' }).click();
  await expect(page.getByRole('button', { name: 'Save project' })).toBeVisible();
});

test('visible workspace buttons and links expose accessible names', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const unnamed = await page.locator('button:visible, a:visible').evaluateAll(elements => {
      return elements.flatMap(element => {
        const labelledBy = element.getAttribute('aria-labelledby')
          ?.split(/\s+/)
          .map(id => document.getElementById(id)?.textContent ?? '')
          .join(' ');
        const imageAlt = Array.from(element.querySelectorAll('img[alt]'))
          .map(image => image.getAttribute('alt') ?? '')
          .join(' ');
        const svgLabel = Array.from(element.querySelectorAll('svg[aria-label], svg title'))
          .map(svg => svg.getAttribute('aria-label') ?? svg.textContent ?? '')
          .join(' ');
        const name = [
          element.getAttribute('aria-label'),
          labelledBy,
          element.getAttribute('title'),
          element.textContent,
          imageAlt,
          svgLabel,
        ].some(value => Boolean(value?.trim()));
        return name ? [] : [element.tagName.toLowerCase() + '.' + String(element.className).slice(0, 80)];
      });
    });
    expect(unnamed, route + ' contains visible buttons or links without an accessible name').toEqual([]);
    const undersized = await page.locator('button:visible').evaluateAll(elements => elements.flatMap(element => {
      const rect = element.getBoundingClientRect();
      return rect.width >= 44 && rect.height >= 44 ? [] : [{
        label: element.getAttribute('aria-label') || element.textContent?.trim() || 'unnamed',
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      }];
    }));
    expect(undersized, route + ' contains visible buttons below the 44×44px target').toEqual([]);
  }
});

test('keyboard Tab reaches a visible control in the Studio workspace', async ({ page }) => {
  await page.goto('/studio');
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => {
    const element = document.activeElement;
    return {
      tagName: element?.tagName ?? '',
      visible: Boolean(element && element.getClientRects().length),
      disabled: element instanceof HTMLButtonElement ? element.disabled : false,
    };
  });
  expect(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA']).toContain(focus.tagName);
  expect(focus.visible).toBe(true);
  expect(focus.disabled).toBe(false);
});

test('piano-roll notes can be moved and resized at phone, tablet and desktop widths', async ({ page }) => {
  for (const width of [390, 768, 1366, 3440]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });await page.goto('/studio');
    await page.getByRole('button',{name:'Create MIDI clip'}).click();
    const dialog=page.getByRole('dialog',{name:'MIDI piano roll'});await expect(dialog).toBeVisible();
    await dialog.getByRole('button',{name:'Add C4'}).click();const note=dialog.locator('[data-midi-note]').first();await note.scrollIntoViewIfNeeded();const gridBox=await dialog.locator('[data-midi-note-grid]').first().boundingBox(),beatPx=gridBox!.width/16,box=await note.boundingBox();expect(box).not.toBeNull();
    await page.mouse.move(box!.x+Math.min(12,box!.width/2),box!.y+box!.height/2);await page.mouse.down();await page.mouse.move(box!.x+Math.min(12,box!.width/2)+beatPx*2,box!.y+box!.height/2-28,{steps:4});await page.mouse.up();
    await expect(dialog.getByRole('spinbutton',{name:'Note pitch'})).toHaveValue('61');await expect(dialog.getByRole('spinbutton',{name:'Note start beat'})).not.toHaveValue('0');
    const grip=note.locator('[data-midi-note-resize]');await grip.scrollIntoViewIfNeeded();const gb=await grip.boundingBox();expect(gb).not.toBeNull();
    await page.mouse.move(gb!.x+gb!.width/2,gb!.y+gb!.height/2);await page.mouse.down();await page.mouse.move(gb!.x+gb!.width/2+beatPx,gb!.y+gb!.height/2,{steps:4});await page.mouse.up();
    await expect(dialog.getByRole('spinbutton',{name:'Note length'})).toHaveValue('2');
    await dialog.getByRole('button',{name:'Close piano roll'}).click();
  }
});

test('reduced-motion preference disables recording attention animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/record');
  const animation = await page.evaluate(() => {
    const marker = document.createElement('div');
    marker.className = 'rec-ring';
    document.body.append(marker);
    const value = getComputedStyle(marker).animationName;
    marker.remove();
    return value;
  });
  expect(animation).toBe('none');
});


test('fake microphone capture commits a local dry take', async ({ browser }) => {
  const context = await browser.newContext({ permissions: ['microphone'] });
  const page = await context.newPage();
  await page.setViewportSize({ width: 1366, height: 900 });

  try {
    await page.goto('/record');
    const trackSetup = page.locator('[data-record-panel="setup"]').nth(1);
    await trackSetup.getByRole('button', { name: /Audio 01/ }).click();
    await expect(page.getByText('Armed: Audio 01')).toBeVisible();

    await page.getByRole('button', { name: 'Record dry take' }).click();
    await expect(page.locator('[data-record-panel="record"]').getByText('RECORDING', { exact: true })).toBeVisible();
    await page.waitForTimeout(2_200);

    await page.getByRole('button', { name: 'Stop & keep dry take' }).click();

    const takes = page.locator('[data-record-panel="takes"]');
    await expect(takes).toContainText('1 preserved sources', { timeout: 20_000 });
    const take = takes.locator('article');
    await expect(take).toHaveCount(1);
    await expect(take).toContainText(/\d+\.\d{2} s · [1-9]\d* ch ·/);
    await expect(take).toContainText(/audio\/(webm|ogg|mp4)/);
    await expect(take.getByRole('button', { name: /Save to cloud|Sign in to save|Saved to cloud/ })).toBeVisible();
  } finally {
    await context.close();
  }
});


test('Studio mobile inspector opens as an accessible bottom sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  await page.getByRole('button', { name: 'Open mobile inspector' }).click();
  const dialog = page.getByRole('dialog', { name: 'Track and clip inspector' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Track inspector')).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
});

test('short landscape keeps the app shell and transport inside the visible viewport', async ({ page }) => {
  for (const viewport of [{ width: 844, height: 390 }, { width: 932, height: 430 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/studio');
    const shell = await page.locator('[data-app-shell]').boundingBox();
    const transport = await page.locator('[data-app-transport]').boundingBox();
    expect(shell).not.toBeNull();
    expect(transport).not.toBeNull();
    expect(shell!.height).toBeLessThanOrEqual(viewport.height + 1);
    expect(transport!.y + transport!.height).toBeLessThanOrEqual(viewport.height + 1);
  }
});


test('mobile section tabs support arrow-key navigation and roving focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/vocals');
  const tabs = page.locator('.mtabs [role="tab"]');
  await expect(tabs.first()).toBeVisible();
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.last()).toBeFocused();
});


test('short landscape viewports can open the mobile Studio inspector', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 844, height: 390 } });
  const page = await context.newPage();
  try {
    await page.goto('/studio');
    const trigger = page.getByRole('button', { name: 'Open mobile inspector' });
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(page.getByRole('dialog', { name: 'Track and clip inspector' })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('phone dock keeps Play, Stop, Loop and BPM in flow; Save and Export are one tap away in More, all 44px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio');
  const transport = page.locator('[data-app-transport]');
  await expect(transport).toBeVisible();
  await expect(transport.getByRole('spinbutton', { name: 'Tempo BPM' })).toBeVisible();
  for (const name of ['Play session', 'Emergency stop playback', 'Toggle arrangement loop', 'More transport controls']) {
    const action = transport.getByRole('button', { name });
    await expect(action).toBeVisible();
    const box = await action.boundingBox();
    expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    expect(box?.width ?? 0, name).toBeGreaterThanOrEqual(44);
  }
  await transport.getByRole('button', { name: 'More transport controls' }).click();
  for (const name of ['Save project', 'Export mix']) {
    const action = page.getByRole('button', { name });
    await expect(action).toBeVisible();
    const box = await action.boundingBox();
    expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press('Escape');
  const nav = page.locator('.mobile-tab-bar');
  await expect(nav).toBeVisible();
  const navBox = await nav.boundingBox();
  const transportBox = await transport.boundingBox();
  expect(navBox).not.toBeNull();
  expect(transportBox).not.toBeNull();
  expect(transportBox!.y).toBeLessThan(navBox!.y);
});

test('desktop primary actions live in the top bar and nothing floats over the workspace', async ({ page }) => {
  for (const width of [768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/studio');
    const bar = page.locator('.app-topbar');
    for (const name of ['Play session', 'Save project', 'Export mix']) {
      const action = bar.getByRole('button', { name });
      await expect(action, name + ' at ' + width).toBeVisible();
      const box = await action.boundingBox();
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    await expect(page.locator('.desktop-edge-actions')).toBeHidden();
    await expect(page.locator('.mobile-edge-actions')).toBeHidden();
    const fixedOverlays = await page.evaluate(() => Array.from(document.querySelectorAll('main.workspace *')).filter(el => getComputedStyle(el).position === 'fixed' && el.getBoundingClientRect().height > 0 && getComputedStyle(el).display !== 'none').map(el => el.className.toString().slice(0, 40)));
    expect(fixedOverlays, 'no fixed overlays inside the workspace at ' + width).toEqual([]);
  }
});

test('desktop transport remains sticky below the project header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  const transport = page.locator('[data-app-transport]');
  await expect(transport).toBeVisible();
  await expect(transport).toHaveCSS('position', 'sticky');
  await expect(transport).toHaveCSS('backdrop-filter', /blur/);
});

test('Home and Mixer expose bounded desktop dashboard panels', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/home');
  await expect(page.locator('.home-dashboard-grid')).toBeVisible();
  await expect(page.locator('.home-dashboard-projects')).toHaveCSS('overflow-y', 'auto');
  await page.goto('/mixer');
  await expect(page.locator('.mixer-dashboard-grid')).toBeVisible();
  await expect(page.locator('.mixer-track-panel')).toHaveCSS('overflow', 'auto');
  await expect(page.locator('.mixer-master-panel')).toHaveCSS('overflow', 'auto');
});


test('Studio exposes tempo-aware timeline snap divisions and free movement', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  const snap = page.getByRole('combobox', { name: 'Timeline snap grid' });
  await expect(snap).toBeVisible();
  await expect(snap.locator('option')).toHaveText([
    '1 Bar',
    '1/2 Bar',
    '1 Beat',
    '1/2 Beat',
    '1/4 Beat',
    'Free',
  ]);
  await snap.selectOption('bar');
  await expect(snap).toHaveValue('bar');
  await snap.selectOption('off');
  await expect(snap).toHaveValue('off');
});


test('Library source preview stays available across workspace navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/library');
  await page.locator('input[type="file"][multiple]').setInputFiles({ name: 'preview.wav', mimeType: 'audio/wav', buffer: createPreviewWav() });
  await expect(page.getByText('preview.wav', { exact: true })).toBeVisible();
  await page.getByText('preview.wav', { exact: true }).click();
  await page.getByRole('button', { name: 'Play Source preview · preview.wav' }).click();
  const dock = page.locator('[data-asset-preview-dock]');
  await expect(dock).toBeVisible();
  await page.locator('a[href="/studio"]').first().click();
  await expect(dock).toBeVisible();
  await expect(page.locator('.desktop-edge-actions')).toBeHidden();
  const covered = await page.evaluate(() => {
    const preview = document.querySelector('[data-asset-preview-dock]')?.getBoundingClientRect();
    if (!preview) return true;
    const el = document.elementFromPoint(preview.left + preview.width / 2, preview.top + preview.height / 2);
    return !el?.closest('[data-asset-preview-dock]');
  });
  expect(covered, 'nothing may sit on top of the persistent preview controls').toBe(false);
  await dock.getByRole('button', { name: 'Pause preview' }).click();
  await expect(dock.getByText(/Preview paused/)).toBeVisible();
  await dock.getByRole('button', { name: 'Stop preview' }).click();
  await expect(dock).toHaveCount(0);
});

test('MIDI piano roll creates a note and preserves it after reload', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/studio');
  await page.getByRole('button', { name: 'Create MIDI clip' }).click();
  const dialog = page.getByRole('dialog', { name: 'MIDI piano roll' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-midi-note-count]')).toHaveText('0 notes');
  await dialog.locator('[data-midi-note-grid]').dblclick({ position: { x: 80, y: 100 } });
  await expect(dialog.locator('[data-midi-note]')).toHaveCount(1);
  await expect(dialog.locator('[data-midi-note-count]')).toHaveText('1 notes');
  await dialog.getByRole('button', { name: 'Done' }).click();
  const midiClip = page.getByRole('button', { name: /MIDI 01 · 1/ });
  await expect(midiClip).toBeVisible();
  await expect(page.getByRole('main').getByText('Saved locally', { exact: true })).toBeVisible({ timeout: 10_000 });
  await page.reload();
  const restoredClip = page.getByRole('button', { name: /MIDI 01 · 1/ });
  await expect(restoredClip).toBeVisible();
  await restoredClip.click();
  const restoredDialog = page.getByRole('dialog', { name: 'MIDI piano roll' });
  await expect(restoredDialog.locator('[data-midi-note]')).toHaveCount(1);
  await restoredDialog.getByRole('button', { name: 'Done' }).click();
  await page.evaluate(() => {
    const state = window as Window & { __camMidiOscillatorCount?: number };
    state.__camMidiOscillatorCount = 0;
    const original = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      state.__camMidiOscillatorCount = (state.__camMidiOscillatorCount ?? 0) + 1;
      return original.call(this);
    };
  });
  const play = page.getByRole('button', { name: 'Play Studio arrangement' });
  await expect(play).toBeEnabled();
  await play.click();
  await expect.poll(() => page.evaluate(() => (window as Window & { __camMidiOscillatorCount?: number }).__camMidiOscillatorCount ?? 0)).toBeGreaterThan(0);
  const stop = page.getByRole('button', { name: 'Stop Studio arrangement' });
  await stop.click();
  await expect(stop).toBeDisabled();
});


test('Cloud Library is reachable in the Library workspace and compact density preserves phone hit areas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/library');
  const cloud = page.getByTestId('cloud-take-library');
  await expect(cloud).toBeVisible();
  await expect(cloud.getByRole('heading', { name: 'Cloud Library' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');

  const metrics = await cloud.evaluate(element => ({
    padding: Number.parseFloat(getComputedStyle(element).paddingLeft),
    buttonHeights: [...element.querySelectorAll('button')].map(button => button.getBoundingClientRect().height),
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(metrics.padding, 'compact library card padding').toBeLessThanOrEqual(12);
  expect(metrics.buttonHeights.length).toBeGreaterThan(0);
  expect(metrics.buttonHeights.every(height => height >= 44), 'phone controls retain 44px touch targets').toBe(true);
  expect(metrics.scrollWidth, 'Cloud Library has no horizontal overflow').toBeLessThanOrEqual(metrics.clientWidth + 1);
});
