"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { isAppStylePath } from "@/lib/app-style";

/**
 * A titled group of footer links. On the app-style pages, on phones and tablets, it starts closed and opens
 * with a tap, so the page does not end in a very long list. The links are always in the HTML. Every other
 * page, and every computer screen, shows the group open as before.
 */
export default function FooterGroup({ title, className, titleClassName, children }: {
  title: string;
  className: string;
  titleClassName: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  if (!isAppStylePath(usePathname())) {
    return <div className={className}><div className={titleClassName}>{title}</div>{children}</div>;
  }
  return (
    <div className={`${className} max-lg:mt-0! max-lg:gap-0! max-lg:border-t max-lg:border-[#C7D9FF]! max-lg:pt-0!`}>
      <div className={`${titleClassName} max-lg:hidden`}>{title}</div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-[52px] w-full cursor-pointer items-center justify-between text-left text-[17px] font-bold text-[#171717] lg:hidden"
      >
        {title}
        <ChevronRight size={20} strokeWidth={2.5} aria-hidden="true" className={`transition-transform duration-150 ${open ? "rotate-90" : ""}`} />
      </button>
      <div className={open ? "max-lg:pb-5" : "max-lg:hidden"}>{children}</div>
    </div>
  );
}
