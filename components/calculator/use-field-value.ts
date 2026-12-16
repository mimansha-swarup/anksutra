import { useCallback, useSyncExternalStore, type RefObject } from "react";

const subscribe = () => () => {};
/** False on the server and while hydrating, then true. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

/**
 * What an input holds right now, read from the input itself. People can type before
 * JavaScript loads, and browsers restore fields on Back, without React seeing a change event.
 */
export function useFieldValue(ref: RefObject<HTMLInputElement | null>, initial: string): string {
  const subscribeToInput = useCallback(
    (onChange: () => void) => {
      const input = ref.current;
      input?.addEventListener("input", onChange);
      window.addEventListener("pageshow", onChange);
      return () => {
        input?.removeEventListener("input", onChange);
        window.removeEventListener("pageshow", onChange);
      };
    },
    [ref],
  );
  return useSyncExternalStore(
    subscribeToInput,
    () => ref.current?.value ?? initial,
    () => initial,
  );
}
