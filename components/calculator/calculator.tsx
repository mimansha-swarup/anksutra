"use client";

import { useCallback, useRef, useState, useSyncExternalStore, type ChangeEvent, type CSSProperties, type FormEvent, type RefObject } from "react";
import {
  buildProfile,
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
 * it checks the fields in place and previews three numbers as they are typed.
 */
export function Calculator({ locale, labels, defaults, initialErrors = {} }: Props) {
  const hydrated = useHydrated();
  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const name = useFieldValue(nameRef, defaults?.name ?? "");
  const birthDate = useFieldValue(dateRef, defaults?.birthDate ?? "");
  const [system, setSystem] = useState<NumerologySystem>(defaults?.system ?? "chaldean");
  const [errors, setErrors] = useState<ProfileErrors>(initialErrors);

  const parsedName = parseName(name);
  // Only in the browser: a page built yesterday would disagree about what "today" is.
  const outcome = hydrated ? buildProfile({ name, birthDate, system, today: todayInIndia() }) : null;
  const profile = outcome?.ok ? outcome.profile : null;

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

  const label = "block text-[0.8125rem] font-medium text-dim";
  const field =
    "mt-2 block h-13.5 w-full rounded-[0.875rem] border border-field-line bg-field px-4 text-base text-ivory transition-colors placeholder:text-faint focus:border-gold focus:ring-4 focus:ring-gold/15 focus:outline-none aria-invalid:border-alert";

  return (
    <form
      method="get"
      action={`/${locale}/report`}
      noValidate={hydrated}
      onSubmit={handleSubmit}
      className="glass flex flex-col gap-5 p-6 md:p-8.5"
    >
      <h2 className="display text-2xl font-semibold">{labels.title}</h2>
      <div>
        <label htmlFor="n" className={label}>
          {labels.name}
        </label>
        <input
          ref={nameRef}
          id="n"
          name="n"
          type="text"
          required
          maxLength={MAX_NAME_LENGTH}
          autoComplete="name"
          spellCheck={false}
          placeholder={labels.namePlaceholder}
          defaultValue={defaults?.name}
          onChange={() => setErrors((current) => ({ ...current, name: undefined }))}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "n-error" : undefined}
          className={field}
        />
        {errors.name && (
          <p id="n-error" className="mt-2 text-sm text-alert">
            {labels.errors.name[errors.name]}
          </p>
        )}
        <p aria-live="polite" className="text-sm text-mist">
          {parsedName.ok && parsedName.transliterated && (
            <span className="mt-2 block">
              {labels.readAs} <strong className="text-ivory">{parsedName.latin}</strong>
            </span>
          )}
        </p>
      </div>

      <div>
        <label htmlFor="d" className={label}>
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
          <p id="d-error" className="mt-2 text-sm text-alert">
            {labels.errors.birthDate[errors.birthDate]}
          </p>
        )}
      </div>

      <fieldset>
        <legend className={label}>{labels.system}</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["chaldean", "pythagorean"] as const).map((option) => (
            <label key={option} className="seg min-w-0">
              <input
                type="radio"
                name="s"
                value={option}
                defaultChecked={(defaults?.system ?? "chaldean") === option}
                onChange={(event: ChangeEvent<HTMLInputElement>) => event.target.checked && setSystem(option)}
                className="sr-only"
              />
              <span className="min-w-0 wrap-break-word">{labels[option]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {profile && (
        <div className="preview">
          <dl className="grid grid-cols-3 gap-2">
            {(["moolank", "bhagyank", "nameNumber"] as const).map((key, i) => (
              <div
                key={key}
                style={{ "--at": `${100 + i * 90}ms` } as CSSProperties}
                className="preview-tile flex flex-col-reverse rounded-[0.875rem] border border-tile-line bg-field p-3 text-center"
              >
                <dt className="mt-1.5 text-xs text-dim">{labels[key]}</dt>
                <dd className="display text-[1.75rem] leading-none! font-bold text-gold">
                  {/* The key makes a changed number slide in again. */}
                  <span key={profile[key]?.value} className="preview-number block">
                    {profile[key]?.value}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <button type="submit" className="cta">
        {labels.submit} <span aria-hidden="true">✦</span>
      </button>
      <p className="text-center text-[0.8125rem] text-faint">{labels.privacy}</p>
    </form>
  );
}
