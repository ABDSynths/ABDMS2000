#include "DWGSTables.h"
#include "../Common/DSPUtils.h"
#include "WavetableLoader.h"
#include <algorithm>
#include <cmath>
#include <string>

namespace ABDMS2000
{

void DWGSTables::generateStandardProcedural(size_t slot) noexcept
{
    float *t = &wavetableMemory_[slot * SAMPLES_PER_TABLE];
    float h[16] {};
    h[0] = 1.0f;

    if (slot < 8)
    {
        float d = 1.0f + slot * 0.25f;
        for (int i = 1; i < 16; ++i)
            h[i] = std::pow(1.0f / (i + 1), d);
    }
    else if (slot < 12)
    {
        h[1] = 0.7f;
        h[3] = 0.4f;
        h[5] = 0.3f;
    }
    else if (slot < 20)
    {
        h[1] = 0.8f;
        h[3] = 0.6f;
        h[6] = 0.5f;
        h[10] = 0.35f;
        h[13] = 0.2f;
    }
    else if (slot < 29)
    {
        int db = static_cast<int>(slot - 21);
        h[0] = 1.0f;
        h[1] = (db & 1) ? 0.8f : 0.0f;
        h[2] = (db & 2) ? 0.7f : 0.2f;
        h[3] = (db & 4) ? 0.6f : 0.0f;
        h[5] = (db & 8) ? 0.5f : 0.3f;
        h[7] = 0.4f;
    }
    else if (slot < 40)
    {
        for (int i = 1; i < 16; ++i)
            h[i] = 1.0f / (i + 1) * std::sin(i * 0.8f);
    }
    else if (slot < 48)
    {
        h[0] = 1.0f;
        h[1] = 0.9f;
        h[2] = 0.5f;
        h[3] = 0.2f;
        h[4] = 0.1f;
    }
    else if (slot < 56)
    {
        for (int i = 1; i < 14; ++i)
            h[i] = 0.6f * std::exp(-std::pow((i - 4.0f), 2.0f) / 8.0f);
    }
    else
    {
        h[0] = 0.3f;
        h[4] = 0.9f;
        h[7] = 0.7f;
        h[11] = 0.5f;
        h[15] = 0.3f;
    }

    float mx = 0.0001f;
    for (size_t s = 0; s < SAMPLES_PER_TABLE; ++s)
    {
        double p = (double) s / SAMPLES_PER_TABLE * DSPUtils::TWO_PI;
        double a = 0.0;
        for (int i = 0; i < 16; ++i)
            if (std::abs(h[i]) > 0.0001f)
                a += h[i] * std::sin((i + 1) * p);
        t[s] = (float) a;
        mx = std::max(mx, std::abs(t[s]));
    }
    float im = 1.0f / mx;
    for (size_t s = 0; s < SAMPLES_PER_TABLE; ++s)
        t[s] *= im;
}


bool DWGSTables::registerWaveform(
    size_t idx, const std::string &name, WaveCategory cat, const float *s, size_t n) noexcept
{
    if (idx >= MAX_EXPANDED_TABLES || !s || !n)
        return false;
    if (!isInitialized_)
        initTables();
    waveNames_[idx] = name;
    waveCategories_[idx] = cat;
    catalog_[idx] = {name, cat, idx};
    float *d = &wavetableMemory_[idx * SAMPLES_PER_TABLE];
    float mx = 0.0001f;
    for (size_t i = 0; i < SAMPLES_PER_TABLE; ++i)
    {
        double p = (double) i / SAMPLES_PER_TABLE * n;
        size_t i0 = (size_t) p % n, i1 = (i0 + 1) % n;
        float fr = (float) (p - (double) i0);
        d[i] = s[i0] + fr * (s[i1] - s[i0]);
        mx = std::max(mx, std::abs(d[i]));
    }
    float im = 1.0f / mx;
    for (size_t i = 0; i < SAMPLES_PER_TABLE; ++i)
        d[i] *= im;
    return true;
}

bool DWGSTables::loadWavToSlot(
    size_t slot, const std::string &name, WaveCategory cat, const uint8_t *d, size_t s) noexcept
{
    if (slot >= MAX_EXPANDED_TABLES || !d || !s)
        return false;
    if (!isInitialized_)
        initTables();
    std::vector<float> raw;
    if (!WavetableLoader::loadWav(d, s, raw))
        return false;
    waveNames_[slot] = name;
    waveCategories_[slot] = cat;
    catalog_[slot] = {name, cat, slot};
    WavetableLoader::resample(raw, &wavetableMemory_[slot * SAMPLES_PER_TABLE]);
    return true;
}

bool DWGSTables::loadM1Bank(const uint8_t *d, size_t sz, size_t start, size_t nw, WaveCategory cat) noexcept
{
    if (start >= MAX_EXPANDED_TABLES)
        return false;
    if (!isInitialized_)
        initTables();
    std::vector<std::vector<float>> w;
    if (!WavetableLoader::loadM1Bank(d, sz, nw, w))
        return false;
    size_t mx = std::min(w.size(), MAX_EXPANDED_TABLES - start);
    for (size_t i = 0; i < mx; ++i)
    {
        WavetableLoader::resample(w[i], &wavetableMemory_[(start + i) * SAMPLES_PER_TABLE]);
    }
    return mx > 0;
}

}  // namespace ABDMS2000
