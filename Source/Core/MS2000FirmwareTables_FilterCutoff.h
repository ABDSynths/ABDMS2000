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

// ============================================================================
// 4. Tabla Maestra de Pitch / Pre-warping Bilineal (ROM 0x240F0, 256 entradas)
// ============================================================================
inline constexpr uint32_t kRomMasterPitchQ23[256] = {
    0x00000Bu, 0x00000Bu, 0x00000Cu, 0x00000Du, 0x00000Du, 0x00000Eu, 0x00000Fu, 0x000010u, 0x000011u, 0x000012u,
    0x000013u, 0x000014u, 0x000016u, 0x000017u, 0x000018u, 0x00001Au, 0x00001Bu, 0x00001Du, 0x00001Fu, 0x000021u,
    0x000023u, 0x000025u, 0x000027u, 0x000029u, 0x00002Cu, 0x00002Eu, 0x000031u, 0x000034u, 0x000037u, 0x00003Au,
    0x00003Eu, 0x000042u, 0x000046u, 0x00004Au, 0x00004Eu, 0x000053u, 0x000058u, 0x00005Du, 0x000063u, 0x000069u,
    0x00006Fu, 0x000075u, 0x00007Cu, 0x000084u, 0x00008Cu, 0x000094u, 0x00009Du, 0x0000A6u, 0x0000B0u, 0x0000BBu,
    0x0000C6u, 0x0000D2u, 0x0000DEu, 0x0000EBu, 0x0000F9u, 0x000108u, 0x000118u, 0x000129u, 0x00013Au, 0x00014Du,
    0x000161u, 0x000176u, 0x00018Cu, 0x0001A4u, 0x0001BDu, 0x0001D7u, 0x0001F3u, 0x000211u, 0x000231u, 0x000252u,
    0x000275u, 0x00029Bu, 0x0002C2u, 0x0002ECu, 0x000319u, 0x000348u, 0x00037Au, 0x0003AFu, 0x0003E7u, 0x000423u,
    0x000461u, 0x0004A4u, 0x0004EBu, 0x000536u, 0x000585u, 0x0005D9u, 0x000632u, 0x000690u, 0x0006F4u, 0x00075Eu,
    0x0007CEu, 0x000845u, 0x0008C3u, 0x000948u, 0x0009D6u, 0x000A6Bu, 0x000B0Au, 0x000BB2u, 0x000C64u, 0x000D20u,
    0x000DE8u, 0x000EBBu, 0x000F9Cu, 0x001089u, 0x001185u, 0x00128Fu, 0x0013A9u, 0x0014D4u, 0x001611u, 0x001761u,
    0x0018C4u, 0x001A3Du, 0x001BCCu, 0x001D72u, 0x001F32u, 0x00210Cu, 0x002305u, 0x002519u, 0x002750u, 0x0029A5u,
    0x002C24u, 0x002ECDu, 0x003198u, 0x00348Du, 0x0037AAu, 0x003AFCu, 0x003E7Bu, 0x00422Fu, 0x004621u, 0x004A4Eu,
    0x004EB5u, 0x005365u, 0x005862u, 0x005D9Eu, 0x00632Fu, 0x00691Eu, 0x006F55u, 0x0075FCu, 0x007CF6u, 0x00846Cu,
    0x008C49u, 0x0094A8u, 0x009D7Au, 0x00A6D1u, 0x00B0C2u, 0x00BB49u, 0x00C67Eu, 0x00D24Du, 0x00DECFu, 0x00EBFBu,
    0x00F9FFu, 0x0108D6u, 0x011890u, 0x012941u, 0x013ADCu, 0x014DAEu, 0x01614Eu, 0x01767Fu, 0x018CA9u, 0x01A449u,
    0x01BD36u, 0x01D7CDu, 0x01F3CDu, 0x02116Du, 0x0230EDu, 0x025240u, 0x02759Du, 0x029B19u, 0x02C2BFu, 0x02ECC4u,
    0x031940u, 0x034854u, 0x037A4Fu, 0x03AF41u, 0x03E71Cu, 0x042260u, 0x046185u, 0x04A3E9u, 0x04EA42u, 0x053541u,
    0x058412u, 0x05D7CDu, 0x063063u, 0x068E62u, 0x06F198u, 0x075B09u, 0x07CA69u, 0x08408Fu, 0x08BD2Cu, 0x0941D9u,
    0x09CD4Fu, 0x0A6107u, 0x0AFD79u, 0x0BA31Fu, 0x0C527Du, 0x0D0B23u, 0x0DCE7Au, 0x0E9CA5u, 0x0F7787u, 0x105E74u,
    0x115280u, 0x11F271u, 0x12D5EFu, 0x13C2A8u, 0x14B8CEu, 0x15B892u, 0x16C21Fu, 0x17D59Eu, 0x18F334u, 0x1A1AFFu,
    0x1B4D1Au, 0x1C8999u, 0x1DA492u, 0x1EC661u, 0x1FEEDCu, 0x211DD1u, 0x225301u, 0x238E25u, 0x24CEE7u, 0x2614E3u,
    0x275FA4u, 0x28AEA5u, 0x2A014Au, 0x2B56E1u, 0x2CAE9Bu, 0x2E078Du, 0x2F60A6u, 0x30B8B1u, 0x320E47u, 0x335FCFu,
    0x34AB73u, 0x35EF18u, 0x372854u, 0x385462u, 0x397014u, 0x3A77C5u, 0x3B6746u, 0x3C39C7u, 0x3CE9C4u, 0x3DC28Eu,
    0x3EB851u, 0x3FAE13u, 0x40A3D6u, 0x419999u, 0x428F5Bu, 0x43851Eu, 0x447AE0u, 0x4570A3u, 0x466665u, 0x475C28u,
    0x4851EAu, 0x4947ADu, 0x4A3D70u, 0x4B3332u, 0x4C28F5u, 0x4D1EB7u,
};

// ============================================================================
// 5. Tabla de Frecuencia de Corte VCF (ROM 0x26154, 256 entradas)
// ============================================================================
inline constexpr uint32_t kRomFilterCutoffQ23[256] = {
    0x000038u, 0x000070u, 0x0000A8u, 0x0000E0u, 0x000118u, 0x000150u, 0x000187u, 0x0001BFu, 0x0001F7u, 0x00022Fu,
    0x000267u, 0x00029Fu, 0x0002D7u, 0x00030Fu, 0x000347u, 0x00037Fu, 0x0003B7u, 0x0003EFu, 0x000427u, 0x00045Eu,
    0x000496u, 0x0004CEu, 0x000506u, 0x00053Eu, 0x000576u, 0x00065Fu, 0x000748u, 0x00091Au, 0x000AECu, 0x000CBEu,
    0x000E90u, 0x001062u, 0x001234u, 0x001406u, 0x0015D8u, 0x001893u, 0x001B4Fu, 0x001E0Au, 0x0020C5u, 0x002380u,
    0x00263Bu, 0x0028F6u, 0x002BB1u, 0x002E6Cu, 0x003127u, 0x0033E2u, 0x00369Du, 0x003958u, 0x003C13u, 0x003ECEu,
    0x004189u, 0x004444u, 0x0046FFu, 0x0049BAu, 0x004C75u, 0x004F30u, 0x0051ECu, 0x0054A7u, 0x005762u, 0x005B06u,
    0x005EAAu, 0x00624Eu, 0x0065F2u, 0x006996u, 0x006D3Au, 0x00756Bu, 0x007D9Cu, 0x0085CDu, 0x008DFFu, 0x009630u,
    0x009F1Eu, 0x00A894u, 0x00B29Au, 0x00BD39u, 0x00C87Au, 0x00D465u, 0x00E107u, 0x00EE68u, 0x00FC95u, 0x010B9Au,
    0x011B84u, 0x012C60u, 0x013E3Cu, 0x015128u, 0x016535u, 0x017A72u, 0x0190F3u, 0x01A8CBu, 0x01C20Du, 0x01DCD0u,
    0x01F92Au, 0x021734u, 0x023708u, 0x0258BFu, 0x027C78u, 0x02A251u, 0x02CA6Au, 0x02F4E5u, 0x0321E7u, 0x035196u,
    0x03841Au, 0x03B9A0u, 0x03F255u, 0x042E69u, 0x046E0Fu, 0x04B17Eu, 0x04F8F0u, 0x0544A1u, 0x0594D3u, 0x05E9C9u,
    0x0643CDu, 0x06A32Bu, 0x070835u, 0x077340u, 0x07E4AAu, 0x085CD1u, 0x08DC1Eu, 0x0962FDu, 0x09F1E0u, 0x0A8943u,
    0x0B29A6u, 0x0BD393u, 0x0C879Au, 0x0D4656u, 0x0E1069u, 0x0EE681u, 0x0FC953u, 0x10B9A3u, 0x11B83Cu, 0x12C5F9u,
    0x13E3C0u, 0x151286u, 0x16534Cu, 0x17A726u, 0x190F34u, 0x1A8CACu, 0x1C20D3u, 0x1DCD02u, 0x1F92A7u, 0x217345u,
    0x237078u, 0x258BF2u, 0x27C781u, 0x2A250Cu, 0x2CA698u, 0x2F4E4Bu, 0x321E69u, 0x351958u, 0x3841A6u, 0x3B9A04u,
    0x3F254Eu, 0x42E68Bu, 0x46E0F0u, 0x4B17E5u, 0x4F8F01u, 0x544A17u, 0x594D31u, 0x5E9C96u, 0x643CD2u, 0x6A32B1u,
    0x70834Cu, 0x773407u, 0x7E4A9Bu, 0x85CD15u, 0x8DC1E1u, 0x962FC9u, 0x9F1E03u, 0xA8942Eu, 0xB29A62u, 0xBD392Du,
    0xC879A3u, 0xD46562u, 0xE10697u, 0xEE680Fu, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
    0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u, 0xFC9536u,
};

/**
 * @brief Techo del coeficiente de corte del VCF en el DSP56362: `$770000` (`0.9297`),
 *        el límite que el microcódigo aplica en P:$0760..$0766 (`#>$77` en Q7).
 */
inline constexpr double kHardwareFilterMaxCoefficient = static_cast<double>(0x770000u) / kQ23FractionOne;

/**
 * @brief Frecuencia de corte exacta en Hz del VCF tal como la implementa el hardware.
 *
 * El H8S **no** envía el cutoff desde `kRomFilterCutoffQ23` (0x26154): el valor que escribe
 * al DSP es la tabla maestra de pitch, `kRomMasterPitchQ23[128 + knob]` (0x240F0).
 * Verificado por volcado de X: del DSP56362 en ms2000r-emu (7 knobs, 0x4B0 = word exacto,
 * idéntico en las 4 voces e independiente de la resonancia):
 *
 *     X:$04B0(voice i) = kRomMasterPitchQ23[128 + knob]
 *
 * El microcódigo (P:$0740..$078F) convierte ese word en el coeficiente de la cámara resonante
 * y lo recorta en `$770000` (`kHardwareFilterMaxCoefficient`, 0.9297). La relación exacta,
 * medida por autoscilación del filtro en el emulador (reso 127, cola tras note-off) en los
 * knobs 20/60/90/100/127, es un coeficiente tipo Chamberlin:
 *
 *     c = min(2 * w, 0.9297)      con w = word / 2^23
 *     c = sin(pi * fc / fs)       =>  fc = (fs / pi) * asin(c)
 *
 * Error de la ley frente a la autoscilación medida: 0.14 / 0.13 / 0.15 / 0.18 / 0.28 %
 * (207.5 / 2090 / 9348 / 13696 / 18186 Hz). Las leyes de tipo `tan` (pre-warping bilineal)
 * fallan en el extremo alto: `atan(2w)` queda 26 % bajo en el knob 127 porque el hardware
 * NO pre-warpéa, satura en 0.9297.
 *
 * Consecuencias de la ley:
 *  - knob 0 = 65.4 Hz, 1 semitono por paso hasta ~knob 72 (ahí empieza la compresión de la sin).
 *  - El techo de 0.9297 se alcanza en el knob ~109: de ahí en adelante fc = 18,193 Hz.
 *  - Por debajo del knob 0 la misma tabla (índices 0..127) sigue bajando hasta ~0.2 Hz para
 *    modulación negativa.
 *
 * `modOctaves` replica el bloque `P:$0749..$0768`:
 *  - `X:$04B0` (`wStatic`) se obtiene de `kRomMasterPitchQ23[128 + knob + kbdSemis]` (`H8S 0x13390`).
 *  - La modulación dinámica (`EG1`, `VirtualPatch`, `FilterVelo`) se recorta a `[-8.0, +8.0]` octavas
 *    (`P:$074D..$074F`: `add #$40,a` + clamp `[0, $7FFFFF]`) y se convierte en el multiplicador lineal
 *    `2^modOctaves` (`P:$0751..$075B`) que multiplica a `wStatic` (`P:$075E..$075F`) antes de saturar en `$770000`.
 */
inline float getHardwareFilterCutoffHz(float cutoffNorm0to1,
                                       float modOctaves = 0.0f,
                                       float w3Scale = 1.0f,
                                       float kbdOctaves = 0.0f) noexcept
{
    const float knob0to127 = std::clamp(cutoffNorm0to1, 0.0f, 1.0f) * 127.0f;
    const float staticRomIndex = std::clamp(128.0f + knob0to127 + (kbdOctaves * 12.0f), 0.0f, 255.0f);
    const int i0 = static_cast<int>(staticRomIndex);
    const int i1 = std::min(255, i0 + 1);
    const float frac = staticRomIndex - static_cast<float>(i0);

    const double w0 = static_cast<double>(kRomMasterPitchQ23[i0]);
    const double w1 = static_cast<double>(kRomMasterPitchQ23[i1]);
    const double wStatic = (w0 + static_cast<double>(frac) * (w1 - w0)) / kQ23FractionOne;

    const double clampedModOctaves = std::clamp(static_cast<double>(modOctaves), -8.0, 8.0);
    const double w = wStatic * std::exp2(clampedModOctaves);

    const double c = std::min(2.0 * w, kHardwareFilterMaxCoefficient) * static_cast<double>(w3Scale);
    const double hz = (static_cast<double>(kHardwareSampleRate) / 3.14159265358979323846) * std::asin(std::clamp(c, 0.0, 0.999));
    return static_cast<float>(std::clamp(hz, 5.0, 20000.0));
}

// ============================================================================
// 5a-bis. Tablas de Descriptores por Modo del VCF (ROM 0x25DF4 / 0x25ECC / 0x25FA4 / 0x2607C)
//         y Curva Bipolar de EG1 Intensity / Pan (ROM 0x2BD1C)
//         En H8S 0x16106..0x16274, el selector Filter Type (0..3) recorre 36 entradas
//         de 6 bytes (`216 B` por tabla = 9 registros × 4 voces), donde cada entrada es:
//           - +0x00..0x01: dirección `uint16_t` en memoria X del DSP56362 (big-endian)
//           - +0x02..0x04: palabra `Q23` de 24 bits con signo (big-endian)
//           - +0x05:       `0x00` (byte de padding del longword de 32 bits)
//         Las 9 entradas de la Voz 0 (replicadas en las Voces 1..3) son exactamente:
//           [0] +0x00 -> X:$04E3 (puntero Y de salida de Etapa 1: $0424 LP1 / $0425 BP1 / $0426 HP1)
//           [1] +0x06 -> X:$04E4 (puntero Y de salida de Etapa 2: $0427 LP2 / $0428 BP2 / $0429 HP2)
//           [2] +0x0C -> X:$04B2 (mezcla etapa 1/2 y flag de saturación post-SVF en P:$083F..$0842)
//           [3] +0x12 -> X:$04E5 ($000000)
//           [4] +0x18 -> X:$04E6 (ganancia post-SVF que multiplica a w0: $200000 / $400000 / $600000 / $47B000)
//           [5] +0x1E -> X:$04DC (puntero Y de entrada a Etapa 2: $0208 en 24dB/BPF/HPF, $0424 en 12LPF)
//           [6] +0x24 -> X:$0524 (coeficiente a1/8 del filtro de salida en P:$086D..$0890: $044985 o $000000)
//           [7] +0x2A -> X:$0526 (coeficiente b1/8 del filtro de salida: $EC6079 = -1285991 o $000000)
//           [8] +0x30 -> X:$0528 (coeficiente b0/8 del filtro de salida: $1F5601 o $100000 = 0.125 -> x8 = 1.0)
// ============================================================================
struct HardwareFilterModeCoeffs
{
    uint16_t stage1TapYAddr;        ///< Entry 0 (+0x00) -> X:$04E3 ($0424 LP1, $0425 BP1, $0426 HP1)
    uint16_t stage2TapYAddr;        ///< Entry 1 (+0x06) -> X:$04E4 ($0427 LP2, $0428 BP2, $0429 HP2)
    int32_t stageMixAndSatFlagQ23;  ///< Entry 2 (+0x0C) -> X:$04B2 (>= 0 activa saturador post-SVF P:$083F..$0842; < 0 lo puentea)
    int32_t stageAuxQ23;            ///< Entry 3 (+0x12) -> X:$04E5 ($000000)
    uint32_t postGainScaleQ23;      ///< Entry 4 (+0x18) -> X:$04E6 (multiplica a w0 en P:$0771: X:$04E8 = 2 * X:$04E6 * w0)
    uint16_t stage2InputYAddr;      ///< Entry 5 (+0x1E) -> X:$04DC ($0208 o $0424)
    int32_t postFilterA1Q23;        ///< Entry 6 (+0x24) -> X:$0524 ($044985 en LPF; $000000 en BPF/HPF)
    int32_t postFilterB1Q23;        ///< Entry 7 (+0x2A) -> X:$0526 ($EC6079 = -1285991 en LPF; $000000 en BPF/HPF)
    int32_t postFilterB0Q23;        ///< Entry 8 (+0x30) -> X:$0528 ($1F5601 en LPF; $100000 = 0.125 -> x8 = 1.0 en BPF/HPF)
    bool postSaturationEnabled;     ///< true cuando X:$04B2 >= 0 (24LPF/12LPF); false cuando X:$04B2 = $800001 (12BPF/12HPF)
};

inline constexpr HardwareFilterModeCoeffs kRomFilterModeDescriptors[4] = {
    // 0: 24LPF (ROM 0x25DF4)
    {0x0424u, 0x0427u, 0x000000, 0x000000, 0x200000u, 0x0208u, 0x044985, -1285991, 0x1F5601, true},
    // 1: 12LPF (ROM 0x25ECC)
    {0x0424u, 0x0427u, 0x7FFFFF, 0x000000, 0x400000u, 0x0424u, 0x044985, -1285991, 0x1F5601, true},
    // 2: 12BPF (ROM 0x25FA4, X:$04B2 = $800001 = -8388607)
    {0x0425u, 0x0428u, -8388607, 0x000000, 0x600000u, 0x0208u, 0x000000, 0x000000, 0x100000, false},
    // 3: 12HPF (ROM 0x2607C, X:$04B2 = $800001 = -8388607)
    {0x0426u, 0x0429u, -8388607, 0x000000, 0x47B000u, 0x0208u, 0x000000, 0x000000, 0x100000, false},
};

inline constexpr int32_t kRomSignedLinearIntensityQ23[128] = {
    -8388607, -8388607, -8255455, -8122302, -7989150, -7855997, -7722845, -7589692, -7456540, -7323387, -7190235,
    -7057082, -6923930, -6790777, -6657625, -6524472, -6391320, -6258167, -6125015, -5991862, -5858710, -5725557,
    -5592405, -5459252, -5326100, -5192947, -5059795, -4926642, -4793490, -4660337, -4527185, -4394032, -4260880,
    -4127727, -3994575, -3861422, -3728270, -3595117, -3461965, -3328812, -3195660, -3062507, -2929355, -2796202,
    -2663050, -2529897, -2396745, -2263592, -2130440, -1997287, -1864135, -1730982, -1597830, -1464677, -1331525,
    -1198372, -1065220, -932067,  -798915,  -665762,  -532610,  -399457,  -266305,  -133152,  0,        133152,
    266305,   399457,   532610,   665762,   798915,   932067,   1065220,  1198372,  1331525,  1464677,  1597830,
    1730982,  1864135,  1997287,  2130440,  2263592,  2396745,  2529897,  2663050,  2796202,  2929355,  3062507,
    3195660,  3328812,  3461965,  3595117,  3728270,  3861422,  3994575,  4127727,  4260880,  4394032,  4527185,
    4660337,  4793490,  4926642,  5059795,  5192947,  5326100,  5459252,  5592405,  5725557,  5858710,  5991862,
    6125015,  6258167,  6391320,  6524472,  6657625,  6790777,  6923930,  7057082,  7190235,  7323387,  7456540,
    7589692,  7722845,  7855997,  7989150,  8122302,  8255455,  8388607,
};

/**
 * @brief Devuelve el coeficiente X:$04AF (en rango [-0.5, +0.5]) para Filter EG1 Intensity,
 *        reproduciendo la lectura de 0x2BD1C seguida de `shar.l #1, er0` en H8S 0x0166BE.
 */
inline float getHardwareFilterEg1IntensityCoeff(float normMinus1To1) noexcept
{
    const float rawIdx = std::clamp((normMinus1To1 * 63.0f) + 64.0f, 1.0f, 127.0f);
    const int i0 = static_cast<int>(rawIdx);
    const int i1 = std::min(127, i0 + 1);
    const float frac = rawIdx - static_cast<float>(i0);
    const double v0 = static_cast<double>(kRomSignedLinearIntensityQ23[i0] >> 1);
    const double v1 = static_cast<double>(kRomSignedLinearIntensityQ23[i1] >> 1);
    const double v = (v0 + static_cast<double>(frac) * (v1 - v0)) / kQ23FractionOne;
    return static_cast<float>(std::clamp(v, -0.5, 0.5));
}

/**
 * @brief Devuelve el factor de ganancia post-SVF por modo (`2 * X:$04E6`) que multiplica a `w0`
 *        en `P:$077B` (`mpy x1,x0,a` -> `X:$04E8`) y `P:$07B4..$07B5` (`mpy y0,x0,a` / `asl a`):
 *          - 0 (`24LPF`): `2 * ($200000 / 2^23) = 0.50`
 *          - 1 (`12LPF`): `2 * ($400000 / 2^23) = 1.00`
 *          - 2 (`12BPF`): `2 * ($600000 / 2^23) = 1.50`
 *          - 3 (`12HPF`): `2 * ($47B000 / 2^23) = 1.120117`
 */
inline constexpr float getHardwareFilterModePostGain(int filterTypeIndex) noexcept
{
    const int idx = (filterTypeIndex >= 0 && filterTypeIndex < 4) ? filterTypeIndex : 0;
    return static_cast<float>((2.0 * static_cast<double>(kRomFilterModeDescriptors[idx].postGainScaleQ23)) /
                              kQ23FractionOne);
}

/**
 * @brief Coeficientes escalados (`x8` desde `P:$087F`: `asl #$03,a,a`) del filtro de salida de voz
 *        de 1.er orden (`P:$086D..$0890`, `X:$0524..$0528`):
 *          `y[n] = b0 * x[n] + b1 * x[n-1] + a1 * y[n-1]`
 *        - En `24LPF`/`12LPF`: `b0 = 8 * $1F5601 = +1.95850`, `b1 = 8 * $EC6079 = -1.22645`, `a1 = 8 * $044985 = +0.26795`
 *          (ganancia DC exacta `= (1.95850 - 1.22645) / (1 - 0.26795) = 0.73205 / 0.73205 = 1.0000`,
 *          y realce de agudos `+12.9 dB` en Nyquist que compensa la caída del ZOH/SVF).
 *        - En `12BPF`/`12HPF`: `b0 = 8 * $100000 = 1.0`, `b1 = 0.0`, `a1 = 0.0` (bypass plano de ganancia unidad).
 */
struct HardwareVoiceOutputFilterCoeffs
{
    float b0;
    float b1;
    float a1;
};

inline constexpr HardwareVoiceOutputFilterCoeffs getHardwareVoiceOutputFilterCoeffs(
    int filterTypeIndex, double sampleRate = kHardwareSampleRate) noexcept
{
    const int idx = (filterTypeIndex >= 0 && filterTypeIndex < 4) ? filterTypeIndex : 0;
    const auto &desc = kRomFilterModeDescriptors[idx];
    const double b0_48k = (8.0 * static_cast<double>(desc.postFilterB0Q23)) / kQ23FractionOne;
    const double b1_48k = (8.0 * static_cast<double>(desc.postFilterB1Q23)) / kQ23FractionOne;
    const double a1_48k = (8.0 * static_cast<double>(desc.postFilterA1Q23)) / kQ23FractionOne;

    // En 12BPF/12HPF (a1 = 0, b1 = 0) o exactamente a 48 kHz devolvemos los coeficientes nativos de ROM.
    if (desc.postFilterA1Q23 == 0 || std::abs(sampleRate - static_cast<double>(kHardwareSampleRate)) < 1.0)
    {
        return {static_cast<float>(b0_48k), static_cast<float>(b1_48k), static_cast<float>(a1_48k)};
    }

    // Re-mapeo de polo/cero a la frecuencia de muestreo del host (P3.5) conservando ganancia DC = 1.0000
    // y ganancia de alta frecuencia (g_inf = (b0 - b1) / (1 + a1)) mediante transformada bilineal:
    //   polo continuo: K_p = (1 - a1_48k) / (1 + a1_48k) * (48000 / fs)  =>  a1(fs) = (1 - K_p) / (1 + K_p)
    const double fsRatio = static_cast<double>(kHardwareSampleRate) / std::max(1000.0, sampleRate);
    const double kp = ((1.0 - a1_48k) / (1.0 + a1_48k)) * fsRatio;
    const double a1Fs = std::clamp((1.0 - kp) / (1.0 + kp), -0.995, 0.995);
    const double gInf = (b0_48k - b1_48k) / (1.0 + a1_48k);
    const double sumB = 1.0 - a1Fs;          // b0 + b1 = 1 - a1 (ganancia DC = 1.0000)
    const double diffB = gInf * (1.0 + a1Fs);  // b0 - b1 = g_inf * (1 + a1)
    return {static_cast<float>(0.5 * (sumB + diffB)),
            static_cast<float>(0.5 * (sumB - diffB)),
            static_cast<float>(a1Fs)};
}

}  // namespace FirmwareTables
}  // namespace ABDMS2000
