cmake_minimum_required(VERSION 3.22)

if(APPLE AND NOT CMAKE_OSX_ARCHITECTURES)
    set(CMAKE_OSX_ARCHITECTURES "x86_64;arm64" CACHE STRING "Build Universal Binary for macOS (Intel + Apple Silicon)")
endif()

project(ABDMS2000 VERSION 1.0.0 LANGUAGES C CXX)

enable_testing()

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# ============================================================
# Plugin nativo (CLAP + VST3 + VST2 + AUv2 + Standalone)
# vía ABDShared::PluginWrapper (0 % JUCE, ADR-010)
# La definición del target vive en dry/CMakeLists.txt.
# ============================================================
include("${CMAKE_CURRENT_LIST_DIR}/dry/CMakeLists.txt")

add_executable(ABDMS2000_DrySmoke
    "${CMAKE_CURRENT_LIST_DIR}/Tests/ABDMS2000_DrySmoke.cpp"
)
target_link_libraries(ABDMS2000_DrySmoke PRIVATE abdms2000_engine)
enable_testing()
add_test(NAME ABDMS2000_DrySmoke COMMAND ABDMS2000_DrySmoke)
