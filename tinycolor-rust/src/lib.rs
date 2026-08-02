use regex::Regex;
use lazy_static::lazy_static;
use wasm_bindgen::prelude::*;

lazy_static! {
    static ref MATCH_HEX6: Regex = Regex::new(r"^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$").unwrap();
    static ref MATCH_HEX3: Regex = Regex::new(r"^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$").unwrap();
    static ref MATCH_RGB: Regex = Regex::new(r"^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$").unwrap();
    static ref MATCH_RGBA: Regex = Regex::new(r"^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)$").unwrap();
    static ref MATCH_HSL: Regex = Regex::new(r"^hsl\(\s*(\d+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)$").unwrap();
    static ref MATCH_HSLA: Regex = Regex::new(r"^hsla\(\s*(\d+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*,\s*([0-9.]+)\s*\)$").unwrap();
}

#[wasm_bindgen]
#[derive(Debug, Clone, PartialEq)]
pub struct TinyColor {
    pub r: f64, pub g: f64, pub b: f64, pub a: f64, pub is_valid: bool,
    #[wasm_bindgen(skip)] pub round_a: i32, #[wasm_bindgen(skip)] pub format: String,
}

impl TinyColor {
    pub fn empty() -> Self { Self { r: 0.0, g: 0.0, b: 0.0, a: 1.0, round_a: 0, is_valid: false, format: String::new() } }
    fn parse_color_name(name: &str) -> Option<(f64, f64, f64)> { match name { "red" => Some((255.0, 0.0, 0.0)), "green" => Some((0.0, 128.0, 0.0)), "blue" => Some((0.0, 0.0, 255.0)), "black" => Some((0.0, 0.0, 0.0)), "white" => Some((255.0, 255.0, 255.0)), "transparent" => Some((0.0,0.0,0.0)), _ => None } }
    fn hue_to_rgb(p: f64, q: f64, mut t: f64) -> f64 { if t < 0.0 { t += 1.0; } if t > 1.0 { t -= 1.0; } if t < 1.0 / 6.0 { return p + (q - p) * 6.0 * t; } if t < 1.0 / 2.0 { return q; } if t < 2.0 / 3.0 { return p + (q - p) * (2.0 / 3.0 - t) * 6.0; } p }
    fn hsl_to_rgb(h: f64, s: f64, l: f64) -> (f64, f64, f64) { let h = (h % 360.0) / 360.0; let s = s / 100.0; let l = l / 100.0; let mut r = l; let mut g = l; let mut b = l; if s != 0.0 { let q = if l < 0.5 { l * (1.0 + s) } else { l + s - l * s }; let p = 2.0 * l - q; r = Self::hue_to_rgb(p, q, h + 1.0 / 3.0); g = Self::hue_to_rgb(p, q, h); b = Self::hue_to_rgb(p, q, h - 1.0 / 3.0); } (r * 255.0, g * 255.0, b * 255.0) }
    pub fn rgb_to_hsl(r: f64, g: f64, b: f64) -> (f64, f64, f64) { let r = r / 255.0; let g = g / 255.0; let b = b / 255.0; let max = r.max(g).max(b); let min = r.min(g).min(b); let l = (max + min) / 2.0; let mut h = 0.0; let mut s = 0.0; if max != min { let d = max - min; s = if l > 0.5 { d / (2.0 - max - min) } else { d / (max + min) }; if max == r { h = (g - b) / d + (if g < b { 6.0 } else { 0.0 }); } else if max == g { h = (b - r) / d + 2.0; } else if max == b { h = (r - g) / d + 4.0; } h /= 6.0; } (h * 360.0, s * 100.0, l * 100.0) }
    pub fn rgb_to_hsv(r: f64, g: f64, b: f64) -> (f64, f64, f64) { let r = r / 255.0; let g = g / 255.0; let b = b / 255.0; let max = r.max(g).max(b); let min = r.min(g).min(b); let v = max; let d = max - min; let s = if max == 0.0 { 0.0 } else { d / max }; let mut h = 0.0; if max != min { if max == r { h = (g - b) / d + (if g < b { 6.0 } else { 0.0 }); } else if max == g { h = (b - r) / d + 2.0; } else if max == b { h = (r - g) / d + 4.0; } h /= 6.0; } (h * 360.0, s * 100.0, v * 100.0) }
}

#[wasm_bindgen]
impl TinyColor {
    #[wasm_bindgen(constructor)]
    pub fn new(input: &str) -> TinyColor {
        let color = input.trim().to_lowercase();
        if color == "transparent" { return Self { r: 0.0, g: 0.0, b: 0.0, a: 0.0, round_a: 0, is_valid: true, format: "name".to_string() }; }
        if let Some((r, g, b)) = Self::parse_color_name(&color) { return Self { r, g, b, a: 1.0, round_a: 0, is_valid: true, format: "name".to_string() }; }
        if let Some(caps) = MATCH_HEX6.captures(&color) { let r = u8::from_str_radix(&caps[1], 16).unwrap_or(0) as f64; let g = u8::from_str_radix(&caps[2], 16).unwrap_or(0) as f64; let b = u8::from_str_radix(&caps[3], 16).unwrap_or(0) as f64; return Self { r, g, b, a: 1.0, round_a: 0, is_valid: true, format: "hex".to_string() }; }
        if let Some(caps) = MATCH_HEX3.captures(&color) { let r = u8::from_str_radix(&format!("{}{}", &caps[1], &caps[1]), 16).unwrap_or(0) as f64; let g = u8::from_str_radix(&format!("{}{}", &caps[2], &caps[2]), 16).unwrap_or(0) as f64; let b = u8::from_str_radix(&format!("{}{}", &caps[3], &caps[3]), 16).unwrap_or(0) as f64; return Self { r, g, b, a: 1.0, round_a: 0, is_valid: true, format: "hex".to_string() }; }
        if let Some(caps) = MATCH_RGB.captures(&color) { let r = caps[1].parse().unwrap_or(0.0); let g = caps[2].parse().unwrap_or(0.0); let b = caps[3].parse().unwrap_or(0.0); return Self { r, g, b, a: 1.0, round_a: 0, is_valid: true, format: "rgb".to_string() }; }
        if let Some(caps) = MATCH_RGBA.captures(&color) { let r = caps[1].parse().unwrap_or(0.0); let g = caps[2].parse().unwrap_or(0.0); let b = caps[3].parse().unwrap_or(0.0); let a = caps[4].parse().unwrap_or(1.0); return Self { r, g, b, a, round_a: 0, is_valid: true, format: "rgb".to_string() }; }
        if let Some(caps) = MATCH_HSL.captures(&color) { let h = caps[1].parse().unwrap_or(0.0); let s = caps[2].parse().unwrap_or(0.0); let l = caps[3].parse().unwrap_or(0.0); let (r, g, b) = Self::hsl_to_rgb(h, s, l); return Self { r, g, b, a: 1.0, round_a: 0, is_valid: true, format: "hsl".to_string() }; }
        if let Some(caps) = MATCH_HSLA.captures(&color) { let h = caps[1].parse().unwrap_or(0.0); let s = caps[2].parse().unwrap_or(0.0); let l = caps[3].parse().unwrap_or(0.0); let a = caps[4].parse().unwrap_or(1.0); let (r, g, b) = Self::hsl_to_rgb(h, s, l); return Self { r, g, b, a, round_a: 0, is_valid: true, format: "hsl".to_string() }; }
        Self::empty()
    }

    #[wasm_bindgen(js_name = getAlpha)] pub fn get_alpha(&self) -> f64 { self.a }
    #[wasm_bindgen(js_name = setAlpha)] pub fn set_alpha(&mut self, a: f64) { self.a = a; }
    #[wasm_bindgen(js_name = getBrightness)] pub fn get_brightness(&self) -> f64 { (self.r * 299.0 + self.g * 587.0 + self.b * 114.0) / 1000.0 }
    #[wasm_bindgen(js_name = isDark)] pub fn is_dark(&self) -> bool { self.get_brightness() < 128.0 }
    #[wasm_bindgen(js_name = isLight)] pub fn is_light(&self) -> bool { !self.is_dark() }

    #[wasm_bindgen(js_name = toHex)] pub fn to_hex(&self) -> String { format!("{:02x}{:02x}{:02x}", self.r.round() as u8, self.g.round() as u8, self.b.round() as u8) }
    #[wasm_bindgen(js_name = toHexString)] pub fn to_hex_string(&self) -> String { format!("#{}", self.to_hex()) }
    #[wasm_bindgen(js_name = toHex8)] pub fn to_hex8(&self) -> String { format!("{:02x}{:02x}{:02x}{:02x}", self.r.round() as u8, self.g.round() as u8, self.b.round() as u8, (self.a * 255.0).round() as u8) }
    #[wasm_bindgen(js_name = toHex8String)] pub fn to_hex8_string(&self) -> String { format!("#{}", self.to_hex8()) }

    #[wasm_bindgen(js_name = toRgbString)] pub fn to_rgb_string(&self) -> String { if self.a == 1.0 { format!("rgb({}, {}, {})", self.r.round(), self.g.round(), self.b.round()) } else { format!("rgba({}, {}, {}, {})", self.r.round(), self.g.round(), self.b.round(), self.a) } }
    #[wasm_bindgen(js_name = toPercentageRgbString)] pub fn to_percentage_rgb_string(&self) -> String { if self.a == 1.0 { format!("rgb({}%, {}%, {}%)", (self.r / 255.0 * 100.0).round(), (self.g / 255.0 * 100.0).round(), (self.b / 255.0 * 100.0).round()) } else { format!("rgba({}%, {}%, {}%, {})", (self.r / 255.0 * 100.0).round(), (self.g / 255.0 * 100.0).round(), (self.b / 255.0 * 100.0).round(), self.a) } }
    
    #[wasm_bindgen(js_name = getHslH)] pub fn get_hsl_h(&self) -> f64 { Self::rgb_to_hsl(self.r, self.g, self.b).0 }
    #[wasm_bindgen(js_name = getHslS)] pub fn get_hsl_s(&self) -> f64 { Self::rgb_to_hsl(self.r, self.g, self.b).1 }
    #[wasm_bindgen(js_name = getHslL)] pub fn get_hsl_l(&self) -> f64 { Self::rgb_to_hsl(self.r, self.g, self.b).2 }

    #[wasm_bindgen(js_name = toHslString)] pub fn to_hsl_string(&self) -> String { let (h, s, l) = Self::rgb_to_hsl(self.r, self.g, self.b); if self.a == 1.0 { format!("hsl({}, {}%, {}%)", h.round(), s.round(), l.round()) } else { format!("hsla({}, {}%, {}%, {})", h.round(), s.round(), l.round(), self.a) } }
    #[wasm_bindgen(js_name = toHsvString)] pub fn to_hsv_string(&self) -> String { let (h, s, v) = Self::rgb_to_hsv(self.r, self.g, self.b); if self.a == 1.0 { format!("hsv({}, {}%, {}%)", h.round(), s.round(), v.round()) } else { format!("hsva({}, {}%, {}%, {})", h.round(), s.round(), v.round(), self.a) } }

    #[wasm_bindgen(js_name = clone)] pub fn clone_color(&self) -> TinyColor { self.clone() }
    #[wasm_bindgen(js_name = lighten)] pub fn lighten(&mut self, amount: f64) { let (h, s, mut l) = Self::rgb_to_hsl(self.r, self.g, self.b); l = (l + amount).clamp(0.0, 100.0); let (r, g, b) = Self::hsl_to_rgb(h, s, l); self.r = r; self.g = g; self.b = b; }
    #[wasm_bindgen(js_name = darken)] pub fn darken(&mut self, amount: f64) { self.lighten(-amount); }
    #[wasm_bindgen(js_name = spin)] pub fn spin(&mut self, amount: f64) { let (mut h, s, l) = Self::rgb_to_hsl(self.r, self.g, self.b); h = (h + amount) % 360.0; if h < 0.0 { h += 360.0; } let (r, g, b) = Self::hsl_to_rgb(h, s, l); self.r = r; self.g = g; self.b = b; }
}
#[wasm_bindgen(js_name = desaturate)] 
    pub fn desaturate(&mut self, amount: f64) { 
        let (h, mut s, l) = Self::rgb_to_hsl(self.r, self.g, self.b); 
        s = (s - amount).clamp(0.0, 100.0); 
        let (r, g, b) = Self::hsl_to_rgb(h, s, l); 
        self.r = r; self.g = g; self.b = b; 
    }

    #[wasm_bindgen(js_name = saturate)] 
    pub fn saturate(&mut self, amount: f64) { 
        let (h, mut s, l) = Self::rgb_to_hsl(self.r, self.g, self.b); 
        s = (s + amount).clamp(0.0, 100.0); 
        let (r, g, b) = Self::hsl_to_rgb(h, s, l); 
        self.r = r; self.g = g; self.b = b; 
    }

    #[wasm_bindgen(js_name = greyscale)] 
    pub fn greyscale(&mut self) { 
        self.desaturate(100.0); 
    }

    #[wasm_bindgen(js_name = brighten)] 
    pub fn brighten(&mut self, amount: f64) { 
        let adjustment = (255.0 * -(amount / 100.0)).round();
        self.r = (self.r - adjustment).clamp(0.0, 255.0); 
        self.g = (self.g - adjustment).clamp(0.0, 255.0); 
        self.b = (self.b - adjustment).clamp(0.0, 255.0); 
    }
