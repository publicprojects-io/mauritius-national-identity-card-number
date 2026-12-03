import Foundation
import XCTest
import PublicProjectsMauritiusNationalIdentityCardNumber

final class MauritiusNationalIdentityCardNumberTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("J0101801234565", nil),
        ("J0101801234566", .checksum),
        ("J3201801234565", .date),
        ("J010180123456", .length),
        ("00101801234565", .structure),
        ("§0101801234565", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(MauritiusNationalIdentityCardNumber.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("J0101801234565", nil)
        XCTAssertTrue(MauritiusNationalIdentityCardNumber.isValid("J0101801234565"))
        let id = try MauritiusNationalIdentityCardNumber.parse("J0101801234565")
        sameBytes(id.value, MauritiusNationalIdentityCardNumber.compact("J0101801234565"))
        sameBytes(id.value, "J0101801234565")
        sameBytes(id.description, id.value)
        XCTAssertEqual(MauritiusNationalIdentityCardNumber("J0101801234565"), id)
        XCTAssertEqual(MauritiusNationalIdentityCardNumber(id.description), id)
        XCTAssertEqual(try MauritiusNationalIdentityCardNumber.parse(MauritiusNationalIdentityCardNumber.compact("J0101801234565")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try MauritiusNationalIdentityCardNumber.parse(MauritiusNationalIdentityCardNumber.compact("J0101801234565"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"J0101801234565\"]")
        XCTAssertEqual(try JSONDecoder().decode([MauritiusNationalIdentityCardNumber].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([MauritiusNationalIdentityCardNumber].self, from: Data("[\"§0101801234565\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(MauritiusNationalIdentityCardNumber.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(MauritiusNationalIdentityCardNumber(value) == nil, want != nil)
            do {
                let id = try MauritiusNationalIdentityCardNumber.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, MauritiusNationalIdentityCardNumber.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = MauritiusNationalIdentityCardNumber.compact(value)
            sameBytes(MauritiusNationalIdentityCardNumber.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("J0101801234565".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = MauritiusNationalIdentityCardNumber.validate(value)
                _ = MauritiusNationalIdentityCardNumber.compact(value)
                _ = MauritiusNationalIdentityCardNumber(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = MauritiusNationalIdentityCardNumber.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = MauritiusNationalIdentityCardNumber.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = MauritiusNationalIdentityCardNumber.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = MauritiusNationalIdentityCardNumber.validate("§0101801234565")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testChecksDateAndCheckCharacter() {
        // A wrong check character is rejected.
        expect("J0101801234566", .checksum)
        // Day 32 is not a real day of the month.
        expect("J3201801234565", .date)
    }

    func testCoversWorkedCases() {
        expect("J010180123456", .length)
        expect("00101801234565", .structure)
    }
}
