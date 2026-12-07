import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL_BUILD, buildDetail, buildSummary, releaseChannel, shortCommit } from '@/lib/release';
import { BUILD } from '@/lib/buildInfo';
import { Capture } from '@/lib/audio/recorder';
import type { Chain } from '@/types/project';

describe('release and build identity', () => {
  it('derives the release channel from the SemVer string', () => {
    assert.equal(releaseChannel('1.2.3'), 'stable');
    assert.equal(releaseChannel('0.1.0-beta.1'), 'beta');
    assert.equal(releaseChannel('2.0.0-rc.2'), 'beta');
    assert.equal(releaseChannel('0.1.0-alpha.3'), 'development');
    assert.equal(releaseChannel('0.1.0-beta.1+build.5'), 'beta');
    assert.equal(releaseChannel('not-a-version'), 'development');
    assert.equal(releaseChannel(''), 'development');
  });

  it('shortens real SHAs and leaves the local marker alone', () => {
    assert.equal(shortCommit('ab46ac36fa6c6f19ae76d88af722ac5b58641f6a'), 'ab46ac3');
    assert.equal(shortCommit('local'), 'local');
    assert.equal(shortCommit(''), 'local');
  });

  it('formats the identity lines shown in Settings and diagnostics', () => {
    const b = { ...LOCAL_BUILD, version: '0.1.0-beta.1', channel: 'beta' as const, commit: 'ab46ac36fa6c6f19ae76d88af722ac5b58641f6a', run: '7', builtAt: '2026-12-06T08:53:16.000Z' };
    assert.equal(buildSummary(b), 'CAM Studio 0.1.0-beta.1 (beta)');
    assert.equal(buildDetail(b), 'commit ab46ac3 · run 7 · built 2026-12-06T08:53:16.000Z');
  });

  it('falls back to an explicit local marker when no build identity is injected', () => {
    assert.deepEqual(BUILD, LOCAL_BUILD);
    assert.equal(BUILD.commit, 'local');
  });
});

describe('live recording monitor preset updates', () => {
  it('rebuilds the monitor connection without touching the MediaRecorder stream', () => {
    let sourceDisconnects = 0;
    let sourceConnects = 0;
    let previousNodesDisconnected = 0;
    const source = {
      disconnect: () => { sourceDisconnects += 1; },
      connect: () => { sourceConnects += 1; },
    } as unknown as GainNode;
    const previousNode = {
      disconnect: () => { previousNodesDisconnected += 1; },
    } as unknown as AudioNode;
    const capture = new Capture();
    capture.recorder = { state: 'recording' } as unknown as MediaRecorder;
    capture.context = {} as unknown as AudioContext;
    capture.monitorSource = source;
    capture.monitor = {} as unknown as GainNode;
    capture.monitorNodes = [previousNode];
    const bypassedChain = { bypass: true, order: [] } as unknown as Chain;

    assert.equal(capture.updateMonitorChain(bypassedChain), true);
    assert.equal(sourceDisconnects, 1);
    assert.equal(sourceConnects, 1);
    assert.equal(previousNodesDisconnected, 1);
    assert.equal(capture.recorder.state, 'recording');
  });

  it('refuses monitor updates when capture is not active', () => {
    const capture = new Capture();
    assert.equal(capture.updateMonitorChain({ bypass: true, order: [] } as unknown as Chain), false);
  });

  it('can enable and mute processed monitoring while capture is active', () => {
    const levels: number[] = [];
    const capture = new Capture();
    capture.context = { currentTime: 12 } as unknown as AudioContext;
    capture.monitor = { gain: { setTargetAtTime: (value: number) => levels.push(value) } } as unknown as GainNode;

    assert.equal(capture.setMonitoring(true), true);
    assert.equal(capture.setMonitoring(false), true);
    assert.deepEqual(levels, [1, 0]);
  });
});
