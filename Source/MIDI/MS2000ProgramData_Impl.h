#pragma once

namespace ABDMS2000
{

inline void MS2000ProgramData::reset()
{
    rawData.fill(0);
    setName("Init Synth");
    rawData[VOICE_BYTE] = 1;
    rawData[VOICE_BYTE + 2] = 0;

    int nonSysexIdx = 0;
    for (const auto &meta : ParameterRegistry::getAllParameters())
    {
        if (isVoiceByteParam(meta.id))
            continue;
        const int offInt = (meta.sysexOffset >= 0) ? (static_cast<int>(TIMBRE_START) + meta.sysexOffset)
                                                   : (static_cast<int>(NON_SYSEX_START) + (nonSysexIdx++));
        if (offInt < 0 || static_cast<size_t>(offInt) >= UNPACKED_PROGRAM_SIZE)
            continue;
        const auto off = static_cast<size_t>(offInt);

        if (meta.type == ParamType::Boolean)
            rawData[off] = (meta.defaultValue > 0.5f) ? 64 : 0;
        else if (meta.type == ParamType::Continuous && meta.max <= 1.0f)
            rawData[off] =
                static_cast<uint8_t>(std::clamp(static_cast<int>(meta.defaultValue * 100.0f + 0.5f), 0, 100));
        else if (meta.min < -64.0f)
            rawData[off] =
                static_cast<uint8_t>(static_cast<int8_t>(std::clamp(static_cast<int>(meta.defaultValue), -100, 100)));
        else if (meta.min < 0.0f)
            rawData[off] = static_cast<uint8_t>(static_cast<int>(meta.defaultValue) + 64);
        else
            rawData[off] = static_cast<uint8_t>(meta.defaultValue);
    }
}

inline int MS2000ProgramData::getStorageOffsetById(const char *id) noexcept
{
    if (id == nullptr)
        return -1;
    int nonSysexIdx = 0;
    for (const auto &meta : ParameterRegistry::getAllParameters())
    {
        if (isVoiceByteParam(meta.id))
            continue;
        const int offInt = (meta.sysexOffset >= 0) ? (static_cast<int>(TIMBRE_START) + meta.sysexOffset)
                                                   : (static_cast<int>(NON_SYSEX_START) + (nonSysexIdx++));
        if (std::strcmp(meta.id, id) == 0)
            return (offInt >= 0 && static_cast<size_t>(offInt) < UNPACKED_PROGRAM_SIZE) ? offInt : -1;
    }
    return -1;
}

inline void MS2000ProgramData::setName(const std::string &newName)
{
    std::string padded = newName.substr(0, NAME_LENGTH);
    while (padded.length() < NAME_LENGTH)
        padded += ' ';
    for (size_t i = 0; i < NAME_LENGTH; ++i)
        rawData[i] = static_cast<uint8_t>(padded[i]);
}

inline std::string MS2000ProgramData::getName() const
{
    std::string res;
    res.reserve(NAME_LENGTH);
    for (size_t i = 0; i < NAME_LENGTH; ++i)
    {
        char c = static_cast<char>(rawData[i]);
        res += (c >= 32 && c <= 126) ? c : ' ';
    }
    while (!res.empty() && res.back() == ' ')
        res.pop_back();
    return res;
}

inline void MS2000ProgramData::setParam(const char *id, float value)
{
    if (std::strcmp(id, ParamIDs::voiceMode) == 0)
    {
        rawData[VOICE_BYTE] = (rawData[VOICE_BYTE] & ~0x03) | (static_cast<uint8_t>(value) & 0x03);
        return;
    }
    if (std::strcmp(id, ParamIDs::unisonDetune) == 0)
    {
        const uint8_t u = static_cast<uint8_t>(std::clamp(static_cast<int>(value), 0, 99));
        rawData[VOICE_BYTE] = (rawData[VOICE_BYTE] & ~(0x0F << 2)) | ((u & 0x0F) << 2);
        rawData[TIMBRE_START + 1] = u;
        return;
    }
    if (std::strcmp(id, ParamIDs::portamentoOn) == 0)
    {
        rawData[VOICE_BYTE] =
            (rawData[VOICE_BYTE] & ~(0x01 << 6)) | ((static_cast<uint8_t>(value > 0.5f ? 1 : 0) & 0x01) << 6);
        return;
    }
    if (std::strcmp(id, ParamIDs::portamentoTime) == 0)
    {
        rawData[VOICE_BYTE + 2] = static_cast<uint8_t>(value);
        return;
    }

    const auto *meta = ParameterRegistry::getParameter(id);
    if (!meta)
        return;
    const int offInt = getStorageOffsetById(id);
    if (offInt < 0 || static_cast<size_t>(offInt) >= UNPACKED_PROGRAM_SIZE)
        return;
    const auto off = static_cast<size_t>(offInt);

    if (meta->type == ParamType::Boolean)
        rawData[off] = (value > 0.5f) ? 64 : 0;
    else if (meta->type == ParamType::Continuous && meta->max <= 1.0f)
        rawData[off] = static_cast<uint8_t>(std::clamp(static_cast<int>(value * 100.0f + 0.5f), 0, 100));
    else if (meta->min < -64.0f)
        rawData[off] = static_cast<uint8_t>(static_cast<int8_t>(std::clamp(static_cast<int>(value), -100, 100)));
    else if (meta->min < 0.0f)
        rawData[off] = static_cast<uint8_t>(static_cast<int>(value) + 64);
    else
        rawData[off] = static_cast<uint8_t>(value);
}

template <typename Fn> void MS2000ProgramData::forEachParameterValue(Fn &&callback) const
{
    const uint8_t voiceByte = rawData[VOICE_BYTE];
    const uint8_t fullDetune = rawData[TIMBRE_START + 1];
    callback(ParamIDs::voiceMode, static_cast<float>(voiceByte & 0x03));
    callback(ParamIDs::unisonDetune, static_cast<float>(fullDetune != 0 ? fullDetune : ((voiceByte >> 2) & 0x0F)));
    callback(ParamIDs::portamentoOn, static_cast<float>((voiceByte >> 6) & 0x01));
    callback(ParamIDs::portamentoTime, static_cast<float>(rawData[VOICE_BYTE + 2]));

    int nonSysexIdx = 0;
    for (const auto &meta : ParameterRegistry::getAllParameters())
    {
        if (isVoiceByteParam(meta.id))
            continue;
        const int offInt = (meta.sysexOffset >= 0) ? (static_cast<int>(TIMBRE_START) + meta.sysexOffset)
                                                   : (static_cast<int>(NON_SYSEX_START) + (nonSysexIdx++));
        if (offInt < 0 || static_cast<size_t>(offInt) >= UNPACKED_PROGRAM_SIZE)
            continue;
        const auto off = static_cast<size_t>(offInt);

        float value;
        if (meta.type == ParamType::Boolean)
            value = (rawData[off] >= 64) ? 1.0f : 0.0f;
        else if (meta.type == ParamType::Continuous && meta.max <= 1.0f)
            value = (std::strcmp(meta.id, ParamIDs::masterVolume) == 0 && rawData[off] == 0)
                        ? meta.defaultValue
                        : static_cast<float>(std::min<uint8_t>(rawData[off], 100)) / 100.0f;
        else if (meta.type == ParamType::Choice)
            value = static_cast<float>(rawData[off]);
        else if (meta.min < -64.0f)
            value = static_cast<float>(std::clamp<int>(static_cast<int8_t>(rawData[off]), -100, 100));
        else if (meta.min < 0.0f)
            value = static_cast<float>(static_cast<int>(rawData[off]) - 64);
        else
            value = static_cast<float>(rawData[off]);
        callback(meta.id, value);
    }
}

inline std::string MS2000ProgramData::validate() const
{
    for (size_t i = 0; i < NAME_LENGTH; ++i)
    {
        if (rawData[i] > 127)
            return "Name byte " + std::to_string(i) + " out of range";
    }
    if (rawData[VOICE_BYTE] > 2)
        return "Voice mode byte out of range (expected 0..2, got " + std::to_string(rawData[VOICE_BYTE]) + ")";
    return {};
}

inline const char *MS2000ProgramData::getVoiceModeName() const
{
    switch (rawData[VOICE_BYTE] & 0x03)
    {
    case 0: return "Mono";
    case 1: return "Poly";
    case 2: return "Unison";
    default: return "Unknown";
    }
}

inline std::string MS2000ProgramData::toHexDump(size_t bytesPerLine) const
{
    std::ostringstream oss;
    oss << "MS2000 Program: " << getName() << "\nVoice Mode: " << getVoiceModeName() << "\n\n";
    size_t offset = 0;
    while (offset < UNPACKED_PROGRAM_SIZE)
    {
        oss << std::hex << std::setw(3) << std::setfill('0') << offset << ":  ";
        size_t lineBytes = std::min(bytesPerLine, UNPACKED_PROGRAM_SIZE - offset);
        for (size_t i = 0; i < bytesPerLine; ++i)
        {
            if (i < lineBytes)
                oss << std::hex << std::setw(2) << std::setfill('0') << static_cast<int>(rawData[offset + i]) << " ";
            else
                oss << "   ";
            if (i == 7) oss << " ";
        }
        oss << " |";
        for (size_t i = 0; i < lineBytes; ++i)
        {
            char c = static_cast<char>(rawData[offset + i]);
            oss << ((c >= 32 && c <= 126) ? c : '.');
        }
        oss << "|\n";
        offset += lineBytes;
    }
    return oss.str();
}

}  // namespace ABDMS2000
