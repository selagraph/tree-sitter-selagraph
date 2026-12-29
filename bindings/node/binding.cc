#include <napi.h>

typedef struct TSLanguage TSLanguage;

extern "C" TSLanguage *tree_sitter_selagraph();

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports["name"] = Napi::String::New(env, "selagraph");
  auto language = Napi::External<TSLanguage>::New(env, tree_sitter_selagraph());
  exports["language"] = language;
  return exports;
}

NODE_API_MODULE(tree_sitter_selagraph_binding, Init)
