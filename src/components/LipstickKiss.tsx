import React from "react";

interface LipstickKissProps {
  className?: string;
  /** True when public/images/lipstick-kiss.png (transparent AI print) exists at build time. */
  png?: boolean;
}

/**
 * AI-generated lipstick kiss print.
 * Preferred: transparent PNG at /images/lipstick-kiss.png, drawn with mix-blend-mode: normal.
 * Fallback until that file exists: the current kiss photo on cream paper, blended with multiply
 * so the paper drops out against the envelope.
 */
export function LipstickKiss({ className = "", png = false }: LipstickKissProps) {
  return (
    <img
      src={png ? "/images/lipstick-kiss.png" : "/images/lipstick-kiss-crop.jpg"}
      alt="Red lipstick kiss print"
      draggable={false}
      className={(png ? "kiss-print kiss-print-png " : "kiss-print ") + className}
    />
  );
}
