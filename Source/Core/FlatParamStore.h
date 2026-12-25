#pragma once

#include <SynthCore/EngineTypes.h>
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstddef>
#include <string_view>
#include <unordered_map>
#include "../State/ParameterRegistry.gen.h"

namespace ABDMS2000
{

/**
 * Pure C++20 flat atomic parameter store (0 JUCE, 0 runtime allocations).
 * Mirrors all parameters in ParameterRegistry (Timbre 1, Timbre 2 `t2*`, ModSeq, Vocoder)
 * so SynthEngine can run identically on Raspberry Pi, WASM, or MCU without APVTS.
 */
class FlatParamStore
{
  public:
    static constexpr std::size_t kMaxSlots = 512;
    static constexpr std::size_t kNoSlot = static_cast<std::size_t>(-1);

    FlatParamStore()
    {
        const auto &all = ParameterRegistry::getAllParameters();
        idToSlot_.reserve(all.size());
        count_ = std::min(all.size(), kMaxSlots);
        for (std::size_t i = 0; i < count_; ++i)
        {
            if (all[i].id != nullptr)
                idToSlot_[std::string_view(all[i].id)] = i;
        }
        resetToDefaults();
    }

    void resetToDefaults() noexcept
    {
        const auto &all = ParameterRegistry::getAllParameters();
        for (std::size_t i = 0; i < count_; ++i)
            values_[i].store(all[i].defaultValue, std::memory_order_relaxed);
    }

    [[nodiscard]] std::size_t resolveSlot(std::string_view id) const noexcept
    {
        const auto it = idToSlot_.find(id);
        return (it != idToSlot_.end()) ? it->second : kNoSlot;
    }

    bool setRaw(const char *id, float val) noexcept
    {
        if (id == nullptr)
            return false;
        const std::size_t slot = resolveSlot(std::string_view(id));
        if (slot == kNoSlot)
            return false;
        const auto &meta = ParameterRegistry::getAllParameters()[slot];
        const float clamped = std::clamp(val, meta.min, meta.max);
        values_[slot].store(clamped, std::memory_order_relaxed);
        return true;
    }

    bool setNormalized(const char *id, float norm01) noexcept
    {
        if (id == nullptr)
            return false;
        const std::size_t slot = resolveSlot(std::string_view(id));
        if (slot == kNoSlot)
            return false;
        const auto &meta = ParameterRegistry::getAllParameters()[slot];
        const float n = std::clamp(norm01, 0.0f, 1.0f);
        float val = meta.min + n * (meta.max - meta.min);
        if (meta.type == ParamType::Integer || meta.type == ParamType::Choice || meta.type == ParamType::Boolean)
            val = std::round(val);
        values_[slot].store(std::clamp(val, meta.min, meta.max), std::memory_order_relaxed);
        return true;
    }

    [[nodiscard]] float getRaw(const char *id, float fallback = 0.0f) const noexcept
    {
        if (id == nullptr)
            return fallback;
        const std::size_t slot = resolveSlot(std::string_view(id));
        return (slot != kNoSlot) ? values_[slot].load(std::memory_order_relaxed) : fallback;
    }

    [[nodiscard]] std::atomic<float> *getAtomicPtr(const char *id) noexcept
    {
        if (id == nullptr)
            return nullptr;
        const std::size_t slot = resolveSlot(std::string_view(id));
        return (slot != kNoSlot) ? &values_[slot] : nullptr;
    }

    [[nodiscard]] abd::synth::ParamReadContext makeReadContext() const noexcept
    {
        abd::synth::ParamReadContext ctx {};
        ctx.userData = const_cast<FlatParamStore *>(this);
        ctx.getFloat = [](void *ud, const char *id, float fallback) noexcept -> float
        {
            return static_cast<const FlatParamStore *>(ud)->getRaw(id, fallback);
        };
        ctx.getBool = [](void *ud, const char *id) noexcept -> bool
        {
            return static_cast<const FlatParamStore *>(ud)->getRaw(id, 0.0f) > 0.5f;
        };
        ctx.getInt = [](void *ud, const char *id) noexcept -> int
        {
            return static_cast<int>(std::round(static_cast<const FlatParamStore *>(ud)->getRaw(id, 0.0f)));
        };
        return ctx;
    }

  private:
    std::array<std::atomic<float>, kMaxSlots> values_ {};
    std::unordered_map<std::string_view, std::size_t> idToSlot_;
    std::size_t count_ {0};
};

}  // namespace ABDMS2000
