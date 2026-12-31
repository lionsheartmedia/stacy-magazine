"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { CONTACT_COPY, ISSUE_META, MASTHEAD } from "@/lib/issue";
import { LipstickKiss } from "./LipstickKiss";

gsap.registerPlugin(CustomEase);

let easesRegistered = false;
function ensureEraEases() {
  if (easesRegistered) return;
  CustomEase.create("eraOut", "0.25,1,0.5,1");
  CustomEase.create("eraIn", "0.5,0,0.75,0");
  easesRegistered = true;
}

interface EnvelopeModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Hand-coded recreation of the era-publish.vercel.app/apartments Book-a-Call
 * 3D dropping stationery envelope modal:
 * - transformPerspective: 1000
 * - Open:  from { scale: 0, rotateX: -90, yPercent: -100, rotate: -25 }
 *          to   { scale: 1, rotateX: 0, yPercent: 0, rotate: 0 }, duration: 1.2s, ease: eraOut (0.25,1,0.5,1)
 * - Close: to   { scale: 1, rotateX: 90, yPercent: 200, rotate: 25 }, duration: 0.8s, ease: eraIn (0.5,0,0.75,0)
 */
export function EnvelopeModal({ open, onClose }: EnvelopeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const kissRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Open & close animations matching era-publish exact timings and transforms
  useEffect(() => {
    ensureEraEases();
    const modalEl = modalRef.current;
    const overlayEl = overlayRef.current;
    const cardEl = containerRef.current;
    const kissEl = kissRef.current;
    if (!modalEl || !overlayEl || !cardEl) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (open) {
      setMounted(true);
      gsap.set([modalEl, overlayEl], { display: "flex" });
      gsap.set(cardEl, { transformPerspective: 1000 });

      if (prefersReduced) {
        gsap.set(cardEl, { scale: 1, rotateX: 0, yPercent: 0, rotate: 0, opacity: 1 });
        gsap.set(overlayEl, { opacity: 1 });
        if (kissEl) gsap.set(kissEl, { scale: 1, opacity: 0.95 });
        return;
      }

      gsap.fromTo(
        cardEl,
        { scale: 0, rotateX: -90, yPercent: -100, rotate: -25 },
        {
          scale: 1,
          rotateX: 0,
          yPercent: 0,
          rotate: 0,
          duration: 1.2,
          ease: "eraOut",
          overwrite: true,
        }
      );

      gsap.fromTo(
        overlayEl,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.2,
          ease: "eraOut",
          overwrite: true,
        }
      );

      if (kissEl) {
        gsap.fromTo(
          kissEl,
          { scale: 1.22, rotate: -14, opacity: 0 },
          {
            scale: 1,
            rotate: -8,
            opacity: 0.96,
            duration: 0.55,
            delay: 0.58,
            ease: "eraOut",
            overwrite: true,
          }
        );
      }
    } else if (mounted) {
      if (prefersReduced) {
        gsap.set([modalEl, overlayEl], { display: "none" });
        setMounted(false);
        return;
      }

      gsap.to(cardEl, {
        scale: 1,
        rotateX: 90,
        yPercent: 200,
        rotate: 25,
        duration: 0.8,
        ease: "eraIn",
        overwrite: true,
        onComplete: () => {
          gsap.set([modalEl, overlayEl], { display: "none" });
          setMounted(false);
          setSubmitted(false);
        },
      });

      gsap.to(overlayEl, {
        opacity: 0,
        duration: 0.8,
        ease: "eraIn",
        overwrite: true,
      });
    }
  }, [open, mounted]);

  // Escape key handler
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${MASTHEAD} Magazine Inquiry — ${name || "Reader"}`);
    const body = encodeURIComponent(
      `From: ${name}
Email: ${email}

${message}`
    );
    window.location.href = `mailto:${ISSUE_META.contactEmail}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label="Contact envelope"
      data-modal-cta="contact-envelope"
      style={{ display: "none" }}
      className="fixed inset-0 z-50 items-center justify-center p-4 sm:p-8"
    >
      {/* Backdrop overlay */}
      <div
        ref={overlayRef}
        onClick={onClose}
        style={{ display: "none" }}
        className="absolute inset-0 bg-black/62"
        aria-hidden="true"
      />

      {/* Dropping 2:1 stationery envelope card */}
      <div
        ref={containerRef}
        data-modal-container=""
        className="envelope-flap-lines relative z-10 w-full max-w-[1080px] overflow-hidden bg-[var(--surface-envelope)] text-[var(--ink-primary)] shadow-[var(--shadow-envelope)] md:aspect-[2/1]"
      >
        {/* Subtle envelope inner border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 border border-[var(--rule-hairline)] sm:inset-4"
        />

        {/* Circular close button (top-right, matching era-publish) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close contact envelope"
          className="absolute top-5 right-5 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--ink-primary)]/35 bg-transparent text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--ink-primary)] hover:text-[var(--surface-envelope)] sm:top-7 sm:right-7"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Three-column postcard/envelope interior */}
        <div className="relative z-10 grid h-full grid-cols-1 gap-8 p-8 sm:p-12 md:grid-cols-[1fr_auto_1.15fr] md:gap-10 md:p-14">
          {/* Left column: tilted script title bleeding top-left + editorial note bottom-left */}
          <div className="flex flex-col justify-between gap-6">
            <div className="-mt-4 -ml-3 -rotate-12 self-start sm:-mt-6 sm:-ml-6">
              <h2 className="font-script text-[52px] leading-[0.95] text-[var(--ink-primary)] sm:text-[68px] lg:text-[78px]">
                {CONTACT_COPY.envelopeScript}
              </h2>
            </div>

            <div className="max-w-[260px] space-y-3">
              <p className="font-display text-[18px] tracking-[0.14em] uppercase text-[var(--ink-primary)]">
                {MASTHEAD} · {ISSUE_META.year}
              </p>
              <p className="text-[16px] leading-[1.5] text-[var(--ink-secondary)]">
                {CONTACT_COPY.envelopeNote}
              </p>
            </div>
          </div>

          {/* Center column: vertical divider + realistic crimson lipstick kiss seal */}
          <div className="flex flex-row items-center justify-center gap-4 md:flex-col md:gap-5">
            <div className="h-px flex-1 bg-[var(--rule-hairline)] md:h-auto md:w-px" />
            <div
              ref={kissRef}
              className="relative flex flex-col items-center justify-center py-1"
            >
              <LipstickKiss className="h-[74px] w-[114px] drop-shadow-[0_2px_4px_rgba(122,14,23,0.16)] sm:h-[86px] sm:w-[132px]" />
              <span className="mt-1 font-display text-[16px] tracking-[0.22em] uppercase text-[var(--seal-crimson-deep)]">
                {MASTHEAD}
              </span>
            </div>
            <div className="h-px flex-1 bg-[var(--rule-hairline)] md:h-auto md:w-px" />
          </div>

          {/* Right column: crisp stationery form */}
          <div className="flex flex-col justify-center">
            {submitted ? (
              <div className="space-y-4 py-6">
                <p className="font-script text-[44px] leading-none text-[var(--seal-crimson)]">
                  Sealed &amp; Ready
                </p>
                <p className="text-[18px] leading-[1.6] text-[var(--ink-secondary)]">
                  Your mail client has been opened with your note addressed to{" "}
                  <span className="font-medium text-[var(--ink-primary)]">
                    {ISSUE_META.contactEmail}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 inline-flex cursor-pointer items-center rounded-full border border-[var(--ink-primary)] px-6 py-2.5 text-[16px] font-medium tracking-[0.12em] uppercase text-[var(--ink-primary)] transition-colors hover:bg-[var(--ink-primary)] hover:text-[var(--surface-envelope)]"
                >
                  Write Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-5">
                <div className="space-y-5">
                  <label className="block border-b border-[var(--rule-hairline)] pb-2 transition-colors focus-within:border-[var(--ink-primary)]">
                    <span className="block text-[16px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                      Name:
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full bg-transparent text-[18px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
                    />
                  </label>

                  <label className="block border-b border-[var(--rule-hairline)] pb-2 transition-colors focus-within:border-[var(--ink-primary)]">
                    <span className="block text-[16px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                      Email:
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="mt-1 w-full bg-transparent text-[18px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
                    />
                  </label>

                  <label className="block border-b border-[var(--rule-hairline)] pb-2 transition-colors focus-within:border-[var(--ink-primary)]">
                    <span className="block text-[16px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                      Message:
                    </span>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Bookings, press, or private inquiries..."
                      className="mt-1 w-full resize-none bg-transparent text-[18px] leading-[1.5] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-[16px] text-[var(--ink-muted)]">
                    Direct via {ISSUE_META.contactEmail}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[var(--ink-primary)] px-7 py-2.5 text-[16px] font-medium tracking-[0.16em] uppercase text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--ink-primary)] hover:text-[var(--surface-envelope)]"
                  >
                    Send Note
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
