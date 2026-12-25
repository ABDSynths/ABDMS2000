#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <string>
#include <SynthCore/LcdTextFormatter.h>
#include "../DSP/Oscillators/DWGSTables.h"

namespace ABDMS2000
{
using LCDScreenText = abd::synth::LcdScreenLines;
namespace detail
{
inline std::string lcdPad16(const std::string &str) { return abd::synth::LcdTextFormatter::pad(str, 16); }
inline std::string lcdPadVal3(int v)
{
    std::string s = std::to_string(v);
    while (s.length() < 3) s = " " + s;
    return s;
}
inline std::string lcdPadSigned(int v)
{
    std::string s = (v > 0 ? "+" : "") + std::to_string(v);
    while (s.length() < 3) s = " " + s;
    return s;
}

inline bool formatToneFilterParam(const std::string &paramId, float value, LCDScreenText &out)
{
    if (paramId == "filterCutoff")
        out = {lcdPad16("6.VCF           "), lcdPad16("Cutoff     :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "filterResonance")
        out = {lcdPad16("6.VCF           "), lcdPad16("Resonance  :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "filterType")
    {
        int t = static_cast<int>(value);
        const char *names[] = {"24LPF", "12LPF", "12BPF", "12HPF"};
        out = {lcdPad16("6.VCF           "), lcdPad16(std::string("Type       :") + ((t >= 0 && t < 4) ? names[t] : "24LPF"))};
    }
    else if (paramId == "filterEg1Int")
        out = {lcdPad16("6.VCF           "), lcdPad16("EG1 Int    :" + lcdPadSigned(static_cast<int>(std::round(value))))};
    else if (paramId == "filterKeyTrack")
        out = {lcdPad16("6.VCF           "), lcdPad16("KBD Track  :" + lcdPadSigned(static_cast<int>(std::round(value))))};
    else if (paramId == "filterVelo")
        out = {lcdPad16("6.VCF           "), lcdPad16("Velo Sens  :" + lcdPadSigned(static_cast<int>(std::round(value))))};
    else if (paramId == "osc1Wave")
    {
        int w = static_cast<int>(value);
        const char *waves[] = {"SAW", "PULSE", "TRIANGLE", "CROSS", "VOX", "DWGS", "NOISE", "AUDIO IN"};
        out = {lcdPad16("3.OSC 1         "), lcdPad16(std::string("Wave      :") + ((w >= 0 && w < 8) ? waves[w] : "SAW"))};
    }
    else if (paramId == "osc1Ctrl1" || paramId == "osc1Control1")
        out = {lcdPad16("3.OSC 1         "), lcdPad16("Control 1  :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "osc1Ctrl2")
        out = {lcdPad16("3.OSC 1         "), lcdPad16("Control 2  :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "osc1DwgsWave")
    {
        int val = static_cast<int>(std::round(value));
        size_t idx = static_cast<size_t>(std::clamp(val, 0, static_cast<int>(DWGSTables::MAX_EXPANDED_TABLES - 1)));
        const char *wName = DWGSTables::getWaveName(idx);
        if (wName != nullptr && wName[0] != '\0')
            out = {lcdPad16("3.OSC 1         "), lcdPad16(std::string("DWGS:") + wName)};
        else
        {
            std::string valStr = std::to_string(val);
            while (valStr.length() < 2) valStr = "0" + valStr;
            out = {lcdPad16("3.OSC 1         "), lcdPad16("DWGS Wave  :DWGS" + valStr)};
        }
    }
    else if (paramId == "osc2Wave")
    {
        int w = static_cast<int>(value);
        const char *waves[] = {"SAW", "SQUARE", "TRIANGLE"};
        out = {lcdPad16("4.OSC 2         "), lcdPad16(std::string("Wave       :") + ((w >= 0 && w < 3) ? waves[w] : "SAW"))};
    }
    else if (paramId == "osc2ModType" || paramId == "osc2ModMode")
    {
        int m = static_cast<int>(value);
        const char *modes[] = {"OFF", "RING", "SYNC", "RING+SYNC"};
        out = {lcdPad16("4.OSC 2         "), lcdPad16(std::string("Modulation :") + ((m >= 0 && m < 4) ? modes[m] : "OFF"))};
    }
    else if (paramId == "osc2Semitone")
    {
        int val = static_cast<int>(std::round(value));
        out = {lcdPad16("4.OSC 2         "), lcdPad16("Semitone   :" + std::string(val > 0 ? "+" : "") + std::to_string(val))};
    }
    else if (paramId == "osc2Tune")
    {
        int val = static_cast<int>(std::round(value));
        out = {lcdPad16("4.OSC 2         "), lcdPad16("Tune       :" + std::string(val > 0 ? "+" : "") + std::to_string(val))};
    }
    else if (paramId == "mixOsc1Level")
        out = {lcdPad16("5.MIXER         "), lcdPad16("OSC1 Level :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "mixOsc2Level")
        out = {lcdPad16("5.MIXER         "), lcdPad16("OSC2 Level :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "mixNoiseLevel")
        out = {lcdPad16("5.MIXER         "), lcdPad16("Noise Level:" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "ampLevel")
        out = {lcdPad16("7.VCA/AMP       "), lcdPad16("Level      :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "ampPan")
    {
        int val = static_cast<int>(std::round(value));
        std::string panStr = (val == 0 || val == 64) ? "CNT" : (val < 0 ? "L" + std::to_string(-val) : "R" + std::to_string(val));
        out = {lcdPad16("7.VCA/AMP       "), lcdPad16("Panpot     :" + panStr)};
    }
    else if (paramId == "ampDistortion")
        out = {lcdPad16("7.VCA/AMP       "), lcdPad16(std::string("Distortion :") + (value > 0.5f ? "ON" : "OFF"))};
    else if (paramId == "ampKeyTrack")
        out = {lcdPad16("7.VCA/AMP       "), lcdPad16("KBD Track  :" + lcdPadSigned(static_cast<int>(std::round(value))))};
    else if (paramId == "ampVelo")
        out = {lcdPad16("7.VCA/AMP       "), lcdPad16("Velo Sens  :" + lcdPadSigned(static_cast<int>(std::round(value))))};
    else
        return false;
    return true;
}
}  // namespace detail
}  // namespace ABDMS2000
