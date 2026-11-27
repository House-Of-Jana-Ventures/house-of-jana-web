"use client";

import { CheckCircle2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useActionState, useEffect, useId, useState } from "react";
import { sendContact, type ContactState } from "@/app/actions/contact";
import { markSent } from "@/components/contact/contact-context";
import { site } from "@/content/site";
import type { ContactField } from "@/lib/contact-rules";
import { rfqMessage } from "@/lib/rfq";
import { cn } from "@/lib/utils";

/** The choices of the Figma design's quote form. */
export const quoteChoices = {
  textures: ["Straight", "Wavy", "Curly", "Raw (as collected)", "Bleached / coloured"],
  lengths: ["Up to 16 in", "18–24 in", "26 in and longer", "Mixed lengths"],
  quantities: ["Samples (a few pieces)", "10–50 pieces", "50–250 pieces", "250+ pieces"],
};

const LABEL = "mb-2 block text-xs text-jh-navy";
const STEP = "eyebrow mb-3 block";

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "h-[37px] rounded-[3px] border px-3 text-[0.6875rem] transition-colors focus-visible:outline-2 focus-visible:outline-jh-bright",
        on ? "border-jh-navy bg-jh-navy text-white" : "border-jh-field bg-white text-jh-navy hover:bg-jh-light",
      )}
    >
      {children}
    </button>
  );
}

/**
 * "Tell us what you need." (the Figma design's wholesale enquiry): textures,
 * lengths and quantity as choices, then the buyer's details. Sent like the
 * contact form (same checks, same inbox), with the choices written into the
 * message.
 */
export function BulkQuote() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  // Kept outside the form, so they survive the form being redrawn after an answer.
  const [textures, setTextures] = useState<string[]>([]);
  const [lengths, setLengths] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [destination, setDestination] = useState("");
  const [notes, setNotes] = useState("");
  const pathname = usePathname();
  const id = useId();

  useEffect(() => {
    if (state.status === "sent") markSent();
  }, [state.status]);

  const errors = state.status === "invalid" ? state.errors : {};
  const values = state.status === "invalid" || state.status === "error" ? state.values : null;
  const error = (field: ContactField) =>
    errors[field] ? (
      <p id={`${id}-${field}-error`} className="mt-1 text-xs text-destructive">
        {errors[field]}
      </p>
    ) : null;
  const described = (field: ContactField) => (errors[field] ? { "aria-invalid": true, "aria-describedby": `${id}-${field}-error` } : {});

  const submit = (form: FormData) => {
    form.set("message", rfqMessage({ textures, lengths, quantity, destination, notes }));
    action(form);
  };

  return (
    <section id="quick-rfq" aria-labelledby="rfq-heading" className="scroll-mt-32 bg-jh-light px-6 py-8 sm:px-9">
      <h2 id="rfq-heading" className="text-[2.0625rem] text-jh-navy">
        Tell us what you need.
      </h2>
      <p className="mt-3 text-[0.8125rem] text-jh-ink">Choose your specifications. We’ll take it from here.</p>

      {state.status === "sent" ? (
        <div role="status" className="mt-10 flex flex-col items-start gap-3 bg-white p-8">
          <CheckCircle2 aria-hidden className="size-10 text-jh-deep" strokeWidth={1.5} />
          <p className="font-heading text-2xl text-jh-navy">Thank you!</p>
          <p className="max-w-sm text-sm text-jh-ink">
            Your quote request has reached our trade desk. We&apos;ll reply within 2 hours with your quote.
          </p>
        </div>
      ) : (
        // A fresh form for each answer from the server (React resets a form after its
        // action), starting from what was typed and its problems.
        <form
          key={state.status === "idle" ? "new" : JSON.stringify(state)}
          action={submit}
          noValidate
          className="mt-10 flex flex-col"
        >
          <input type="hidden" name="page" value={`${pathname}#quick-rfq`} />
          <div hidden>
            <input type="text" name="jh_trap" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          <fieldset>
            <legend className={STEP}>01 / Textures</legend>
            <div className="flex flex-wrap gap-2.5">
              {quoteChoices.textures.map((texture) => {
                const on = textures.includes(texture);
                return (
                  <Chip key={texture} on={on} onClick={() => setTextures((t) => (on ? t.filter((x) => x !== texture) : [...t, texture]))}>
                    {texture}
                  </Chip>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="mt-8">
            <legend className={STEP}>02 / Lengths</legend>
            <div className="flex flex-wrap gap-2.5">
              {quoteChoices.lengths.map((length) => (
                <Chip key={length} on={lengths === length} onClick={() => setLengths((l) => (l === length ? "" : length))}>
                  {length}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-8">
            <legend className={STEP}>03 / Quantity</legend>
            <div className="flex flex-wrap gap-2.5">
              {quoteChoices.quantities.map((q) => (
                <Chip key={q} on={quantity === q} onClick={() => setQuantity((x) => (x === q ? "" : q))}>
                  {q}
                </Chip>
              ))}
            </div>
          </fieldset>

          <div className="mt-10 grid gap-x-6 gap-y-6 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-name`} className={LABEL}>
                Your name
              </label>
              <input id={`${id}-name`} name="name" autoComplete="name" required placeholder="Full name" defaultValue={values?.name} className="field" {...described("name")} />
              {error("name")}
            </div>
            <div>
              <label htmlFor={`${id}-company`} className={LABEL}>
                Company / salon
              </label>
              <input id={`${id}-company`} name="company" autoComplete="organization" required placeholder="Business name" defaultValue={values?.company} className="field" {...described("company")} />
              {error("company")}
            </div>
            <div>
              <label htmlFor={`${id}-email`} className={LABEL}>
                Email
              </label>
              <input id={`${id}-email`} name="email" type="email" autoComplete="email" required placeholder="you@company.com" defaultValue={values?.email} className="field" {...described("email")} />
              {error("email")}
            </div>
            <div>
              <label htmlFor={`${id}-phone`} className={LABEL}>
                Phone / WhatsApp
              </label>
              <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" required placeholder="Include country code" defaultValue={values?.phone} className="field" {...described("phone")} />
              {error("phone")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${id}-destination`} className={LABEL}>
                Deliver to (city, country)
              </label>
              <input
                id={`${id}-destination`}
                name="destination"
                autoComplete="address-level2"
                placeholder="City, country"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                maxLength={200}
                className="field"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${id}-notes`} className={LABEL}>
                Anything else?
              </label>
              <textarea
                id={`${id}-notes`}
                name="notes"
                rows={3}
                placeholder="Colours, bleaching, private labels…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={2500}
                className="field h-[90px] resize-y py-3"
              />
              {error("message")}
            </div>
          </div>

          {state.status === "error" ? (
            <p role="alert" className="mt-6 bg-destructive/10 p-3 text-sm text-destructive">
              {state.message}
            </p>
          ) : null}

          <button type="submit" disabled={pending} aria-busy={pending} className="btn-navy mt-10 w-full whitespace-pre">
            {pending ? "Sending…" : "Send my quote request  ↗"}
          </button>
          <p className="mt-6 text-xs text-jh-ink">
            Or email{" "}
            <a href={`mailto:${site.email}`} className="hover:underline">
              {site.email}
            </a>
          </p>
        </form>
      )}
    </section>
  );
}
