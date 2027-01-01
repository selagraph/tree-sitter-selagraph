//! This crate provides Selagraph language support for the [tree-sitter]
//! parsing library.
//!
//! The binding exposes the `LANGUAGE` constant for the compiled Selagraph
//! syntax v2 grammar, `MODEL_LANGUAGE` for the Selagraph model language
//! (`.selm` / `.lml`), and the highlight, injection and local queries shipped
//! with them.
//!
//! [tree-sitter]: https://github.com/tree-sitter/tree-sitter

use tree_sitter_language::LanguageFn;

extern "C" {
    fn tree_sitter_selagraph() -> *const ();
    fn tree_sitter_selagraph_model() -> *const ();
}

/// The tree-sitter [`LanguageFn`] for Selagraph syntax v2.
pub const LANGUAGE: LanguageFn = unsafe { LanguageFn::from_raw(tree_sitter_selagraph) };

/// The tree-sitter [`LanguageFn`] for the Selagraph model language
/// (`.selm` and `.lml` model files).
pub const MODEL_LANGUAGE: LanguageFn =
    unsafe { LanguageFn::from_raw(tree_sitter_selagraph_model) };

/// The node types of the Selagraph grammar.
pub const NODE_TYPES: &str = include_str!("../../src/node-types.json");

/// The highlight query (`queries/highlights.scm`).
pub const HIGHLIGHTS_QUERY: &str = include_str!("../../queries/highlights.scm");

/// The injection query (`queries/injections.scm`).
pub const INJECTIONS_QUERY: &str = include_str!("../../queries/injections.scm");

/// The locals query (`queries/locals.scm`).
pub const LOCALS_QUERY: &str = include_str!("../../queries/locals.scm");

/// The node types of the Selagraph model grammar.
pub const MODEL_NODE_TYPES: &str = include_str!("../../selagraph-model/src/node-types.json");

/// The highlight query of the Selagraph model grammar
/// (`selagraph-model/queries/highlights.scm`).
pub const MODEL_HIGHLIGHTS_QUERY: &str =
    include_str!("../../selagraph-model/queries/highlights.scm");

/// The locals query of the Selagraph model grammar
/// (`selagraph-model/queries/locals.scm`).
pub const MODEL_LOCALS_QUERY: &str = include_str!("../../selagraph-model/queries/locals.scm");

#[cfg(test)]
mod tests {
    fn parse(language: tree_sitter_language::LanguageFn, source: &str) -> tree_sitter::Tree {
        let mut parser = tree_sitter::Parser::new();
        parser
            .set_language(&language.into())
            .expect("Error loading Selagraph parser");
        parser.parse(source, None).unwrap()
    }

    #[test]
    fn test_can_load_grammar() {
        let tree = parse(super::LANGUAGE, "~~ Scope\ntype: demo.section\n");
        assert!(!tree.root_node().has_error());
    }

    #[test]
    fn test_can_load_model_grammar() {
        let tree = parse(
            super::MODEL_LANGUAGE,
            "lml \"1.0\"\n\nclass Sample {\n  id: string\n}\n\nprofile rice {\n  projection html { target: \"html\" }\n}\n",
        );
        assert!(!tree.root_node().has_error());
    }

    #[test]
    fn test_model_queries_are_present() {
        assert!(super::MODEL_HIGHLIGHTS_QUERY.contains("class_declaration"));
        assert!(super::MODEL_LOCALS_QUERY.contains("local.definition"));
        assert!(super::MODEL_NODE_TYPES.contains("class_declaration"));
    }
}
