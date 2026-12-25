#pragma once
#include <cstddef>
#include <cstdint>

namespace ABDMS2000
{

struct MS2000HardwareProgramLayout
{
    // ─── Mapa global ─────────────────────────────────────────────────────────
    static constexpr size_t PROGRAM_SIZE = 254;
    static constexpr size_t NAME_OFFSET = 0x00;
    static constexpr size_t NAME_LENGTH = 12;
    static constexpr size_t GLOBAL_FLAGS = 0x10;
    static constexpr size_t SCALE_BYTE = 0x11;
    static constexpr size_t SPLIT_POINT = 0x12;
    static constexpr size_t DELAY_FLAGS = 0x13;
    static constexpr size_t DELAY_TIME = 0x14;
    static constexpr size_t DELAY_DEPTH = 0x15;
    static constexpr size_t DELAY_TYPE = 0x16;
    static constexpr size_t MODFX_SPEED = 0x17;
    static constexpr size_t MODFX_DEPTH = 0x18;
    static constexpr size_t MODFX_TYPE = 0x19;
    static constexpr size_t EQ_HI_FREQ = 0x1A;
    static constexpr size_t EQ_HI_GAIN = 0x1B;
    static constexpr size_t EQ_LO_FREQ = 0x1C;
    static constexpr size_t EQ_LO_GAIN = 0x1D;
    static constexpr size_t ARP_TEMPO_MSB = 0x1E;
    static constexpr size_t ARP_TEMPO_LSB = 0x1F;
    static constexpr size_t ARP_FLAGS = 0x20;
    static constexpr size_t ARP_TYPE_RNG = 0x21;
    static constexpr size_t ARP_GATE = 0x22;
    static constexpr size_t ARP_RES = 0x23;
    static constexpr size_t ARP_SWING = 0x24;

    // Segmentos de timbre
    static constexpr size_t TIMBRE1_START = 0x26;  // 38
    static constexpr size_t TIMBRE2_START = 0x92;  // 146
    static constexpr size_t TIMBRE_SIZE = 108;
    static constexpr size_t TIMBRES_START = TIMBRE1_START;
    static constexpr size_t TIMBRES_SIZE = PROGRAM_SIZE - TIMBRE1_START;  // 216 = 2 × 108

    /** Offsets dentro de un bloque de timbre de 108 B. */
    struct ti
    {
        enum : size_t
        {
            MIDI_CH = 0,
            FLAGS = 1,  // bits 6,7 assign | bit 5 EG2 reset | bit 4 EG1 reset | bit 3 trigger | bits 0,1 priority
            UNISON_DETUNE = 2,
            TUNE = 3,        // +64
            BEND_RANGE = 4,  // +64
            TRANSPOSE = 5,   // +64
            VIBRATO = 6,     // +64
            OSC1_WAVE = 7,
            OSC1_CTRL1 = 8,
            OSC1_CTRL2 = 9,
            OSC1_DWGS = 10,
            OSC2_FLAGS = 12,     // bits 4,5 mod select | bits 0,1 wave
            OSC2_SEMITONE = 13,  // +64
            OSC2_TUNE = 14,      // +64
            PORTAMENTO = 15,     // bits 0..6
            MIX_OSC1 = 16,
            MIX_OSC2 = 17,
            // 18..20 = vocoder: HPF level / gate sense / threshold
            MIX_NOISE = 18,  // en modo synth; en vocoder = HPF level
            FILTER_TYPE = 19,
            CUTOFF = 20,
            RESONANCE = 21,
            FILTER_EG1_INT = 22,   // +64  (en vocoder = filter shift 0..4)
            FILTER_VELO = 23,      // +64
            FILTER_KEYTRACK = 24,  // +64
            AMP_LEVEL = 25,
            AMP_PAN = 26,       // +64 (64 = centro)
            AMP_FLAGS = 27,     // bit 6 amp SW (EG2/Gate) | bit 0 distorsión
            AMP_VELO = 28,      // +64
            AMP_KEYTRACK = 29,  // +64
            EG1_ATTACK = 30,
            EG1_DECAY = 31,
            EG1_SUSTAIN = 32,
            EG1_RELEASE = 33,
            EG2_ATTACK = 34,
            EG2_DECAY = 35,
            EG2_SUSTAIN = 36,
            EG2_RELEASE = 37,
            LFO1_FLAGS = 38,
            LFO1_FREQ = 39,
            LFO1_FLAGS2 = 40,
            LFO2_FLAGS = 41,
            LFO2_FREQ = 42,
            LFO2_FLAGS2 = 43,
            PATCH1 = 44,
            PATCH1_INT = 45,
            PATCH2 = 46,
            PATCH2_INT = 47,
            PATCH3 = 48,
            PATCH3_INT = 49,
            PATCH4 = 50,
            PATCH4_INT = 51,
            SEQ_FLAGS = 52,
            SEQ_FLAGS2 = 53,
            SEQ1_KNOB = 54,
            SEQ1_MOTION = 55,
            SEQ1_STEPS = 56,
            SEQ2_KNOB = 72,
            SEQ2_MOTION = 73,
            SEQ2_STEPS = 74,
            SEQ3_KNOB = 90,
            SEQ3_MOTION = 91,
            SEQ3_STEPS = 92,
            // En modo vocoder: 46..61 = nivel de las 16 bandas; 62..77 = pan (+64)
            VOCODER_BAND_LEVELS = 46,
            VOCODER_BAND_PANS = 62
        };
    };

    /** Voice Mode del programa (byte global 0x10, bits 4,5). */
    enum class VoiceMode : uint8_t
    {
        Single = 0,
        Split = 1,
        Layer = 2,
        Vocoder = 3
    };

};

}  // namespace ABDMS2000
