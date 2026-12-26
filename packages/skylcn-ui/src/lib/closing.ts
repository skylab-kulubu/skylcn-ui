import type { SyntheticEvent } from 'react';

type Handler<E> = ((event: E) => void) | undefined;

/**
 * For a popup that holds a form. It stays on screen, with the keyboard in it, while it moves out:
 * a second press or Enter in that time would send the form again, so nothing in it answers then.
 * The page's own capture handlers run while the popup is open.
 */
export function closingGuard<
  C extends SyntheticEvent<HTMLElement>,
  S extends SyntheticEvent<HTMLElement>,
>(props: { onClickCapture?: Handler<C>; onSubmitCapture?: Handler<S> }) {
  const hold =
    <E extends SyntheticEvent<HTMLElement>>(own: Handler<E>) =>
    (event: E) => {
      if (!event.currentTarget.hasAttribute('data-closed')) {
        own?.(event);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    };
  return {
    onClickCapture: hold(props.onClickCapture),
    onSubmitCapture: hold(props.onSubmitCapture),
  };
}
