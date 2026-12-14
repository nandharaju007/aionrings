import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const SCRIPT_ID = "aion-turnstile-script";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export type TurnstileOptions = {
  sitekey: string;
  action: string;
  theme: "light";
  size: "flexible";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("Turnstile could not load"));
    };
    if (!existing) document.head.appendChild(script);
  });
  return scriptPromise;
}

export type TurnstileFieldHandle = {
  reset: () => void;
};

type Props = {
  siteKey: string;
  action: string;
  onTokenChange: (token: string | null) => void;
  onError: (message: string | null) => void;
  className?: string;
};

export const TurnstileField = forwardRef<TurnstileFieldHandle, Props>(function TurnstileField(
  { siteKey, action, onTokenChange, onError, className = "" },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const callbacksRef = useRef({ onTokenChange, onError });
  const [loadFailed, setLoadFailed] = useState(false);
  callbacksRef.current = { onTokenChange, onError };

  useImperativeHandle(ref, () => ({
    reset: () => {
      callbacksRef.current.onTokenChange(null);
      if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current);
    },
  }), []);

  useEffect(() => {
    let cancelled = false;
    setLoadFailed(false);

    loadTurnstile().then(() => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        theme: "light",
        size: "flexible",
        callback: (token) => {
          callbacksRef.current.onTokenChange(token);
          callbacksRef.current.onError(null);
        },
        "expired-callback": () => {
          callbacksRef.current.onTokenChange(null);
          callbacksRef.current.onError("The security check expired. Please verify again.");
        },
        "error-callback": () => {
          callbacksRef.current.onTokenChange(null);
          callbacksRef.current.onError("The security check could not load. Please try again.");
        },
      });
    }).catch(() => {
      if (cancelled) return;
      setLoadFailed(true);
      callbacksRef.current.onTokenChange(null);
      callbacksRef.current.onError("The security check could not load. Check your connection and try again.");
    });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
      // The widget is gone, so any token it issued must not be sent later.
      callbacksRef.current.onTokenChange(null);
    };
  }, [siteKey, action]);

  return (
    <div className={className}>
      <div ref={containerRef} className="min-h-[65px] w-full" data-testid={`turnstile-${action}`} />
      {loadFailed && (
        <button
          type="button"
          className="mt-2 text-[13px] text-primary underline underline-offset-4"
          onClick={() => window.location.reload()}
        >
          Reload the security check
        </button>
      )}
    </div>
  );
});
