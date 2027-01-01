fn main() {
    let src_dir = std::path::Path::new("src");
    let model_src_dir = std::path::Path::new("selagraph-model/src");

    let mut c_config = cc::Build::new();
    c_config.std("c11").include(src_dir).include(model_src_dir);

    #[cfg(target_env = "msvc")]
    c_config.flag("-utf-8");

    let parser_path = src_dir.join("parser.c");
    c_config.file(&parser_path);
    println!("cargo:rerun-if-changed={}", parser_path.to_str().unwrap());

    let model_parser_path = model_src_dir.join("parser.c");
    c_config.file(&model_parser_path);
    println!(
        "cargo:rerun-if-changed={}",
        model_parser_path.to_str().unwrap()
    );

    c_config.compile("tree-sitter-selagraph");
}
