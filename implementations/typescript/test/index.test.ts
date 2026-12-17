import { describe, expect, test } from "vitest";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, validate, MauritiusNationalIdentityCardNumber, type ValidationResult } from "../src/index.js";

/** Every worked example in spec/index.md, with its documented result. */
const WORKED: ReadonlyArray<readonly [string, ValidationResult]> = [
    ["J0101801234565", { valid: true }],
    ["J0101801234566", { valid: false, error: "Checksum" }],
    ["J3201801234565", { valid: false, error: "Date" }],
    ["J010180123456", { valid: false, error: "Length" }],
    ["00101801234565", { valid: false, error: "Structure" }],
    ["§0101801234565", { valid: false, error: "Characters" }],
];

describe("@publicprojects/mauritius-national-identity-card-number-with-typescript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        expect(validate("J0101801234565")).toEqual({ valid: true });
        expect(isValid("J0101801234565")).toBe(true);
        const id = MauritiusNationalIdentityCardNumber.parse("J0101801234565");
        expect(id.value).toBe(compact("J0101801234565"));
        expect(id.value).toBe("J0101801234565");
        expect(String(id)).toBe(id.value);
        expect(JSON.parse(JSON.stringify(id))).toBe(id.value);
        expect(MauritiusNationalIdentityCardNumber.tryParse("J0101801234565")?.equals(id)).toBe(true);
        expect(id.equals(id)).toBe(true);
        expect(id.equals(MauritiusNationalIdentityCardNumber.parse(compact("J0101801234565")))).toBe(true);
        expect(id.equals(null)).toBe(false);
        expect(id.equals(undefined)).toBe(false);
        expect(id.equals(id.value)).toBe(false);
        expect(id.equals({})).toBe(false);
    });

    test.each(WORKED)("worked example %j", (value, expected) => {
        expect(validate(value)).toEqual(expected);
        expect(isValid(value)).toBe(expected.valid);
        if (expected.valid) {
            expect(MauritiusNationalIdentityCardNumber.parse(value).value).toBe(compact(value));
        } else {
            expect(() => MauritiusNationalIdentityCardNumber.parse(value)).toThrow(IdentifierError);
            try {
                MauritiusNationalIdentityCardNumber.parse(value);
            } catch (error) {
                expect((error as IdentifierError).kind).toBe(expected.error);
            }
            expect(MauritiusNationalIdentityCardNumber.tryParse(value)).toBeUndefined();
        }
    });

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            expect(compact(once)).toBe(once);
            expect(validate(once)).toEqual(validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."J0101801234565"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                expect(() => validate(chars.join(""))).not.toThrow();
                expect(() => compact(chars.join(""))).not.toThrow();
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                expect(() => validate(chars.join(""))).not.toThrow();
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                expect(() => validate(c.repeat(n))).not.toThrow();
            }
        }
        expect(() => validate("\ud800" + "J0101801234565")).not.toThrow();
    });

    test("errors name the rule and never echo the input", () => {
        const result = validate("§0101801234565");
        expect(result).toEqual({ valid: false, error: "Characters" });
        expect(() => MauritiusNationalIdentityCardNumber.parse("§0101801234565")).toThrow(IdentifierError);
        try {
            MauritiusNationalIdentityCardNumber.parse("§0101801234565");
        } catch (error) {
            expect(error).toBeInstanceOf(IdentifierError);
            expect((error as IdentifierError).kind).toBe("Characters");
            expect((error as IdentifierError).message).toBe(ERROR_MESSAGES.Characters);
            expect((error as IdentifierError).message).not.toContain("§");
        }
        expect(MauritiusNationalIdentityCardNumber.tryParse("§0101801234565")).toBeUndefined();
        expect(ERROR_MESSAGES.Checksum).toBe("the check digit or check letter does not match");
        expect(Object.isFrozen(ERROR_MESSAGES)).toBe(true);
    });

    test("a value that is not a string is a programming error", () => {
        expect(() => validate(42 as unknown as string)).toThrow(/^validate:/);
        expect(() => isValid(42 as unknown as string)).toThrow(/^isValid:/);
        expect(() => compact(null as unknown as string)).toThrow(/^compact:/);
        expect(() => MauritiusNationalIdentityCardNumber.parse(undefined as unknown as string)).toThrow(/^MauritiusNationalIdentityCardNumber\.parse:/);
        expect(() => MauritiusNationalIdentityCardNumber.tryParse(undefined as unknown as string)).toThrow(/^MauritiusNationalIdentityCardNumber\.tryParse:/);
    });
});

describe("@publicprojects/mauritius-national-identity-card-number-with-typescript: scheme-specific cases", () => {
    test("checks date and check character", () => {
        // A wrong check character is rejected.
        expect(validate("J0101801234566")).toEqual({ valid: false, error: "Checksum" });
        // Day 32 is not a real day of the month.
        expect(validate("J3201801234565")).toEqual({ valid: false, error: "Date" });
    });

    test("covers worked cases", () => {
        expect(validate("J010180123456")).toEqual({ valid: false, error: "Length" });
        expect(validate("00101801234565")).toEqual({ valid: false, error: "Structure" });
    });
});
