; Selagraph model locals: classes, enums, functions, parameters and members
; declare names in their block; type references refer to them.
(class_declaration name: (identifier) @local.definition.type)
(enum_declaration name: (identifier) @local.definition.type)
(mapping_declaration name: (identifier) @local.definition.type)
(profile_declaration name: (identifier) @local.definition)
(region_declaration name: (identifier) @local.definition)
(projection_declaration name: (identifier) @local.definition)
(surface_declaration name: (identifier) @local.definition)
(function_declaration name: (identifier) @local.definition.function)
(view_declaration name: (identifier) @local.definition)
(value_declaration name: (identifier) @local.definition)
(enum_member name: (identifier) @local.definition)
(parameter name: (identifier) @local.definition)
(attribute_declaration name: (identifier) @local.definition)
(instance_declaration name: (identifier) @local.definition)

(type_ref name: (identifier) @local.reference)
(class_declaration superclass: (type_ref name: (identifier) @local.reference))
(instance_declaration superclass: (type_ref name: (identifier) @local.reference))

(class_declaration) @local.scope
(enum_declaration) @local.scope
(profile_declaration) @local.scope
(region_declaration) @local.scope
(block) @local.scope
