/** Turns **words** into bold. Everything else stays plain text. */
export const rich = (text: string) => text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-medium text-foreground">{part}</strong> : part));
