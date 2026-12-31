"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  LOOKBOOK_BAND,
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

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Text that is revealed by SplitText masks; held back (inline, never CSS) until the splits exist.
const SPLIT_TARGETS = "[data-masthead], [data-season-script], [data-season-title], [data-script-reveal], [data-split-chars], [data-split-lines]";
// Non-split elements whose entrance starts from opacity 0.
const FADE_TARGETS = "[data-nav-item], [data-cover-meta-top], [data-cover-line], [data-cover-meta], [data-season-sub], [data-power-vertical], [data-index-row], [data-contact-kiss], [data-footer-item], [data-caption-reveal]";

const NAV_LINKS = [
  { label: "Cover", href: "#cover", number: "01" },
  { label: "Index", href: "#index", number: "02" },
  { label: "The Season", href: "#season", number: "03" },
  { label: "Power Issue", href: "#power", number: "04" },
  { label: "Lookbook", href: "#lookbook", number: "05" },
  { label: "Contact", href: "#contact", number: "06" },
] as const;

/** Running folio: short label, hairline rule 16px below repeating STACY · section · page. */
function SpreadFolio({ number, name, right }: { number: string; name: string; right: string }) {
  return (
    <div className="spread-folio">
      <div data-folio="" className="folio-line">
        <span>
          {number} · {name}
        </span>
        <span className="folio-right">{right}</span>
      </div>
      <div data-draw-rule="" className="folio-rule" aria-hidden="true">
        <span>{MASTHEAD}</span>
        <span>{name}</span>
        <span>{number}</span>
      </div>
    </div>
  );
}

export function MagazineExperience({ kissPng = false }: { kissPng?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const indexPreviewImgRef = useRef<HTMLImageElement>(null);

  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [activeIndexChapter, setActiveIndexChapter] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  // Pre-paint: park every entrance at its from-state synchronously, before the browser paints,
  // so nothing flashes while we wait for fonts. Inline GSAP states only, no CSS pre-hiding.
  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const qa = (sel: string) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(sel));
    gsap.set(qa(FADE_TARGETS), { opacity: 0 });
    gsap.set(qa(SPLIT_TARGETS), { opacity: 0 });
    gsap.set(qa("[data-nav-item]"), { y: -14 });
    gsap.set(qa("[data-cover-card]"), { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(qa("[data-cover-photo]"), { scale: 1.14 });
    gsap.set(qa("[data-cover-script]"), { opacity: 1 });
    gsap.set(qa(".cover-subtitle-word"), { opacity: 0 });
    gsap.set(qa("[data-spread]"), { clipPath: "inset(0% 0% 14% 0%)", y: 48 });
    gsap.set(qa("[data-season-block]"), { clipPath: "inset(0% 0% 100% 0%)" });
    gsap.set(qa("[data-reveal-frame]"), { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(qa("[data-reveal-frame] img"), { scale: 1.18 });
    gsap.set(qa("[data-draw-rule]"), { scaleX: 0, transformOrigin: "left center" });
    gsap.set(qa("[data-contact-envelope-card]"), { clipPath: "inset(100% 0% 0% 0%)", y: 36 });
    gsap.set(qa("[data-folio] > *"), { opacity: 0, y: 10 });
  }, []);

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

        // SplitText masks ship with inline overflow: clip, which shears script swashes
        // and leaves hairline seams between masthead letters. Give every mask room
        // (padding cancelled by negative margin) and clip only vertically while the
        // rise plays; once it lands, drop the clip entirely.
        const padMasks = (s: SplitText) => {
          s.masks.forEach((m) => {
            const mask = m as HTMLElement;
            mask.classList.add("glyph-mask");
            mask.style.overflow = "visible";
            mask.style.background = "transparent";
          });
        };
        const openMasks = (s: SplitText) => {
          s.masks.forEach((m) => (m as HTMLElement).classList.add("glyph-mask-open"));
        };

        // Masked character rise for display headlines
        const charsRise = (el: HTMLElement, tl?: gsap.core.Timeline, at: number | string = 0, trig?: Element | string) => {
          const s = SplitText.create(el, { type: "chars", mask: "chars" });
          splits.push(s);
          padMasks(s);
          gsap.set(el, { opacity: 1 });
          const vars = { yPercent: 115, duration: 1.2, stagger: 0.045, ease: "expo.out", onComplete: () => openMasks(s) };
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
            padMasks(s);
            gsap.set(el, { opacity: 1 });
            const vars = { yPercent: 110, duration: 1.1, stagger: 0.08, ease: "expo.out", onComplete: () => openMasks(s) };
            if (tl) tl.from(s.lines, vars, typeof at === "number" ? at + i * 0.08 : at);
            else gsap.from(s.lines, { ...vars, scrollTrigger: reveal(trig ?? el, "top 86%") });
          });
        };
        void linesRise;

        const q = <T extends HTMLElement = HTMLElement>(sel: string, scope: ParentNode = root) =>
          scope.querySelector<T>(sel);
        const qa = <T extends HTMLElement = HTMLElement>(sel: string, scope: ParentNode = root) =>
          gsap.utils.toArray<T>(scope.querySelectorAll(sel));

        // Undo the pre-paint parking; the from-tweens below immediately re-apply their from-states.
        gsap.set(
          qa(
            "[data-nav-item], [data-cover-meta-top], [data-cover-line], [data-cover-meta], [data-season-sub], [data-power-vertical], [data-index-row], [data-contact-kiss], [data-footer-item], [data-caption-reveal], [data-folio] > *, [data-cover-card], [data-cover-photo], [data-cover-script], [data-spread], [data-season-block], [data-reveal-frame], [data-reveal-frame] img, [data-draw-rule], [data-contact-envelope-card]"
          ),
          { clearProps: "opacity,transform,clipPath" }
        );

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

        // Keep each cursive word intact and unmasked so every swash remains visible.
        heroTl.fromTo(
          ".cover-subtitle-word",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 1.1, stagger: 0.16, ease: "power3.out", clearProps: "transform,opacity" },
          0.8
        );
        heroTl.from(
          "[data-cover-line]",
          { yPercent: 60, opacity: 0, duration: 1.0, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity" },
          0.9
        );
        // Cover bottom meta: own trigger
        gsap.fromTo(
          "[data-cover-meta]",
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: "[data-cover-meta]", start: "top 92%", once: true },
          }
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
        //    Each element triggers on itself; stagger only applies to ones that enter together.
        ScrollTrigger.batch("[data-power-vertical]", {
          start: "top 85%",
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { y: 40, opacity: 0 },
              { y: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: "expo.out", clearProps: "transform,opacity", overwrite: true }
            ),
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
          padMasks(s);
          gsap.set(el, { opacity: 1 });
          gsap.from(s.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            onComplete: () => openMasks(s),
            scrollTrigger: reveal(el, "top 86%"),
          });
        });

        // Display headlines on Index, Lookbook, Contact
        qa("[data-split-chars]").forEach((el) => charsRise(el));

        // Paragraphs and leads: masked line staggers
        qa("[data-split-lines]").forEach((el) => {
          const s = SplitText.create(el, { type: "lines", mask: "lines" });
          splits.push(s);
          padMasks(s);
          gsap.set(el, { opacity: 1 });
          gsap.from(s.lines, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.08,
            ease: "expo.out",
            onComplete: () => openMasks(s),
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

        // Index rows: each row triggers on itself; stagger only for rows that enter together
        ScrollTrigger.batch("[data-index-row]", {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { y: 28, opacity: 0 },
              { y: 0, opacity: 1, duration: 1.0, stagger: 0.09, ease: "expo.out", clearProps: "transform,opacity", overwrite: true }
            ),
        });

        // Captions: Season credit, Index preview caption, Lookbook figcaptions — 0.08s after their image
        qa("[data-caption-reveal]").forEach((cap) => {
          gsap.fromTo(
            cap,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              delay: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: reveal(cap, "top 88%"),
            }
          );
        });

        // Contact sealed envelope card: curtain + rise, flat, triggered on the card itself
        const contactCard = q("[data-contact-envelope-card]");
        if (contactCard) {
          const contactTl = gsap.timeline({
            scrollTrigger: { trigger: contactCard, start: "top 85%", once: true },
          });
          contactTl.fromTo(
            contactCard,
            { clipPath: "inset(100% 0% 0% 0%)", y: 36 },
            { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.4, ease: "expo.out", clearProps: "clipPath,transform" },
            0
          );
          contactTl.fromTo(
            "[data-contact-kiss]",
            { scale: 1.25, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.9, ease: "expo.out", clearProps: "transform,opacity" },
            0.3
          );
        }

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

  // Compact mobile Contents menu: curtain drop + staggered rise of the rows, flat, no tilt
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (menuOpen) {
      gsap.set(menu, { display: "block" });
      if (reduced) {
        gsap.set(menu, { clipPath: "none", opacity: 1 });
        return;
      }
      gsap.fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "expo.out", overwrite: true });
      gsap.fromTo(menu.querySelectorAll("[data-menu-row]"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, delay: 0.08, ease: "power3.out", overwrite: true });
    } else if (menu.style.display !== "none") {
      gsap.to(menu, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: reduced ? 0 : 0.35,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => gsap.set(menu, { display: "none" }),
      });
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [menuOpen]);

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

          <nav aria-label="Magazine sections" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-nav-item=""
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(link.href);
                }}
                className="text-[16px] tracking-[0.08em] uppercase text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span data-nav-item="" className="inline-flex lg:hidden">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-contents"
                onClick={() => setMenuOpen((v) => !v)}
                className="contents-toggle"
              >
                {menuOpen ? "Close" : "Contents"}
              </button>
            </span>
            <span data-nav-item="" className="inline-flex">
              <EraPillButton
                label="Contact"
                className="era-btn-square"
                onClick={() => setEnvelopeOpen(true)}
              />
            </span>
          </div>
        </div>

        {/* Compact Contents menu (under md) */}
        <div
          ref={menuRef}
          id="mobile-contents"
          style={{ display: "none" }}
          className="absolute inset-x-0 top-full border-b border-[var(--rule-hairline)] bg-[var(--surface-table)] lg:hidden"
        >
          <nav aria-label="Contents" className="mx-auto max-w-[1360px] px-5 py-2">
            <p data-menu-row="" className="border-b border-[var(--rule-hairline)] py-3 text-[16px] tracking-[0.06em] uppercase text-[var(--ink-muted)]">
              {MASTHEAD} · Contents · {ISSUE_META.issueNumber}
            </p>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-menu-row=""
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  scrollToTarget(link.href);
                }}
                className="flex items-baseline gap-4 border-b border-[var(--rule-hairline)] py-3 last:border-b-0"
              >
                <span className="font-display text-[18px] tracking-[0.06em] text-[var(--ink-muted)]">{link.number}</span>
                <span className="font-display text-[26px] leading-none text-[var(--ink-primary)]">{link.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1360px] flex-col gap-10 px-0 py-6 md:gap-8 md:px-8 md:py-8">
        {/* ================================================================
            SECTION 1: HERO — THE MAGAZINE COVER (LEFT IN REFERENCE)
           ================================================================ */}
        <section
          id="cover"
          aria-label={`${MASTHEAD} Magazine Cover`}
          className="flex flex-col items-center justify-center md:pt-4"
        >
          <div
            data-cover-meta-top=""
            className="cover-meta-top mb-6 flex w-full max-w-[820px] items-center justify-between text-[16px] tracking-[0.18em] uppercase text-[var(--ink-muted)]"
          >
            <span>{ISSUE_META.issueNumber}</span>
            <span>{ISSUE_META.year} EDITION</span>
          </div>

          {/* Physical white-bordered print cover */}
          <div
            data-cover-card=""
            className="cover-card relative w-full max-w-[820px] bg-[var(--surface-pure)] md:p-6"
          >
            <div className="cover-frame cover-pale relative aspect-[3/4] w-full overflow-hidden bg-[#161616]">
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
                className="cover-scrim pointer-events-none absolute inset-0"
              />

              {/* Cover typography overlay */}
              <div className="cover-overlay absolute inset-0 flex flex-col justify-between p-5 text-[var(--ink-on-photo)] sm:p-9">
                {/* Top: Huge Didone Masthead + Script Subtitle */}
                <div className="relative">
                  <h1
                    data-masthead=""
                    className="cover-masthead relative font-display text-center text-[clamp(76px,17vw,196px)] leading-[0.82] tracking-[-0.01em] text-white"
                  >
                    {MASTHEAD}
                  </h1>
                  <p
                    data-cover-script=""
                    className="cover-subtitle font-script mt-4 pr-2 text-right text-[clamp(30px,5.2vw,60px)] leading-none text-white sm:mt-5 sm:pr-4"
                  >
                    {ISSUE_META.subtitle.split(" ").map((word, i, words) => (
                      <React.Fragment key={i}>
                        <span className="cover-subtitle-word">{word}</span>
                        {i < words.length - 1 ? " " : null}
                      </React.Fragment>
                    ))}
                  </p>
                </div>

                {/* Middle: Cover Headlines (Left: New Face of Elegance / Right: Paris Couture) */}
                <div className="cover-headlines my-auto grid grid-cols-2 items-end gap-4 py-6">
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

                  <div className="cover-right space-y-2 text-right">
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
                      className="ml-auto max-w-[240px] text-[16px] leading-[1.35] tracking-[0.06em] uppercase text-white/90"
                    >
                      {COVER_COPY.rightQuote}
                    </p>
                  </div>
                </div>

                {/* Bottom: Barcode + Exclusive Label (Left) & Fierce & Fearless (Right) */}
                <div className="space-y-4">
                  <div className="cover-bottom flex flex-wrap items-end justify-between gap-4">
                    {/* Left: Exclusive label + Barcode */}
                    <div data-cover-meta="" className="space-y-2.5">
                      <div className="cover-exclusive text-[16px] leading-[1.2] tracking-[0.12em] uppercase text-white/90">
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
                      <p className="cover-kicker text-[16px] tracking-[0.16em] uppercase text-white/90">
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
                    className="cover-colophon border-t border-white/30 pt-2.5 text-center text-[16px] tracking-[0.16em] uppercase text-white/85"
                  >
                    {ISSUE_META.editionLine}
                  </div>
                </div>
              </div>

              {/* Same framing and motion as the cover photo; sits over the masthead only */}
              <div aria-hidden="true" className="cover-photo-wrap cover-cutout pointer-events-none">
                <div data-cover-parallax="" className="cover-photo-parallax">
                  <img
                    data-cover-photo=""
                    src="/images/cover-cutout-v1.webp"
                    alt=""
                    className="editorial-photo h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 2: THE INDEX — CONTENTS PAGE, RIGHT AFTER THE COVER
           ================================================================ */}
        <section
          id="index"
          data-spread=""
          aria-labelledby="index-heading"
          className="paper-spread relative overflow-hidden"
        >
          {/* Architectural pale grey right accent band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 hidden h-full w-[34%] bg-[var(--surface-block)]/65 lg:block"
          />

          <div className="relative z-10">
            <SpreadFolio number={INDEX_COPY.folio} name="INDEX" right="CONTENTS" />

            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p data-script-reveal="" className="index-script font-script text-[clamp(40px,5.5vw,64px)] leading-none text-[var(--ink-primary)]">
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
                className="editorial-body max-w-[380px] text-[var(--ink-secondary)]"
              >
                {INDEX_COPY.lead}
              </p>
            </div>

            <div className="mag-grid items-start">
              {/* Numbered contents list */}
              <div className="divide-y divide-[var(--rule-hairline)] border-y border-[var(--rule-hairline)] lg:col-span-7">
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
                      className={`group flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors duration-200 ${
                        isActive ? "text-[var(--ink-primary)]" : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-4 sm:gap-8">
                        <span className="index-thumb lg:hidden" aria-hidden="true">
                          <img
                            src={chapter.image}
                            alt=""
                            className="editorial-photo h-full w-full object-cover"
                          />
                        </span>
                        <span className="font-display text-[22px] tracking-[0.08em] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-primary)]">
                          {chapter.number}
                        </span>
                        <div className="min-w-0">
                          <span className="block font-display text-[26px] leading-[1.1] transition-transform duration-300 group-hover:translate-x-2 sm:text-[36px]">
                            {chapter.title}
                          </span>
                          <span className="mt-1 block text-[16px] leading-[1.4] text-[var(--ink-muted)]">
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

              {/* Live editorial preview plate (desktop) */}
              <div className="hidden space-y-4 lg:col-span-5 lg:block">
                <div
                  data-reveal-frame=""
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[#181818]"
                >
                  <img
                    ref={indexPreviewImgRef}
                    src={currentChapter.image}
                    alt={currentChapter.alt}
                    className="editorial-photo h-full w-full object-cover"
                  />
                </div>
                <div data-caption-reveal="" className="index-preview-caption grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 text-[16px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                  <span className="text-balance">{currentChapter.number} — {currentChapter.title}</span>
                  <span className="whitespace-nowrap text-right">{currentChapter.page}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 3: THE SEASON — TRENDS 2026
           ================================================================ */}
        <section
          id="season"
          data-spread=""
          aria-labelledby="season-heading"
          className="paper-spread relative overflow-hidden"
        >
          {/* Architectural top-left pale grey vertical block from the reference */}
          <div
            data-season-block=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-5 h-[220px] w-[140px] bg-[var(--surface-block)] sm:left-9 sm:h-[330px] sm:w-[230px] lg:left-9 lg:h-[370px] lg:w-[260px]"
          />

          <div className="relative z-10">
            <SpreadFolio number={SEASON_COPY.folio} name="SEASON" right={`${MASTHEAD} · ${ISSUE_META.year}`} />

            {/* Huge script "The" + Didone "SEASON" + tracked "TRENDS 2026" */}
            <div className="mb-10 sm:mb-14 lg:pl-8">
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

            {/* Editorial spread: text left, ivory-suit portrait right; photo first on mobile */}
            <div className="mag-grid items-start">
              <div className="order-2 space-y-6 lg:order-1 lg:col-span-5 lg:pt-2">
                <div
                  data-draw-rule=""
                  className="h-px w-full bg-[var(--rule-hairline)]"
                />
                <blockquote data-split-lines="" className="season-pull font-display text-[var(--ink-primary)]">
                  “{SEASON_COPY.pullQuote}”
                </blockquote>
                {SEASON_COPY.paragraphs.map((para, i) => (
                  <p
                    key={i}
                    data-split-lines=""
                    className="editorial-body text-[var(--ink-secondary)]"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Photo with credit: vertical beside it on desktop, horizontal caption under it on mobile */}
              <div className="season-photo order-1 flex items-end gap-3 lg:order-2 lg:col-span-7 lg:gap-4">
                <p data-caption-reveal="" className="season-credit vertical-editorial shrink-0 pb-2 text-[16px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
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
            SECTION 4: THE POWER ISSUE
           ================================================================ */}
        <section
          id="power"
          data-spread=""
          aria-labelledby="power-heading"
          className="paper-spread relative overflow-hidden"
        >
          <SpreadFolio number={POWER_COPY.folio} name="POWER" right="FEATURE PORTFOLIO" />

          {/* Upper spread: vertical rotated title + script byline on left, commanding 4:5 portrait on right */}
          <div className="power-grid">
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

            {/* 4:5 editorial portrait with subtle parallax */}
            <div
              data-reveal-frame=""
              className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--surface-block)]"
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
          <div className="mt-10 border-t border-[var(--rule-hairline)] pt-8 sm:mt-12">
            <div className="mag-grid">
              {POWER_COPY.columns.map((col, idx) => (
                <p
                  key={idx}
                  data-split-lines=""
                  className="editorial-body text-[var(--ink-secondary)] md:col-span-6"
                >
                  {col}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 5: THE LOOKBOOK — MONOCHROME GALLERY + LIGHTBOX
           ================================================================ */}
        <section
          id="lookbook"
          data-spread=""
          aria-labelledby="lookbook-heading"
          className="paper-spread relative overflow-hidden"
        >
          <SpreadFolio number={LOOKBOOK_COPY.folio} name="LOOKBOOK" right="GALLERY PLATES" />

          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p data-script-reveal="" className="font-script mb-2 text-[clamp(40px,5.5vw,64px)] leading-none text-[var(--ink-primary)]">
                {LOOKBOOK_COPY.scriptPrefix}
              </p>
              <h2
                id="lookbook-heading"
                data-split-chars=""
                className="lookbook-title font-display leading-[0.9] tracking-[0.03em] whitespace-nowrap text-[var(--ink-primary)]"
              >
                {LOOKBOOK_COPY.headline}
              </h2>
            </div>
            <p
              data-split-lines=""
              className="editorial-body max-w-[400px] text-[var(--ink-secondary)]"
            >
              {LOOKBOOK_COPY.lead}
            </p>
          </div>

          {/* Asymmetric 2x2 editorial contact sheet, square corners */}
          <div className="mag-grid">
            {LOOKBOOK_COPY.frames.map((frame, idx) => (
              <figure
                key={frame.id}
                className={`md:col-span-6 ${idx % 2 === 1 ? "md:mt-14" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${frame.title} in lightbox`}
                  className="group block w-full cursor-pointer text-left"
                >
                  <div
                    data-reveal-frame=""
                    className={`relative ${frame.aspect} w-full overflow-hidden bg-[var(--surface-block)]`}
                  >
                    <img
                      src={frame.image}
                      alt={frame.alt}
                      className={`editorial-photo h-full w-full ${frame.fit === "contain" ? "object-contain" : "object-cover"} transition-transform duration-700 ease-out group-hover:scale-105`}
                    />
                  </div>
                  <figcaption data-caption-reveal="" className="mt-4 flex items-baseline justify-between gap-4 border-t border-[var(--rule-hairline)] pt-3">
                    <div>
                      <span className="block font-display text-[26px] leading-tight text-[var(--ink-primary)]">
                        {frame.title}
                      </span>
                      <span className="mt-1 block text-[16px] leading-[1.5] text-[var(--ink-muted)]">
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

          {/* Full-bleed landscape band: the oak on rolling hills */}
          <figure className="lookbook-band relative mt-16 -mx-9 md:mt-24">
            <div data-reveal-frame="" className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface-block)]">
              <img
                src={LOOKBOOK_BAND.image}
                alt={LOOKBOOK_BAND.alt}
                className="editorial-photo h-full w-full object-cover"
              />
            </div>
            <figcaption data-caption-reveal="" className="mx-9 mt-4 flex items-baseline justify-between gap-4 border-t border-[var(--rule-hairline)] pt-3">
              <div>
                <span className="block font-display text-[26px] leading-tight text-[var(--ink-primary)]">
                  {LOOKBOOK_BAND.title}
                </span>
                <span className="mt-1 block text-[16px] leading-[1.5] text-[var(--ink-muted)]">
                  {LOOKBOOK_BAND.caption}
                </span>
              </div>
              <span className="shrink-0 text-[16px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                {LOOKBOOK_BAND.number}
              </span>
            </figcaption>
          </figure>
        </section>

        {/* ================================================================
            SECTION 6: CONTACT SPREAD — CLICK TO DROP LIPSTICK-KISS ENVELOPE
           ================================================================ */}
        <section
          id="contact"
          data-spread=""
          aria-labelledby="contact-heading"
          className="paper-spread relative overflow-hidden"
        >
          <SpreadFolio number={CONTACT_COPY.folio} name="CONTACT" right="CORRESPONDENCE" />

          <div className="mx-auto max-w-3xl text-center">
            <p data-script-reveal="" className="font-script mb-1 text-[clamp(42px,6vw,68px)] leading-none text-[var(--seal-crimson)]">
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
              className="editorial-body mx-auto mt-6 text-[var(--ink-secondary)]"
            >
              {CONTACT_COPY.lead}
            </p>

            {/* Sealed envelope preview trigger: kiss sits on the flap point */}
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                data-contact-envelope-card=""
                onClick={() => setEnvelopeOpen(true)}
                aria-label="Write to the editors"
                className="envelope-photo-card group relative block aspect-[1600/1156] w-full max-w-[540px] cursor-pointer text-center transition-transform duration-500 ease-out hover:-translate-y-2"
              >
                <img
                  src="/images/envelope.webp"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                />
                <span data-contact-kiss="" className="kiss-on-flap">
                  <LipstickKiss png={kissPng} className="kiss-contact" />
                </span>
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
      <EnvelopeModal open={envelopeOpen} onClose={() => setEnvelopeOpen(false)} kissPng={kissPng} />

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
