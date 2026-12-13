#pragma once
namespace beacon {
struct Store { const char* key; const char* label; char prefix; };
constexpr Store origin{"store1-origin", "The Origin", 'H'};
constexpr const char* cityLabel = "City (glove update pending)";
constexpr const char* badlandLabel = "Badland (glove update pending)";
}
