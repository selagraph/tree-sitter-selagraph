#include <napi.h>

typedef struct TSLanguage TSLanguage;

extern "C" TSLanguage *tree_sitter_selagraph();
extern "C" TSLanguage *tree_sitter_selagraph_model();

// "tree-sitter", "language" hashed with BLAKE2 — the type tag
// node-tree-sitter 0.25+ checks on the language External.
const napi_type_tag LANGUAGE_TYPE_TAG = {
    0x8AF2E5212AD58ABF, 0xD5006CAD83ABBA16
};

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports["name"] = Napi::String::New(env, "selagraph");
  auto language = Napi::External<TSLanguage>::New(env, tree_sitter_selagraph());
  language.TypeTag(&LANGUAGE_TYPE_TAG);
  exports["language"] = language;

  auto model = Napi::Object::New(env);
  model["name"] = Napi::String::New(env, "selagraph_model");
  auto model_language = Napi::External<TSLanguage>::New(env, tree_sitter_selagraph_model());
  model_language.TypeTag(&LANGUAGE_TYPE_TAG);
  model["language"] = model_language;
  exports["selagraphModel"] = model;

  return exports;
}

NODE_API_MODULE(tree_sitter_selagraph_binding, Init)
