import { useLayoutEffect, useRef, useState } from "react";
import {autoUpdate, computePosition, flip, offset, shift, size} from "@floating-ui/react-dom";
import { createPortal } from "react-dom";

export default function FloatingPanel({
  anchorRef,
  onClose,
  children,
  id,
  label = "Lựa chọn",
  preferredWidth,
  heightLimit = 420,
}) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);

  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;

    if (!anchor || !panel) return;

    let revision = 0;
    function updatePosition() {
      const current = ++revision;
      const width = Math.min(preferredWidth ?? anchor.getBoundingClientRect().width,
        (window.visualViewport?.width ?? window.innerWidth) - 24);
      panel.style.width = width + "px";
      computePosition(anchor, panel, {
        strategy: "fixed",
        placement: "bottom-start",
        middleware: [
          offset(8), flip({padding:12, crossAxis:false}), shift({padding:12}),
          size({padding:12, apply({availableHeight}) {
            if (current === revision) panel.style.maxHeight = Math.max(0, Math.min(heightLimit,availableHeight)) + "px";
          }}),
        ],
      }).then(({x,y}) => {
        if (current === revision) setPosition({left:x,top:y});
      });
    }

    function dismissOutside(event) {
      if (anchor.contains(event.target) || panel.contains(event.target)) {
        return;
      }

      closeRef.current();
    }

    const cleanup = autoUpdate(anchor, panel, updatePosition);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);

    const frame = requestAnimationFrame(() => {
      const target =
        panel.querySelector('[aria-pressed="true"]:not(:disabled)') ||
        panel.querySelector("button:not(:disabled)");

      target?.focus({ preventScroll: true });
      if (target) panel.scrollTop = Math.max(0, target.offsetTop - panel.clientHeight / 2 + target.offsetHeight / 2);
    });

    return () => {
      cancelAnimationFrame(frame);
      revision++;
      cleanup();
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
    };
  }, [anchorRef, preferredWidth, heightLimit]);

  return createPortal(
    <div
      ref={panelRef}
      data-floating-panel=""
      id={id}
      role="group"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();

          closeRef.current();
          anchorRef.current?.focus({ preventScroll: true });
        }
      }}
      style={{
        position: "fixed",
        left: position?.left ?? 0,
        top: position?.top ?? 0,
        visibility: position ? "visible" : "hidden",
        zIndex: 100,
      }}
      className="overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-2 text-slate-950 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      {children}
    </div>,
    document.body,
  );
}
