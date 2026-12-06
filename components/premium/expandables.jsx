"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Plus } from "lucide-react";
import { fxClass } from "./button";

function SmartLink({ href, native = false, children, ...props }) {
  if (native || /^(https?:|mailto:|#)/.test(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

function useDismiss(ref, open, setOpen) {
  useEffect(() => {
    if (!open) return;
    function onDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, setOpen]);
}

/* Circle that grows into a pill and reveals its label */
export function ExpandIconButton({
  icon,
  label,
  href,
  native = false,
  onClick,
  tone = "blue",
  className = "",
}) {
  const inner = (
    <>
      <span className="fx-xbtn-icon">{icon}</span>
      <span className="fx-xbtn-label">{label}</span>
    </>
  );
  const cls = `fx-xbtn ${className}`;

  if (href) {
    return (
      <SmartLink href={href} native={native} className={cls} data-tone={tone} aria-label={label}>
        {inner}
      </SmartLink>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls} data-tone={tone} aria-label={label}>
      {inner}
    </button>
  );
}

/* Animated dropdown. Use `items` for links, or pass `children` for custom content. */
export function DropdownButton({
  label,
  icon,
  items,
  children,
  variant = "glass",
  tone = "blue",
  size = "md",
  align = "left",
  hideLabelOnMobile = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const menuId = useId();
  useDismiss(ref, open, setOpen);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        data-tone={tone}
        className={fxClass({ variant, size: label ? size : "icon", className })}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label ? undefined : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {icon}
        {label ? (
          <span className={hideLabelOnMobile ? "hidden sm:inline" : undefined}>{label}</span>
        ) : null}
        {label ? (
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        ) : null}
      </button>

      <div
        id={menuId}
        role="menu"
        data-open={open}
        className={`fx-menu top-full mt-2 ${align === "right" ? "right-0" : "left-0"}`}
      >
        {items
          ? items.map((it) => (
              <SmartLink
                key={it.label}
                href={it.href}
                native={it.native}
                role="menuitem"
                className="fx-menu-item"
                onClick={() => setOpen(false)}
              >
                {it.icon ? <span className="text-slate-300">{it.icon}</span> : null}
                <span>
                  <span className="block font-semibold">{it.label}</span>
                  {it.description ? (
                    <span className="block text-xs text-slate-400">{it.description}</span>
                  ) : null}
                </span>
              </SmartLink>
            ))
          : children}
      </div>
    </div>
  );
}

/* Floating action button with a speed dial. Every item has its own tone. */
export function FloatingActions({ items, className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(ref, open, setOpen);

  function runAction(item) {
    setOpen(false);
    if (item.action === "top") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div
      ref={ref}
      data-open={open}
      className={`fx-fab fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 ${className}`}
    >
      {items.map((it, i) => {
        const body = (
          <>
            <span className="fx-fab-chip">{it.label}</span>
            <span className="fx-fab-dot">{it.icon}</span>
          </>
        );
        const common = {
          className: "fx-fab-item",
          "data-tone": it.tone ?? "blue",
          style: { transitionDelay: open ? `${(items.length - 1 - i) * 50}ms` : "0ms" },
          tabIndex: open ? 0 : -1,
          "aria-hidden": !open,
        };
        return it.href ? (
          <SmartLink
            key={it.label}
            href={it.href}
            native={it.native}
            onClick={() => setOpen(false)}
            {...common}
          >
            {body}
          </SmartLink>
        ) : (
          <button key={it.label} type="button" onClick={() => runAction(it)} {...common}>
            {body}
          </button>
        );
      })}
      <button
        type="button"
        data-tone="light"
        className="fx-fab-main"
        aria-label={open ? "Close quick actions" : "Open quick actions"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Plus className="h-6 w-6" />
      </button>
    </div>
  );
}

/* Navigation pill with a sliding highlight and scroll-spy */
export function SlidingNav({ links }) {
  const itemRefs = useRef([]);
  const [active, setActive] = useState(null);
  const [hover, setHover] = useState(null);
  const [ind, setInd] = useState({ x: 0, w: 0, show: false });
  const target = hover ?? active;

  useEffect(() => {
    const els = links
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter(Boolean);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [links]);

  useEffect(() => {
    function measure() {
      const i = links.findIndex((l) => l.href.slice(1) === target);
      const el = i >= 0 ? itemRefs.current[i] : null;
      setInd(
        el
          ? { x: el.offsetLeft, w: el.offsetWidth, show: true }
          : (prev) => ({ ...prev, show: false })
      );
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [target, links]);

  return (
    <nav className="fx-slidenav" aria-label="Primary" onMouseLeave={() => setHover(null)}>
      <span
        className="fx-slidenav-ind"
        style={{ transform: `translateX(${ind.x}px)`, width: ind.w, opacity: ind.show ? 1 : 0 }}
        aria-hidden="true"
      />
      {links.map((l, i) => {
        const id = l.href.slice(1);
        return (
          <a
            key={l.href}
            href={l.href}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            data-active={target === id}
            onMouseEnter={() => setHover(id)}
            onFocus={() => setHover(id)}
            onBlur={() => setHover(null)}
          >
            {l.label}
          </a>
        );
      })}
    </nav>
  );
}