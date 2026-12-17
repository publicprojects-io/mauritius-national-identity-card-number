package io.publicprojects.mauritius_national_identity_card_number

import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber.Companion.compact
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber.Companion.isValid
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber.Companion.parse
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber.Companion.parseOrNull
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber.Companion.validate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class MauritiusNationalIdentityCardNumberTest {
    /** Every worked example in spec/index.md, with its documented result (null when valid). */
    private val worked: List<Pair<String, ErrorKind?>> = listOf(
            "J0101801234565" to null,
            "J0101801234566" to ErrorKind.CHECKSUM,
            "J3201801234565" to ErrorKind.DATE,
            "J010180123456" to ErrorKind.LENGTH,
            "00101801234565" to ErrorKind.STRUCTURE,
            "\u00a70101801234565" to ErrorKind.CHARACTERS,
    )

    /** Asserts the result of validate for one value; a null expected kind means valid. */
    private fun expect(value: String, expected: ErrorKind?) {
        assertEquals(expected, validate(value), value)
    }

    @Test
    fun exampleIsValidAndEveryConstructorAgrees() {
        expect("J0101801234565", null)
        assertTrue(isValid("J0101801234565"))
        val id = parse("J0101801234565")
        assertEquals(compact("J0101801234565"), id.value)
        assertEquals("J0101801234565", id.value)
        assertEquals(id.value, id.toString())
        assertEquals(id, parseOrNull("J0101801234565"))
        assertEquals(id.hashCode(), assertNotNull(parseOrNull("J0101801234565")).hashCode())
        assertEquals(0, id.compareTo(parse("J0101801234565")))
    }

    @Test
    fun workedExamples() {
        for ((value, expected) in worked) {
            expect(value, expected)
            assertEquals(expected == null, isValid(value), value)
            if (expected == null) {
                assertEquals(compact(value), parse(value).value, value)
            } else {
                val thrown = assertFailsWith<IdentifierException>(value) { parse(value) }
                assertEquals(expected, thrown.kind, value)
                assertNull(parseOrNull(value), value)
            }
        }
    }

    @Test
    fun compactIsIdempotent() {
        for ((value, expected) in worked) {
            val once = compact(value)
            assertEquals(once, compact(once), value)
            expect(once, expected)
        }
    }

    @Test
    fun validationIsTotal() {
        val chars = "J0101801234565".codePoints().toArray().map { String(Character.toChars(it)) }
        for (i in chars.indices) {
            for (replacement in listOf("\u00e9", "\u20ac", "\ud835\udfd8", "\u0000", "a", "Z", "-", " ")) {
                val value = chars.toMutableList().also { it[i] = replacement }.joinToString("")
                validate(value)
                compact(value)
            }
        }
        for (i in 0 until chars.size - 1) {
            for (replacement in listOf("\u00e9", "\u00df", "\u00d1", "\ud835\udfd8")) {
                val value = chars.subList(0, i).joinToString("") + replacement +
                    chars.subList(i + 2, chars.size).joinToString("")
                validate(value)
            }
        }
        for (n in 0 until 40) {
            for (c in listOf("0", "9", "A", "\u00e9", "\u20ac", "\u00a7")) {
                validate(c.repeat(n))
            }
        }
    }

    @Test
    fun errorsNameTheRuleAndNeverEchoTheInput() {
        expect("\u00a70101801234565", ErrorKind.CHARACTERS)
        val thrown = assertFailsWith<IdentifierException> { parse("\u00a70101801234565") }
        assertEquals(ErrorKind.CHARACTERS, thrown.kind)
        assertEquals(ErrorKind.CHARACTERS.description, thrown.message)
        assertFalse(assertNotNull(thrown.message).contains("\u00a7"))
        assertEquals("the check digit or check letter does not match", ErrorKind.CHECKSUM.description)
        assertEquals(
            listOf(ErrorKind.CHARACTERS, ErrorKind.LENGTH, ErrorKind.CHECKSUM, ErrorKind.DATE, ErrorKind.STRUCTURE),
            ErrorKind.entries.toList(),
        )
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    @Test
    fun checksDateAndCheckCharacter() {
        // A wrong check character is rejected.
        expect("J0101801234566", ErrorKind.CHECKSUM)
        // Day 32 is not a real day of the month.
        expect("J3201801234565", ErrorKind.DATE)
    }

    @Test
    fun coversWorkedCases() {
        expect("J010180123456", ErrorKind.LENGTH)
        expect("00101801234565", ErrorKind.STRUCTURE)
    }
}
