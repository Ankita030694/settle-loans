"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ChevronDown } from "lucide-react";

/** The rest of a list behind one button. The button stays below the list: "See 5 more", then "See less". */
export default function SeeMore({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  const toggle = () => {
    const before = button.current?.getBoundingClientRect().top ?? 0;
    flushSync(() => setOpen(!open));
    // When the list closes, keep the button under the finger instead of jumping down the page.
    if (open && button.current) window.scrollBy({ top: button.current.getBoundingClientRect().top - before, behavior: "instant" });
  };

  return (
    <div className="see-more">
      <div id={id} hidden={!open}>{children}</div>
      <button ref={button} type="button" aria-expanded={open} aria-controls={id} onClick={toggle}>
        {open ? "See less" : label}
        <ChevronDown className="icon" size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
