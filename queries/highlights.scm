; Selagraph syntax v2 highlight queries.

; Comments
(comment) @comment

; Headings and document title
(heading title: (title) @markup.heading)
(bad_heading) @invalid
(document_title title: (title) @markup.heading.1)

; Anchors and references
(anchor id: (name) @label)
["[[" "]]"] @punctuation.special
(reference) @variable

; Keywords and literals
(keyword) @keyword
(boolean) @boolean
(nil) @constant.builtin
(number) @number
(quantity unit: (name) @type)
(quantity unit: (word) @type)
(date) @constant
(string) @string
(raw_string) @string
(punctuation) @punctuation.delimiter

; Declarations
(declaration key: (name) @property)
((declaration key: (name) @keyword)
 (#any-of? @keyword "type" "id" "nesting"))
((declaration
  key: (name) @_key
  value: (phrase (name) @type))
 (#eq? @_key "type"))

; Statements
(statement "use" @keyword)
(statement "from" @keyword)
(statement "include" @keyword)
(statement "as" @keyword)
(statement "data" @keyword)
(statement "let" @keyword)
(statement "assert" @keyword)
(statement module: (name) @namespace)
(statement alias: (name) @variable)

; Group heads and control flow
(template_head "template" @keyword)
(template_head "->" @operator)
(template_head name: (name) @function)
(view_head "view" @keyword)
(fn_head "fn" @keyword)
(fn_head "->" @operator)
(fn_head name: (name) @function)
(rule_head "rule" @keyword)
(rule_head name: (name) @function)
(for_head "for" @keyword)
(for_head "in" @keyword)
(for_head "where" @keyword)
(for_head "limit" @keyword)
(for_head "offset" @keyword)
(for_head "reversed" @keyword)
(repeat_head "repeat" @keyword)
(repeat_head "as" @keyword)
(if_head "if" @keyword)
(else_head) @keyword
(component_head name: (name) @type)

; Parameters, arguments and entries
(parameter name: (name) @variable.parameter)
(parameter type: (name) @type)
(argument name: (name) @property)
(inline_entry key: (name) @property)

; Inline constructs and interpolations
(inline_construct "type" @keyword)
(inline_construct type: (name) @type)
(inline_construct "|" @punctuation.delimiter)
(inline_text) @markup.raw
(interpolation "{" @punctuation.special)
(interpolation "}" @punctuation.special)

; Expressions
(primary_expression (name) @variable)
(postfix_expression member: (name) @property)
(if_expression "if" @keyword)
(if_expression "then" @keyword)
(if_expression "else" @keyword)
(match_expression "match" @keyword)
(match_case "else" @keyword)
(lambda_expression "->" @operator)
(type_pattern binding: (name) @variable)
(type_pattern type: (name) @type)
(escape) @string.escape

["|>" "??" "==" "!=" "<=" ">=" "<:" "~=" ".." "..<" "?." "and" "or" "not" "mod" "in" "where" "?"] @operator
["+" "-" "*" "/" "^"] @operator

; Code fences, tables and lists
(code_fence) @markup.raw
(code_fence language: (name) @label)
(code_fence "```" @punctuation.delimiter)
(table_row "|" @punctuation.delimiter)
(list_item) @markup.list

; Delimiters
["(" ")" "[" "]" "{" "}" "," ":"] @punctuation.bracket
