'use client';

import React from 'react';
import { MascotMood, ThemeId } from '@/lib/types';

interface MascotIllustrationProps {
  theme: ThemeId;
  mood: MascotMood;
  size?: number;
}

export function MascotThumbnail({ theme }: { theme: ThemeId }) {
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md overflow-hidden shrink-0">
      <MascotIllustration theme={theme} mood="happy" size={24} />
    </span>
  );
}

export function MascotIllustration({ theme, mood, size = 132 }: MascotIllustrationProps) {
  if (theme === 'default') return null;

  const isHappy = mood === 'happy';
  const isCautious = mood === 'cautious';

  if (theme === 'halloween') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Spooky mascot (${mood})`}
      >
        {/* Witch hat */}
        <path d="M40 46L70 10L98 46H40Z" fill="#3B0764" stroke="#F97316" strokeWidth="2.5" />
        <ellipse cx="70" cy="46" rx="40" ry="9" fill="#581C87" stroke="#F97316" strokeWidth="2.5" />
        <path d="M52 38H88L91 44H49L52 38Z" fill="#F97316" />
        {/* Pumpkin body */}
        <ellipse cx="70" cy="90" rx="44" ry="36" fill="#EA580C" />
        <ellipse cx="70" cy="90" rx="30" ry="36" fill="#F97316" />
        <ellipse cx="70" cy="90" rx="15" ry="36" fill="#FB923C" />
        {/* Eyes */}
        {isHappy ? (
          <>
            <polygon points="48,80 58,72 62,84" fill="#FEF08A" />
            <polygon points="92,80 82,72 78,84" fill="#FEF08A" />
            <path
              d="M48 98C56 108 84 108 92 98"
              stroke="#FEF08A"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        ) : isCautious ? (
          <>
            <circle cx="55" cy="80" r="6" fill="#FEF08A" />
            <circle cx="85" cy="80" r="6" fill="#FEF08A" />
            <line x1="52" y1="101" x2="88" y2="101" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M46 76L62 84L46 88Z" fill="#FEF08A" />
            <path d="M94 76L78 84L94 88Z" fill="#FEF08A" />
            <path d="M48 106L58 98L68 106L78 98L92 106" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </svg>
    );
  }

  if (theme === 'wfc') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Cafe mascot (${mood})`}
      >
        {/* Cat ears */}
        <path d="M36 52L46 22L64 42Z" fill="#6F4E37" />
        <path d="M104 52L94 22L76 42Z" fill="#6F4E37" />
        {/* Head */}
        <circle cx="70" cy="68" r="36" fill="#8B5E3C" />
        <ellipse cx="70" cy="76" rx="22" ry="16" fill="#F5E6D3" />
        {/* Eyes */}
        {isHappy ? (
          <>
            <path d="M50 62C53 57 59 57 62 62" stroke="#201B12" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M78 62C81 57 87 57 90 62" stroke="#201B12" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="56" cy="62" r="4.5" fill="#201B12" />
            <circle cx="84" cy="62" r="4.5" fill="#201B12" />
          </>
        )}
        <polygon points="66,70 74,70 70,75" fill="#D97706" />
        {isHappy ? (
          <path d="M62 79C66 84 74 84 78 79" stroke="#201B12" strokeWidth="2.5" strokeLinecap="round" />
        ) : isCautious ? (
          <line x1="63" y1="81" x2="77" y2="81" stroke="#201B12" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path d="M62 84C66 79 74 79 78 84" stroke="#201B12" strokeWidth="2.5" strokeLinecap="round" />
        )}
        {/* Coffee Cup */}
        <rect x="46" y="96" width="48" height="30" rx="8" fill="#FFFFFF" stroke="#382216" strokeWidth="3" />
        <path d="M94 103H102C106 103 106 118 102 118H94" stroke="#382216" strokeWidth="3" />
        <path d="M58 90C58 84 62 84 62 78" stroke="#A67B5B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M72 90C72 84 76 84 76 78" stroke="#A67B5B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'wfa') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Nomad mascot (${mood})`}
      >
        {/* Sun halo */}
        <circle cx="70" cy="68" r="48" fill="#BAE6FD" opacity="0.7" />
        {/* Fox ears */}
        <path d="M36 56L44 24L64 46Z" fill="#EA580C" />
        <path d="M104 56L96 24L76 46Z" fill="#EA580C" />
        {/* Fox face */}
        <ellipse cx="70" cy="74" rx="36" ry="30" fill="#F97316" />
        <path d="M36 78C46 96 60 104 70 104C80 104 94 96 104 78C92 72 80 78 70 84C60 78 48 72 36 78Z" fill="#FFF7ED" />
        {/* Sunglasses when happy */}
        {isHappy ? (
          <>
            <rect x="44" y="62" width="22" height="13" rx="4" fill="#0F172A" />
            <rect x="74" y="62" width="22" height="13" rx="4" fill="#0F172A" />
            <line x1="66" y1="67" x2="74" y2="67" stroke="#0F172A" strokeWidth="3" />
          </>
        ) : (
          <>
            <circle cx="55" cy="68" r="4.5" fill="#0F172A" />
            <circle cx="85" cy="68" r="4.5" fill="#0F172A" />
          </>
        )}
        <circle cx="70" cy="86" r="4.5" fill="#0F172A" />
        {isHappy ? (
          <path d="M62 94C66 98 74 98 78 94" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        ) : isCautious ? (
          <line x1="63" y1="95" x2="77" y2="95" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path d="M62 98C66 93 74 93 78 98" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  // Office theme (wfo)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`Office mascot (${mood})`}
    >
      {/* Shiba ears */}
      <path d="M36 52L46 22L64 44Z" fill="#D97706" />
      <path d="M104 52L94 22L76 44Z" fill="#D97706" />
      {/* Head */}
      <circle cx="70" cy="68" r="35" fill="#F59E0B" />
      <ellipse cx="70" cy="78" rx="26" ry="20" fill="#FEF3C7" />
      {isHappy ? (
        <>
          <path d="M50 63C53 58 59 58 62 63" stroke="#0B1C30" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M78 63C81 58 87 58 90 63" stroke="#0B1C30" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="56" cy="63" r="4.5" fill="#0B1C30" />
          <circle cx="84" cy="63" r="4.5" fill="#0B1C30" />
        </>
      )}
      <circle cx="70" cy="74" r="4.5" fill="#0B1C30" />
      {isHappy ? (
        <path d="M62 82C66 87 74 87 78 82" stroke="#0B1C30" strokeWidth="2.5" strokeLinecap="round" />
      ) : isCautious ? (
        <line x1="63" y1="84" x2="77" y2="84" stroke="#0B1C30" strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path d="M62 87C66 82 74 82 78 87" stroke="#0B1C30" strokeWidth="2.5" strokeLinecap="round" />
      )}
      {/* Shirt collar & tie */}
      <path d="M44 106H96L104 128H36L44 106Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <polygon points="70,104 76,112 70,128 64,112" fill="#2B3990" />
    </svg>
  );
}
