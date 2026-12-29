/** Sends one action to the server and returns its answer, or throws with a message that's fit to show. */
export async function send<T = { ok: true }>(body: { do: string; [key: string]: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("No connection. Please try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data as T;
}
export const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");
