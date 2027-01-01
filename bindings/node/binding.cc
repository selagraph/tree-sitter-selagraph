#include <napi.h>

typedef struct TSLanguage TSLanguage;

extern "C" TSLanguage *tree_sitter_selagraph();
extern "C" TSLanguage *tree_sitter_selagraph_model();

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports["name"] = Napi::String::New(env, "selagraph");
  auto language = Napi::External<TSLanguage>::New(env, tree_sitter_selagraph());
  exports["language"] = language;

  auto model = Napi::Object::New(env);
  model["name"] = Napi::String::New(env, "selagraph_model");
  auto model_language = Napi::External<TSLanguage>::New(env, tree_sitter_selagraph_model());
  model["language"] = model_language;
  exports["selagraphModel"] = model;

  return exports;
}

NODE_API_MODULE(tree_sitter_selagraph_binding, Init)
