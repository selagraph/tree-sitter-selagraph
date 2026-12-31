; Selagraph locals: templates name a callable definition; anchors name a
; document node.
(template_head name: (name) @local.definition)
(fn_head name: (name) @local.definition)
(rule_head name: (name) @local.definition)
(anchor id: (name) @local.definition)
(group_block head: (group_head (template_head name: (name) @_template))) @local.scope
