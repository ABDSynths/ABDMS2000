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
// 6. Tablas de Escalas / Temperamentos Microtonales (ROM 0x13914 y 0x13980)
//    Punteros en ROM 0x13A20 (tabla de grados) y 0x139F8 (compensación de A4=440Hz por tonalidad).
//    Escalas 0..8:
//      0: Equal Temp   (0x13914)
//      1: Pure Major   (0x13920)
//      2: Pure Minor   (0x1392C)
//      3: Arabic       (0x13938) — E y B en cuarto de tono (-52 cents)
//      4: Pythagoras   (0x13944)
//      5: Werckmeister (0x13950) — Werckmeister III
//      6: Kirnberger   (0x1395C) — Kirnberger III
//      7: Slendro      (0x13968) — Gamelán pentatónico
//      8: Pelog        (0x13974) — Gamelán heptatónico
// ============================================================================
inline constexpr int8_t kRomScaleNoteCents[9][12] = {
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},                 // 0: Equal Temp
    {16, -14, 20, 31, 2, 14, -16, 18, -12, 0, 34, 4},     // 1: Pure Major
    {16, 49, 20, 31, 2, 14, 47, 18, 30, 0, 34, 4},        // 2: Pure Minor
    {0, 0, 0, 0, -52, 0, 0, 0, 0, 0, 0, -52},             // 3: Arabic
    {0, 14, 4, -6, 8, -2, 12, 2, 16, 6, -4, 10},          // 4: Pythagoras
    {0, -10, -8, -6, -10, -2, -12, -4, -8, -12, -4, -8},  // 5: Werckmeister
    {0, -9, -7, -6, -13, -2, -9, -3, -8, -10, -4, -12},   // 6: Kirnberger
    {0, 0, 63, 0, 0, -14, 0, 39, 0, 75, 0, 0},            // 7: Slendro
    {0, 0, -33, 0, 12, 37, 0, -17, 0, 35, 0, 0}           // 8: Pelog
};

inline constexpr int8_t kRomScaleKeyRefCents[9][12] = {
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},              // 0: Equal Temp
    {0, -12, 18, -16, 14, 2, 31, 20, -14, 16, 4, 34},  // 1: Pure Major (mantiene A4 = 440 Hz)
    {0, 30, 18, 47, 14, 2, 31, 20, 49, 16, 4, 34},     // 2: Pure Minor (mantiene A4 = 440 Hz)
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0},
    {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0}};

/**
 * @brief Devuelve la desviación de afinación en semitonos (-1.0 .. +1.0) para una nota MIDI
 *        según las tablas de temperamento en ROM (0x13914 / 0x13980).
 */
inline float getHardwareScaleDetuneSemitones(int midiNote, int scaleType, int scaleKey) noexcept
{
    if (scaleType <= 0 || scaleType > 8)
        return 0.0f;
    const int key = std::clamp(scaleKey, 0, 11);
    const int noteClass = ((midiNote % 12) + 12) % 12;
    const int degree = (noteClass - key + 12) % 12;
    const int cents = static_cast<int>(kRomScaleNoteCents[scaleType][degree])
                      - static_cast<int>(kRomScaleKeyRefCents[scaleType][key]);
    return static_cast<float>(cents) * 0.01f;
}

// ============================================================================
// 7. Tablas de Intensidad de Virtual Patch (ROM 0x2C71C y 0x2C11C, H8S 0x19B7E..0x19EB0)
//    - `kRomPatchPitchQ23` (0x2C71C): Curva por tramos para Pitch y OSC2Pitch (±1572864 = ±24 st).
//      Permite ajuste fino en cents para valores pequeños (±1..±6 -> ±1..±6 cents,
//      ±12 -> ±0.5 st, ±24 -> ±3 st, ±36 -> ±6 st, ±48 -> ±12 st, ±63 -> ±24 st).
//    - `kRomPatchSignedCurveQ23` (0x2C11C): Curva cuadrática con signo (±8388607 = ±1.0)
//      usada por el firmware para Cutoff, Amp, OSC1Ctrl1, Noise y LFO2Freq.
// ============================================================================
inline constexpr int32_t kRomPatchPitchQ23[128] = {
    -1572864, -1572864, -1520435, -1468006, -1415577, -1363148, -1310720, -1258291, -1205862, -1153433, -1101004,
    -1048576, -996147,  -943718,  -891289,  -838860,  -786432,  -753664,  -720896,  -688128,  -655360,  -622592,
    -589824,  -557056,  -524288,  -491520,  -458752,  -425984,  -393216,  -376832,  -360448,  -344064,  -327680,
    -311296,  -294912,  -278528,  -262144,  -245760,  -229376,  -212992,  -196608,  -180224,  -163840,  -147456,
    -131072,  -114688,  -98304,   -81920,   -65536,   -58982,   -52428,   -45875,   -39321,   -32768,   -26214,
    -19660,   -13107,   -6553,    -3932,    -3276,    -2621,    -1966,    -1310,    -655,     0,        655,
    1310,     1966,     2621,     3276,     3932,     6553,     13107,    19660,    26214,    32768,    39321,
    45875,    52428,    58982,    65536,    81920,    98304,    114688,   131072,   147456,   163840,   180224,
    196608,   212992,   229376,   245760,   262144,   278528,   294912,   311296,   327680,   344064,   360448,
    376832,   393216,   425984,   458752,   491520,   524288,   557056,   589824,   622592,   655360,   688128,
    720896,   753664,   786432,   838860,   891289,   943718,   996147,   1048576,  1101004,  1153433,  1205862,
    1258291,  1310720,  1363148,  1415577,  1468006,  1520435,  1572864};

inline constexpr int32_t kRomPatchSignedCurveQ23[128] = {
    -8388607, -8388607, -8124420, -7864427, -7608627, -7357021, -7109609, -6866390, -6627365, -6392534, -6161897,
    -5935453, -5713203, -5495146, -5281284, -5071615, -4866140, -4664858, -4467770, -4274876, -4086176, -3901669,
    -3721356, -3545237, -3373312, -3205580, -3042042, -2882697, -2727547, -2576590, -2429827, -2287258, -2148882,
    -2014700, -1884712, -1758918, -1637317, -1519910, -1406697, -1297677, -1192852, -1092220, -995782,  -903537,
    -815487,  -731630,  -651967,  -576497,  -505221,  -438139,  -375251,  -316557,  -262056,  -211749,  -165636,
    -123717,  -85991,   -52459,   -29892,   -20758,   -13285,   -7472,    -3321,    -830,     0,        830,
    3321,     7472,     13285,    20758,    29892,    52459,    85991,    123717,   165636,   211749,   262056,
    316557,   375251,   438139,   505221,   576497,   651967,   731630,   815487,   903537,   995782,   1092220,
    1192852,  1297677,  1406697,  1519910,  1637317,  1758918,  1884712,  2014700,  2148882,  2287258,  2429827,
    2576590,  2727547,  2882697,  3042042,  3205580,  3373312,  3545237,  3721356,  3901669,  4086176,  4274876,
    4467770,  4664858,  4866140,  5071615,  5281284,  5495146,  5713203,  5935453,  6161897,  6392534,  6627365,
    6866390,  7109609,  7357021,  7608627,  7864427,  8124420,  8388607};

/**
 * @brief Convierte la intensidad del Virtual Patch (-63..+63) al rango normalizado [-1.0, +1.0]
 *        usando las curvas exactas de la ROM del MS2000 (H8S 0x19B7E..0x19EB0):
 *        - Destinos 0 (Pitch) y 1 (OSC2Pitch): tabla `kRomPatchPitchQ23` (0x2C71C).
 *        - Destino 6 (Pan): lineal (0x2BD1C).
 *        - Resto de destinos (Cutoff, Amp, OSC1Ctrl1, NoiseLevel, LFO2Freq): curva cuadrática `kRomPatchSignedCurveQ23`
 * (0x2C11C).
 */
inline float getHardwarePatchIntensityNorm(int destinationIndex, float signedKnobMinus63To63) noexcept
{
    const float rawIdx = std::clamp(signedKnobMinus63To63 + 64.0f, 1.0f, 127.0f);
    const int i0 = static_cast<int>(rawIdx);
    const int i1 = std::min(127, i0 + 1);
    const float frac = rawIdx - static_cast<float>(i0);

    if (destinationIndex == 0 || destinationIndex == 1)
    {
        const double v0 = static_cast<double>(kRomPatchPitchQ23[i0]);
        const double v1 = static_cast<double>(kRomPatchPitchQ23[i1]);
        const double v = v0 + static_cast<double>(frac) * (v1 - v0);
        return static_cast<float>(std::clamp(v / 1572864.0, -1.0, 1.0));
    }
    if (destinationIndex == 6)
    {
        const double v0 = static_cast<double>(kRomSignedLinearIntensityQ23[i0]);
        const double v1 = static_cast<double>(kRomSignedLinearIntensityQ23[i1]);
        const double v = v0 + static_cast<double>(frac) * (v1 - v0);
        return static_cast<float>(std::clamp(v / 8388607.0, -1.0, 1.0));
    }
    const double v0 = static_cast<double>(kRomPatchSignedCurveQ23[i0]);
    const double v1 = static_cast<double>(kRomPatchSignedCurveQ23[i1]);
    const double v = v0 + static_cast<double>(frac) * (v1 - v0);
    return static_cast<float>(std::clamp(v / 8388607.0, -1.0, 1.0));
}

// ============================================================================
// 8. Tablas de Factor de Pendiente Anti-Aliasing de Osciladores (Y:$0800..$08FF, P:$0646..$0663)
//    Extraídas de `DOCS/DSP56362_XY_Memory_Dump.txt` (líneas 644–675):
//    - `kRomOsc1SlopeQ23` (Y:$0800..$087F, base $0800 en X:$00FA):
//      Factor de pendiente S para el redondeo parabólico de bordes 1 - (1 - u)^2 en OSC1 Saw/Pulse
//      (`P:$0A93..$0AF6`), con u = saturate((1 - |phi|) * S * 256) * 4.
//    - `kRomOsc2SlopeQ23` (Y:$0880..$08FF, base $0881 en X:$0100):
//      Factor de pendiente S para OSC2 Saw/Square/Triangle (`P:$06A2..$0726`).
// ============================================================================
inline constexpr int32_t kRomOsc1SlopeQ23[128] = {
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x733332, 0x606665, 0x499998, 0x38CCCC, 0x28FFFF, 0x207AE0,
    0x18CCCC, 0x13F5C2, 0x11D709, 0x100FFF, 0x098147, 0x090A3D, 0x083333, 0x07F5C2,
    0x07B439, 0x0742B0, 0x070189, 0x0616EF, 0x06F6A4, 0x06A3A0, 0x0597CD, 0x04C16B,
    0x0413C8, 0x0385A8, 0x031035, 0x02AE4E, 0x025C0A, 0x02166A, 0x01DB18, 0x01A83C,
    0x017C63, 0x015660, 0x013544, 0x01184B, 0x00FED4, 0x00E85B, 0x00D474, 0x00C2C2,
    0x00B2F9, 0x00A4DA, 0x0096FE, 0x008136, 0x006E3C, 0x005DBD, 0x004F72, 0x004319,
    0x003876, 0x002F55, 0x002785, 0x0020DD, 0x001B35, 0x001A36, 0x00193B, 0x00183F,
    0x001743, 0x001648, 0x00154C, 0x001450, 0x001355, 0x001259, 0x00115D, 0x001062,
    0x000F66, 0x000E6A, 0x000D6F, 0x000C73, 0x000B78, 0x000A7C, 0x000980, 0x000885,
};

inline constexpr int32_t kRomOsc2SlopeQ23[128] = {
    0x000885, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7FFFFF,
    0x7FFFFF, 0x7FFFFF, 0x7FFFFF, 0x7B1C01, 0x6DAD91, 0x61B645, 0x570D2E, 0x4D8DD6,
    0x4517C2, 0x3D8E00, 0x36D6C8, 0x30DB22, 0x2B8697, 0x26C6EB, 0x228BE1, 0x1EC700,
    0x1B6B64, 0x186D91, 0x15C34B, 0x136375, 0x1145F0, 0x0F6380, 0x0DB5B2, 0x0C36C8,
    0x0AE1A5, 0x09B1BA, 0x08A2F8, 0x07B1C0, 0x06DAD9, 0x061B64, 0x0570D2, 0x04D8DD,
    0x04517C, 0x03D8E0, 0x036D6C, 0x030DB2, 0x02B869, 0x026C6E, 0x0228BE, 0x01EC70,
    0x01B6B6, 0x0186D9, 0x015C34, 0x013637, 0x01145F, 0x00F638, 0x00DB5B, 0x00C36C,
    0x00AE1A, 0x009B1B, 0x008A2F, 0x007B1C, 0x006DAD, 0x0061B6, 0x00570D, 0x004D8D,
    0x004517, 0x003D8E, 0x0036D6, 0x0030DB, 0x002B86, 0x0026C6, 0x00228B, 0x001EC7,
    0x001B6B, 0x00186D, 0x0015C3, 0x001363, 0x001145, 0x000F63, 0x000DB5, 0x000C36,
    0x000AE1, 0x0009B1, 0x0008A2, 0x0007B1, 0x0006DA, 0x00061B, 0x000570, 0x0004D8,
};

/**
 * @brief Devuelve el factor de pendiente anti-aliasing S (`X:$00DB` para OSC1, `X:$00DD` para OSC2)
 *        interpolando linealmente `Y:$0800..$087F` (`isOsc2 = false`) o `Y:$0881..$08FF` (`isOsc2 = true`)
 *        según `P:$0646..$0659` para la frecuencia `freqHz` a la frecuencia de muestreo `sampleRate`.
 */
inline float getHardwareOscSlopeFactor(float freqHz, bool isOsc2 = false,
                                       double sampleRate = kHardwareSampleRate) noexcept
{
    const double sr = std::max(1000.0, sampleRate);
    // Normalizamos a la frecuencia equivalente a 48 kHz (la tabla depende de f0 / fs)
    const double equivFreq48k = std::max(1.0, static_cast<double>(freqHz) * (static_cast<double>(kHardwareSampleRate) / sr));
    const double midiPitch = 69.0 + 12.0 * std::log2(equivFreq48k / 440.0);
    // En P:$062A, OSC1 carga n5 = $0800 (índice = midiPitch) y OSC2 carga n5 = $0881 (índice = midiPitch + 1 dentro de Y:$0880)
    const double tablePos = isOsc2 ? std::clamp(midiPitch + 1.0, 1.0, 127.0)
                                   : std::clamp(midiPitch, 0.0, 127.0);
    const int i0 = static_cast<int>(tablePos);
    const int i1 = std::min(127, i0 + 1);
    const double frac = tablePos - static_cast<double>(i0);
    const int32_t *table = isOsc2 ? kRomOsc2SlopeQ23 : kRomOsc1SlopeQ23;
    const double s0 = static_cast<double>(table[i0]) / kQ23FractionOne;
    const double s1 = static_cast<double>(table[i1]) / kQ23FractionOne;
    return static_cast<float>(std::clamp(s0 + frac * (s1 - s0), 0.0, 1.0));
}


}  // namespace FirmwareTables
}  // namespace ABDMS2000
