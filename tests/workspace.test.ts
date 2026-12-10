import { describe,it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_WORKSPACE_LAYOUT,normalizeWorkspaceLayout,readWorkspaceLayout,readSavedWorkspaceLayout,writeWorkspaceLayout,saveWorkspaceLayout } from '@/lib/workspace';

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
  it('provides a stable default and clamps unsafe inspector widths',()=>{
    assert.deepEqual(normalizeWorkspaceLayout(null),DEFAULT_WORKSPACE_LAYOUT);
    assert.equal(normalizeWorkspaceLayout({inspectorWidth:900}).inspectorWidth,420);
    assert.equal(normalizeWorkspaceLayout({inspectorWidth:-20}).inspectorWidth,220);
    assert.equal(normalizeWorkspaceLayout({inspectorWidth:'bad'}).inspectorWidth,280);
  });
  it('round-trips active and saved layouts without mixing them',()=>{
    const storage=memoryStorage();
    const layout={sidebarCollapsed:true,focusMode:false,inspectorVisible:false,inspectorWidth:360};
    writeWorkspaceLayout(layout,storage);
    assert.deepEqual(readWorkspaceLayout(storage),layout);
    assert.equal(storage.getItem('cam-inspector'),'false');
    assert.equal(storage.getItem('cam-inspector-width'),'360');
    assert.equal(readSavedWorkspaceLayout(storage),null);
    saveWorkspaceLayout(layout,storage);
    assert.deepEqual(readSavedWorkspaceLayout(storage),layout);
  });
  it('migrates legacy inspector and shell preferences when no layout exists',()=>{\n    const storage=memoryStorage();\n    storage.setItem('cam-inspector','false');\n    storage.setItem('cam-inspector-width','390');\n    storage.setItem('cam-sidebar-collapsed','true');\n    assert.deepEqual(readWorkspaceLayout(storage),{sidebarCollapsed:true,focusMode:false,inspectorVisible:false,inspectorWidth:390});\n  });\n  it('recovers from corrupt persisted JSON without throwing',()=>{
    const storage=memoryStorage();
    storage.setItem('cam-workspace-layout','{not-json');
    storage.setItem('cam-workspace-saved','null');
    assert.deepEqual(readWorkspaceLayout(storage),DEFAULT_WORKSPACE_LAYOUT);
    assert.equal(readSavedWorkspaceLayout(storage),null);
  });
});
