"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    adsbygoogle?: { push(options: Record<string, never>): unknown };
  }
}

const SCRIPT_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1801171681307308";

let scriptFailed = false;
const listeners = new Set<(failed: boolean) => void>();

function loadScript() {
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
    return;
  }

  const script = document.createElement("script");

  script.src = SCRIPT_SRC;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.onerror = () => {
    scriptFailed = true;
    for (const listener of listeners) {
      listener(true);
    }
  };
  document.head.appendChild(script);
}

export function useAdSlot() {
  const [failed, setFailed] = useState(false);
  const queued = useRef(false);

  useEffect(() => {
    if (scriptFailed) {
      setFailed(true);
      return;
    }

    if (!queued.current) {
      loadScript();

      try {
        window.adsbygoogle ??= [];
        window.adsbygoogle.push({});
        queued.current = true;
      } catch {
        setFailed(true);
        return;
      }
    }

    listeners.add(setFailed);

    return () => {
      listeners.delete(setFailed);
    };
  }, []);

  return { failed };
}
