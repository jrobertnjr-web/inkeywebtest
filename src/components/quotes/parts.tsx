import { ReactNode } from "react";

export const inputClass =
  "w-full min-h-12 rounded-sm border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted focus-visible:border-primary focus-visible:outline-none";
export const smallButton =
  "min-h-11 rounded-sm border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-primary disabled:opacity-50";

export function Choices<T extends string>({ legend, name, options, value, onChange, note, disabled }: {
  legend: string; name: string; options: readonly (readonly [T, string])[]; value: T; onChange: (value: T) => void; note?: string; disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-60">
      <legend className="mb-3 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className="grow cursor-pointer">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="peer sr-only" />
            <span className="flex min-h-12 items-center justify-center rounded-sm border border-border px-4 text-center transition-colors hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {label}
            </span>
          </label>
        ))}
      </div>
      {note && <Note>{note}</Note>}
    </fieldset>
  );
}

export const Note = ({ children, live }: { children: ReactNode; live?: boolean }) => (
  <p role={live ? "status" : undefined} className="mt-2 text-sm text-muted">{children}</p>
);

export function Field({ label, note, before, after, className = "", ...props }: { label: string; note?: string; before?: string; after?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-3 block text-sm font-medium">{label}</span>
      <span className="relative block">
        {before && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">{before}</span>}
        <input type="text" {...props} className={`${inputClass} ${before ? "pl-8" : ""} ${after ? "pr-9" : ""} ${className}`} />
        {after && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">{after}</span>}
      </span>
      {note && <span className="mt-2 block text-sm text-muted">{note}</span>}
    </label>
  );
}

export function Switch({ label, note, checked, onChange }: { label: string; note: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer gap-3 py-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[#9fb4d8]" />
      <span>
        {label}
        <span className="block text-sm text-muted">{note}</span>
      </span>
    </label>
  );
}

export function Panel({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="border-t border-border">
      <summary className="cursor-pointer py-5 text-lg">{title}</summary>
      <div className="pb-8">{children}</div>
    </details>
  );
}
