import { useCallback, useRef, useState } from "react";

export function usePendingAction(action) {
  const [isPending, setIsPending] = useState(false);
  const inFlightRef = useRef(false);

  const run = useCallback(
    async (...args) => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      setIsPending(true);
      try {
        return await action(...args);
      } finally {
        inFlightRef.current = false;
        setIsPending(false);
      }
    },
    [action],
  );

  return [isPending, run];
}
