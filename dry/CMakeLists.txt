cmake_minimum_required(VERSION 3.22)

if(APPLE AND NOT DEFINED CMAKE_OSX_ARCHITECTURES)
    set(CMAKE_OSX_ARCHITECTURES "x86_64;arm64" CACHE STRING "Build Universal Binary for macOS" FORCE)
endif()

project(ABDMS2000 VERSION 1.0.0 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
endif()

# 1. ABDShared (100% JUCE-free modules + PluginWrapper)
set(ABDSHARED_BUILD_AUTOUPDATER OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_HARDWAREDRIVERS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_BANKMANAGER OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_AUDIOCOMPARATOR OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_PLUGINWRAPPER ON CACHE BOOL "" FORCE)

add_subdirectory("${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code" "${CMAKE_BINARY_DIR}/ABDShared_build")

# 2. ABDMS2000 Pure C++20 Core + PluginAdapter (0% JUCE)
set(MS2K_ROOT "${CMAKE_CURRENT_LIST_DIR}/..")
include("${MS2K_ROOT}/DspSources.cmake")

add_library(abdms2000_engine STATIC
    ${MS2000_PURE_CORE_SOURCES}
    "${MS2K_ROOT}/Source/Plugin/ABDMS2000PluginAdapter.cpp"
)

target_compile_definitions(abdms2000_engine PUBLIC
    ABDMS2000_CORE_PURE_CPP=1
    ABDMS2000_DISABLE_SCOPE=1
)

target_include_directories(abdms2000_engine PUBLIC
    "${MS2K_ROOT}/Source"
    "${MS2K_ROOT}/Source/Core"
    "${MS2K_ROOT}/Source/State"
    "${MS2K_ROOT}/Source/DSP"
    "${MS2K_ROOT}/Source/DSP/Oscillators"
    "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code"
    "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/SDKs/choc"
)

target_link_libraries(abdms2000_engine PUBLIC
    ABDShared::DspCore
    ABDShared::SynthCore
    ABDShared::DspEffects
    ABDShared::PluginWrapper
)

# 3. Emit CLAP, VST3, VST2, AUv2 (macOS), and Standalone
abd_add_synth_plugin(
    TARGET ABDMS2000
    OUTPUT_NAME "ABDMS2000"
    ENGINE_LIB abdms2000_engine
    WEBUI_DIST_DIR "${MS2K_ROOT}/WebUI/dist"
    WEBUI_SOURCE_DIR "${MS2K_ROOT}/WebUI"
    BUNDLE_IDENTIFIER "com.abdsynths.abdms2000"
    BUNDLE_VERSION "1.0.0"
    VST3_TUID "414244534D5332300000000000000005"
    AU_MANUFACTURER_NAME "ABD Synths"
    AU_MANUFACTURER_CODE "ABDS"
    AU_SUBTYPE_CODE "MS2K"
)

set(MS2K_ROM_BANK_SIDECAR "${MS2K_ROOT}/Roland_D50.abdbank")
if(NOT EXISTS "${MS2K_ROM_BANK_SIDECAR}")
    set(MS2K_ROM_BANK_SIDECAR "${MS2K_ROOT}/Tests/fixtures/Roland_D50.abdbank")
endif()
if(EXISTS "${MS2K_ROM_BANK_SIDECAR}")
    foreach(_tgt IN ITEMS ABDMS2000_Standalone ABDMS2000_VST3 ABDMS2000_CLAP)
        if(TARGET ${_tgt})
            add_custom_command(TARGET ${_tgt} POST_BUILD
                COMMAND ${CMAKE_COMMAND} -E make_directory "$<TARGET_FILE_DIR:${_tgt}>/FactoryBanks/ABDMS2000"
                COMMAND ${CMAKE_COMMAND} -E copy_if_different "${MS2K_ROM_BANK_SIDECAR}" "$<TARGET_FILE_DIR:${_tgt}>/FactoryBanks/ABDMS2000/Roland_D50.abdbank"
                COMMENT "Staging Roland_D50.abdbank sidecar seed next to ${_tgt}"
            )
        endif()
    endforeach()
endif()

if(WIN32 AND TARGET ABDMS2000_Standalone AND EXISTS "${MS2K_ROOT}/Assets/icons/abdms2000.rc")
    target_sources(ABDMS2000_Standalone PRIVATE "${MS2K_ROOT}/Assets/icons/abdms2000.rc")
endif()
