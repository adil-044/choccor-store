"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/catalog";

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.question ?? null);
  const reduce = useReducedMotion();

  return (
    <div className="mt-12 space-y-0 border-t border-[var(--line)]">
      {FAQ_ITEMS.map((item) => {
        const open = openId === item.question;
        return (
          <div key={item.question} className="border-b border-[var(--line)] py-2">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 py-3 text-left font-display text-2xl text-charcoal focus-ring rounded-sm"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : item.question)}
            >
              <span>{item.question}</span>
              <m.span
                animate={{ rotate: open ? 45 : 0 }}
                transition={{ duration: 0.25 }}
                className="text-muted"
                aria-hidden
              >
                +
              </m.span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <m.div
                  key="body"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-4 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
