#pragma once
#include "PluginWrapper/IPluginEngine.h"
#include "PluginWrapper/SpscQueue.h"
#include "../Core/FlatParamStore.h"
#include "../Core/SynthEngine.h"
#include <atomic>
#include <cstddef>
#include <cstdint>
#include <string>
#include <string_view>
#include <vector>

namespace ABDMS2000::Plugin
{

std::string jsonEscape(std::string_view s);
const std::vector<abd::plugin::ParamDescriptor>& buildMs2000Descriptors();

class ABDMS2000PluginAdapter final : public abd::plugin::IPluginEngine
{
public:
    ABDMS2000PluginAdapter();
    ~ABDMS2000PluginAdapter() override = default;

    void prepare(double sr, int maxBlockSize) noexcept override;
    void reset() noexcept override;

    const char* getEngineTypeId() const noexcept override { return "abdms2000"; }
    const char* getEngineDisplayName() const noexcept override { return "ABDMS2000"; }
    bool supportsDrumMode() const noexcept override { return false; }

    const abd::engines::EngineControlInputDescriptor* getControlInputDescriptors(std::size_t& outCount) const noexcept override
    {
        outCount = 0;
        return nullptr;
    }
    void setControlInputs(const float*, std::size_t) noexcept override {}
    void clearControlInputs() noexcept override {}

    void setTransportContext(const abd::engines::EngineTransportContext& ctx) noexcept override;
    void noteOn(int midiNote, float velocity01, float accent01) noexcept override;
    void noteOff(int midiNote) noexcept override;
    void allNotesOff() noexcept override;
    void setSustainPedal(bool down) noexcept override;
    void handleRawMidi(const std::uint8_t* data, std::size_t size) noexcept override;
    bool renderBlock(float* outL, float* outR, int numSamples) noexcept override;

    std::size_t getParamCount() const noexcept override;
    const abd::plugin::ParamDescriptor* getParamDescriptors() const noexcept override;
    float getParamByIndex(std::uint32_t index) const noexcept override;
    void setParamByIndex(std::uint32_t index, float plainValue) noexcept override;
    bool setParamByKey(std::string_view key, float plainValue) noexcept override;
    bool getParamByKey(std::string_view key, float& outValue) const noexcept override;

    std::string serializeStateJson() const override;
    bool deserializeStateJson(std::string_view jsonText) override;
    std::string handleCustomBridgeCall(std::string_view method, std::string_view argsJson) override;

private:
    std::string buildSyncAllParamsObjectJson() const;

    ABDMS2000::FlatParamStore store;
    ABDMS2000::SynthEngine engine;
    abd::plugin::SpscQueue<abd::synth::MidiEvent, 1024> midiQueue;
    std::atomic<float> hostBpm { 120.0f };
    double sampleRate { 44100.0 };
    int blockSize { 512 };
};

} // namespace ABDMS2000::Plugin
