import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { MAX_PRECACHE_BYTES, buildPrecachePlan, cacheVersion, renderServiceWorker } from '../build/offlinePlugin';

// Offline acceptance tests. They cover the build plan and run the real worker template against a
// fake cache. A real browser (install, airplane mode, update prompt) is still a manual check.

const template = fs.readFileSync(path.resolve(process.cwd(), 'build/sw.template.js'), 'utf8');
const ORIGIN = 'https://cam.test';
const CACHE = 'cam-studio-precache-testversion';

function makeBuild(files: Record<string, string | Buffer>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cam-offline-'));
  for (const [rel, body] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
  }
  return dir;
}

type Listener = (event: Record<string, unknown>) => unknown;

class TestRequest extends Request {
  constructor(input: string | Request, init?: RequestInit) {
    super(typeof input === 'string' ? new URL(input, ORIGIN).href : input, init);
  }
}

function fakeRequest(url: string, init: { method?: string; mode?: string } = {}): Request {
  return { url: new URL(url, ORIGIN).href, method: init.method ?? 'GET', mode: init.mode ?? 'no-cors' } as unknown as Request;
}

function createWorker(urls: string[], network: (request: Request) => Promise<Response>) {
  const stores = new Map<string, Map<string, Response>>();
  const listeners: Record<string, Listener> = {};
  const state = { skipWaiting: false, claimed: false };
  const keyOf = (input: string | Request): string => new URL(typeof input === 'string' ? input : input.url, ORIGIN).pathname;

  const caches = {
    async open(name: string) {
      let store = stores.get(name);
      if (!store) { store = new Map(); stores.set(name, store); }
      const target = store;
      return {
        async put(key: string | Request, response: Response) { target.set(keyOf(key), response); },
        // A real Cache hands back a fresh copy each time, so a body can be read on every lookup.
        async match(key: string | Request) { return target.get(keyOf(key))?.clone(); },
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name: string) { return stores.delete(name); },
  };
  const self = {
    location: { origin: ORIGIN },
    clients: { claim: async () => { state.claimed = true; } },
    skipWaiting: () => { state.skipWaiting = true; },
    addEventListener: (type: string, listener: Listener) => { listeners[type] = listener; },
  };

  vm.runInNewContext(renderServiceWorker(template, urls, 'testversion'), {
    self, caches, fetch: network, Request: TestRequest, Response, URL, Promise,
  });

  const lifecycle = async (type: 'install' | 'activate') => {
    let pending: Promise<unknown> = Promise.resolve();
    await listeners[type]({ waitUntil: (promise: Promise<unknown>) => { pending = promise; } });
    await pending;
  };
  const request = async (req: Request): Promise<Response | undefined> => {
    let answer: Promise<Response> | undefined;
    await listeners.fetch({ request: req, respondWith: (value: Response | Promise<Response>) => { answer = Promise.resolve(value); } });
    return answer;
  };
  const message = (data: unknown) => listeners.message({ data });
  return { stores, state, lifecycle, request, message };
}

const okNetwork = (bodies: Record<string, string>) => async (req: Request) => {
  const body = bodies[new URL(req.url, ORIGIN).pathname];
  return body === undefined ? new Response('missing', { status: 404 }) : new Response(body, { status: 200 });
};
const offlineNetwork = async (): Promise<Response> => { throw new Error('offline'); };

const URLS = ['/', '/assets/app.js', '/favicon.svg'];
const BODIES = { '/': 'shell', '/assets/app.js': 'app code', '/favicon.svg': '<svg/>' };

describe('offline build plan', () => {
  it('lists built files, stores index.html once as "/", and leaves out maps, headers and the worker', () => {
    const dir = makeBuild({
      'index.html': '<html></html>', 'sw.js': 'old', '_headers': '/*', 'favicon.svg': '<svg/>',
      'manifest.webmanifest': '{}', 'assets/app-abc.js': 'code', 'assets/app-abc.js.map': '{}',
    });
    const urls = buildPrecachePlan(dir).entries.map(entry => entry.url);
    assert.deepEqual(urls, ['/', '/assets/app-abc.js', '/favicon.svg', '/manifest.webmanifest']);
  });

  it('reports files that are too large instead of caching them', () => {
    const dir = makeBuild({ 'index.html': 'x', 'big.bin': Buffer.alloc(MAX_PRECACHE_BYTES + 1) });
    const plan = buildPrecachePlan(dir);
    assert.deepEqual(plan.entries.map(entry => entry.url), ['/']);
    assert.equal(plan.skipped[0]?.url, '/big.bin');
  });

  it('refuses a build without index.html', () => {
    assert.throws(() => buildPrecachePlan(makeBuild({ 'favicon.svg': '<svg/>' })), /index\.html/);
  });

  it('keeps the version for identical builds and changes it when any file changes', () => {
    const files = { 'index.html': 'a', 'assets/app.js': 'one' };
    const first = cacheVersion(buildPrecachePlan(makeBuild(files)).entries);
    assert.equal(first, cacheVersion(buildPrecachePlan(makeBuild(files)).entries));
    assert.notEqual(first, cacheVersion(buildPrecachePlan(makeBuild({ ...files, 'assets/app.js': 'two' })).entries));
  });

  it('fills both template tokens, produces valid JavaScript and rejects a broken template', () => {
    const code = renderServiceWorker(template, ['/', '/a.js'], 'v1');
    assert.ok(!code.includes('__CAM_'));
    assert.ok(code.includes('cam-studio-precache-'));
    assert.doesNotThrow(() => new vm.Script(code));
    assert.throws(() => renderServiceWorker('no tokens here', ['/'], 'v1'), /token/);
  });
});

describe('offline worker', () => {
  it('installs every listed file into one versioned cache', async () => {
    const worker = createWorker(URLS, okNetwork(BODIES));
    await worker.lifecycle('install');
    assert.deepEqual([...(worker.stores.get(CACHE)?.keys() ?? [])].sort(), [...URLS].sort());
  });

  it('fails the whole install if one file cannot be downloaded', async () => {
    const worker = createWorker(URLS, okNetwork({ '/': 'shell', '/favicon.svg': '<svg/>' }));
    await assert.rejects(worker.lifecycle('install'), /Could not cache \/assets\/app\.js/);
  });

  it('stores a clean copy when the host answers through a redirect', async () => {
    const worker = createWorker(URLS, async (req: Request) => {
      const response = new Response('shell', { status: 200 });
      Object.defineProperty(response, 'redirected', { value: new URL(req.url).pathname === '/' });
      return response;
    });
    await worker.lifecycle('install');
    const stored = worker.stores.get(CACHE)?.get('/');
    assert.equal(stored?.redirected, false);
    assert.equal(await stored?.text(), 'shell');
  });

  it('opens every page offline by answering navigations with the cached app shell', async () => {
    const online = createWorker(URLS, okNetwork(BODIES));
    await online.lifecycle('install');
    // Same worker, network now gone: reuse its stores through a fresh fake with the network cut.
    const worker = createWorker(URLS, offlineNetwork);
    for (const [name, store] of online.stores) worker.stores.set(name, store);
    for (const route of ['/studio', '/record', '/vocals', '/mixer', '/fx', '/library', '/bridge', '/settings', '/anything/else']) {
      const answer = await worker.request(fakeRequest(route, { mode: 'navigate' }));
      assert.equal(await (await answer)?.text(), 'shell', route);
    }
  });

  it('answers built files from the cache offline and ignores query strings', async () => {
    const online = createWorker(URLS, okNetwork(BODIES));
    await online.lifecycle('install');
    const worker = createWorker(URLS, offlineNetwork);
    for (const [name, store] of online.stores) worker.stores.set(name, store);
    assert.equal(await (await worker.request(fakeRequest('/assets/app.js?x=1')))?.text(), 'app code');
    assert.equal(await (await worker.request(fakeRequest('/favicon.svg?v=2')))?.text(), '<svg/>');
  });

  it('never touches other origins, non-GET requests or uncached files', async () => {
    const worker = createWorker(URLS, okNetwork(BODIES));
    await worker.lifecycle('install');
    assert.equal(await worker.request(fakeRequest('https://abc.supabase.co/rest/v1/x')), undefined);
    assert.equal(await worker.request(fakeRequest('/assets/app.js', { method: 'POST' })), undefined);
    assert.equal(await worker.request(fakeRequest('/not-in-build.json')), undefined);
  });

  it('removes older CAM Studio caches on activate and keeps unrelated ones', async () => {
    const worker = createWorker(URLS, okNetwork(BODIES));
    worker.stores.set('cam-studio-precache-old', new Map());
    worker.stores.set('someone-elses-cache', new Map());
    await worker.lifecycle('install');
    await worker.lifecycle('activate');
    assert.deepEqual([...worker.stores.keys()].sort(), [CACHE, 'someone-elses-cache'].sort());
    assert.equal(worker.state.claimed, true);
  });

  it('waits for the page before taking over, and only for the SKIP_WAITING message', async () => {
    const worker = createWorker(URLS, okNetwork(BODIES));
    await worker.lifecycle('install');
    assert.equal(worker.state.skipWaiting, false);
    worker.message({ type: 'SOMETHING_ELSE' });
    worker.message(undefined);
    assert.equal(worker.state.skipWaiting, false);
    worker.message({ type: 'SKIP_WAITING' });
    assert.equal(worker.state.skipWaiting, true);
  });
});
