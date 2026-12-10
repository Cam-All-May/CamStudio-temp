import { describe,it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_WORKSPACE_LAYOUT,normalizeWorkspaceLayout,readWorkspaceLayout,readSavedWorkspaceLayout,writeWorkspaceLayout,saveWorkspaceLayout,clampMixerHeight,clampSidebarWidth } from '@/lib/workspace';

function memoryStorage():Storage {
  const values=new Map<string,string>();
  return {
    get length(){return values.size;},
    clear(){values.clear();},
    getItem(key:string){return values.get(key)??null;},
    key(index:number){return [...values.keys()][index]??null;},
    removeItem(key:string){values.delete(key);},
    setItem(key:string,value:string){values.set(key,String(value));},
  };
}

describe('workspace layout persistence',()=>{
  it('provides a stable default and clamps unsafe panel dimensions',()=>{
    assert.deepEqual(normalizeWorkspaceLayout(null),DEFAULT_WORKSPACE_LAYOUT);
    assert.equal(normalizeWorkspaceLayout({inspectorWidth:900}).inspectorWidth,420);
    assert.equal(normalizeWorkspaceLayout({inspectorWidth:-20}).inspectorWidth,220);
    assert.equal(normalizeWorkspaceLayout({inspectorWidth:'bad'}).inspectorWidth,280);
    assert.equal(clampMixerHeight(80),140);
    assert.equal(clampMixerHeight(280),280);
    assert.equal(clampMixerHeight(800),420);
    assert.equal(clampMixerHeight(Number.NaN),220);
    assert.equal(clampSidebarWidth(40),64);
    assert.equal(clampSidebarWidth(150),150);
    assert.equal(clampSidebarWidth(500),240);
    assert.equal(clampSidebarWidth(Number.NaN),76);
  });
  it('round-trips active and saved layouts without mixing them',()=>{
    const storage=memoryStorage();
    const layout={sidebarCollapsed:true,sidebarWidth:180,focusMode:false,inspectorVisible:false,inspectorWidth:360,mixerVisible:true,mixerHeight:310};
    writeWorkspaceLayout(layout,storage);
    assert.deepEqual(readWorkspaceLayout(storage),layout);
    assert.equal(storage.getItem('cam-inspector'),'false');
    assert.equal(storage.getItem('cam-inspector-width'),'360');
    assert.equal(storage.getItem('cam-sidebar-width'),'180');
    assert.equal(storage.getItem('cam-mixer-visible'),'true');
    assert.equal(storage.getItem('cam-mixer-height'),'310');
    assert.equal(readSavedWorkspaceLayout(storage),null);
    saveWorkspaceLayout(layout,storage);
    assert.deepEqual(readSavedWorkspaceLayout(storage),layout);
  });
  it('migrates legacy inspector and shell preferences when no layout exists',()=>{
    const storage=memoryStorage();
    storage.setItem('cam-inspector','false');
    storage.setItem('cam-inspector-width','390');
    storage.setItem('cam-sidebar-collapsed','true');
    storage.setItem('cam-sidebar-width','170');
    storage.setItem('cam-mixer-visible','true');
    storage.setItem('cam-mixer-height','350');
    assert.deepEqual(readWorkspaceLayout(storage),{sidebarCollapsed:true,sidebarWidth:170,focusMode:false,inspectorVisible:false,inspectorWidth:390,mixerVisible:true,mixerHeight:350});
  });
  it('recovers from corrupt persisted JSON without throwing',()=>{
    const storage=memoryStorage();
    storage.setItem('cam-workspace-layout','{not-json');
    storage.setItem('cam-workspace-saved','null');
    assert.deepEqual(readWorkspaceLayout(storage),DEFAULT_WORKSPACE_LAYOUT);
    assert.equal(readSavedWorkspaceLayout(storage),null);
  });
});
