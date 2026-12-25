#include "ABDMS2000PluginAdapter.h"
#include "../State/ParameterRegistry.gen.h"
#include "HostModelId.gen.h"
#include <choc/text/choc_JSON.h>

#include <algorithm>
#include <sstream>

namespace ABDMS2000::Plugin
{

std::string ABDMS2000PluginAdapter::serializeStateJson() const
{
    return buildSyncAllParamsObjectJson();
}

bool ABDMS2000PluginAdapter::deserializeStateJson(std::string_view jsonText)
{
    try
    {
        const auto root = choc::json::parse(jsonText);
        if (!root.isObject()) return false;
        const auto& all = ABDMS2000::ParameterRegistry::getAllParameters();
        for (const auto& m : all)
        {
            if (m.id && root.hasObjectMember(m.id))
            {
                const float v = static_cast<float>(root[m.id].getWithDefault<double>(m.defaultValue));
                store.setRaw(m.id, v);
            }
        }
        engine.updateParameters();
        return true;
    }
    catch (...)
    {
        return false;
    }
}

std::string ABDMS2000PluginAdapter::handleCustomBridgeCall(std::string_view method, std::string_view argsJson)
{
    if (method != "nativeEvent")
        return "{}";

    try
    {
        const auto msg = choc::json::parse(argsJson);
        if (!msg.isObject()) return "{}";
        const auto action = std::string(msg["action"].getWithDefault<std::string_view>(""));

        if (action == "requestFullState" || action == "requestState")
        {
            return "{\"events\":[{\"type\":\"syncAllParams\",\"data\":"
                + buildSyncAllParamsObjectJson() + "}]}";
        }
        if (action == "setParam")
        {
            const auto paramId = std::string(msg["paramId"].getWithDefault<std::string_view>(""));
            const float rawVal = static_cast<float>(msg["value"].getWithDefault<double>(0.0));
            if (paramId == "arpTempo")
                engine.setTempoBPM(std::clamp(rawVal, 20.0f, 300.0f));
            if (!paramId.empty())
                store.setRaw(paramId.c_str(), rawVal);
            return "{}";
        }
        if (action == "setTempoBPM")
        {
            const float bpm = std::clamp(static_cast<float>(msg["bpm"].getWithDefault<double>(120.0)), 20.0f, 300.0f);
            hostBpm.store(bpm, std::memory_order_relaxed);
            engine.setTempoBPM(bpm);
            return "{}";
        }
        if (action == "noteOn")
        {
            const int note = std::clamp(msg["note"].getWithDefault<int>(60), 0, 127);
            const float vel = std::clamp(static_cast<float>(msg["velocity"].getWithDefault<double>(0.8)), 0.0f, 1.0f);
            engine.enqueueNoteOn(1, note, vel);
            return "{}";
        }
        if (action == "noteOff")
        {
            const int note = std::clamp(msg["note"].getWithDefault<int>(60), 0, 127);
            const float vel = std::clamp(static_cast<float>(msg["velocity"].getWithDefault<double>(0.0)), 0.0f, 1.0f);
            engine.enqueueNoteOff(1, note, vel, true);
            return "{}";
        }
        if (action == "allNotesOff")
        {
            engine.enqueueAllNotesOff();
            return "{}";
        }
        if (action == "pitchBend")
        {
            engine.setPitchBend(static_cast<float>(msg["value"].getWithDefault<double>(0.0)));
            return "{}";
        }
        if (action == "modWheel")
        {
            engine.setModWheel(static_cast<float>(msg["value"].getWithDefault<double>(0.0)));
            return "{}";
        }
        if (action == "setTestTone")
        {
            engine.setTestToneEnabled(msg["enabled"].getWithDefault<bool>(true));
            return "{}";
        }
        if (action == "setDiagnosticTone")
        {
            const int pt = msg["point"].getWithDefault<int>(0);
            const float freq = static_cast<float>(msg["frequency"].getWithDefault<double>(440.0));
            const float lvl = static_cast<float>(msg["level"].getWithDefault<double>(0.25));
            engine.setDiagnosticTone(pt, freq, lvl);
            return "{}";
        }
        if (action == "triggerDiagnosticNote")
        {
            const int note = std::clamp(msg["note"].getWithDefault<int>(60), 0, 127);
            const float vel = std::clamp(static_cast<float>(msg["velocity"].getWithDefault<double>(0.8)), 0.0f, 1.0f);
            if (msg["isNoteOn"].getWithDefault<bool>(true))
                engine.enqueueNoteOn(1, note, vel);
            else
                engine.enqueueNoteOff(1, note, 0.0f, false);
            return "{}";
        }
        if (action == "setDiagnosticBypass")
        {
            const auto stage = std::string(msg["stage"].getWithDefault<std::string_view>(""));
            engine.setDiagnosticBypass(stage, msg["enabled"].getWithDefault<bool>(false));
            return "{}";
        }
        if (action == "resetDiagnosticBypasses")
        {
            engine.resetAllDiagnosticBypasses();
            return "{}";
        }
        if (action == "hostModel" || action == "requestHostInfo")
        {
            const std::string id = jsonEscape(ABDMS2000::kHostModelId);
            return "{\"events\":["
                "{\"type\":\"hostModel\",\"data\":{\"modelId\":\"" + id + "\"}},"
                "{\"type\":\"hostInfo\",\"data\":{\"modelId\":\"" + id + "\",\"name\":\"ABDMS2000\",\"systems\":[\"native\",\"sysex\"],\"bankCapacity\":128}}"
                "]}";
        }
    }
    catch (...)
    {
    }
    return "{}";
}

std::string ABDMS2000PluginAdapter::buildSyncAllParamsObjectJson() const
{
    std::ostringstream os;
    os << '{';
    const auto& all = ABDMS2000::ParameterRegistry::getAllParameters();
    bool first = true;
    for (std::size_t i = 0; i < all.size(); ++i)
    {
        if (all[i].id == nullptr) continue;
        if (!first) os << ',';
        first = false;
        os << '"' << jsonEscape(all[i].id) << "\":" << store.getRaw(all[i].id);
    }
    os << '}';
    return os.str();
}

} // namespace ABDMS2000::Plugin
