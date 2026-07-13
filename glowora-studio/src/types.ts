export interface Product {
  id: string;
  name: string;
  brand: string;
  category: "bases" | "labiales" | "ojos" | "rubores" | "mascaras";
  price: number;
  rating: number;
  description: string;
  shades: { name: string; hex: string }[];
  defaultImage: string;
  details: {
    finish: string; // Mate, Satinado, Brillante, Luminoso, etc.
    coverage?: string; // Ligera, Media, Alta, Construible
    skinType: string; // Todo tipo, Grasa, Seca, Sensible
    keyIngredient: string;
  };
}

export interface CartItem {
  product: Product;
  selectedShade: { name: string; hex: string };
  quantity: number;
}

export interface BeautyAdvice {
  skinAnalysis: string;
  preSkincareRoutine: string[];
  idealColors: string[];
  applicationTips: string[];
  suggestedProductTypes: string[];
}

export interface SkinProfile {
  skinType: "Seca" | "Grasa" | "Mixta" | "Sensible" | "Normal";
  skinTone: "Claro" | "Medio" | "Bronceado" | "Oscuro";
  skinUndertone: "Cálido (Warm)" | "Frío (Cool)" | "Neutro";
  makeupGoal: "Natural (No-Makeup)" | "Glam de noche / Fiesta" | "Corporativo / Diario profesional" | "Alta Cobertura / Corrección";
  concerns: string[];
}
