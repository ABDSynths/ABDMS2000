#pragma once
#include "LCDMenuFormatter_Tone.h"

namespace ABDMS2000
{
namespace detail
{
inline bool formatModFxSeqParam(const std::string &paramId, float value, LCDScreenText &out)
{
    if (paramId == "eg1Attack")
        out = {lcdPad16("8.EG1 (VCF)     "), lcdPad16("Attack     :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg1Decay")
        out = {lcdPad16("8.EG1 (VCF)     "), lcdPad16("Decay      :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg1Sustain")
        out = {lcdPad16("8.EG1 (VCF)     "), lcdPad16("Sustain    :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg1Release")
        out = {lcdPad16("8.EG1 (VCF)     "), lcdPad16("Release    :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg2Attack")
        out = {lcdPad16("9.EG2 (AMP)     "), lcdPad16("Attack     :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg2Decay")
        out = {lcdPad16("9.EG2 (AMP)     "), lcdPad16("Decay      :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg2Sustain")
        out = {lcdPad16("9.EG2 (AMP)     "), lcdPad16("Sustain    :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "eg2Release")
        out = {lcdPad16("9.EG2 (AMP)     "), lcdPad16("Release    :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "lfo1Wave")
    {
        int w = static_cast<int>(value);
        const char *waves[] = {"SAW", "SQUARE", "TRI", "S&H"};
        out = {lcdPad16("10.LFO 1        "), lcdPad16(std::string("Wave       :") + ((w >= 0 && w < 4) ? waves[w] : "TRI"))};
    }
    else if (paramId == "lfo1Freq")
        out = {lcdPad16("10.LFO 1        "), lcdPad16("Frequency  :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "lfo2Wave")
    {
        int w = static_cast<int>(value);
        const char *waves[] = {"SAW", "SQU+", "SINE", "S&H"};
        out = {lcdPad16("11.LFO 2        "), lcdPad16(std::string("Wave       :") + ((w >= 0 && w < 4) ? waves[w] : "SINE"))};
    }
    else if (paramId == "lfo2Freq")
        out = {lcdPad16("11.LFO 2        "), lcdPad16("Frequency  :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "modFxType")
    {
        int t = static_cast<int>(value);
        const char *names[] = {"CHORUS/FLANG", "ENSEMBLE", "PHASER"};
        out = {lcdPad16("12.MOD FX       "), lcdPad16(std::string("Type       :") + ((t >= 0 && t < 3) ? names[t] : "CHORUS/FLANG"))};
    }
    else if (paramId == "modFxSpeed")
        out = {lcdPad16("12.MOD FX       "), lcdPad16("LFO Speed  :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "modFxDepth")
        out = {lcdPad16("12.MOD FX       "), lcdPad16("Effect Depth:" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "delayType")
    {
        int t = static_cast<int>(value);
        const char *names[] = {"STEREO DELAY", "CROSS DELAY", "L/R DELAY"};
        out = {lcdPad16("13.DELAY FX     "), lcdPad16(std::string("Type       :") + ((t >= 0 && t < 3) ? names[t] : "STEREO DELAY"))};
    }
    else if (paramId == "delayTime")
        out = {lcdPad16("13.DELAY FX     "), lcdPad16("Delay Time :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "delayDepth")
        out = {lcdPad16("13.DELAY FX     "), lcdPad16("Delay Depth:" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "delayFeedback")
        out = {lcdPad16("13.DELAY FX     "), lcdPad16("Feedback   :" + lcdPadVal3(static_cast<int>(std::round(value))))};
    else if (paramId == "eqLowGain")
    {
        int db = static_cast<int>(std::round((value - 64.0f) * (12.0f / 63.0f)));
        out = {lcdPad16("14.EQUALIZER    "), lcdPad16("Low Gain   :" + lcdPadSigned(db) + "dB")};
    }
    else if (paramId == "eqHighGain")
    {
        int db = static_cast<int>(std::round((value - 64.0f) * (12.0f / 63.0f)));
        out = {lcdPad16("14.EQUALIZER    "), lcdPad16("High Gain  :" + lcdPadSigned(db) + "dB")};
    }
    else if (paramId == "arpOn")
        out = {lcdPad16("15.ARPEGGIATOR  "), lcdPad16(std::string("Arp Switch :") + (value > 0.5f ? "ON" : "OFF"))};
    else if (paramId == "arpType")
    {
        int t = static_cast<int>(value);
        const char *names[] = {"UP", "DOWN", "ALT1", "ALT2", "RANDOM", "TRIGGER"};
        out = {lcdPad16("15.ARPEGGIATOR  "), lcdPad16(std::string("Type       :") + ((t >= 0 && t < 6) ? names[t] : "UP"))};
    }
    else if (paramId == "portamentoTime")
        out = {lcdPad16("2.PITCH         "), lcdPad16("Portamento :" + std::to_string(static_cast<int>(std::round(value))))};
    else if (paramId == "scaleType")
    {
        int t = std::clamp(static_cast<int>(value), 0, 9);
        static const char *const kScales[10] = {"Equal Temp", "Pure Major", "Pure Minor", "Arabic", "Pythagorea",
                                                "Werckmeist", "Kirnberger", "Slendro", "Pelog", "User Scale"};
        out = {lcdPad16("1.VOICE         "), lcdPad16(std::string("Scale:") + kScales[t])};
    }
    else if (paramId == "scaleKey")
    {
        int k = std::clamp(static_cast<int>(value), 0, 11);
        static const char *const kKeys[12] = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};
        out = {lcdPad16("1.VOICE         "), lcdPad16(std::string("Scale Key  :") + kKeys[k])};
    }
    else if (paramId == "seqRunMode")
        out = {lcdPad16("16.MOD SEQ      "), lcdPad16(std::string("Run Mode   :") + (value < 0.5f ? "1Shot" : "Loop"))};
    else if (paramId == "seqLastStep")
        out = {lcdPad16("16.MOD SEQ      "), lcdPad16("Last Step  :" + lcdPadVal3(std::clamp(static_cast<int>(std::round(value)), 1, 16)))};
    else if (paramId == "modSeqType")
    {
        int t = std::clamp(static_cast<int>(value), 0, 3);
        static const char *const kTypes[4] = {"FORWARD", "REVERSE", "ALT 1", "ALT 2"};
        out = {lcdPad16("16.MOD SEQ      "), lcdPad16(std::string("Seq Type   :") + kTypes[t])};
    }
    else if (paramId == "seqKeySync")
    {
        int k = std::clamp(static_cast<int>(value), 0, 2);
        static const char *const kSync[3] = {"OFF", "TIMBRE", "VOICE"};
        out = {lcdPad16("16.MOD SEQ      "), lcdPad16(std::string("Key Sync   :") + kSync[k])};
    }
    else
        return false;
    return true;
}
}  // namespace detail
}  // namespace ABDMS2000
