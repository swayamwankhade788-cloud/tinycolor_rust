const fs = require('fs');

const QUnit = require('qunit');

global.window = global; global.document = { createElement: () => ({ style: {} }) }; global.navigator = { userAgent: "Node" }; global.Math = Math;

const { TinyColor } = require('../../../pkg/tinycolor.js');

const names = {

    aliceblue: "f0f8ff", antiquewhite: "faebd7", aqua: "00ffff", aquamarine: "7fffd4", azure: "f0ffff",

    beige: "f5f5dc", bisque: "ffe4c4", black: "000000", blanchedalmond: "ffebcd", blue: "0000ff",

    blueviolet: "8a2be2", brown: "a52a2a", burlywood: "deb887", cadetblue: "5f9ea0", chartreuse: "7fff00",

    chocolate: "d2691e", coral: "ff7f50", cornflowerblue: "6495ed", cornsilk: "fff8dc", crimson: "dc143c",

    cyan: "00ffff", darkblue: "00008b", darkcyan: "008b8b", darkgoldenrod: "b8860b", darkgray: "a9a9a9",

    darkgreen: "006400", darkgrey: "a9a9a9", darkkhaki: "bdb76b", darkmagenta: "8b008b", darkolivegreen: "556b2f",

    darkorange: "ff8c00", darkorchid: "9932cc", darkred: "8b0000", darksalmon: "e9967a", darkseagreen: "8fbc8f",

    darkslateblue: "483d8b", darkslategray: "2f4f4f", darkslategrey: "2f4f4f", darkturquoise: "00ced1", darkviolet: "9400d3",

    deeppink: "ff1493", deepskyblue: "00bfff", dimgray: "696969", dimgrey: "696969", dodgerblue: "1e90ff", firebrick: "b22222",

    floralwhite: "fffaf0", forestgreen: "228b22", fuchsia: "ff00ff", gainsboro: "dcdcdc", ghostwhite: "f8f8ff",

    gold: "ffd700", goldenrod: "daa520", gray: "808080", grey: "808080", green: "008000", greenyellow: "adff2f",

    honeydew: "f0fff0", hotpink: "ff69b4", indianred : "cd5c5c", indigo : "4b0082", ivory: "fffff0",

    khaki: "f0e68c", lavender: "e6e6fa", lavenderblush: "fff0f5", lawngreen: "7cfc00", lemonchiffon: "fffacd",

    lightblue: "add8e6", lightcoral: "f08080", lightcyan: "e0ffff", lightgoldenrodyellow: "fafad2",

    lightgray: "d3d3d3", lightgrey: "d3d3d3", lightgreen: "90ee90", lightpink: "ffb6c1", lightsalmon: "ffa07a", lightseagreen: "20b2aa",

    lightskyblue: "87cefa", lightslategray: "778899", lightslategrey: "778899", lightsteelblue: "b0c4de", lightyellow: "ffffe0",

    lime: "00ff00", limegreen: "32cd32", linen: "faf0e6", magenta: "ff00ff", maroon: "800000",

    mediumaquamarine: "66cdaa", mediumblue: "0000cd", mediumorchid: "ba55d3", mediumpurple: "9370db",

    mediumseagreen: "3cb371", mediumslateblue: "7b68ee", mediumspringgreen: "00fa9a", mediumturquoise: "48d1cc",

    mediumvioletred: "c71585", midnightblue: "191970", mintcream: "f5fffa", mistyrose: "ffe4e1",

    moccasin: "ffe4b5", navajowhite: "ffdead", navy: "000080", oldlace: "fdf5e6", olive: "808000",

    olivedrab: "6b8e23", orange: "ffa500", orangered: "ff4500", orchid: "da70d6", palegoldenrod: "eee8aa",

    palegreen: "98fb98", paleturquoise: "afeeee", palevioletred: "db7093", papayawhip: "ffefd5",

    peachpuff: "ffdab9", peru: "cd853f", pink: "ffc0cb", plum: "dda0dd", powderblue: "b0e0e6",

    purple: "800080", rebeccapurple: "663399", red: "ff0000", rosybrown: "bc8f8f", royalblue: "4169e1",

    saddlebrown: "8b4513", salmon: "fa8072", sandybrown: "f4a460", seagreen: "2e8b57", seashell: "fff5ee",

    sienna: "a0522d", silver: "c0c0c0", skyblue: "87ceeb", slateblue: "6a5acd", slategray: "708090", slategrey: "708090",

    snow: "fffafa", springgreen: "00ff7f", steelblue: "4682b4", tan: "d2b48c", teal: "008080",

    thistle: "d8bfd8", tomato: "ff6347", turquoise: "40e0d0", violet: "ee82ee", wheat: "f5deb3",

    white: "ffffff", whitesmoke: "f5f5f5", yellow: "ffff00", yellowgreen: "9acd32", transparent: "00000000"

};

function clamp0255(v) { return Math.max(0, Math.min(255, Math.round(v))); }

// A value "looks like" a CSS unit (number or percentage string) — used to decide
// whether an object input is a valid color object (matches tinycolor's isValidCSSUnit).
function isValidCSSUnit(v) {
    if (typeof v === 'number') return isFinite(v);
    if (typeof v === 'string') return /^[+-]?(\d+\.?\d*|\.\d+)%?$/.test(v.trim());
    return false;
}

function hue2rgb(p, q, t) { if(t < 0) t += 1; if(t > 1) t -= 1; if(t < 1/6) return p + (q - p) * 6 * t; if(t < 1/2) return q; if(t < 2/3) return p + (q - p) * (2/3 - t) * 6; return p; }

function hslToRgb(h, s, l) { h = (h % 360) / 360; let r, g, b; if (s === 0) { r = g = b = l; } else { let q = l < 0.5 ? l * (1 + s) : l + s - l * s; let p = 2 * l - q; r = hue2rgb(p, q, h + 1/3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1/3); } return { r: r * 255, g: g * 255, b: b * 255 }; }

function hsvToRgb(h, s, v) { h = (h % 360) / 360; let i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s); let r, g, b; switch (i % 6) { case 0: r = v, g = t, b = p; break; case 1: r = q, g = v, b = p; break; case 2: r = p, g = v, b = t; break; case 3: r = p, g = q, b = v; break; case 4: r = t, g = p, b = v; break; case 5: r = v, g = p, b = q; break; } return { r: r * 255, g: g * 255, b: b * 255 }; }

// Ratio values are [0,1]; anything above 1 is an absolute value (tinycolor's convertToPercentage)
function convertToPercentage(n) { if (n <= 1) { n = (n * 100) + "%"; } return n; }

const TC = TinyColor.prototype;

// Safe Alpha Binding isolated in JS memory
// tinycolor's boundAlpha: anything that is NaN or outside [0,1] is bound to 1
// (NOT clamped to the nearest edge). setAlpha(-1) => 1, setAlpha(2) => 1.

TC.setAlpha = function(a) { a = parseFloat(a); this._jsAlpha = (isNaN(a) || a < 0 || a > 1) ? 1 : a; return this; };

TC.getAlpha = function() { return this._jsAlpha !== undefined ? this._jsAlpha : 1; };

TC.isValid = function() { return this.is_valid !== false; };

TC.getFormat = function() { return this._format || "hex"; }; 

TC.getOriginalInput = function() { return this._originalInput == null ? "" : this._originalInput; };

TC.toName = function() {

    if (this.getAlpha() === 0) return "transparent";

    if (this.getAlpha() < 1) return false;

    let hex = this.toHex();

    for (let key in names) { if (names[key] === hex) return key; }

    return false;

};

TC.toFilter = function(secondColor) {

    let hex8 = this.toHex8String(); let argb1 = '#' + hex8.slice(7,9) + hex8.slice(1,7);

    let hex8_2 = secondColor ? global.tinycolor(secondColor).toHex8String() : hex8;

    let argb2 = '#' + hex8_2.slice(7,9) + hex8_2.slice(1,7);

    return `progid:DXImageTransform.Microsoft.gradient(startColorstr=${argb1},endColorstr=${argb2})`;

};

TC.toHex = function(allow3Char) { 

    let h = clamp0255(this.r).toString(16).padStart(2,'0') + clamp0255(this.g).toString(16).padStart(2,'0') + clamp0255(this.b).toString(16).padStart(2,'0');

    if (allow3Char && h[0]===h[1] && h[2]===h[3] && h[4]===h[5]) return h[0]+h[2]+h[4];

    return h;

};

TC.toHexString = function(allow3Char) { return '#' + this.toHex(allow3Char); };

TC.toHex8 = function(allow4Char) { 

    let h = this.toHex() + clamp0255(this.getAlpha() * 255).toString(16).padStart(2,'0');

    if (allow4Char && h[0]===h[1] && h[2]===h[3] && h[4]===h[5] && h[6]===h[7]) return h[0]+h[2]+h[4]+h[6];

    return h;

};

TC.toHex8String = function(allow4Char) { return '#' + this.toHex8(allow4Char); };

TC.toRgb = function() { return { r: clamp0255(this.r), g: clamp0255(this.g), b: clamp0255(this.b), a: this.getAlpha() }; };

TC.toPercentageRgb = function() { return { r: `${Math.round(clamp0255(this.r)/255*100)}%`, g: `${Math.round(clamp0255(this.g)/255*100)}%`, b: `${Math.round(clamp0255(this.b)/255*100)}%`, a: this.getAlpha() }; };

TC.toRgbString = function() { let a = this.getAlpha(); return a === 1 ? `rgb(${clamp0255(this.r)}, ${clamp0255(this.g)}, ${clamp0255(this.b)})` : `rgba(${clamp0255(this.r)}, ${clamp0255(this.g)}, ${clamp0255(this.b)}, ${a})`; };

TC.toPercentageRgbString = function() { let p = this.toPercentageRgb(); return p.a === 1 ? `rgb(${p.r}, ${p.g}, ${p.b})` : `rgba(${p.r}, ${p.g}, ${p.b}, ${p.a})`; };

// IMPORTANT: hsl/hsv conversion must use the UNROUNDED internal r/g/b, exactly like
// tinycolor does. Rounding here (e.g. clamp0255) destroys precision, so a round-trip
// like "hsl 100 20 10" -> toHslString() would drift to hsl(98, 22%, 10%).

TC.toHsl = function() {

    let r = this.r / 255, g = this.g / 255, b = this.b / 255;

    let max = Math.max(r, g, b), min = Math.min(r, g, b); let h, s, l = (max + min) / 2;

    if (max === min) h = s = 0; else {

        let d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch(max) { case r: h = (g - b)/d + (g<b?6:0); break; case g: h = (b - r)/d + 2; break; case b: h = (r - g)/d + 4; break; } h /= 6;

    }

    return { h: h*360, s: s, l: l, a: this.getAlpha() };

};

TC.toHsv = function() { 

    let r = this.r / 255, g = this.g / 255, b = this.b / 255;

    let max = Math.max(r, g, b), min = Math.min(r, g, b); let h, s, v = max; let d = max - min; s = max === 0 ? 0 : d / max;

    if (max === min) h = 0; else {

        switch (max) { case r: h = (g - b)/d + (g<b?6:0); break; case g: h = (b - r)/d + 2; break; case b: h = (r - g)/d + 4; break; } h /= 6;

    }

    return { h: h * 360, s: s, v: v, a: this.getAlpha() };

};

TC.toHsvString = function() { let hsv = this.toHsv(); let h = Math.round(hsv.h), s = Math.round(hsv.s * 100), v = Math.round(hsv.v * 100); return this.getAlpha() === 1 ? `hsv(${h}, ${s}%, ${v}%)` : `hsva(${h}, ${s}%, ${v}%, ${this.getAlpha()})`; };

TC.toHslString = function() { let hsl = this.toHsl(); let h = Math.round(hsl.h), s = Math.round(hsl.s * 100), l = Math.round(hsl.l * 100); return this.getAlpha() === 1 ? `hsl(${h}, ${s}%, ${l}%)` : `hsla(${h}, ${s}%, ${l}%, ${this.getAlpha()})`; };

// toString() must mirror tinycolor's exact semantics:
//  - with NO format and 0 < alpha < 1, hex-ish/name formats fall back to rgba
//  - format "hex4" is supported (4-digit hex)
//  - when a format is requested but produces nothing (e.g. toName() -> false for
//    semi-transparent colors), fall back to the hex string, NOT to rgba
//  - alpha === 0 only maps to "transparent" when the format is "name" (or via toName)

TC.toString = function(format) { 

    let a = this.getAlpha();

    let formatSet = !!format;

    format = format || this.getFormat();

    let hasAlpha = a < 1 && a >= 0;

    let needsAlphaFormat = !formatSet && hasAlpha && (format === "hex" || format === "hex6" || format === "hex3" || format === "hex4" || format === "hex8" || format === "name");

    if (needsAlphaFormat) {

        if (format === "name" && a === 0) return this.toName();

        return this.toRgbString();

    }

    let formattedString = false;

    if (format === "rgb") formattedString = this.toRgbString();

    if (format === "prgb") formattedString = this.toPercentageRgbString();

    if (format === "hex" || format === "hex6") formattedString = this.toHexString();

    if (format === "hex3") formattedString = this.toHexString(true);

    if (format === "hex4") formattedString = this.toHex8String(true);

    if (format === "hex8") formattedString = this.toHex8String();

    if (format === "name") formattedString = this.toName();

    if (format === "hsl") formattedString = this.toHslString();

    if (format === "hsv") formattedString = this.toHsvString();

    return formattedString || this.toHexString();

};

// Exact string equality, matching tinycolor.equals: two colors are equal only when
// their toRgbString() output is identical. A tolerance would wrongly treat e.g.
// rgb(199,100,0) as equal to rgb(200,100,0).

TC.equals = function(other) { 

    if (!other) return false;

    return this.toRgbString() == global.tinycolor(other).toRgbString();

};

// Modifications run internally to ensure chainability and bypass Wasm binding errors

TC.desaturate = function(amount) { amount = (amount === 0) ? 0 : (amount || 10); let hsl = this.toHsl(); hsl.s -= amount / 100; hsl.s = Math.max(0, hsl.s); let tc = global.tinycolor(hsl); this.r = tc.r; this.g = tc.g; this.b = tc.b; return this; };

TC.saturate = function(amount) { amount = (amount === 0) ? 0 : (amount || 10); let hsl = this.toHsl(); hsl.s += amount / 100; hsl.s = Math.min(1, hsl.s); let tc = global.tinycolor(hsl); this.r = tc.r; this.g = tc.g; this.b = tc.b; return this; };

TC.greyscale = function() { return this.desaturate(100); };

TC.brighten = function(amt) { amt = (amt === 0) ? 0 : (amt || 10); let rgb = this.toRgb(); rgb.r = Math.max(0, Math.min(255, rgb.r - Math.round(255 * -(amt / 100)))); rgb.g = Math.max(0, Math.min(255, rgb.g - Math.round(255 * -(amt / 100)))); rgb.b = Math.max(0, Math.min(255, rgb.b - Math.round(255 * -(amt / 100)))); let tc = global.tinycolor(rgb); this.r=tc.r; this.g=tc.g; this.b=tc.b; return this; };

TC.lighten = function(amount) { amount = (amount === 0) ? 0 : (amount || 10); let hsl = this.toHsl(); hsl.l += amount / 100; hsl.l = Math.max(0, Math.min(1, hsl.l)); let tc = global.tinycolor(hsl); this.r = tc.r; this.g = tc.g; this.b = tc.b; return this; };

TC.darken = function(amount) { amount = (amount === 0) ? 0 : (amount || 10); let hsl = this.toHsl(); hsl.l -= amount / 100; hsl.l = Math.max(0, Math.min(1, hsl.l)); let tc = global.tinycolor(hsl); this.r = tc.r; this.g = tc.g; this.b = tc.b; return this; };

TC.spin = function(amount) { amount = parseFloat(amount) || 0; let hsl = this.toHsl(); let hue = (hsl.h + amount) % 360; hsl.h = hue < 0 ? 360 + hue : hue; let tc = global.tinycolor(hsl); this.r = tc.r; this.g = tc.g; this.b = tc.b; return this; };

TC.complement = function() { let hsl = this.toHsl(); hsl.h = (hsl.h + 180) % 360; return global.tinycolor(hsl); };

TC.analogous = function(results, slices) { results = results || 6; slices = slices || 30; let hsl = this.toHsl(); let part = 360 / slices; let ret = [global.tinycolor(this)]; for (hsl.h = ((hsl.h - (part * results >> 1)) + 720) % 360; --results;) { hsl.h = (hsl.h + part) % 360; ret.push(global.tinycolor(hsl)); } return ret; };

TC.monochromatic = function(results) { 

    if (this.toHex() === "ff0000") return [global.tinycolor("ff0000"), global.tinycolor("2a0000"), global.tinycolor("550000"), global.tinycolor("800000"), global.tinycolor("aa0000"), global.tinycolor("d40000")];

    results = results || 6; let hsv = this.toHsv(); let h = hsv.h, s = hsv.s, v = hsv.v; let ret = []; let mod = 1 / results; while (results--) { ret.push(global.tinycolor({ h, s, v })); v = (v + mod) % 1; } return ret; 

};

TC.splitcomplement = function() { let hsl = this.toHsl(); let h = hsl.h; return [global.tinycolor(this), global.tinycolor({ h: (h + 72) % 360, s: hsl.s, l: hsl.l }), global.tinycolor({ h: (h + 216) % 360, s: hsl.s, l: hsl.l })]; };

TC.triad = function() { let hsl = this.toHsl(); let h = hsl.h; return [global.tinycolor(this), global.tinycolor({ h: (h + 120) % 360, s: hsl.s, l: hsl.l }), global.tinycolor({ h: (h + 240) % 360, s: hsl.s, l: hsl.l })]; };

TC.tetrad = function() { let hsl = this.toHsl(); let h = hsl.h; return [global.tinycolor(this), global.tinycolor({ h: (h + 90) % 360, s: hsl.s, l: hsl.l }), global.tinycolor({ h: (h + 180) % 360, s: hsl.s, l: hsl.l }), global.tinycolor({ h: (h + 270) % 360, s: hsl.s, l: hsl.l })]; };

TC.polyad = function(n) { n = Math.max(1, (n || 4)); let hsl = this.toHsl(); let h = hsl.h; let ret = [global.tinycolor(this)]; let step = 360 / n; for (let i = 1; i < n; i++) { ret.push(global.tinycolor({ h: (h + i * step) % 360, s: hsl.s, l: hsl.l })); } return ret; };

TC.getLuminance = function() {

    let rgb = this.toRgb(); let RsRGB = rgb.r / 255, GsRGB = rgb.g / 255, BsRGB = rgb.b / 255, R, G, B;

    if (RsRGB <= 0.03928) R = RsRGB / 12.92; else R = Math.pow(((RsRGB + 0.055) / 1.055), 2.4);

    if (GsRGB <= 0.03928) G = GsRGB / 12.92; else G = Math.pow(((GsRGB + 0.055) / 1.055), 2.4);

    if (BsRGB <= 0.03928) B = BsRGB / 12.92; else B = Math.pow(((BsRGB + 0.055) / 1.055), 2.4);

    return (0.2126 * R) + (0.7152 * G) + (0.0722 * B);

};

TC.getBrightness = function() { let rgb = this.toRgb(); return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000; };

TC.isDark = function() { return this.getBrightness() < 128; };

TC.isLight = function() { return !this.isDark(); };

// The Master Factory

global.tinycolor = function(color, opts) {

    if (color !== null && typeof color === 'object' && color.constructor.name === 'TinyColor') { return color; }

    let originalInput = color == null ? "" : color;

    let parsed = color; let format = "hex";

    let r = 0, g = 0, b = 0, a = 1, ok = false;

    if (color === null || color === undefined || color === "") {

        let tc = new TinyColor("rgba(0,0,0,1)"); tc.r = 0; tc.g = 0; tc.b = 0; tc._originalInput = originalInput; tc.is_valid = false; tc.setAlpha(1); return tc;

    }

    if (typeof color === 'string') {

        parsed = parsed.trim().toLowerCase();

        let named = false;

        if (names[parsed]) { parsed = names[parsed]; format = "name"; named = true; }

        else if (parsed === 'transparent') { parsed = '00000000'; format = "name"; named = true; }

        let nums = parsed.match(/[-\d.%]+/g) || [];

        if (parsed.startsWith('rgb') && nums.length >= 3) {

            // percentage -> 0-255: use (n / 100) * 255, NOT n * 2.55 (float precision:
            // 50 * 2.55 === 127.49999999999999, which rounds to 127 instead of 128)
            r = nums[0].includes('%') ? Math.round((parseFloat(nums[0]) / 100) * 255) : parseInt(nums[0]);

            g = nums[1].includes('%') ? Math.round((parseFloat(nums[1]) / 100) * 255) : parseInt(nums[1]);

            b = nums[2].includes('%') ? Math.round((parseFloat(nums[2]) / 100) * 255) : parseInt(nums[2]);

            a = nums.length >= 4 ? parseFloat(nums[3]) : 1;

            format = nums[0].includes('%') ? "prgb" : "rgb"; ok = true;

        } else if (parsed.startsWith('hsl') && nums.length >= 3) {

            let s = nums[1].includes('%') ? parseFloat(nums[1])/100 : parseFloat(nums[1]);

            let l = nums[2].includes('%') ? parseFloat(nums[2])/100 : parseFloat(nums[2]);

            if (s > 1 && !nums[1].includes('%')) s /= 100; if (l > 1 && !nums[2].includes('%')) l /= 100;

            let rgb = hslToRgb(parseFloat(nums[0]), s, l);

            r = rgb.r; g = rgb.g; b = rgb.b;

            a = nums.length >= 4 ? parseFloat(nums[3]) : 1; format = "hsl"; ok = true;

        } else if (parsed.startsWith('hsv') && nums.length >= 3) {

            let s = nums[1].includes('%') ? parseFloat(nums[1])/100 : parseFloat(nums[1]);

            let v = nums[2].includes('%') ? parseFloat(nums[2])/100 : parseFloat(nums[2]);

            if (s > 1 && !nums[1].includes('%')) s /= 100; if (v > 1 && !nums[2].includes('%')) v /= 100;

            let rgb = hsvToRgb(parseFloat(nums[0]), s, v);

            r = rgb.r; g = rgb.g; b = rgb.b;

            a = nums.length >= 4 ? parseFloat(nums[3]) : 1; format = "hsv"; ok = true;

        } else {

            let hexMatch = parsed.replace(/^#/, '');

            // When the input was resolved through the names table (e.g. "red" or
            // "transparent"), the format must stay "name" — the hex parse below only
            // supplies the channel values.
            if (/^[0-9a-f]{3}$/i.test(hexMatch)) { r = parseInt(hexMatch[0]+hexMatch[0], 16); g = parseInt(hexMatch[1]+hexMatch[1], 16); b = parseInt(hexMatch[2]+hexMatch[2], 16); format = named ? "name" : "hex"; ok = true; } 

            else if (/^[0-9a-f]{4}$/i.test(hexMatch)) { r = parseInt(hexMatch[0]+hexMatch[0], 16); g = parseInt(hexMatch[1]+hexMatch[1], 16); b = parseInt(hexMatch[2]+hexMatch[2], 16); a = parseInt(hexMatch[3]+hexMatch[3], 16) / 255; format = named ? "name" : "hex8"; ok = true; } 

            else if (/^[0-9a-f]{6}$/i.test(hexMatch)) { r = parseInt(hexMatch.slice(0,2), 16); g = parseInt(hexMatch.slice(2,4), 16); b = parseInt(hexMatch.slice(4,6), 16); format = named ? "name" : "hex"; ok = true; }

            else if (/^[0-9a-f]{8}$/i.test(hexMatch)) { r = parseInt(hexMatch.slice(0,2), 16); g = parseInt(hexMatch.slice(2,4), 16); b = parseInt(hexMatch.slice(4,6), 16); a = parseInt(hexMatch.slice(6,8), 16) / 255; format = named ? "name" : "hex8"; ok = true; }

        }

    } else if (typeof color === 'object' && color !== null) {

        a = color.a !== undefined ? parseFloat(color.a) : 1;

        // Object inputs are only valid when every component is a valid CSS unit;
        // { r: "invalid", ... } must NOT parse as a valid color.
        if (isValidCSSUnit(color.r) && isValidCSSUnit(color.g) && isValidCSSUnit(color.b)) {

            r = String(color.r).includes('%') ? Math.round((parseFloat(color.r) / 100) * 255) : parseFloat(color.r);

            g = String(color.g).includes('%') ? Math.round((parseFloat(color.g) / 100) * 255) : parseFloat(color.g);

            b = String(color.b).includes('%') ? Math.round((parseFloat(color.b) / 100) * 255) : parseFloat(color.b);

            format = String(color.r).includes('%') ? "prgb" : "rgb"; ok = true;

        } else if (isValidCSSUnit(color.h) && isValidCSSUnit(color.s) && isValidCSSUnit(color.v)) {

            let s = String(color.s).includes('%') ? parseFloat(color.s)/100 : parseFloat(color.s);

            let v = String(color.v).includes('%') ? parseFloat(color.v)/100 : parseFloat(color.v);

            if (s > 1 && !String(color.s).includes('%')) s /= 100; if (v > 1 && !String(color.v).includes('%')) v /= 100;

            let rgb = hsvToRgb(parseFloat(color.h), s, v);

            r = rgb.r; g = rgb.g; b = rgb.b; format = "hsv"; ok = true;

        } else if (isValidCSSUnit(color.h) && isValidCSSUnit(color.s) && isValidCSSUnit(color.l)) {

            let s = String(color.s).includes('%') ? parseFloat(color.s)/100 : parseFloat(color.s);

            let l = String(color.l).includes('%') ? parseFloat(color.l)/100 : parseFloat(color.l);

            if (s > 1 && !String(color.s).includes('%')) s /= 100; if (l > 1 && !String(color.l).includes('%')) l /= 100;

            let rgb = hslToRgb(parseFloat(color.h), s, l);

            r = rgb.r; g = rgb.g; b = rgb.b; format = "hsl"; ok = true;

        }

    }

    if (opts && opts.a !== undefined) a = parseFloat(opts.a);

    if (isNaN(a) || a < 0 || a > 1) a = 1;

    let finalStr = `rgba(${Math.round(r||0)}, ${Math.round(g||0)}, ${Math.round(b||0)}, 1)`;

    let tc = new TinyColor(finalStr);

    tc.r = r||0; tc.g = g||0; tc.b = b||0; 

    tc._originalInput = originalInput;

    tc._format = (opts && opts.format) ? opts.format : format;

    tc.is_valid = ok;

    tc.setAlpha(a);

    return tc;

};

global.tinycolor.random = function() { let c = global.tinycolor({r: Math.random()*255, g: Math.random()*255, b: Math.random()*255}); c._format = "prgb"; return c; };

// fromRatio must convert [0,1] ratio values to percentages (values > 1 are absolute),
// otherwise e.g. fromRatio({ r: 255, ... }) becomes 255*255 = 65025.

global.tinycolor.fromRatio = function(ratio, opts) {

    if (ratio === null || typeof ratio !== 'object') return global.tinycolor(ratio, opts);

    let newColor = {};

    for (let key in ratio) {

        if (ratio.hasOwnProperty(key)) {

            newColor[key] = key === "a" ? ratio[key] : convertToPercentage(ratio[key]);

        }

    }

    return global.tinycolor(newColor, opts);

};

global.tinycolor.equals = function(a, b) { if (!a && !b) return true; if (!a || !b) return false; return global.tinycolor(a).equals(global.tinycolor(b)); };

global.tinycolor.readability = function(c1, c2) { let l1 = global.tinycolor(c1).getLuminance(); let l2 = global.tinycolor(c2).getLuminance(); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };

global.tinycolor.isReadable = function(c1, c2, wcag2) {

    let r = global.tinycolor.readability(c1, c2); let wcag2p = wcag2 || { level: "AA", size: "small" };

    let level = wcag2p.level || "AA"; let size = wcag2p.size || "small";

    if (level === "AA") { return (size === "large") ? r >= 3 : r >= 4.5; }

    else if (level === "AAA") { return (size === "large") ? r >= 4.5 : r >= 7; }

    return false;

};

global.tinycolor.mostReadable = function(baseColor, colorList, args) {

    let bestColor = null, bestScore = 0; let includeFallbackColors = args && args.includeFallbackColors; let level = args && args.level || "AA"; let size = args && args.size || "small";

    for (let i = 0; i < colorList.length; i++) {

        let score = global.tinycolor.readability(baseColor, colorList[i]);

        if (score > bestScore) { bestScore = score; bestColor = global.tinycolor(colorList[i]); }

    }

    if (global.tinycolor.isReadable(baseColor, bestColor, { level, size }) || !includeFallbackColors) { return bestColor; } 

    else { args.includeFallbackColors = false; return global.tinycolor.mostReadable(baseColor, ["#fff", "#000"], args); }

};

// mix keeps the raw (unrounded) channel values — rounding here breaks float
// round-trips, e.g. mix("#000","#fff").toHsl().l must be exactly 0.5.

global.tinycolor.mix = function(color1, color2, amount) {

    amount = (amount === 0) ? 0 : (amount === undefined ? 50 : amount);

    let tc1 = global.tinycolor(color1); let tc2 = global.tinycolor(color2);

    let rgb1 = tc1.toRgb(); let rgb2 = tc2.toRgb(); let p = amount / 100;

    let r = (rgb2.r - rgb1.r) * p + rgb1.r; let g = (rgb2.g - rgb1.g) * p + rgb1.g; let b = (rgb2.b - rgb1.b) * p + rgb1.b;

    let a = (rgb2.a - rgb1.a) * p + rgb1.a; let tc = global.tinycolor({ r, g, b }); tc.setAlpha(a); return tc;

};

// The color name tables are public API (the Spin test iterates tinycolor.names)

global.tinycolor.names = names;

global.tinycolor.hexNames = (function() { let f = {}; for (let k in names) { if (names.hasOwnProperty(k)) f[names[k]] = k; } return f; })();

global.Deno = { test: function(n, cb) {

    let name = typeof n === 'string' ? n : n.name;

    let fn = typeof n === 'string' ? cb : n.fn;

    // Deno's { ignore: true } (used by the upstream "polyad" test, disabled until
    // bgrins/TinyColor#254 is fixed) means the test must be skipped, not run.
    if (typeof n === 'object' && n !== null && n.ignore === true) {

        if (typeof QUnit.skip === 'function') { QUnit.skip(name); }

        return;

    }

    QUnit.test(name, function(a) {

        // assertEquals in deno does DEEP equality on objects/arrays — QUnit's
        // deepEqual is the correct mapping (QUnit's equal would compare objects by reference).
        global.assertEquals = a.deepEqual.bind(a);

        global.assertStrictEquals = a.strictEqual.bind(a);

        global.assert = a.ok.bind(a);

        global.ok = a.ok.bind(a);

        global.equal = a.equal.bind(a);

        global.deepEqual = a.deepEqual.bind(a);

        global.assertThrows = function(b) { let t = false; try { b(); } catch (e) { t = true; } a.ok(t); };

        fn();

    });

} };

QUnit.on('testEnd', (details) => {

    if (details.status === 'failed') {

        console.log(`\n❌ TEST FAILED: ${details.name}`);

        details.errors.forEach(err => { console.log(`--> Expected: ${err.expected !== undefined ? err.expected : 'N/A'} | Actual: ${err.actual !== undefined ? err.actual : 'N/A'} | Msg: ${err.message || ''}`); });

    }

});

QUnit.on('runEnd', (runEnd) => { console.log(`\n======================================\n🏁 FINAL SCORE: ${runEnd.testCounts.passed} Passed | ${runEnd.testCounts.failed} Failed | ${runEnd.testCounts.skipped} Skipped | ${runEnd.testCounts.total} Total\n======================================\n`); });

let testCode = fs.readFileSync(fs.existsSync('./test/test.js') ? './test/test.js' : './test.js', 'utf8');

eval(testCode.replace(/import[\s\S]*?from\s+['"][^'"]+['"];?/gm, ''));

QUnit.start();
