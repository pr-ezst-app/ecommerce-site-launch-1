import { useState, useEffect, useRef } from "react";
import Icon from "@/components/ui/icon";

const HERO_IMAGE = "https://cdn.ezst.app/projects/01463b70-46a4-434d-8c2b-e57478ade6a8/files/8c65a17e-8cce-4db1-ac77-a9fa3373ace3.jpg";

const PRODUCTS = [
  { id: 1, name: "Tactical Folding Knife", category: "Knives", price: 89, originalPrice: 119, stock: 12, image: "🔪", tag: "BESTSELLER", description: "440C stainless steel, G10 handle, assisted opening mechanism." },
  { id: 2, name: "Chef's Santoku Knife", category: "Knives", price: 145, originalPrice: null, stock: 5, image: "🍴", tag: "LOW STOCK", description: "Japanese-style blade, full tang, pakkawood handle." },
  { id: 3, name: "Smart Smoke Detector", category: "Safety", price: 59, originalPrice: 79, stock: 34, image: "🔔", tag: "SALE", description: "10-year battery, CO detection, smartphone alerts via Bluetooth." },
  { id: 4, name: "Pro Multi-Tool", category: "Tools", price: 112, originalPrice: null, stock: 8, image: "🔧", tag: null, description: "21-function stainless steel, nylon sheath included." },
  { id: 5, name: "Heat Alarm Detector", category: "Safety", price: 44, originalPrice: 55, stock: 0, image: "🚨", tag: "SOLD OUT", description: "Detects rapid temperature rise, ideal for kitchens." },
  { id: 6, name: "Pocket Survival Kit", category: "Outdoor", price: 68, originalPrice: null, stock: 21, image: "🎒", tag: "NEW", description: "15 essentials, waterproof case, 72-hour kit." },
  { id: 7, name: "Damascus Hunting Knife", category: "Knives", price: 229, originalPrice: null, stock: 3, image: "⚔️", tag: "LIMITED", description: "Hand-forged Damascus steel, leather sheath, collector's quality." },
  { id: 8, name: "Carbon Monoxide Detector", category: "Safety", price: 39, originalPrice: 49, stock: 18, image: "📡", tag: "SALE", description: "Electrochemical sensor, 85dB alarm, LCD display." },
];

const CATEGORIES = [
  { name: "Knives", icon: "Scissors", count: 24, color: "#FF6B1A", desc: "Chef, tactical & collector blades" },
  { name: "Safety", icon: "ShieldCheck", count: 18, color: "#3B82F6", desc: "Detectors & emergency gear" },
  { name: "Tools", icon: "Wrench", count: 31, color: "#10B981", desc: "Multi-tools & hand tools" },
  { name: "Outdoor", icon: "Mountain", count: 15, color: "#8B5CF6", desc: "Survival & camping essentials" },
];

const FAQ_ITEMS = [
  { q: "How does real-time inventory tracking work?", a: "Our system updates stock levels every 30 seconds across all listings. When a product drops below 5 units, it gets a LOW STOCK badge. At zero, it shows SOLD OUT automatically." },
  { q: "What's your return policy?", a: "30-day returns on all items in original packaging. Knives must be unused. Contact us to initiate a return and get a prepaid label." },
  { q: "Do you ship internationally?", a: "We ship to 40+ countries. Knife imports are restricted in some regions — the checkout will notify you if your country has limitations." },
  { q: "How do I care for my knives?", a: "Hand wash only, dry immediately. Use a honing rod weekly and sharpen every 3–6 months depending on use. Store in a block or on a magnetic strip." },
  { q: "Are smoke detectors compliant with safety standards?", a: "All our detectors are UL listed and meet EN 14604 standards. They include installation hardware and we recommend testing monthly." },
];

type Section = "home" | "products" | "categories" | "about" | "contact" | "cart" | "faq";

interface CartItem {
  product: typeof PRODUCTS[0];
  qty: number;
}

export default function Index() {
  const [activeSection, setActiveSection] = useState<Section>("home");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [stocks, setStocks] = useState(() => Object.fromEntries(PRODUCTS.map(p => [p.id, p.stock])));
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });

  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const productId = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)].id;
      setStocks(prev => {
        const current = prev[productId];
        if (current <= 0) return prev;
        const change = Math.random() > 0.7 ? -1 : Math.random() > 0.9 ? 1 : 0;
        return { ...prev, [productId]: Math.max(0, current + change) };
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  const addToCart = (product: typeof PRODUCTS[0]) => {
    if (stocks[product.id] === 0) return;
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) return prev.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { product, qty: 1 }];
    });
    showNotification(`${product.name} added to cart`);
  };

  const removeFromCart = (id: number) => setCart(prev => prev.filter(i => i.product.id !== id));
  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) return removeFromCart(id);
    setCart(prev => prev.map(i => i.product.id === id ? { ...i, qty } : i));
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const navigate = (section: Section) => {
    setActiveSection(section);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredProducts = PRODUCTS.filter(p => {
    const matchCat = filterCategory === "All" || p.category === filterCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const getStockColor = (stock: number) => {
    if (stock === 0) return "text-red-400";
    if (stock <= 5) return "text-amber-400";
    return "text-emerald-400";
  };

  const getStockLabel = (stock: number) => {
    if (stock === 0) return "Sold Out";
    if (stock <= 5) return `${stock} left`;
    return `${stock} in stock`;
  };

  const navLinks: { label: string; section: Section }[] = [
    { label: "Home", section: "home" },
    { label: "Products", section: "products" },
    { label: "Categories", section: "categories" },
    { label: "About", section: "about" },
    { label: "FAQ", section: "faq" },
    { label: "Contact", section: "contact" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] font-body">

      {notification && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#FF6B1A] text-[#0A0A0A] px-5 py-3 rounded-full text-sm font-semibold animate-fade-up shadow-lg whitespace-nowrap">
          {notification}
        </div>
      )}

      {/* NAV */}
      <nav className="nav-glass fixed top-0 left-0 right-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate("home")} className="font-display font-extrabold text-xl tracking-tight">
            VAN<span className="text-[#FF6B1A]">TAGE</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <button
                key={l.section}
                onClick={() => navigate(l.section)}
                className={`text-sm font-medium transition-colors ${activeSection === l.section ? "text-[#FF6B1A]" : "text-[#999] hover:text-white"}`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { setCartOpen(true); setMenuOpen(false); }}
              className="relative flex items-center gap-2 bg-[#FF6B1A] text-[#0A0A0A] px-4 py-2 rounded-full text-sm font-semibold hover:bg-[#FF8533] transition-colors"
            >
              <Icon name="ShoppingCart" size={16} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="bg-[#0A0A0A] text-[#FF6B1A] rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                  {totalItems}
                </span>
              )}
            </button>
            <button className="md:hidden text-white" onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen ? "X" : "Menu"} size={22} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[#111] border-t border-[#1A1A1A] py-4 px-6 flex flex-col gap-4 animate-fade-in">
            {navLinks.map(l => (
              <button
                key={l.section}
                onClick={() => navigate(l.section)}
                className={`text-left text-base font-medium ${activeSection === l.section ? "text-[#FF6B1A]" : "text-[#CCC]"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <div className="w-full max-w-md bg-[#111] h-full overflow-y-auto animate-slide-in-right flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1E1E1E]">
              <h2 className="font-display text-xl font-bold">Your Cart</h2>
              <button onClick={() => setCartOpen(false)} className="text-[#888] hover:text-white">
                <Icon name="X" size={20} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-[#555]">
                <Icon name="ShoppingCart" size={48} />
                <p className="text-lg">Your cart is empty</p>
                <button onClick={() => { setCartOpen(false); navigate("products"); }} className="text-[#FF6B1A] text-sm hover:underline">
                  Browse products →
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 px-6 py-4 flex flex-col gap-4">
                  {cart.map(item => (
                    <div key={item.product.id} className="flex gap-4 py-4 border-b border-[#1A1A1A]">
                      <div className="w-16 h-16 bg-[#1A1A1A] rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                        {item.product.image}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm leading-tight">{item.product.name}</p>
                        <p className="text-[#FF6B1A] font-bold mt-1">${item.product.price}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <button onClick={() => updateQty(item.product.id, item.qty - 1)} className="w-7 h-7 rounded-full bg-[#1E1E1E] flex items-center justify-center hover:bg-[#2A2A2A]">
                            <Icon name="Minus" size={12} />
                          </button>
                          <span className="text-sm font-semibold w-4 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.product.id, item.qty + 1)} className="w-7 h-7 rounded-full bg-[#1E1E1E] flex items-center justify-center hover:bg-[#2A2A2A]">
                            <Icon name="Plus" size={12} />
                          </button>
                          <button onClick={() => removeFromCart(item.product.id)} className="ml-auto text-[#555] hover:text-red-400">
                            <Icon name="Trash2" size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-6 py-5 border-t border-[#1E1E1E]">
                  <div className="flex justify-between mb-4">
                    <span className="text-[#888]">Subtotal</span>
                    <span className="font-display font-bold text-lg">${totalPrice}</span>
                  </div>
                  <button className="w-full bg-[#FF6B1A] text-[#0A0A0A] font-bold py-4 rounded-xl hover:bg-[#FF8533] transition-colors font-display tracking-wide">
                    CHECKOUT — ${totalPrice}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main className="pt-[72px]">

        {/* HOME */}
        {activeSection === "home" && (
          <div>
            <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">
              <div className="absolute inset-0">
                <img src={HERO_IMAGE} alt="Hero" className="w-full h-full object-cover opacity-25" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
              </div>
              <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-[#FF6B1A]/10 blur-[100px] pointer-events-none" />

              <div className="relative z-10 max-w-7xl mx-auto px-6 py-24">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 bg-[#FF6B1A]/10 border border-[#FF6B1A]/20 text-[#FF6B1A] text-xs font-semibold px-3 py-1.5 rounded-full mb-8 animate-fade-up">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B1A] animate-pulse" />
                    REAL-TIME INVENTORY LIVE
                  </div>

                  <h1 className="font-display text-6xl md:text-7xl font-extrabold leading-[0.9] mb-6 animate-fade-up delay-100">
                    TOOLS THAT<br />
                    <span className="text-[#FF6B1A] text-glow">WORK HARDER</span><br />
                    THAN YOU DO.
                  </h1>

                  <p className="text-[#888] text-lg leading-relaxed mb-10 animate-fade-up delay-200 max-w-lg">
                    From precision kitchen knives to life-saving smoke detectors — every product built to perform when it matters most.
                  </p>

                  <div className="flex flex-wrap gap-4 animate-fade-up delay-300">
                    <button
                      onClick={() => navigate("products")}
                      className="bg-[#FF6B1A] text-[#0A0A0A] font-display font-bold px-8 py-4 rounded-full hover:bg-[#FF8533] transition-all hover:scale-105 text-sm tracking-widest"
                    >
                      SHOP NOW
                    </button>
                    <button
                      onClick={() => navigate("categories")}
                      className="border border-[#333] text-white font-display font-semibold px-8 py-4 rounded-full hover:border-[#FF6B1A] hover:text-[#FF6B1A] transition-all text-sm tracking-widest"
                    >
                      BROWSE CATEGORIES
                    </button>
                  </div>

                  <div className="flex gap-10 mt-16 animate-fade-up delay-400">
                    {[
                      { value: "2,400+", label: "Products" },
                      { value: "48h", label: "Avg. Delivery" },
                      { value: "4.9★", label: "Rating" },
                    ].map(s => (
                      <div key={s.label}>
                        <p className="font-display font-bold text-2xl text-white">{s.value}</p>
                        <p className="text-[#555] text-sm">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Featured */}
            <section className="py-20 px-6 max-w-7xl mx-auto">
              <div className="flex items-end justify-between mb-10">
                <div>
                  <p className="text-[#FF6B1A] text-xs font-semibold tracking-widest mb-2">TRENDING NOW</p>
                  <h2 className="font-display text-4xl font-bold">Featured Products</h2>
                </div>
                <button onClick={() => navigate("products")} className="text-[#FF6B1A] text-sm hover:underline flex items-center gap-1">
                  View all <Icon name="ArrowRight" size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {PRODUCTS.slice(0, 4).map((p) => (
                  <div key={p.id} className="product-card bg-[#111] rounded-2xl overflow-hidden border border-[#1A1A1A]">
                    <div className="relative aspect-square bg-[#161616] flex items-center justify-center text-6xl">
                      {p.tag && (
                        <span className={`absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-md ${p.tag === "SALE" ? "bg-[#FF6B1A] text-black" : p.tag === "LOW STOCK" ? "bg-amber-500 text-black" : p.tag === "SOLD OUT" ? "bg-[#333] text-[#888]" : "bg-white/10 text-white"}`}>
                          {p.tag}
                        </span>
                      )}
                      {p.image}
                    </div>
                    <div className="p-4">
                      <p className="text-[#555] text-xs mb-1">{p.category}</p>
                      <p className="font-semibold text-sm leading-tight mb-2">{p.name}</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-display font-bold text-lg">${p.price}</span>
                          {p.originalPrice && <span className="text-[#444] text-xs line-through ml-2">${p.originalPrice}</span>}
                        </div>
                        <button
                          onClick={() => addToCart(p)}
                          disabled={stocks[p.id] === 0}
                          className="w-8 h-8 rounded-full bg-[#FF6B1A] text-black flex items-center justify-center hover:bg-[#FF8533] disabled:bg-[#222] disabled:text-[#444] transition-colors"
                        >
                          <Icon name="Plus" size={14} />
                        </button>
                      </div>
                      <div className={`flex items-center gap-1.5 mt-2 text-xs ${getStockColor(stocks[p.id])}`}>
                        <span className={`w-1.5 h-1.5 rounded-full bg-current ${stocks[p.id] > 0 && stocks[p.id] <= 5 ? "animate-stock-blink" : ""}`} />
                        {getStockLabel(stocks[p.id])}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA */}
            <section className="mx-6 mb-20 rounded-3xl bg-gradient-to-r from-[#FF6B1A] to-[#FF9A4A] p-12 max-w-7xl md:mx-auto overflow-hidden relative">
              <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-black/10 rounded-l-full transform translate-x-1/2" />
              <div className="relative z-10 max-w-xl">
                <h2 className="font-display text-4xl font-extrabold text-black mb-4 leading-tight">
                  FREE SHIPPING<br />ON ORDERS OVER $75
                </h2>
                <p className="text-black/70 mb-6">Use code VANTAGE at checkout. Limited time offer.</p>
                <button
                  onClick={() => navigate("products")}
                  className="bg-black text-white font-display font-bold px-8 py-3 rounded-full hover:bg-[#111] transition-colors text-sm tracking-widest"
                >
                  CLAIM OFFER
                </button>
              </div>
            </section>
          </div>
        )}

        {/* PRODUCTS */}
        {activeSection === "products" && (
          <section className="max-w-7xl mx-auto px-6 py-16">
            <div className="mb-10">
              <p className="text-[#FF6B1A] text-xs font-semibold tracking-widest mb-2">INVENTORY</p>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <h2 className="font-display text-4xl font-bold">All Products</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Icon name="Search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]" />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="bg-[#111] border border-[#1E1E1E] rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#444] w-64"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {["All", "Knives", "Safety", "Tools", "Outdoor"].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${filterCategory === cat ? "bg-[#FF6B1A] text-black" : "bg-[#111] border border-[#1E1E1E] text-[#888] hover:border-[#FF6B1A] hover:text-white"}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-6 text-xs text-[#555]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Inventory updating live · {filteredProducts.length} products shown
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(p => (
                <div key={p.id} className="product-card bg-[#111] rounded-2xl overflow-hidden border border-[#1A1A1A]">
                  <div className="relative aspect-square bg-[#161616] flex items-center justify-center text-7xl">
                    {p.tag && (
                      <span className={`absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-md ${p.tag === "SALE" ? "bg-[#FF6B1A] text-black" : p.tag === "LOW STOCK" || p.tag === "LIMITED" ? "bg-amber-500 text-black" : p.tag === "SOLD OUT" ? "bg-[#333] text-[#888]" : p.tag === "NEW" ? "bg-emerald-500 text-black" : "bg-white/10 text-white"}`}>
                        {p.tag}
                      </span>
                    )}
                    {p.image}
                  </div>
                  <div className="p-5">
                    <p className="text-[#FF6B1A] text-xs font-semibold mb-1">{p.category}</p>
                    <p className="font-semibold leading-tight mb-2">{p.name}</p>
                    <p className="text-[#555] text-xs mb-4 leading-relaxed">{p.description}</p>
                    <div className={`flex items-center gap-1.5 text-xs mb-4 ${getStockColor(stocks[p.id])}`}>
                      <span className={`w-1.5 h-1.5 rounded-full bg-current ${stocks[p.id] > 0 && stocks[p.id] <= 5 ? "animate-stock-blink" : ""}`} />
                      {getStockLabel(stocks[p.id])}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-display font-bold text-xl">${p.price}</span>
                        {p.originalPrice && <span className="text-[#444] text-sm line-through ml-2">${p.originalPrice}</span>}
                      </div>
                      <button
                        onClick={() => addToCart(p)}
                        disabled={stocks[p.id] === 0}
                        className="flex items-center gap-2 bg-[#FF6B1A] text-black text-xs font-bold px-4 py-2 rounded-full hover:bg-[#FF8533] disabled:bg-[#1E1E1E] disabled:text-[#444] transition-colors"
                      >
                        <Icon name="ShoppingCart" size={13} />
                        {stocks[p.id] === 0 ? "Unavailable" : "Add"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-20 text-[#444]">
                <Icon name="SearchX" size={48} className="mx-auto mb-4" />
                <p className="text-lg">No products found</p>
              </div>
            )}
          </section>
        )}

        {/* CATEGORIES */}
        {activeSection === "categories" && (
          <section className="max-w-7xl mx-auto px-6 py-16">
            <div className="mb-12">
              <p className="text-[#FF6B1A] text-xs font-semibold tracking-widest mb-2">EXPLORE</p>
              <h2 className="font-display text-5xl font-bold">Shop by Category</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => { navigate("products"); setFilterCategory(cat.name); }}
                  className="group relative bg-[#111] border border-[#1A1A1A] rounded-3xl p-10 text-left overflow-hidden hover:border-[#FF6B1A]/30 transition-all"
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: `radial-gradient(ellipse at 0% 100%, ${cat.color}15 0%, transparent 60%)` }}
                  />
                  <div className="relative z-10">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6" style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}30` }}>
                      <Icon name={cat.icon} size={24} style={{ color: cat.color }} />
                    </div>
                    <h3 className="font-display text-3xl font-bold mb-2">{cat.name}</h3>
                    <p className="text-[#555] text-sm mb-4">{cat.desc}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[#333] text-sm">{cat.count} products</span>
                      <span style={{ color: cat.color }} className="flex items-center gap-1 text-sm font-semibold">
                        Browse <Icon name="ArrowRight" size={14} />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ABOUT */}
        {activeSection === "about" && (
          <section className="max-w-7xl mx-auto px-6 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <p className="text-[#FF6B1A] text-xs font-semibold tracking-widest mb-4">OUR STORY</p>
                <h2 className="font-display text-5xl font-extrabold leading-tight mb-6">
                  BUILT ON THE<br />
                  <span className="text-[#FF6B1A]">PRINCIPLE</span><br />
                  OF RELIABILITY.
                </h2>
                <p className="text-[#666] leading-relaxed mb-6">
                  VANTAGE was founded in 2019 by a group of outdoor enthusiasts and safety-conscious professionals who were tired of compromising on quality. We source directly from the world's best manufacturers.
                </p>
                <p className="text-[#666] leading-relaxed mb-10">
                  Every knife is tested for edge retention. Every smoke detector is calibrated for sensitivity. Nothing ships unless it meets our standards — period.
                </p>
                <div className="grid grid-cols-3 gap-6">
                  {[
                    { value: "50K+", label: "Customers" },
                    { value: "88", label: "Countries" },
                    { value: "99.2%", label: "Satisfaction" },
                  ].map(s => (
                    <div key={s.label} className="bg-[#111] rounded-2xl p-6 border border-[#1A1A1A] text-center">
                      <p className="font-display font-bold text-3xl text-[#FF6B1A]">{s.value}</p>
                      <p className="text-[#555] text-sm mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: "Award", title: "Premium Quality", desc: "Every item passes a 12-point quality check before listing." },
                  { icon: "Zap", title: "Live Inventory", desc: "Real-time stock updates every 30 seconds across all platforms." },
                  { icon: "Truck", title: "Fast Shipping", desc: "48-hour dispatch on all in-stock items worldwide." },
                  { icon: "RotateCcw", title: "30-Day Returns", desc: "Hassle-free returns on everything we sell." },
                ].map(f => (
                  <div key={f.title} className="bg-[#111] border border-[#1A1A1A] rounded-2xl p-6 hover:border-[#FF6B1A]/30 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-[#FF6B1A]/10 flex items-center justify-center mb-4">
                      <Icon name={f.icon} size={18} className="text-[#FF6B1A]" />
                    </div>
                    <p className="font-semibold text-sm mb-2">{f.title}</p>
                    <p className="text-[#555] text-xs leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CONTACT */}
        {activeSection === "contact" && (
          <section className="max-w-5xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <p className="text-[#FF6B1A] text-xs font-semibold tracking-widest mb-2">GET IN TOUCH</p>
              <h2 className="font-display text-5xl font-bold">We're Here to Help</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-[#111] border border-[#1A1A1A] rounded-3xl p-8">
                <h3 className="font-display text-2xl font-bold mb-6">Send a Message</h3>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="text-[#555] text-xs font-semibold block mb-2 uppercase tracking-wider">Name</label>
                    <input
                      type="text"
                      placeholder="Your full name"
                      value={contactForm.name}
                      onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full bg-[#0A0A0A] border border-[#1E1E1E] rounded-xl px-4 py-3 text-sm text-white placeholder-[#333]"
                    />
                  </div>
                  <div>
                    <label className="text-[#555] text-xs font-semibold block mb-2 uppercase tracking-wider">Email</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={contactForm.email}
                      onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full bg-[#0A0A0A] border border-[#1E1E1E] rounded-xl px-4 py-3 text-sm text-white placeholder-[#333]"
                    />
                  </div>
                  <div>
                    <label className="text-[#555] text-xs font-semibold block mb-2 uppercase tracking-wider">Message</label>
                    <textarea
                      placeholder="Tell us how we can help..."
                      value={contactForm.message}
                      onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))}
                      rows={5}
                      className="w-full bg-[#0A0A0A] border border-[#1E1E1E] rounded-xl px-4 py-3 text-sm text-white placeholder-[#333] resize-none"
                    />
                  </div>
                  <button
                    onClick={() => showNotification("Message sent! We'll respond within 24h.")}
                    className="w-full bg-[#FF6B1A] text-black font-display font-bold py-4 rounded-xl hover:bg-[#FF8533] transition-colors tracking-widest text-sm"
                  >
                    SEND MESSAGE
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                {[
                  { icon: "Mail", label: "Email Support", value: "support@vantage.store", sub: "Response within 24 hours" },
                  { icon: "Phone", label: "Phone", value: "+1 (800) VAN-TAGE", sub: "Mon–Fri 9am–6pm EST" },
                  { icon: "MapPin", label: "Headquarters", value: "New York, NY 10001", sub: "USA" },
                ].map(c => (
                  <div key={c.label} className="bg-[#111] border border-[#1A1A1A] rounded-2xl p-6 flex gap-4 items-start hover:border-[#FF6B1A]/30 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-[#FF6B1A]/10 flex items-center justify-center flex-shrink-0">
                      <Icon name={c.icon} size={18} className="text-[#FF6B1A]" />
                    </div>
                    <div>
                      <p className="text-[#555] text-xs mb-1">{c.label}</p>
                      <p className="font-semibold text-sm">{c.value}</p>
                      <p className="text-[#444] text-xs mt-0.5">{c.sub}</p>
                    </div>
                  </div>
                ))}
                <div className="bg-[#FF6B1A]/5 border border-[#FF6B1A]/20 rounded-2xl p-6">
                  <p className="font-display font-bold text-[#FF6B1A] mb-1">Live Chat Available</p>
                  <p className="text-[#666] text-sm">Connect with a product specialist for knife recommendations and safety equipment advice.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        {activeSection === "faq" && (
          <section className="max-w-3xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <p className="text-[#FF6B1A] text-xs font-semibold tracking-widest mb-2">FAQ</p>
              <h2 className="font-display text-5xl font-bold">Common Questions</h2>
            </div>

            <div className="flex flex-col gap-3">
              {FAQ_ITEMS.map((item, i) => (
                <div key={i} className={`bg-[#111] border rounded-2xl overflow-hidden transition-colors ${openFaq === i ? "border-[#FF6B1A]/30" : "border-[#1A1A1A]"}`}>
                  <button
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    <span className="font-semibold text-sm leading-snug">{item.q}</span>
                    <Icon
                      name="ChevronDown"
                      size={18}
                      className={`flex-shrink-0 text-[#FF6B1A] transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                    />
                  </button>
                  {openFaq === i && (
                    <div className="px-6 pb-5">
                      <p className="text-[#666] text-sm leading-relaxed">{item.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-12 text-center bg-[#111] border border-[#1A1A1A] rounded-3xl p-8">
              <p className="font-display text-xl font-bold mb-2">Still have questions?</p>
              <p className="text-[#555] text-sm mb-6">Our team is ready to help with anything not covered above.</p>
              <button
                onClick={() => navigate("contact")}
                className="bg-[#FF6B1A] text-black font-display font-bold px-8 py-3 rounded-full hover:bg-[#FF8533] transition-colors text-sm tracking-widest"
              >
                CONTACT US
              </button>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="border-t border-[#1A1A1A] mt-20 py-12 px-6 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="max-w-xs">
              <p className="font-display font-extrabold text-2xl mb-3">VAN<span className="text-[#FF6B1A]">TAGE</span></p>
              <p className="text-[#444] text-sm leading-relaxed">Premium everyday carry — from knives to smoke detectors. Built to perform.</p>
            </div>
            <div className="flex flex-wrap gap-x-12 gap-y-4">
              {navLinks.map(l => (
                <button key={l.section} onClick={() => navigate(l.section)} className="text-[#444] hover:text-[#FF6B1A] text-sm transition-colors">
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-[#141414] flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#333] text-xs">© 2026 VANTAGE. All rights reserved.</p>
            <div className="flex items-center gap-2 text-xs text-[#333]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Inventory live & updating
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
}