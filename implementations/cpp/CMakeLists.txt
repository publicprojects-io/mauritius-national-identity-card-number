cmake_minimum_required(VERSION 3.16)

project(mauritius_national_identity_card_number
  VERSION 0.1.0
  DESCRIPTION "Validate the National Identity Card Number of Mauritius"
  HOMEPAGE_URL "https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::mauritius_national_identity_card_number to get the include path and C++17.
add_library(mauritius_national_identity_card_number INTERFACE)
add_library(publicprojects::mauritius_national_identity_card_number ALIAS mauritius_national_identity_card_number)
target_include_directories(mauritius_national_identity_card_number INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(mauritius_national_identity_card_number INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(mauritius_national_identity_card_number CONFIG REQUIRED) provides publicprojects::mauritius_national_identity_card_number.
install(TARGETS mauritius_national_identity_card_number EXPORT mauritius_national_identity_card_number-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT mauritius_national_identity_card_number-targets
  FILE mauritius_national_identity_card_numberConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/mauritius_national_identity_card_number)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_mauritius_national_identity_card_number tests/test_mauritius_national_identity_card_number.cpp tests/second_unit.cpp)
    target_link_libraries(test_mauritius_national_identity_card_number PRIVATE publicprojects::mauritius_national_identity_card_number)
    set_target_properties(test_mauritius_national_identity_card_number PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_mauritius_national_identity_card_number PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_mauritius_national_identity_card_number PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_mauritius_national_identity_card_number COMMAND test_mauritius_national_identity_card_number)
  endif()
endif()
