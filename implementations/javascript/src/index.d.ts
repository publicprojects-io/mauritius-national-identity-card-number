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
 * ```js
 * import { validate, MauritiusNationalIdentityCardNumber } from "@publicprojects/mauritius-national-identity-card-number-with-javascript";
 *
 * validate("J0101801234565"); // { valid: true }
 * MauritiusNationalIdentityCardNumber.parse("J0101801234565").value; // "J0101801234565"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `mauritius-national-identity-card-number`:
 * same rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/** The result of {@link validate}: valid, or invalid with the first rule broken. */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. It never contains any part of the input.
 */
export declare const ERROR_MESSAGES: {
    readonly Characters: "characters that cannot appear in this identifier";
    readonly Length: "the wrong number of characters";
    readonly Checksum: "the check digit or check letter does not match";
    readonly Date: "an embedded date that is not a real calendar date";
    readonly Structure: "a structural rule of the scheme is broken";
};

/**
 * Thrown by {@link MauritiusNationalIdentityCardNumber.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 */
export declare class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;
    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind);
}

/**
 * Validates a National Identity Card Number (Mauritius): `{ valid: true }`, or
 * `{ valid: false, error }` naming the first rule broken.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("J0101801234565"); // { valid: true }
 * validate("§0101801234565"); // { valid: false, error: "Characters" }
 * ```
 */
export declare function validate(value: string): ValidationResult;

/**
 * True when {@link validate} accepts the identifier.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 */
export declare function isValid(value: string): boolean;

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("J0101801234565"); // "J0101801234565"
 * ```
 */
export declare function compact(value: string): string;

/**
 * A National Identity Card Number (Mauritius) that has passed {@link validate}, held in its
 * {@link compact} form. Make one with {@link MauritiusNationalIdentityCardNumber.parse} or {@link MauritiusNationalIdentityCardNumber.tryParse}.
 */
export declare class MauritiusNationalIdentityCardNumber {
    #private;
    private constructor();
    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @throws {@link IdentifierError} naming the first rule broken.
     * @throws TypeError when `value` is not a string.
     */
    static parse(value: string): MauritiusNationalIdentityCardNumber;
    /**
     * Like {@link MauritiusNationalIdentityCardNumber.parse}, but returns `undefined` instead of throwing for an
     * invalid value.
     *
     * @throws TypeError when `value` is not a string.
     */
    static tryParse(value: string): MauritiusNationalIdentityCardNumber | undefined;
    /** The identifier in its {@link compact} form. */
    get value(): string;
    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean;
    /** The {@link compact} form, without separators. */
    toString(): string;
    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string;
}
