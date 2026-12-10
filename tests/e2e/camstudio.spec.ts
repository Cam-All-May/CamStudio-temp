import { expect,test } from '@playwright/test';

test.describe('CAM Studio Beta.10 browser acceptance',()=>{
  test('workspace presets, saved layouts, focus mode and resizable panels work together',async({page})=>{
    await page.goto('/studio');
    await expect(page.getByRole('heading',{name:'Session studio'})).toBeVisible();

    const layouts=page.getByRole('button',{name:'Workspace layouts'});
    await layouts.click();
    await page.getByRole('button',{name:'Mixing · bottom dock'}).click();
    await expect(page.getByRole('heading',{name:'Track mixer'})).toBeVisible();

    const mixerResize=page.getByRole('separator',{name:'Resize bottom mixer panel'});
    const mixerBefore=Number(await mixerResize.getAttribute('aria-valuenow'));
    await mixerResize.focus();
    await mixerResize.press('ArrowUp');
    await expect(mixerResize).toHaveAttribute('aria-valuenow',String(mixerBefore+16));

    await layouts.click();
    await page.getByRole('button',{name:'Save current layout'}).click();
    await layouts.click();
    await page.getByRole('button',{name:'Default arrangement'}).click();
    await expect(page.getByRole('heading',{name:'Track mixer'})).toHaveCount(0);

    await layouts.click();
    await page.getByRole('button',{name:'Restore saved layout'}).click();
    await expect(page.getByRole('heading',{name:'Track mixer'})).toBeVisible();

    await layouts.click();
    await page.getByRole('button',{name:'Focus · hide chrome'}).click();
    await expect(page.locator('.app-sidebar')).toHaveCount(0);
    await page.getByRole('button',{name:'Exit focus mode'}).click();
    await expect(page.locator('.app-sidebar')).toBeVisible();
    await page.getByRole('button',{name:'Expand navigation'}).click();

    await layouts.click();
    await page.getByRole('button',{name:'Default arrangement'}).click();
    const sidebarResize=page.getByRole('separator',{name:'Resize navigation panel'});
    const sidebarBefore=Number(await sidebarResize.getAttribute('aria-valuenow'));
    await sidebarResize.focus();
    await sidebarResize.press('ArrowRight');
    await expect(sidebarResize).toHaveAttribute('aria-valuenow',String(sidebarBefore+12));

    const inspectorResize=page.getByRole('separator',{name:'Resize inspector panel'});
    const inspectorBefore=Number(await inspectorResize.getAttribute('aria-valuenow'));
    await inspectorResize.focus();
    await inspectorResize.press('ArrowLeft');
    await expect(inspectorResize).toHaveAttribute('aria-valuenow',String(inspectorBefore+16));
  });

  test('project rename preserves identity; duplicate and pin filters remain consistent',async({page})=>{
    await page.goto('/home');
    await expect(page.getByRole('heading',{name:'Welcome to your studio.'})).toBeVisible();
    await page.waitForFunction(()=>localStorage.getItem('cam-last-project')!==null);
    const projectId=await page.evaluate(()=>localStorage.getItem('cam-last-project'));

    await page.getByRole('button',{name:/^Rename /}).first().click();
    const dialog=page.getByRole('dialog');
    await expect(dialog.getByRole('heading',{name:'Rename session'})).toBeVisible();
    await dialog.getByLabel('Session name').fill('Browser QA Session');
    await dialog.getByRole('button',{name:'Save name'}).click();
    await expect(page.getByRole('heading',{name:'Browser QA Session'}).first()).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem('cam-last-project'))).toBe(projectId);

    await page.getByRole('button',{name:'Duplicate Browser QA Session'}).click();
    await expect(page.getByRole('heading',{name:'Browser QA Session (copy)'})).toBeVisible();
    await page.getByRole('button',{name:'Pin Browser QA Session',exact:true}).click();
    const filter=page.getByLabel('Sort and filter sessions');
    await filter.selectOption('pinned');
    await expect(page.getByRole('heading',{name:'Browser QA Session'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Browser QA Session (copy)'})).toHaveCount(0);

    await filter.selectOption('recent');
    await page.getByRole('button',{name:'Archive Browser QA Session (copy)',exact:true}).click();
    await page.getByRole('dialog').getByRole('button',{name:'Archive session',exact:true}).click();
    await filter.selectOption('archived');
    await expect(page.getByRole('heading',{name:'Browser QA Session (copy)'})).toBeVisible();
    await page.getByRole('button',{name:'Permanently delete Browser QA Session (copy)',exact:true}).click();
    await page.getByRole('dialog').getByRole('button',{name:'Remove manifest',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Browser QA Session (copy)'})).toHaveCount(0);

    await filter.selectOption('recent');
    await page.getByRole('button',{name:'Archive Browser QA Session',exact:true}).click();
    await page.getByRole('dialog').getByRole('button',{name:'Archive session',exact:true}).click();
    await filter.selectOption('archived');
    await page.getByRole('button',{name:'Restore Browser QA Session',exact:true}).click();
    await page.getByRole('dialog').getByRole('button',{name:'Restore session',exact:true}).click();
    await filter.selectOption('recent');
    await expect(page.getByRole('heading',{name:'Browser QA Session'})).toBeVisible();
  });

  test('timeline track order and marker creation are undoable session edits',async({page})=>{
    await page.goto('/studio');
    await expect(page.getByRole('button',{name:'Move Audio 04 up'})).toBeEnabled();
    await page.getByRole('button',{name:'Move Audio 04 up'}).click();

    const trackOrder=await page.locator('.timeline-grid').evaluateAll(grids=>
      grids.map(grid=>grid.parentElement?.querySelector('button')?.textContent?.trim()??'')
    );
    expect(trackOrder.slice(0,4)).toEqual(['Audio 01','Audio 02','Audio 04','Audio 03']);
    await page.getByRole('button',{name:'Undo'}).click();
    const undoneOrder=await page.locator('.timeline-grid').evaluateAll(grids=>grids.map(grid=>grid.parentElement?.querySelector('button')?.textContent?.trim()??''));
    expect(undoneOrder.slice(0,4)).toEqual(['Audio 01','Audio 02','Audio 03','Audio 04']);
    await page.getByRole('button',{name:'Redo'}).click();

    await page.getByRole('button',{name:'Add marker'}).click();
    const markerDialog=page.getByRole('dialog');
    await markerDialog.getByLabel('Marker name').fill('Chorus');
    await markerDialog.getByRole('button',{name:'Add marker'}).click();
    await expect(page.getByRole('button',{name:'Chorus'})).toBeVisible();
  });

  test('Lil Durk and Lil Tjay vocal chains apply during fake-microphone recording; dry take replays',async({page})=>{
    await page.goto('/record');
    await expect(page.getByRole('heading',{name:'The recording room'})).toBeVisible();

    await page.getByRole('button',{name:/Audio 01 ARM/}).click();
    await page.getByLabel('Processed live monitoring (headphones)').check();

    const presetSelect=page.getByLabel('Vocal preset');
    const durkOption=presetSelect.locator('option').filter({hasText:'Raw street rap'});
    const durkValue=await durkOption.getAttribute('value');
    expect(durkValue).toBeTruthy();
    await presetSelect.selectOption(durkValue!);
    await expect(page.getByTestId('sound-status')).toContainText('Raw street rap (Lil Durk style)');

    await page.getByRole('button',{name:'Record dry take'}).click();
    await expect(page.getByText('RECORDING',{exact:true})).toBeVisible();

    const tjayOption=presetSelect.locator('option').filter({hasText:'Melodic street-pop'});
    const tjayValue=await tjayOption.getAttribute('value');
    expect(tjayValue).toBeTruthy();
    await presetSelect.selectOption(tjayValue!);
    await expect(page.getByTestId('sound-status')).toContainText('Melodic street-pop (Lil Tjay style)');

    await page.waitForTimeout(2800);
    await page.getByRole('button',{name:'Stop & keep dry take'}).click();
    await expect(page.getByText('1 preserved sources')).toBeVisible({timeout:45_000});
    await expect(page.getByText(/audio\/webm|audio\/ogg|audio\/mp4/)).toBeVisible();

    const preview=page.getByRole('button',{name:/Play Source preview/});
    await expect(preview).toBeEnabled();
    await preview.click();
    await expect(page.getByRole('button',{name:/Pause Source preview/})).toBeVisible();
    await page.getByRole('button',{name:/Stop Source preview/}).click();

    await page.goto('/library');
    await page.getByRole('button',{name:'Rename '+(await page.getByRole('button',{name:/Rename/}).first().getAttribute('aria-label')||'')}).count().catch(()=>{});
    await page.getByRole('button',{name:/^Rename /}).first().click();
    const renameDialog=page.getByRole('dialog');
    await renameDialog.getByLabel('Source label').fill('Browser QA dry take');
    await renameDialog.getByRole('button',{name:'Save label'}).click();
    await expect(page.getByRole('heading',{name:'Browser QA dry take'})).toBeVisible();
    await page.getByRole('button',{name:/Browser QA dry take/}).click();
    await expect(page.getByText(/SHA-256/)).toBeVisible();
  });

  test('vocal preset and insert-chain save/load dialogs preserve editable user copies',async({page})=>{
    await page.goto('/fx');
    await expect(page.getByRole('heading',{name:'Vocal palette'})).toBeVisible();
    await page.getByRole('button',{name:'Duplicate as user preset'}).click();
    const saveDialog=page.getByRole('dialog');
    await expect(saveDialog.getByRole('heading',{name:'Duplicate as user preset'})).toBeVisible();
    await saveDialog.getByLabel('Preset name').fill('Browser QA user preset');
    await saveDialog.getByRole('button',{name:'Save preset'}).click();
    await expect(page.getByRole('heading',{name:'Browser QA user preset'})).toBeVisible();
    await page.getByRole('button',{name:'Load chain'}).click();
    const loadDialog=page.getByRole('dialog');
    await expect(loadDialog.getByRole('heading',{name:'Replace the track insert chain?'})).toBeVisible();
    await loadDialog.getByRole('button',{name:'Load preset'}).click();

    await page.goto('/vocals');
    await page.getByRole('button',{name:'Save chain as user preset'}).click();
    const chainDialog=page.getByRole('dialog');
    await chainDialog.getByLabel('Preset name').fill('Browser QA chain');
    await chainDialog.getByRole('button',{name:'Save preset'}).click();
    const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('cam-user-presets')||'[]').map((preset:{name:string})=>preset.name));
    expect(stored).toContain('Browser QA user preset');
    expect(stored).toContain('Browser QA chain');
  });

  test('recording room remains usable at a narrow mobile viewport',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.goto('/record');
    await expect(page.locator('.record-mobile-dock')).toBeVisible();
    await expect(page.locator('.record-mobile-dock').getByRole('button',{name:'Record',exact:true})).toBeVisible();
    const horizontalOverflow=await page.locator('.record-page').evaluate(element=>element.scrollWidth>element.clientWidth);
    expect(horizontalOverflow).toBe(false);
  });
});
