/// Application configuration constants
///
/// Centralized definitions for default models and settings.
/// Used across database initialization, import, and retranscription.

/// Default Whisper model for transcription when no preference is configured.
/// This is the recommended balance of accuracy and speed.
pub const DEFAULT_WHISPER_MODEL: &str = "large-v3-turbo";

/// Default Parakeet model for transcription when no preference is configured.
/// This is the quantized version optimized for speed.
pub const DEFAULT_PARAKEET_MODEL: &str = "parakeet-tdt-0.6b-v3-int8";

/// Whisper model catalog with metadata for all supported models.
/// Used by both WhisperEngine::discover_models() and discover_models_standalone().
///
/// Format: (name, filename, size_mb, accuracy, speed, description)
pub const WHISPER_MODEL_CATALOG: &[(&str, &str, u32, &str, &str, &str)] = &[
    // Standard f16 models (full precision)
    ("tiny", "ggml-tiny.bin", 74, "Decent", "Very Fast", "处理速度最快，适用于实时转写"),
    ("base", "ggml-base.bin", 142, "Good", "Fast", "兼顾转写速度与准确率"),
    ("small", "ggml-small.bin", 466, "Good", "Medium", "准确率较高，速度适中"),
    ("medium", "ggml-medium.bin", 1463, "High", "Slow", "准确率高，适合专业用途"),
    ("large-v3-turbo", "ggml-large-v3-turbo.bin", 1549, "High", "Medium", "兼顾高准确率和较快的处理速度"),
    ("large-v3", "ggml-large-v3.bin", 2951, "High", "Slow", "准确率最高的大型模型"),

    // Q5_1 quantized models (balanced speed/accuracy, slightly better quality than Q5_0)
    ("tiny-q5_1", "ggml-tiny-q5_1.bin", 31, "Decent", "Very Fast", "Tiny 量化版，处理速度约提升 50%"),
    ("base-q5_1", "ggml-base-q5_1.bin", 57, "Good", "Fast", "Base 量化版，兼顾速度与准确率"),
    ("small-q5_1", "ggml-small-q5_1.bin", 181, "Good", "Fast", "Small 量化版，速度快于 F16 版本"),

    // Q5_0 quantized models (balanced speed/accuracy)
    ("medium-q5_0", "ggml-medium-q5_0.bin", 514, "High", "Medium", "Medium 量化版，适用于专业转写"),
    ("large-v3-turbo-q5_0", "ggml-large-v3-turbo-q5_0.bin", 547, "High", "Medium", "Large 量化版，兼顾速度与准确率"),
    ("large-v3-q5_0", "ggml-large-v3-q5_0.bin", 1031, "High", "Slow", "Large 量化版，转写准确率高"),
];
