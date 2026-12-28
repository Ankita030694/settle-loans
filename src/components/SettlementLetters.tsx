"use client";

import { useRef } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';

/*
 * A swipe row built on the browser's own scrolling (CSS scroll snap), in place of the old Swiper carousel.
 * The old one put a grey/dark filter and a 700 ms "transition: all" on every slide and a 30px blur glow on
 * the active one, which made the page stutter while scrolling on phones. Here nothing is filtered or
 * animated, and each picture is fetched at the size it is shown.
 */

const letters = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  src: `/settlement-letters/${i + 1}.jpg`,
  alt: `Settlement Letter ${i + 1}`
}));

export default function SettlementLetters() {
  const row = useRef<HTMLUListElement>(null);

  const move = (direction: 1 | -1) => {
    const list = row.current;
    if (!list) return;
    const card = list.querySelector('li');
    const step = card ? card.getBoundingClientRect().width + 16 : 276;
    list.scrollBy({ left: direction * step * 2, behavior: 'smooth' });
  };

  return (
    <section className="bg-[#2E2E2E] py-12 md:py-20">
      <div className="mx-auto mb-10 w-full max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="mx-auto mb-5 max-w-5xl text-[34px] font-black leading-[1.1] tracking-tight text-[#F2F2F2] sm:text-5xl lg:text-[56px]">
          Real Settlements. <br /> Real Results.
        </h2>
        <p className="mx-auto max-w-3xl text-lg leading-snug text-[#DEDEDE] md:text-[22px]">
          Explore verified settlement letters from clients who’ve successfully resolved their loans with SettleLoans.
        </p>
      </div>

      <ul
        ref={row}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pb-2 sm:px-6 lg:px-8"
      >
        {letters.map((letter) => (
          <li
            key={letter.id}
            className="w-[62vw] max-w-[260px] shrink-0 snap-center overflow-hidden rounded-xl bg-white sm:w-[240px] lg:w-[260px]"
            style={{ aspectRatio: '0.707' }}
          >
            <Image
              src={letter.src}
              alt={letter.alt}
              width={707}
              height={1000}
              sizes="(max-width: 640px) 62vw, 260px"
              className="h-full w-full object-contain"
            />
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Previous settlement letters"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#4A4A4A] bg-[#1A1A1A] text-white/80 transition-colors duration-150 hover:bg-[#3A3A3A] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/50"
        >
          <ArrowLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Next settlement letters"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#4A4A4A] bg-[#1A1A1A] text-white/80 transition-colors duration-150 hover:bg-[#3A3A3A] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1F5EFF]/50"
        >
          <ArrowRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
