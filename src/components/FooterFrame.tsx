"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isAppStylePath } from "@/lib/app-style";

/** The footer's outer box: cream on the app-style pages, the white rounded box everywhere else. */
export default function FooterFrame({ children }: { children: ReactNode }) {
  const look = isAppStylePath(usePathname())
    ? "bg-[#FFFDF4] pt-8 pb-28 md:pb-[60px] max-lg:[&_.footer-columns]:gap-0 max-lg:[&_.footer-first]:pb-5"
    : "bg-white pt-8 md:pt-[60px] pb-8 md:pb-[60px] rounded-t-[20px] md:rounded-t-[40px]";
  return <footer className={`w-full px-4 md:px-[50px] mb-0 overflow-hidden overflow-x-hidden max-w-full ${look}`}>{children}</footer>;
}
