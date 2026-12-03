// @vitest-environment node
import { describe, expect, it } from 'vitest';

describe('SSR', () => {
  it('imports and constructs in Node without touching window/document', async () => {
    expect(typeof (globalThis as { document?: unknown }).document).toBe('undefined');
    const { LithaCoffeeLoader } = await import('../src/index');
    const l = new LithaCoffeeLoader();
    l.show();
    l.setProgress(50);
    await l.complete();
    await l.hide();
    LithaCoffeeLoader.define();
    expect(l.state).toBe('idle');
    l.destroy();
  });
});
