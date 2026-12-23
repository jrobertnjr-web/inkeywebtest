// Renders the legal copy: blocks separated by a blank line, each starting with its heading.
export function LegalText({ text }: { text: string }) {
  const [updated, ...blocks] = text.split("\n\n");

  return (
    <div className="mt-4 max-w-2xl">
      <p className="text-sm text-muted">{updated}</p>
      {blocks.map((block) => {
        const [heading, ...body] = block.split("\n");
        return (
          <section key={heading} className="mt-8 border-t border-border pt-6">
            <h2 className="text-base font-medium text-foreground">{heading}</h2>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">{body.join("\n")}</p>
          </section>
        );
      })}
    </div>
  );
}
