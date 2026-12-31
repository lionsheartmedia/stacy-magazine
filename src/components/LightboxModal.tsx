"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import type { LookbookFrame } from "@/lib/issue";

interface LightboxModalProps {
  frames: LookbookFrame[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function LightboxModal({
  frames,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const isOpen = activeIndex !== null;
  const activeFrame = activeIndex !== null ? frames[activeIndex] : null;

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

  useEffect(() => {
    if (!isOpen || !frameRef.current || !wrapRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(wrapRef.current, {
        opacity: 0,
        duration: 0.35,
        ease: "power2.out",
        clearProps: "opacity",
      });
      gsap.from(frameRef.current, {
        scale: 0.94,
        y: 22,
        opacity: 0,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    });
    return () => ctx.revert();
  }, [isOpen, activeIndex]);

  if (!activeFrame || activeIndex === null) return null;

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
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-[var(--rule-hairline)] pb-3">
          <div>
            <p className="text-[16px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              {activeFrame.number}
            </p>
            <h3 className="font-display text-[28px] leading-tight text-[var(--ink-primary)] sm:text-[32px]">
              {activeFrame.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--ink-primary)]/30 text-[var(--ink-primary)] transition-colors hover:bg-[var(--ink-primary)] hover:text-white"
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
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[16px] bg-[#141414]">
          <img
            src={activeFrame.image}
            alt={activeFrame.alt}
            className="editorial-photo max-h-[66vh] w-full object-contain"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[18px] text-[var(--ink-secondary)]">{activeFrame.caption}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex - 1 + frames.length) % frames.length)}
              className="cursor-pointer rounded-full border border-[var(--ink-primary)]/35 px-5 py-2 text-[16px] tracking-[0.12em] uppercase transition-colors hover:bg-[var(--ink-primary)] hover:text-white"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex + 1) % frames.length)}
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
