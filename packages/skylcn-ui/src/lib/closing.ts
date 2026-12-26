import type { SyntheticEvent } from 'react';

const hold = (event: SyntheticEvent<HTMLElement>) => {
  if (!event.currentTarget.hasAttribute('data-closed')) return;
  event.preventDefault();
  event.stopPropagation();
};

/**
 * For a popup that holds a form. It stays on screen, with the keyboard in it, while it moves out:
 * a second press or Enter in that time would send the form again, so nothing in it answers then.
 */
export const closingGuard = { onClickCapture: hold, onSubmitCapture: hold };
