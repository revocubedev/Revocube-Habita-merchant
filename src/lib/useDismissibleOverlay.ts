import { useEffect, useState } from 'react';

const modalOpening = 'app:modal-opening';

export function dismissTransientOverlays() {
  document.dispatchEvent(new Event(modalOpening));
}

export function useDismissibleOverlay<T>(closed: T) {
  const [value, setValue] = useState(closed);

  useEffect(() => {
    if (value === closed) return;
    const dismiss = () => setValue(() => closed);
    document.addEventListener(modalOpening, dismiss);
    return () => document.removeEventListener(modalOpening, dismiss);
  }, [closed, value]);

  return [value, setValue] as const;
}
