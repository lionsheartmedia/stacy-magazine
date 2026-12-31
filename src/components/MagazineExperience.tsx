"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import {
  CONTACT_COPY,
  COVER_COPY,
  INDEX_COPY,
  ISSUE_META,
  LOOKBOOK_COPY,
  MASTHEAD,
  PHOTO_CREDIT,
  POWER_COPY,
  SEASON_COPY,
} from "@/lib/issue";
import { EnvelopeModal } from "./EnvelopeModal";
import { EraPillButton } from "./EraButtons";
import { LightboxModal } from "./LightboxModal";
import { LipstickKiss } from "./LipstickKiss";

gsap.registerPlugin(ScrollTrigger, SplitText);

const NAV_LINKS = [
  { label: "Cover", href: "#cover" },
  { label: "The Season", href: "#season" },
  { label: "Power Issue", href: "#power" },
  { label: "Index", href: "#index" },
  { label: "Lookbook", href: "#lookbook" },
] as const;

export function MagazineExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const indexPreviewImgRef = useRef<HTMLImageElement>(null);

  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [activeIndexChapter, setActiveIndexChapter] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Lock/unlock Lenis when modals open
  useEffect(() => {
    const lenis = lenisRef.current;
    const locked = envelopeOpen || lightboxIndex !== null;
    if (locked) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [envelopeOpen, lightboxIndex]);

  // Lenis smooth scroll + GSAP ScrollTrigger + SplitText choreography
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (!prefersReduced && !isTouch) {
      lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    const splits: SplitText[] = [];

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Wait for custom fonts before splitting text so line metrics are exact
      const initAnimations = () => {
        // Editorial reveal language: masked rises (SplitText masks), clip-path curtains,
        // gentle scale settles, hairline draws. No rotation or tilt anywhere. expo/power3.out only.
        const reveal = (trigger: Element | string, start = "top 82%") => ({
          trigger,
          start,
          once: true,
        });

        // Masked character rise for display headlines
        const charsRise = (el: HTMLElement, tl?: gsap.core.Timeline, at: number | string = 0, trig?: Element | string) => {
          const s = SplitText.create(el, { type: "chars", mask: "chars" });
          splits.push(s);
          const vars = { yPercent: 115, duration: 1.2, stagger: 0.045, ease: "expo.out" };
          if (tl) tl.from(s.chars, vars, at);
          else gsap.from(s.chars, { ...vars, scrollTrigger: reveal(trig ?? el, "top 84%") });
        };

        // Masked line rise for script lines, subheads and paragraphs
        const linesRise = (
          els: HTMLElement[],
          tl?: gsap.core.Timeline,
          at: number | string = 0,
          trig?: Element | string,
          type: "lines" | "lines,words" = "lines"
        ) => {
          els.forEach((el, i) => {
            const s = SplitText.create(el, { type: "lines", mask: "lines" });
            splits.push(s);
            const vars = { yPercent: 110, duration: 1.1, stagger: 0.08, ease: "expo.out" };
            if (tl) tl.from(s.lines, vars, typeof at === "number" ? at + i * 0.08 : at);
            else gsap.from(s.lines, { ...vars, scrollTrigger: reveal(trig ?? el, "top 86%") });
          });
        };
        void linesRise;

        const q = <T extends HTMLElement = HTMLElement>(sel: string, scope: ParentNode = root) =>
          scope.querySelector<T>(sel);
        const qa = <T extends HTMLElement = HTMLElement>(sel: string, scope: ParentNode = root) =>
          gsap.utils.toArray<T>(scope.querySelectorAll(sel));

        // 0. Running header: soft drop + fade, staggered
        gsap.from("[data-nav-item]", {
          y: -14,
          opacity: 0,
          duration: 0.9,
          stagger: 0.06,
          delay: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        // 1. HERO COVER — curtain reveal of the print, photo settles from a gentle zoom
        const heroTl = gsap.timeline({ defaults: { ease: "expo.out" } });
        heroTl.from("[data-cover-meta-top]", {
          opacity: 0,
          y: 10,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
        heroTl.from(
          "[data-cover-card]",
          { clipPath: "inset(100% 0% 0% 0%)", duration: 1.5, clearProps: "clipPath" },
          0
        );
        heroTl.from(
          "[data-cover-photo]",
          { scale: 1.14, duration: 1.9, ease: "expo.out", clearProps: "transform" },
          0
        );

        const mastheadEl = q("[data-masthead]");
        if (mastheadEl) charsRise(mastheadEl, heroTl, 0.45);

        heroTl.from(
          "[data-cover-script]",
          { clipPath: "inset(-20% 100% -30% 0)", duration: 1.3, clearProps: "clipPath" },
          0.8
        );
        heroTl.from(
          "[data-cover-line]",
          { yPercent: 60, opacity: 0, duration: 1.0, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity" },
          0.9
        );
        heroTl.from(
          "[data-cover-meta]",
          { y: 14, opacity: 0, duration: 0.9, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity" },
          1.15
        );

        // Soft parallax on the cover photo as the page scrolls away (no tilt)
        gsap.fromTo(
          "[data-cover-parallax]",
          { yPercent: 0 },
          {
            yPercent: -5,
            ease: "none",
            scrollTrigger: { trigger: "#cover", start: "top top", end: "bottom top", scrub: 0.8 },
          }
        );

        // Spreads: the paper sheet itself rises into place with a curtain, flat, no tilt
        qa("[data-spread]").forEach((spread) => {
          gsap.from(spread, {
            clipPath: "inset(0% 0% 14% 0%)",
            y: 48,
            duration: 1.4,
            ease: "expo.out",
            clearProps: "clipPath,transform",
            scrollTrigger: reveal(spread, "top 88%"),
          });
        });

        // Folio lines in each spread
        qa("[data-folio]").forEach((folio) => {
          gsap.from(folio.children, {
            opacity: 0,
            y: 10,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: reveal(folio, "top 86%"),
          });
        });

        // 2. THE SEASON — grey block curtain, script + Didone title rise from masks
        gsap.from("[data-season-block]", {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.3,
          ease: "expo.out",
          clearProps: "clipPath",
          scrollTrigger: reveal("#season", "top 78%"),
        });
        const seasonScript = q("[data-season-script]");
        if (seasonScript) linesRise([seasonScript], undefined, 0, "#season");
        const seasonTitleEl = q("[data-season-title]");
        if (seasonTitleEl) charsRise(seasonTitleEl, undefined, 0, "#season");
        const seasonSub = q("[data-season-sub]");
        if (seasonSub) {
          gsap.from(seasonSub, {
            opacity: 0,
            y: 16,
            duration: 1.0,
            delay: 0.25,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: reveal("#season", "top 76%"),
          });
        }

        // 3. THE POWER ISSUE — vertical title slides in along its own axis (layout rotation untouched)
        const powerTl = gsap.timeline({ scrollTrigger: reveal("#power", "top 78%") });
        powerTl.from("[data-power-vertical]", {
          y: 70,
          opacity: 0,
          duration: 1.3,
          stagger: 0.14,
          ease: "expo.out",
          clearProps: "transform,opacity",
        });

        gsap.fromTo(
          "[data-power-parallax]",
          { yPercent: 0 },
          {
            yPercent: -10,
            ease: "none",
            scrollTrigger: { trigger: "#power", start: "top bottom", end: "bottom top", scrub: 0.9 },
          }
        );

        // Script kickers on Index, Lookbook, Contact
        qa("[data-script-reveal]").forEach((el) => {
          const s = SplitText.create(el, { type: "lines", mask: "lines" });
          splits.push(s);
          gsap.from(s.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: reveal(el, "top 86%"),
          });
        });

        // Display headlines on Index, Lookbook, Contact
        qa("[data-split-chars]").forEach((el) => charsRise(el));

        // Paragraphs and leads: masked line staggers
        qa("[data-split-lines]").forEach((el) => {
          const s = SplitText.create(el, { type: "lines", mask: "lines" });
          splits.push(s);
          gsap.from(s.lines, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: reveal(el, "top 86%"),
          });
        });

        // Image curtain reveals with a gentle scale settle
        qa("[data-reveal-frame]").forEach((frame) => {
          const img = frame.querySelector("img");
          const tl = gsap.timeline({ scrollTrigger: reveal(frame, "top 84%") });
          tl.from(frame, {
            clipPath: "inset(100% 0% 0% 0%)",
            duration: 1.4,
            ease: "expo.out",
            clearProps: "clipPath",
          });
          if (img) {
            tl.from(img, { scale: 1.18, duration: 1.8, ease: "expo.out", clearProps: "transform" }, 0);
          }
        });

        // Hairline rules drawing left-to-right
        qa("[data-draw-rule]").forEach((rule) => {
          gsap.from(rule, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,
            ease: "expo.out",
            clearProps: "transform",
            scrollTrigger: reveal(rule, "top 88%"),
          });
        });

        // Index rows stagger upward
        gsap.from("[data-index-row]", {
          y: 28,
          opacity: 0,
          duration: 1.0,
          stagger: 0.09,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: reveal("#index", "top 75%"),
        });

        // Contact sealed envelope card: curtain + rise, flat
        gsap.from("[data-contact-envelope-card]", {
          clipPath: "inset(100% 0% 0% 0%)",
          y: 36,
          duration: 1.4,
          ease: "expo.out",
          clearProps: "clipPath,transform",
          scrollTrigger: reveal("#contact", "top 78%"),
        });
        gsap.from("[data-contact-kiss]", {
          scale: 1.25,
          opacity: 0,
          duration: 0.9,
          delay: 0.45,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: reveal("#contact", "top 78%"),
        });

        // Footer
        gsap.from("[data-footer-item]", {
          y: 14,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: reveal("footer", "top 96%"),
        });

        ScrollTrigger.refresh();
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(initAnimations);
      } else {
        initAnimations();
      }
    });

    return () => {
      splits.forEach((s) => s.revert());
      mm.revert();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Animate Index preview photo change on chapter hover/focus
  const handleSelectChapter = (idx: number) => {
    if (idx === activeIndexChapter) return;
    setActiveIndexChapter(idx);
    const img = indexPreviewImgRef.current;
    if (!img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      img,
      { scale: 1.08, opacity: 0.55 },
      { scale: 1, opacity: 1, duration: 0.55, ease: "power3.out", overwrite: true }
    );
  };

  const scrollToTarget = (href: string) => {
    if (href === "#contact") {
      const target = document.querySelector(href);
      if (lenisRef.current && target instanceof HTMLElement) {
        lenisRef.current.scrollTo(target, { offset: -64 });
      } else {
        target?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    const target = document.querySelector(href);
    if (lenisRef.current && target instanceof HTMLElement) {
      lenisRef.current.scrollTo(target, { offset: -72 });
    } else {
      target?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const currentChapter = INDEX_COPY.chapters[activeIndexChapter];

  return (
    <div ref={rootRef} className="min-h-screen bg-[var(--surface-table)] text-[var(--ink-primary)]">
      {/* Crisp print running header (no glassmorphism, solid warm paper surface) */}
      <header className="sticky top-0 z-40 border-b border-[var(--rule-hairline)] bg-[var(--surface-table)]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <a
            href="#cover"
            data-nav-item=""
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#cover");
            }}
            className="font-display text-[26px] leading-none tracking-[0.06em] text-[var(--ink-primary)]"
          >
            {MASTHEAD}
          </a>

          <nav aria-label="Magazine sections" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-nav-item=""
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(link.href);
                }}
                className="text-[16px] font-medium tracking-[0.08em] uppercase text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <span data-nav-item="" className="inline-flex">
            <EraPillButton
              label="Contact"
              className="era-btn-solid"
              onClick={() => setEnvelopeOpen(true)}
            />
          </span>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1360px] flex-col gap-16 px-4 py-10 sm:gap-24 sm:px-8 sm:py-16 lg:gap-28">
        {/* ================================================================
            SECTION 1: HERO — THE MAGAZINE COVER (LEFT IN REFERENCE)
           ================================================================ */}
        <section
          id="cover"
          aria-label={`${MASTHEAD} Magazine Cover`}
          className="flex flex-col items-center justify-center pt-2 pb-6 sm:pt-6"
        >
          <div
            data-cover-meta-top=""
            className="mb-6 flex w-full max-w-[820px] items-center justify-between text-[16px] tracking-[0.18em] uppercase text-[var(--ink-muted)]"
          >
            <span>{ISSUE_META.issueNumber}</span>
            <span>{ISSUE_META.year} EDITION</span>
          </div>

          {/* Physical white-bordered print cover */}
          <div
            data-cover-card=""
            className="relative w-full max-w-[820px] bg-[var(--surface-pure)] p-3.5 shadow-[var(--shadow-spread)] sm:p-6"
          >
            <div className="cover-frame relative aspect-[3/4] w-full overflow-hidden bg-[#161616]">
              {/* Full-bleed monochrome beauty portrait */}
              <div className="cover-photo-wrap">
                <div data-cover-parallax="" className="cover-photo-parallax">
                  <img
                    data-cover-photo=""
                    src={COVER_COPY.image}
                    alt={COVER_COPY.imageAlt}
                    className="editorial-photo h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Subtle top & bottom dark print contrast scrims (zero color gradients) */}
              <div
                aria-hidden="true"
                className="cover-scrim pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/72"
              />

              {/* Cover typography overlay */}
              <div className="cover-overlay absolute inset-0 flex flex-col justify-between p-5 text-[var(--ink-on-photo)] sm:p-9">
                {/* Top: Huge Didone Masthead + Script Subtitle */}
                <div className="relative">
                  <h1
                    data-masthead=""
                    className="font-display text-center text-[clamp(76px,17vw,196px)] leading-[0.82] tracking-[-0.01em] text-white"
                  >
                    {MASTHEAD}
                  </h1>
                  <p
                    data-cover-script=""
                    className="font-script -mt-2 pr-2 text-right text-[clamp(30px,5.2vw,60px)] leading-none text-white sm:-mt-4 sm:pr-4"
                  >
                    {ISSUE_META.subtitle}
                  </p>
                </div>

                {/* Middle: Cover Headlines (Left: New Face of Elegance / Right: Paris Couture) */}
                <div className="my-auto grid grid-cols-2 items-end gap-4 py-6">
                  <div className="space-y-0.5 text-left">
                    {COVER_COPY.leftLines.map((line) => (
                      <p
                        key={line}
                        data-cover-line=""
                        className="font-display text-[clamp(24px,4vw,44px)] leading-[1.02] tracking-[0.02em] text-white"
                      >
                        {line}
                      </p>
                    ))}
                  </div>

                  <div className="space-y-2 text-right">
                    <div className="space-y-0.5">
                      {COVER_COPY.rightHeadline.map((line) => (
                        <p
                          key={line}
                          data-cover-line=""
                          className="font-display text-[clamp(24px,4vw,44px)] leading-[1.02] tracking-[0.04em] text-white"
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                    <p
                      data-cover-line=""
                      className="ml-auto max-w-[240px] text-[16px] leading-[1.35] font-medium tracking-[0.06em] uppercase text-white/90"
                    >
                      {COVER_COPY.rightQuote}
                    </p>
                  </div>
                </div>

                {/* Bottom: Barcode + Exclusive Label (Left) & Fierce & Fearless (Right) */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    {/* Left: Exclusive label + Barcode */}
                    <div data-cover-meta="" className="space-y-2.5">
                      <div className="text-[16px] leading-[1.2] tracking-[0.12em] uppercase text-white/90">
                        {COVER_COPY.bottomLeftLabel.map((l) => (
                          <div key={l}>{l}</div>
                        ))}
                      </div>
                      <div className="inline-flex flex-col items-center bg-white px-2.5 py-2 text-[#141414]">
                        <svg
                          width="108"
                          height="34"
                          viewBox="0 0 108 34"
                          fill="currentColor"
                          aria-label="Issue barcode"
                        >
                          <rect x="0" y="0" width="3" height="34" />
                          <rect x="5" y="0" width="1.5" height="34" />
                          <rect x="9" y="0" width="4" height="34" />
                          <rect x="16" y="0" width="2" height="34" />
                          <rect x="20" y="0" width="1.5" height="34" />
                          <rect x="24" y="0" width="5" height="34" />
                          <rect x="32" y="0" width="2" height="34" />
                          <rect x="36" y="0" width="3.5" height="34" />
                          <rect x="42" y="0" width="1.5" height="34" />
                          <rect x="46" y="0" width="4.5" height="34" />
                          <rect x="53" y="0" width="2" height="34" />
                          <rect x="58" y="0" width="3" height="34" />
                          <rect x="64" y="0" width="1.5" height="34" />
                          <rect x="68" y="0" width="5" height="34" />
                          <rect x="76" y="0" width="2" height="34" />
                          <rect x="80" y="0" width="3.5" height="34" />
                          <rect x="86" y="0" width="1.5" height="34" />
                          <rect x="90" y="0" width="4" height="34" />
                          <rect x="97" y="0" width="2" height="34" />
                          <rect x="102" y="0" width="2" height="34" />
                          <rect x="105.5" y="0" width="2.5" height="34" />
                        </svg>
                        <span className="mt-1 font-mono text-[16px] leading-none tracking-[0.08em]">
                          2026-01
                        </span>
                      </div>
                    </div>

                    {/* Right: Model of the Moment + Script Fierce & Fearless */}
                    <div data-cover-meta="" className="text-right">
                      <p className="text-[16px] tracking-[0.16em] uppercase text-white/90">
                        {COVER_COPY.bottomRightKicker}
                      </p>
                      <p className="font-script text-[clamp(34px,5.5vw,58px)] leading-[1.02] text-white">
                        {COVER_COPY.bottomRightScript}
                      </p>
                    </div>
                  </div>

                  {/* Bottom print colophon strip */}
                  <div
                    data-cover-meta=""
                    className="border-t border-white/30 pt-2.5 text-center text-[16px] tracking-[0.16em] uppercase text-white/85"
                  >
                    {ISSUE_META.editionLine}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 2: THE SEASON — TRENDS 2026 (2ND SECTION PER RYAN)
           ================================================================ */}
        <section
          id="season"
          data-spread=""
          aria-labelledby="season-heading"
          className="paper-spread relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          {/* Architectural top-left pale grey vertical block from the reference */}
          <div
            data-season-block=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-8 h-[270px] w-[170px] bg-[var(--surface-block)] sm:left-14 sm:h-[330px] sm:w-[230px] lg:left-20 lg:h-[370px] lg:w-[260px]"
          />

          <div className="relative z-10">
            {/* Folio header */}
            <div data-folio="" className="mb-8 flex items-center justify-between text-[16px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
              <span>SPREAD {SEASON_COPY.folio}</span>
              <span>{MASTHEAD} · {ISSUE_META.year}</span>
            </div>

            {/* Huge script "The" + Didone "SEASON" + tracked "TRENDS 2026" */}
            <div className="mb-12 sm:mb-16 lg:pl-8">
              <p
                data-season-script=""
                className="font-script mb-[-18px] text-[clamp(56px,8vw,96px)] leading-none text-[var(--ink-primary)] sm:mb-[-26px]"
              >
                {SEASON_COPY.scriptPrefix}
              </p>
              <h2
                id="season-heading"
                data-season-title=""
                className="font-display text-[clamp(64px,11.5vw,152px)] leading-[0.88] tracking-[0.02em] text-[var(--ink-primary)]"
              >
                {SEASON_COPY.headline}
              </h2>
              <p
                data-season-sub=""
                className="mt-4 font-display text-[clamp(22px,3vw,34px)] tracking-[0.22em] uppercase text-[var(--ink-primary)] lg:pl-[30%]"
              >
                {SEASON_COPY.subhead}
              </p>
            </div>

            {/* Two-column editorial spread: text left, white-suit portrait right */}
            <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
              <div className="space-y-6 lg:pb-4">
                <div
                  data-draw-rule=""
                  className="h-px w-full bg-[var(--rule-hairline)]"
                />
                {SEASON_COPY.paragraphs.map((para, i) => (
                  <p
                    key={i}
                    data-split-lines=""
                    className="text-[18px] leading-[1.72] text-[var(--ink-secondary)] sm:text-[19px]"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Right: Vertical photo credit + tall monochrome portrait */}
              <div className="flex items-end gap-3 sm:gap-4">
                <p className="vertical-editorial shrink-0 pb-2 text-[16px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  {SEASON_COPY.verticalCredit}
                </p>
                <div
                  data-reveal-frame=""
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--surface-block)]"
                >
                  <img
                    src={SEASON_COPY.image}
                    alt={SEASON_COPY.imageAlt}
                    className="editorial-photo h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 3: THE POWER ISSUE (3RD SECTION PER RYAN)
           ================================================================ */}
        <section
          id="power"
          data-spread=""
          aria-labelledby="power-heading"
          className="paper-spread relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          {/* Folio header */}
          <div data-folio="" className="mb-10 flex items-center justify-between text-[16px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
            <span>SPREAD {POWER_COPY.folio}</span>
            <span>FEATURE PORTFOLIO</span>
          </div>

          {/* Upper spread: Vertical rotated title + script byline on left, commanding portrait on right */}
          <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-16">
            {/* Vertical rotated masthead spine */}
            <div className="flex flex-row items-baseline justify-between gap-4 md:flex-row md:items-end md:justify-center md:gap-3 md:py-4">
              <h2
                id="power-heading"
                data-power-vertical=""
                className="font-display text-[clamp(44px,6vw,78px)] leading-[0.95] text-[var(--ink-primary)] md:vertical-editorial"
              >
                {POWER_COPY.verticalTitle}
              </h2>
              <p
                data-power-vertical=""
                className="font-script text-[clamp(30px,4vw,46px)] leading-none text-[var(--ink-secondary)] md:vertical-editorial"
              >
                {POWER_COPY.verticalScript}
              </p>
            </div>

            {/* Large editorial portrait with subtle parallax */}
            <div
              data-reveal-frame=""
              className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--surface-block)] md:aspect-[5/6] md:justify-self-end lg:max-w-[633px]"
            >
              <img
                data-power-parallax=""
                src={POWER_COPY.image}
                alt={POWER_COPY.imageAlt}
                className="editorial-photo h-[112%] w-full object-cover"
              />
            </div>
          </div>

          {/* Bottom: Classic two-column magazine editorial body text */}
          <div className="mt-12 border-t border-[var(--rule-hairline)] pt-10 sm:mt-16">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-14">
              {POWER_COPY.columns.map((col, idx) => (
                <p
                  key={idx}
                  data-split-lines=""
                  className="text-[18px] leading-[1.75] text-[var(--ink-secondary)] sm:text-[19px]"
                >
                  {col}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 4: THE INDEX — INTERACTIVE TABLE OF CONTENTS SPREAD
           ================================================================ */}
        <section
          id="index"
          data-spread=""
          aria-labelledby="index-heading"
          className="paper-spread relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          {/* Architectural pale grey right accent band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 hidden h-full w-[34%] bg-[var(--surface-block)]/65 lg:block"
          />

          <div className="relative z-10">
            <div data-folio="" className="mb-10 flex items-center justify-between text-[16px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
              <span>SPREAD {INDEX_COPY.folio}</span>
              <span>CONTENTS</span>
            </div>

            <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p data-script-reveal="" className="font-script mb-[-12px] text-[clamp(40px,5.5vw,64px)] leading-none text-[var(--ink-primary)]">
                  {INDEX_COPY.scriptPrefix}
                </p>
                <h2
                  id="index-heading"
                  data-split-chars=""
                  className="font-display text-[clamp(56px,9vw,120px)] leading-[0.9] tracking-[0.03em] text-[var(--ink-primary)]"
                >
                  {INDEX_COPY.headline}
                </h2>
              </div>
              <p
                data-split-lines=""
                className="max-w-[380px] text-[18px] leading-[1.6] text-[var(--ink-secondary)]"
              >
                {INDEX_COPY.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
              {/* Interactive numbered chapter list */}
              <div className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)]">
                {INDEX_COPY.chapters.map((chapter, idx) => {
                  const isActive = idx === activeIndexChapter;
                  return (
                    <button
                      key={chapter.number}
                      type="button"
                      data-index-row=""
                      onMouseEnter={() => handleSelectChapter(idx)}
                      onFocus={() => handleSelectChapter(idx)}
                      onClick={() => scrollToTarget(chapter.target)}
                      className={`group flex w-full cursor-pointer items-baseline justify-between gap-4 py-6 text-left transition-colors duration-200 ${
                        isActive ? "text-[var(--ink-primary)]" : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      <div className="flex items-baseline gap-5 sm:gap-8">
                        <span className="font-display text-[22px] tracking-[0.08em] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-primary)]">
                          {chapter.number}
                        </span>
                        <div>
                          <span className="block font-display text-[28px] leading-[1.1] transition-transform duration-300 group-hover:translate-x-2 sm:text-[36px]">
                            {chapter.title}
                          </span>
                          <span className="mt-1 block text-[16px] text-[var(--ink-muted)]">
                            {chapter.subtitle}
                          </span>
                        </div>
                      </div>

                      <span className="shrink-0 font-display text-[18px] tracking-[0.12em] uppercase text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-primary)]">
                        {chapter.page}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live editorial preview plate */}
              <div className="space-y-4">
                <div
                  data-reveal-frame=""
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-[16px] bg-[#181818]"
                >
                  <img
                    ref={indexPreviewImgRef}
                    src={currentChapter.image}
                    alt={currentChapter.alt}
                    className="editorial-photo h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[16px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                  <span>{currentChapter.number} — {currentChapter.title}</span>
                  <span>{currentChapter.page}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 5: THE LOOKBOOK — FULL-BLEED MONOCHROME GALLERY + LIGHTBOX
           ================================================================ */}
        <section
          id="lookbook"
          data-spread=""
          aria-labelledby="lookbook-heading"
          className="paper-spread relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          <div data-folio="" className="mb-10 flex items-center justify-between text-[16px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
            <span>SPREAD {LOOKBOOK_COPY.folio}</span>
            <span>GALLERY PLATES</span>
          </div>

          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p data-script-reveal="" className="font-script mb-[-12px] text-[clamp(40px,5.5vw,64px)] leading-none text-[var(--ink-primary)]">
                {LOOKBOOK_COPY.scriptPrefix}
              </p>
              <h2
                id="lookbook-heading"
                data-split-chars=""
                className="font-display text-[clamp(56px,9vw,118px)] leading-[0.9] tracking-[0.03em] text-[var(--ink-primary)]"
              >
                {LOOKBOOK_COPY.headline}
              </h2>
            </div>
            <p
              data-split-lines=""
              className="max-w-[400px] text-[18px] leading-[1.6] text-[var(--ink-secondary)]"
            >
              {LOOKBOOK_COPY.lead}
            </p>
          </div>

          {/* Asymmetric 2x2 editorial contact sheet (16px image corner radius) */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:gap-12">
            {LOOKBOOK_COPY.frames.map((frame, idx) => (
              <figure
                key={frame.id}
                className={idx % 2 === 1 ? "sm:mt-14" : ""}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${frame.title} in lightbox`}
                  className="group block w-full cursor-pointer text-left"
                >
                  <div
                    data-reveal-frame=""
                    className={`relative ${frame.aspect} w-full overflow-hidden rounded-[16px] bg-[var(--surface-block)]`}
                  >
                    <img
                      src={frame.image}
                      alt={frame.alt}
                      className="editorial-photo h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-[var(--rule-hairline)] pt-3">
                    <div>
                      <span className="block font-display text-[26px] leading-tight text-[var(--ink-primary)]">
                        {frame.title}
                      </span>
                      <span className="mt-0.5 block text-[16px] text-[var(--ink-muted)]">
                        {frame.caption}
                      </span>
                    </div>
                    <span className="shrink-0 text-[16px] tracking-[0.16em] uppercase text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-primary)]">
                      {frame.number}
                    </span>
                  </figcaption>
                </button>
              </figure>
            ))}
          </div>
        </section>

        {/* ================================================================
            SECTION 6: CONTACT SPREAD — CLICK TO DROP LIPSTICK-KISS ENVELOPE
           ================================================================ */}
        <section
          id="contact"
          data-spread=""
          aria-labelledby="contact-heading"
          className="paper-spread relative overflow-hidden px-6 py-14 sm:px-12 sm:py-20 lg:px-16 lg:py-24"
        >
          <div data-folio="" className="mb-10 flex items-center justify-between text-[16px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
            <span>SPREAD {CONTACT_COPY.folio}</span>
            <span>CORRESPONDENCE</span>
          </div>

          <div className="mx-auto max-w-3xl text-center">
            <p data-script-reveal="" className="font-script mb-[-10px] text-[clamp(42px,6vw,68px)] leading-none text-[var(--seal-crimson)]">
              {CONTACT_COPY.scriptPrefix}
            </p>
            <h2
              id="contact-heading"
              data-split-chars=""
              className="font-display text-[clamp(56px,9vw,116px)] leading-[0.9] tracking-[0.03em] text-[var(--ink-primary)]"
            >
              {CONTACT_COPY.headline}
            </h2>
            <p
              data-split-lines=""
              className="mx-auto mt-6 max-w-xl text-[18px] leading-[1.7] text-[var(--ink-secondary)] sm:text-[20px]"
            >
              {CONTACT_COPY.lead}
            </p>

            {/* Tactile sealed envelope preview trigger */}
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                data-contact-envelope-card=""
                onClick={() => setEnvelopeOpen(true)}
                className="envelope-flap-lines group relative flex w-full max-w-[540px] cursor-pointer flex-col items-center justify-center border border-[var(--rule-strong)] bg-[var(--surface-envelope)] px-8 py-12 text-center shadow-[0_24px_60px_rgba(20,18,15,0.12)] transition-transform duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_36px_80px_rgba(20,18,15,0.18)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 border border-[var(--rule-hairline)]"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <span data-contact-kiss="" className="block"><LipstickKiss className="h-[120px] w-[160px]" /></span>
                  <span className="mt-5 font-display text-[28px] tracking-[0.08em] uppercase text-[var(--ink-primary)]">
                    Open the Envelope
                  </span>
                  <span className="mt-2 text-[16px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    Click to drop correspondence card
                  </span>
                </div>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[var(--rule-hairline)] py-10">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 text-[16px] text-[var(--ink-muted)] sm:px-8">
          <span data-footer-item="" className="font-display text-[22px] tracking-[0.08em] text-[var(--ink-primary)]">
            {MASTHEAD}
          </span>
          <span data-footer-item="">{ISSUE_META.editionLine}</span>
          <span data-footer-item="">{PHOTO_CREDIT}</span>
          <button
            type="button"
            data-footer-item=""
            onClick={() => setEnvelopeOpen(true)}
            className="cursor-pointer underline decoration-[var(--rule-strong)] underline-offset-4 transition-colors hover:text-[var(--ink-primary)]"
          >
            {ISSUE_META.contactEmail}
          </button>
        </div>
      </footer>

      {/* Era-Publish 3D Dropping Lipstick-Kiss Envelope Modal */}
      <EnvelopeModal open={envelopeOpen} onClose={() => setEnvelopeOpen(false)} />

      {/* Monochrome Lookbook Lightbox */}
      <LightboxModal
        frames={LOOKBOOK_COPY.frames}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
