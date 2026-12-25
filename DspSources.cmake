# ============================================================================
# ABDMS2000 - Listas compartidas de fuentes DSP (single-source, anti-drift)
#
# Consumidas por DOS builds:
#   - dry/CMakeLists.txt (plugin nativo + suite de tests, 0 % JUCE)
#   - wasm/CMakeLists.txt (build WebAssembly, 0 % JUCE)
#
# MS2000_PURE_CORE_SOURCES : Motor completo en C++20 puro (0 % JUCE).
# MS2000_DSP_SOURCES_WASM  : Subconjunto compilable bajo Emscripten (sin JUCE).
#
# Las rutas usan CMAKE_CURRENT_LIST_DIR: al procesar este fichero apunta al
# directorio que lo contiene (la raiz del proyecto), sea quien sea el
# consumidor (raiz o wasm/).
#
# NOTA: el build WASM anade por su cuenta SysExCodec.cpp y WasmBridge.cpp.
# ============================================================================

set(MS2000_PURE_CORE_SOURCES
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/SynthEngine.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/SynthEngine_TimbreParams.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/SynthEngine_ModSeq.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/SynthEngine_UpdateParams.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/SynthEngine_ProcessBlock.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/SynthEngine_Midi.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/Voice.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/Voice_Oscillators.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/Voice_Render.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/VoiceManager.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/VoiceManager_Process.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/VAOscillator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/VoxWaveOscillator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/DWGSTables.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/DWGSTables_Loaders.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/DWGSOscillator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/NoiseGenerator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/OSC2Modulator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Filters/MultiModeFilter.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Filters/FilterResonanceComp.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Modulation/VirtualPatchMatrix.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Sequencer/ModSequencer.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Sequencer/Arpeggiator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Effects/ModFX.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Effects/MS2KDelay.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Effects/Equalizer.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Vocoder/MS2KVocoder16Band.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Vocoder/MS2KVocoder16Band_Process.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/State/ParameterRegistry.gen.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/MIDI/MIDIMap.cpp"
)

set(MS2000_DSP_SOURCES_WASM
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/Voice.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/Voice_Oscillators.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/Voice_Render.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/VoiceManager.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/Core/VoiceManager_Process.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/VAOscillator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/VoxWaveOscillator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/DWGSTables.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/DWGSTables_Loaders.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/DWGSOscillator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/NoiseGenerator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Oscillators/OSC2Modulator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Filters/MultiModeFilter.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Filters/FilterResonanceComp.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Modulation/VirtualPatchMatrix.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Sequencer/ModSequencer.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Sequencer/Arpeggiator.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Effects/ModFX.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Effects/MS2KDelay.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Effects/Equalizer.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Vocoder/MS2KVocoder16Band.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/DSP/Vocoder/MS2KVocoder16Band_Process.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/State/ParameterRegistry.gen.cpp"
    "${CMAKE_CURRENT_LIST_DIR}/Source/MIDI/MIDIMap.cpp"
)
