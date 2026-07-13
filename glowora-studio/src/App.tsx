import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  ShoppingBag,
  User,
  Check,
  Star,
  Trash2,
  Plus,
  Minus,
  ChevronRight,
  Eye,
  Activity,
  Heart,
  X,
  Search,
  RefreshCw,
  Sliders,
  Clock,
  ExternalLink,
  HelpCircle,
  TrendingUp,
  ShieldCheck,
  Award,
  AlertTriangle,
  ArrowRight
} from "lucide-react";
import { COSMETIC_PRODUCTS } from "./data";
import { Product, CartItem, BeautyAdvice, SkinProfile } from "./types";

export default function App() {
  // --- Estados de Navegación ---
  const [activeTab, setActiveTab] = useState<"catalog" | "advisor" | "routine" | "about">("catalog");
  const [cartOpen, setCartOpen] = useState(false);

  // --- Estados del Carrito ---
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("glowora_cart");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("glowora_cart", JSON.stringify(cart));
  }, [cart]);

  // --- Estados del Catálogo y Probador Virtual ---
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product>(COSMETIC_PRODUCTS[0]);
  const [selectedShadeIndex, setSelectedShadeIndex] = useState(0);

  // Estados de "Probador Virtual" (Virtual Try-on) guardados para la cara interactiva
  const [virtualLips, setVirtualLips] = useState({ name: "Natural", hex: "#e07a7a", opacity: 0.2 });
  const [virtualBlush, setVirtualBlush] = useState({ name: "Natural", hex: "#f0a79e", opacity: 0.1 });
  const [virtualEyeshadow, setVirtualEyeshadow] = useState({ name: "Natural", hex: "#ebdcd0", opacity: 0.1 });
  const [virtualFoundation, setVirtualFoundation] = useState({ name: "Medio", hex: "#dfbe9f" });
  const [virtualMascara, setVirtualMascara] = useState({ name: "Natural", hex: "#0b0c10", thickness: 1 });

  // Sincronizar selección del catálogo con el probador virtual al cambiar de sombra o producto
  useEffect(() => {
    if (!selectedProduct) return;
    const currentShade = selectedProduct.shades[selectedShadeIndex] || selectedProduct.shades[0];
    
    if (selectedProduct.category === "labiales") {
      setVirtualLips({ name: currentShade.name, hex: currentShade.hex, opacity: 0.95 });
    } else if (selectedProduct.category === "rubores") {
      setVirtualBlush({ name: currentShade.name, hex: currentShade.hex, opacity: 0.65 });
    } else if (selectedProduct.category === "ojos") {
      setVirtualEyeshadow({ name: currentShade.name, hex: currentShade.hex, opacity: 0.8 });
    } else if (selectedProduct.category === "bases") {
      setVirtualFoundation({ name: currentShade.name, hex: currentShade.hex });
    } else if (selectedProduct.category === "mascaras") {
      setVirtualMascara({ 
        name: currentShade.name, 
        hex: currentShade.hex, 
        thickness: currentShade.name.includes("Negro") ? 2.5 : 1.8 
      });
    }
  }, [selectedProduct, selectedShadeIndex]);

  // --- Estados del Asesor de Belleza IA (Gemini) ---
  const [skinProfile, setSkinProfile] = useState<SkinProfile>({
    skinType: "Normal",
    skinTone: "Medio",
    skinUndertone: "Neutro",
    makeupGoal: "Natural (No-Makeup)",
    concerns: []
  });
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [adviceResult, setAdviceResult] = useState<BeautyAdvice | null>(() => {
    const saved = localStorage.getItem("glowora_advice");
    return saved ? JSON.parse(saved) : null;
  });
  const [advisorError, setAdvisorError] = useState<string | null>(null);

  // Rotador de mensajes simpáticos para el loader de IA
  const loaderMessages = [
    "Estudiando la armonía de tus subtonos...",
    "Analizando los activos idóneos para tu tipo de piel...",
    "Buscando las texturas ideales en nuestro catálogo...",
    "Personalizando técnicas de aplicación profesional...",
    "Creando tu blueprint de belleza Glowora..."
  ];

  useEffect(() => {
    let interval: any;
    if (advisorLoading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loaderMessages.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [advisorLoading]);

  // Enviar perfil al servidor
  const handleGetBeautyAdvice = async () => {
    setAdvisorLoading(true);
    setAdvisorError(null);
    setLoadingStep(0);

    try {
      const response = await fetch("/api/beauty-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(skinProfile),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Ocurrió un error en el servidor.");
      }

      const data: BeautyAdvice = await response.json();
      setAdviceResult(data);
      localStorage.setItem("glowora_advice", JSON.stringify(data));
      
      // Auto aplicar recomendaciones de tono de base si coincide con la sugerencia
      if (skinProfile.skinTone === "Claro") {
        setVirtualFoundation({ name: "Marfil Cálido 20", hex: "#f7dfcf" });
      } else if (skinProfile.skinTone === "Medio") {
        setVirtualFoundation({ name: "Beige Natural 30", hex: "#ebd0ba" });
      } else if (skinProfile.skinTone === "Bronceado") {
        setVirtualFoundation({ name: "Caramelo Bronce 50", hex: "#ca9f7c" });
      } else {
        setVirtualFoundation({ name: "Cacao Profundo 60", hex: "#8a5d3f" });
      }

    } catch (err: any) {
      console.error(err);
      setAdvisorError(err.message || "No se pudo conectar con el Asesor de IA. Por favor, asegúrate de configurar tu GEMINI_API_KEY en la sección de Secrets.");
    } finally {
      setAdvisorLoading(false);
    }
  };

  const handleResetAdvice = () => {
    setAdviceResult(null);
    localStorage.removeItem("glowora_advice");
  };

  // --- Estados de la Rutina de Maquillaje Interactiva ---
  const [routineSteps, setRoutineSteps] = useState([
    { id: 1, title: "Limpieza e Hidratación", desc: "Aplica serum hidratante de ácido hialurónico y crema ligera para evitar zonas secas.", category: "Prep", done: false },
    { id: 2, title: "Protección Solar o Primer", desc: "Usa un primer adecuado a tu tipo de piel (matificante para grasa, nutritivo para seca).", category: "Prep", done: false },
    { id: 3, title: "Base de Maquillaje", desc: "Aplica a toques suaves con esponja húmeda desde el centro de la cara hacia afuera.", category: "Base", done: false },
    { id: 4, title: "Corrector de Ojeras", desc: "Difumina en forma de triángulo invertido debajo de los ojos y sella suavemente.", category: "Base", done: false },
    { id: 5, title: "Fijación con Polvos", desc: "Aplica polvo translúcido solo en la zona T si tu piel tiene tendencia grasa.", category: "Base", done: false },
    { id: 6, title: "Sombras y Máscara de Pestañas", desc: "Aplica un tono de transición en la cuenca y define la mirada con la máscara Infinite Lash.", category: "Ojos", done: false },
    { id: 7, title: "Rubor e Iluminador", desc: "Aplica en las manzanas de las mejillas difuminando hacia la sien para un efecto lifting.", category: "Mejillas", done: false },
    { id: 8, title: "Labios de Impacto", desc: "Delinea sutilmente y aplica tu labial Velvet Matte para sellar el look.", category: "Labios", done: false },
  ]);

  const toggleRoutineStep = (id: number) => {
    setRoutineSteps(prev =>
      prev.map(step => step.id === id ? { ...step, done: !step.done } : step)
    );
  };

  const routineProgress = useMemo(() => {
    const doneCount = routineSteps.filter(s => s.done).length;
    return Math.round((doneCount / routineSteps.length) * 100);
  }, [routineSteps]);

  // --- Funciones del Carrito ---
  const addToCart = (product: Product, shadeIndex: number) => {
    const shade = product.shades[shadeIndex] || product.shades[0];
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.selectedShade.name === shade.name
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.selectedShade.name === shade.name
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, selectedShade: shade, quantity: 1 }];
    });
    // Notificación visual rápida
    setCartOpen(true);
  };

  const updateCartQuantity = (productId: string, shadeName: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.selectedShade.name === shadeName) {
            return { ...item, quantity: Math.max(1, item.quantity + delta) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string, shadeName: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.selectedShade.name === shadeName))
    );
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  }, [cart]);

  // --- Filtrado de Productos ---
  const filteredProducts = useMemo(() => {
    return COSMETIC_PRODUCTS.filter((product) => {
      const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, searchQuery]);

  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const handleCheckout = () => {
    setCheckoutSuccess(true);
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2C2523] font-sans antialiased selection:bg-[#EEDFDE] selection:text-[#5C3C3B]">
      
      {/* --- HEADER PREMIUM --- */}
      <nav className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#EEDFDE] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#9C7170] to-[#E9C3C1] flex items-center justify-center text-white font-serif font-semibold text-lg shadow-md shadow-[#9C7170]/10">
              G
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-wide text-[#5C3C3B]">Glowora</span>
              <span className="text-xs font-mono text-[#9C7170] block uppercase tracking-widest -mt-1">Studio</span>
            </div>
          </div>

          {/* Enlaces de pestañas */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <button
              onClick={() => setActiveTab("catalog")}
              className={`transition-colors cursor-pointer ${
                activeTab === "catalog" ? "text-[#9C7170] font-bold" : "text-[#5C4D4A] hover:text-[#9C7170]"
              }`}
            >
              Catálogo de Lujo
            </button>
            <button
              onClick={() => setActiveTab("advisor")}
              className={`transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === "advisor" ? "text-[#9C7170] font-bold" : "text-[#5C4D4A] hover:text-[#9C7170]"
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#C19B9A]" />
              Asesor de Belleza IA
            </button>
            <button
              onClick={() => setActiveTab("routine")}
              className={`transition-colors cursor-pointer ${
                activeTab === "routine" ? "text-[#9C7170] font-bold" : "text-[#5C4D4A] hover:text-[#9C7170]"
              }`}
            >
              Rutina Interactiva
            </button>
            <button
              onClick={() => setActiveTab("about")}
              className={`transition-colors cursor-pointer ${
                activeTab === "about" ? "text-[#9C7170] font-bold" : "text-[#5C4D4A] hover:text-[#9C7170]"
              }`}
            >
              Sobre la Marca
            </button>
          </div>

          {/* Carrito e indicadores */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 rounded-full hover:bg-[#EEDFDE]/50 transition-colors cursor-pointer text-[#5C4D4A]"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-[#9C7170] text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-[#FAF6F0]">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
            <span className="text-sm font-mono font-medium text-[#9C7170] hidden sm:block">
              {cartTotal > 0 ? `$${cartTotal.toFixed(2)}` : "$0.00"}
            </span>
          </div>
        </div>

        {/* Menú móvil */}
        <div className="md:hidden flex justify-around mt-4 pt-3 border-t border-[#EEDFDE] text-xs font-medium">
          <button
            onClick={() => setActiveTab("catalog")}
            className={`py-1 px-2 rounded-md ${activeTab === "catalog" ? "text-[#9C7170] font-bold bg-[#EEDFDE]/30" : "text-[#5C4D4A]"}`}
          >
            Catálogo
          </button>
          <button
            onClick={() => setActiveTab("advisor")}
            className={`py-1 px-2 rounded-md flex items-center gap-1 ${activeTab === "advisor" ? "text-[#9C7170] font-bold bg-[#EEDFDE]/30" : "text-[#5C4D4A]"}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9C7170]" />
            Asesor IA
          </button>
          <button
            onClick={() => setActiveTab("routine")}
            className={`py-1 px-2 rounded-md ${activeTab === "routine" ? "text-[#9C7170] font-bold bg-[#EEDFDE]/30" : "text-[#5C4D4A]"}`}
          >
            Rutina
          </button>
          <button
            onClick={() => setActiveTab("about")}
            className={`py-1 px-2 rounded-md ${activeTab === "about" ? "text-[#9C7170] font-bold bg-[#EEDFDE]/30" : "text-[#5C4D4A]"}`}
          >
            Nosotros
          </button>
        </div>
      </nav>

      {/* --- HERO BANNER DE PRESENTACIÓN --- */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#FAF1ED] to-[#FAF6F0] border-b border-[#EEDFDE] py-10 sm:py-14 px-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#EEDFDE]/40 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-10 left-10 w-96 h-96 bg-[#FAF1ED]/60 rounded-full blur-3xl -z-10" />

        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs uppercase tracking-widest text-[#9C7170] font-bold font-mono">
              La Nueva Era del Maquillaje de Alta Gama
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif font-normal tracking-tight text-[#422C2B] mt-3">
              Belleza de Precisión <span className="font-serif italic text-[#9C7170]">Personalizada</span>
            </h1>
            <p className="max-w-xl mx-auto text-[#6E5D5A] text-sm sm:text-base mt-4 leading-relaxed">
              Explora nuestra colección de alta costura cosmética y utiliza nuestro <strong className="text-[#9C7170]">Asesor Inteligente Gemini AI</strong> para diagnosticar tu tono y recibir un blueprint exclusivo de aplicación.
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <button
              onClick={() => setActiveTab("advisor")}
              className="px-6 py-3 rounded-full bg-[#9C7170] hover:bg-[#835C5B] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Probar Asesor de Belleza IA
            </button>
            <button
              onClick={() => setActiveTab("routine")}
              className="px-6 py-3 rounded-full border border-[#9C7170] text-[#9C7170] hover:bg-[#EEDFDE]/30 text-xs font-bold tracking-wider uppercase transition-all cursor-pointer"
            >
              Aprender Rutina Paso a Paso
            </button>
          </div>
        </div>
      </header>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <AnimatePresence mode="wait">
          
          {/* TAB: CATALOG (CATALOGO DE LUJO + PROBADOR VIRTUAL) */}
          {activeTab === "catalog" && (
            <motion.div
              key="catalog-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10"
            >
              {/* Sección Izquierda: Catálogo y Filtros (7 columnas) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                
                {/* Filtros y Buscador */}
                <div className="bg-white rounded-2xl border border-[#EEDFDE]/80 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  
                  {/* Buscador */}
                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Buscar producto..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#EEDFDE] focus:outline-none focus:ring-2 focus:ring-[#9C7170]/20 focus:border-[#9C7170] transition-all bg-[#FAF6F0]/30 font-medium"
                    />
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#9C7170]/60" />
                  </div>

                  {/* Filtros de Categoría */}
                  <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                    {[
                      { id: "all", label: "Todos" },
                      { id: "bases", label: "Rostro" },
                      { id: "labiales", label: "Labios" },
                      { id: "ojos", label: "Ojos" },
                      { id: "rubores", label: "Mejillas" },
                      { id: "mascaras", label: "Pestañas" }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                          categoryFilter === cat.id
                            ? "bg-[#9C7170] text-white shadow-sm"
                            : "bg-[#FAF6F0] text-[#5C4D4A] border border-[#EEDFDE]/60 hover:bg-[#EEDFDE]/40"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                </div>

                {/* Grid de Productos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col group ${
                          selectedProduct.id === product.id
                            ? "border-[#9C7170] ring-1 ring-[#9C7170]/40 shadow-md shadow-[#9C7170]/5"
                            : "border-[#EEDFDE]/60 hover:border-[#9C7170]/50 hover:shadow-md"
                        }`}
                      >
                        {/* Imagen del Producto */}
                        <div className="relative h-44 overflow-hidden bg-slate-100">
                          <img
                            src={product.defaultImage}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-2.5 left-2.5 bg-[#FAF6F0] border border-[#EEDFDE] text-[#9C7170] text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full">
                            {product.brand}
                          </div>
                          
                          {/* Botón de Selección del Probador */}
                          <button
                            onClick={() => {
                              setSelectedProduct(product);
                              setSelectedShadeIndex(0);
                            }}
                            className="absolute bottom-2.5 right-2.5 bg-[#FAF6F0]/90 backdrop-blur hover:bg-white text-[#5C4D4A] hover:text-[#9C7170] p-1.5 rounded-full border border-[#EEDFDE] text-[10px] font-bold flex items-center gap-1 shadow transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Pruébalo
                          </button>
                        </div>

                        {/* Detalles */}
                        <div className="p-4 flex flex-col flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-mono text-[#9C7170] font-bold">
                              {product.category === "bases" ? "Rostro" : product.category === "labiales" ? "Labios" : product.category === "ojos" ? "Ojos" : product.category === "rubores" ? "Rubor / Bronceador" : "Máscara de pestañas"}
                            </span>
                            <div className="flex items-center text-amber-500 text-xs">
                              <Star className="w-3 h-3 fill-amber-500 stroke-amber-500 mr-0.5" />
                              <span className="font-bold">{product.rating}</span>
                            </div>
                          </div>

                          <h3 className="font-serif text-sm font-bold text-[#422C2B] mt-1 line-clamp-1">
                            {product.name}
                          </h3>
                          <p className="text-[11px] text-[#807270] mt-1 line-clamp-2 leading-relaxed">
                            {product.description}
                          </p>

                          {/* Selección de tonos rápida */}
                          <div className="flex items-center gap-1.5 mt-3 overflow-x-auto pb-1">
                            {product.shades.map((shade, sIdx) => (
                              <button
                                key={shade.name}
                                title={shade.name}
                                onClick={() => {
                                  setSelectedProduct(product);
                                  setSelectedShadeIndex(sIdx);
                                }}
                                className={`w-4 h-4 rounded-full border transition-all cursor-pointer shrink-0 ${
                                  selectedProduct.id === product.id && selectedShadeIndex === sIdx
                                    ? "ring-2 ring-[#9C7170] scale-110"
                                    : "border-black/10 hover:scale-105"
                                }`}
                                style={{ backgroundColor: shade.hex }}
                              />
                            ))}
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#FAF1ED] flex items-center justify-between">
                            <span className="font-mono font-bold text-[#422C2B]">
                              ${product.price.toFixed(2)}
                            </span>
                            
                            <button
                              onClick={() => addToCart(product, selectedProduct.id === product.id ? selectedShadeIndex : 0)}
                              className="px-3 py-1.5 rounded-lg bg-[#FAF1ED] hover:bg-[#EEDFDE] border border-[#EEDFDE] text-[#9C7170] hover:text-[#5C3C3B] text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                            >
                              Añadir al Bolso
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-[#EEDFDE]/60">
                      <AlertTriangle className="w-8 h-8 text-[#9C7170]/60 mx-auto" />
                      <p className="text-xs text-[#807270] font-medium mt-2">
                        No encontramos cosméticos que coincidan con tu búsqueda.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setCategoryFilter("all");
                        }}
                        className="text-xs font-bold text-[#9C7170] hover:underline mt-2 cursor-pointer"
                      >
                        Limpiar filtros
                      </button>
                    </div>
                  )}
                </div>

              </div>

              {/* Sección Derecha: Probador Virtual en Tiempo Real (5 columnas) */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                <div className="bg-white rounded-3xl border border-[#EEDFDE] p-6 shadow-sm sticky top-28">
                  <div className="flex items-center gap-2 pb-4 border-b border-[#EEDFDE]">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <h2 className="text-sm uppercase tracking-widest font-mono text-[#5C3C3B] font-bold">
                      Probador de Maquillaje Virtual
                    </h2>
                  </div>

                  {/* Render del SVG interactivo de la modelo */}
                  <div className="bg-gradient-to-b from-[#FAF1ED] to-white rounded-2xl p-6 border border-[#EEDFDE]/40 mt-5 flex items-center justify-center relative overflow-hidden">
                    
                    {/* El Avatar SVG */}
                    <div className="relative">
                      <svg viewBox="0 0 200 240" className="w-48 h-56 mx-auto drop-shadow-xl">
                        {/* Cabello de fondo */}
                        <path d="M40,100 C40,40 160,40 160,100 C160,130 150,160 150,190 C150,200 140,210 130,210 C120,180 80,180 70,210 C60,210 50,200 50,190 C50,160 40,130 40,100 Z" fill="#201515" />
                        
                        {/* Cuello */}
                        <rect x="85" y="150" width="30" height="40" fill={virtualFoundation.hex} rx="5" className="transition-all duration-300" />
                        
                        {/* Hombros */}
                        <path d="M50,210 C50,180 85,180 85,180 L115,180 C115,180 150,180 150,210 Z" fill="#ebd6c9" opacity="0.4" />
                        
                        {/* Rostro base */}
                        <path d="M60,100 C60,60 140,60 140,100 C140,140 125,165 100,165 C75,165 60,140 60,100 Z" fill={virtualFoundation.hex} className="transition-all duration-300" />
                        
                        {/* Orejas */}
                        <circle cx="58" cy="108" r="7" fill={virtualFoundation.hex} />
                        <circle cx="142" cy="108" r="7" fill={virtualFoundation.hex} />
                        
                        {/* Rubor (Cheeks) */}
                        <ellipse cx="78" cy="122" rx="14" ry="10" fill={virtualBlush.hex} opacity={virtualBlush.opacity} className="transition-all duration-300" />
                        <ellipse cx="122" cy="122" rx="14" ry="10" fill={virtualBlush.hex} opacity={virtualBlush.opacity} className="transition-all duration-300" />
                        
                        {/* Ojos (Base de ojos blanca) */}
                        <ellipse cx="80" cy="98" rx="12" ry="6" fill="#ffffff" />
                        <ellipse cx="120" cy="98" rx="12" ry="6" fill="#ffffff" />
                        
                        {/* Sombras de ojos (Eyeshadow) */}
                        <path d="M68,98 C68,91 92,91 92,98 Z" fill={virtualEyeshadow.hex} opacity={virtualEyeshadow.opacity} className="transition-all duration-300" />
                        <path d="M108,98 C108,91 132,91 132,98 Z" fill={virtualEyeshadow.hex} opacity={virtualEyeshadow.opacity} className="transition-all duration-300" />
                        
                        {/* Iris */}
                        <circle cx="80" cy="98" r="5" fill="#5c4433" />
                        <circle cx="120" cy="98" r="5" fill="#5c4433" />
                        
                        {/* Pupilas */}
                        <circle cx="80" cy="98" r="2.5" fill="#111111" />
                        <circle cx="120" cy="98" r="2.5" fill="#111111" />
                        <circle cx="78" cy="96" r="1" fill="#ffffff" />
                        <circle cx="118" cy="96" r="1" fill="#ffffff" />
                        
                        {/* Pestañas (Mascara) */}
                        <path d="M66,95 Q80,88 94,95" stroke={virtualMascara.hex} strokeWidth={virtualMascara.thickness} fill="none" className="transition-all duration-300" />
                        <path d="M106,95 Q120,88 134,95" stroke={virtualMascara.hex} strokeWidth={virtualMascara.thickness} fill="none" className="transition-all duration-300" />
                        
                        {/* Cejas */}
                        <path d="M68,88 Q80,82 92,88" stroke="#1f1412" strokeWidth="2" fill="none" strokeLinecap="round" />
                        <path d="M108,88 Q120,82 132,88" stroke="#1f1412" strokeWidth="2" fill="none" strokeLinecap="round" />
                        
                        {/* Nariz */}
                        <path d="M97,112 C97,118 103,118 103,112" stroke="#d49a7a" strokeWidth="1" fill="none" />
                        
                        {/* Labios (Lipstick) */}
                        <path d="M82,136 C88,131 100,131 100,136 C100,131 112,131 118,136 C118,143 100,146 100,146 C100,146 82,143 82,136 Z" fill={virtualLips.hex} opacity={virtualLips.opacity} className="transition-all duration-300" />
                        <line x1="82" y1="136" x2="118" y2="136" stroke="#5c060a" strokeWidth="0.5" opacity={virtualLips.opacity} />
                      </svg>
                    </div>

                    {/* Leyenda de capas aplicadas en tiempo real */}
                    <div className="absolute bottom-3 left-3 flex flex-col gap-0.5 bg-white/85 backdrop-blur p-2.5 rounded-lg border border-[#EEDFDE] text-[9px] font-mono leading-none">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: virtualFoundation.hex }} />
                        <span>Rostro: {virtualFoundation.name}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: virtualLips.hex }} />
                        <span>Labios: {virtualLips.name}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: virtualBlush.hex }} />
                        <span>Mejillas: {virtualBlush.name}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: virtualEyeshadow.hex }} />
                        <span>Ojos: {virtualEyeshadow.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Panel de Selección Activo */}
                  {selectedProduct && (
                    <div className="mt-5 p-4 bg-[#FAF6F0]/60 rounded-2xl border border-[#EEDFDE]/80">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#5C3C3B] uppercase tracking-wider text-[10px]">Producto Activo</span>
                        <span className="text-[10px] font-mono bg-[#EEDFDE] px-2 py-0.5 rounded-full text-[#9C7170]">
                          {selectedProduct.brand}
                        </span>
                      </div>

                      <h4 className="font-serif text-sm font-bold text-[#422C2B] mt-1">
                        {selectedProduct.name}
                      </h4>

                      {/* Detalles técnicos */}
                      <div className="grid grid-cols-2 gap-2 mt-3 text-[10px]">
                        <div className="bg-white p-2 rounded-lg border border-[#EEDFDE]/40">
                          <span className="text-[#807270] block">Acabado:</span>
                          <span className="font-semibold text-[#5C4D4A]">{selectedProduct.details.finish}</span>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-[#EEDFDE]/40">
                          <span className="text-[#807270] block">Ingrediente:</span>
                          <span className="font-semibold text-[#5C4D4A] truncate block">{selectedProduct.details.keyIngredient}</span>
                        </div>
                      </div>

                      {/* Selector de tonos con nombre */}
                      <div className="mt-4">
                        <span className="text-[10px] uppercase font-bold text-[#807270] tracking-wider block">
                          Tono seleccionado: <strong className="text-[#9C7170]">{selectedProduct.shades[selectedShadeIndex]?.name || selectedProduct.shades[0].name}</strong>
                        </span>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {selectedProduct.shades.map((shade, sIdx) => (
                            <button
                              key={shade.name}
                              onClick={() => setSelectedShadeIndex(sIdx)}
                              className={`w-6 h-6 rounded-full border shadow-inner transition-all cursor-pointer relative ${
                                selectedShadeIndex === sIdx
                                  ? "ring-2 ring-[#9C7170] scale-110"
                                  : "border-black/10 hover:scale-105"
                              }`}
                              style={{ backgroundColor: shade.hex }}
                            >
                              {selectedShadeIndex === sIdx && (
                                <Check className="w-3.5 h-3.5 text-white stroke-[3] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => addToCart(selectedProduct, selectedShadeIndex)}
                        className="w-full bg-[#9C7170] hover:bg-[#835C5B] text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider mt-4 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        Agregar Tono al Bolso — ${selectedProduct.price.toFixed(2)}
                      </button>
                    </div>
                  )}

                  {/* Botón de Resetear Maquillaje */}
                  <button
                    onClick={() => {
                      setVirtualLips({ name: "Natural", hex: "#e07a7a", opacity: 0.2 });
                      setVirtualBlush({ name: "Natural", hex: "#f0a79e", opacity: 0.1 });
                      setVirtualEyeshadow({ name: "Natural", hex: "#ebdcd0", opacity: 0.1 });
                      setVirtualFoundation({ name: "Medio", hex: "#dfbe9f" });
                      setVirtualMascara({ name: "Natural", hex: "#0b0c10", thickness: 1 });
                    }}
                    className="w-full border border-dashed border-[#9C7170]/40 hover:border-[#9C7170] text-[#9C7170] text-[10px] font-bold uppercase py-2 rounded-xl transition-all mt-3 cursor-pointer"
                  >
                    Desmaquillar Rostro / Reiniciar Probador
                  </button>

                </div>

              </div>
            </motion.div>
          )}

          {/* TAB: ASESOR DE BELLEZA IA (GEMINI) */}
          {activeTab === "advisor" && (
            <motion.div
              key="advisor-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-4xl mx-auto"
            >
              
              {!adviceResult ? (
                <div className="bg-white rounded-3xl border border-[#EEDFDE] p-6 sm:p-8 shadow-sm">
                  
                  <div className="flex items-center gap-3 pb-4 border-b border-[#EEDFDE]">
                    <div className="w-10 h-10 rounded-2xl bg-[#EEDFDE]/60 flex items-center justify-center text-[#9C7170]">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-[#422C2B]">
                        Asesor Científico de Belleza IA
                      </h2>
                      <p className="text-xs text-[#807270] mt-0.5">
                        Tecnología de Inteligencia Artificial Gemini de Google para analizar tu complexión.
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#6E5D5A] leading-relaxed my-5">
                    Completa tu perfil de piel. Nuestro modelo experto examinará tu tono, subtono y tipo de cutis para generar recomendaciones con rigor dermatológico, técnicas de aplicación personalizadas y las gamas de color que te darán máxima armonía.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Tipo de Piel */}
                    <div>
                      <label className="block text-xs uppercase font-bold text-[#5C4D4A] tracking-wider mb-2">
                        1. Tipo de Piel
                      </label>
                      <select
                        value={skinProfile.skinType}
                        onChange={(e) => setSkinProfile(prev => ({ ...prev, skinType: e.target.value as any }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEDFDE] focus:outline-none focus:ring-2 focus:ring-[#9C7170]/20 focus:border-[#9C7170] text-xs font-semibold text-[#5C4D4A] bg-[#FAF6F0]/30"
                      >
                        <option value="Normal">Normal — Equilibrada y dócil</option>
                        <option value="Seca">Seca — Sensación tirante y opaca</option>
                        <option value="Grasa">Grasa — Brillos y poros dilatados</option>
                        <option value="Mixta">Mixta — Zona T grasa, mejillas secas</option>
                        <option value="Sensible">Sensible — Tendencia a rojeces e irritaciones</option>
                      </select>
                    </div>

                    {/* Tono de Piel */}
                    <div>
                      <label className="block text-xs uppercase font-bold text-[#5C4D4A] tracking-wider mb-2">
                        2. Tono de Piel
                      </label>
                      <select
                        value={skinProfile.skinTone}
                        onChange={(e) => setSkinProfile(prev => ({ ...prev, skinTone: e.target.value as any }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEDFDE] focus:outline-none focus:ring-2 focus:ring-[#9C7170]/20 focus:border-[#9C7170] text-xs font-semibold text-[#5C4D4A] bg-[#FAF6F0]/30"
                      >
                        <option value="Claro">Claro — Porcelana / Marfil</option>
                        <option value="Medio">Medio — Arena / Beige natural</option>
                        <option value="Bronceado">Bronceado — Dorado / Oliva</option>
                        <option value="Oscuro">Oscuro — Almendra / Café profundo</option>
                      </select>
                    </div>

                    {/* Subtono */}
                    <div>
                      <label className="block text-xs uppercase font-bold text-[#5C4D4A] tracking-wider mb-2">
                        3. Subtono
                      </label>
                      <select
                        value={skinProfile.skinUndertone}
                        onChange={(e) => setSkinProfile(prev => ({ ...prev, skinUndertone: e.target.value as any }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEDFDE] focus:outline-none focus:ring-2 focus:ring-[#9C7170]/20 focus:border-[#9C7170] text-xs font-semibold text-[#5C4D4A] bg-[#FAF6F0]/30"
                      >
                        <option value="Cálido (Warm)">Cálido — Venas verdosas, joyería dorada favorece</option>
                        <option value="Frío (Cool)">Frío — Venas azuladas, joyería plateada favorece</option>
                        <option value="Neutro">Neutro — Mezcla equilibrada</option>
                      </select>
                    </div>

                    {/* Objetivo de Maquillaje */}
                    <div>
                      <label className="block text-xs uppercase font-bold text-[#5C4D4A] tracking-wider mb-2">
                        4. Enfoque de Maquillaje
                      </label>
                      <select
                        value={skinProfile.makeupGoal}
                        onChange={(e) => setSkinProfile(prev => ({ ...prev, makeupGoal: e.target.value as any }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEDFDE] focus:outline-none focus:ring-2 focus:ring-[#9C7170]/20 focus:border-[#9C7170] text-xs font-semibold text-[#5C4D4A] bg-[#FAF6F0]/30"
                      >
                        <option value="Natural (No-Makeup)">Natural (No-Makeup look fresco)</option>
                        <option value="Glam de noche / Fiesta">Glam de noche / Fiesta (Elegancia y fijación)</option>
                        <option value="Corporativo / Diario profesional">Diario profesional (Acabado mate de larga duración)</option>
                        <option value="Alta Cobertura / Corrección">Alta Cobertura / Corrección de imperfecciones o acné</option>
                      </select>
                    </div>
                  </div>

                  {/* Preocupaciones (Multiselect) */}
                  <div className="mt-6">
                    <label className="block text-xs uppercase font-bold text-[#5C4D4A] tracking-wider mb-3">
                      5. Preocupaciones de la Piel (Selecciona las que apliquen)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Deshidratación",
                        "Brillo excesivo",
                        "Poros dilatados",
                        "Rojeces / Sensibilidad",
                        "Líneas de expresión",
                        "Manchas oscuras / Ojeras"
                      ].map((item) => {
                        const isSelected = skinProfile.concerns.includes(item);
                        return (
                          <button
                            key={item}
                            onClick={() => {
                              setSkinProfile(prev => ({
                                ...prev,
                                concerns: isSelected
                                  ? prev.concerns.filter(c => c !== item)
                                  : [...prev.concerns, item]
                              }));
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                              isSelected
                                ? "bg-[#9C7170]/10 border-[#9C7170] text-[#9C7170]"
                                : "bg-[#FAF6F0]/40 border-[#EEDFDE] text-[#5C4D4A] hover:bg-[#EEDFDE]/20"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mensaje de API Key en Settings */}
                  <div className="mt-6 p-4 rounded-xl bg-[#FAF1ED] border border-[#EEDFDE] text-xs text-[#807270] flex items-start gap-2.5">
                    <HelpCircle className="w-4 h-4 text-[#9C7170] shrink-0 mt-0.5" />
                    <div>
                      <strong>Nota de Seguridad:</strong> Este proceso realiza una petición server-side segura a través de nuestro proxy de Express utilizando tu API Key de Gemini configurada.
                    </div>
                  </div>

                  {/* Botón de Enviar */}
                  <div className="mt-8 text-center">
                    <button
                      onClick={handleGetBeautyAdvice}
                      disabled={advisorLoading}
                      className="px-8 py-3.5 bg-[#9C7170] hover:bg-[#835C5B] disabled:bg-[#C19B9A] text-white rounded-full text-xs font-bold tracking-widest uppercase transition-colors shadow-md flex items-center justify-center gap-2 mx-auto cursor-pointer"
                    >
                      {advisorLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Generando Recomendaciones de Experto...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Obtener Diagnóstico y Consejos IA
                        </>
                      )}
                    </button>
                  </div>

                </div>
              ) : (
                // RESULTADOS DE RECOMENDACIÓN IA
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col gap-6"
                >
                  
                  {/* Encabezado del Diagnóstico */}
                  <div className="bg-white rounded-3xl border border-[#EEDFDE] p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEDFDE]">
                      <div>
                        <span className="text-[10px] font-mono bg-[#EEDFDE] px-2.5 py-1 rounded-full font-bold text-[#9C7170] uppercase">
                          Diagnóstico Personalizado
                        </span>
                        <h2 className="font-serif text-2xl font-bold text-[#422C2B] mt-2">
                          Tu Ficha Científica de Belleza Glowora
                        </h2>
                      </div>
                      <button
                        onClick={handleResetAdvice}
                        className="px-4 py-2 border border-[#EEDFDE] text-xs font-bold rounded-xl text-[#5C4D4A] hover:bg-[#FAF6F0] transition-colors cursor-pointer self-start"
                      >
                        Hacer otro diagnóstico
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-xs font-medium text-[#5C4D4A]">
                      <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#EEDFDE]/40">
                        <span className="text-[#807270] text-[10px] block font-mono">PIEL</span>
                        <span className="font-bold">{skinProfile.skinType}</span>
                      </div>
                      <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#EEDFDE]/40">
                        <span className="text-[#807270] text-[10px] block font-mono">TONO</span>
                        <span className="font-bold">{skinProfile.skinTone}</span>
                      </div>
                      <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#EEDFDE]/40">
                        <span className="text-[#807270] text-[10px] block font-mono">SUBTONO</span>
                        <span className="font-bold">{skinProfile.skinUndertone}</span>
                      </div>
                      <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#EEDFDE]/40">
                        <span className="text-[#807270] text-[10px] block font-mono">OBJETIVO</span>
                        <span className="font-bold">{skinProfile.makeupGoal}</span>
                      </div>
                    </div>

                    {/* Resumen de la Piel */}
                    <div className="mt-6">
                      <h3 className="font-serif text-base font-bold text-[#422C2B] flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#9C7170]" />
                        Análisis Experto de tu Cutis:
                      </h3>
                      <p className="text-xs text-[#6E5D5A] leading-relaxed mt-2.5 bg-[#FAF6F0]/30 p-4 rounded-xl border border-[#EEDFDE]/60">
                        {adviceResult.skinAnalysis}
                      </p>
                    </div>

                    {/* Preparación de la piel paso a paso */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      <div>
                        <h4 className="font-serif text-sm font-bold text-[#422C2B] flex items-center gap-2 mb-3">
                          <Check className="w-4.5 h-4.5 text-[#9C7170]" />
                          Preparación de la Piel (Skincare Prep):
                        </h4>
                        <div className="flex flex-col gap-2.5 text-xs text-[#5C4D4A]">
                          {adviceResult.preSkincareRoutine.map((step, idx) => (
                            <div key={idx} className="flex gap-3 bg-[#FAF6F0]/40 p-3 rounded-xl border border-[#EEDFDE]/20">
                              <span className="w-5 h-5 rounded-full bg-[#EEDFDE] text-[#9C7170] flex items-center justify-center font-mono font-bold shrink-0 text-[10px]">
                                {idx + 1}
                              </span>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-serif text-sm font-bold text-[#422C2B] flex items-center gap-2 mb-3">
                          <Sliders className="w-4.5 h-4.5 text-[#9C7170]" />
                          Consejos Técnicos de Aplicación:
                        </h4>
                        <div className="flex flex-col gap-2.5 text-xs text-[#5C4D4A]">
                          {adviceResult.applicationTips.map((tip, idx) => (
                            <div key={idx} className="flex gap-2.5 bg-[#FAF6F0]/40 p-3 rounded-xl border border-[#EEDFDE]/20">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#9C7170] shrink-0 mt-1.5" />
                              <span>{tip}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Paletas de Color recomendadas */}
                    <div className="mt-8 pt-6 border-t border-[#EEDFDE]">
                      <h4 className="font-serif text-sm font-bold text-[#422C2B] mb-3">
                        Gamas de Color Ideales para tu Subtono:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {adviceResult.idealColors.map((color, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium bg-[#EEDFDE]/40 border border-[#EEDFDE] text-[#5C3C3B] px-3.5 py-1.5 rounded-xl"
                          >
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Recomendación de Tipos de Productos de nuestra Tienda */}
                  <div className="bg-white rounded-3xl border border-[#EEDFDE] p-6 shadow-sm">
                    <h3 className="font-serif text-base font-bold text-[#422C2B] mb-1">
                      Tu Prescripción de Cosméticos de Lujo
                    </h3>
                    <p className="text-xs text-[#807270] mb-4">
                      Basándonos en tu piel, estas son las fórmulas específicas que te recomendamos incorporar hoy mismo:
                    </p>

                    <div className="flex flex-col gap-3">
                      {adviceResult.suggestedProductTypes.map((prodType, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-4 bg-[#FAF6F0]/55 rounded-2xl border border-[#EEDFDE]/60 hover:bg-[#FAF6F0] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-[#EEDFDE]/60 text-[#9C7170] flex items-center justify-center font-bold text-xs">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-semibold text-[#5C4D4A]">
                              {prodType}
                            </span>
                          </div>
                          
                          {/* Enlace directo a la categoría en la tienda */}
                          <button
                            onClick={() => {
                              // Auto filtrar según tipo de producto aproximado
                              if (prodType.toLowerCase().includes("base")) setCategoryFilter("bases");
                              else if (prodType.toLowerCase().includes("labial") || prodType.toLowerCase().includes("boca")) setCategoryFilter("labiales");
                              else if (prodType.toLowerCase().includes("ojo") || prodType.toLowerCase().includes("sombra")) setCategoryFilter("ojos");
                              else if (prodType.toLowerCase().includes("rubor") || prodType.toLowerCase().includes("blush")) setCategoryFilter("rubores");
                              else if (prodType.toLowerCase().includes("máscara") || prodType.toLowerCase().includes("pestañas")) setCategoryFilter("mascaras");
                              
                              setActiveTab("catalog");
                            }}
                            className="text-[10px] uppercase tracking-wider font-bold text-[#9C7170] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            Ver en Tienda
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* Loader personalizado de IA */}
              <AnimatePresence>
                {advisorLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-[#FAF6F0]/80 backdrop-blur-md z-50 flex flex-col items-center justify-center px-4"
                  >
                    <div className="bg-white border border-[#EEDFDE] p-8 rounded-3xl max-w-sm w-full text-center shadow-xl">
                      <div className="relative w-16 h-16 mx-auto mb-6">
                        {/* Círculos concéntricos giratorios */}
                        <div className="absolute inset-0 rounded-full border-4 border-[#FAF1ED] border-t-[#9C7170] animate-spin" />
                        <div className="absolute inset-2 rounded-full border-4 border-dashed border-[#FAF6F0] border-b-[#C19B9A] animate-spin [animation-direction:reverse]" />
                        <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-[#9C7170] animate-pulse" />
                      </div>

                      <h3 className="font-serif text-lg font-bold text-[#422C2B]">
                        Consultando con el Asesor IA
                      </h3>
                      
                      {/* Animación del texto cambiante */}
                      <motion.p
                        key={loadingStep}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-xs text-[#807270] mt-2 font-medium min-h-[32px] leading-relaxed"
                      >
                        {loaderMessages[loadingStep]}
                      </motion.p>
                      
                      <span className="text-[10px] font-mono text-[#C19B9A] block mt-4">
                        Desarrollado con Gemini 3.5 Flash
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Manejo de errores */}
              {advisorError && (
                <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Error de Configuración Técnica:</strong>
                    <p className="mt-1 leading-relaxed">{advisorError}</p>
                    <p className="mt-2 text-[10px] font-mono text-red-600">
                      Instrucciones: Ve a la pestaña de "Secrets" en la esquina superior derecha y asegúrate de agregar una clave con el nombre "GEMINI_API_KEY".
                    </p>
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* TAB: RUTINA INTERACTIVA (CHECKLIST DE MAQUILLAJE DE PRECISIÓN) */}
          {activeTab === "routine" && (
            <motion.div
              key="routine-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-3xl mx-auto"
            >
              <div className="bg-white rounded-3xl border border-[#EEDFDE] p-6 sm:p-8 shadow-sm">
                
                {/* Encabezado e indicador del progreso */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#EEDFDE]">
                  <div>
                    <span className="text-[10px] font-mono bg-[#EEDFDE] px-2.5 py-1 rounded-full font-bold text-[#9C7170] uppercase">
                      Paso a Paso Interactivo
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#422C2B] mt-2">
                      Secuencia Profesional de Aplicación
                    </h2>
                    <p className="text-xs text-[#807270] mt-1">
                      Sigue el orden de los maquilladores de pasarela para un acabado inmaculado y eterno.
                    </p>
                  </div>

                  {/* Progreso en forma de píldora visual */}
                  <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#EEDFDE]/80 flex flex-col items-center justify-center shrink-0 w-32">
                    <span className="text-xs font-mono text-[#9C7170] uppercase font-bold">Progreso</span>
                    <span className="font-serif text-2xl font-bold text-[#422C2B] mt-1">{routineProgress}%</span>
                    
                    {/* Barra de progreso mínima */}
                    <div className="h-1.5 w-full bg-[#EEDFDE] rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-[#9C7170] rounded-full transition-all duration-500" style={{ width: `${routineProgress}%` }} />
                    </div>
                  </div>
                </div>

                {/* Lista de Pasos */}
                <div className="flex flex-col gap-4 mt-8">
                  {routineSteps.map((step) => (
                    <div
                      key={step.id}
                      onClick={() => toggleRoutineStep(step.id)}
                      className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-4 select-none ${
                        step.done
                          ? "bg-[#FAF1ED]/50 border-[#EEDFDE] opacity-80"
                          : "bg-white border-[#EEDFDE]/70 hover:border-[#9C7170]/60 hover:shadow-sm"
                      }`}
                    >
                      {/* Checkbox circular interactivo */}
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                        step.done
                          ? "bg-[#9C7170] border-[#9C7170] text-white"
                          : "border-[#9C7170] bg-white group-hover:scale-105"
                      }`}>
                        {step.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                            step.done ? "text-[#9C7170]" : "text-[#9C7170]"
                          }`}>
                            Paso {step.id} &bull; {step.category}
                          </span>
                        </div>
                        <h3 className={`font-serif text-sm font-bold mt-1 transition-all ${
                          step.done ? "text-[#807270] line-through" : "text-[#422C2B]"
                        }`}>
                          {step.title}
                        </h3>
                        <p className={`text-xs mt-1 leading-relaxed transition-all ${
                          step.done ? "text-[#a0908e]" : "text-[#6E5D5A]"
                        }`}>
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Felicitación al completar la rutina */}
                {routineProgress === 100 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-8 p-5 bg-gradient-to-r from-[#FAF1ED] to-[#EEDFDE]/40 rounded-2xl border border-[#9C7170]/30 text-center"
                  >
                    <Award className="w-8 h-8 text-[#9C7170] mx-auto mb-2" />
                    <h4 className="font-serif text-sm font-bold text-[#422C2B]">
                      ¡Look Profesional Completado!
                    </h4>
                    <p className="text-xs text-[#6E5D5A] mt-1">
                      Has completado todos los pasos con precisión técnica. Tu cutis está listo para capturar todas las miradas.
                    </p>
                    <button
                      onClick={() => setRoutineSteps(prev => prev.map(s => ({ ...s, done: false })))}
                      className="text-xs font-bold text-[#9C7170] hover:underline mt-3 cursor-pointer inline-block"
                    >
                      Reiniciar checklist
                    </button>
                  </motion.div>
                )}

              </div>
            </motion.div>
          )}

          {/* TAB: SOBRE LA MARCA (ABOUT) */}
          {activeTab === "about" && (
            <motion.div
              key="about-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white rounded-3xl border border-[#EEDFDE] p-6 sm:p-10 shadow-sm flex flex-col gap-8">
                
                {/* Imagen corporativa decorativa */}
                <div className="relative h-64 rounded-2xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80"
                    alt="Colección Glowora"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#422C2B]/30 flex items-center justify-center p-6 text-center">
                    <div className="max-w-md">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-white/90">Glowora Manifesto</span>
                      <h3 className="font-serif text-xl sm:text-2xl text-white mt-2">
                        “La belleza no es simetría, es autenticidad magnificada por la ciencia y el arte”
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-[#6E5D5A] leading-relaxed">
                  <div>
                    <h3 className="font-serif text-sm font-bold text-[#422C2B] uppercase tracking-wider mb-3">
                      Nuestra Filosofía de Lujo
                    </h3>
                    <p>
                      Glowora Studio nace de la intersección entre la alta cosmetología francesa y el desarrollo tecnológico inteligente. Creemos que cada rostro posee una química cutánea única que merece ser tratada de manera individual. No formulamos maquillajes genéricos; diseñamos el balance ideal entre pigmentos puros, micas satinadas de seda y agentes dermatológicos activos de última generación como la niacinamida y el squalane.
                    </p>
                    <p className="mt-3">
                      Nuestros laboratorios en París y Tokio colaboran de manera constante para asegurar texturas ultraligeras, transpirables y resistentes que asientan de manera impecable sobre tu cutis sin asfixiar la piel ni dejar residuos.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-serif text-sm font-bold text-[#422C2B] uppercase tracking-wider mb-3">
                      Sostenibilidad & Compromiso Cruelty-Free
                    </h3>
                    <p>
                      En Glowora, el lujo va de la mano con el respeto absoluto a nuestro entorno. Todos nuestros empaques son recargables y manufacturados a partir de vidrio reciclado y plásticos oceánicos rescatados. Nuestras fórmulas son 100% veganas y certificadas Cruelty-Free.
                    </p>

                    <div className="mt-5 p-4 bg-[#FAF6F0] rounded-2xl border border-[#EEDFDE] flex items-center gap-3">
                      <ShieldCheck className="w-6 h-6 text-[#9C7170]" />
                      <div>
                        <strong className="block font-serif text-xs text-[#422C2B]">Fórmulas Clínicamente Probadas</strong>
                        <span className="text-[10px] text-[#807270] block mt-0.5">Hipoalergénicas, aptas para pieles ultra sensibles.</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* --- CARRITO DE COMPRAS SLIDE-OUT PANEL --- */}
      <AnimatePresence>
        {cartOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />

            {/* Sidebar */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-[#FAF6F0] z-50 border-l border-[#EEDFDE] p-6 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#EEDFDE]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4.5 h-4.5 text-[#9C7170]" />
                  <span className="font-serif font-bold text-base text-[#422C2B]">Tu Bolso de Compras</span>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  className="p-1 rounded-full hover:bg-[#EEDFDE] text-[#5C4D4A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Lista de productos en bolso */}
              <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-4">
                {cart.length > 0 ? (
                  cart.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedShade.name}`}
                      className="bg-white p-3.5 rounded-2xl border border-[#EEDFDE]/60 flex gap-3.5"
                    >
                      <img
                        src={item.product.defaultImage}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-cover rounded-xl border border-[#EEDFDE]/40"
                      />

                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] uppercase font-bold text-[#9C7170] block">
                          {item.product.brand}
                        </span>
                        <h4 className="text-xs font-bold text-[#422C2B] truncate mt-0.5">
                          {item.product.name}
                        </h4>
                        
                        {/* Indicador de tono */}
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block shrink-0"
                            style={{ backgroundColor: item.selectedShade.hex }}
                          />
                          <span className="text-[10px] text-[#807270] font-medium truncate">
                            {item.selectedShade.name}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-1.5 bg-[#FAF6F0] border border-[#EEDFDE] rounded-lg p-0.5">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.selectedShade.name, -1)}
                              className="p-1 hover:bg-[#EEDFDE] rounded text-[#5C4D4A] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-mono font-bold px-2 text-[#422C2B]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.selectedShade.name, 1)}
                              className="p-1 hover:bg-[#EEDFDE] rounded text-[#5C4D4A] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-mono text-xs font-bold text-[#422C2B]">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.product.id, item.selectedShade.name)}
                        className="text-[#9C7170] hover:text-[#5C3C3B] p-1 cursor-pointer align-top self-start"
                        title="Eliminar del bolso"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="my-auto text-center px-4">
                    <ShoppingBag className="w-12 h-12 text-[#9C7170]/40 mx-auto mb-3" />
                    <h4 className="font-serif text-sm font-bold text-[#422C2B]">Tu bolso está vacío</h4>
                    <p className="text-xs text-[#807270] mt-1.5 leading-relaxed">
                      Explora nuestro catálogo de lujo y añade los cosméticos perfectos para tu rutina de maquillaje.
                    </p>
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        setActiveTab("catalog");
                      }}
                      className="px-5 py-2 bg-[#9C7170] hover:bg-[#835C5B] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl mt-4 transition-colors cursor-pointer"
                    >
                      Ir a Catálogo
                    </button>
                  </div>
                )}
              </div>

              {/* Totales y Checkout */}
              {cart.length > 0 && (
                <div className="pt-4 border-t border-[#EEDFDE] flex flex-col gap-3">
                  <div className="flex justify-between text-xs font-medium text-[#5C4D4A]">
                    <span>Subtotal</span>
                    <span className="font-mono font-semibold">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-medium text-[#5C4D4A]">
                    <span>Envío</span>
                    <span className="font-mono text-emerald-600 font-bold">GRATUITO</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#422C2B] pt-2 border-t border-dashed border-[#EEDFDE]">
                    <span>Total Estimado</span>
                    <span className="font-mono text-base font-extrabold text-[#9C7170]">
                      ${cartTotal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={handleCheckout}
                    className="w-full bg-[#9C7170] hover:bg-[#835C5B] text-white py-3 rounded-full text-xs font-bold uppercase tracking-widest mt-3 transition-colors cursor-pointer text-center shadow"
                  >
                    Proceder a Compra Simulada
                  </button>
                </div>
              )}

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DIÁLOGO DE CHEKOUT EXITOSO */}
      <AnimatePresence>
        {checkoutSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center px-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-[#EEDFDE] p-6 sm:p-8 rounded-3xl max-w-sm w-full text-center shadow-xl"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mx-auto mb-4">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>

              <h3 className="font-serif text-lg font-bold text-[#422C2B]">
                ¡Pedido Recibido con Éxito!
              </h3>
              <p className="text-xs text-[#807270] mt-2 leading-relaxed">
                Hemos recibido tu compra simulada. Tus cosméticos de lujo Glowora están siendo preparados y empaquetados en nuestros talleres. ¡Gracias por confiar en nuestra ciencia estética!
              </p>

              <button
                onClick={() => setCheckoutSuccess(false)}
                className="w-full bg-[#9C7170] hover:bg-[#835C5B] text-white py-2.5 rounded-full text-xs font-bold uppercase mt-5 cursor-pointer transition-colors"
              >
                Volver a la Tienda
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- PIE DE PÁGINA DE ESTILO EDICIÓN LIMITADA --- */}
      <footer className="border-t border-[#EEDFDE] bg-white mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-serif text-base font-bold text-[#422C2B] tracking-wide">Glowora Studio</span>
            <span className="text-[10px] text-[#9C7170] font-mono uppercase tracking-widest leading-none">Haute Cosmétique &bull; AI Driven</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-[#807270] font-medium">
            <button onClick={() => setActiveTab("catalog")} className="hover:text-[#9C7170] cursor-pointer">Catálogo</button>
            <button onClick={() => setActiveTab("advisor")} className="hover:text-[#9C7170] cursor-pointer">Asesor IA</button>
            <button onClick={() => setActiveTab("routine")} className="hover:text-[#9C7170] cursor-pointer">Rutina</button>
            <button onClick={() => setActiveTab("about")} className="hover:text-[#9C7170] cursor-pointer">Nosotros</button>
          </div>

          <div className="text-center md:text-right text-[10px] text-[#a0908e] font-mono">
            <span>&copy; 2026 GLOWORA COSMETICS INC. TODOS LOS DERECHOS RESERVADOS.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
