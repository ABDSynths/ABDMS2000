# ABDMS2000 — Virtual Korg MS2000 & microKORG (con Modo Avanzado)

[![C++20](https://img.shields.io/badge/C%2B%2B-20-blue.svg)](https://isocpp.org/)
[![Zero-JUCE](https://img.shields.io/badge/Wrapper-0%25%20JUCE-green.svg)](https://abdsynths.dev/)
[![WebUI](https://img.shields.io/badge/UI-CHOC%20WebView%20%2F%20HTML%2FCSS%2FJS-brightgreen.svg)]()
[![WASM](https://img.shields.io/badge/WASM-AudioWorklet-purple.svg)]()
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

**ABDMS2000** es un sintetizador virtual analógico híbrido y editor/gestor integral basado en la arquitectura de síntesis del **Korg MS2000** y **microKORG**, incorporando además un **Modo Avanzado (ABD Ultra Engine)**.

---

## 🌟 Características Principales

1. **Arquitectura Tri-Modo conmutable:**
   - **Modo Korg MS2000:** Réplica fiel con panel analógico azul, potenciómetros dedicados, pantalla LCD de 2 líneas (menús oficiales 1A-4D) y Secuenciador de Modulación de 3 pistas × 16 pasos.
   - **Modo microKORG:** Panel retro con matriz gráfica, diales de género musical, perillas de edición dinámica y display LED de 3 dígitos.
   - **Modo Avanzado (ABD Ultra):** Polifonía de hasta 32 voces, Reverb Shimmer, Tape Delay analógico, 4 LFOs, 4 Envolventes DAHDSR y Secuenciador polifónico de 64 pasos.
2. **Motor de Síntesis Fiel al Hardware:**
   - 2 Osciladores (68 ondas en OSC 1 incluyendo las 64 tablas DWGS + 3 en OSC 2 + Noise + Audio In).
   - Ring Modulation, Hard Sync y Cross Mod (FM).
   - Filtro Multimodo (LP24, LP12, BP12, HP12) con modelado no lineal y compensación de ganancia analógica.
   - Distorsión asimétrica post-filtro dependiente del nivel de mezcla.
   - Vocoder de 16 bandas con Formant Shift y HPF Gate (detector de transitorios para consonantes).
3. **Telemetría y Control MIDI / SysEx Bidireccional:**
   - Control en tiempo real del hardware físico vía CCs y NRPNs.
   - Petición y recepción de volcados (*Program Dump* y *All Data Dump*) mediante códec Korg 7-to-8 bits.
   - Pantalla dedicada **SysEx Inspector** con visor/editor Hexadecimal y copiado/pegado.
4. **Gestor Universal de Bancos (ABD Universal Bank Manager):**
   - Sistema de adaptadores de modelo (`ISynthModelContract`) y tokens de diseño CSS.
   - Almacenamiento infinito, búsqueda instantánea, categorización, tags y comparador visual A/B (Diff Viewer).
5. **Teclado Virtual Interactivo (Estilo ABDEep):**
   - Ruedas físicas de Pitch Bend y Mod Wheel.
   - Indicadores LED de transposición de octavas (Apagado / Parpadeo / Fijo).
   - Barra de luces LED con animaciones de cambio de patch (*Sweep Wave*), cambio de banco (*Ripple Pulse*) y pánico (*Flash Cut*).
6. **Multiplataforma (`0 % JUCE`, `ABDShared::PluginWrapper`):**
   - Standalone, `CLAP`, `VST3`, `AUv2` y `VST2` para Windows, macOS y Linux vía `CHOC WebView` (ver estado actualizado en `STATUS.md`).
   - Versión Web PWA compilada a WebAssembly (AudioWorklet) con IndexedDB.
   - Modo Headless / Servidor RPC para Raspberry Pi.

---

## 📁 Arquitectura General del Repositorio

```text
ABDMS2000/
├── CMakeLists.txt                    # Configuración principal de build (0 % JUCE + C++20, ABDShared::PluginWrapper)
├── build.bat                         # Script de compilación Standalone + VST3
├── ROADMAP.md                        # Seguimiento y validación de fases 0 a 9
├── implementation_plan.md            # Especificación técnica exhaustiva
├── DOCS/                             # Especificaciones de ingeniería inversa y SysEx
├── schemas/                          # Contratos JSON canónicos
├── Scripts/                          # Generadores de código y empaquetadores
│
├── Source/
│   ├── Core/                         # Motor de Síntesis y Telemetría RT
│   │   ├── SynthEngine.h / .cpp      # Orquestador del hilo de audio y cadena DSP
│   │   ├── Voice.h / .cpp            # Voz individual analógico-virtual
│   │   ├── VoiceManager.h / .cpp     # Asignador de polifonía (4 voces) y robo inteligente
│   │   ├── VoiceParameters.h         # Estructura POD de parámetros por bloque
│   │   └── AudioThreadSnapshot.h     # Estructura POD Lock-Free para telemetría a 60 FPS
│   │
│   ├── DSP/                          # Algoritmos DSP y Procesamiento de Señal
│   │   ├── Oscillators/              # PolyBLEP (Saw/Pulse/Tri/Sine), DWGS (64 ondas), VoxWave
│   │   ├── Filters/                  # VCF Multimodo (24dB LPF, 12dB LPF/BPF/HPF) ZDF/TPT
│   │   ├── Envelopes/                # Generadores ADSR exponenciales analógicos
│   │   ├── LFO/                      # LFOs 1 & 2 sincronizados por fase métrica al DAW
│   │   ├── Modulation/               # Virtual Patch (4 slots), ModSequencer (3x16), Arp, Portamento
│   │   ├── FX/                       # ModFX (Chorus/Ensemble/Phaser), DelayFX, Equalizer
│   │   └── Vocoder/                  # Vocoder 16 bandas unrolled, Follower y Bus HPF Sibilancia
│   │
│   ├── MIDI/                         # Telemetría MIDI y Sistema Exclusivo (SysEx)
│   │   ├── MIDIMap.h / .cpp          # Tabla de 74 Control Changes canónicos
│   │   ├── NRPNParser.h / .cpp       # Intérprete y serializador de parámetros de 14 bits
│   │   ├── MIDITelemetryManager.h    # Filtro anti-eco y gestor bidireccional MIDI
│   │   ├── SysExCodec.h / .cpp       # Algoritmo de empaquetado/desempaquetado 7 <-> 8 bits
│   │   ├── MS2000ProgramData.h       # Mapa binario estructurado de 256 bytes de memoria
│   │   ├── SysExManager.h / .cpp     # Gestor de volcados (.syx / .mid), banco 128 programas
│   │   └── MS2000SysExExporter.h     # Exportador de archivos .syx para hardware físico
│   │
│   ├── State/                        # Estado, Parches y Presets
│   │   ├── ParameterRegistry.gen.h   # Registro canónico CDD generado automáticamente
│   │   ├── MS2000PatchBuilder.h      # Inicializador "Init Synth" y Randomizador Acotado
│   │   ├── MS2000FactoryBank.h       # Banco de presets de fábrica grabado en binario
│   │   └── LCDMenuFormatter.h        # Motor de texto para pantalla LCD 16x2
│   │
│   ├── Plugin/                       # Wrappers de Plugin (0 % JUCE vía ABDShared::PluginWrapper)
│   │   ├── ABDMS2000PluginAdapter.h / .cpp         # Adaptador de audio/parámetros para el wrapper
│   │   ├── ABDMS2000PluginAdapter_Events.cpp       # Enrutado MIDI / SysEx / estado DAW
│   │   └── HostModelId.gen.h                       # Identificador canónico de modelo/producto
│   │
│   └── Tests/                        # Pruebas Unitarias de Rendimiento y Paridad
│       └── DSPCoreTests.cpp          # Suite de verificación DSP, MIDI y códec SysEx
│
├── WebUI/                            # Interfaz de Usuario Gráfica (HTML5, CSS3, JS)
│   ├── index.html                    # Layout principal y modales
│   ├── src/                          # Módulos JS (app.js, bridge.js, panel*.js, bankManager.js)
│   └── styles/                       # CSS Tokens y temas (themes.css, main.css)
│
└── wasm/                             # Pipeline de compilación WebAssembly (AudioWorklet)
```

---

## 🛠️ Firmas Técnicas y Contratos de Métodos Clave

### 1. Sistema de Control de Voces y Afinación
* **`VoiceManager::noteOn(int midiNote, float velocity)`**:
  Registra eventos de nota presionada. En modo `Mono/Unison`, implementa prioridad de última nota. En modo `Poly`, administra la asignación a las 4 voces analógico-virtuales con algoritmo de ladrón de voces estricto (*Priority 1: Release más tenue; Priority 2: FIFO en Sustain; Priority 3: Re-trigger de misma nota sin clics*).
* **`PortamentoGlide::process(double targetFreq) -> double`**:
  Implementa el *Slew Limiter* exponencial muestra a muestra con coeficiente $\alpha = \exp(-1.0 / (T \times f_s))$. Si `noteCounter == 1`, salta de frecuencia instantáneamente para ejecutar *Fingered/Legato Glide*.

---

### 2. Motor DSP del Vocoder Polifónico Multimodo
* **`Vocoder16Band::process(float modSample, float carrierSample, float& outLeft, float& outRight)`**:
  Ejecuta la modulación cruzada de las 16 bandas fijas mediante **Loop Unrolling** total sin condiciones de salto (*zero branch overhead*). Procesa el bus paralelo de sibilancia a $8.0\text{ kHz}$ con inyección de ruido blanco o bypass de audio de entrada según `hpfGate`.

---

### 3. Matriz de Modulación Virtual (*Virtual Patch*)
* **`ModMatrix::process(size_t slotIndex, float sourceValue) -> float`**:
  Calcula el aporte de modulación de los 4 *slots* asignables:
  * `VCF Cutoff`: Escala de 5 Octavas exponenciales.
  * `Pitch / OSC2 Tune`: Escala rígida de $\pm 24$ semitonos (2 octavas).

---

### 4. Conectividad Externa y Serialización (SysEx / Persistencia)
* **`SysExCodec::unpack7to8(...)` & `SysExCodec::pack8to7(...)`**:
  Codificación/decodificación sin pérdidas de bloques de 7 bytes de 8 bits a 8 bytes de 7 bits con recolección de MSB.
* **`ABDMS2000PluginAdapter` + `FlatParamStore`**:
  Serialización de estado CDD v2.0 y parches en memoria sin dependencias JUCE, con guardado/restauración de sesiones en el DAW (`currentProgramIndex`, `currentProgramName` de 12 caracteres) y suavizado por bloque.

---

### 5. Generador de Presets y Parches en Memoria
* **`MS2000FactoryBank` / `MS2000ProgramData`**:
  Gestión binaria y parametrización de programas sin dependencias JUCE, manteniendo presencia en osciladores, filtro en zona dulce y acoplamiento dinámico de envolventes.

---

## 🚦 Protocolo de Integración Continua y Buenas Prácticas

1. **Protección Real-Time en Audio Thread**: Prohibida la asignación dinámica de memoria (`new`/`malloc`), redimensionamiento de contenedores o llamadas bloqueantes en `processBlock` y métodos de audio DSP.
2. **Compilación en Release para Profiling**: Para medir el rendimiento real de los LFOs sincronizados y las cadenas del vocoder, compilar en modo **Release** (`-O3` / `/O2`) aprovechando vectorización SIMD / AVX.
3. **Desacoplo de Interfaz WebUI**: Interfaz desacoplada en HTML5/CSS3/ES Modules servida sobre WebView2/WKWebView con telemetría lock-free vía `ABDShared::PluginWrapper`.

---

## 🛠️ Compilación

### Requisitos
- **Windows:** Visual Studio 2022 (MSVC C++20) o Clang + CMake 3.22+
- **Node.js:** v18+ (para generadores y tests de UI)
- **Emscripten SDK:** (opcional, para compilar la versión WASM)

### Construcción
```bash
# Compilación completa (Genera Standalone y VST3 en build/)
build.bat
```

---

*Desarrollado por ajabadia — Suite de Sintetizadores ABD.*

