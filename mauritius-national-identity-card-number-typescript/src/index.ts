/**
 * # National Identity Card Number — Mauritius
 *
 * Validate the National Identity Card Number of Mauritius (National Identity Card Number).
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
 * six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
 * each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2,
 * and take the character at (17 - sum) modulo 17.
 *
 * **Where to find it:** Printed on the National Identity Card, and given at birth registration.
 *
 * | | |
 * |---|---|
 * | Country | Mauritius (Maurice / Mauritius), ISO 3166 code `MU` |
 * | Identifier | National Identity Card Number |
 * | Native name | National Identity Card Number |
 * | Check digit | yes, verified by this package |
 *
 * ## Format
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
 * six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
 * each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2,
 * and take the character at (17 - sum) modulo 17.
 *
 * ## Validation rules
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
 * six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
 * positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
 * modulo 17.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Date"`: the embedded date of birth is not a real calendar date.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```ts
 * import { validate, MauritiusNationalIdentityCardNumber } from "@publicprojects/mauritius-national-identity-card-number-with-typescript";
 *
 * validate("J0101801234565"); // { valid: true }
 * MauritiusNationalIdentityCardNumber.parse("J0101801234565").value; // "J0101801234565"
 * ```
 *
 * This package is the TypeScript twin of the Rust crate `mauritius-national-identity-card-number`:
 * same rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: reported for the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 * - `"Date"`: reported for the embedded date of birth is not a real calendar date.
 * - `"Structure"`: reported for a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```ts
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 */
export const ERROR_MESSAGES: Readonly<Record<ErrorKind, string>> = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * Thrown by {@link MauritiusNationalIdentityCardNumber.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```ts
 * try {
 *     MauritiusNationalIdentityCardNumber.parse("§0101801234565");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;

    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        this.kind = kind;
    }
}

/** The one valid result, shared because it carries no data. */
const VALID: ValidationResult = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @throws TypeError when `value` is not a string.
 */
function requireString(value: unknown, name: string): string {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a National Identity Card Number (Mauritius).
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
 * six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
 * positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
 * modulo 17.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Date"`: the embedded date of birth is not a real calendar date.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @returns `{ valid: true }`, or `{ valid: false, error }` naming the first rule broken. A
 *   valid value is well formed; it is not proof that the identifier was issued.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("J0101801234565"); // { valid: true }
 * validate("§0101801234565"); // { valid: false, error: "Characters" }
 * ```
 */
export function validate(value: string): ValidationResult {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * isValid("J0101801234565"); // true
 * isValid(""); // false
 * ```
 */
export function isValid(value: string): boolean {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link MauritiusNationalIdentityCardNumber} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("J0101801234565"); // "J0101801234565"
 * ```
 */
export function compact(value: string): string {
    return compactUnchecked(requireString(value, "compact"));
}

/**
 * A National Identity Card Number (Mauritius) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link MauritiusNationalIdentityCardNumber.parse} and
 * {@link MauritiusNationalIdentityCardNumber.tryParse}, and both validate first, so holding a `MauritiusNationalIdentityCardNumber` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```ts
 * const id = MauritiusNationalIdentityCardNumber.parse("J0101801234565");
 * id.value; // "J0101801234565"
 * String(id); // "J0101801234565"
 * JSON.stringify({ id }); // "{\"id\":\"J0101801234565\"}"
 * ```
 */
export class MauritiusNationalIdentityCardNumber {
    readonly #value: string;

    private constructor(value: string) {
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @param value - The identifier as typed or stored.
     * @returns The validated identifier.
     * @throws {@link IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * MauritiusNationalIdentityCardNumber.parse("J0101801234565").value; // "J0101801234565"
     * ```
     */
    static parse(value: string): MauritiusNationalIdentityCardNumber {
        const normalized = compactUnchecked(requireString(value, "MauritiusNationalIdentityCardNumber.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new MauritiusNationalIdentityCardNumber(normalized);
    }

    /**
     * Like {@link MauritiusNationalIdentityCardNumber.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @param value - The identifier as typed or stored.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * MauritiusNationalIdentityCardNumber.tryParse("§0101801234565"); // undefined
     * ```
     */
    static tryParse(value: string): MauritiusNationalIdentityCardNumber | undefined {
        const normalized = compactUnchecked(requireString(value, "MauritiusNationalIdentityCardNumber.tryParse"));
        return validateCompact(normalized) === null ? new MauritiusNationalIdentityCardNumber(normalized) : undefined;
    }

    /** The identifier in its {@link compact} form. */
    get value(): string {
        return this.#value;
    }

    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean {
        return other instanceof MauritiusNationalIdentityCardNumber && this.#value === other.#value;
    }

    /** The {@link compact} form, without separators. */
    toString(): string {
        return this.#value;
    }

    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

function validateCompact(s: string): ErrorKind | null {
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) return "Characters";
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (s.length !== 14) return "Length";
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!isUpper(s.slice(0, 1)) || !isDigits(s.slice(1, 13))) return "Structure";
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!isMonthDay(field(s.slice(3, 5)), field(s.slice(1, 3)))) return "Date";
    // Value of a character: its index in ALPHABET (always found, since s is upper alnum).
    const value = (c: string): number => Math.max(ALPHABET.indexOf(c), 0);
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    let sum = 0;
    for (let i = 0; i < 13; i++) sum += value(s[i] ?? "") * (14 - i);
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    const index = (17 - (sum % 17)) % 17;
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    return ALPHABET[index] === s[13] ? null : "Checksum";
}

/** Separators removed; see the exported `compact`. */
function compactUnchecked(value: string): string {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no runtime dependencies.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
function stripSeparators(value: string): string {
    return value.replace(/[ .\-/]/g, "");
}

/** True when `s` is non-empty and every character is an ASCII digit. */
function isDigits(s: string): boolean {
    return /^[0-9]+$/.test(s);
}

/** True when `s` is non-empty and every character is an ASCII upper-case letter. */
function isUpper(s: string): boolean {
    return /^[A-Z]+$/.test(s);
}

/** True when `s` is non-empty and every character is an ASCII digit or upper-case letter. */
function isUpperAlnum(s: string): boolean {
    return /^[0-9A-Z]+$/.test(s);
}

/** The decimal value of an all-digit string (callers keep it under 16 digits); large input saturates at 2^64. */
function number(s: string): number {
    let n = 0;
    for (let i = 0; i < s.length; i++) n = Math.min(n * 10 + (s.charCodeAt(i) - 48), 2 ** 64);
    return n;
}

/** The decimal value of a short all-digit field (a day, a month, a year); saturates at 2^32 - 1. */
function field(s: string): number {
    return Math.min(number(s), 4294967295);
}

/** True when year, month (1 to 12) and day name a real calendar day; the year is a full year. */
function isCalendarDate(year: number, month: number, day: number): boolean {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    let last: number;
    if ([1, 3, 5, 7, 8, 10, 12].includes(month)) last = 31;
    else if ([4, 6, 9, 11].includes(month)) last = 30;
    else if (month === 2) last = leap ? 29 : 28;
    else return false;
    return day >= 1 && day <= last;
}

/**
 * True when month and day could be a real day in some year: February allows 29, because the
 * century of a two-digit year is not always known.
 */
function isMonthDay(month: number, day: number): boolean {
    return isCalendarDate(2000, month, day);
}
