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
// 5a-ter. Tabla de Nivel de Mezclador / Amp Level (ROM 0x2C31C, 128 × 4B Q23)
//         Usada en H8S 0x15BAE (OSC1 Level), 0x15DD8 (OSC2 Level), 0x15FDC (Noise Level)
//         y 0x166EA / 0x13562 (Amp Level). Presenta una ley ligeramente cóncava
//         (knob 64 -> 3388520 / 8388607 = 0.4039, knob 100 -> 0.7204, knob 127 -> 1.0).
// ============================================================================
inline constexpr int32_t kRomMixerAmpCurveQ23[128] = {
    0,       39839,   80094,   120765,  161853,  203357,  245276,  287612,  330364,  373531,  417115,  461115,
    505532,  550364,  595612,  641276,  687357,  733853,  780766,  828094,  875839,  924000,  972577,  1021569,
    1070978, 1120804, 1171045, 1221702, 1272775, 1324265, 1376170, 1428492, 1481229, 1534383, 1587953, 1641938,
    1696340, 1751158, 1806392, 1862042, 1918109, 1974591, 2031489, 2088804, 2146534, 2204681, 2263243, 2322222,
    2381617, 2441428, 2501655, 2562298, 2623357, 2684832, 2746723, 2809031, 2871754, 2934894, 2998449, 3062421,
    3126809, 3191612, 3256832, 3322468, 3388520, 3454988, 3521873, 3589173, 3656889, 3725022, 3793570, 3862535,
    3931915, 4001712, 4071925, 4142554, 4213599, 4285060, 4356937, 4429230, 4501939, 4575064, 4648606, 4722563,
    4796937, 4871726, 4946932, 5022554, 5098592, 5175046, 5251916, 5329202, 5406904, 5485022, 5563556, 5642507,
    5721873, 5801656, 5881854, 5962469, 6043500, 6124946, 6206809, 6289088, 6371783, 6454895, 6538422, 6622365,
    6706724, 6791500, 6876691, 6962299, 7048323, 7134762, 7221618, 7308890, 7396578, 7484682, 7573202, 7662138,
    7751491, 7841259, 7931443, 8022044, 8113060, 8204493, 8296342, 8388607,
};

/**
 * @brief Evalúa con interpolación lineal la curva de nivel `0x2C31C` (`[0.0, 1.0]`).
 */
inline float getHardwareMixerAmpGain(float levelNorm0to1) noexcept
{
    const float knob = std::clamp(levelNorm0to1, 0.0f, 1.0f) * 127.0f;
    const int i0 = static_cast<int>(knob);
    const int i1 = std::min(127, i0 + 1);
    const float frac = knob - static_cast<float>(i0);
    const double v0 = static_cast<double>(kRomMixerAmpCurveQ23[i0]);
    const double v1 = static_cast<double>(kRomMixerAmpCurveQ23[i1]);
    return static_cast<float>((v0 + static_cast<double>(frac) * (v1 - v0)) / kQ23FractionOne);
}

// ============================================================================
// 5b. Tablas de Resonancia y Compensación del VCF (ROM 0x26554 y 0x26D54)
//     En H8S 0x16460..0x165E0, el parámetro Resonance (0..127) indexa con
//     stride 16 (4 palabras Q23 de 24 bits: w0, w1, w2, w3):
//       - 0x26554 (128 × 16 B): usada cuando filterType == 0 (24LPF).
//       - 0x26D54 (128 × 16 B): usada cuando filterType != 0 (12LPF, 12BPF, 12HPF).
//     Las columnas w1, w2 y w3 son idénticas bit a bit en ambas tablas; sólo
//     difiere w0 (escalado de salida post-SVF enviado a X:$04E7 vía 0x116B4).
//     En el DSP56362 (P:$0768..$07B7):
//       - w0 -> X:$04E7 (ganancia post-SVF: 2 * X:$04E6 * w0)
//       - w1 -> X:$04DD, X:$04E0 (ganancia de entrada u_i * w1 en cada etapa SVF)
//       - w2 -> X:$04DE, X:$04E1 (realimentación BP con signo: 2*R = 1 - w2, Q_etapa = 1/(1 - w2))
//       - w3 -> X:$04B1 (compensación de frecuencia de corte: g = 2 * w3 * c)
// ============================================================================
inline constexpr uint32_t kRomFilterResW0_24LPF_Q23[128] = {
    0x2A744Eu, 0x2A7404u, 0x2A73CEu, 0x2A73AEu, 0x2A73A3u, 0x2A7668u, 0x2A7EA4u, 0x2A8C3Cu, 0x2A9F20u, 0x2AB741u,
    0x2AD498u, 0x2AF721u, 0x2B1EDFu, 0x2B4BD6u, 0x2B7E10u, 0x2BB59Cu, 0x2BF289u, 0x2C34EBu, 0x2C7CDBu, 0x2CCA71u,
    0x2D1DCAu, 0x2D7706u, 0x2DD645u, 0x2E3BACu, 0x2EA75Eu, 0x2F1985u, 0x2F9247u, 0x3011D0u, 0x30984Au, 0x3125E1u,
    0x31BAC4u, 0x325720u, 0x32FB22u, 0x33A6FAu, 0x345AD7u, 0x3516E6u, 0x35DB57u, 0x36A857u, 0x377E13u, 0x385CB7u,
    0x39446Eu, 0x3A3562u, 0x3B2FBBu, 0x3C339Fu, 0x3D4131u, 0x3E5895u, 0x3F79E9u, 0x40A54Au, 0x41DAD2u, 0x431A98u,
    0x4464AEu, 0x45B924u, 0x471806u, 0x48815Cu, 0x49F52Au, 0x4B736Eu, 0x4CFC24u, 0x4E8F41u, 0x502CB6u, 0x51D470u,
    0x538654u, 0x554245u, 0x57081Du, 0x58D7B4u, 0x5AB0DAu, 0x5C9358u, 0x5E7EF5u, 0x60736Fu, 0x627080u, 0x6475D9u,
    0x668329u, 0x689817u, 0x6AB443u, 0x6CD749u, 0x6F00BEu, 0x713032u, 0x73652Fu, 0x759F3Au, 0x77DDD2u, 0x7A2070u,
    0x7C668Au, 0x7EAF8Fu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
};

inline constexpr uint32_t kRomFilterResW0_12dB_Q23[128] = {
    0x20DA95u, 0x20DA89u, 0x20DA80u, 0x20DA7Bu, 0x20DA79u, 0x20DAEDu, 0x20DC46u, 0x20DE82u, 0x20E1A2u, 0x20E5A8u,
    0x20EA98u, 0x20F07Au, 0x20F755u, 0x20FF35u, 0x210826u, 0x211238u, 0x211D7Au, 0x212A01u, 0x2137E2u, 0x214735u,
    0x215813u, 0x216A9Bu, 0x217EECu, 0x219529u, 0x21AD77u, 0x21C800u, 0x21E4EFu, 0x220476u, 0x2226C7u, 0x224C1Bu,
    0x2274ACu, 0x22A0BCu, 0x22D08Eu, 0x23046Cu, 0x233CA3u, 0x237987u, 0x23BB70u, 0x2402BBu, 0x244FCBu, 0x24A307u,
    0x24FCDFu, 0x255DC6u, 0x25C634u, 0x2636AAu, 0x26AFABu, 0x2731C3u, 0x27BD81u, 0x28537Au, 0x28F44Au, 0x29A090u,
    0x2A58F1u, 0x2B1E14u, 0x2BF0A8u, 0x2CD15Cu, 0x2DC0E4u, 0x2EBFF6u, 0x2FCF49u, 0x30EF97u, 0x322198u, 0x336606u,
    0x34BD98u, 0x362903u, 0x37A8FAu, 0x393E29u, 0x3AE93Au, 0x3CAACDu, 0x3E837Cu, 0x4073D8u, 0x427C67u, 0x449DA4u,
    0x46D7FCu, 0x492BCFu, 0x4B996Cu, 0x4E2111u, 0x50C2EBu, 0x537F12u, 0x56558Au, 0x594640u, 0x5C510Bu, 0x5F75A7u,
    0x62B3B9u, 0x660ACBu, 0x697A4Cu, 0x6D018Eu, 0x709FC8u, 0x745411u, 0x781D67u, 0x7BFAA7u, 0x7FEA91u, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
    0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu, 0x7FFFFFu,
};

inline constexpr uint32_t kRomFilterResW1_InputGainQ23[128] = {
    0x401EFAu, 0x401F6Cu, 0x401FBEu, 0x401FEFu, 0x401FFFu, 0x401BC4u, 0x400F37u, 0x3FFA8Bu, 0x3FDDF5u, 0x3FB9A8u,
    0x3F8DD6u, 0x3F5AB2u, 0x3F206Fu, 0x3EDF3Eu, 0x3E974Fu, 0x3E48D4u, 0x3DF3FEu, 0x3D98FCu, 0x3D37FDu, 0x3CD131u,
    0x3C64C6u, 0x3BF2EBu, 0x3B7BCDu, 0x3AFF9Au, 0x3A7E7Fu, 0x39F8A7u, 0x396E41u, 0x38DF76u, 0x384C72u, 0x37B560u,
    0x371A6Au, 0x367BBBu, 0x35D97Cu, 0x3533D6u, 0x348AF1u, 0x33DEF7u, 0x33300Eu, 0x327E5Eu, 0x31CA0Fu, 0x311346u,
    0x305A2Au, 0x2F9EE0u, 0x2EE18Fu, 0x2E2259u, 0x2D6165u, 0x2C9ED7u, 0x2BDAD0u, 0x2B1576u, 0x2A4EEAu, 0x29874Eu,
    0x28BEC6u, 0x27F571u, 0x272B72u, 0x2660E8u, 0x2595F4u, 0x24CAB6u, 0x23FF4Du, 0x2333D7u, 0x226874u, 0x219D41u,
    0x20D25Bu, 0x2007E1u, 0x1F3DEFu, 0x1E74A0u, 0x1DAC12u, 0x1CE45Fu, 0x1C1DA3u, 0x1B57F8u, 0x1A9378u, 0x19D03Eu,
    0x190E62u, 0x184DFDu, 0x178F28u, 0x16D1FBu, 0x16168Eu, 0x155CF8u, 0x14A54Fu, 0x13EFAAu, 0x133C1Fu, 0x128AC3u,
    0x11DBACu, 0x112EEEu, 0x10849Du, 0x0FDCCDu, 0x0F3792u, 0x0E94FFu, 0x0DF525u, 0x0D5818u, 0x0CBDE8u, 0x0C26A8u,
    0x0B9267u, 0x0B0136u, 0x0A7326u, 0x09E846u, 0x0960A4u, 0x08DC50u, 0x085B58u, 0x07DDC9u, 0x0763B2u, 0x06ED1Eu,
    0x067A1Cu, 0x060AB6u, 0x059EF8u, 0x0536EEu, 0x04D2A3u, 0x047221u, 0x041572u, 0x03BC9Fu, 0x0367B3u, 0x0316B4u,
    0x02C9ADu, 0x0280A4u, 0x023BA2u, 0x01FAACu, 0x01BDCAu, 0x018502u, 0x01505Au, 0x011FD7u, 0x00F37Eu, 0x00CB52u,
    0x00A75Au, 0x008797u, 0x006C0Du, 0x0054BFu, 0x0041B0u, 0x0032E0u, 0x002853u, 0x002208u,
};

inline constexpr int32_t kRomFilterResW2_FeedbackQ23[128] = {
    -4194303, -3145727, -2097151, -1048575, 0,       134780,  268469,  401066,  532571,  662986,  792308,  920539,
    1047679,  1173727,  1298683,  1422548,  1545321, 1667003, 1787593, 1907092, 2025499, 2142814, 2259038, 2374171,
    2488212,  2601161,  2713019,  2823785,  2933460, 3042043, 3149534, 3255934, 3361243, 3465460, 3568585, 3670619,
    3771561,  3871412,  3970171,  4067839,  4164415, 4259900, 4354293, 4447594, 4539804, 4630922, 4720949, 4809885,
    4897728,  4984480,  5070141,  5154710,  5238188, 5320574, 5401868, 5482071, 5561182, 5639202, 5716130, 5791967,
    5866712,  5940366,  6012928,  6084398,  6154777, 6224064, 6292260, 6359364, 6425377, 6490298, 6554128, 6616866,
    6678513,  6739068,  6798531,  6856903,  6914183, 6970372, 7025469, 7079475, 7132389, 7184212, 7234943, 7284582,
    7333130,  7380587,  7426951,  7472225,  7516406, 7559497, 7601495, 7642402, 7682218, 7720942, 7758574, 7795115,
    7830565,  7864923,  7898189,  7930363,  7961447, 7991438, 8020338, 8048147, 8074864, 8100489, 8125023, 8148465,
    8170816,  8192075,  8212243,  8231319,  8249304, 8266197, 8281998, 8296708, 8310327, 8322853, 8334289, 8344632,
    8353885,  8362045,  8369114,  8375092,  8379978, 8383772, 8386475, 8388086,
};

inline constexpr uint32_t kRomFilterResW3_CutoffCompQ23[128] = {
    0x3FFFFFu, 0x41FFFFu, 0x43FFFFu, 0x45FFFFu, 0x47FFFEu, 0x48DB68u, 0x49B520u, 0x4A8D27u, 0x4B637Du, 0x4C3821u,
    0x4D0B15u, 0x4DDC57u, 0x4EABE9u, 0x4F79C9u, 0x5045F8u, 0x511075u, 0x51D942u, 0x52A05Du, 0x5365C8u, 0x542981u,
    0x54EB89u, 0x55ABE0u, 0x566A85u, 0x57277Au, 0x57E2BDu, 0x589C4Fu, 0x595430u, 0x5A0A60u, 0x5ABEDFu, 0x5B71ADu,
    0x5C22C9u, 0x5CD234u, 0x5D7FEFu, 0x5E2BF8u, 0x5ED64Fu, 0x5F7EF6u, 0x6025ECu, 0x60CB30u, 0x616EC3u, 0x6210A5u,
    0x62B0D6u, 0x634F56u, 0x63EC24u, 0x648742u, 0x6520AEu, 0x65B869u, 0x664E73u, 0x66E2CCu, 0x677574u, 0x68066Au,
    0x6895B0u, 0x692344u, 0x69AF27u, 0x6A3959u, 0x6AC1D9u, 0x6B48A9u, 0x6BCDC7u, 0x6C5135u, 0x6CD2F1u, 0x6D52FCu,
    0x6DD156u, 0x6E4DFEu, 0x6EC8F6u, 0x6F423Cu, 0x6FB9D1u, 0x702FB5u, 0x70A3E8u, 0x71166Au, 0x71873Bu, 0x71F65Au,
    0x7263C8u, 0x72CF85u, 0x733991u, 0x73A1ECu, 0x740896u, 0x746D8Eu, 0x74D0D6u, 0x75326Cu, 0x759251u, 0x75F085u,
    0x764D07u, 0x76A7D9u, 0x7700F9u, 0x775869u, 0x77AE27u, 0x780234u, 0x78548Fu, 0x78A53Au, 0x78F434u, 0x79417Cu,
    0x798D13u, 0x79D6F9u, 0x7A1F2Eu, 0x7A65B2u, 0x7AAA84u, 0x7AEDA6u, 0x7B2F16u, 0x7B6ED5u, 0x7BACE3u, 0x7BE940u,
    0x7C23EBu, 0x7C5CE6u, 0x7C942Fu, 0x7CC9C7u, 0x7CFDAEu, 0x7D2FE4u, 0x7D6069u, 0x7D8F3Cu, 0x7DBC5Fu, 0x7DE7D0u,
    0x7E1190u, 0x7E399Fu, 0x7E5FFDu, 0x7E84A9u, 0x7EA7A5u, 0x7EC8EFu, 0x7EE888u, 0x7F0670u, 0x7F22A7u, 0x7F3D2Du,
    0x7F5602u, 0x7F6D25u, 0x7F8297u, 0x7F9658u, 0x7FA868u, 0x7FB8C7u, 0x7FC775u, 0x7FD471u,
};

struct HardwareFilterResonanceCoeffs
{
    float w0;          ///< Escalado post-SVF X:$04E7 (0.3317..1.0 en 24LPF; 0.2567..1.0 en 12dB)
    float w1;          ///< Ganancia de entrada por etapa SVF X:$04DD / X:$04E0 (0.5010..0.00104)
    float w2;          ///< Realimentación BP con signo X:$04DE / X:$04E1 (-0.5000..+0.99994)
    float w3;          ///< Compensación de frecuencia de corte con resonancia X:$04B1 (0.5000..0.9987)
    float dampingR;    ///< Amortiguamiento SVF R = (1 - w2) / 2 (0.7500..0.00003)
    float stageQ;      ///< Factor de calidad por etapa Q = 1 / (2 * R) = 1 / (1 - w2)
};

/**
 * @brief Devuelve los 4 coeficientes normalizados (w0, w1, w2, w3) y el amortiguamiento R
 *        extraídos de las tablas ROM 0x26554 (24LPF) y 0x26D54 (12dB) del Korg MS2000.
 */
inline HardwareFilterResonanceCoeffs getHardwareFilterResonanceCoeffs(float resNorm0to1, bool is24LPF = true) noexcept
{
    const float knob0to127 = std::clamp(resNorm0to1, 0.0f, 1.0f) * 127.0f;
    const int i0 = static_cast<int>(knob0to127);
    const int i1 = std::min(127, i0 + 1);
    const float frac = knob0to127 - static_cast<float>(i0);

    const uint32_t *w0Table = is24LPF ? kRomFilterResW0_24LPF_Q23 : kRomFilterResW0_12dB_Q23;
    const double w0 = (static_cast<double>(w0Table[i0]) +
                       static_cast<double>(frac) * (static_cast<double>(w0Table[i1]) - static_cast<double>(w0Table[i0]))) /
                      kQ23FractionOne;
    const double w1 = (static_cast<double>(kRomFilterResW1_InputGainQ23[i0]) +
                       static_cast<double>(frac) * (static_cast<double>(kRomFilterResW1_InputGainQ23[i1]) -
                                                    static_cast<double>(kRomFilterResW1_InputGainQ23[i0]))) /
                      kQ23FractionOne;
    const double w2 = (static_cast<double>(kRomFilterResW2_FeedbackQ23[i0]) +
                       static_cast<double>(frac) * (static_cast<double>(kRomFilterResW2_FeedbackQ23[i1]) -
                                                    static_cast<double>(kRomFilterResW2_FeedbackQ23[i0]))) /
                      kQ23FractionOne;
    const double w3 = (static_cast<double>(kRomFilterResW3_CutoffCompQ23[i0]) +
                       static_cast<double>(frac) * (static_cast<double>(kRomFilterResW3_CutoffCompQ23[i1]) -
                                                    static_cast<double>(kRomFilterResW3_CutoffCompQ23[i0]))) /
                      kQ23FractionOne;

    const float twoR = std::max(1.0e-5f, static_cast<float>(1.0 - w2));
    return {static_cast<float>(w0),
            static_cast<float>(w1),
            static_cast<float>(w2),
            static_cast<float>(w3),
            0.5f * twoR,
            1.0f / twoR};
}

}  // namespace FirmwareTables
}  // namespace ABDMS2000
