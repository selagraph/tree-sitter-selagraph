//! This crate provides Selagraph language support for the [tree-sitter]
//! parsing library.
//!
//! The binding exposes the `LANGUAGE` constant for the compiled grammar and
//! the highlight, injection and local queries shipped with it.
//!
//! [tree-sitter]: https://github.com/tree-sitter/tree-sitter

use tree_sitter_language::LanguageFn;

extern "C" {
    fn tree_sitter_selagraph() -> *const ();
}

/// The tree-sitter [`LanguageFn`] for Selagraph syntax v2.
pub const LANGUAGE: LanguageFn = unsafe { LanguageFn::from_raw(tree_sitter_selagraph) };

/// The node types of the grammar.
pub const NODE_TYPES: &str = include_str!("../../src/node-types.json");

/// The highlight query (`queries/highlights.scm`).
pub const HIGHLIGHTS_QUERY: &str = include_str!("../../queries/highlights.scm");

/// The injection query (`queries/injections.scm`).
pub const INJECTIONS_QUERY: &str = include_str!("../../queries/injections.scm");

/// The locals query (`queries/locals.scm`).
pub const LOCALS_QUERY: &str = include_str!("../../queries/locals.scm");

#[cfg(test)]
mod tests {
    #[test]
    fn test_can_load_grammar() {
        let mut parser = tree_sitter::Parser::new();
        parser
            .set_language(&super::LANGUAGE.into())
            .expect("Error loading Selagraph parser");
        let tree = parser.parse("~~ Scope\ntype: demo.section\n", None).unwrap();
        assert!(!tree.root_node().has_error());
    }
}
