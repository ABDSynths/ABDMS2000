cmake_minimum_required(VERSION 3.22)
project(ABDMS2000 VERSION 1.0.0 LANGUAGES C CXX)

if(MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
endif()

if(DEFINED ENV{ABDSHARED_CODE_DIR} AND NOT DEFINED ABDSHARED_CODE_DIR)
    set(ABDSHARED_CODE_DIR "$ENV{ABDSHARED_CODE_DIR}")
endif()
if(NOT DEFINED ABDSHARED_CODE_DIR)
    set(ABDSHARED_CODE_DIR "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code")
endif()
set(ABDSHARED_CODE_DIR "${ABDSHARED_CODE_DIR}" CACHE PATH "Path to ABDShared Code directory")

include("${ABDSHARED_CODE_DIR}/PluginWrapper/PluginWrapper.cmake")
abd_init_dry_project()
add_subdirectory("${ABDSHARED_CODE_DIR}" "${CMAKE_BINARY_DIR}/ABDShared_build")
include("${ABDSHARED_CODE_DIR}/PluginWrapper/SynthFactory.cmake")

set(MS2K_ROOT "${CMAKE_CURRENT_LIST_DIR}/..")
include("${MS2K_ROOT}/DspSources.cmake")

add_library(abdms2000_engine STATIC
    ${MS2000_PURE_CORE_SOURCES}
    "${MS2K_ROOT}/Source/Plugin/ABDMS2000PluginAdapter.cpp"
    "${MS2K_ROOT}/Source/Plugin/ABDMS2000PluginAdapter_Events.cpp"
)
target_compile_definitions(abdms2000_engine PUBLIC ABDMS2000_DISABLE_SCOPE=1)
target_include_directories(abdms2000_engine PUBLIC
    "${MS2K_ROOT}/Source"
    "${MS2K_ROOT}/Source/Core"
    "${MS2K_ROOT}/Source/State"
    "${MS2K_ROOT}/Source/DSP"
    "${MS2K_ROOT}/Source/DSP/Oscillators"
    "${ABDSHARED_CODE_DIR}"
    "${ABDSHARED_CODE_DIR}/../SDKs/choc"
)
target_link_libraries(abdms2000_engine PUBLIC ABDShared::DspCore ABDShared::SynthCore ABDShared::DspEffects ABDShared::PluginWrapper)

abd_declare_synth_plugin_from_manifest(
    TARGET ABDMS2000
    ROOT_DIR "${MS2K_ROOT}"
    ENGINE_LIB abdms2000_engine
    VERSION "1.0.0"
)

enable_testing()
abd_add_synth_tier1_gate(
    TARGET ABDMS2000_Tier1Gate
    PLUGIN_TARGET ABDMS2000
    ENGINE_LIB abdms2000_engine
    GOLDEN_FILE "${MS2K_ROOT}/Tests/fixtures/golden_audio.json"
)
