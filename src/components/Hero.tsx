"use client";

import Image from 'next/image';
import React, { useState } from 'react';
import ContactForm from './ContactForm';
import HeroAlarmCards from './HeroAlarmCards';

const SATOSHI_STYLE = { fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' };

// Desktop illustration box: max-w-7xl container minus its padding (sm:px-6 / lg:px-8) and the grid's px-8.
const DESKTOP_ILLUSTRATION_SIZES =
  '(min-width: 1280px) 1152px, (min-width: 1024px) calc(100vw - 128px), calc(100vw - 112px)';

export default function Hero() {
  const [isFixed, setIsFixed] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#2E2E2E] min-h-screen md:min-h-0 md:pt-[18vh] transition-colors duration-700 flex flex-col">
      {/* Bubble Effect */}
      <div
        className={`
          absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
          w-[200vmax] h-[200vmax] bg-[#1F5EFF] rounded-full
          transition-transform duration-1000 ease-in-out pointer-events-none z-0
          ${isFixed ? 'scale-100' : 'scale-0'}
        `}
        style={{ transformOrigin: 'center' }}
      />

      {/*
        =========================================
        SHARED HEADLINE (ALL BREAKPOINTS)
        One H1 in the DOM. On mobile it sits above the CTA and the alarm cards.
        =========================================
      */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-12 sm:px-6 md:pt-12 md:pb-0 lg:px-8">
        <div className="flex flex-col items-center text-center space-y-6 md:space-y-8">
          <div className="relative w-full">
            <h1
              className={`
                max-w-5xl mx-auto font-black leading-[1.1]
                ${isFixed ? 'text-3xl text-white' : 'text-4xl text-[#DEDEDE]'}
                md:tracking-tight md:text-[#DEDEDE] md:text-[clamp(50px,7.5vh,75px)]
                md:transition-all md:duration-700 md:ease-in-out
              `}
              style={SATOSHI_STYLE}
            >
              {isFixed ? "Settle Your Loans with Confidence and Clarity" : "Facing pressure from lenders or recovery agents?"}
            </h1>
          </div>

          <p
            className={`
              max-w-3xl px-2 font-normal leading-normal text-lg text-[#DEDEDE] transition-opacity duration-700
              md:px-0 md:leading-[1.07] md:text-[clamp(22px,3vh,27px)]
              ${isFixed ? 'hidden md:block' : ''}
            `}
            style={SATOSHI_STYLE}
          >
            {isFixed
              ? "We help you negotiate with lenders and resolve outstanding loans through a transparent, guided, and lawful settlement process."
              : "You don’t have to navigate legal notices and financial stress alone. We help you find a structured, lawful way forward."}
          </p>

          {/*
            =========================================
            DESKTOP TOGGLE + ILLUSTRATION (MD AND UP)
            Images are lazy (not preloaded): the block is display:none on mobile, so phones never fetch them.
            =========================================
          */}
          <div className="hidden md:flex flex-col items-center gap-8 w-full">
            <div className="relative z-20 transition-transform duration-300">
              {!isFixed && (
                <div className="absolute inset-0 bg-blue-500 rounded-full blur-3xl animate-pulse-glow -z-10" />
              )}
              <button
                onClick={() => setIsFixed(!isFixed)}
                className={`relative inline-flex items-center h-20 w-50 rounded-full transition-all duration-300 ease-in-out focus:outline-none border-1
                  ${isFixed ? 'bg-[#2E2E2E] border-[#2E2E2E]' : 'bg-[#1F5EFF] border-[#1F5EFF]'}
                `}
              >
                <span className="sr-only">Fix it toggle</span>
                {!isFixed && (
                  <span
                    className={`absolute transition-all duration-300 ease-in-out font-black text-2xl text-white right-8`}
                  >
                    FIX IT
                  </span>
                )}
                <div
                  className={`
                    absolute top-[6px] left-[6px] h-16 w-16 rounded-full bg-white transition-transform duration-500 ease-in-out shadow-sm
                    ${isFixed ? 'translate-x-[120px]' : 'translate-x-0'}
                    ${!isFixed ? 'animate-amoeba' : ''}
                  `}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 w-full mx-auto px-8 -mt-[9vh] place-items-center">
              <div
                className={`col-start-1 row-start-1 transition-opacity duration-700 w-full flex justify-center ${isFixed ? 'opacity-0' : 'opacity-90'}`}
              >
                <Image
                  src="/hero-desktop-pressure.webp"
                  alt="Loan pressure illustration"
                  width={1728}
                  height={616}
                  sizes={DESKTOP_ILLUSTRATION_SIZES}
                  fetchPriority="high"
                  className="h-auto w-full max-h-[50vh] object-contain"
                />
              </div>
              <div
                className={`col-start-1 row-start-1 transition-opacity duration-700 w-full flex justify-center ${isFixed ? 'opacity-90' : 'opacity-0'}`}
              >
                <Image
                  src="/hero-desktop-relief.webp"
                  alt="Loan settlement illustration"
                  width={1728}
                  height={616}
                  sizes={DESKTOP_ILLUSTRATION_SIZES}
                  fetchPriority="low"
                  className="h-auto w-full max-h-[50vh] object-contain"
                />
              </div>
            </div>
          </div>

          {/*
            =========================================
            MOBILE CTA + ALARM CARDS / FORM (BELOW MD)
            =========================================
          */}
          <div className="md:hidden w-full flex flex-col items-center gap-8">
            {!isFixed ? (
              <>
                {/* FIX IT Toggle */}
                <div className="relative z-20 mt-4">
                  <div className="absolute inset-0 bg-blue-500 rounded-full blur-2xl animate-pulse-glow -z-10" />
                  <button
                    onClick={() => setIsFixed(true)}
                    className="relative inline-flex items-center h-16 w-40 rounded-full bg-[#1F5EFF] border-2 border-[#1F5EFF] transition-all duration-300 focus:outline-none"
                  >
                    <span className="absolute font-black text-xl text-white right-6">FIX IT</span>
                    <div className="absolute top-[4px] left-[4px] h-12 w-12 rounded-full bg-white shadow-sm animate-amoeba" />
                  </button>
                </div>

                <HeroAlarmCards />
              </>
            ) : (
              /* Form View (Active). text-left: the shared headline column is text-center. */
              <div className="w-full text-left">
                <ContactForm
                  variant="simple"
                  onCancel={() => setIsFixed(false)}
                  showCloseButton={true}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
