import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SkylcnProvider } from '../lib/provider.js';
import { Dialog, DialogContent, DialogTitle } from './dialog.js';
import { Drawer, DrawerContent, DrawerTitle } from './drawer.js';

type Captures = Pick<ComponentProps<'div'>, 'onClickCapture' | 'onSubmitCapture'>;
type Part = (props: { open: boolean; children: ReactNode } & Captures) => ReactNode;

const parts: [string, Part][] = [
  [
    'Dialog',
    ({ open, children, ...captures }) => (
      <Dialog open={open}>
        <DialogContent {...captures}>
          <DialogTitle>Toplantı ekle</DialogTitle>
          {children}
        </DialogContent>
      </Dialog>
    ),
  ],
  [
    'Drawer',
    ({ open, children, ...captures }) => (
      <Drawer open={open}>
        <DrawerContent {...captures}>
          <DrawerTitle>Toplantı ekle</DrawerTitle>
          {children}
        </DrawerContent>
      </Drawer>
    ),
  ],
];

describe.each(parts)('A form in a %s that closes once it is sent', (_, Part) => {
  // jsdom animates nothing, so the popup would be gone at once: here its closing never ends
  beforeEach(() => {
    Element.prototype.getAnimations = function getAnimations() {
      const finished = new Promise(() => undefined);
      return this.hasAttribute('data-ending-style') ? [{ finished } as unknown as Animation] : [];
    };
  });
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it.each([
    ['', false],
    [', under a page’s own capture handlers too', true],
  ])('is sent once, however often it is pressed as it closes%s', async (_, own) => {
    const sent = vi.fn();
    const onClickCapture = vi.fn();
    const onSubmitCapture = vi.fn();
    function Host() {
      const [open, setOpen] = useState(true);
      return (
        <SkylcnProvider locale="tr">
          <Part open={open} {...(own ? { onClickCapture, onSubmitCapture } : {})}>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sent();
                setOpen(false);
              }}
            >
              <button type="submit">Kaydet</button>
            </form>
          </Part>
        </SkylcnProvider>
      );
    }
    render(<Host />);
    const save = await screen.findByRole('button', { name: 'Kaydet' });
    fireEvent.click(save);
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveAttribute('data-ending-style'));
    // Enter on the button, then in a field of a form without one
    fireEvent.click(save);
    fireEvent.submit(save.closest('form')!);
    expect(sent).toHaveBeenCalledTimes(1);
    // The page heard the press that sent it, and none after
    expect(onClickCapture).toHaveBeenCalledTimes(own ? 1 : 0);
    expect(onSubmitCapture).toHaveBeenCalledTimes(own ? 1 : 0);
  });
});
