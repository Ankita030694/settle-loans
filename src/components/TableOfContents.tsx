"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface TableOfContentsProps {
  items: { id: string; title: string }[];
}

// A section becomes "active" once its top edge has scrolled above this line (px from the viewport top).
const ACTIVE_LINE_PX = 160;
// Extends the observer root upwards past the top of any realistic page.
const ROOT_EXTEND_UP_PX = 1000000;

export function TableOfContents({ items = [] }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id || "");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // null until mounted (SSR renders every item); then only ids that exist in the document.
  const [presentIds, setPresentIds] = useState<Set<string> | null>(null);
  // Effect key: the list of ids, so a new-but-equal items array does not re-create the observer.
  const itemsKey = items.map((item) => item.id).join("\n");

  useEffect(() => {
    if (items.length === 0) return;

    // Skip TOC entries whose target section is not on the page (e.g. a removed #reviews block).
    const targets: { id: string; el: HTMLElement }[] = [];
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.id)) continue;
      const el = document.getElementById(item.id);
      if (el) {
        seen.add(item.id);
        targets.push({ id: item.id, el });
      }
    }
    setPresentIds(seen);
    if (targets.length === 0) return;
    setActiveId((current) => (seen.has(current) ? current : targets[0].id));

    if (typeof IntersectionObserver === "undefined") return;

    // Replaces the old scroll handler that measured every heading on every scroll event.
    // The observer root runs from far above the page down to ACTIVE_LINE_PX, so "intersecting" means
    // "top edge has scrolled above the line". Because the root is one contiguous band, a fast fling
    // cannot jump a target across it without an intersection change. display:none targets never
    // intersect, so they are never picked.
    const idByElement = new Map<Element, string>(targets.map(({ id, el }) => [el, id]));
    const started = new Map<string, boolean>();
    let observer: IntersectionObserver | null = null;

    const pickActive = () => {
      let current = targets[0].id;
      for (const { id } of targets) {
        if (started.get(id)) current = id;
      }
      setActiveId(current);
    };

    const observe = () => {
      observer?.disconnect();
      const bottomInset = Math.max(0, window.innerHeight - ACTIVE_LINE_PX);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = idByElement.get(entry.target);
            if (id) started.set(id, entry.isIntersecting);
          }
          pickActive();
        },
        { rootMargin: `${ROOT_EXTEND_UP_PX}px 0px -${bottomInset}px 0px`, threshold: 0 }
      );
      targets.forEach(({ el }) => observer?.observe(el));
    };

    observe();

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(observe, 200);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
    // Keyed on the ids (itemsKey) rather than the items array identity.
  }, [itemsKey]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const offset = 100;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
      setActiveId(id);
      setIsMobileMenuOpen(false);
    }
  };

  const visibleItems = presentIds ? items.filter((item) => presentIds.has(item.id)) : items;

  if (visibleItems.length === 0) return null;

  const activeItem = visibleItems.find(item => item.id === activeId) || visibleItems[0];

  return (
    <>
      {/* Desktop Sidebar TOC */}
      <div className="w-full space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-[#1F5EFF] mb-3 pb-2 border-b border-slate-100 flex items-center gap-2">
            <span>Contents Index</span>
          </div>
          <nav className="flex flex-col gap-1 max-h-[calc(100vh-320px)] overflow-y-auto pr-1">
            {visibleItems.map((heading) => {
              const isActive = activeId === heading.id;
              return (
                <a
                  key={heading.id}
                  href={`#${heading.id}`}
                  onClick={(e) => handleClick(e, heading.id)}
                  className={`text-xs py-1.5 px-2.5 rounded-lg border-l-2 transition-all duration-200 ease-in-out leading-snug ${
                    isActive
                      ? "border-[#1F5EFF] text-[#1F5EFF] font-bold bg-blue-50 shadow-xs"
                      : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  {heading.title}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Floating Section Navigator */}
      {/* Closed, it leaves the bottom-right corner to the WhatsApp button. */}
      <div className={`lg:hidden fixed bottom-6 left-4 z-[999] ${isMobileMenuOpen ? "right-4" : "right-[92px]"}`}>
        <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden transition-all duration-300 ${isMobileMenuOpen ? 'mb-4' : 'mb-0'}`}>
          {isMobileMenuOpen && (
            <div className="max-h-[60vh] overflow-y-auto p-4 bg-gray-50 border-b border-gray-100">
              <div className="flex flex-col gap-2">
                {visibleItems.map((heading) => {
                  const isActive = activeId === heading.id;
                  return (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      onClick={(e) => handleClick(e, heading.id)}
                      className={`block p-3 rounded-xl text-xs sm:text-sm transition-all ${
                        isActive
                          ? "bg-[#1F5EFF] text-white font-bold"
                          : "bg-white text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {heading.title}
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div className="w-full p-3 flex items-center justify-between gap-2 bg-white">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex-1 flex items-center justify-between text-[#2E2E2E] font-bold text-left min-w-0 pr-2"
              aria-label="Table of contents menu"
            >
              <div className="flex items-center gap-2 truncate">
                <span className="text-[10px] text-[#1F5EFF] uppercase tracking-wider font-black shrink-0">Jump To:</span>
                <span className="text-xs truncate">{activeItem?.title || "Contents"}</span>
              </div>
              {isMobileMenuOpen ? <ChevronDown size={18} className="shrink-0" /> : <ChevronUp size={18} className="shrink-0" /> }
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default TableOfContents;
