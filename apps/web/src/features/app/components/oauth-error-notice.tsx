"use client";

import { TriangleAlertIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { oauthErrorMessage } from "@/lib/oauth";

/**
 * When connecting Google or GitHub fails, the provider round-trip lands back on
 * the page with `?error=`. This shows what went wrong and clears it from the URL.
 */
export function OAuthErrorNotice() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const code = params.get("error");
  if (!code) return null;

  const dismiss = () => {
    const rest = new URLSearchParams(params);
    rest.delete("error");
    rest.delete("error_description");
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl border border-danger/30 bg-surface-2 px-4 py-3 text-[13px] text-foreground shadow-lg"
    >
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
      <p className="flex-1">{oauthErrorMessage(code)}</p>
      <button type="button" onClick={dismiss} aria-label="Dismiss" className="rounded-md p-0.5 text-subtle hover:text-foreground">
        <XIcon className="size-4" />
      </button>
    </div>
  );
}
