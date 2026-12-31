import React from "react";

interface LipstickKissProps {
  className?: string;
}

/**
 * AI-generated photograph of a red lipstick kiss on cream paper.
 * mix-blend-mode: multiply lets the cream paper drop out so the print sits on the envelope.
 */
export function LipstickKiss({ className = "" }: LipstickKissProps) {
  return (
    <img
      src="/images/lipstick-kiss-crop.jpg"
      alt="Red lipstick kiss print"
      draggable={false}
      className={"kiss-print " + className}
    />
  );
}
