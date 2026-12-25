#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <limits>

namespace ABDMS2000
{
namespace FirmwareTables
{

inline constexpr double kHardwareSampleRate = 48000.0;
inline constexpr uint32_t kQ23One = 0x7FFFFFu;  // 2^23 - 1 = 8,388,607

// ============================================================================
// 1. Tabla de Incremento de Envolventes EG1 / EG2 (ROM 0x27D54, 128 entradas)
//    Cada entrada es el incremento lineal por muestra en Q23 a 48.000 kHz:
//      N_samples(knob) = 0x7FFFFF / kRomEnvelopeIncrementQ23[knob]
//      Tiempo_segundos(knob) = N_samples(knob) / 48000.0
//    En knob=0: 0x02AAAA (174,762) -> 48 muestras = 1.000 ms exactos.
//    En knob=127: 0x00002E (46) -> 182,361 muestras = 3.7992 s.
// ============================================================================
inline constexpr uint32_t kRomEnvelopeIncrementQ23[128] = {
    0x02AAAAu, 0x012CB2u, 0x010410u, 0x00EB0Eu, 0x00D20Du, 0x00C11Cu, 0x00B02Cu, 0x00A3F0u, 0x0097B4u, 0x008534u,
    0x0076B9u, 0x006B15u, 0x006186u, 0x005987u, 0x0052BFu, 0x004CEBu, 0x0047DCu, 0x00436Cu, 0x003F80u, 0x003C03u,
    0x0038E3u, 0x003612u, 0x0031A6u, 0x002DE4u, 0x002AAAu, 0x0027DDu, 0x002568u, 0x00233Cu, 0x00214Du, 0x001F91u,
    0x001E01u, 0x001C97u, 0x001B4Eu, 0x001A01u, 0x0018D3u, 0x0017BEu, 0x0016C1u, 0x0015D8u, 0x001501u, 0x00143Au,
    0x001381u, 0x0012D5u, 0x001181u, 0x001059u, 0x000F57u, 0x000E72u, 0x000DA7u, 0x000CF1u, 0x000C4Cu, 0x000BB8u,
    0x000B30u, 0x000AB5u, 0x000A44u, 0x0009DBu, 0x00097Bu, 0x000921u, 0x0008CFu, 0x000881u, 0x000839u, 0x0007F6u,
    0x0007B6u, 0x00077Bu, 0x000743u, 0x00070Eu, 0x0006DCu, 0x0006ADu, 0x000680u, 0x000655u, 0x00062Du, 0x000607u,
    0x0005E2u, 0x0005BFu, 0x00059Eu, 0x00057Eu, 0x000560u, 0x000542u, 0x000526u, 0x00050Cu, 0x0004F2u, 0x0004D9u,
    0x0004C1u, 0x0004AAu, 0x000494u, 0x00047Fu, 0x00046Bu, 0x000457u, 0x000444u, 0x000431u, 0x00041Fu, 0x00040Eu,
    0x0003FEu, 0x0003EDu, 0x0003DEu, 0x0003CEu, 0x0003C0u, 0x0003B1u, 0x0003A4u, 0x000396u, 0x000389u, 0x00037Cu,
    0x000370u, 0x000364u, 0x000358u, 0x000308u, 0x0002BBu, 0x00025Fu, 0x000219u, 0x0001E2u, 0x0001B4u, 0x00018Fu,
    0x00016Fu, 0x00013Eu, 0x00011Du, 0x000102u, 0x0000ECu, 0x0000D9u, 0x0000C9u, 0x0000B3u, 0x0000A1u, 0x000092u,
    0x000086u, 0x00007Cu, 0x00006Fu, 0x000057u, 0x000047u, 0x00003Cu, 0x000034u, 0x00002Eu,
};

// ============================================================================
// 2. Tabla de Incremento de LFO1 (ROM 0x295E8, 128 entradas, 24-bit Q23)
// ============================================================================
inline constexpr uint32_t kRomLfo1IncrementQ23[128] = {
    0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u,
    0x000010u, 0x000010u, 0x000010u, 0x000012u, 0x000012u, 0x000012u, 0x000012u, 0x000014u, 0x000014u, 0x000016u,
    0x000018u, 0x00001Au, 0x00001Cu, 0x00001Eu, 0x000020u, 0x000022u, 0x000026u, 0x00002Au, 0x00002Eu, 0x000032u,
    0x000038u, 0x00003Eu, 0x000044u, 0x00004Au, 0x000052u, 0x00005Au, 0x000062u, 0x00006Cu, 0x000076u, 0x000082u,
    0x00008Eu, 0x00009Au, 0x0000A8u, 0x0000B8u, 0x0000C8u, 0x0000DAu, 0x0000ECu, 0x000100u, 0x000114u, 0x00012Au,
    0x000142u, 0x00015Cu, 0x000176u, 0x000194u, 0x0001B2u, 0x0001D2u, 0x0001F2u, 0x000216u, 0x00023Cu, 0x000264u,
    0x00028Cu, 0x0002B8u, 0x0002E6u, 0x000316u, 0x000348u, 0x00037Cu, 0x0003B4u, 0x0003EEu, 0x00042Au, 0x00046Au,
    0x0004ACu, 0x0004F0u, 0x000538u, 0x000582u, 0x0005D0u, 0x000622u, 0x000676u, 0x0006CEu, 0x00072Au, 0x00078Au,
    0x0007ECu, 0x000852u, 0x0008BCu, 0x00092Cu, 0x00099Eu, 0x000A14u, 0x000A90u, 0x000B0Eu, 0x000B92u, 0x000C1Au,
    0x000CA8u, 0x000D38u, 0x000DD0u, 0x000E6Au, 0x000F0Cu, 0x000FB2u, 0x00105Cu, 0x00110Eu, 0x0011C4u, 0x001280u,
    0x001340u, 0x001408u, 0x0014D6u, 0x0015AAu, 0x001684u, 0x001764u, 0x00184Au, 0x001938u, 0x001A2Cu, 0x001B26u,
    0x001C28u, 0x001D32u, 0x001E42u, 0x001F5Au, 0x00207Au, 0x0021A0u, 0x0022D0u, 0x002406u, 0x002544u, 0x00268Cu,
    0x0027DCu, 0x002932u, 0x002A94u, 0x002BFCu, 0x002D6Eu, 0x002EEAu, 0x00306Eu, 0x0031FCu,
};

// ============================================================================
// 3. Tabla de Incremento de LFO2 (ROM 0x29BE8, 128 entradas, 24-bit Q23)
//    Idéntica a LFO1 hasta el índice 114 (última palabra común: 0x00207A);
//    difiere por primera vez en 115 y llega a 194.904 Hz en 127 (5.3239x LFO1).
//    El límite general de 500 Hz del LFO permite modulación adicional;
//    no es un valor producido por esta tabla.
// ============================================================================
inline constexpr uint32_t kRomLfo2IncrementQ23[128] = {
    0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u, 0x000010u,
    0x000010u, 0x000010u, 0x000010u, 0x000012u, 0x000012u, 0x000012u, 0x000012u, 0x000014u, 0x000014u, 0x000016u,
    0x000018u, 0x00001Au, 0x00001Cu, 0x00001Eu, 0x000020u, 0x000022u, 0x000026u, 0x00002Au, 0x00002Eu, 0x000032u,
    0x000038u, 0x00003Eu, 0x000044u, 0x00004Au, 0x000052u, 0x00005Au, 0x000062u, 0x00006Cu, 0x000076u, 0x000082u,
    0x00008Eu, 0x00009Au, 0x0000A8u, 0x0000B8u, 0x0000C8u, 0x0000DAu, 0x0000ECu, 0x000100u, 0x000114u, 0x00012Au,
    0x000142u, 0x00015Cu, 0x000176u, 0x000194u, 0x0001B2u, 0x0001D2u, 0x0001F2u, 0x000216u, 0x00023Cu, 0x000264u,
    0x00028Cu, 0x0002B8u, 0x0002E6u, 0x000316u, 0x000348u, 0x00037Cu, 0x0003B4u, 0x0003EEu, 0x00042Au, 0x00046Au,
    0x0004ACu, 0x0004F0u, 0x000538u, 0x000582u, 0x0005D0u, 0x000622u, 0x000676u, 0x0006CEu, 0x00072Au, 0x00078Au,
    0x0007ECu, 0x000852u, 0x0008BCu, 0x00092Cu, 0x00099Eu, 0x000A14u, 0x000A90u, 0x000B0Eu, 0x000B92u, 0x000C1Au,
    0x000CA8u, 0x000D38u, 0x000DD0u, 0x000E6Au, 0x000F0Cu, 0x000FB2u, 0x00105Cu, 0x00110Eu, 0x0011C4u, 0x001280u,
    0x001340u, 0x001408u, 0x0014D6u, 0x0015AAu, 0x001684u, 0x001764u, 0x00184Au, 0x001938u, 0x001A2Cu, 0x001B26u,
    0x001C28u, 0x001D32u, 0x001E42u, 0x001F5Au, 0x00207Au, 0x0020D4u, 0x0020D6u, 0x0020EEu, 0x002152u, 0x002272u,
    0x002514u, 0x002A5Cu, 0x0033F2u, 0x004406u, 0x005D76u, 0x0083DCu, 0x00BBA2u, 0x010A1Cu,
};


// 1.0 en el espacio de coeficientes del DSP (Q23 fraccional, 2^23 = 0x800000).
inline constexpr double kQ23FractionOne = 8388608.0;

/**
 * @brief Devuelve el tiempo de envolvente en segundos según la tabla ROM 0x27D54
 *        a la frecuencia de muestreo hardware de 48.000 kHz.
 */
inline float getHardwareEnvelopeTimeSeconds(int midiValue0to127) noexcept
{
    const int idx = std::clamp(midiValue0to127, 0, 127);
    const uint32_t incQ23 = kRomEnvelopeIncrementQ23[idx];
    if (incQ23 == 0)
        return 10.0f;
    const double samples = static_cast<double>(kQ23One) / static_cast<double>(incQ23);
    return static_cast<float>(samples / kHardwareSampleRate);
}

/**
 * @brief Factor de aceleración de LFO2 respecto a LFO1 extraído de las tablas ROM
 *        0x295E8 (LFO1) y 0x29BE8 (LFO2).
 *
 * Para valores de knob 0..114 ambos LFOs tienen exactamente el mismo incremento
 * (ratio = 1.0f; última palabra común 0x00207A en 114). La primera diferencia es
 * 115 (LFO1=0x0021A0, LFO2=0x0020D4); LFO2 queda por debajo en 115..120,
 * vuelve a superarlo en 121 y alcanza una razón de 5.3239x en 127.
 */
inline float getHardwareLfo2SpeedRatio(float midiKnob0to127) noexcept
{
    const float clamped = std::clamp(midiKnob0to127, 0.0f, 127.0f);
    const int i0 = static_cast<int>(clamped);
    const int i1 = std::min(127, i0 + 1);
    const float frac = clamped - static_cast<float>(i0);

    const float r0 = static_cast<float>(kRomLfo2IncrementQ23[i0]) / static_cast<float>(kRomLfo1IncrementQ23[i0]);
    const float r1 = static_cast<float>(kRomLfo2IncrementQ23[i1]) / static_cast<float>(kRomLfo1IncrementQ23[i1]);
    return r0 + frac * (r1 - r0);
}

namespace detail
{
/**
 * @brief Frecuencia en Hz para un knob 0..127 sobre una tabla ROM de incrementos Q23.
 *        f_Hz = (inc / 2^24) * fs, interpolando el incremento entre entradas contiguas.
 */
inline float lfoFreqHzFromIncrements(const uint32_t* table, float midiKnob0to127) noexcept
{
    const float clamped = std::clamp(midiKnob0to127, 0.0f, 127.0f);
    const int i0 = static_cast<int>(clamped);
    const int i1 = std::min(127, i0 + 1);
    const float frac = clamped - static_cast<float>(i0);

    const double inc0 = static_cast<double>(table[i0]);
    const double inc1 = static_cast<double>(table[i1]);
    const double inc = inc0 + static_cast<double>(frac) * (inc1 - inc0);
    return static_cast<float>((inc / 16777216.0) * kHardwareSampleRate);
}
} // namespace detail

/**
 * @brief Frecuencia exacta en Hz de LFO1 según la tabla ROM 0x295E8 (DSP56362 P:$0500).
 *        El acumulador de fase de 24 bits con signo recorre 2 * 2^23 muestras por ciclo
 *        a fs = 48.000 kHz: f_Hz = (incQ23 / 2^24) * 48000.0 (0.0458 Hz .. 36.61 Hz).
 */
inline float getHardwareLfo1FreqHz(float midiKnob0to127) noexcept
{
    return detail::lfoFreqHzFromIncrements(kRomLfo1IncrementQ23, midiKnob0to127);
}

/**
 * @brief Frecuencia exacta en Hz de LFO2 según la tabla ROM 0x29BE8 (DSP56362 P:$052A).
 *        Idéntica a LFO1 entre knob 0..114 (0.0458 Hz .. 23.7865 Hz; última
 *        palabra común 0x00207A en 114); difiere primero en 115 y alcanza
 *        194.9043 Hz en 127 (5.3239x LFO1 en ese índice).
 */
inline float getHardwareLfo2FreqHz(float midiKnob0to127) noexcept
{
    return detail::lfoFreqHzFromIncrements(kRomLfo2IncrementQ23, midiKnob0to127);
}

// ============================================================================
// Resolucion de LUTs por `lutId` (contrato comun: ABDShared/Contracts/lut_tables.json)
//    El contrato declara las tablas de firmware y los parametros que las usan con
//    `curve: "Lut"` + `lutId` (CDD 4.5). `conversion::normalizedToDomain` y
//    `conversion::domainToNormalized` resuelven aqui la tabla en vez de aproximarla
//    con una formula: la entrada `i` de 128 corresponde al normalizado `i/127`, que
//    es exactamente el raw MIDI 0..127 del knob.
// ============================================================================
inline constexpr int kLutLength = 128;

/** @brief Tabla de incrementos Q23 del `lutId`, o nullptr si el id no existe. */
inline const uint32_t* getLutIncrementsQ23(const char* lutId) noexcept
{
    if (lutId == nullptr)
        return nullptr;
    if (std::strcmp(lutId, "ms2000_lfo1_hz") == 0)
        return kRomLfo1IncrementQ23;
    if (std::strcmp(lutId, "ms2000_lfo2_hz") == 0)
        return kRomLfo2IncrementQ23;
    return nullptr;
}

/**
 * @brief Normalizado 0..1 -> valor de la tabla en Hz, interpolando entre entradas.
 *        Devuelve NaN si el `lutId` no existe: nunca degrada a lineal en silencio.
 */
inline float getLutValueHz(const char* lutId, float normalized) noexcept
{
    const uint32_t* table = getLutIncrementsQ23(lutId);
    if (table == nullptr)
        return std::numeric_limits<float>::quiet_NaN();
    const float knob = std::clamp(normalized, 0.0f, 1.0f) * static_cast<float>(kLutLength - 1);
    return detail::lfoFreqHzFromIncrements(table, knob);
}

/**
 * @brief Inversa Hz -> normalizado 0..1. En una meseta (entradas contiguas con el
 *        mismo valor) devuelve el inicio de la meseta, igual que
 *        `lutNormalizedForValue` del registro compartido.
 */
inline float getLutNormalizedForHz(const char* lutId, float valueHz) noexcept
{
    const uint32_t* table = getLutIncrementsQ23(lutId);
    if (table == nullptr)
        return std::numeric_limits<float>::quiet_NaN();

    const float first = detail::lfoFreqHzFromIncrements(table, 0.0f);
    const float last = detail::lfoFreqHzFromIncrements(table, static_cast<float>(kLutLength - 1));
    if (valueHz <= first)
        return 0.0f;
    if (valueHz >= last)
        return 1.0f;

    float previous = first;
    for (int index = 1; index < kLutLength; ++index)
    {
        const float current = detail::lfoFreqHzFromIncrements(table, static_cast<float>(index));
        if (valueHz <= current)
        {
            if (current <= previous) // meseta: el valor ya existia en la entrada anterior
                return static_cast<float>(index - 1) / static_cast<float>(kLutLength - 1);
            const float fraction = (valueHz - previous) / (current - previous);
            return (static_cast<float>(index - 1) + fraction) / static_cast<float>(kLutLength - 1);
        }
        previous = current;
    }
    return 1.0f;
}

}  // namespace FirmwareTables
}  // namespace ABDMS2000
