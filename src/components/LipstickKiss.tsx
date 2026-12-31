"use client";

import React, { useId } from "react";

interface LipstickKissProps {
  className?: string;
}

/**
 * Hand-crafted realistic crimson lipstick kiss print SVG with organic pigment
 * edge displacement, Cupid's bow contour, fuller lower lip, and fine vertical
 * lip-crease negative space.
 */
export function LipstickKiss({ className = "w-28 h-20" }: LipstickKissProps) {
  const uid = useId().replace(/:/g, "");
  const filterId = `kiss-texture-${uid}`;
  const gradTopId = `kiss-top-${uid}`;
  const gradBotId = `kiss-bot-${uid}`;

  return (
    <svg
      viewBox="0 0 240 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Red lipstick kiss mark"
    >
      <defs>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.065 0.14"
            numOctaves={3}
            seed={14}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale={3.4}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <linearGradient id={gradTopId} x1="20" y1="30" x2="220" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8d121c" />
          <stop offset="32%" stopColor="#b81b29" />
          <stop offset="55%" stopColor="#a31521" />
          <stop offset="82%" stopColor="#c41e2e" />
          <stop offset="100%" stopColor="#85101a" />
        </linearGradient>
        <linearGradient id={gradBotId} x1="30" y1="84" x2="210" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8f121d" />
          <stop offset="40%" stopColor="#bc1c2b" />
          <stop offset="68%" stopColor="#a81623" />
          <stop offset="100%" stopColor="#7f0f18" />
        </linearGradient>
      </defs>

      <g filter={`url(#${filterId})`} opacity="0.93">
        {/* Upper lip — pronounced Cupid's bow with soft corner taper */}
        <path
          d="M16 74 C34 55, 62 24, 92 27 C106 28, 114 39, 120 42 C126 39, 134 28, 148 27 C178 24, 206 55, 224 74 C211 76, 193 74, 174 71 C154 68, 136 69, 120 71 C104 69, 86 68, 66 71 C47 74, 29 76, 16 74 Z"
          fill={`url(#${gradTopId})`}
        />

        {/* Lower lip — fuller, pillowy press impression */}
        <path
          d="M28 84 C49 85, 76 89, 120 89 C164 89, 191 85, 212 84 C202 106, 177 136, 120 137 C63 136, 38 106, 28 84 Z"
          fill={`url(#${gradBotId})`}
        />

        {/* Inner deeper pigment ridges for natural pressed-lip depth */}
        <path
          d="M44 69 C66 49, 86 38, 102 42 C111 44, 116 50, 120 51 C124 50, 129 44, 138 42 C154 38, 174 49, 196 69 C174 65, 148 63, 120 65 C92 63, 66 65, 44 69 Z"
          fill="#760c15"
          opacity="0.34"
        />
        <path
          d="M52 93 C74 96, 98 98, 120 98 C142 98, 166 96, 188 93 C176 113, 154 126, 120 127 C86 126, 64 113, 52 93 Z"
          fill="#760c15"
          opacity="0.28"
        />

        {/* Subtle organic lip-crease negative space lines (stationery paper showing through) */}
        <g stroke="#f5f0e8" strokeLinecap="round" opacity="0.62">
          {/* Upper lip creases */}
          <path d="M58 58 C61 48, 66 41, 70 36" strokeWidth="1.6" />
          <path d="M77 65 C79 51, 82 40, 86 31" strokeWidth="1.9" />
          <path d="M96 67 C97 53, 98 43, 100 33" strokeWidth="1.7" />
          <path d="M119 69 C119 59, 120 50, 120 44" strokeWidth="1.5" />
          <path d="M144 67 C143 53, 142 43, 140 33" strokeWidth="1.7" />
          <path d="M163 65 C161 51, 158 40, 154 31" strokeWidth="1.9" />
          <path d="M182 58 C179 48, 174 41, 170 36" strokeWidth="1.6" />

          {/* Lower lip creases */}
          <path d="M62 91 C65 104, 69 114, 74 122" strokeWidth="1.8" />
          <path d="M82 91 C84 106, 86 118, 90 129" strokeWidth="2.1" />
          <path d="M101 92 C102 108, 103 121, 104 133" strokeWidth="1.9" />
          <path d="M120 92 C120 109, 120 123, 120 135" strokeWidth="2.2" />
          <path d="M139 92 C138 108, 137 121, 136 133" strokeWidth="1.9" />
          <path d="M158 91 C156 106, 154 118, 150 129" strokeWidth="2.1" />
          <path d="M178 91 C175 104, 171 114, 166 122" strokeWidth="1.8" />
        </g>

        {/* Delicate blotches where paper grain lifts pigment */}
        <ellipse cx="107" cy="112" rx="6" ry="2.2" fill="#f5f0e8" opacity="0.32" transform="rotate(-12 107 112)" />
        <ellipse cx="136" cy="114" rx="7" ry="2.4" fill="#f5f0e8" opacity="0.28" transform="rotate(14 136 114)" />
        <ellipse cx="92" cy="52" rx="4.5" ry="1.8" fill="#f5f0e8" opacity="0.26" transform="rotate(-18 92 52)" />
        <ellipse cx="150" cy="52" rx="4.5" ry="1.8" fill="#f5f0e8" opacity="0.26" transform="rotate(18 150 52)" />
      </g>
    </svg>
  );
}
