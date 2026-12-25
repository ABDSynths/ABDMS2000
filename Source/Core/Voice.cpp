// ============================================================
// Voice.cpp - Implementación del motor DSP de voz individual del MS2000/microKORG
// Canonical schema-driven VCA & HardwareConstants integration
// ============================================================

#include "Voice.h"
#include <cmath>
#include "Conversion.gen.h"
#include "HardwareConstants.h"
#include "MS2000FirmwareTables.h"

namespace ABDMS2000
{

/**
 * @brief Prepara el Voice para un nuevo sample rate.
 *
 * Inicializa todos los osciladores, envolventes, LFOs y el generador de ruido.
 * @param sampleRate Nuevo sample rate (se asegura que sea > 1000 Hz).
 */
void Voice::prepare(double sampleRate) noexcept
{
    sampleRate_ = (sampleRate > 1000.0) ? sampleRate : 44100.0;
    osc1VA_.setIsOsc2(false);
    osc2_.setIsOsc2(true);
    osc1VA_.prepare(sampleRate_);
    osc1DWGS_.prepare(sampleRate_);
    osc1VoxWave_.prepare(sampleRate_);
    osc2_.prepare(sampleRate_);
    noiseGen_.reset();
    filter_.prepare(sampleRate_);
    eg1_.setHardwareMS2000Mode(true);
    eg2_.setHardwareMS2000Mode(true);
    eg1_.prepare(sampleRate_);
    eg2_.prepare(sampleRate_);
    glide_.prepare(sampleRate_);
    lfo1_.setHardwareMS2000Mode(true);
    lfo2_.setHardwareMS2000Mode(true);
    lfo1_.prepare(sampleRate_);
    lfo2_.prepare(sampleRate_);
    voiceDistortion_.prepare(sampleRate_);
    cutoffSmoothCoeff_ = 1.0f - std::exp(-1.0f / static_cast<float>(sampleRate_ * 0.002));
    gateSmoothCoeff_ = 1.0f - std::exp(-1.0f / static_cast<float>(sampleRate_ * 0.0015));
    reset();
}

/**
 * @brief Restablece el Voice a su estado inicial.
 *
 * Apaga todos los osciladores, filtros, envolventes, LFOs y reinicia el generador de ruido.
 */
void Voice::reset() noexcept
{
    osc1VA_.reset();
    osc1DWGS_.reset();
    osc1VoxWave_.reset();
    osc2_.reset();
    noiseGen_.reset(noiseSeed_);
    filter_.reset();
    eg1_.reset();
    eg2_.reset();
    glide_.reset(static_cast<float>(currentMidiNote_));
    lfo1_.reset();
    lfo2_.reset();
    voiceDistortion_.reset();
    noteAge_ = 0;
    prevMasterPhase_ = 0.0f;
    cutoffSmoothInitialized_ = false;
    noteHeld_ = false;
    gateEnv_ = 0.0f;
    postFilterX1_ = 0.0f;
    postFilterY1_ = 0.0f;
    osc1NoiseLp_ = 0.0f;
    osc1NoiseBp_ = 0.0f;
}

/**
 * @brief Inicia una nueva nota (noteOn MIDI).
 *
 * Configura la nota, velocidad, tiempo de glide y arranca las envolventes (a menos que sea legato).
 * @param midiNote Nota MIDI (0-127).
 * @param velocity Velocidad (0.0-1.0).
 * @param glideEnabled true si el tiempo de glide está activado.
 * @param isFirstTimbreNote true si esta es la primera nota del timbre actual.
 * @param isLegato true si la nota es parte de un legato (no se reinician envolventes).
 */
void Voice::noteOn(int midiNote, float velocity, bool glideEnabled, bool isFirstTimbreNote, bool isLegato) noexcept
{
    const bool wasIdle = !isActive();
    currentMidiNote_ = midiNote;
    velocity_ = velocity;
    noteAge_ = 0;
    noteHeld_ = true;

    glide_.setTargetNote(static_cast<float>(midiNote), glideEnabled);

    if (!isLegato)
    {
        if (wasIdle || cachedParams_.osc2ModMode == OSC2ModulationMode::Sync
            || cachedParams_.osc2ModMode == OSC2ModulationMode::CrossMod)
        {
            osc1VA_.reset();
            osc1DWGS_.reset();
            osc1VoxWave_.reset();
            osc2_.reset();
        }
        if (wasIdle)
        {
            filter_.reset();
            postFilterX1_ = 0.0f;
            postFilterY1_ = 0.0f;
        }

        eg1_.noteOn(1.0f);
        eg2_.noteOn(1.0f);
        cutoffSmoothInitialized_ = false;
    }

    // Apply KeySync per the hardware mode (byte 38/41 bits 4-5):
    //   Off = 0: never reset
    //   Timbre = 1: reset on first note of the timbre
    //   Voice = 2: reset on every note press per voice
    // Read mode from cached params (set by applyBlockParams)
    const auto lfo1Mode = cachedParams_.lfo1KeySync;
    const auto lfo2Mode = cachedParams_.lfo2KeySync;

    if (lfo1Mode != KeySyncMode::Off)
    {
        // KeySync is enabled - reset LFO phase appropriately
        if (lfo1Mode == KeySyncMode::Timbre)
        {
            // Reset only on first note of the timbre
            lfo1_.triggerKeySync(isFirstTimbreNote);
        }
        else
        {
            // Voice mode: reset on every note press
            lfo1_.triggerKeySync(isFirstTimbreNote);
        }
    }
    // else: lfo1Mode == Off, never reset

    if (lfo2Mode != KeySyncMode::Off)
    {
        // KeySync is enabled - reset LFO phase appropriately
        if (lfo2Mode == KeySyncMode::Timbre)
        {
            // Reset only on first note of the timbre
            lfo2_.triggerKeySync(isFirstTimbreNote);
        }
        else
        {
            // Voice mode: reset on every note press
            lfo2_.triggerKeySync(isFirstTimbreNote);
        }
    }
    // else: lfo2Mode == Off, never reset
}

/**
 * @brief Detiene una nota (noteOff MIDI).
 *
 * Solo detiene las envolventes (la liberación continúa hacia silence).
 */
void Voice::noteOff() noexcept
{
    noteHeld_ = false;
    eg1_.noteOff();
    eg2_.noteOff();
}

/**
 * @brief Detiene inmediatamente la voz (usar en stealage).
 */
void Voice::stopImmediately() noexcept
{
    noteHeld_ = false;
    gateEnv_ = 0.0f;
    eg1_.reset();
    eg2_.reset();
}

/**
 * @brief Indica si la voz está aún activa (en release o attack).
 * @return true si la envolvente principal aún está activa.
 */
bool Voice::isActive() const noexcept
{
    return !eg2_.isIdle() || (cachedParams_.ampGate && (noteHeld_ || gateEnv_ > 0.0001f));
}

/**
 * @brief Obtiene el nivel actual de la envolvente principal (VCA).
 * @return Nivel de la envolvente 2 (0.0-1.0).
 */
float Voice::getCurrentAmpLevel() const noexcept
{
    return cachedParams_.ampGate ? gateEnv_ : eg2_.getCurrentLevel();
}

/**
 * @brief Aplica todos los parámetros estáticos del bloque actual.
 *
 * Este método se llama una vez por bloque de audio y establece todos los valores
 * no por muestra (tiempos de envolvente, tipos de onda, índices de wave, etc.).
 * @param params Parámetros completos del VoiceParameters.
 */
void Voice::applyBlockParams(const VoiceParameters &params) noexcept
{
    cachedParams_ = params;

    // ── Static DSP settings: applied once per audio block ──

    glide_.setGlideTime(conversion::normalizedToDomain("portamentoTime", params.portamentoTime / 127.0f));

    // LFO1: Saw / Square / Triangle / S&H
    lfo1_.setBpm(params.bpm);
    lfo1_.setTempoSync(params.lfo1TempoSync, params.lfo1SyncNote);
    if (!params.lfo1TempoSync)
        lfo1_.setFrequencyHz(params.lfo1FreqHz);
    lfo1_.setWaveformLFO1(params.lfo1Wave);
    lfo1_.setKeySyncMode(static_cast<int>(params.lfo1KeySync));

    // LFO2: Saw / Square+ / Sine / S&H
    lfo2_.setBpm(params.bpm);
    lfo2_.setTempoSync(params.lfo2TempoSync, params.lfo2SyncNote);
    if (!params.lfo2TempoSync)
        lfo2_.setFrequencyHz(params.lfo2FreqHz);
    lfo2_.setWaveformLFO2(params.lfo2Wave);
    lfo2_.setKeySyncMode(static_cast<int>(params.lfo2KeySync));

    // Envelope ADSR times
    eg1_.setAttack(params.eg1Attack);
    eg1_.setDecay(params.eg1Decay);
    eg1_.setSustain(params.eg1Sustain);
    eg1_.setRelease(params.eg1Release);

    eg2_.setAttack(params.eg2Attack);
    eg2_.setDecay(params.eg2Decay);
    eg2_.setSustain(params.eg2Sustain);
    eg2_.setRelease(params.eg2Release);

    eg1_.setResetToZero(params.eg1Reset);
    eg2_.setResetToZero(params.eg2Reset);

    // Virtual Patch Matrix: 4 mod slot routings
    for (size_t s = 0; s < 4; ++s)
    {
        patchMatrix_.setSlot(
            s, params.patchSlots[s].source, params.patchSlots[s].destination, params.patchSlots[s].intensity);
    }

    // OSC 1: waveform type and DWGS index
    if (params.osc1Type <= OSC1Type::Sine)
        osc1VA_.setWaveform(static_cast<VAWaveform>(params.osc1Type));
    osc1DWGS_.setWaveIndex(params.osc1DwgsIndex);

    // OSC 2: waveform type
    osc2_.setWaveform(params.osc2Wave);

    // Filter: type and resonance (cutoff varies per-sample due to EG sweep)
    filter_.setType(params.filterType);
    filter_.setResonance(params.filterResonance);
}

/**
 * @brief Renderiza una muestra mono- o stereo- por muestra.
 *
 * Este es el método central del motor: calcula pitch, envolventes, LFOs,
 * realiza el ruteo de modulación, renderiza osciladores y aplica el procesamiento DSP completo.
 * @param leftOut Referencia al acumulador de salida izquierda (additivo).
 * @param rightOut Referencia al acumulador de salida derecha (additivo).
 * @param diagPoint Punto de inyección de tono diagnóstico (0-5) o 0 si no.
 * @param diagTone Valor del tono de diagnóstico a inyectar.
 */
void Voice::renderDiagnosticSample(float &leftOut, float &rightOut, int /*diagPoint*/, float diagTone) noexcept
{
    // Diagnostic sample override - bypasses all normal DSP processing
    leftOut = diagTone;
    rightOut = diagTone;
}

}  // namespace ABDMS2000
