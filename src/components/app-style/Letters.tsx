"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

/** The 16 settlement letters in a row that people swipe; computers also get two arrow buttons. */
const LETTERS = Array.from({ length: 16 }, (_, i) => i + 1);

export default function Letters() {
  const row = useRef<HTMLUListElement>(null);

  const move = (direction: 1 | -1) => {
    const list = row.current;
    const card = list?.querySelector("li");
    if (!list || !card) return;
    list.scrollBy({ left: direction * (card.getBoundingClientRect().width + 16) * 3, behavior: "smooth" });
  };

  return (
    <>
      <ul ref={row} className="letters">
        {LETTERS.map((n) => (
          <li key={n}>
            <Image src={`/settlement-letters/${n}.jpg`} alt={`Settlement letter ${n}`} width={707} height={1000} sizes="(max-width: 767px) 40vw, 210px" />
          </li>
        ))}
      </ul>
      <div className="letters-arrows">
        <button type="button" onClick={() => move(-1)} aria-label="Previous settlement letters"><ArrowLeft className="icon" size={24} aria-hidden="true" /></button>
        <button type="button" onClick={() => move(1)} aria-label="Next settlement letters"><ArrowRight className="icon" size={24} aria-hidden="true" /></button>
      </div>
    </>
  );
}
