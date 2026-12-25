#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstring>
#include <iomanip>
#include <sstream>
#include <string>
#include <vector>
#include "../State/ParameterRegistry.gen.h"
#include "HardwareDrivers/SysExCodec.h"
using abd::hw::SysExCodec;

namespace ABDMS2000
{

/**
 * @brief Programa propio del plugin (sistema `native` del contrato del host):
 *        bloque de 384 B con codificación dirigida por `ParameterRegistry`.
 */
struct MS2000ProgramData
{
    static constexpr size_t UNPACKED_PROGRAM_SIZE = 384;
    static constexpr size_t UNPACKED_PROGRAM_SIZE_V1 = 128;
    static constexpr size_t NAME_LENGTH = 12;
    static constexpr uint8_t NAME_END = 12;
    static constexpr uint8_t VOICE_BYTE = 0x0C;
    static constexpr uint8_t TIMBRE_START = 0x0E;
    static constexpr size_t NON_SYSEX_START = 0x10B;
    static constexpr size_t TEMPO_MSB_OFFSET = 0x170;
    static constexpr size_t TEMPO_LSB_OFFSET = 0x171;
    static constexpr size_t ARP_TARGET_OFFSET = 0x172;
    static constexpr size_t ARP_KEYSYNC_OFFSET = 0x173;
    static constexpr size_t DELAY_SYNC_OFFSET = 0x174;
    static constexpr size_t DELAY_SYNC_NOTE_OFFSET = 0x175;

    std::array<uint8_t, UNPACKED_PROGRAM_SIZE> rawData {};

    MS2000ProgramData() { reset(); }

    inline void reset();
    static inline int getStorageOffsetById(const char *id) noexcept;
    inline void setName(const std::string &newName);
    inline std::string getName() const;
    inline void setParam(const char *id, float value);
    inline std::string validate() const;
    inline const char *getVoiceModeName() const;
    inline std::string toHexDump(size_t bytesPerLine = 16) const;

    int getTempoBPM() const noexcept
    {
        const int bpm =
            (static_cast<int>(rawData[TEMPO_MSB_OFFSET]) << 8) | static_cast<int>(rawData[TEMPO_LSB_OFFSET]);
        return (bpm >= 20 && bpm <= 300) ? bpm : 120;
    }

    void setTempoBPM(int bpm) noexcept
    {
        const int clamped = std::clamp(bpm, 20, 300);
        rawData[TEMPO_MSB_OFFSET] = static_cast<uint8_t>((clamped >> 8) & 0xFF);
        rawData[TEMPO_LSB_OFFSET] = static_cast<uint8_t>(clamped & 0xFF);
    }

    uint8_t getArpTarget() const noexcept { return rawData[ARP_TARGET_OFFSET] <= 2 ? rawData[ARP_TARGET_OFFSET] : 0; }
    void setArpTarget(uint8_t target) noexcept { rawData[ARP_TARGET_OFFSET] = std::min<uint8_t>(target, 2); }
    bool getArpKeySync() const noexcept { return rawData[ARP_KEYSYNC_OFFSET] != 0; }
    void setArpKeySync(bool sync) noexcept { rawData[ARP_KEYSYNC_OFFSET] = sync ? 1 : 0; }
    bool getDelayTempoSync() const noexcept { return rawData[DELAY_SYNC_OFFSET] != 0; }
    void setDelayTempoSync(bool sync) noexcept { rawData[DELAY_SYNC_OFFSET] = sync ? 1 : 0; }
    uint8_t getDelaySyncNote() const noexcept { return std::min<uint8_t>(rawData[DELAY_SYNC_NOTE_OFFSET], 14); }
    void setDelaySyncNote(uint8_t noteIdx) noexcept { rawData[DELAY_SYNC_NOTE_OFFSET] = std::min<uint8_t>(noteIdx, 14); }
    uint8_t getByte(uint8_t offset) const { return rawData[offset]; }
    void setByte(uint8_t offset, uint8_t value) { rawData[offset] = value; }

    static bool isVoiceByteParam(const char *id) noexcept
    {
        if (id == nullptr)
            return false;
        return std::strcmp(id, ParamIDs::voiceMode) == 0 || std::strcmp(id, ParamIDs::unisonDetune) == 0
               || std::strcmp(id, ParamIDs::portamentoOn) == 0 || std::strcmp(id, ParamIDs::portamentoTime) == 0;
    }

    template <typename Fn> void forEachParameterValue(Fn &&callback) const;

    bool unpackFromSysexPayload(const uint8_t *payload, size_t payloadLen)
    {
        std::vector<uint8_t> unpacked;
        if (!SysExCodec::unpack7to8(payload, payloadLen, unpacked) || unpacked.empty())
            return false;
        const size_t n = std::min(unpacked.size(), UNPACKED_PROGRAM_SIZE);
        std::copy_n(unpacked.begin(), n, rawData.begin());
        return true;
    }

    bool packToSysexPayload(std::vector<uint8_t> &outPayload) const
    {
        return SysExCodec::pack8to7(rawData.data(), UNPACKED_PROGRAM_SIZE, outPayload);
    }
};

}  // namespace ABDMS2000

#include "MS2000ProgramData_Impl.h"
