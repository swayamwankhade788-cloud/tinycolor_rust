#![no_main]
use libfuzzer_sys::fuzz_target;
use tinycolor_rust::TinyColor;

fuzz_target!(|data: &[u8]| {
    // Only test valid UTF-8 strings
    if let Ok(input_str) = std::str::from_utf8(data) {
        // Ensure the parser never panics on garbage data
        let mut tc = TinyColor::new(input_str);
        
        // Ensure string formatting never panics
        let _ = tc.to_hex_string();
        let _ = tc.to_rgb_string();
        let _ = tc.to_hsl_string();
        
        // Ensure mutations don't panic on extreme parsed values
        tc.lighten(50.0);
        tc.spin(180.0);
    }
});
