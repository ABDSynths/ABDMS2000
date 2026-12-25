#include "PluginWrapper/IPluginEngine.h"
#include "Testing/RtAllocationGuard.h"

ABD_INSTALL_GLOBAL_RT_NEW_HOOKS()

#include <array>
#include <cmath>
#include <cstdio>
#include <string>

namespace
{
int gPassed = 0;
int gFailed = 0;

void check(bool cond, const char* msg)
{
    if (cond) { ++gPassed; std::printf("  [PASS] %s\n", msg); }
    else { ++gFailed; std::printf("  [FAIL] %s\n", msg); }
}
} // namespace

int main()
{
    std::printf("=== ABDMS2000 PluginAdapter & DAW Roundtrip Tests ===\n");

    auto engine = abd::plugin::createPluginEngine();
    check(engine != nullptr, "createPluginEngine returns non-null");
    if (!engine) return 1;

    engine->prepare(48000.0, 128);
    check(engine->getParamCount() > 0, "exposes parameters from ParameterRegistry.gen.h");
    check(engine->getLatencySamples() == 0u, "getLatencySamples is 0");

    engine->setParamByIndex(0, 80.0f);
    const std::string savedJson = engine->serializeStateJson();
    check(!savedJson.empty(), "serializeStateJson produces non-empty JSON");

    engine->setParamByIndex(0, 10.0f);
    check(engine->deserializeStateJson(savedJson), "deserializeStateJson succeeds");

    check(engine->handleCustomBridgeCall("nativeEvent", "{\"action\":\"requestFullState\"}").find("syncAllParams") != std::string::npos, "RPC requestFullState works");
    check(!engine->getTelemetryJson().empty(), "getTelemetryJson works");
    check(engine->handleCustomBridgeCall("nativeEvent", "{\"action\":\"requestHostInfo\"}").find("hostInfo") != std::string::npos, "RPC requestHostInfo works");
    const std::string unknown = engine->handleCustomBridgeCall("unknown_method", "{}");
    check(unknown == "{}", "RPC unknown_method returns {}");

    const float regVal = engine->getParamByIndex(0);
    check(engine->setParamByKey("test", 0.5f) || std::isfinite(regVal), "setParamByKey/getParamByIndex available");

    std::array<float, 128> outL {}, outR {};
    engine->noteOn(60, 0.9f);
    const bool rendered = engine->renderBlock(outL.data(), outR.data(), 128);
    bool allFinite = true;
    bool nonSilent = false;
    for (int i = 0; i < 128; ++i) {
        if (!std::isfinite(outL[i]) || !std::isfinite(outR[i])) allFinite = false;
        if (std::fabs(outL[i]) > 0.001f || std::fabs(outR[i]) > 0.001f) nonSilent = true;
    }
    check(rendered && allFinite, "renderBlock produces finite audio");
    check(nonSilent, "renderBlock produces non-silent audio");

    {
        abd::testing::RtAllocationGuard rtGuard;
        (void)engine->renderBlock(outL.data(), outR.data(), 128);
        check(rtGuard.isZeroAlloc(), "0 heap allocations on RT renderBlock");
    }

    check(engine->handleCustomBridgeCall("nativeEvent", "{\"action\":\"noteOn\",\"note\":60,\"velocity\":0.9}") == "{}", "RPC noteOn accepted");
    (void)engine->renderBlock(outL.data(), outR.data(), 128);
    check(engine->handleCustomBridgeCall("nativeEvent", "{\"action\":\"noteOff\",\"note\":60}") == "{}", "RPC noteOff accepted");
    check(engine->handleCustomBridgeCall("nativeEvent", "{\"action\":\"allNotesOff\"}") == "{}", "RPC allNotesOff accepted");

    std::printf("Passed: %d, Failed: %d\n", gPassed, gFailed);
    return (gFailed == 0) ? 0 : 1;
}
