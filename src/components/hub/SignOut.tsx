"use client";

import { send } from "@/components/quotes/api";
import { smallButton } from "@/components/quotes/parts";

/** Training levels can't open the quote tool, so they sign out from here. */
export function SignOut() {
  return <button type="button" className={smallButton} onClick={async () => { await send({ do: "signout" }).catch(() => {}); location.reload(); }}>Sign out</button>;
}
