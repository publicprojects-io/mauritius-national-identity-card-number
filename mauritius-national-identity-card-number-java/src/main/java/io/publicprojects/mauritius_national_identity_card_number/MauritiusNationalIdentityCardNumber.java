package io.publicprojects.mauritius_national_identity_card_number;

import java.util.Objects;
import java.util.Optional;

/**
 * A National Identity Card Number (Mauritius) that has passed validate, held in its compact form,
 * together with the static methods that validate one.
 *
 * <p>Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
 * six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
 * positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
 * modulo 17.
 *
 * <p>The constructor is private: the only ways to make a value are {@link #parse(String)} and
 * {@link #tryParse(String)}, and both validate first, so holding one proves the value is well
 * formed. Equality uses the compact form, so two spellings of the same identifier are equal.
 *
 * <pre>{@code
 * MauritiusNationalIdentityCardNumber.validate("J0101801234565"); // Optional.empty
 * MauritiusNationalIdentityCardNumber.parse("J0101801234565").value(); // "J0101801234565"
 * }</pre>
 */
public final class MauritiusNationalIdentityCardNumber implements Comparable<MauritiusNationalIdentityCardNumber> {
    private final String value;

    private MauritiusNationalIdentityCardNumber(String value) {
        this.value = value;
    }

    /**
     * Validates a National Identity Card Number (Mauritius). The value is first reduced to
     * its {@link #compact(String)} form; the rules then run in order and the first one broken is
     * returned. The errors this identifier can report, in that order:
     *
     * <ul>
     *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
     *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
     *   <li>{@link ErrorKind#STRUCTURE}: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.</li>
     *   <li>{@link ErrorKind#DATE}: the embedded date of birth is not a real calendar date.</li>
     *   <li>{@link ErrorKind#CHECKSUM}: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.</li>
     * </ul>
     *
     * @param value the identifier as typed or stored, with or without separators
     * @return empty when every rule passes, otherwise the first rule broken. A passing value is
     *     well formed; it is not proof that the identifier was issued.
     * @throws NullPointerException if {@code value} is null
     */
    public static Optional<ErrorKind> validate(String value) {
        Objects.requireNonNull(value, "value");
        // Separators are removed first, then the identifier's own rules run on what remains.
        return Optional.ofNullable(validateCompact(compactUnchecked(value)));
    }

    /**
     * True when {@link #validate(String)} accepts the identifier.
     *
     * @param value the identifier as typed or stored
     * @return whether the identifier is well formed
     * @throws NullPointerException if {@code value} is null
     */
    public static boolean isValid(String value) {
        return validate(value).isEmpty();
    }

    /**
     * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
     * touched.
     *
     * <p>{@link #validate(String)} calls this first, and {@link MauritiusNationalIdentityCardNumber} stores its result. It
     * never fails on a string: validation, not normalization, decides whether a value is
     * acceptable. Applying it twice gives the same result as applying it once.
     *
     * @param value the identifier as typed or stored
     * @return the compact form
     * @throws NullPointerException if {@code value} is null
     */
    public static String compact(String value) {
        Objects.requireNonNull(value, "value");
        return compactUnchecked(value);
    }

    /**
     * Validates the identifier and keeps its {@link #compact(String)} form.
     *
     * @param value the identifier as typed or stored
     * @return the validated identifier
     * @throws IdentifierException naming the first rule broken
     * @throws NullPointerException if {@code value} is null
     */
    public static MauritiusNationalIdentityCardNumber parse(String value) {
        Objects.requireNonNull(value, "value");
        String normalized = compactUnchecked(value);
        ErrorKind error = validateCompact(normalized);
        if (error != null) {
            throw new IdentifierException(error);
        }
        return new MauritiusNationalIdentityCardNumber(normalized);
    }

    /**
     * Like {@link #parse(String)}, but returns an empty {@code Optional} instead of throwing
     * for an invalid value.
     *
     * @param value the identifier as typed or stored
     * @return the validated identifier, or empty
     * @throws NullPointerException if {@code value} is null
     */
    public static Optional<MauritiusNationalIdentityCardNumber> tryParse(String value) {
        Objects.requireNonNull(value, "value");
        String normalized = compactUnchecked(value);
        return validateCompact(normalized) == null ? Optional.of(new MauritiusNationalIdentityCardNumber(normalized)) : Optional.empty();
    }

    /**
     * The identifier in its {@link #compact(String)} form.
     *
     * @return the compact form
     */
    public String value() {
        return value;
    }

    /** True when both hold the same compact form. */
    @Override
    public boolean equals(Object other) {
        return other instanceof MauritiusNationalIdentityCardNumber that && value.equals(that.value);
    }

    @Override
    public int hashCode() {
        return value.hashCode();
    }

    /** Orders by the compact form. */
    @Override
    public int compareTo(MauritiusNationalIdentityCardNumber other) {
        return value.compareTo(other.value);
    }

    /** The {@link #compact(String)} form, without separators. */
    @Override
    public String toString() {
        return value;
    }

    // -----------------------------------------------------------------------------------------
    // The validator. It receives the compact form and applies the scheme's rules in order,
    // returning the first rule broken, or null when every rule passes. It returns exactly what
    // the Rust crate's validator returns for the same input.

    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    private static final String ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static ErrorKind validateCompact(String s) {
        // Only digits and upper-case letters may appear.
        if (!isUpperAlnum(s)) {
            return ErrorKind.CHARACTERS;
        }
        // Letter + DDMMYY + six-digit serial + check character = 14.
        if (s.length() != 14) {
            return ErrorKind.LENGTH;
        }
        // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
        // digits. Anything else is a Structure error.
        char initial = s.charAt(0);
        if (initial < 'A' || initial > 'Z' || !isDigits(s.substring(1, 13))) {
            return ErrorKind.STRUCTURE;
        }
        // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
        // month-day pair is checked (29 February always allowed); else a Date error.
        if (!isMonthDay(field(s.substring(3, 5)), field(s.substring(1, 3)))) {
            return ErrorKind.DATE;
        }
        // Value of a character: its index in ALPHABET (always found, since s is upper alnum).
        // Weighted sum of positions 0-12 with weights 14 down to 2.
        int sum = 0;
        for (int i = 0; i < 13; i++) {
            sum += ALPHABET.indexOf(s.charAt(i)) * (14 - i);
        }
        // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
        int index = (17 - sum % 17) % 17;
        // The last character (position 13) must be ALPHABET[index], else a Checksum error.
        return ALPHABET.charAt(index) == s.charAt(13) ? null : ErrorKind.CHECKSUM;
    }

    /** Separators removed; see {@link #compact(String)}. */
    private static String compactUnchecked(String value) {
        return stripSeparators(value);
    }

    // -----------------------------------------------------------------------------------------
    // Private helpers. Each identifier package carries its own copy of the helpers it uses, so
    // the packages share no code and have no dependencies.

    /** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
    private static String stripSeparators(String value) {
        StringBuilder out = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            if (c != ' ' && c != '.' && c != '-' && c != '/') {
                out.append(c);
            }
        }
        return out.toString();
    }

    /** True when {@code s} is non-empty and every character is an ASCII digit. */
    private static boolean isDigits(String s) {
        if (s.isEmpty()) {
            return false;
        }
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c < '0' || c > '9') {
                return false;
            }
        }
        return true;
    }

    /** True when {@code s} is non-empty and every character is an ASCII digit or upper-case letter. */
    private static boolean isUpperAlnum(String s) {
        if (s.isEmpty()) {
            return false;
        }
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (!((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z'))) {
                return false;
            }
        }
        return true;
    }

    /** The decimal value of an all-digit string; a value too large for a long saturates. */
    private static long number(String s) {
        long n = 0;
        for (int i = 0; i < s.length(); i++) {
            int d = (s.charAt(i) - '0') & 0xFFFF;
            n = n > (Long.MAX_VALUE - d) / 10 ? Long.MAX_VALUE : n * 10 + d;
        }
        return n;
    }

    /** The decimal value of a short all-digit field (a day, a month, a year). */
    private static int field(String s) {
        return (int) Math.min(number(s), Integer.MAX_VALUE);
    }

    /** True when year, month (1 to 12) and day name a real calendar day; the year is a full year. */
    private static boolean isCalendarDate(int year, int month, int day) {
        boolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
        int last = switch (month) {
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            case 4, 6, 9, 11 -> 30;
            case 2 -> leap ? 29 : 28;
            default -> 0;
        };
        return day >= 1 && day <= last;
    }

    /**
     * True when month and day could be a real day in some year: February allows 29, because the
     * century of a two-digit year is not always known.
     */
    private static boolean isMonthDay(int month, int day) {
        return isCalendarDate(2000, month, day);
    }
}
