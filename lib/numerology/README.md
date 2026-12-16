# Numerology engine

Pure TypeScript with no framework imports, so it runs the same on the server and in the browser. Every number comes back as `{ value, compound, steps }`, where `steps` is the full working.

Numerologists disagree on many details. These are the choices AnkSutra makes; `/about-numerology` should show the same list.

## Reduction

- Digits are added repeatedly until one digit is left.
- 11, 22 and 33 are master numbers. They are kept for Life Path, Name, Soul Urge and Personality.
- Moolank, Bhagyank and Personal Year are always 1–9.
- 44 and above are not master numbers.

## Dates

- Life Path and Bhagyank add every digit of DDMMYYYY in one go. Some numerologists reduce the day, month and year separately first, which can give a different master number.
- Personal Year uses the calendar year in India (IST), changing on 1 January rather than on the birthday.
- Birth years before 1900 and future dates are rejected.

## Names

- Chaldean is the default system; Pythagorean is the alternative.
- Y is always a consonant.
- Accents are stripped (José → JOSE). Spaces, punctuation and digits are ignored.
- Names in Devanagari are converted to Latin letters first, using everyday spellings. This is a best guess, so the result is always shown and can be edited.
- Names in any other script are rejected. Skipping the letters we can't read would give a wrong number without saying so.

## Lo Shu grid

- It counts the non-zero digits of DDMMYYYY, plus Moolank and Bhagyank.
- Moolank is added even when the birth day is a single digit. Some numerologists skip it in that case.
