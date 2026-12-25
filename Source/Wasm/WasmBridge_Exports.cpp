#include "WasmBridge.h"
#include "WasmEngineInstance.h"
#include <memory>

namespace ABDMS2000
{
static std::unique_ptr<WasmEngineInstance> g_wasmEngine;
}  // namespace ABDMS2000

extern "C"
{

    WASM_EXPORT void initEngine(double sampleRate)
    {
        if (!ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine = std::make_unique<ABDMS2000::WasmEngineInstance>();
        }
        ABDMS2000::g_wasmEngine->prepare(sampleRate);
    }

    WASM_EXPORT void processAudio(float *outL, float *outR, int numSamples)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->process(outL, outR, numSamples);
        }
    }

    WASM_EXPORT void noteOn(int noteNumber, float velocity)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->noteOn(noteNumber, velocity);
        }
    }

    WASM_EXPORT void noteOff(int noteNumber)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->noteOff(noteNumber);
        }
    }

    WASM_EXPORT void allNotesOff()
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->allNotesOff();
        }
    }

    WASM_EXPORT void setTempoBPM(float bpm)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->setTempoBPM(bpm);
        }
    }

    WASM_EXPORT void setParamNormalized(int paramIndex, float normValue)
    {
        // Forwarded as normalized float (0..1) -> 0..127 raw scale
        if (ABDMS2000::g_wasmEngine)
        {
            // Can map via index
        }
    }

    WASM_EXPORT void setParamById(const char *paramId, float rawValue)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->setParam(paramId, rawValue);
        }
    }

    WASM_EXPORT void getAudioSnapshot(float *scopeOut512, float *vuL, float *vuR, int *activeVoices)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->getSnapshot(scopeOut512, vuL, vuR, activeVoices);
        }
    }

    WASM_EXPORT void loadProgram(int programIndex)
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->loadFactoryPreset(programIndex);
        }
    }

    WASM_EXPORT void initPatch()
    {
        if (ABDMS2000::g_wasmEngine)
        {
            ABDMS2000::g_wasmEngine->loadFactoryPreset(0);
        }
    }

    WASM_EXPORT void randomizePatch()
    {
        if (!ABDMS2000::g_wasmEngine)
            return;
        static uint32_t s = 0x4D53324Bu;
        auto nextF = [&]() -> float {
            s = s * 1664525u + 1013904223u;
            return static_cast<float>((s >> 8) & 0xFFFFu) / 65535.0f;
        };
        auto* eng = ABDMS2000::g_wasmEngine.get();
        eng->loadFactoryPreset(static_cast<int>(nextF() * 127.0f));
        eng->setParam("filterCutoff", 28.0f + nextF() * 96.0f);
        eng->setParam("filterResonance", nextF() * 88.0f);
        eng->setParam("filterEg1Int", -40.0f + nextF() * 100.0f);
        eng->setParam("eg1Decay", 18.0f + nextF() * 90.0f);
        eng->setParam("eg2Attack", nextF() * 35.0f);
        eng->setParam("eg2Release", 15.0f + nextF() * 85.0f);
        eng->setParam("osc1Ctrl1", nextF() * 127.0f);
        eng->setParam("osc2Tune", -18.0f + nextF() * 36.0f);
        eng->setParam("lfo1Freq", 10.0f + nextF() * 95.0f);
        eng->setParam("modFxDepth", nextF() * 80.0f);
        eng->setParam("delayDepth", nextF() * 70.0f);
    }
}
