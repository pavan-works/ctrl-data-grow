import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES } from '../utils/planner';

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

export interface MonthSummary {
  count: number;
  strongestStatus: 'confirmed' | 'in-talks' | null;
}

interface MonthYearPickerProps {
  year: number;
  month: number; // 0..11
  anchorToday: { year: number; month: number };
  summarize: (year: number, month: number) => MonthSummary;
  onSelect: (year: number, month: number) => void;
  onClose: () => void;
}

const clampYear = (y: number) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, y));

export function MonthYearPicker({
  year,
  month,
  anchorToday,
  summarize,
  onSelect,
  onClose,
}: MonthYearPickerProps) {
  const [viewYear, setViewYear] = useState(year);
  const [yearText, setYearText] = useState(String(year));
  const boxRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const goYear = (nextY: number) => {
    const clamped = clampYear(nextY);
    setViewYear(clamped);
    setYearText(String(clamped));
  };

  useEffect(() => {
    gridRef.current?.querySelector<HTMLElement>(`[data-idx="${month}"]`)?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.stopPropagation();
        onClose();
      }
    };
    const onDown = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-picker-trigger]')) return;
      if (boxRef.current && target && !boxRef.current.contains(target)) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onGridKey = (ev: React.KeyboardEvent) => {
    const cur = Number((document.activeElement as HTMLElement | null)?.dataset.idx ?? month);
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -3,
      ArrowDown: 3,
    };
    if (ev.key in moves) {
      ev.preventDefault();
      const next = Math.min(11, Math.max(0, cur + moves[ev.key]));
      gridRef.current?.querySelector<HTMLElement>(`[data-idx="${next}"]`)?.focus();
    } else if (ev.key === 'Home' || ev.key === 'End') {
      ev.preventDefault();
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-idx="${ev.key === 'Home' ? 0 : 11}"]`)
        ?.focus();
    } else if (ev.key === 'PageUp' || ev.key === 'PageDown') {
      ev.preventDefault();
      ev.stopPropagation();
      goYear(viewYear + (ev.key === 'PageUp' ? -1 : 1));
    }
  };

  const onYearInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setYearText(digits);
    if (digits.length === 4) {
      const n = Number(digits);
      if (n >= MIN_YEAR && n <= MAX_YEAR) setViewYear(n);
    }
  };

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-label="Choose month and year"
      className="cdg-myp"
    >
      <div className="cdg-myp__year-row">
        <button
          type="button"
          className="cdg-myp__arrow"
          onClick={() => goYear(viewYear - 1)}
          disabled={viewYear <= MIN_YEAR}
          aria-label="Previous year"
        >
          <ChevronLeft size={18} />
        </button>
        <label className="cdg-myp__year-label">
          <span className="sr-only">Year</span>
          <input
            type="text"
            inputMode="numeric"
            value={yearText}
            onChange={(e) => onYearInput(e.target.value)}
            onBlur={() => setYearText(String(viewYear))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setYearText(String(viewYear));
                gridRef.current?.querySelector<HTMLElement>('[data-idx]')?.focus();
              }
            }}
            className="cdg-myp__year-input"
            aria-label="Year"
          />
        </label>
        <button
          type="button"
          className="cdg-myp__arrow"
          onClick={() => goYear(viewYear + 1)}
          disabled={viewYear >= MAX_YEAR}
          aria-label="Next year"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div
        ref={gridRef}
        onKeyDown={onGridKey}
        role="group"
        aria-label={`Months of ${viewYear}`}
        className="cdg-myp__grid"
      >
        {MONTH_NAMES.map((name, i) => {
          const isSelected = viewYear === year && i === month;
          const isCurrent = anchorToday.year === viewYear && anchorToday.month === i;
          const { count, strongestStatus } = summarize(viewYear, i);
          return (
            <button
              key={name}
              type="button"
              data-idx={i}
              aria-pressed={isSelected}
              aria-current={isCurrent ? 'date' : undefined}
              aria-label={`${name} ${viewYear}${count ? `, ${count} session${count === 1 ? '' : 's'}` : ''}${isCurrent ? ', this month' : ''}`}
              onClick={() => onSelect(viewYear, i)}
              className={`cdg-myp__cell${isSelected ? ' is-selected' : ''}${isCurrent && !isSelected ? ' is-today' : ''}`}
            >
              <span className="cdg-myp__mname">{name.slice(0, 3)}</span>
              <span className="cdg-myp__mmeta">
                {count > 0 && strongestStatus ? (
                  <>
                    <i
                      className={`cdg-dot ${strongestStatus === 'confirmed' ? 'cdg-dot--confirmed' : 'cdg-dot--talks'}`}
                      aria-hidden="true"
                    />
                    <span>{count}</span>
                  </>
                ) : (
                  <span aria-hidden="true">&nbsp;</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="cdg-myp__foot">
        <button
          type="button"
          className="cdg-myp__today-btn"
          onClick={() => onSelect(anchorToday.year, anchorToday.month)}
        >
          This month
        </button>
        <p className="cdg-myp__hint">
          Arrow keys move, Page Up and Page Down change year.
        </p>
      </div>
    </div>
  );
}
