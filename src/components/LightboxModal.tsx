"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PHOTO_CREDIT, type LookbookFrame } from "@/lib/issue";
import { EraIconButton } from "./EraButtons";

interface LightboxModalProps {
  frames: LookbookFrame[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function LightboxModal({
  frames,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const isOpen = activeIndex !== null;

  // Stays mounted through the 0.3s exit, then unmounts.
  const [mounted, setMounted] = useState(false);
  const [shownIndex, setShownIndex] = useState<number>(activeIndex ?? 0);
  const wasOpen = useRef(false);
  const prevShown = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex !== null) setShownIndex(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % frames.length);
      if (e.key === "ArrowLeft") onChangeIndex((activeIndex - 1 + frames.length) % frames.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, activeIndex, frames.length, onClose, onChangeIndex]);

  // Open: mount. Close: play the exit, then unmount.
  useIsoLayoutEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isOpen) {
      setMounted(true);
      return;
    }
    if (!wasOpen.current) return;
    const wrap = wrapRef.current;
    const frame = frameRef.current;
    if (!wrap || !frame || prefersReduced) {
      setMounted(false);
      return;
    }
    const tl = gsap.timeline({ onComplete: () => setMounted(false) });
    tl.to(frame, { opacity: 0, y: 12, duration: 0.3, ease: "power2.in" }, 0);
    tl.to(wrap, { opacity: 0, duration: 0.3, ease: "power2.in" }, 0);
    return () => {
      tl.kill();
    };
  }, [isOpen]);

  // Entrance runs only when the lightbox opens, never on next/prev.
  useIsoLayoutEffect(() => {
    if (!mounted) {
      wasOpen.current = false;
      prevShown.current = null;
      return;
    }
    if (!isOpen || wasOpen.current) return;
    wasOpen.current = true;
    prevShown.current = shownIndex;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !frameRef.current || !wrapRef.current) return;
    gsap.fromTo(wrapRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out", overwrite: true });
    gsap.fromTo(
      frameRef.current,
      { scale: 0.94, y: 22, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: "power3.out", overwrite: true }
    );
  }, [mounted, isOpen, shownIndex]);

  // Next/prev: crossfade the image only.
  useIsoLayoutEffect(() => {
    if (!mounted || !wasOpen.current) return;
    if (prevShown.current === null || prevShown.current === shownIndex) {
      prevShown.current = shownIndex;
      return;
    }
    prevShown.current = shownIndex;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !imgRef.current) return;
    gsap.fromTo(imgRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out", overwrite: true });
  }, [shownIndex, mounted]);

  if (!mounted) return null;
  const activeFrame = frames[shownIndex];
  if (!activeFrame) return null;

  return (
    <div
      ref={wrapRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${activeFrame.title} lightbox`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        ref={frameRef}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[16px] bg-[var(--surface-page)] p-4 text-[var(--ink-primary)] shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex shrink-0 items-center justify-between gap-4 border-b border-[var(--rule-hairline)] pb-3">
          <div>
            <p className="text-[16px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              {activeFrame.number}
            </p>
            <h3 className="font-display text-[28px] leading-tight text-[var(--ink-primary)] sm:text-[32px]">
              {activeFrame.title}
            </h3>
          </div>

          <EraIconButton
            onClick={onClose}
            aria-label="Close lightbox"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </EraIconButton>
        </div>

        <div className="relative h-[52dvh] min-h-0 shrink overflow-hidden rounded-[16px] bg-[#141414] sm:h-[64dvh]">
          <img
            ref={imgRef}
            src={activeFrame.image}
            alt={activeFrame.alt}
            className="editorial-photo absolute inset-0 h-full w-full object-contain"
          />
        </div>

        <div className="mt-4 flex shrink-0 flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[18px] text-[var(--ink-secondary)]">{activeFrame.caption}</p>
            <p className="mt-1 text-[16px] tracking-[0.04em] text-[var(--ink-muted)]">{PHOTO_CREDIT}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeIndex((shownIndex - 1 + frames.length) % frames.length)}
              className="cursor-pointer rounded-full border border-[var(--ink-primary)]/35 px-5 py-2 text-[16px] tracking-[0.12em] uppercase transition-colors hover:bg-[var(--ink-primary)] hover:text-white"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((shownIndex + 1) % frames.length)}
              className="cursor-pointer rounded-full border border-[var(--ink-primary)]/35 px-5 py-2 text-[16px] tracking-[0.12em] uppercase transition-colors hover:bg-[var(--ink-primary)] hover:text-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
