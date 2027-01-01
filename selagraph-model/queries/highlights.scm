; Selagraph model language (.selm, .lml) highlight queries.

; Comments and documentation comments
(comment) @comment
(doc_comment) @comment.documentation

; Keywords
[
  "lml" "namespace" "prefix" "uri" "iri"
  "models" "model"
  "class" "abstract" "interface" "public" "private" "protected"
  "enum" "value"
  "mapping" "map" "to"
  "profile" "region" "projection" "surface"
  "fn" "template" "view"
  "attribute" "definition" "instance"
  "include" "require" "import"
  "pattern" "default" "derive" "cardinality"
  "ref" "reference"
] @keyword

(modifier) @keyword
(named_block name: (identifier) @keyword)

; Annotations (@since, @deprecated)
(annotation name: (annotation_name) @attribute)
(annotation_entry key: (identifier) @property)

; Namespace, models and profiles
(namespace_declaration name: (identifier) @namespace)
(namespace_property value: (identifier) @namespace)
(models_declaration name: (identifier) @namespace)
(profile_declaration name: (identifier) @namespace)
(region_declaration name: (identifier) @label)
(projection_declaration name: (identifier) @type)
(surface_declaration name: (identifier) @type)
(view_declaration name: (identifier) @type)

; Declarations
(class_declaration name: (identifier) @type)
(enum_declaration name: (identifier) @type)
(mapping_declaration name: (identifier) @type)
(mapping_declaration format: (identifier) @type)
(function_declaration name: (identifier) @function)
(instance_declaration name: (identifier) @variable)
(value_declaration name: (identifier) @constant)
(enum_member name: (identifier) @constant)

; Slots, attributes and mapping entries
(attribute_declaration name: (identifier) @property)
(attribute_declaration name: (string) @property)
(attribute_option key: (identifier) @property)
(declaration key: (identifier) @property)
(declaration key: (string) @property)
(mapping_line wire: (identifier) @property)
(mapping_line wire: (string) @string)
(mapping_line target: (identifier) @property)
(mapping_line target: (string) @string)
(argument key: (identifier) @property)

; Types
(type_ref name: (identifier) @type)
((type_ref name: (identifier) @type.builtin)
 (#any-of? @type.builtin
   "string" "boolean" "integer" "number" "date" "quantity" "content" "any" "uri"))
(stereotype) @attribute
(cardinality) @number
(visibility) @operator

; Parameters and calls
(parameter name: (identifier) @variable.parameter)
(call function: (identifier) @function)
(reference_call target: (identifier) @type)

; Values and operators
(string) @string
(number) @number
(boolean) @boolean
(nil_literal) @constant.builtin
(ellipsis) @constant.builtin
(operator) @operator
["->"] @operator

; Definitions
(definition_block (definition_content) @markup.raw.block)
(definition content: (string) @string)

; Punctuation
["(" ")" "[" "]" "{" "}"] @punctuation.bracket
["," ":" "="] @punctuation.delimiter
