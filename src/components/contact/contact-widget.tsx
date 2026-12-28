"use client";

import { MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { site } from "@/content/site";
import { popupDelay, shouldPopUp } from "@/lib/contact-popup";
import { cn } from "@/lib/utils";
import { sentThisVisit, useContact } from "./contact-context";
import { ContactForm } from "./contact-form";

/**
 * The round contact button, bottom left of every page, and the small form it
 * opens: a compact panel above the button on the left on computers, a short
 * sheet from the bottom on phones. Any "Contact" link on the site opens the same form, and
 * `?contact` in the address opens it on arrival (old /contact links redirect
 * there).
 *
 * It also opens by itself: a moment after landing on the home page, 15
 * seconds after arriving on any other page, and again 15 seconds
 * after each time it's closed, until a message is sent. It never blocks the
 * page: no dimming, no scroll lock, the page's links and buttons keep
 * working, and clicking the page doesn't close it (only × or Escape do).
 * When the timer opens it, focus stays where the visitor was.
 */
export function ContactWidget() {
  const { open, topic, openedBy, openContact, setOpen } = useContact();
  // A fresh form each time it opens (and after "Thank you").
  const [round, setRound] = useState(0);
  // Until the form has been seen once, the round button breathes gently.
  const [seen, setSeen] = useState(false);
  const params = useSearchParams();

  const pathname = usePathname();
  // The page the visitor landed on (this component lives for the whole visit).
  const landedOn = useRef(pathname);
  // Whether the form has opened at all since the page loaded.
  const openedBefore = useRef(false);

  useEffect(() => {
    if (params.has("contact")) openContact();
  }, [params, openContact]);

  // Whenever the form is closed (and on arrival), open it again after a while:
  // at once on landing on the home page, otherwise 15 seconds.
  useEffect(() => {
    if (open) {
      openedBefore.current = true;
      return;
    }
    const delay = popupDelay({ landedOn: landedOn.current, openedBefore: openedBefore.current });
    const timer = window.setTimeout(() => {
      if (shouldPopUp({ open: false, sent: sentThisVisit() })) openContact(undefined, "timer");
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open, openContact]);

  const byTimer = openedBy === "timer";

  return (
    <>
      <button
        type="button"
        onClick={() => openContact()}
        aria-label="Contact us"
        aria-haspopup="dialog"
        className={cn(
          "group fixed left-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-11 items-center justify-center rounded-full bg-jh-bright text-jh-navy shadow-md shadow-jh-navy/20 ring-2 ring-white/80 transition-all duration-300 hover:scale-105 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-jh-navy active:scale-95 sm:left-6 sm:bottom-6 print:hidden",
          open && "pointer-events-none scale-90 opacity-0",
        )}
      >
        <MessageCircle aria-hidden className="size-5" strokeWidth={2} />
        <span
          aria-hidden
          className="pointer-events-none absolute left-full ml-2.5 hidden rounded-full bg-jh-navy px-3 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 sm:block"
        >
          Contact us
        </span>
        {/* A soft ring that breathes every few seconds, until the form has been seen. */}
        {!seen ? (
          <span
            aria-hidden
            className="absolute inset-0 -z-10 rounded-full bg-jh-bright/50 motion-safe:animate-[jh-breathe_3.2s_ease-out_1.2s_infinite]"
          />
        ) : null}
      </button>

      <Dialog
        open={open}
        modal={false}
        disablePointerDismissal
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setRound((r) => r + 1);
        }}
        onOpenChangeComplete={(isOpen) => {
          if (isOpen) setSeen(true);
        }}
      >
        <DialogContent
          overlay={false}
          showCloseButton={false}
          // Opened by the timer: don't pull focus away from what the visitor is doing.
          // Opened by the visitor: straight into the Name box.
          initialFocus={byTimer ? false : () => document.querySelector<HTMLElement>("[data-contact-form] input[name=name]") ?? true}
          finalFocus={!byTimer}
          className={cn(
            // Phones: a short sheet from the bottom, so the page above stays in view and scrolls.
            "top-auto bottom-0 left-0 max-h-[62dvh] w-full max-w-full translate-x-0 translate-y-0 gap-0 overflow-y-auto overscroll-contain rounded-t-2xl rounded-b-none p-0 shadow-[0_-12px_40px_-12px] shadow-jh-navy/30 ring-0 data-open:slide-in-from-bottom-8 data-open:zoom-in-100",
            // Computers: a small panel on the left, above the round button.
            "sm:top-auto sm:right-auto sm:bottom-20 sm:left-6 sm:max-h-[calc(100dvh-8rem)] sm:w-[23rem] sm:max-w-[calc(100vw-3rem)] sm:rounded-2xl sm:shadow-2xl sm:ring-1 sm:ring-jh-navy/10 sm:data-open:slide-in-from-left-4 sm:data-open:slide-in-from-bottom-0",
            "data-open:duration-300 data-closed:duration-200",
          )}
        >
          {/* A navy band with the title and our email. */}
          <div className="relative bg-jh-navy px-5 pt-4 pb-4 text-white">
            <DialogHeader className="gap-1 pr-10 text-left">
              <DialogTitle className="font-heading text-xl font-medium text-white">Contact us</DialogTitle>
              <DialogDescription className="text-sm leading-snug text-white/80">
                Tell us what you need and we&apos;ll get back to you shortly.
              </DialogDescription>
            </DialogHeader>
            <a
              href={`mailto:${site.email}`}
              className="mt-2 inline-block text-sm font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
            >
              {site.email}
            </a>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <X aria-hidden className="size-4.5" />
            </button>
          </div>
          <div className="px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5">
            <ContactForm key={round} topic={topic} onDone={() => setOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
