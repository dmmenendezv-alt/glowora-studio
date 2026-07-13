import { Product } from "./types";

export const COSMETIC_PRODUCTS: Product[] = [
  {
    id: "glow-foundation-01",
    name: "Base de Maquillaje Luminous Silk",
    brand: "Glowora Paris",
    category: "bases",
    price: 39.99,
    rating: 4.8,
    description: "Una base líquida ultraligera y transpirable que proporciona un brillo natural satinado de segunda piel durante 16 horas. Formulada con ácido hialurónico hidratante.",
    shades: [
      { name: "Porcelana Fría 10", hex: "#fbebe0" },
      { name: "Marfil Cálido 20", hex: "#f7dfcf" },
      { name: "Beige Natural 30", hex: "#ebd0ba" },
      { name: "Dorado Medio 40", hex: "#dfbe9f" },
      { name: "Caramelo Bronce 50", hex: "#ca9f7c" },
      { name: "Cacao Profundo 60", hex: "#8a5d3f" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Luminoso Satinado",
      coverage: "Media Construible",
      skinType: "Seca, Mixta, Normal",
      keyIngredient: "Ácido Hialurónico y Micro-perlas"
    }
  },
  {
    id: "matte-foundation-02",
    name: "Base de Maquillaje Matte Perfection 24H",
    brand: "Glowora Paris",
    category: "bases",
    price: 36.50,
    rating: 4.7,
    description: "Fórmula de cobertura total y control de brillo extremo. Ideal para resistir la humedad y el sudor sin transferirse ni cuartearse. Libre de aceites.",
    shades: [
      { name: "Porcelana Mate 10", hex: "#fcf0e5" },
      { name: "Arena Neutro 25", hex: "#f1d4bb" },
      { name: "Miel Cálido 35", hex: "#e5bf9d" },
      { name: "Oliva Golden 45", hex: "#cca17b" },
      { name: "Almendra Bronceada 55", hex: "#b4835a" },
      { name: "Siena Oscuro 65", hex: "#7a4e2f" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Mate Terciopelo",
      coverage: "Alta Cobertura",
      skinType: "Grasa, Mixta",
      keyIngredient: "Niacinamida y Extracto de Té Verde"
    }
  },
  {
    id: "velvet-matte-lipstick-01",
    name: "Labial Velvet Matte Infusion",
    brand: "Glowora Milano",
    category: "labiales",
    price: 19.99,
    rating: 4.9,
    description: "Color de alta densidad en una sola pasada. Este labial mate cremoso no reseca gracias a su infusión de manteca de karité y extractos de aceites de frutas.",
    shades: [
      { name: "Rojo Carmesí (Crimson Rose)", hex: "#b81d24" },
      { name: "Rojo Terciopelo (Velvet Ruby)", hex: "#8c0d12" },
      { name: "Rosa Nude (Sweet Blossom)", hex: "#d37b7d" },
      { name: "Coral Durazno (Peachy Sunset)", hex: "#e26c5a" },
      { name: "Ciruela Silvestre (Wild Plum)", hex: "#5b1b30" },
      { name: "Café Latte (Warm Nude)", hex: "#ad7a68" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Mate Aterciopelado",
      coverage: "Completa Opaca",
      skinType: "Todo tipo",
      keyIngredient: "Manteca de Karité y Vitamina E"
    }
  },
  {
    id: "liquid-gloss-lipstick-02",
    name: "Laca Labial Satin Glaze Liquid",
    brand: "Glowora Milano",
    category: "labiales",
    price: 21.00,
    rating: 4.6,
    description: "La intensidad de un labial unida al brillo espejo de un gloss. Rellena visualmente los labios dándoles volumen e hidratación inmediata sin sensación pegajosa.",
    shades: [
      { name: "Miel Perlado (Pearl Honey)", hex: "#da937d" },
      { name: "Rosa Chicle (Barbie Glaze)", hex: "#e0537f" },
      { name: "Rojo Brillo (Mirror Scarlett)", hex: "#ce002a" },
      { name: "Cereza Intenso (Spiced Cherry)", hex: "#77071e" },
      { name: "Malva Sutil (Satin Mauve)", hex: "#af6c77" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1625093742435-6fa192b6fb10?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Ultra Brillante Espejo",
      coverage: "Media Satura",
      skinType: "Todo tipo",
      keyIngredient: "Aceite de Jojoba y Colágeno Vegano"
    }
  },
  {
    id: "golden-hour-palette-01",
    name: "Paleta de Sombras Golden Hour",
    brand: "Glowora Tokyo",
    category: "ojos",
    price: 34.00,
    rating: 4.9,
    description: "Paleta con 9 tonos altamente pigmentados inspirados en el atardecer dorado. Incluye sombras mate cremosas, satinados sedosos y glitters prensados multicromáticos.",
    shades: [
      { name: "Warm Gold & Earth", hex: "#d4af37" },
      { name: "Sunset Plum & Rosé", hex: "#ab4b5c" },
      { name: "Earthy Terracotta", hex: "#c36a43" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Mate, Metalizado y Multicromo",
      coverage: "Construible Súper Pigmentada",
      skinType: "Todo tipo de pieles",
      keyIngredient: "Micas de Seda Ultrafinas"
    }
  },
  {
    id: "liquid-blush-01",
    name: "Rubor Líquido Ambient Flush",
    brand: "Glowora Tokyo",
    category: "rubores",
    price: 24.50,
    rating: 4.8,
    description: "Fórmula híbrida crema-líquido que se funde en la piel al instante proporcionando un rubor natural saludable. Larga duración y difuminado impecable sin esfuerzo.",
    shades: [
      { name: "Rosa Tierno (Petal Pink)", hex: "#f6a7a6" },
      { name: "Durazno Suave (Soft Peach)", hex: "#f09673" },
      { name: "Mandarina Glow (Coral Breeze)", hex: "#e77953" },
      { name: "Baya Profunda (Berry Lush)", hex: "#a44a62" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1631730359575-38e4755d772b?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Radiante de aspecto jugoso",
      coverage: "Luminosa Difuminable",
      skinType: "Seca, Normal, Sensible",
      keyIngredient: "Extracto de Frambuesa y Squalane"
    }
  },
  {
    id: "bronzer-glow-01",
    name: "Bronceador Mineral Sunkissed Silk",
    brand: "Glowora Tokyo",
    category: "rubores",
    price: 28.00,
    rating: 4.7,
    description: "Polvo mineral horneado ultra-fino que imita la luz solar natural sobre tu rostro para esculpir y dar calidez de manera sutil e imperceptible.",
    shades: [
      { name: "Bronce Suave", hex: "#d5aa87" },
      { name: "Bronce Cálido Profundo", hex: "#aa7651" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Mate Natural o Satinado Suave",
      coverage: "Ligera Modulable",
      skinType: "Todo tipo",
      keyIngredient: "Aceite de Macadamia Horneado"
    }
  },
  {
    id: "mascara-infinite-lash",
    name: "Máscara de Pestañas Infinite Lash Lift",
    brand: "Glowora Paris",
    category: "mascaras",
    price: 22.50,
    rating: 4.9,
    description: "La máscara definitiva que alarga, da volumen extremo y eleva las pestañas desde la raíz durante 24 horas sin dejar grumos ni correrse. Fórmula resistente al agua.",
    shades: [
      { name: "Negro Obsidiana Profundo", hex: "#0b0c10" },
      { name: "Marrón Espresso Natural", hex: "#2b1a13" }
    ],
    defaultImage: "https://images.unsplash.com/photo-1512495976856-317006f2253b?auto=format&fit=crop&w=500&q=80",
    details: {
      finish: "Fijación y Alargamiento Extremo",
      coverage: "Volumen Tridimensional",
      skinType: "Ojos sensibles y usuarias de lentes de contacto",
      keyIngredient: "Queratina Vegana y Cera de Carnauba"
    }
  }
];
