"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/utils";

export interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  "aria-label"?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
type PickerView = "days" | "months" | "years";

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) &&
    date.getMonth() === Number(match[2]) - 1 &&
    date.getDate() === Number(match[3])
    ? date
    : null;
}

function formatDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDisplayDate(value: string): string {
  const date = parseDate(value);
  if (!date) return value;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

function sameDay(left: Date | null, right: Date): boolean {
  return Boolean(
    left &&
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

export function DatePicker({
  value,
  onChange,
  className,
  disabled,
  required,
  name,
  id,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const selectedDate = parseDate(value);
  const [open, setOpen] = React.useState(false);
  const [visibleMonth, setVisibleMonth] = React.useState(() => {
    const initial = selectedDate ?? new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });
  const [pickerView, setPickerView] = React.useState<PickerView>("days");

  React.useEffect(() => {
    if (selectedDate)
      setVisibleMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [value]);

  const startOffset = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate();
  const cells = Array.from(
    { length: Math.ceil((startOffset + daysInMonth) / 7) * 7 },
    (_, index) => {
      const day = index - startOffset + 1;
      return day > 0 && day <= daysInMonth ? day : null;
    }
  );

  function moveMonth(amount: number) {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + amount, 1));
  }

  function selectDay(day: number) {
    onChange(formatDate(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day)));
    setOpen(false);
  }

  return (
    <>
      {name && <input type="hidden" name={name} value={value} required={required} />}
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel ?? "Choose date"}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-required={required}
            aria-invalid={required && !value ? true : undefined}
            className={cn(
              "flex h-10 w-full items-center justify-between rounded-md border border-border bg-background-secondary px-3 py-2 text-left text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
              !value && "text-foreground-tertiary",
              className
            )}
          >
            <span>{value ? formatDisplayDate(value) : "Select a date"}</span>
            <CalendarDays
              aria-hidden="true"
              className="size-4 shrink-0 text-foreground-secondary"
            />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            onOpenAutoFocus={(event) => event.preventDefault()}
            className="z-[110] w-[280px] rounded-lg border border-border bg-background-secondary p-3 text-foreground shadow-xl outline-none"
            aria-label="Choose date"
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  pickerView === "years"
                    ? setVisibleMonth(
                        (month) =>
                          new Date(
                            Math.max(MIN_YEAR, month.getFullYear() - 12),
                            month.getMonth(),
                            1
                          )
                      )
                    : moveMonth(-1)
                }
                aria-label={pickerView === "years" ? "Previous years" : "Previous month"}
                className="inline-flex size-8 items-center justify-center rounded-md text-foreground-secondary hover:bg-background-tertiary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setPickerView((view) =>
                    view === "days" ? "months" : view === "months" ? "years" : "days"
                  )
                }
                aria-label={
                  pickerView === "days"
                    ? "Choose month"
                    : pickerView === "months"
                      ? "Choose year"
                      : "Return to calendar"
                }
                aria-expanded={pickerView !== "days"}
                className="rounded px-2 py-1 text-sm font-medium hover:bg-background-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                aria-live="polite"
              >
                {MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
              </button>
              <button
                type="button"
                onClick={() =>
                  pickerView === "years"
                    ? setVisibleMonth(
                        (month) =>
                          new Date(
                            Math.min(MAX_YEAR, month.getFullYear() + 12),
                            month.getMonth(),
                            1
                          )
                      )
                    : moveMonth(1)
                }
                aria-label={pickerView === "years" ? "Next years" : "Next month"}
                className="inline-flex size-8 items-center justify-center rounded-md text-foreground-secondary hover:bg-background-tertiary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            {pickerView === "months" ? (
              <div className="grid grid-cols-3 gap-1" aria-label="Choose month">
                {MONTHS.map((month, index) => (
                  <button
                    key={month}
                    type="button"
                    onClick={() => {
                      setVisibleMonth((current) => new Date(current.getFullYear(), index, 1));
                      setPickerView("days");
                    }}
                    aria-pressed={visibleMonth.getMonth() === index}
                    className={cn(
                      "rounded-md px-2 py-2 text-sm hover:bg-background-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500",
                      visibleMonth.getMonth() === index && "bg-gold-500/15 text-gold-300"
                    )}
                  >
                    {month.slice(0, 3)}
                  </button>
                ))}
              </div>
            ) : pickerView === "years" ? (
              <div
                className="grid max-h-[240px] grid-cols-4 gap-1 overflow-y-auto"
                aria-label="Choose year"
              >
                {Array.from(
                  { length: MAX_YEAR - MIN_YEAR + 1 },
                  (_, index) => MIN_YEAR + index
                ).map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => {
                      setVisibleMonth((current) => new Date(year, current.getMonth(), 1));
                      setPickerView("months");
                    }}
                    aria-pressed={visibleMonth.getFullYear() === year}
                    className={cn(
                      "rounded-md px-2 py-2 text-sm hover:bg-background-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500",
                      visibleMonth.getFullYear() === year && "bg-gold-500/15 text-gold-300"
                    )}
                  >
                    {year}
                  </button>
                ))}
              </div>
            ) : (
              <div
                role="grid"
                aria-label={`${MONTHS[visibleMonth.getMonth()]} ${visibleMonth.getFullYear()}`}
              >
                <div role="row" className="mb-1 grid grid-cols-7">
                  {WEEKDAYS.map((weekday) => (
                    <div
                      key={weekday}
                      role="columnheader"
                      className="flex h-8 items-center justify-center text-xs font-medium text-foreground-tertiary"
                    >
                      {weekday}
                    </div>
                  ))}
                </div>
                {Array.from({ length: cells.length / 7 }, (_, row) => (
                  <div role="row" key={row} className="grid grid-cols-7">
                    {cells.slice(row * 7, row * 7 + 7).map((day, column) => {
                      if (day === null)
                        return <div role="gridcell" aria-disabled="true" key={column} />;
                      const date = new Date(
                        visibleMonth.getFullYear(),
                        visibleMonth.getMonth(),
                        day
                      );
                      const isSelected = sameDay(selectedDate, date);
                      const isToday = sameDay(new Date(), date);
                      return (
                        <div role="gridcell" key={column} aria-selected={isSelected}>
                          <button
                            type="button"
                            onClick={() => selectDay(day)}
                            aria-label={date.toLocaleDateString(undefined, { dateStyle: "full" })}
                            aria-pressed={isSelected}
                            tabIndex={isSelected || (!selectedDate && isToday) ? 0 : -1}
                            className={cn(
                              "mx-auto flex size-8 items-center justify-center rounded-md text-sm outline-none transition-colors hover:bg-background-tertiary focus-visible:ring-2 focus-visible:ring-gold-500",
                              isSelected &&
                                "bg-gold-500 font-semibold text-black hover:bg-gold-400",
                              !isSelected && isToday && "border border-gold-500 text-gold-300"
                            )}
                          >
                            {day}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}
