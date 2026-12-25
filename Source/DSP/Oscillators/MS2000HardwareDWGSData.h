#pragma once
#include <cstddef>
#include <cstdint>

namespace ABDMS2000
{
namespace HardwareDWGS
{

// Extracted directly from Korg MS2000 1MB Flash ROM (flash.bin @ 0x040000 - 0x097E50).
// Contains the 64 authentic root single-cycle 16-bit PCM DWGS waveforms.

static constexpr size_t kNumWaves = 64;
static constexpr size_t kTotalSamples = 51805;

static constexpr const char *kAuthenticLCDNames[64] = {
    "SynSine1", "SynSine2", "SynSine3", "SynSine4", "SynSine5", "SynSine6", "SynSine7", "SynBass1",
    "SynBass2", "SynBass3", "SynBass4", "SynBass5", "SynBass6", "SynBass7", "SynWave1", "SynWave2",
    "SynWave3", "SynWave4", "SynWave5", "SynWave6", "SynWave7", "SynWave8", "SynWave9", "5thWave1",
    "5thWave2", "5thWave3", "Digi1",    "Digi2",    "Digi3",    "Digi4",    "Digi5",    "Digi6",
    "Digi7",    "Digi8",    "Endless",  "E.Piano1", "E.Piano2", "E.Piano3", "E.Piano4", "Organ1",
    "Organ2",   "Organ3",   "Organ4",   "Organ5",   "Organ6",   "Organ7",   "Clav1",    "Clav2",
    "Guitar1",  "Guitar2",  "Guitar3",  "Bass1",    "Bass2",    "Bass3",    "Bass4",    "Bass5",
    "Bell1",    "Bell2",    "Bell3",    "Bell4",    "Voice1",   "Voice2",   "Voice3",   "Voice4"};

static constexpr uint32_t kWaveOffsets[64] = {
    0u,     512u,   1024u,  1792u,  2560u,  3328u,  4096u,  4864u,  5632u,  6400u,  7168u,  8192u,  9216u,
    10240u, 11776u, 12800u, 13568u, 14080u, 14848u, 15360u, 16477u, 16989u, 18013u, 19037u, 19805u, 20573u,
    21341u, 21853u, 22365u, 22877u, 23389u, 23901u, 24669u, 25181u, 25949u, 30045u, 30813u, 31325u, 31837u,
    32349u, 33117u, 33885u, 34653u, 35421u, 36189u, 36957u, 37725u, 38237u, 39005u, 39517u, 40285u, 40797u,
    41565u, 43101u, 43869u, 45405u, 46941u, 47453u, 47965u, 48477u, 49245u, 50013u, 50781u, 51293u};

static constexpr uint16_t kWaveLengths[64] = {
    512u, 512u, 768u,  768u,  768u,  768u,  768u,  768u,  768u, 768u, 1024u, 1024u, 1024u, 1536u, 1024u, 768u,
    512u, 768u, 512u,  1117u, 512u,  1024u, 1024u, 768u,  768u, 768u, 512u,  512u,  512u,  512u,  512u,  768u,
    512u, 768u, 4096u, 768u,  512u,  512u,  512u,  768u,  768u, 768u, 768u,  768u,  768u,  768u,  512u,  768u,
    512u, 768u, 512u,  768u,  1536u, 768u,  1536u, 1536u, 512u, 512u, 512u,  768u,  768u,  768u,  512u,  512u};

static constexpr int16_t kWaveSamples[51805] = {
#include "MS2000HardwareDWGSData_01.h"
#include "MS2000HardwareDWGSData_02.h"
#include "MS2000HardwareDWGSData_03.h"
#include "MS2000HardwareDWGSData_04.h"
#include "MS2000HardwareDWGSData_05.h"
#include "MS2000HardwareDWGSData_06.h"
#include "MS2000HardwareDWGSData_07.h"
};

}  // namespace HardwareDWGS
}  // namespace ABDMS2000
