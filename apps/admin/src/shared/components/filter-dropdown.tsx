"use client";

import { KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from "react";

interface FilterDropdownOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  value: string;
  options: FilterDropdownOption[];
  ariaLabel: string;
  onChange: (value: string) => void;
  className?: string;
  triggerClassName?: string;
}

export function FilterDropdown({
  value,
  options,
  ariaLabel,
  onChange,
  className = "",
  triggerClassName = "",
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  const handleOptionsKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const optionButtons = Array.from(
      optionsRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? []
    );
    if (optionButtons.length === 0) return;

    const focusedIndex = optionButtons.indexOf(document.activeElement as HTMLButtonElement);
    const currentIndex =
      focusedIndex >= 0
        ? focusedIndex
        : Math.max(
            0,
            optionButtons.findIndex((button) => button.getAttribute("aria-selected") === "true")
          );
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown")
      nextIndex = (currentIndex + 1 + optionButtons.length) % optionButtons.length;
    if (event.key === "ArrowUp")
      nextIndex = (currentIndex - 1 + optionButtons.length) % optionButtons.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = optionButtons.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      optionButtons[nextIndex].focus();
      optionButtons[nextIndex].scrollIntoView({ block: "nearest" });
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const selectedButton = optionsRef.current?.querySelector<HTMLButtonElement>(
      '[role="option"][aria-selected="true"]'
    );
    selectedButton?.focus({ preventScroll: true });
    selectedButton?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [isOpen]);

  return (
    <div ref={rootRef} className={`relative flex-1 min-w-0 sm:flex-none sm:w-auto ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg border border-border bg-background-secondary px-4 py-2 text-left text-sm text-foreground transition-colors hover:bg-background-tertiary focus:outline-none focus:border-gold-500 sm:min-w-36 ${triggerClassName}`}
      >
        <span className="truncate">{selectedOption?.label ?? ariaLabel}</span>
        <svg
          className={`h-4 w-4 shrink-0 text-foreground-tertiary transition-transform ${isOpen ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.22 7.22a.75.75 0 0 1 1.06 0L10 10.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {isOpen && (
        <div
          ref={optionsRef}
          role="listbox"
          aria-label={ariaLabel}
          onKeyDown={handleOptionsKeyDown}
          className="absolute left-0 top-full z-50 mt-2 max-h-44 w-full max-w-full min-w-0 overscroll-contain overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-background-secondary p-1.5 shadow-xl"
        >
          {options.map((option) => (
            <button
              key={option.value || "all"}
              type="button"
              role="option"
              aria-selected={value === option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`flex min-h-10 w-full min-w-0 items-center justify-between gap-3 rounded-md px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${value === option.value ? "bg-gold-500/15 text-gold-300" : "text-foreground hover:bg-background-tertiary"}`}
            >
              <span className="truncate">{option.label}</span>
              {value === option.value && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
