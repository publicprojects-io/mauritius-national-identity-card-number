// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "mauritius-national-identity-card-number-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsMauritiusNationalIdentityCardNumber", targets: ["PublicProjectsMauritiusNationalIdentityCardNumber"]),
    ],
    targets: [
        .target(name: "PublicProjectsMauritiusNationalIdentityCardNumber", path: "implementations/swift/Sources/PublicProjectsMauritiusNationalIdentityCardNumber"),
        .testTarget(name: "PublicProjectsMauritiusNationalIdentityCardNumberTests", dependencies: ["PublicProjectsMauritiusNationalIdentityCardNumber"], path: "implementations/swift/Tests/PublicProjectsMauritiusNationalIdentityCardNumberTests"),
    ]
)
