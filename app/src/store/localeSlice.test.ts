import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadReducer() {
  vi.resetModules();
  const mod = await import('./localeSlice');
  return mod.default;
}

describe('localeSlice', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defaults to zh-CN even when the browser locale is Indonesian', async () => {
    vi.stubGlobal('navigator', { language: 'id-ID' });
    const reducer = await loadReducer();

    expect(reducer(undefined, { type: '@@INIT' }).current).toBe('zh-CN');
  });

  it('defaults to zh-CN even when the browser locale is German', async () => {
    vi.stubGlobal('navigator', { language: 'de-DE' });
    const reducer = await loadReducer();

    expect(reducer(undefined, { type: '@@INIT' }).current).toBe('zh-CN');
  });

  it('defaults to zh-CN for the legacy Indonesian browser locale code too', async () => {
    vi.stubGlobal('navigator', { language: 'in-ID' });
    const reducer = await loadReducer();

    expect(reducer(undefined, { type: '@@INIT' }).current).toBe('zh-CN');
  });
});
