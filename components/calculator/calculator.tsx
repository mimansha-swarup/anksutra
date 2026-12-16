"use client";

import { useCallback, useRef, useState, useSyncExternalStore, type FormEvent, type RefObject } from "react";
import { LoShuSquare } from "@/components/lo-shu-square";
import {
  loShuGrid,
  MAX_NAME_LENGTH,
  MIN_YEAR,
  parseBirthDate,
  parseName,
  type NumerologySystem,
  type ProfileErrors,
} from "@/lib/numerology";
import { todayInIndia, toIsoDate } from "@/lib/today";
import type { CalculatorLabels } from "./labels";

type Props = {
  locale: string;
  labels: CalculatorLabels;
  defaults?: { name: string; birthDate: string; system: NumerologySystem };
  initialErrors?: ProfileErrors;
  /** The report page shows its own grid, so it hides this one. */
  showGrid?: boolean;
};

const subscribe = () => () => {};
/** False on the server and while hydrating, then true. */
const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

/**
 * What an input holds right now, read from the input itself. People can type before
 * JavaScript loads, and browsers restore fields on Back, without React seeing a change event.
 */
function useFieldValue(ref: RefObject<HTMLInputElement | null>, initial: string): string {
  const subscribeToInput = useCallback(
    (onChange: () => void) => {
      const input = ref.current;
      input?.addEventListener("input", onChange);
      window.addEventListener("pageshow", onChange);
      return () => {
        input?.removeEventListener("input", onChange);
        window.removeEventListener("pageshow", onChange);
      };
    },
    [ref],
  );
  return useSyncExternalStore(
    subscribeToInput,
    () => ref.current?.value ?? initial,
    () => initial,
  );
}

/**
 * A plain GET form, so it works before (or without) JavaScript. With JavaScript
 * it checks the fields in place and fills the Lo Shu square as the date is typed.
 */
export function Calculator({ locale, labels, defaults, initialErrors = {}, showGrid = true }: Props) {
  const hydrated = useHydrated();
  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const name = useFieldValue(nameRef, defaults?.name ?? "");
  const birthDate = useFieldValue(dateRef, defaults?.birthDate ?? "");
  const [errors, setErrors] = useState<ProfileErrors>(initialErrors);

  const parsedName = parseName(name);
  const parsedDate = parseBirthDate(birthDate, todayInIndia());
  const grid = parsedDate.ok ? loShuGrid(parsedDate.date) : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const submittedName = parseName(nameRef.current?.value ?? "");
    const submittedDate = parseBirthDate(dateRef.current?.value ?? "", todayInIndia());
    const next: ProfileErrors = {};
    if (!submittedName.ok) next.name = submittedName.error;
    if (!submittedDate.ok) next.birthDate = submittedDate.error;
    setErrors(next);
    if (next.name) nameRef.current?.focus();
    else if (next.birthDate) dateRef.current?.focus();
    if (next.name || next.birthDate) event.preventDefault();
  }

  const field =
    "mt-2 block h-14 w-full rounded-md border-2 bg-neel-deep px-4 text-lg text-chalk aria-invalid:border-alert border-neel-line";

  return (
    <div className={showGrid ? "grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16" : "max-w-xl"}>
      <form
        method="get"
        action={`/${locale}/report`}
        noValidate={hydrated}
        onSubmit={handleSubmit}
        className="space-y-7"
      >
        <div>
          <label htmlFor="n" className="text-lg font-semibold">
            {labels.name}
          </label>
          <p id="n-hint" className="text-mist">
            {labels.nameHint}
          </p>
          <input
            ref={nameRef}
            id="n"
            name="n"
            type="text"
            required
            maxLength={MAX_NAME_LENGTH}
            autoComplete="name"
            spellCheck={false}
            defaultValue={defaults?.name}
            onChange={() => setErrors((current) => ({ ...current, name: undefined }))}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "n-hint n-error" : "n-hint"}
            className={field}
          />
          {errors.name && (
            <p id="n-error" className="mt-2 text-alert">
              {labels.errors.name[errors.name]}
            </p>
          )}
          <p aria-live="polite" className="text-mist">
            {parsedName.ok && parsedName.transliterated && (
              <span className="mt-2 block">
                {labels.readAs} <strong className="text-chalk">{parsedName.latin}</strong>
              </span>
            )}
          </p>
        </div>

        <div>
          <label htmlFor="d" className="text-lg font-semibold">
            {labels.birthDate}
          </label>
          <input
            ref={dateRef}
            id="d"
            name="d"
            type="date"
            required
            min={`${MIN_YEAR}-01-01`}
            max={hydrated ? toIsoDate(todayInIndia()) : undefined}
            autoComplete="bday"
            defaultValue={defaults?.birthDate}
            onChange={() => setErrors((current) => ({ ...current, birthDate: undefined }))}
            aria-invalid={errors.birthDate ? true : undefined}
            aria-describedby={errors.birthDate ? "d-error" : undefined}
            className={field}
          />
          {errors.birthDate && (
            <p id="d-error" className="mt-2 text-alert">
              {labels.errors.birthDate[errors.birthDate]}
            </p>
          )}
        </div>

        <fieldset>
          <legend className="text-lg font-semibold">{labels.system}</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(["chaldean", "pythagorean"] as const).map((system) => (
              <label
                key={system}
                className="flex cursor-pointer items-start gap-3 rounded-md border-2 border-neel-line p-3 has-checked:border-haldi has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-haldi"
              >
                <input
                  type="radio"
                  name="s"
                  value={system}
                  defaultChecked={(defaults?.system ?? "chaldean") === system}
                  className="mt-1.5 size-4 shrink-0 accent-haldi outline-none"
                />
                <span className="min-w-0">
                  <span className="block font-medium break-words">{labels[system]}</span>
                  <span className="block text-sm text-mist">{labels[`${system}Hint`]}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <button
            type="submit"
            className="h-14 w-full rounded-md bg-haldi px-8 text-lg font-semibold text-neel-deep hover:bg-chalk sm:w-auto"
          >
            {labels.submit}
          </button>
          <p className="mt-4 max-w-prose text-sm text-mist">{labels.privacy}</p>
        </div>
      </form>

      {showGrid && (
        <div className="mx-auto w-full max-w-88 md:mx-0">
          <LoShuSquare
            grid={grid}
            caption={labels.gridTitle}
            describeCell={(digit, count) => labels.cells[`${digit}x${count}`]}
          />
          <p className="mt-5 text-mist">{grid ? labels.gridFilled : labels.gridWaiting}</p>
        </div>
      )}
    </div>
  );
}
