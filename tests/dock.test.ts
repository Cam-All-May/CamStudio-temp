import assert from 'node:assert/strict';
import test from 'node:test';
import { applyPreset, clampRect, clampZoneSize, closePanel, effectiveSizes, MIN_CENTER, defaultLayout, dockPanel, dockedIn, edgeHit, floatPanel, floating, focusPanel, moveFloat, openPanel, PANEL_IDS, PRESETS, resizeZone, sanitizeLayout, togglePanel } from '../src/lib/dock/layout';
import { COMMANDS, EDIT_MENU, FILE_MENU, describeForAgents, getCommand, searchCommands } from '../src/lib/commands/registry';
import { localCommandProvider, validateProposals } from '../src/lib/assistant/provider';

const B = { width: 1200, height: 700 };

test('default layout starts clean so existing pages are unchanged', () => {
  const l = defaultLayout();
  for (const id of PANEL_IDS) assert.equal(l.panels[id].placement, 'hidden');
});

test('docking activates the panel and a second panel in the same zone becomes a tab', () => {
  let l = dockPanel(defaultLayout(), 'inspector', 'right');
  l = dockPanel(l, 'meters', 'right');
  assert.deepEqual(dockedIn(l, 'right'), ['inspector', 'meters']);
  assert.equal(l.zones.right.active, 'meters');
  l = closePanel(l, 'meters');
  assert.equal(l.zones.right.active, 'inspector');
  l = closePanel(l, 'inspector');
  assert.equal(l.zones.right.active, null);
});

test('float keeps the title bar reachable and focus raises z-order', () => {
  let l = floatPanel(defaultLayout(), 'inspector', { x: 5000, y: 5000, w: 320, h: 400 }, B);
  const r = l.panels.inspector.rect;
  assert.ok(r.x <= B.width - 80 && r.y <= B.height - 32);
  l = floatPanel(l, 'meters', undefined, B);
  assert.deepEqual(floating(l), ['inspector', 'meters']);
  l = focusPanel(l, 'inspector');
  assert.deepEqual(floating(l), ['meters', 'inspector']);
  l = moveFloat(l, 'inspector', -9999, -9999, B);
  assert.ok(l.panels.inspector.rect.y >= 0 && l.panels.inspector.rect.x + l.panels.inspector.rect.w >= 80);
});

test('rect and zone clamps respect minimums and host size', () => {
  assert.equal(clampRect({ x: 0, y: 0, w: 10, h: 10 }, B).w, 220);
  assert.equal(clampZoneSize('right', 9999, B), 540);
  assert.equal(clampZoneSize('left', 1, B), 200);
  assert.equal(resizeZone(defaultLayout(), 'bottom', 9999, B).zones.bottom.size, 420);
});

test('toggle opens docked in the panel home zone, then closes', () => {
  let l = togglePanel(defaultLayout(), 'browser');
  assert.equal(l.panels.browser.placement, 'docked');
  assert.equal(l.panels.browser.zone, 'left');
  l = togglePanel(l, 'browser');
  assert.equal(l.panels.browser.placement, 'hidden');
  l = floatPanel(l, 'browser', undefined, B);
  assert.equal(openPanel(l, 'browser').panels.browser.placement, 'floating');
});

test('edge hit detects drop-to-dock zones', () => {
  assert.equal(edgeHit(10, 300, B), 'left');
  assert.equal(edgeHit(1190, 300, B), 'right');
  assert.equal(edgeHit(600, 690, B), 'bottom');
  assert.equal(edgeHit(600, 300, B), null);
});

test('presets build valid layouts and applyPreset rejects unknown ids', () => {
  for (const p of PRESETS) assert.deepEqual(sanitizeLayout(JSON.parse(JSON.stringify(p.build()))), p.build());
  assert.equal(applyPreset('nope'), null);
  assert.equal(applyPreset('mix')!.panels.meters.placement, 'docked');
});

test('sanitize survives hostile stored data', () => {
  const bad = { version: 1, panels: { inspector: { placement: 'weird', zone: 'top', rect: { x: 'a', y: NaN, w: -5, h: 1e9 }, z: -3 }, evil: {} }, zones: { left: { size: 'big', active: 'evil' } }, zCounter: 'x' };
  const l = sanitizeLayout(bad);
  assert.equal(l.panels.inspector.placement, 'hidden');
  assert.equal(l.panels.inspector.zone, 'right');
  assert.ok(l.panels.inspector.rect.w >= 220 && l.panels.inspector.rect.h <= 4000);
  assert.equal(l.zones.left.active, null);
  assert.deepEqual(sanitizeLayout('nope'), defaultLayout());
  assert.deepEqual(sanitizeLayout({ version: 2 }), defaultLayout());
});

test('command registry has unique ids and covers every panel and preset', () => {
  assert.equal(new Set(COMMANDS.map(c => c.id)).size, COMMANDS.length);
  for (const id of PANEL_IDS) assert.ok(getCommand(`panel.${id}`));
  for (const p of PRESETS) assert.ok(getCommand(`layout.${p.id}`));
});

test('search ranks by title and keyword and requires every token', () => {
  assert.equal(searchCommands('undo')[0].command.id, 'edit.undo');
  assert.equal(searchCommands('bounce')[0].command.id, 'session.export');
  assert.equal(searchCommands('mixer')[0].command.id, 'go.mixer');
  assert.equal(searchCommands('zzzz nothing').length, 0);
  assert.ok(searchCommands('float inspector').some(m => m.command.id === 'panel.inspector'));
});

test('agent catalogue flags destructive commands for human confirmation', () => {
  const cat = describeForAgents();
  assert.equal(cat.find(c => c.id === 'edit.delete')!.requiresHumanConfirmation, true);
  assert.equal(cat.find(c => c.id === 'edit.undo')!.requiresHumanConfirmation, false);
});

test('menu bar items are all real registry commands and Import & Backup lives in the File menu', () => {
  for (const id of [...FILE_MENU, ...EDIT_MENU]) if (id !== '-') assert.ok(getCommand(id), id);
  assert.ok(FILE_MENU.includes('go.bridge') && FILE_MENU.includes('session.backup') && FILE_MENU.includes('session.importPackage'));
  assert.equal(getCommand('go.edit')!.action, 'edit');
});

test('mix and sound-design layouts dock the mixer along the bottom', () => {
  assert.equal(applyPreset('mix')!.panels.mixer.zone, 'bottom');
  assert.equal(applyPreset('mix')!.panels.mixer.placement, 'docked');
  const sound = applyPreset('sound')!;
  assert.equal(sound.panels.fx.placement, 'docked'); assert.equal(sound.panels.fx.zone, 'left');
  assert.equal(sound.panels.meters.placement, 'hidden');
});

test('assistant provider proposes only real commands and validation drops invented ids', async () => {
  const p = await localCommandProvider.propose('export mix');
  assert.ok(p.length > 0 && p.every(x => getCommand(x.commandId)));
  const cleaned = validateProposals([{ commandId: 'edit.undo', confidence: 9, reason: 'x' }, { commandId: 'rm -rf', confidence: 1, reason: '' }, null, 'str']);
  assert.deepEqual(cleaned, [{ commandId: 'edit.undo', confidence: 1, reason: 'x' }]);
  assert.deepEqual(validateProposals('nope'), []);
});

test('narrow windows shrink the side docks together so the page keeps its minimum width', () => {
  const mix = applyPreset('mix')!;
  const wide = effectiveSizes(mix, { width: 1600, height: 800 });
  assert.equal(wide.left, 280); assert.equal(wide.right, 320);
  const narrow = effectiveSizes(mix, { width: 792, height: 700 });
  assert.ok(narrow.left >= 160 && narrow.right >= 160);
  assert.ok(792 - narrow.left - narrow.right >= MIN_CENTER);
  assert.equal(effectiveSizes(defaultLayout(), { width: 800, height: 600 }).left, 0);
});
