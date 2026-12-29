; Selagraph code fences: inject the fence language into its content.
((code_fence
  language: (name) @injection.language
  content: (code_block_content) @injection.content))
