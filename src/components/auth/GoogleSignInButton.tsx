"use client";

import { CustomerRole } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, cfg: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function GoogleSignInButton({
  callbackUrl,
  customerRole,
}: {
  callbackUrl?: string;
  customerRole?: CustomerRole;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;

    const scriptId = "google-gsi";
    const existing = document.getElementById(scriptId);
    const onCredential = async (response: { credential: string }) => {
      setError(null);
      try {
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            credential: response.credential,
            ...(customerRole ? { customerRole } : {}),
            ...(callbackUrl ? { callbackUrl } : {}),
          }),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          setError(json?.error?.message ?? "Google sign-in failed.");
          return;
        }
        router.push(json.data.redirectTo ?? "/account");
        router.refresh();
      } catch {
        setError("Network error during Google sign-in.");
      }
    };

    const init = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: onCredential,
        ux_mode: "popup",
      });
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
        window.google?.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          width: 320,
          text: "continue_with",
        });
      }
    };

    if (existing) {
      init();
      return;
    }
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = init;
    document.body.appendChild(script);
  }, [callbackUrl, clientId, customerRole, router]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="flex justify-center" />
      {error && (
        <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}