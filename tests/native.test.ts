import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { isNativeShell } from '@/lib/offline';

const g = globalThis as { Capacitor?: unknown };

describe('native shell detection (Android APK)', () => {
  afterEach(() => {
    delete g.Capacitor;
  });

  it('is false in a normal browser or Node', () => {
    assert.equal(isNativeShell(), false);
  });

  it('is true only when Capacitor reports a native platform', () => {
    g.Capacitor = { isNativePlatform: () => true };
    assert.equal(isNativeShell(), true);
    g.Capacitor = { isNativePlatform: () => false };
    assert.equal(isNativeShell(), false);
    g.Capacitor = {};
    assert.equal(isNativeShell(), false);
  });

  it('treats a throwing bridge as not native instead of crashing startup', () => {
    g.Capacitor = {
      isNativePlatform: () => {
        throw new Error('bridge not ready');
      },
    };
    assert.equal(isNativeShell(), false);
  });
});
