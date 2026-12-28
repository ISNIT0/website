import { useEffect } from "react";

const MARGIN = 12; // keep cards this far from the viewport edges
const GAP = 10; // space between the underlined words and the card

/**
 * Places footnote hover cards (`.fn` > `.fn-card`, from the posts plugin) next to
 * the line you are pointing at, kept inside the viewport and flipped below the
 * words when there is no room above. CSS alone shows and hides them; this only
 * positions them, so without it they still open above the words.
 */
export function useFootnoteCards() {
  useEffect(() => {
    let open: { fn: HTMLElement; y?: number } | undefined;
    let frame = 0;

    const place = () => {
      frame = 0;
      if (!open) return;
      const { fn, y } = open;
      const card = fn.querySelector<HTMLElement>(".fn-card");
      if (!card) return;
      // A phrase can wrap: anchor to the line under the pointer, else the first line.
      const rects = [...fn.getClientRects()];
      const line = (y !== undefined && rects.find((r) => y >= r.top - 2 && y <= r.bottom + 2)) || rects[0];
      if (!line) return;
      card.style.position = "fixed";
      card.style.bottom = "auto";
      const { width, height } = card.getBoundingClientRect();
      const maxLeft = window.innerWidth - MARGIN - width;
      const left = Math.max(MARGIN, Math.min(maxLeft, line.left + line.width / 2 - width / 2));
      const below = line.top - GAP - height < MARGIN;
      card.style.left = `${left}px`;
      card.style.top = `${below ? line.bottom + GAP : line.top - GAP - height}px`;
      card.classList.toggle("fn-card-below", below);
    };
    const schedule = () => {
      if (open && !frame) frame = requestAnimationFrame(place);
    };
    const show = (fn: HTMLElement, y?: number) => {
      open = { fn, y };
      cancelAnimationFrame(frame);
      frame = 0;
      place();
    };

    const footnoteOf = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>(".fn") : null;

    const onPointerOver = (e: PointerEvent) => {
      const fn = footnoteOf(e.target);
      // Moving onto the card itself keeps it where it is.
      if (fn && open?.fn !== fn && !(e.target as Element).closest(".fn-card")) show(fn, e.clientY);
    };
    const onFocusIn = (e: FocusEvent) => {
      const fn = footnoteOf(e.target);
      if (fn) show(fn);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.activeElement instanceof HTMLElement && footnoteOf(document.activeElement)) {
        document.activeElement.blur();
      }
    };

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
}
