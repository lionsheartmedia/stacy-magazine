"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(SplitText, CustomEase);

let easeReady = false;
function ensureEase() {
  if (easeReady) return;
  // era-publish CustomEase "Ease" = cubic-bezier(0.25, 0.1, 0.25, 1)
  CustomEase.create("eraEase", "0.25,0.1,0.25,1");
  easeReady = true;
}

/**
 * Label roll copied from era-publish initNavItemHover (submit carries hover-nav-item):
 * first label chars: yPercent 0 -> -100, opacity 1 -> 0
 * second label chars: yPercent 100 -> 0, opacity 0 -> 1
 * duration durM 0.55s, ease "Ease", stagger distributed across 2*stagger (0.1375s) by char x-position.
 */
function useEraLabelRoll<T extends HTMLElement>(ref: React.RefObject<T | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureEase();
    const labels = el.querySelectorAll<HTMLElement>("[data-era-label]");
    if (labels.length < 2) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 992px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const a = SplitText.create(labels[0], { type: "words,chars", tag: "span", mask: "words" });
    const b = SplitText.create(labels[1], { type: "words,chars", tag: "span", mask: "words" });
    gsap.set(b.chars, { yPercent: 100, opacity: 0 });

    const byX = (amount: number) => {
      const lefts = b.chars.map((c) => c.getBoundingClientRect().left);
      const min = Math.min(...lefts);
      const span = Math.max(...lefts) - min || 1;
      return (i: number) => ((lefts[i] - min) / span) * amount;
    };

    const enter = () => {
      const st = byX(0.1375);
      gsap.fromTo(a.chars, { opacity: 1, yPercent: 0 }, { opacity: 0, yPercent: -100, duration: 0.55, ease: "eraEase", stagger: st, overwrite: true, force3D: true });
      gsap.fromTo(b.chars, { yPercent: 100, opacity: 0 }, { opacity: 1, yPercent: 0, duration: 0.55, ease: "eraEase", stagger: st, overwrite: true, force3D: true });
    };
    const leave = () => {
      const st = byX(0.1375);
      gsap.to(a.chars, { opacity: 1, yPercent: 0, duration: 0.55, ease: "eraEase", stagger: st, overwrite: true, force3D: true });
      gsap.to(b.chars, { opacity: 0, yPercent: 100, duration: 0.55, ease: "eraEase", stagger: st, overwrite: true, force3D: true });
    };
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    el.addEventListener("focus", enter);
    el.addEventListener("blur", leave);
    return () => {
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
      el.removeEventListener("focus", enter);
      el.removeEventListener("blur", leave);
      a.revert();
      b.revert();
    };
  }, [ref]);
}

interface EraPillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

/** Pill button matching era-publish [hover-btn] + [hover-nav-item] submit. */
export function EraPillButton({ label, className = "", ...rest }: EraPillButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEraLabelRoll(ref);
  return (
    <button ref={ref} type="button" className={"era-btn era-btn-pill " + className} {...rest}>
      <span className="era-btn-label">
        <span className="era-btn-label-text">
          <span data-era-label="">{label}</span>
        </span>
        <span className="era-btn-label-text is-2" aria-hidden="true">
          <span data-era-label="">{label}</span>
        </span>
      </span>
      <span className="era-btn-bg" aria-hidden="true">
        <span className="era-btn-fill" />
      </span>
    </button>
  );
}

interface EraIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

/** Round icon button matching era-publish modal close (X) [hover-btn].btn-ico. */
export function EraIconButton({ children, className = "", ...rest }: EraIconButtonProps) {
  return (
    <button type="button" className={"era-btn era-btn-ico " + className} {...rest}>
      <span className="era-btn-ico-wrap">{children}</span>
      <span className="era-btn-bg" aria-hidden="true">
        <span className="era-btn-fill" />
      </span>
    </button>
  );
}
