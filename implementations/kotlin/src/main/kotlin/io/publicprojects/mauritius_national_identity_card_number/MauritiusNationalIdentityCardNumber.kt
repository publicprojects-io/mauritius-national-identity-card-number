package io.publicprojects.mauritius_national_identity_card_number

/**
 * A National Identity Card Number (Mauritius) that has passed validate, held in its compact form;
 * its companion object holds the functions that validate one.
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
 * six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
 * each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2,
 * and take the character at (17 - sum) modulo 17.
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
 * six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
 * positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
 * modulo 17.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `mauritius-national-identity-card-number`: same
 * rules, same error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * MauritiusNationalIdentityCardNumber.validate("J0101801234565") // null
 * MauritiusNationalIdentityCardNumber.parse("J0101801234565").value // "J0101801234565"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class MauritiusNationalIdentityCardNumber private constructor(val value: String) : Comparable<MauritiusNationalIdentityCardNumber> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is MauritiusNationalIdentityCardNumber && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: MauritiusNationalIdentityCardNumber): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a National Identity Card Number (Mauritius). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.STRUCTURE]: a rule of the scheme is broken, such as an unassigned prefix, a
         *   reserved block, a region code that does not exist, or a serial that is never issued.
         * - [ErrorKind.DATE]: the embedded date of birth is not a real calendar date.
         * - [ErrorKind.CHECKSUM]: the check digit or check letter does not match the rest of the
         *   number, which usually means a typing mistake.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [MauritiusNationalIdentityCardNumber] stores its result.
         * It never fails on a string: validation, not normalization, decides whether a value is
         * acceptable. Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): MauritiusNationalIdentityCardNumber {
            validate(value)?.let { throw IdentifierException(it) }
            return MauritiusNationalIdentityCardNumber(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): MauritiusNationalIdentityCardNumber? = if (isValid(value)) MauritiusNationalIdentityCardNumber(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

        // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
        // Only the first 17 entries (0-9, A-G) can appear as a check character.
        private const val ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        private fun validateCompact(s: String): ErrorKind? {
            // Only digits and upper-case letters may appear.
            if (!isUpperAlnum(s)) {
                return ErrorKind.CHARACTERS
            }
            // Letter + DDMMYY + six-digit serial + check character = 14.
            if (s.length != 14) {
                return ErrorKind.LENGTH
            }
            // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
            // digits. Anything else is a Structure error.
            if (s[0] !in 'A'..'Z' || !isDigits(s.substring(1, 13))) {
                return ErrorKind.STRUCTURE
            }
            // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
            // month-day pair is checked (29 February always allowed); else a Date error.
            if (!isMonthDay(field(s.substring(3, 5)), field(s.substring(1, 3)))) {
                return ErrorKind.DATE
            }
            // Value of a character: its index in ALPHABET (always found, since s is upper alnum).
            // Weighted sum of positions 0-12 with weights 14 down to 2.
            var sum = 0
            for (i in 0 until 13) {
                sum += ALPHABET.indexOf(s[i]) * (14 - i)
            }
            // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
            val index = (17 - sum % 17) % 17
            // The last character (position 13) must be ALPHABET[index], else a Checksum error.
            return if (ALPHABET[index] == s[13]) null else ErrorKind.CHECKSUM
        }

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII digit. */
private fun isDigits(s: String): Boolean = s.isNotEmpty() && s.all { it in '0'..'9' }

/** True when [s] is non-empty and every character is an ASCII digit or upper-case letter. */
private fun isUpperAlnum(s: String): Boolean =
    s.isNotEmpty() && s.all { it in '0'..'9' || it in 'A'..'Z' }

/** The decimal value of an all-digit string; a value too large for a Long saturates. */
private fun number(s: String): Long {
    var n = 0L
    for (c in s) {
        val d = (c.code - '0'.code) and 0xFFFF
        n = if (n > (Long.MAX_VALUE - d) / 10) Long.MAX_VALUE else n * 10 + d
    }
    return n
}

/** The decimal value of a short all-digit field (a day, a month, a year). */
private fun field(s: String): Int = minOf(number(s), Int.MAX_VALUE.toLong()).toInt()

/** True when [year], [month] (1 to 12) and [day] name a real calendar day; the year is a full year. */
private fun isCalendarDate(year: Int, month: Int, day: Int): Boolean {
    val leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
    val last = when (month) {
        1, 3, 5, 7, 8, 10, 12 -> 31
        4, 6, 9, 11 -> 30
        2 -> if (leap) 29 else 28
        else -> 0
    }
    return day in 1..last
}

/**
 * True when [month] and [day] could be a real day in some year: February allows 29, because the
 * century of a two-digit year is not always known.
 */
private fun isMonthDay(month: Int, day: Int): Boolean = isCalendarDate(2000, month, day)
