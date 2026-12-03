<?php

declare(strict_types=1);

namespace PublicProjects\MauritiusNationalIdentityCardNumber;

use JsonSerializable;
use Stringable;

/**
 * A National Identity Card Number (Mauritius) that has passed validate(), held in its compact form,
 * together with the static methods that validate one.
 *
 * National Identity Card Number (Maurice / Mauritius). Fourteen characters: the first letter of the
 * surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the
 * alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the
 * check is the character at (17 minus the sum) modulo 17.
 *
 * The constructor is private: the only ways to make a value are parse() and tryParse(), and both
 * validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * This package is the PHP twin of the Rust crate mauritius-national-identity-card-number: same
 * rules, same error kinds, same worked examples. The contract is in spec/index.md.
 *
 * ```php
 * MauritiusNationalIdentityCardNumber::validate('J0101801234565'); // null
 * MauritiusNationalIdentityCardNumber::parse('J0101801234565')->value(); // 'J0101801234565'
 * ```
 */
final class MauritiusNationalIdentityCardNumber implements JsonSerializable, Stringable
{
    private function __construct(private readonly string $value)
    {
    }

    /**
     * Validates a National Identity Card Number (Mauritius). The value is first reduced to its
     * compact() form; the rules then run in order and the first one broken is returned. The errors
     * this identifier can report, in that order:
     *
     * - ErrorKind::Characters: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
     * - ErrorKind::Length: too few or too many characters once separators are removed.
     * - ErrorKind::Structure: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
     * - ErrorKind::Date: the embedded date of birth is not a real calendar date.
     * - ErrorKind::Checksum: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
     *
     * @param string $value the identifier as typed or stored, with or without separators
     * @return ErrorKind|null null when every rule passes, otherwise the first rule broken. A
     *     passing value is well formed; it is not proof that the identifier was issued.
     */
    public static function validate(string $value): ?ErrorKind
    {
        // Separators are removed first, then the identifier's own rules run on what remains.
        return self::validateCompact(self::compactUnchecked($value));
    }

    /**
     * True when validate() accepts the identifier.
     *
     * @param string $value the identifier as typed or stored
     */
    public static function isValid(string $value): bool
    {
        return self::validate($value) === null;
    }

    /**
     * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
     * touched.
     *
     * validate() calls this first, and MauritiusNationalIdentityCardNumber stores its result. It never fails on a string:
     * validation, not normalization, decides whether a value is acceptable. Applying it twice
     * gives the same result as applying it once.
     *
     * @param string $value the identifier as typed or stored
     */
    public static function compact(string $value): string
    {
        return self::compactUnchecked($value);
    }

    /**
     * Validates the identifier and keeps its compact() form.
     *
     * @param string $value the identifier as typed or stored
     * @throws IdentifierException naming the first rule broken
     */
    public static function parse(string $value): self
    {
        $error = self::validate($value);
        if ($error !== null) {
            throw new IdentifierException($error);
        }
        return new self(self::compactUnchecked($value));
    }

    /**
     * Like parse(), but returns null instead of throwing for an invalid value.
     *
     * @param string $value the identifier as typed or stored
     */
    public static function tryParse(string $value): ?self
    {
        return self::isValid($value) ? new self(self::compactUnchecked($value)) : null;
    }

    /**
     * The identifier in its compact() form.
     */
    public function value(): string
    {
        return $this->value;
    }

    /**
     * True when $other is a MauritiusNationalIdentityCardNumber holding the same compact form.
     */
    public function equals(mixed $other): bool
    {
        return $other instanceof self && $other->value === $this->value;
    }

    /**
     * The compact() form, without separators.
     */
    public function __toString(): string
    {
        return $this->value;
    }

    /**
     * The compact() form, so json_encode() writes the identifier as a string.
     */
    public function jsonSerialize(): string
    {
        return $this->value;
    }

    // -----------------------------------------------------------------------------------------
    // The validator. It receives the compact form and applies the scheme's rules in order,
    // returning the first rule broken, or null when every rule passes. It returns exactly what
    // the Rust crate's validator returns for the same input.

    private static function validateCompact(string $s): ?ErrorKind
    {
        // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
        // Only the first 17 entries (0-9, A-G) can appear as a check character.
        $alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        // Only digits and upper-case letters may appear.
        if (!self::isUpperAlnum($s)) {
            return ErrorKind::Characters;
        }
        // Letter + DDMMYY + six-digit serial + check character = 14.
        if (strlen($s) !== 14) {
            return ErrorKind::Length;
        }
        // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
        // digits. Anything else is a Structure error.
        if (!self::isUpper($s[0]) || !self::isDigits(substr($s, 1, 12))) {
            return ErrorKind::Structure;
        }
        // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
        // month-day pair is checked (29 February always allowed); else a Date error.
        if (!self::isMonthDay(self::field(substr($s, 3, 2)), self::field(substr($s, 1, 2)))) {
            return ErrorKind::Date;
        }
        // Value of a character: its index in the alphabet (always found, since s is upper alnum).
        // Weighted sum of positions 0-12 with weights 14 down to 2.
        $sum = 0;
        for ($i = 0; $i < 13; $i++) {
            $position = strpos($alphabet, $s[$i]);
            $sum += ($position === false ? 0 : $position) * (14 - $i);
        }
        // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
        $index = (17 - $sum % 17) % 17;
        // The last character (position 13) must be the alphabet's character at index, else a
        // Checksum error.
        return $alphabet[$index] === $s[13] ? null : ErrorKind::Checksum;
    }

    /**
     * Separators removed; see compact().
     */
    private static function compactUnchecked(string $value): string
    {
        return self::stripSeparators($value);
    }

    // -----------------------------------------------------------------------------------------
    // Private helpers. Each identifier package carries its own copy of the helpers it uses, so
    // the packages share no code and have no dependencies.

    /**
     * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
     */
    private static function stripSeparators(string $value): string
    {
        return str_replace([' ', '.', '-', '/'], '', $value);
    }

    /**
     * True when $s is non-empty and every byte is an ASCII digit.
     */
    private static function isDigits(string $s): bool
    {
        $n = strlen($s);
        if ($n === 0) {
            return false;
        }
        for ($i = 0; $i < $n; $i++) {
            $b = ord($s[$i]);
            if ($b < 0x30 || $b > 0x39) {
                return false;
            }
        }
        return true;
    }

    /**
     * True when $s is non-empty and every byte is an ASCII upper-case letter.
     */
    private static function isUpper(string $s): bool
    {
        $n = strlen($s);
        if ($n === 0) {
            return false;
        }
        for ($i = 0; $i < $n; $i++) {
            $b = ord($s[$i]);
            if ($b < 0x41 || $b > 0x5A) {
                return false;
            }
        }
        return true;
    }

    /**
     * True when $s is non-empty and every byte is an ASCII digit or upper-case letter.
     */
    private static function isUpperAlnum(string $s): bool
    {
        $n = strlen($s);
        if ($n === 0) {
            return false;
        }
        for ($i = 0; $i < $n; $i++) {
            $b = ord($s[$i]);
            if (!(($b >= 0x30 && $b <= 0x39) || ($b >= 0x41 && $b <= 0x5A))) {
                return false;
            }
        }
        return true;
    }

    /**
     * The decimal value of an all-digit string; a value too large saturates.
     */
    private static function number(string $s): int
    {
        $n = 0;
        $len = strlen($s);
        for ($i = 0; $i < $len; $i++) {
            $d = (ord($s[$i]) - 0x30) & 0xFF;
            $n = $n > intdiv(PHP_INT_MAX - $d, 10) ? PHP_INT_MAX : $n * 10 + $d;
        }
        return $n;
    }

    /**
     * The decimal value of a short all-digit field (a day, a month, a year); saturates at the
     * largest 32-bit unsigned value, as Rust's u32 does.
     */
    private static function field(string $s): int
    {
        return min(self::number($s), 0xFFFFFFFF);
    }

    /**
     * True when year, month (1 to 12) and day name a real calendar day; the year is a full year.
     */
    private static function isCalendarDate(int $year, int $month, int $day): bool
    {
        $leap = ($year % 4 === 0 && $year % 100 !== 0) || $year % 400 === 0;
        $last = match ($month) {
            1, 3, 5, 7, 8, 10, 12 => 31,
            4, 6, 9, 11 => 30,
            2 => $leap ? 29 : 28,
            default => 0,
        };
        return $day >= 1 && $day <= $last;
    }

    /**
     * True when month and day could be a real day in some year: February allows 29, because the
     * century of a two-digit year is not always known.
     */
    private static function isMonthDay(int $month, int $day): bool
    {
        return self::isCalendarDate(2000, $month, $day);
    }
}
