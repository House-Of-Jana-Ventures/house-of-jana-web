"use client";

import { Loader2 } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/shop/messages";
import { cn } from "@/lib/utils";

/**
 * A labelled box with the API's message under it, in the Figma design's
 * style (12px label, white field with a pale blue line). Ids are unique per
 * page visit: Next keeps recently visited pages mounted (hidden), and a
 * shared id would tie the label to the hidden box.
 */
export function Field({
  name,
  label,
  state,
  optional,
  hint,
  className,
  ...input
}: ComponentProps<"input"> & {
  name: string;
  label: string;
  state: FormState;
  optional?: boolean;
  hint?: ReactNode;
}) {
  const id = `${useId()}-${name}`;
  const errors = state.errors?.[name];
  const describedBy = [errors ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <label htmlFor={id} className="text-xs text-jh-navy">
        {label}
        {optional ? " (optional)" : null}
      </label>
      <input
        id={id}
        name={name}
        required={!optional}
        defaultValue={state.values?.[name]}
        aria-invalid={errors ? true : undefined}
        aria-describedby={describedBy}
        className="field"
        {...input}
      />
      {hint ? (
        <p id={`${id}-hint`} className="text-[0.6875rem] text-jh-ink">
          {hint}
        </p>
      ) : null}
      {errors ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {errors.join(" ")}
        </p>
      ) : null}
    </div>
  );
}

/** The form's note: an alert for a refusal, a status message otherwise. */
export function FormNote({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok === false ? "alert" : "status"}
      className={cn("px-4 py-3 text-sm", state.ok === false ? "bg-destructive/10 text-destructive" : "bg-jh-light text-jh-navy")}
    >
      {state.message}
    </p>
  );
}

/** The form's main button (navy, as in the design), busy while the form is being sent. */
export function SubmitButton({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={cn("btn-navy h-[50px] w-full", className)}>
      {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
