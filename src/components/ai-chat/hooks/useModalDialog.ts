import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

/**
 * Keeps a native <dialog> in sync with `open`: locks the page scroll,
 * animates the panel in and moves focus to `initialFocus`.
 */
export function useModalDialog(
  open: boolean,
  initialFocus: RefObject<HTMLElement | null>,
) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    if (!el.open) el.showModal();

    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!reduce && panelRef.current)
      gsap.fromTo(
        panelRef.current,
        { autoAlpha: 0, y: 24, scale: 0.98 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform",
        },
      );

    const id = requestAnimationFrame(() => initialFocus.current?.focus());
    return () => {
      cancelAnimationFrame(id);
      root.style.overflow = previous;
    };
  }, [open, initialFocus]);

  return { dialogRef, panelRef };
}
