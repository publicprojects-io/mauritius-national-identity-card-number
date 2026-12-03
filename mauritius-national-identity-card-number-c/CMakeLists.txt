# An alternative to the Makefile:
#   cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
cmake_minimum_required(VERSION 3.16)
project(mauritius_national_identity_card_number LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_library(mauritius_national_identity_card_number STATIC src/mauritius_national_identity_card_number.c)
target_include_directories(mauritius_national_identity_card_number PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
if(NOT MSVC)
  target_compile_options(mauritius_national_identity_card_number PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
endif()

include(CTest)
if(BUILD_TESTING)
  add_executable(test_mauritius_national_identity_card_number tests/test_mauritius_national_identity_card_number.c)
  target_link_libraries(test_mauritius_national_identity_card_number PRIVATE mauritius_national_identity_card_number)
  if(NOT MSVC)
    target_compile_options(test_mauritius_national_identity_card_number PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
  endif()
  add_test(NAME test_mauritius_national_identity_card_number COMMAND test_mauritius_national_identity_card_number)
endif()
