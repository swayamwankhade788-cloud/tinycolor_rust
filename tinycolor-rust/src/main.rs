use clap::{Parser, Subcommand};
// Note: Ensure 'tinycolor_rust' matches the package name in your Cargo.toml
use tinycolor_rust::TinyColor;

#[derive(Parser)]
#[command(name = "tinycolor", version = "1.0", about = "Modernized TinyColor CLI")]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Convert a color to a specific format
    Convert {
        color: String,
        #[arg(short, long, default_value = "hex")]
        format: String,
    },
    /// Lighten a color by a given amount
    Lighten {
        color: String,
        #[arg(default_value_t = 10.0)]
        amount: f64,
    },
    /// Darken a color by a given amount
    Darken {
        color: String,
        #[arg(default_value_t = 10.0)]
        amount: f64,
    },
    /// Spin the hue of a color by a given amount
    Spin {
        color: String,
        #[arg(default_value_t = 0.0)]
        amount: f64,
    },
    /// Saturate a color by a given amount
    Saturate {
        color: String,
        #[arg(default_value_t = 10.0)]
        amount: f64,
    },
    /// Desaturate a color by a given amount
    Desaturate {
        color: String,
        #[arg(default_value_t = 10.0)]
        amount: f64,
    },
    /// Convert a color to greyscale
    Greyscale {
        color: String,
    },
    /// Brighten a color by a given amount
    Brighten {
        color: String,
        #[arg(default_value_t = 10.0)]
        amount: f64,
    },
    /// Get the complement of a color
    Complement { 
        color: String 
    },
    /// Get the split complement colors
    Splitcomplement { 
        color: String 
    },
    /// Get the triad colors
    Triad { 
        color: String 
    },
    /// Get the tetrad colors
    Tetrad { 
        color: String 
    },
    /// Get a polyad color scheme
    Polyad {
        color: String,
        #[arg(short, long, default_value_t = 4)]
        n: usize,
    },
    /// Get analogous colors
    Analogous {
        color: String,
        #[arg(short, long, default_value_t = 6)]
        results: usize,
        #[arg(short, long, default_value_t = 30.0)]
        slices: f64,
    },
    /// Get a monochromatic color scheme
    Monochromatic {
        color: String,
        #[arg(short, long, default_value_t = 6)]
        results: usize,
    },
}

fn main() {
    let cli = Cli::parse();

    match &cli.command {
        Commands::Convert { color, format } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }

            let output = match format.as_str() {
                "rgb" => tc.to_rgb_string(),
                "hsl" => tc.to_hsl_string(),
                "hsv" => tc.to_hsv_string(),
                _ => tc.to_hex_string(),
            };
            println!("{}", output);
        }
        Commands::Lighten { color, amount } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.lighten(*amount);
            println!("{}", tc.to_hex_string());
        }
        Commands::Darken { color, amount } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.darken(*amount);
            println!("{}", tc.to_hex_string());
        }
        Commands::Spin { color, amount } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.spin(*amount);
            println!("{}", tc.to_hex_string());
        }
        Commands::Saturate { color, amount } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.saturate(*amount);
            println!("{}", tc.to_hex_string());
        }
        Commands::Desaturate { color, amount } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.desaturate(*amount);
            println!("{}", tc.to_hex_string());
        }
        Commands::Greyscale { color } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.greyscale();
            println!("{}", tc.to_hex_string());
        }
        Commands::Brighten { color, amount } => {
            let mut tc = TinyColor::new(color);
            if !tc.is_valid {
                eprintln!("Error: Invalid color string.");
                std::process::exit(1);
            }
            tc.brighten(*amount);
            println!("{}", tc.to_hex_string());
        }
        Commands::Complement { color } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            println!("{}", tc.complement().to_hex_string());
        }
        Commands::Splitcomplement { color } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            let res = tc.splitcomplement().into_iter().map(|c| c.to_hex_string()).collect::<Vec<_>>().join(" ");
            println!("{}", res);
        }
        Commands::Triad { color } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            let res = tc.triad().into_iter().map(|c| c.to_hex_string()).collect::<Vec<_>>().join(" ");
            println!("{}", res);
        }
        Commands::Tetrad { color } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            let res = tc.tetrad().into_iter().map(|c| c.to_hex_string()).collect::<Vec<_>>().join(" ");
            println!("{}", res);
        }
        Commands::Polyad { color, n } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            let res = tc.polyad(*n).into_iter().map(|c| c.to_hex_string()).collect::<Vec<_>>().join(" ");
            println!("{}", res);
        }
        Commands::Analogous { color, results, slices } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            let res = tc.analogous(*results, *slices).into_iter().map(|c| c.to_hex_string()).collect::<Vec<_>>().join(" ");
            println!("{}", res);
        }
        Commands::Monochromatic { color, results } => {
            let tc = TinyColor::new(color);
            if !tc.is_valid { 
                eprintln!("Error: Invalid color string."); 
                std::process::exit(1); 
            }
            let res = tc.monochromatic(*results).into_iter().map(|c| c.to_hex_string()).collect::<Vec<_>>().join(" ");
            println!("{}", res);
        }
    }
}