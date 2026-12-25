#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <string>
#include <vector>
#include "HardwareDrivers/SysExCodec.h"
#include "../DSP/Sequencer/ModSequencer.h"
#include "../State/ParameterRegistry.gen.h"
#include "MS2000ProgramData.h"  // el bloque nativo del plugin (conversión §6.4)
using abd::hw::SysExCodec;

#include "MS2000HardwareProgram_Layout.h"

namespace ABDMS2000
{

/**
 * @brief Programa de fábrica del Korg MS2000 / MS2000R / microKORG — 254 bytes reales.
 *        Formato hardware (SysEx `F0 42 3n 58 40 [254 B 7->8 = 291 B] F7`); layout en `MS2000HardwareProgram_Layout.h`.
 */
struct MS2000HardwareProgram : public MS2000HardwareProgramLayout
{
    enum class Xform : uint8_t
    {
        Raw,                // 0..127 igual
        Signed,             // byte - 64
        Signed2sComplement, // byte en complemento a 2 -100..+100 (arpSwing)
        Bit,                // bit suelto
        EqFreq,             // 0..29 real → 0..3 del motor (aproximación declarada)
        EqGain,             // +64 igual que el motor
        ArpRes,             // 0..5 real → índice del enum del motor (1/24 … 1/4)
        ArpRange,           // 0..3 real (1..4 octavas) → 1..4 del motor
        FormantShift,       // 0..4 real (0,+1,+2,-1,-2) → 0..4 del motor (-2,-1,0,+1,+2)
        Duration127,        // bits 0..6 (portamento)
        SeqLastStep,        // bits 4..7 almacenan último paso − 1 → 1..16 del motor
        SeqMotionInv        // bit 0 con el sentido invertido (real 0 = Smooth, motor 0 = Step)
    };

    struct Field
    {
        size_t offset;  // offset absoluto en el programa (ya sumado el timbre)
        uint8_t bitLo;
        uint8_t bitHi;  // inclusivo; bitHi < bitLo = byte completo
        const char *paramId;
        Xform xform;
    };

    struct SeqRow
    {
        size_t destOffset;
        size_t motionOffset;
        size_t stepsOffset;
        const char *destId;
        const char *motionId;
    };

    std::array<uint8_t, PROGRAM_SIZE> raw {};

    MS2000HardwareProgram()
    {
        loadInitProgram();
    }

    inline void loadInitProgram();
    inline bool unpackFromSysexPayload(const uint8_t *payload, size_t payloadLen);
    inline bool packToSysexPayload(std::vector<uint8_t> &outPayload) const;
    static inline uint8_t korgChannelByte(int channel);
    inline std::vector<uint8_t> buildProgramDump(int channel = 1, uint8_t function = 0x40) const;
    static inline size_t packedPayloadSize();
    static inline size_t allDataDumpPayloadSize(size_t count);
    static inline std::vector<uint8_t> buildAllDataDump(int channel, const std::vector<MS2000HardwareProgram> &programs);
    static inline std::vector<uint8_t> buildWriteAcknowledgement(int channel, bool ok);
    static inline std::vector<uint8_t> buildProgramWriteRequest(int channel, int programIndex);
    static inline std::vector<uint8_t> buildModeChange(int channel, uint8_t mode);
    static inline std::vector<uint8_t> buildParameterChange(int channel, int paramId14, int value14);
    static inline bool decodeParameterChangePayload(const uint8_t *payload, size_t payloadLen, int &outParamId, int &outValue);
    static inline const std::vector<Field> &synthFields();
    static inline const std::vector<Field> &vocoderFields();
    static inline const SeqRow &seqRow(size_t row);
    static inline std::string seqStepParamId(size_t row, size_t step);
    static inline float toEngineValue(uint8_t fieldValue, Xform xform);
    static inline uint8_t fromEngineValue(float value, Xform xform);
    static inline std::string timbreParamIdStd(const char *baseId, bool second);
    inline MS2000ProgramData toNativeProgram() const;

    void reset()
    {
        loadInitProgram();
    }

    // ─── Acceso ──────────────────────────────────────────────────────────────
    uint8_t get(size_t offset) const
    {
        return raw[offset];
    }
    void set(size_t offset, uint8_t value)
    {
        raw[offset] = value;
    }
    uint8_t *timbre(size_t index)
    {
        return raw.data() + TIMBRE1_START + (index * TIMBRE_SIZE);
    }
    const uint8_t *timbre(size_t index) const
    {
        return raw.data() + TIMBRE1_START + (index * TIMBRE_SIZE);
    }

    uint8_t field(size_t timbreIndex, size_t fieldOffset) const
    {
        return timbre(timbreIndex)[fieldOffset];
    }
    void setField(size_t timbreIndex, size_t fieldOffset, uint8_t value)
    {
        timbre(timbreIndex)[fieldOffset] = value;
    }

    VoiceMode getVoiceMode() const
    {
        return static_cast<VoiceMode>((raw[GLOBAL_FLAGS] >> 4) & 0x03);
    }

    void setVoiceMode(VoiceMode mode)
    {
        raw[GLOBAL_FLAGS] =
            static_cast<uint8_t>((raw[GLOBAL_FLAGS] & ~0x30) | ((static_cast<uint8_t>(mode) & 0x03) << 4));
    }

    bool isVocoderProgram() const
    {
        return getVoiceMode() == VoiceMode::Vocoder;
    }

    std::string getName() const
    {
        std::string res;
        res.reserve(NAME_LENGTH);
        for (size_t i = 0; i < NAME_LENGTH; ++i)
        {
            const char c = static_cast<char>(raw[NAME_OFFSET + i]);
            res += (c >= 32 && c <= 126) ? c : ' ';
        }
        while (!res.empty() && res.back() == ' ')
            res.pop_back();
        return res;
    }

    void setName(const std::string &newName)
    {
        std::string padded = newName.substr(0, NAME_LENGTH);
        while (padded.length() < NAME_LENGTH)
            padded += ' ';
        for (size_t i = 0; i < NAME_LENGTH; ++i)
            raw[NAME_OFFSET + i] = static_cast<uint8_t>(padded[i]);
    }

    // ─── Trama SysEx ─────────────────────────────────────────────────────────

    static uint8_t extractBits(uint8_t byte, uint8_t lo, uint8_t hi)
    {
        if (hi < lo)
            return byte;
        const uint8_t mask = static_cast<uint8_t>(((1u << (hi - lo + 1)) - 1u) << lo);
        return static_cast<uint8_t>((byte & mask) >> lo);
    }

    static void insertBits(uint8_t &byte, uint8_t lo, uint8_t hi, uint8_t value)
    {
        if (hi < lo)
        {
            byte = value;
            return;
        }
        const uint8_t mask = static_cast<uint8_t>(((1u << (hi - lo + 1)) - 1u) << lo);
        byte = static_cast<uint8_t>((byte & ~mask) | ((value << lo) & mask));
    }

    /**
     * Solo los campos que comparten byte con otros usan rango de bits; el resto
     * ocupa el byte entero (`bitLo`/`bitHi` quedan ahí como documentación).
     */
    static bool usesBitRange(Xform xform)
    {
        // ArpRange comparte byte con el tipo de arpegio (bits 4..7), así que
        // siempre se lee por rango; los demás ocupan el byte entero.
        return xform == Xform::Bit || xform == Xform::Duration127 || xform == Xform::ArpRange
               || xform == Xform::SeqLastStep || xform == Xform::SeqMotionInv;
    }

    /** `base` = 0 para el Timbre 1, `TIMBRE_SIZE` para el Timbre 2. */
    uint8_t readField(const Field &f, size_t base = 0) const
    {
        const uint8_t byte = raw[f.offset + base];
        return usesBitRange(f.xform) ? extractBits(byte, f.bitLo, f.bitHi) : byte;
    }

    void writeField(const Field &f, uint8_t value, size_t base = 0)
    {
        uint8_t &byte = raw[f.offset + base];
        if (usesBitRange(f.xform))
            insertBits(byte, f.bitLo, f.bitHi, value);
        else
            byte = value;
    }

    /** ¿El campo vive dentro de un bloque de timbre (y por tanto existe dos veces)? */
    static bool isTimbreField(const Field &f)
    {
        return f.offset >= TIMBRE1_START && f.offset < TIMBRE1_START + TIMBRES_SIZE;
    }


    template <typename Fn> static void forEachVocoderBand(Fn &&fn)
    {
        static const char *const kLevels[16] = {ParamIDs::vocoderBandLevel1,
                                                ParamIDs::vocoderBandLevel2,
                                                ParamIDs::vocoderBandLevel3,
                                                ParamIDs::vocoderBandLevel4,
                                                ParamIDs::vocoderBandLevel5,
                                                ParamIDs::vocoderBandLevel6,
                                                ParamIDs::vocoderBandLevel7,
                                                ParamIDs::vocoderBandLevel8,
                                                ParamIDs::vocoderBandLevel9,
                                                ParamIDs::vocoderBandLevel10,
                                                ParamIDs::vocoderBandLevel11,
                                                ParamIDs::vocoderBandLevel12,
                                                ParamIDs::vocoderBandLevel13,
                                                ParamIDs::vocoderBandLevel14,
                                                ParamIDs::vocoderBandLevel15,
                                                ParamIDs::vocoderBandLevel16};
        for (int i = 0; i < 16; ++i)
            fn(kLevels[i], TIMBRE1_START + ti::VOCODER_BAND_LEVELS + static_cast<size_t>(i));
    }

    /** Pans de las 16 bandas del vocoder (bytes 62..77 del timbre 1, signed 64±63). */
    template <typename Fn> static void forEachVocoderPan(Fn &&fn)
    {
        static const char *const kPans[16] = {ParamIDs::vocoderBandPan1,
                                              ParamIDs::vocoderBandPan2,
                                              ParamIDs::vocoderBandPan3,
                                              ParamIDs::vocoderBandPan4,
                                              ParamIDs::vocoderBandPan5,
                                              ParamIDs::vocoderBandPan6,
                                              ParamIDs::vocoderBandPan7,
                                              ParamIDs::vocoderBandPan8,
                                              ParamIDs::vocoderBandPan9,
                                              ParamIDs::vocoderBandPan10,
                                              ParamIDs::vocoderBandPan11,
                                              ParamIDs::vocoderBandPan12,
                                              ParamIDs::vocoderBandPan13,
                                              ParamIDs::vocoderBandPan14,
                                              ParamIDs::vocoderBandPan15,
                                              ParamIDs::vocoderBandPan16};
        for (int i = 0; i < 16; ++i)
            fn(kPans[i], TIMBRE1_START + ti::VOCODER_BAND_PANS + static_cast<size_t>(i));
    }


    static std::vector<const char *> unmodelled()
    {
        return {"MIDI channel por timbre",
                "Mod FX Feedback (el DSP lo fija por tipo de efecto)",
                "EQ: la frecuencia real tiene 30 pasos y el motor 4 (aproximado)"};
    }
};
}  // namespace ABDMS2000

#include "MS2000HardwareProgram_Sysex.h"
#include "MS2000HardwareProgram_Fields.h"
#include "MS2000HardwareProgram_Convert.h"
