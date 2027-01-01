{
  "targets": [
    {
      "target_name": "tree_sitter_selagraph_binding",
      "dependencies": [
        "<!(node -p \"require('node-addon-api').targets\"):node_addon_api_except"
      ],
      "include_dirs": [
        "src",
        "selagraph-model/src"
      ],
      "sources": [
        "bindings/node/binding.cc",
        "src/parser.c",
        "selagraph-model/src/parser.c"
      ],
      "conditions": [
        [
          "OS!='win'",
          {
            "cflags_c": [
              "-std=c11",
              "-fvisibility=hidden"
            ]
          }
        ],
        [
          "OS=='win'",
          {
            "defines": [
              "NOMINMAX"
            ],
            "msvs_settings": {
              "VCCLCompilerTool": {
                "AdditionalOptions": [
                  "-std:c11"
                ]
              }
            }
          }
        ]
      ]
    }
  ]
}
