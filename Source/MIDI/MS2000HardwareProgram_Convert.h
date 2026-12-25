#pragma once

namespace ABDMS2000
{

inline float MS2000HardwareProgram::toEngineValue(uint8_t fieldValue, Xform xform)
{
    switch (xform)
    {
    case Xform::Signed:
        return static_cast<float>(static_cast<int>(fieldValue) - 64);
    case Xform::Signed2sComplement:
        return static_cast<float>(std::clamp<int>(static_cast<int8_t>(fieldValue), -100, 100));
    case Xform::EqGain:
    {
        // Hardware byte is 52..76 (64 + dB in [-12..+12]); engine parameter is 0..127 (64 = 0 dB)
        const int dB = std::clamp(static_cast<int>(fieldValue) - 64, -12, 12);
        return std::clamp(std::round(64.0f + static_cast<float>(dB) * (63.0f / 12.0f)), 0.0f, 127.0f);
    }
    case Xform::EqFreq:
        return std::min(3.0f, std::floor(static_cast<float>(fieldValue) * 4.0f / 30.0f));
    case Xform::ArpRes:
    {
        // 0..5 real = 1/24, 1/16, 1/12, 1/8, 1/6, 1/4 → índices del motor
        static const float kTable[6] = {2.0f, 3.0f, 4.0f, 5.0f, 6.0f, 7.0f};
        return kTable[std::min<uint8_t>(fieldValue, 5)];
    }
    case Xform::FormantShift:
    {
        // real 0..4 = 0, +1, +2, -1, -2 → motor -2..+2
        static const float kTable[5] = {2.0f, 3.0f, 4.0f, 1.0f, 0.0f};
        return kTable[std::min<uint8_t>(fieldValue, 4)];
    }
    case Xform::ArpRange:
        return static_cast<float>(fieldValue) + 1.0f;
    case Xform::SeqLastStep:
        return static_cast<float>(fieldValue) + 1.0f;
    case Xform::SeqMotionInv:
        // El byte real guarda 0 = Smooth, 1 = Step; el motor numera al revés.
        return (fieldValue == 0) ? static_cast<float>(ModSeqMotion::Smooth)
                                 : static_cast<float>(ModSeqMotion::Step);
    case Xform::Duration127:
    case Xform::Raw:
    case Xform::Bit:
    default:
        return static_cast<float>(fieldValue);
    }
}

inline uint8_t MS2000HardwareProgram::fromEngineValue(float value, Xform xform)
{
    const int iv = static_cast<int>(std::lround(value));
    switch (xform)
    {
    case Xform::Signed:
        return static_cast<uint8_t>(std::clamp(iv + 64, 0, 255));
    case Xform::Signed2sComplement:
        return static_cast<uint8_t>(static_cast<int8_t>(std::clamp(iv, -100, 100)));
    case Xform::EqFreq:
    {
        // inversa: 4 pasos del motor → centro de cada tercio de los 30 pasos reales
        static const int kTable[4] = {3, 11, 18, 26};
        return static_cast<uint8_t>(kTable[std::clamp(iv, 0, 3)]);
    }
    case Xform::EqGain:
    {
        // Engine parameter is 0..127 (64 = 0 dB); hardware byte is 52..76 (64 + dB in [-12..+12])
        const int dB = std::clamp(static_cast<int>(std::lround((value - 64.0f) * (12.0f / 63.0f))), -12, 12);
        return static_cast<uint8_t>(64 + dB);
    }
    case Xform::ArpRes:
    {
        static const int kTable[16] = {-1, -1, 0, 1, 2, 3, 4, 5, -1, -1, -1, -1, -1, -1, -1, -1};
        const int mapped = kTable[std::clamp(iv, 0, 15)];
        return static_cast<uint8_t>(mapped < 0 ? 3 : mapped);  // fuera de la tabla: 1/16
    }
    case Xform::FormantShift:
    {
        static const int kTable[5] = {3, 4, 0, 1, 2};  // -2,-1,0,+1,+2 → real
        return static_cast<uint8_t>(kTable[std::clamp(iv, 0, 4)]);
    }
    case Xform::ArpRange:
        return static_cast<uint8_t>(std::clamp(iv - 1, 0, 3));
    case Xform::SeqLastStep:
        return static_cast<uint8_t>(std::clamp(iv - 1, 0, 15));
    case Xform::SeqMotionInv:
        return static_cast<uint8_t>(iv == static_cast<int>(ModSeqMotion::Smooth) ? 0 : 1);
    case Xform::Duration127:
    case Xform::Raw:
    case Xform::Bit:
    default:
        return static_cast<uint8_t>(std::clamp(iv, 0, 255));
    }
}

inline std::string MS2000HardwareProgram::timbreParamIdStd(const char *baseId, bool second)
{
    if (baseId == nullptr || baseId[0] == '\0')
        return {};
    std::string id(baseId);
    if (second)
    {
        if (id[0] >= 'a' && id[0] <= 'z')
            id[0] = static_cast<char>(id[0] - 'a' + 'A');
        id = "t2" + id;
    }
    return id;
}

/**
 * Convierte este programa real de 254 B a un bloque nativo `MS2000ProgramData` (384 B)
 * aplicando el mismo mapeo que `applyToAPVTS`.
 */
inline MS2000ProgramData MS2000HardwareProgram::toNativeProgram() const
{
    MS2000ProgramData native;
    native.reset();
    native.setName(getName());

    auto setValueById = [&native](const std::string &id, float value)
    {
        if (!id.empty())
            native.setParam(id.c_str(), value);
    };
    auto setValue = [&](const char *id, float value, bool second)
    {
        if (id != nullptr)
            setValueById(timbreParamIdStd(id, second), value);
    };

    const bool vocoder = isVocoderProgram();
    setValueById(ParamIDs::synthVocoderMode, vocoder ? 1.0f : 0.0f);

    const uint8_t voiceModeBits = extractBits(raw[GLOBAL_FLAGS], 4, 5);
    setValueById(ParamIDs::timbreMode, vocoder ? 0.0f : static_cast<float>(std::min<uint8_t>(voiceModeBits, 2)));
    setValueById(ParamIDs::timbreVoices, static_cast<float>(extractBits(raw[GLOBAL_FLAGS], 6, 7)));

    if (vocoder)
    {
        for (const auto &f : vocoderFields())
            setValue(f.paramId, toEngineValue(readField(f), f.xform), false);
        forEachVocoderBand([&](const char *id, size_t offset)
                           { setValue(id, static_cast<float>(raw[offset]), false); });
        forEachVocoderPan([&](const char *id, size_t offset)
                          { setValue(id, toEngineValue(raw[offset], Xform::Signed), false); });
    }
    else
    {
        for (const auto &f : synthFields())
        {
            if (!isTimbreField(f))
            {
                setValue(f.paramId, toEngineValue(readField(f), f.xform), false);
                continue;
            }
            for (size_t t = 0; t < 2; ++t)
                setValue(f.paramId, toEngineValue(readField(f, t * TIMBRE_SIZE), f.xform), t == 1);
        }
        for (size_t t = 0; t < 2; ++t)
        {
            const bool second = (t == 1);
            const size_t base = t * TIMBRE_SIZE;
            for (size_t row = 0; row < 3; ++row)
            {
                const SeqRow &r = seqRow(row);
                setValueById(timbreParamIdStd(r.destId, second),
                             static_cast<float>(raw[TIMBRE1_START + r.destOffset + base]));
                setValueById(timbreParamIdStd(r.motionId, second),
                             toEngineValue(extractBits(raw[TIMBRE1_START + r.motionOffset + base], 0, 0),
                                           Xform::SeqMotionInv));
                for (size_t s = 0; s < ModSequencer::NUM_STEPS; ++s)
                    setValueById(timbreParamIdStd(seqStepParamId(row, s).c_str(), second),
                                 toEngineValue(raw[TIMBRE1_START + r.stepsOffset + base + s], Xform::Signed));
            }
        }
    }

    const uint8_t porta = extractBits(raw[TIMBRE1_START + ti::PORTAMENTO], 0, 6);
    setValueById(ParamIDs::portamentoOn, porta > 0 ? 1.0f : 0.0f);
    const uint8_t porta2 = extractBits(raw[TIMBRE2_START + ti::PORTAMENTO], 0, 6);
    setValueById(ParamIDs::t2PortamentoOn, porta2 > 0 ? 1.0f : 0.0f);
    setValueById(ParamIDs::modFxOn, raw[MODFX_DEPTH] > 0 ? 1.0f : 0.0f);
    setValueById(ParamIDs::delayOn, raw[DELAY_DEPTH] > 0 ? 1.0f : 0.0f);

    const int hwBpm = (static_cast<int>(raw[ARP_TEMPO_MSB]) << 8) | static_cast<int>(raw[ARP_TEMPO_LSB]);
    native.setTempoBPM((hwBpm >= 20 && hwBpm <= 300) ? hwBpm : 120);
    native.setArpTarget(extractBits(raw[ARP_FLAGS], 4, 5));
    native.setArpKeySync(extractBits(raw[ARP_FLAGS], 0, 0) != 0);
    native.setDelayTempoSync(extractBits(raw[DELAY_FLAGS], 7, 7) != 0);
    native.setDelaySyncNote(extractBits(raw[DELAY_FLAGS], 0, 3));

    return native;
}

}  // namespace ABDMS2000
