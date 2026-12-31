/**
 * Tree-sitter grammar for Selagraph syntax v2 (Core I, edition 5).
 *
 * The grammar is line oriented, like the language: every line-level
 * construct consumes its own line ending, so the block layer is a sequence
 * of lines and a typed block `{` … `}` is a statement followed by a body and
 * a closing brace. The inline layer (inline constructs `{ type: … | … }`,
 * interpolations `{ expr }` and prose) is parsed inside a line.
 */

const NAME = /[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*(\.[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*)*/;

// A word that is not a letter or digit word: em dashes, punctuation runs,
// CJK punctuation and symbols. Letters and digits are covered by `name`,
// `number`, `string`, `reference` and the operator tokens.
const WORD = /[^\s{}\[\]()"'`~*#|,.:;=<>+\-?!\\\p{L}0-9]+/;

// Expression operators and inline punctuation.
const PUNCT = /[.,:;=+\-*\/<>?!\\^~\[\]()`|]/;

module.exports = grammar({
  name: 'selagraph',

  word: $ => $.name,

  extras: $ => [/[ \t]/],

  conflicts: $ => [
    [$.quantity, $._inline_piece],
    [$.quantity, $._interp_token],
    [$.quantity, $.primary_expression],
    [$.component_head, $._inline_piece],
    [$.quantity, $._inline_value_atom],
    [$.for_head, $.keyword],
    [$.template_head, $.keyword],
    [$.fn_head, $.keyword],
    [$.rule_head, $.keyword],
    [$.view_head, $.keyword],
    [$.repeat_head, $.keyword],
    [$.else_head, $.keyword],
    [$.parameter, $.primary_expression],
    [$.statement, $.keyword],
    [$.keyword, $.inline_construct],
    [$._block_primary, $._inline_piece],
    [$.if_head, $.keyword, $.if_expression],
    [$.keyword, $.match_expression],
  ],

  rules: {
    source_file: $ => repeat(choice($._eol, $._block)),

    _block: $ => choice(
      $.comment,
      $.heading,
      $.bad_heading,
      $.document_title,
      $.anchor,
      $.code_fence,
      $.table_row,
      $.list_item,
      $.statement,
      $.declaration,
      $.group_block,
      $.typed_block,
      $.expression_block,
      $.paragraph,
    ),

    _eol: $ => /\r?\n/,

    comment: $ => seq('//', /[^\n\r]*/, $._eol),

    // ---- lexical atoms -----------------------------------------------------

    name: $ => NAME,
    word: $ => WORD,
    punctuation: $ => PUNCT,

    string: $ => /"([^"\\\n\r]|\\.)*"/,
    raw_string: $ => /r"[^"\n\r]*"/,
    // A backslash makes the following character literal text.
    escape: $ => /\\[^\n\r]/,

    number: $ => /-?[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?/,
    date: $ => /[0-9]{4}-[0-9]{2}-[0-9]{2}/,
    quantity: $ => prec.dynamic(1, seq(
      field('value', $.number),
      optional(seq('±', field('uncertainty', $.number))),
      field('unit', choice($.name, $.word)),
    )),
    boolean: $ => choice('true', 'false'),
    nil: $ => 'nil',
    reference: $ => /#[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*(\.[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*)*(#[A-Za-z_\p{L}][A-Za-z0-9_\-\p{L}]*)?/,

    list_literal: $ => seq(
      '[',
      repeat($._eol),
      optional(seq(
        $.expression,
        repeat(seq(',', repeat($._eol), $.expression)),
        repeat($._eol),
      )),
      ']',
    ),

    map_literal: $ => seq(
      '{',
      optional($.inline_entries),
      '}',
    ),

    block_argument: $ => seq(
      '{',
      repeat1($._interp_piece),
      '}',
    ),

    inline_entries: $ => seq($.inline_entry, repeat(seq(',', $.inline_entry))),

    inline_entry: $ => seq(
      field('key', $._key_name),
      ':',
      field('value', $._inline_value),
    ),

    _inline_value: $ => repeat1($._inline_value_atom),

    _inline_value_atom: $ => choice(
      $.string,
      $.raw_string,
      $.quantity,
      $.number,
      $.boolean,
      $.nil,
      $.reference,
      $.keyword,
      $.name,
      $.word,
      $.list_literal,
      $.map_literal,
    ),

    // ---- headings and the document title -----------------------------------

    heading: $ => seq(
      field('depth', /~{2,6}/),
      optional(field('title', $.title)),
      $._eol,
    ),

    bad_heading: $ => seq(
      field('depth', /~{7,}/),
      optional(field('title', $.title)),
      $._eol,
    ),

    title: $ => repeat1(choice(
      $.inline_construct,
      $.interpolation,
      $.escape,
      $.string,
      $.keyword,
      $.name,
      $.word,
      $.punctuation,
    )),

    _doc_title_marker: $ => token(seq('=', /[ \t]+/)),
    document_title: $ => seq(
      $._doc_title_marker,
      optional(field('title', $.title)),
      $._eol,
    ),

    // ---- anchors -----------------------------------------------------------

    anchor: $ => seq('[[', field('id', $.name), ']]', $._eol),

    // ---- code fences -------------------------------------------------------

    code_fence: $ => seq(
      '```',
      optional(field('language', $.name)),
      $._eol,
      optional(field('content', $.code_block_content)),
      '```',
      $._eol,
    ),

    code_block_content: $ => repeat1(choice($.code_line, $._eol)),

    code_line: $ => /[^`\n\r][^\n\r]*/,

    // ---- tables and lists --------------------------------------------------

    table_row: $ => seq(
      '|',
      repeat(choice($.table_cell, '|')),
      $._eol,
    ),

    // A cell ends at an unescaped bar; `\|` is a literal bar in the cell.
    table_cell: $ => /(?:[^|\\\n\r]|\\.)+/,

    _list_marker: $ => token(/(\*|-|[0-9]+\.)[ \t]+/),
    list_item: $ => seq(
      field('marker', $._list_marker),
      field('content', repeat($._inline_piece)),
      $._eol,
    ),

    // ---- statements --------------------------------------------------------

    statement: $ => prec.dynamic(1, seq(
      choice(
        seq('use', field('module', $.name), optional(seq('from', field('path', $.string)))),
        seq('include', field('path', $.string), optional(seq('as', field('alias', $.name)))),
        seq(
          'data',
          field('name', $.name),
          'from',
          field('path', $.string),
          optional(seq('as', field('alias', $.name))),
        ),
        seq('let', field('name', $.name), '=', field('value', $.expression)),
        seq('assert', field('condition', $.expression)),
      ),
      $._eol,
    )),

    // ---- declarations and blocks -------------------------------------------

    declaration: $ => prec(1, choice(
      seq(
        field('key', $._key_name),
        ':',
        field('value', choice($.map_block, $.text_block)),
      ),
      seq(
        field('key', $._key_name),
        ':',
        field('value', optional($._line_value)),
        $._eol,
      ),
    )),

    _key_name: $ => choice($.name, alias($.keyword, $.name)),

    _line_value: $ => choice(
      $.expression_value,
      $.list_literal,
      $.map_literal,
      $.phrase,
    ),

    expression_value: $ => seq('=', field('expression', $.expression)),

    map_block: $ => seq(
      '{',
      $._eol,
      repeat(choice($._eol, $._block)),
      '}',
      $._eol,
    ),

    text_block: $ => seq(
      '|',
      $._eol,
      repeat(seq($.text_block_line, $._eol)),
    ),

    text_block_line: $ => /[ \t]+[^\n\r]+/,

    // A component or control-flow block: `collection {` … `}`, or a
    // one-line group `designation { text: paddy, locale: "en" }`.
    group_block: $ => prec.dynamic(1, seq(
      field('head', $.group_head),
      '{',
      choice(
        seq(optional($.inline_entries), '}', $._eol),
        seq($._eol, repeat(choice($._eol, $._block)), '}', $._eol),
      ),
    )),

    group_head: $ => prec(2, choice(
      $.template_head,
      $.view_head,
      $.fn_head,
      $.rule_head,
      $.for_head,
      $.repeat_head,
      $.if_head,
      $.else_head,
      $.component_head,
    )),

    component_head: $ => field('name', $.name),

    template_head: $ => seq(
      'template',
      field('name', $.name),
      field('parameters', $.parameter_list),
      '->',
      field('return_type', $.name),
    ),

    fn_head: $ => seq(
      'fn',
      field('name', $.name),
      field('parameters', $.parameter_list),
      '->',
      field('return_type', $.name),
    ),

    rule_head: $ => seq(
      'rule',
      field('name', $.name),
    ),

    parameter_list: $ => seq(
      '(',
      optional(seq($.parameter, repeat(seq(',', $.parameter)))),
      ')',
    ),

    parameter: $ => seq(
      field('name', $.name),
      optional(seq(
        ':',
        field('type', $.name),
      )),
      optional(seq(
        '=',
        field('default', $.expression),
      )),
    ),

    view_head: $ => seq('view', field('type', $.name)),

    for_head: $ => seq(
      'for',
      field('variable', $.name),
      'in',
      field('iterable', $.expression),
      repeat(choice(
        seq('where', field('condition', $.expression)),
        seq('limit', ':', field('limit', $.expression)),
        seq('offset', ':', field('offset', $.expression)),
        'reversed',
      )),
    ),

    repeat_head: $ => seq(
      'repeat',
      field('count', $.expression),
      optional(seq('as', field('variable', $.name))),
    ),

    if_head: $ => seq('if', field('condition', $.expression)),
    else_head: $ => 'else',

    // A typed block: `{` alone on its line, the body, `}` alone on its line.
    typed_block: $ => seq(
      '{',
      $._eol,
      repeat(choice($._eol, $._block)),
      '}',
      $._eol,
    ),

    // ---- paragraphs and inline content -------------------------------------

    // A standalone expression block: an expression as a line of its own, such
    // as a top-level `match`, an `if … then … else …`, a call or a comparison.
    // A bare name or literal stays prose, and a braced line stays an inline
    // construct or an interpolation, so the block starts at a non-brace
    // primary expression.
    expression_block: $ => seq(
      alias($._block_expression, $.expression),
      $._eol,
    ),

    _block_expression: $ => choice(
      $.match_expression,
      $.if_expression,
      $.lambda_expression,
      $._block_postfix,
      $._block_power_op,
      $._block_multiplicative_op,
      $._block_additive_op,
      $._block_range,
      $._block_in_op,
      $._block_compare_op,
      $._block_coalesce_op,
      $._block_and_op,
      $._block_or_op,
      $._block_pipeline_op,
    ),

    _block_primary: $ => choice(
      $.string,
      $.raw_string,
      $.quantity,
      $.number,
      $.date,
      $.boolean,
      $.nil,
      $.reference,
      $.name,
      seq('(', $.expression, ')'),
    ),

    _block_postfix: $ => prec.left(seq(
      $._block_primary,
      repeat1($._postfix_operator),
    )),

    _block_unary: $ => prec(1, choice(
      seq(choice('-', 'not'), $.unary_expression),
      $._block_postfix,
    )),

    _block_power: $ => prec.right(seq(
      $._block_unary,
      repeat(seq('^', $.unary_expression)),
    )),

    _block_power_op: $ => prec.right(seq(
      $._block_unary,
      repeat1(seq('^', $.unary_expression)),
    )),

    _block_multiplicative: $ => prec.left(seq(
      $._block_power,
      repeat(seq(choice('*', '/', 'mod'), $.power_expression)),
    )),

    _block_multiplicative_op: $ => prec.left(seq(
      $._block_power,
      repeat1(seq(choice('*', '/', 'mod'), $.power_expression)),
    )),

    _block_additive: $ => prec.left(seq(
      $._block_multiplicative,
      repeat(seq(choice('+', '-'), $.multiplicative_expression)),
    )),

    _block_additive_op: $ => prec.left(seq(
      $._block_multiplicative,
      repeat1(seq(choice('+', '-'), $.multiplicative_expression)),
    )),

    _block_range: $ => prec(1, seq(
      $._block_additive,
      choice('..', '..<'),
      $.additive_expression,
    )),

    _block_in: $ => prec.left(seq(
      choice($._block_additive, $._block_range),
      optional(seq(optional('not'), 'in', $._range_expression)),
    )),

    _block_in_op: $ => prec.left(seq(
      choice($._block_additive, $._block_range),
      optional('not'),
      'in',
      $._range_expression,
    )),

    _block_compare: $ => prec.left(seq(
      $._block_in,
      optional(seq(
        choice('==', '!=', '<=', '>=', '<', '>', '<:', '~='),
        $.in_expression,
      )),
    )),

    _block_compare_op: $ => prec.left(seq(
      $._block_in,
      choice('==', '!=', '<=', '>=', '<', '>', '<:', '~='),
      $.in_expression,
    )),

    _block_coalesce: $ => prec.left(seq(
      $._block_compare,
      repeat(seq('??', $.compare_expression)),
    )),

    _block_coalesce_op: $ => prec.left(seq(
      $._block_compare,
      repeat1(seq('??', $.compare_expression)),
    )),

    _block_and: $ => prec.left(seq(
      $._block_coalesce,
      repeat(seq('and', $.coalesce_expression)),
    )),

    _block_and_op: $ => prec.left(seq(
      $._block_coalesce,
      repeat1(seq('and', $.coalesce_expression)),
    )),

    _block_or: $ => prec.left(seq(
      $._block_and,
      repeat(seq('or', $.and_expression)),
    )),

    _block_or_op: $ => prec.left(seq(
      $._block_and,
      repeat1(seq('or', $.and_expression)),
    )),

    _block_pipeline_op: $ => prec.left(seq(
      $._block_or,
      repeat1(seq('|>', $.or_expression)),
    )),

    paragraph: $ => seq(
      repeat1($._inline_piece),
      $._eol,
    ),

    phrase: $ => repeat1($._inline_piece),

    _inline_piece: $ => choice(
      $.inline_construct,
      $.interpolation,
      $.escape,
      $.string,
      $.raw_string,
      $.date,
      $.quantity,
      $.number,
      $.boolean,
      $.nil,
      $.reference,
      $.keyword,
      $.name,
      $.word,
      $.punctuation,
    ),

    keyword: $ => choice(
      'use', 'include', 'data', 'let', 'assert', 'for', 'repeat', 'if',
      'else', 'in', 'and', 'or', 'not', 'mod', 'then', 'match', 'where',
      'limit', 'offset', 'reversed', 'template', 'view', 'fn', 'rule',
      'from', 'as', 'type',
    ),

    // `{ type: name, slot: value | content }`
    inline_construct: $ => seq(
      '{',
      'type',
      ':',
      field('type', $.name),
      repeat(seq(',', $.inline_entry)),
      optional(seq('|', optional($.inline_text))),
      '}',
    ),

    inline_text: $ => /[^}\n\r]+/,

    // `{ expr }` or `{…}` — an interpolation in prose. The content is read as
    // a run of expression tokens so that partial or annotation forms such as
    // `{/1}` and prose containing braces remain valid.
    interpolation: $ => prec(1, seq(
      '{',
      repeat1($._interp_piece),
      '}',
    )),

    // A brace span inside an interpolation: a nested braced expression or the
    // block parameter of a template call.
    _interp_piece: $ => choice(
      $._interp_token,
      $.block_argument,
    ),

    _interp_token: $ => choice(
      $.string,
      $.raw_string,
      $.quantity,
      $.number,
      $.boolean,
      $.nil,
      $.reference,
      $.keyword,
      $.name,
      $.word,
      $._interp_punct,
    ),

    _interp_punct: $ => token(/[|(),.:;=+\-*\/<>?\[\]^!~#&]/),

    // ---- expressions -------------------------------------------------------

    expression: $ => $.pipeline,

    pipeline: $ => prec.left(seq(
      $.or_expression,
      repeat(seq('|>', $.or_expression)),
    )),

    or_expression: $ => prec.left(seq(
      $.and_expression,
      repeat(seq('or', $.and_expression)),
    )),

    and_expression: $ => prec.left(seq(
      $.coalesce_expression,
      repeat(seq('and', $.coalesce_expression)),
    )),

    coalesce_expression: $ => prec.left(seq(
      $.compare_expression,
      repeat(seq('??', $.compare_expression)),
    )),

    compare_expression: $ => prec.left(seq(
      $.in_expression,
      optional(seq(
        field('operator', choice('==', '!=', '<=', '>=', '<', '>', '<:', '~=')),
        field('right', $.in_expression),
      )),
    )),

    in_expression: $ => prec.left(seq(
      $._range_expression,
      optional(seq(
        optional('not'),
        'in',
        field('right', $._range_expression),
      )),
    )),

    _range_expression: $ => choice(
      $.additive_expression,
      $.range_expression,
    ),

    range_expression: $ => prec(1, seq(
      $.additive_expression,
      field('operator', choice('..', '..<')),
      field('right', $.additive_expression),
    )),

    additive_expression: $ => prec.left(seq(
      $.multiplicative_expression,
      repeat(seq(
        field('operator', choice('+', '-')),
        field('right', $.multiplicative_expression),
      )),
    )),

    multiplicative_expression: $ => prec.left(seq(
      $.power_expression,
      repeat(seq(
        field('operator', choice('*', '/', 'mod')),
        field('right', $.power_expression),
      )),
    )),

    power_expression: $ => prec.right(seq(
      $.unary_expression,
      repeat(seq('^', $.unary_expression)),
    )),

    unary_expression: $ => choice(
      seq(field('operator', choice('-', 'not')), $.unary_expression),
      $.postfix_expression,
    ),

    postfix_expression: $ => prec.left(seq(
      $.primary_expression,
      repeat($._postfix_operator),
    )),

    _postfix_operator: $ => choice(
      seq('.', field('member', $.name)),
      seq('?.', field('member', $.name)),
      seq('.', '*'),
      seq('[', field('index', $.expression), ']'),
      seq('[', '?', field('predicate', $.expression), ']'),
      seq(field('predicate', '?')),
      seq('where', field('condition', $.expression)),
      seq(
        '(',
        optional(seq($.argument, repeat(seq(',', $.argument)))),
        ')',
      ),
    ),

    argument: $ => choice(
      seq(field('name', $.name), ':', field('value', $.expression)),
      field('value', $.expression),
    ),

    primary_expression: $ => choice(
      $.string,
      $.raw_string,
      $.quantity,
      $.number,
      $.date,
      $.boolean,
      $.nil,
      $.reference,
      $.name,
      $.list_literal,
      $.map_literal,
      seq('(', $.expression, ')'),
      seq('{', $.expression, '}'),
      $.inline_construct,
      $.lambda_expression,
      $.if_expression,
      $.match_expression,
    ),

    lambda_expression: $ => seq(
      $.parameter_list,
      '->',
      $.expression,
    ),

    if_expression: $ => seq(
      'if',
      field('condition', $.expression),
      'then',
      field('consequence', $.expression),
      'else',
      field('alternative', $.expression),
    ),

    match_expression: $ => seq(
      'match',
      field('subject', $.expression),
      '{',
      repeat(choice($._eol, ',', $.match_case)),
      '}',
    ),

    match_case: $ => choice(
      seq(
        'else',
        '->',
        field('result', $.expression),
      ),
      seq(
        field('pattern', $.pattern),
        '->',
        field('result', $.expression),
      ),
    ),

    pattern: $ => choice(
      $.string,
      $.number,
      $.name,
      $._wildcard,
      $.type_pattern,
    ),

    // A type pattern: `node <: iso-standard.section`.
    type_pattern: $ => seq(
      field('binding', $.name),
      '<:',
      field('type', $.name),
    ),

    _wildcard: $ => '_',
  },
});
