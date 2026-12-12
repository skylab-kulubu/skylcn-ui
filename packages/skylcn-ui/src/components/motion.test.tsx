import { render, waitFor } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'motion/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Collapse } from './motion.js';

describe('Collapse', () => {
  beforeEach(() => {
    // Motion restores the scroll position after measuring height. jsdom has no scrolling.
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    delete document.documentElement.dataset.motion;
  });

  function panel(open: boolean, onSettle: (open: boolean) => void) {
    return (
      <LazyMotion features={domAnimation}>
        <Collapse open={open} onSettle={onSettle}>
          <button>Seç</button>
        </Collapse>
      </LazyMotion>
    );
  }

  it('keeps focus rings and menus visible from the first render when already open', () => {
    const onSettle = vi.fn();
    const content = panel(true, onSettle);
    const { container } = render(content);
    expect(container.querySelector('[data-slot="collapse"]')).toHaveStyle({ overflow: 'visible' });
    expect(onSettle).not.toHaveBeenCalled();
    expect(renderToString(content)).toContain('overflow:visible');
  });

  it('clips the content while opening and closing from a closed start', async () => {
    const onSettle = vi.fn();
    const { container, rerender } = render(panel(false, onSettle));
    expect(container).toBeEmptyDOMElement();
    rerender(panel(true, onSettle));
    const content = container.querySelector('[data-slot="collapse"]');
    expect(content).toHaveStyle({ overflow: 'hidden' });
    await waitFor(() => expect(content).toHaveStyle({ overflow: 'visible' }));
    expect(onSettle).toHaveBeenLastCalledWith(true);
    rerender(panel(false, onSettle));
    await waitFor(() => expect(content).toHaveStyle({ overflow: 'hidden' }));
    await waitFor(() => expect(container).toBeEmptyDOMElement());
    expect(onSettle.mock.calls).toEqual([[true], [false]]);
  });

  it.each(['full', 'reduced'])('can reopen while closing with %s motion', async (motion) => {
    if (motion === 'reduced') document.documentElement.dataset.motion = 'reduced';
    const onSettle = vi.fn();
    const { container, rerender } = render(panel(true, onSettle));
    const content = container.querySelector('[data-slot="collapse"]');
    rerender(panel(false, onSettle));
    await waitFor(() => expect(content).toHaveStyle({ overflow: 'hidden' }));
    rerender(panel(true, onSettle));
    await waitFor(() => expect(content).toHaveStyle({ overflow: 'visible' }));
    expect(content).toBeInTheDocument();
    expect(onSettle.mock.calls).toEqual([[true]]);
  });
});
