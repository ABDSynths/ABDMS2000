#pragma once

namespace ABDMS2000
{

inline void MS2000HardwareProgram::loadInitProgram()
{
    static const uint8_t kInit[PROGRAM_SIZE] = {
        0x49, 0x4e, 0x49, 0x54, 0x20, 0x50, 0x72, 0x6f, 0x67, 0x72, 0x61, 0x6d, 0x00, 0x00, 0x00, 0x00, 0x40,
        0x00, 0x3c, 0x05, 0x28, 0x00, 0x00, 0x14, 0x00, 0x00, 0x14, 0x40, 0x0f, 0x40, 0x00, 0x78, 0x00, 0x00,
        0x50, 0x01, 0x00, 0x00, 0xff, 0x70, 0x0a, 0x40, 0x42, 0x40, 0x45, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x40, 0x40, 0x00, 0x7f, 0x00, 0x00, 0x01, 0x7f, 0x14, 0x40, 0x40, 0x40, 0x7f, 0x40, 0x00, 0x40, 0x40,
        0x00, 0x40, 0x7f, 0x00, 0x00, 0x40, 0x7f, 0x00, 0x02, 0x0a, 0x03, 0x02, 0x46, 0x0c, 0x02, 0x40, 0x03,
        0x40, 0x42, 0x40, 0x43, 0x40, 0x43, 0xf1, 0x01, 0x01, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40,
        0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x00, 0x01, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40,
        0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x00, 0x01, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40,
        0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0xff, 0x70, 0x0a, 0x40, 0x42, 0x40, 0x45,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x40, 0x40, 0x00, 0x7f, 0x00, 0x00, 0x01, 0x7f, 0x14, 0x40, 0x40,
        0x40, 0x7f, 0x40, 0x00, 0x40, 0x40, 0x00, 0x40, 0x7f, 0x00, 0x00, 0x40, 0x7f, 0x00, 0x02, 0x0a, 0x03,
        0x02, 0x46, 0x0c, 0x02, 0x40, 0x03, 0x40, 0x42, 0x40, 0x43, 0x40, 0x43, 0xf1, 0x01, 0x01, 0x40, 0x40,
        0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x00, 0x01, 0x40,
        0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x00, 0x01,
        0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40, 0x40,
    };
    std::memcpy(raw.data(), kInit, PROGRAM_SIZE);
}

inline bool MS2000HardwareProgram::unpackFromSysexPayload(const uint8_t *payload, size_t payloadLen)
{
    std::vector<uint8_t> unpacked;
    if (!SysExCodec::unpack7to8(payload, payloadLen, unpacked) || unpacked.empty())
        return false;
    if (unpacked.size() < PROGRAM_SIZE)
        return false;
    std::copy_n(unpacked.begin(), PROGRAM_SIZE, raw.begin());
    return true;
}

/** Empaqueta los 254 B al payload 7→8 real (291 B con el último grupo parcial sin rellenar). */
inline bool MS2000HardwareProgram::packToSysexPayload(std::vector<uint8_t> &outPayload) const
{
    return SysExCodec::pack8to7(raw.data(), PROGRAM_SIZE, outPayload);
}

/**
 * Byte `3n` de la cabecera de Korg: `0x30 | (canal - 1)` (canal 1 -> `0x30`).
 *
 * Convención consolidada con el contrato del Bank Manager: canal 1 -> `0x30`
 * y canal 16 -> `0x3F`. La fórmula está compartida por las tramas C++ y TS;
 * cualquier validación frente a un MS2000 real queda documentada en ROADMAP §4.
 */
inline uint8_t MS2000HardwareProgram::korgChannelByte(int channel)
{
    const int ch = std::max(1, std::min(16, channel));
    return static_cast<uint8_t>(0x30 | (ch - 1));
}

/** Trama completa `F0 42 3n 58 40 [payload] F7`. */
inline std::vector<uint8_t> MS2000HardwareProgram::buildProgramDump(int channel, uint8_t function) const
{
    std::vector<uint8_t> packed;
    if (!packToSysexPayload(packed))
        return {};

    std::vector<uint8_t> sysex;
    sysex.reserve(6 + packed.size());
    sysex.push_back(0xF0);
    sysex.push_back(0x42);  // Korg
    sysex.push_back(korgChannelByte(channel));
    sysex.push_back(0x58);      // MS2000 / MS2000R
    sysex.push_back(function);  // 0x40 = Program Data Dump
    sysex.insert(sysex.end(), packed.begin(), packed.end());
    sysex.push_back(0xF7);
    return sysex;
}

/** Longitud del payload empaquetado del programa real (254 B → 291 B). */
inline size_t MS2000HardwareProgram::packedPayloadSize()
{
    return ((PROGRAM_SIZE + 6) / 7) * 8 - (7 - (PROGRAM_SIZE % 7));
}

// ─── All Data Dump (`0x4C`): la memoria completa del equipo ──────────────

/**
 * Comando del volcado completo de la memoria (`MS2000_SysEx_Spec.md` §2).
 * Se llama `CMD_` por el mismo motivo que los acuses: `0x4C` no es un offset.
 */
    static constexpr uint8_t CMD_ALL_DATA_DUMP = 0x4C;

/**
 * Longitud del payload empaquetado de un All Data Dump de `count` programas.
 *
 * El empaquetado de Korg se aplica al **flujo completo** (los `count × 254` B
 * concatenados), no a cada programa por separado. La diferencia importa: 254 no es
 * múltiplo de 7, así que empaquetar cada programa y concatenar los trozos deja los
 * bytes de MSBs en otro sitio y el receptor descodifica otra cosa. Con 128 programas
 * el flujo son 32 512 B → 37 157 B de payload (y 37 163 B de trama), mientras que
 * 128 trozos independientes darían 37 248 B.
 *
 * [NOTA] Hipótesis **pendiente de verificar contra hardware real**: el receptor de este
 * repo (`SysExManager`, comando `0x4C`) deshace el volcado como flujo único, que es
 * lo coherente con esto, pero nadie ha grabado todavía un All Data Dump del MS2000
 * para confirmarlo (ver el roadmap).
 */
inline size_t MS2000HardwareProgram::allDataDumpPayloadSize(size_t count)
{
    const size_t total = count * PROGRAM_SIZE;
    const size_t remainder = total % 7;
    return ((total / 7) * 8) + (remainder == 0 ? 0 : remainder + 1);
}

/**
 * Trama de All Data Dump: `F0 42 3n 58 4C [count × 254 B empaquetados] F7`.
 *
 * Es la memoria completa del equipo (los 128 programas de la máquina) con la
 * cabecera de Korg. Devuelve vacío si no hay programas: un volcado sin memoria no
 * significa nada y no se manda.
 */
inline std::vector<uint8_t> MS2000HardwareProgram::buildAllDataDump(int channel, const std::vector<MS2000HardwareProgram> &programs)
{
    if (programs.empty())
        return {};

    std::vector<uint8_t> unpacked;
    unpacked.reserve(programs.size() * PROGRAM_SIZE);
    for (const auto &program : programs)
        unpacked.insert(unpacked.end(), program.raw.begin(), program.raw.end());

    std::vector<uint8_t> packed;
    if (!SysExCodec::pack8to7(unpacked.data(), unpacked.size(), packed))
        return {};

    std::vector<uint8_t> sysex;
    sysex.reserve(6 + packed.size());
    sysex.push_back(0xF0);
    sysex.push_back(0x42);  // Korg
    sysex.push_back(korgChannelByte(channel));
    sysex.push_back(0x58);  // MS2000 / MS2000R
    sysex.push_back(CMD_ALL_DATA_DUMP);
    sysex.insert(sysex.end(), packed.begin(), packed.end());
    sysex.push_back(0xF7);
    return sysex;
}

// Acuse de escritura del equipo (`MS2000_SysEx_Spec.md` §2): el MS2000 real manda
// `0x23` Write Completed tras guardar un programa recibido y `0x24` Write Error si
// no pudo. Ojo: `ARP_RES`/`ARP_SWING` de arriba son **offsets** del programa, no
// comandos; de ahí el prefijo `CMD_`.
    static constexpr uint8_t CMD_PROGRAM_WRITE_REQUEST = 0x11;
    static constexpr uint8_t CMD_WRITE_COMPLETED = 0x23;
    static constexpr uint8_t CMD_WRITE_ERROR = 0x24;
    static constexpr uint8_t CMD_PARAMETER_CHANGE = 0x41;
    static constexpr uint8_t CMD_MODE_CHANGE = 0x4E;

/** `F0 42 3n 58 [23|24] F7` — acuse de 6 B, sin payload, en el canal del emisor. */
inline std::vector<uint8_t> MS2000HardwareProgram::buildWriteAcknowledgement(int channel, bool ok)
{
    return {0xF0, 0x42, korgChannelByte(channel), 0x58, ok ? CMD_WRITE_COMPLETED : CMD_WRITE_ERROR, 0xF7};
}

/** `F0 42 3n 58 11 00 <prog> F7` — petición de escritura en slot 0..127 (A01..H16). */
inline std::vector<uint8_t> MS2000HardwareProgram::buildProgramWriteRequest(int channel, int programIndex)
{
    const uint8_t prog = static_cast<uint8_t>(std::clamp(programIndex, 0, 127) & 0x7F);
    return {0xF0, 0x42, korgChannelByte(channel), 0x58, CMD_PROGRAM_WRITE_REQUEST, 0x00, prog, 0xF7};
}

/** `F0 42 3n 58 4E <mode> 00 F7` — cambio de modo (0x00 = Play, 0x02 = Global/LCD Edit). */
inline std::vector<uint8_t> MS2000HardwareProgram::buildModeChange(int channel, uint8_t mode)
{
    return {
        0xF0, 0x42, korgChannelByte(channel), 0x58, CMD_MODE_CHANGE, static_cast<uint8_t>(mode & 0x7F), 0x00, 0xF7};
}

/**
 * `F0 42 3n 58 41 <paramLSB> <paramMSB> <valLSB> <valMSB> F7` (10 B) — cambio de parámetro
 * en tiempo real (especificación MIDI Korg MS2000 y panel ReMS2000).
 */
inline std::vector<uint8_t> MS2000HardwareProgram::buildParameterChange(int channel, int paramId14, int value14)
{
    const uint16_t p = static_cast<uint16_t>(paramId14 & 0x3FFF);
    const uint16_t v = static_cast<uint16_t>(value14 & 0x3FFF);
    return {0xF0,
            0x42,
            korgChannelByte(channel),
            0x58,
            CMD_PARAMETER_CHANGE,
            static_cast<uint8_t>(p & 0x7F),
            static_cast<uint8_t>((p >> 7) & 0x7F),
            static_cast<uint8_t>(v & 0x7F),
            static_cast<uint8_t>((v >> 7) & 0x7F),
            0xF7};
}

/** Descodifica los 4 B de payload (`pLSB pMSB vLSB vMSB`) de un comando `0x41`. */
inline bool MS2000HardwareProgram::decodeParameterChangePayload(const uint8_t *payload, size_t payloadLen, int &outParamId, int &outValue)
{
    if (payload == nullptr || payloadLen < 4)
        return false;
    outParamId = static_cast<int>(payload[0] & 0x7F) | (static_cast<int>(payload[1] & 0x7F) << 7);
    int val = static_cast<int>(payload[2] & 0x7F) | (static_cast<int>(payload[3] & 0x7F) << 7);
    if ((val & 0x2000) != 0)
        val -= 0x4000;  // complemento a 2 de 14 bits para valores negativos (-63..0)
    outValue = val;
    return true;
}

}  // namespace ABDMS2000
