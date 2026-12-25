#include "DWGSTables.h"
#include "../Common/DSPUtils.h"
#include "MS2000HardwareDWGSData.h"
#include "WavetableLoader.h"
#if __has_include("DWGSBinary.h")
#include "DWGSBinary.h"
#else
namespace DWGSBinary
{
inline const char *getNamedResource(const char *, int &sz)
{
    sz = 0;
    return nullptr;
}
}  // namespace DWGSBinary
#endif
#include <algorithm>
#include <cmath>
#include <string>
#include "DWGSTables_WaveNames.h"
#include "DWGSTables_AkwfCurated.h"
#include "DWGSTables_AkwfExtras.h"

namespace ABDMS2000
{

std::vector<float> DWGSTables::wavetableMemory_;
std::vector<std::string> DWGSTables::waveNames_;
std::vector<WaveCategory> DWGSTables::waveCategories_;
std::vector<WaveEntry> DWGSTables::catalog_;
bool DWGSTables::isInitialized_ = false;

struct M1FileEntry
{
    const char *resName;
    int numWaves;
};
static const M1FileEntry kM1Files[] = {{"AKWF_0001_0100_m1", 100},
                                       {"AKWF_0101_0200_m1", 100},
                                       {"AKWF_0201_0300_m1", 100},
                                       {"AKWF_0301_0400_m1", 100},
                                       {"AKWF_0401_0500_m1", 100},
                                       {"AKWF_nes_m1", 64},
                                       {"ProphetVS_Wave33_56_m1", 24},
                                       {"ProphetVS_Wave57_80_m1", 24},
                                       {"ProphetVS_Wave81_104_m1", 24},
                                       {"ProphetVS_Wave105_128_m1", 24}};

static bool loadM1File(const char *resName, int numWaves, std::vector<std::vector<float>> &out)
{
    int sz = 0;
    const char *d = DWGSBinary::getNamedResource(resName, sz);
    if (!d || sz < 1000)
        return false;
    return WavetableLoader::loadM1Bank(reinterpret_cast<const uint8_t *>(d), (size_t) sz, (size_t) numWaves, out);
}

// ═══════════════════════════════════════════════════════════════
// Initialization
// ═══════════════════════════════════════════════════════════════

void DWGSTables::initTables() noexcept
{
    if (isInitialized_)
        return;
    wavetableMemory_.assign(TOTAL_MAX_SAMPLES, 0.0f);
    waveNames_.assign(MAX_EXPANDED_TABLES, "");
    waveCategories_.assign(MAX_EXPANDED_TABLES, WaveCategory::User);

    // ── Slots 0-63: Authentic Korg MS2000 Hardware DWGS PCM Wavetables (from flash.bin @ 0x040000) ──
    for (size_t t = 0; t < NUM_STANDARD_TABLES; ++t)
    {
        waveNames_[t] =
            (t < 64 && kDWGSStandardNames[t] != nullptr) ? kDWGSStandardNames[t] : ("DWGS_" + std::to_string(t + 1));
        waveCategories_[t] = getDWGSStandardCategory(t);

        if (t < HardwareDWGS::kNumWaves)
        {
            const uint32_t offset = HardwareDWGS::kWaveOffsets[t];
            const uint16_t length = HardwareDWGS::kWaveLengths[t];
            if (length > 0 && (offset + length) <= HardwareDWGS::kTotalSamples)
            {
                std::vector<float> srcWave(length);
                for (uint16_t s = 0; s < length; ++s)
                    srcWave[s] = static_cast<float>(HardwareDWGS::kWaveSamples[offset + s]) * (1.0f / 32768.0f);
                WavetableLoader::resample(srcWave, &wavetableMemory_[t * SAMPLES_PER_TABLE]);
            }
            else
            {
                generateStandardProcedural(t);
            }
        }
        else
        {
            generateStandardProcedural(t);
        }
    }

#if !defined(ABD_EMBEDDED_STATIC)
    // ── Slots 64-159: Prophet VS (96 real waves) ──
    for (size_t t = 64; t < 64 + 96; ++t)
    {
        size_t idx = t - 64;
        waveNames_[t] =
            (idx < 96 && kProphetVSNames[idx] != nullptr) ? kProphetVSNames[idx] : ("PVS_" + std::to_string(idx + 1));
    }
    // Load Prophet VS .m1 files: 4 files x 24 waves = 96 total at slot 64
    const char *pvsFiles[] = {
        "ProphetVS_Wave33_56_m1", "ProphetVS_Wave57_80_m1", "ProphetVS_Wave81_104_m1", "ProphetVS_Wave105_128_m1"};
    size_t pvsSlot = 64;
    for (int f = 0; f < 4; ++f)
    {
        std::vector<std::vector<float>> w;
        if (loadM1File(pvsFiles[f], 24, w))
        {
            for (size_t i = 0; i < w.size(); ++i)
            {
                WavetableLoader::resample(w[i], &wavetableMemory_[pvsSlot * SAMPLES_PER_TABLE]);
                waveCategories_[pvsSlot] = WaveCategory::Basic;
                if (++pvsSlot >= 160)
                    break;
            }
        }
        else
        {
            for (size_t i = 0; i < 24 && pvsSlot < 160; ++i)
            {
                generateStandardProcedural(pvsSlot % 64);
                pvsSlot++;
            }
        }
    }

    // ── AKWF curated (160-287) + AKWF extras (288-383) ──
    auto loadAKWFSet = [&](const AKWFEntry *list, size_t count, size_t baseSlot)
    {
        std::vector<std::vector<float>> files[6];
        for (int fi = 0; fi < 6; ++fi)
        {
            int nw = (fi < 5) ? 100 : 64;
            if (!loadM1File(kM1Files[fi].resName, nw, files[fi]))
                files[fi].clear();
        }
        for (size_t i = 0; i < count; ++i)
        {
            const auto &e = list[i];
            size_t slot = baseSlot + i;
            if (slot >= MAX_EXPANDED_TABLES)
                break;
            const char *entryName = (e.name != nullptr) ? e.name : "AKWF_Wave";
            waveNames_[slot] = entryName;
            waveCategories_[slot] = e.cat;
            if (e.fileIdx < 6 && !files[e.fileIdx].empty() && e.waveInFile < files[e.fileIdx].size())
                WavetableLoader::resample(files[e.fileIdx][e.waveInFile], &wavetableMemory_[slot * SAMPLES_PER_TABLE]);
            else
            {
                memset(&wavetableMemory_[slot * SAMPLES_PER_TABLE], 0, SAMPLES_PER_TABLE * sizeof(float));
            }
        }
    };
    loadAKWFSet(kAKWF, std::size(kAKWF), 160);
    loadAKWFSet(kAKWFExtras, std::size(kAKWFExtras), 288);

    // ── Slots 384-511: User bank (empty for drag & drop) ──
    for (size_t t = 384; t < MAX_EXPANDED_TABLES; ++t)
    {
        waveNames_[t] = "User_" + std::to_string(t - 383);
        waveCategories_[t] = WaveCategory::User;
    }
#endif

    // Build catalog
    catalog_.clear();
    catalog_.reserve(MAX_EXPANDED_TABLES);
    for (size_t t = 0; t < MAX_EXPANDED_TABLES; ++t)
        catalog_.push_back({waveNames_[t], waveCategories_[t], t});
    isInitialized_ = true;
}

// ═══════════════════════════════════════════════════════════════
// Public API
// ═══════════════════════════════════════════════════════════════

const float *DWGSTables::getTableData() noexcept
{
    if (!isInitialized_)
        initTables();
    return wavetableMemory_.data();
}
const char *DWGSTables::getWaveName(size_t i) noexcept
{
    if (!isInitialized_)
        initTables();
    return (i < waveNames_.size() && !waveNames_[i].empty()) ? waveNames_[i].c_str() : "Unknown";
}
WaveCategory DWGSTables::getWaveCategory(size_t i) noexcept
{
    if (!isInitialized_)
        initTables();
    return (i < waveCategories_.size()) ? waveCategories_[i] : WaveCategory::User;
}
size_t DWGSTables::getTotalWaveforms() noexcept
{
    return MAX_EXPANDED_TABLES;
}
const std::vector<WaveEntry> &DWGSTables::getCatalog() noexcept
{
    if (!isInitialized_)
        initTables();
    return catalog_;
}

std::vector<WaveEntry> DWGSTables::search(const std::string &q) noexcept
{
    if (!isInitialized_)
        initTables();
    std::vector<WaveEntry> r;
    if (q.empty())
        return r;
    std::string lo = q;
    for (auto &c : lo)
        c = (char) tolower((unsigned char) c);
    for (auto &e : catalog_)
    {
        std::string wl = e.name;
        for (auto &c : wl)
            c = (char) tolower((unsigned char) c);
        if (wl.find(lo) != std::string::npos)
            r.push_back(e);
    }
    return r;
}

std::vector<WaveEntry> DWGSTables::filterByCategory(WaveCategory cat) noexcept
{
    if (!isInitialized_)
        initTables();
    std::vector<WaveEntry> r;
    for (auto &e : catalog_)
        if (e.category == cat)
            r.push_back(e);
    return r;
}

}  // namespace ABDMS2000
