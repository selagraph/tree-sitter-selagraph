/**
 * Tree-sitter grammar for the Selagraph model language: `.selm` Selagraph
 * model files and `.lml` LutaML model schemas (Selagraph Extension 1 and
 * G3, "Authoring a model in LML").
 *
 * The model language is LutaML LML plus the Selagraph document profile:
 * declarations (`lml "1.0"`, `namespace`, `models`, `class`, `enum`,
 * `mapping`, `attribute`), the document profile (`profile`, `region`,
 * `projection`, `surface`, `fn`, `template`, `view`, `shorthand`, `config`,
 * `meta`), `///` documentation comments and `@since` / `@deprecated`
 * annotations.
 */

const IDENTIFIER =
  /[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*(?:\.[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*)*/;

module.exports = grammar({
  name: 'selagraph_model',

  word: $ => $.identifier,

  extras: $ => [/[ \t]/, /\r?\n/],

  conflicts: $ => [
    [$.namespace_declaration],
    [$.declaration],
    [$.definition, $.keyword],
    [$.attribute_declaration],
    [$.annotation],
  ],

  rules: {
    source_file: $ => repeat($._statement),

    _statement: $ => choice(
      $.comment,
      $.doc_comment,
      $.annotation,
      $.lml_prologue,
      $.namespace_declaration,
      $.models_declaration,
      $.class_declaration,
      $.enum_declaration,
      $.mapping_declaration,
      $.mapping_line,
      $.profile_declaration,
      $.region_declaration,
      $.projection_declaration,
      $.surface_declaration,
      $.function_declaration,
      $.view_declaration,
      $.value_declaration,
      $.shorthand_declaration,
      $.instance_declaration,
      $.include_statement,
      $.attribute_declaration,
      $.definition,
      $.named_block,
      $.declaration,
      $.call,
    ),

    block: $ => seq(
      '{',
      repeat(choice($._block_item, ',')),
      '}',
    ),

    _block_item: $ => choice(
      $._statement,
      $.enum_member,
    ),

    // `config { … }`, `meta { … }`, `values { … }`: a keyword-headed block
    // that carries no dedicated declaration form of its own.
    named_block: $ => seq(
      field('name', $.identifier),
      $.block,
    ),

    // ---- comments and annotations -----------------------------------------

    doc_comment: $ => token(prec(1, seq('///', /[^\r\n]*/))),
    comment: $ => seq('//', /[^\r\n]*/),

    annotation: $ => seq(
      field('name', $.annotation_name),
      ':',
      field('value', $.expression),
      optional(seq(',', $.annotation_entry)),
    ),
    annotation_entry: $ => seq(
      field('key', $._name),
      ':',
      field('value', $.expression),
    ),
    annotation_name: $ => token(seq('@', /[A-Za-z_][A-Za-z0-9_-]*/)),

    // ---- model prologue and namespace -------------------------------------

    lml_prologue: $ => seq('lml', field('version', $.string)),

    namespace_declaration: $ => seq(
      'namespace',
      field('name', $._name),
      choice(
        $.namespace_block,
        repeat1($.namespace_property),
      ),
    ),
    namespace_block: $ => seq(
      '{',
      repeat($.namespace_property),
      '}',
    ),
    namespace_property: $ => seq(
      choice('prefix', 'uri', 'iri'),
      field('value', choice($.string, $._name)),
    ),

    // ---- models, classes, enums and mappings ------------------------------

    models_declaration: $ => seq(
      choice('models', 'model'),
      field('name', $._name),
      optional($.block),
    ),

    class_declaration: $ => seq(
      repeat($.modifier),
      'class',
      field('name', $._name),
      optional(seq('<', field('superclass', $.type_ref))),
      optional($.block),
    ),
    modifier: $ => choice(
      'abstract',
      'interface',
      'public',
      'private',
      'protected',
    ),

    enum_declaration: $ => seq(
      'enum',
      field('name', $._name),
      optional($.block),
    ),

    value_declaration: $ => seq(
      'value',
      field('name', choice($.string, $._name)),
      optional($.block),
    ),

    enum_member: $ => field('name', choice($.string, $.identifier)),

    mapping_declaration: $ => seq(
      'mapping',
      field('name', $._name),
      optional(field('format', $._name)),
      $.block,
    ),
    mapping_line: $ => seq(
      'map',
      field('wire', choice($.string, $._name)),
      optional(','),
      'to',
      ':',
      field('target', choice($.string, $._name)),
    ),

    // ---- document profile --------------------------------------------------

    profile_declaration: $ => seq(
      'profile',
      field('name', $._name),
      $.block,
    ),
    region_declaration: $ => seq(
      'region',
      field('name', $._name),
      $.block,
    ),
    projection_declaration: $ => seq(
      'projection',
      field('name', $._name),
      $.block,
    ),
    surface_declaration: $ => seq(
      'surface',
      field('name', $._name),
      $.block,
    ),
    view_declaration: $ => seq(
      'view',
      field('name', $._name),
      $.block,
    ),
    function_declaration: $ => seq(
      choice('fn', 'template'),
      field('name', $._name),
      optional($.parameter_list),
      optional(seq('->', field('return_type', $.type_ref))),
      optional($.block),
    ),
    parameter_list: $ => seq(
      '(',
      optional(seq($.parameter, repeat(seq(',', $.parameter)))),
      ')',
    ),
    parameter: $ => seq(
      field('name', $._name),
      optional(seq(':', field('type', $.type_ref))),
      optional(seq('=', field('default', $.expression))),
    ),

    // ---- attributes, declarations and values -------------------------------

    attribute_declaration: $ => seq(
      'attribute',
      field('name', choice($._name, $.string)),
      optional(seq(',', field('type', $.type_ref))),
      optional($.attribute_body),
    ),
    attribute_body: $ => seq(
      '{',
      repeat(choice(
        $.definition,
        $.attribute_option,
        $.comment,
        $.doc_comment,
        ',',
      )),
      '}',
    ),
    attribute_option: $ => seq(
      field('key', $._name),
      optional(choice(':', '=')),
      field('value', $._value),
    ),

    declaration: $ => seq(
      optional($.visibility),
      field('key', choice($._name, $.string)),
      choice(':', '='),
      field('value', $.expression),
      optional($.attribute_body),
      repeat($.line_option),
    ),
    visibility: $ => token(choice('+', '-', '#', '~')),
    line_option: $ => seq(
      choice('pattern', 'default', 'derive', 'cardinality'),
      choice(':', '='),
      field('value', $.expression),
    ),

    definition: $ => seq(
      'definition',
      choice(
        field('content', $.string),
        $.definition_block,
      ),
    ),
    definition_block: $ => seq(
      '{',
      optional(field('content', $.definition_content)),
      '}',
    ),
    definition_content: $ => token(/[^}]+/),

    instance_declaration: $ => seq(
      'instance',
      field('name', choice($.string, $._name)),
      optional(seq('<', field('superclass', $.type_ref))),
      choice(
        seq(':', field('value', $.expression)),
        seq(optional(field('type', $.type_ref)), $.block),
      ),
    ),

    shorthand_declaration: $ => seq(
      'shorthand',
      field('name', $._name),
      ':',
      field('value', $.string),
    ),

    include_statement: $ => seq(
      choice('include', 'require', 'import'),
      choice($.string, $._name),
    ),

    // ---- types and expressions ---------------------------------------------

    type_ref: $ => seq(
      optional(field('stereotype', $.stereotype)),
      field('name', $._name),
      optional(field('cardinality', $.cardinality)),
    ),
    stereotype: $ => token(/<<[A-Za-z0-9_\/-]+>>/),
    cardinality: $ => token(choice(/\[[^\]\r\n]+\]\+?/, /\?/)),

    expression: $ => choice(
      $.binary_expression,
      $._value,
    ),
    binary_expression: $ => prec.left(seq(
      field('left', $.expression),
      field('operator', $.operator),
      field('right', $.expression),
    )),
    operator: $ => token(choice(
      '+', '-', '*', '/', '^',
      '==', '!=', '<=', '>=', '<', '>', '~=',
      '|>', '??', '->',
      'and', 'or', 'not', 'mod', 'in',
    )),

    _value: $ => choice(
      $.string,
      $.number,
      $.boolean,
      $.nil_literal,
      $.ellipsis,
      $.type_ref,
      $.list,
      $.map_block,
      $.call,
      $.reference_call,
    ),

    call: $ => seq(
      field('function', $._name),
      '(',
      optional(seq($.argument, repeat(seq(',', $.argument)))),
      ')',
    ),
    argument: $ => choice(
      seq(field('key', $._name), ':', field('value', $.expression)),
      $.expression,
    ),
    reference_call: $ => seq(
      choice('ref', 'reference'),
      ':',
      '(',
      field('target', $._name),
      ')',
    ),

    list: $ => seq(
      '[',
      repeat(choice($.expression, ',')),
      ']',
    ),
    map_block: $ => $.block,

    // ---- lexical atoms ------------------------------------------------------

    string: $ => choice(
      /"(?:[^"\\\r\n]|\\.)*"/,
      /'(?:[^'\\\r\n]|\\.)*'/,
    ),
    number: $ => /-?[0-9]+(\.[0-9]+)?/,
    boolean: $ => choice('true', 'false'),
    nil_literal: $ => choice('nil', 'null'),
    ellipsis: $ => '...',

    identifier: $ => IDENTIFIER,
    keyword: $ => choice(
      'lml',
      'namespace',
      'prefix',
      'uri',
      'iri',
      'models',
      'model',
      'class',
      'abstract',
      'interface',
      'public',
      'private',
      'protected',
      'enum',
      'value',
      'mapping',
      'map',
      'to',
      'profile',
      'region',
      'projection',
      'surface',
      'fn',
      'template',
      'view',
      'attribute',
      'definition',
      'instance',
      'include',
      'require',
      'import',
      'pattern',
      'default',
      'shorthand',
      'derive',
      'cardinality',
    ),

    // A keyword where a name, key or type name is expected.
    _name: $ => choice(
      $.identifier,
      alias($.keyword, $.identifier),
    ),
  },
});
