#include "ABDMS2000PluginAdapter.h"
#include "../State/ParameterRegistry.gen.h"

#include <algorithm>
#include <array>
#include <cstring>
#include <memory>

namespace ABDMS2000::Plugin
{

std::string jsonEscape(std::string_view s)
{
    std::string out;
    out.reserve(s.size() + 8);
    for (char c : s)
    {
        switch (c)
        {
            case '"':  out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n";  break;
            case '\r': out += "\\r";  break;
            case '\t': out += "\\t";  break;
            default:   out += c;      break;
        }
    }
    return out;
}

const std::vector<abd::plugin::ParamDescriptor>& buildMs2000Descriptors()
{
    static const std::vector<abd::plugin::ParamDescriptor> descs = []()
    {
        const auto& all = ABDMS2000::ParameterRegistry::getAllParameters();
        std::vector<abd::plugin::ParamDescriptor> v;
        v.reserve(all.size());
        for (std::size_t i = 0; i < all.size(); ++i)
        {
            const auto& m = all[i];
            std::uint32_t flags = abd::plugin::kParamAutomatable;
            if (m.type == ABDMS2000::ParamType::Boolean)
                flags |= abd::plugin::kParamStepped | abd::plugin::kParamBoolean;
            else if (m.type == ABDMS2000::ParamType::Integer || m.type == ABDMS2000::ParamType::Choice)
                flags |= abd::plugin::kParamStepped;

            v.push_back(abd::plugin::ParamDescriptor{
                static_cast<std::uint32_t>(i),
                m.id ? m.id : "",
                m.name ? m.name : "",
                m.group ? m.group : "MS2000",
                m.min,
                m.max,
                m.defaultValue,
                flags
            });
        }
        return v;
    }();
    return descs;
}

ABDMS2000PluginAdapter::ABDMS2000PluginAdapter()
{
    engine.bindFlatParamStore(store);
    engine.updateParameters();
}

void ABDMS2000PluginAdapter::prepare(double sr, int maxBlockSize) noexcept
{
    sampleRate = sr > 0.0 ? sr : 44100.0;
    blockSize = maxBlockSize > 0 ? maxBlockSize : 512;
    engine.prepare(sampleRate, blockSize);
    engine.bindFlatParamStore(store);
    engine.updateParameters();
}

void ABDMS2000PluginAdapter::reset() noexcept
{
    engine.reset();
}

void ABDMS2000PluginAdapter::setTransportContext(const abd::engines::EngineTransportContext& ctx) noexcept
{
    if (ctx.bpm > 10.0)
    {
        hostBpm.store(static_cast<float>(ctx.bpm), std::memory_order_relaxed);
        engine.setTempoBPM(static_cast<float>(ctx.bpm));
    }
}

void ABDMS2000PluginAdapter::noteOn(int midiNote, float velocity01, float /*accent01*/) noexcept
{
    midiQueue.push(abd::synth::MidiEvent::noteOn(1, std::clamp(midiNote, 0, 127), std::clamp(velocity01, 0.0f, 1.0f)));
}

void ABDMS2000PluginAdapter::noteOff(int midiNote) noexcept
{
    midiQueue.push(abd::synth::MidiEvent::noteOff(1, std::clamp(midiNote, 0, 127), 0.0f));
}

void ABDMS2000PluginAdapter::allNotesOff() noexcept
{
    engine.enqueueAllNotesOff();
}

void ABDMS2000PluginAdapter::setSustainPedal(bool down) noexcept
{
    abd::synth::MidiEvent ev{};
    ev.data[0] = 0xB0u;
    ev.data[1] = 64u;
    ev.data[2] = down ? 127u : 0u;
    ev.size = 3;
    midiQueue.push(ev);
}

void ABDMS2000PluginAdapter::handleRawMidi(const std::uint8_t* data, std::size_t size) noexcept
{
    if (data == nullptr || size == 0) return;
    abd::synth::MidiEvent ev{};
    const std::size_t n = std::min<std::size_t>(size, 3);
    std::memcpy(ev.data, data, n);
    ev.size = static_cast<std::uint8_t>(n);
    ev.samplePosition = 0;
    midiQueue.push(ev);
}

bool ABDMS2000PluginAdapter::renderBlock(float* outL, float* outR, int numSamples) noexcept
{
    if (outL == nullptr || outR == nullptr || numSamples <= 0)
        return false;

    std::fill_n(outL, numSamples, 0.0f);
    std::fill_n(outR, numSamples, 0.0f);

    std::array<abd::synth::MidiEvent, 128> batch{};
    int count = 0;
    while (count < 128 && midiQueue.pop(batch[static_cast<std::size_t>(count)]))
        ++count;

    float* channels[2] = { outL, outR };
    abd::synth::AudioBlockView view(channels, 2, numSamples);
    engine.processBlock(view, batch.data(), count, hostBpm.load(std::memory_order_relaxed), false, 0.0);
    return true;
}

std::size_t ABDMS2000PluginAdapter::getParamCount() const noexcept { return buildMs2000Descriptors().size(); }
const abd::plugin::ParamDescriptor* ABDMS2000PluginAdapter::getParamDescriptors() const noexcept { return buildMs2000Descriptors().data(); }

float ABDMS2000PluginAdapter::getParamByIndex(std::uint32_t index) const noexcept
{
    const auto& descs = buildMs2000Descriptors();
    if (index >= descs.size()) return 0.0f;
    return store.getRaw(descs[index].key);
}

void ABDMS2000PluginAdapter::setParamByIndex(std::uint32_t index, float plainValue) noexcept
{
    const auto& descs = buildMs2000Descriptors();
    if (index >= descs.size()) return;
    store.setRaw(descs[index].key, plainValue);
}

bool ABDMS2000PluginAdapter::setParamByKey(std::string_view key, float plainValue) noexcept
{
    return store.setRaw(std::string(key).c_str(), plainValue);
}

bool ABDMS2000PluginAdapter::getParamByKey(std::string_view key, float& outValue) const noexcept
{
    const std::string k(key);
    if (store.resolveSlot(k) == ABDMS2000::FlatParamStore::kNoSlot) return false;
    outValue = store.getRaw(k.c_str());
    return true;
}

} // namespace ABDMS2000::Plugin

namespace abd::plugin
{

const PluginDescriptor& getPluginDescriptor()
{
    static const PluginDescriptor desc {
        "com.abdsynths.abdms2000",
        "ABDMS2000",
        "ABD Synths",
        "https://abdsynths.com",
        "1.0.0",
        "ABDMS2000 Dual-Timbre Virtual Analog & Vocoder Synthesizer",
        'MS2K',
        1280,
        820,
        true,
        true
    };
    return desc;
}

std::unique_ptr<IPluginEngine> createPluginEngine()
{
    return std::make_unique<ABDMS2000::Plugin::ABDMS2000PluginAdapter>();
}

} // namespace abd::plugin
