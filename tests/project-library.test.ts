import { describe,it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProjectName,parsePinnedProjects,sortProjects,clampInspectorWidth,reorderById } from '@/lib/projectLibrary';

describe('project library operations',()=>{
  it('normalizes names without changing project identity',()=>{
    assert.equal(normalizeProjectName('  Late   Night   Session  '),'Late Night Session');
    assert.equal(normalizeProjectName('A'.repeat(100)),'A'.repeat(100));
    assert.equal(normalizeProjectName('Cam\u0000\n Session'),'Cam Session');
  });
  it('parses pinned ids defensively and removes duplicates',()=>{
    assert.deepEqual(parsePinnedProjects('["a","a",4,null,"b"]'),['a','b']);
    assert.deepEqual(parsePinnedProjects('{bad'),[]);
    assert.deepEqual(parsePinnedProjects('{"a":1}'),[]);
  });
  it('rejects empty and overlong project names',()=>{
    assert.throws(()=>normalizeProjectName('   '),/cannot be empty/);
    assert.throws(()=>normalizeProjectName('A'.repeat(101)),/100 characters/);
  });
  it('keeps the inspector width inside usable desktop bounds',()=>{
    assert.equal(clampInspectorWidth(120),220);
    assert.equal(clampInspectorWidth(280),280);
    assert.equal(clampInspectorWidth(600),420);
    assert.equal(clampInspectorWidth(Number.NaN),280);
  });
  it('sorts projects deterministically without mutating the source array',()=>{
    const source=[
      {id:'b',name:'Beta',updatedAt:'2026-12-09T10:00:00.000Z'},
      {id:'a',name:'alpha',updatedAt:'2026-12-10T10:00:00.000Z'},
      {id:'c',name:'Gamma',updatedAt:'2026-12-08T10:00:00.000Z'},
    ];
    assert.deepEqual(sortProjects(source,'recent').map(p=>p.id),['a','b','c']);
    assert.deepEqual(sortProjects(source,'oldest').map(p=>p.id),['c','b','a']);
    assert.deepEqual(sortProjects(source,'name').map(p=>p.id),['a','b','c']);
    assert.deepEqual(source.map(p=>p.id),['b','a','c']);
  });
  it('reorders tracks by stable id without mutating the source',()=>{
    const source=[{id:'one',name:'One'},{id:'two',name:'Two'},{id:'three',name:'Three'}];
    assert.deepEqual(reorderById(source,'three','one').map(x=>x.id),['three','one','two']);
    assert.deepEqual(reorderById(source,'one','missing').map(x=>x.id),['one','two','three']);
    assert.deepEqual(source.map(x=>x.id),['one','two','three']);
  });
});
