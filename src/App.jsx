import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BrowserRouter, Routes, Route, Link, useNavigate,
  useParams, Navigate
} from "react-router-dom";
import {
  ShoppingBag, Heart, User, Search, Menu, X, Plus, Minus,
  Trash2, ArrowRight, ArrowLeft, Package, Truck, CheckCircle,
  Download, LogOut, Eye, EyeOff, MapPin, ShieldCheck,
  Star, SlidersHorizontal, Tag, Sparkles, Clock
} from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const StoreContext = createContext(null);
const useStore = () => useContext(StoreContext);

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const STORAGE = {
  cart: "velora_cart",
  wishlist: "velora_wishlist",
  orders: "velora_orders",
  user: "velora_user",
  accounts: "velora_accounts",
};

function getSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(() => getSaved(STORAGE.cart, []));
  const [wishlist, setWishlist] = useState(() => getSaved(STORAGE.wishlist, []));
  const [orders, setOrders] = useState(() => getSaved(STORAGE.orders, []));
  const [user, setUser] = useState(() => getSaved(STORAGE.user, null));

  useEffect(() => save(STORAGE.cart, cart), [cart]);
  useEffect(() => save(STORAGE.wishlist, wishlist), [wishlist]);
  useEffect(() => save(STORAGE.orders, orders), [orders]);
  useEffect(() => save(STORAGE.user, user), [user]);

  useEffect(() => {
    let active = true;

    fetch("https://dummyjson.com/products?limit=30")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load products");
        return response.json();
      })
      .then((data) => {
        if (active) setProducts(data.products || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addToCart = (product) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.id === product.id);

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...previous, { ...product, qty: 1 }];
    });
  };

  const buyNow = (product) => {
    if (!product) return;
    setCart([{ ...product, qty: 1 }]);
  };

  const updateQuantity = (id, qty) => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, qty: Math.max(1, Number(qty) || 1) }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart((previous) => previous.filter((item) => item.id !== id));
  };

  const toggleWishlist = (product) => {
    setWishlist((previous) =>
      previous.some((item) => item.id === product.id)
        ? previous.filter((item) => item.id !== product.id)
        : [...previous, product]
    );
  };

  const removeWishlist = (id) => {
    setWishlist((previous) => previous.filter((item) => item.id !== id));
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * 85 * item.qty,
    0
  );

  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = subtotal + delivery;
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const placeOrder = (details) => {
    if (!cart.length) return null;

    const now = new Date();

    const order = {
      id: "VLR" + now.getTime(),
      items: cart.map((item) => ({ ...item })),
      subtotal,
      delivery,
      total,
      customer: { ...details },
      paymentMethod: details.paymentMethod,
      paymentStatus:
        details.paymentMethod === "Cash on Delivery"
          ? "Pay on delivery"
          : "Demo payment successful",
      status: "Order Confirmed",
      createdAt: now.toISOString(),
      estimated: new Date(
        now.getTime() + 5 * 24 * 60 * 60 * 1000
      ).toISOString(),
    };

    const updatedOrders = [order, ...orders];

    save(STORAGE.orders, updatedOrders);
    setOrders(updatedOrders);
    setCart([]);
    save(STORAGE.cart, []);

    return order;
  };

  const register = (details) => {
    const accounts = getSaved(STORAGE.accounts, []);

    if (
      accounts.some(
        (account) =>
          account.email.toLowerCase() === details.email.toLowerCase()
      )
    ) {
      return false;
    }

    save(STORAGE.accounts, [...accounts, details]);

    setUser({
      name: details.name,
      email: details.email,
      phone: details.phone,
    });

    return true;
  };

  const login = (email, password) => {
    const accounts = getSaved(STORAGE.accounts, []);

    const account = accounts.find(
      (item) =>
        item.email.toLowerCase() === email.toLowerCase() &&
        item.password === password
    );

    if (!account) return false;

    setUser({
      name: account.name,
      email: account.email,
      phone: account.phone,
    });

    return true;
  };

  const logout = () => setUser(null);

  return (
    <StoreContext.Provider
      value={{
        products, loading, cart, wishlist, orders, user,
        addToCart, buyNow, updateQuantity, removeFromCart,
        toggleWishlist, removeWishlist, subtotal, delivery,
        total, cartCount, placeOrder, register, login, logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

function Button({ children, onClick, secondary = false, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`rounded-full px-6 py-3 text-sm font-semibold transition duration-300 ${
        secondary
          ? "border border-[#d8d7ce] text-[#292d27] hover:bg-[#efeee8]"
          : "bg-[#252a23] text-white hover:bg-[#71816a]"
      }`}
    >
      {children}
    </button>
  );
}

function Header() {
  const { cartCount, wishlist, user, logout } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="bg-[#20251f] px-4 py-2 text-center text-[10px] tracking-[.2em] text-white">
        A NEW PERSPECTIVE ON EVERYDAY LIVING
      </div>

      <header className="sticky top-0 z-40 border-b border-[#e8e5dc] bg-[#f8f7f3]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5">
          <button
            className="lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <Link to="/" className="text-3xl font-bold tracking-[.2em]">
            VELORA<span className="text-[#829078]">.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-[11px] font-semibold tracking-widest lg:flex">
            <Link to="/">HOME</Link>
            <a href="/#collection">COLLECTION</a>
            <Link to="/my-orders">MY ORDERS</Link>
          </nav>

          <div className="flex items-center gap-5">
            <Link to="/wishlist" className="relative" aria-label="Wishlist">
              <Heart size={21} />
              {wishlist.length > 0 && (
                <span className="absolute -right-2 -top-2 rounded-full bg-[#829078] px-1.5 text-[10px] text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative" aria-label="Cart">
              <ShoppingBag size={21} />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 rounded-full bg-[#829078] px-1.5 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link to={user ? "/account" : "/login"} aria-label="Account">
              <User size={21} />
            </Link>

            {user && (
              <button onClick={logout} title="Logout" aria-label="Logout">
                <LogOut size={19} />
              </button>
            )}
          </div>
        </div>

        {menuOpen && (
          <nav className="grid gap-4 border-t px-6 py-5 text-sm lg:hidden">
            <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <a href="/#collection" onClick={() => setMenuOpen(false)}>Collection</a>
            <Link to="/my-orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
            <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
            <Link to="/cart" onClick={() => setMenuOpen(false)}>Cart</Link>
            <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
          </nav>
        )}
      </header>
    </>
  );
}

function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-10">
      <p className="mb-3 text-xs font-bold tracking-[.25em] text-[#829078]">
        {eyebrow}
      </p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#777]">
          {description}
        </p>
      )}
    </div>
  );
}

/* ---------------- PRODUCT CARD ---------------- */

function ProductCard({ product }) {
  const { addToCart, buyNow, toggleWishlist, wishlist } = useStore();
  const navigate = useNavigate();

  const liked = wishlist.some((item) => item.id === product.id);
  const discount = Math.round(product.discountPercentage || 0);

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#eceae3] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/4.5] overflow-hidden bg-[#f0efe9]">
        <Link to={`/product/${product.id}`}>
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {discount > 0 && (
          <span className="absolute left-4 top-4 rounded-full bg-[#252a23] px-3 py-1.5 text-[10px] font-semibold text-white">
            {discount}% OFF
          </span>
        )}

        <button
          onClick={() => toggleWishlist(product)}
          className="absolute right-4 top-4 rounded-full bg-white p-3 shadow transition hover:scale-110"
          aria-label="Toggle wishlist"
        >
          <Heart
            size={17}
            className={liked ? "fill-red-500 text-red-500" : ""}
          />
        </button>
      </div>

      <div className="p-5">
        <p className="text-[10px] uppercase tracking-widest text-[#829078]">
          {product.category}
        </p>

        <Link to={`/product/${product.id}`}>
          <h3 className="mt-2 min-h-10 font-semibold transition hover:text-[#71816a]">
            {product.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-2 text-xs text-[#777]">
          <Star size={14} className="fill-[#c6a75e] text-[#c6a75e]" />
          <span>{Number(product.rating || 0).toFixed(1)}</span>
          <span>·</span>
          <span>{product.stock > 0 ? "In stock" : "Out of stock"}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold">
            {formatPrice(product.price * 85)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-[#999] line-through">
              {formatPrice(
                (product.price * 85) / (1 - discount / 100)
              )}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button secondary onClick={() => addToCart(product)}>
            Add to Cart
          </Button>
          <Button onClick={() => {
            buyNow(product);
            navigate("/checkout");
          }}>
            Buy Now
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ---------------- CATEGORY SECTION ---------------- */

const categoryImages = {
  beauty: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700",
  fragrances: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=700",
  furniture: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700",
  groceries: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700",
  "home-decoration": "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=700",
  laptops: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700",
  smartphones: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",
  "mens-shirts": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
  "womens-dresses": "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700",
  "womens-shoes": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=700",
  "mens-shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
  "womens-bags": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
  "mens-watches": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
  "womens-watches": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=700",
  "sunglasses": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700",
  "skin-care": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700",
};

function CategorySection({ categories, selectedCategory, onSelect }) {
  const getImage = (category) =>
    categoryImages[category] ||
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=700";

  return (
    <section className="mx-auto max-w-7xl px-5 py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[.25em] text-[#829078]">
            SHOP BY CATEGORY
          </p>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
            Find your favourites.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-[#777]">
          Explore thoughtfully selected collections for every part of your life.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.slice(0, 8).map((category) => (
          <button
            key={category}
            onClick={() => onSelect(category)}
            className={`group relative h-44 overflow-hidden rounded-2xl text-left sm:h-52 ${
              selectedCategory === category
                ? "ring-4 ring-[#829078]"
                : ""
            }`}
          >
            <img
              src={getImage(category)}
              alt={category}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-4 left-4 right-3 text-white">
              <p className="text-sm font-semibold capitalize sm:text-base">
                {category.replaceAll("-", " ")}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] tracking-wider text-white/80">
                EXPLORE <ArrowRight size={12} />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- HOME PAGE ---------------- */

function HomePage() {
  const { products, loading } = useStore();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  const categories = [...new Set(products.map((item) => item.category))];

  const filterProducts = products.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      product.category === selectedCategory;

    const price = product.price * 85;

    let matchesPrice = true;

    if (priceRange === "under500") matchesPrice = price < 500;
    if (priceRange === "500-2000") matchesPrice = price >= 500 && price <= 2000;
    if (priceRange === "2000-5000") matchesPrice = price > 2000 && price <= 5000;
    if (priceRange === "above5000") matchesPrice = price > 5000;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedProducts = [...filterProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "discount") {
      return b.discountPercentage - a.discountPercentage;
    }
    return 0;
  });

  const featuredProducts = products
    .filter((product) => product.rating >= 4.5)
    .slice(0, 4);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setPriceRange("all");
    setSortBy("featured");
  };

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#e9e9df]">
        <div className="mx-auto grid min-h-[470px] max-w-7xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:px-12">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[.3em] text-[#71816a]">
              THE VELORA COLLECTION
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-tight sm:text-7xl">
              Find beauty in the everyday.
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#6f716a]">
              Discover thoughtfully selected pieces that bring style,
              comfort and character into your everyday life.
            </p>
            <a href="#collection">
              <button className="mt-8 rounded-full bg-[#252a23] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#71816a]">
                Explore Collection <ArrowRight className="ml-2 inline" size={17} />
              </button>
            </a>
          </div>

          <div className="hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=1000"
              alt="Elegant interior collection"
              className="h-[390px] w-full rounded-[35%_35%_12px_12px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* BENEFITS STRIP */}
      <section className="border-b border-[#e8e6df] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4">
          <div className="flex items-center gap-3">
            <Package className="text-[#829078]" size={23} />
            <div>
              <p className="text-sm font-semibold">Curated Products</p>
              <p className="text-xs text-[#888]">Thoughtfully selected</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="text-[#829078]" size={23} />
            <div>
              <p className="text-sm font-semibold">Easy Delivery</p>
              <p className="text-xs text-[#888]">Simple checkout</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-[#829078]" size={23} />
            <div>
              <p className="text-sm font-semibold">Secure Experience</p>
              <p className="text-xs text-[#888]">Demo store checkout</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Heart className="text-[#829078]" size={23} />
            <div>
              <p className="text-sm font-semibold">Made for You</p>
              <p className="text-xs text-[#888]">Save your favourites</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY SHOWCASE */}
      {!loading && categories.length > 0 && (
        <CategorySection
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={(category) => {
            setSelectedCategory(category);
            document.getElementById("collection")?.scrollIntoView({
              behavior: "smooth",
            });
          }}
        />
      )}

      {/* FEATURED COLLECTION */}
      {!loading && featuredProducts.length > 0 && (
        <section className="bg-[#eeeee7] px-5 py-16">
          <div className="mx-auto max-w-7xl">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[.25em] text-[#829078]">
                  THE VELORA EDIT
                </p>
                <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
                  Customer favourites.
                </h2>
                <p className="mt-3 text-sm text-[#777]">
                  Discover some of our highest-rated picks.
                </p>
              </div>
              <a
                href="#collection"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:text-[#71816a]"
              >
                View all products <ArrowRight size={16} />
              </a>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MAIN COLLECTION */}
      <section id="collection" className="mx-auto max-w-7xl px-5 py-20">
        <PageHeading
          eyebrow="CURATED FOR YOU"
          title="Explore our collection"
          description="Discover pieces selected to make everyday living more beautiful."
        />

        {/* SEARCH + FILTERS */}
        <div className="mb-8 rounded-2xl border border-[#e8e6df] bg-white p-5">
          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div className="flex items-center gap-3 rounded-full border border-[#deddd5] bg-[#faf9f6] px-5 py-3">
              <Search size={18} className="text-[#888]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="rounded-full border border-[#deddd5] bg-[#faf9f6] px-5 py-3 text-sm outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category.replaceAll("-", " ")}
                </option>
              ))}
            </select>

            <select
              value={priceRange}
              onChange={(event) => setPriceRange(event.target.value)}
              className="rounded-full border border-[#deddd5] bg-[#faf9f6] px-5 py-3 text-sm outline-none"
            >
              <option value="all">All Prices</option>
              <option value="under500">Under ₹500</option>
              <option value="500-2000">₹500 – ₹2,000</option>
              <option value="2000-5000">₹2,000 – ₹5,000</option>
              <option value="above5000">Above ₹5,000</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#efeee8] pt-4">
            <div className="flex items-center gap-2 text-xs text-[#777]">
              <SlidersHorizontal size={15} />
              <span>Sort products by</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="rounded-full border border-[#deddd5] bg-[#faf9f6] px-4 py-2 text-xs outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>

              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-[#71816a] underline"
              >
                Clear filters
              </button>
            </div>
          </div>
        </div>

        {/* CATEGORY QUICK FILTERS */}
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-[#252a23] text-white"
                : "border border-[#deddd5] bg-white hover:bg-[#efeee8]"
            }`}
          >
            All Products
          </button>

          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold capitalize transition ${
                selectedCategory === category
                  ? "bg-[#252a23] text-white"
                  : "border border-[#deddd5] bg-white hover:bg-[#efeee8]"
              }`}
            >
              {category.replaceAll("-", " ")}
            </button>
          ))}
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-[#777]">
            Showing <strong>{sortedProducts.length}</strong> products
          </p>
          <p className="hidden text-xs text-[#999] sm:block">
            Thoughtfully selected for everyday living
          </p>
        </div>

        {loading ? (
          <p className="py-20 text-center text-[#777]">
            Loading collection...
          </p>
        ) : sortedProducts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d8d7ce] bg-white py-16 text-center">
            <Search className="mx-auto text-[#829078]" size={32} />
            <h3 className="mt-4 text-xl font-semibold">No products found</h3>
            <p className="mt-2 text-sm text-[#777]">
              Try changing your search or filter selection.
            </p>
            <button
              onClick={clearFilters}
              className="mt-5 rounded-full bg-[#252a23] px-6 py-3 text-sm text-white"
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}

/* ---------------- PRODUCT DETAILS ---------------- */

function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, buyNow, toggleWishlist, wishlist } = useStore();

  const product = products.find((item) => item.id === Number(id));

  if (!product) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20">
        <PageHeading eyebrow="PRODUCT" title="Product unavailable" />
        <Link to="/" className="underline">Return to collection</Link>
      </main>
    );
  }

  const liked = wishlist.some((item) => item.id === product.id);

  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#777]">
        <ArrowLeft size={16} /> Back to collection
      </Link>

      <div className="grid gap-12 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl bg-[#efeee8]">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="h-full max-h-[600px] min-h-[350px] w-full object-contain p-8"
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#829078]">
            {product.category}
          </p>
          <h1 className="mt-4 text-4xl font-semibold">{product.title}</h1>

          <div className="mt-4 flex items-center gap-2 text-sm text-[#777]">
            <Star size={16} className="fill-[#c6a75e] text-[#c6a75e]" />
            {Number(product.rating || 0).toFixed(1)} / 5
          </div>

          <p className="mt-4 text-2xl font-semibold">
            {formatPrice(product.price * 85)}
          </p>

          {product.discountPercentage > 0 && (
            <p className="mt-2 text-sm text-[#71816a]">
              Save {Math.round(product.discountPercentage)}% on this product.
            </p>
          )}

          <p className="mt-6 leading-8 text-[#777]">{product.description}</p>

          <p className="mt-5 text-sm text-[#777]">
            {product.stock > 0
              ? `${product.stock} items available`
              : "Currently out of stock"}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button onClick={() => addToCart(product)}>
              <ShoppingBag className="mr-2 inline" size={17} />
              Add to Cart
            </Button>

            <Button onClick={() => {
              buyNow(product);
              navigate("/checkout");
            }}>
              Buy Now
            </Button>

            <Button secondary onClick={() => toggleWishlist(product)}>
              <Heart className={`mr-2 inline ${liked ? "fill-red-500 text-red-500" : ""}`} size={17} />
              {liked ? "Saved" : "Wishlist"}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ---------------- CART ---------------- */

function CartPage() {
  const { cart, updateQuantity, removeFromCart, subtotal, delivery, total } = useStore();

  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <PageHeading eyebrow="YOUR SELECTION" title="Shopping bag" />

      {!cart.length ? (
        <EmptyState title="Your bag is empty" text="Discover something beautiful in our collection." link="/" label="Explore Collection" />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            {cart.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#e8e6df] bg-white p-5">
                <img src={item.thumbnail} alt={item.title} className="h-28 w-28 rounded-xl bg-[#f0efe9] object-contain p-2" />
                <div className="min-w-[150px] flex-1">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-2 font-semibold">{formatPrice(item.price * 85)}</p>
                  <div className="mt-4 flex items-center gap-3">
                    <button onClick={() => updateQuantity(item.id, item.qty - 1)} className="rounded-full border p-2"><Minus size={14} /></button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQuantity(item.id, item.qty + 1)} className="rounded-full border p-2"><Plus size={14} /></button>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-red-500"><Trash2 size={19} /></button>
              </div>
            ))}
          </div>

          <OrderSummary subtotal={subtotal} delivery={delivery} total={total}>
            <Link to="/checkout" className="block">
              <Button>Proceed to Checkout <ArrowRight className="ml-2 inline" size={16} /></Button>
            </Link>
          </OrderSummary>
        </div>
      )}
    </main>
  );
}

function OrderSummary({ subtotal, delivery, total, children }) {
  return (
    <aside className="h-fit rounded-2xl border border-[#e8e6df] bg-white p-7">
      <h2 className="text-xl font-semibold">Order summary</h2>
      <div className="mt-7 space-y-4 text-sm">
        <div className="flex justify-between"><span className="text-[#777]">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between"><span className="text-[#777]">Delivery</span><span>{delivery === 0 ? "FREE" : formatPrice(delivery)}</span></div>
        <div className="flex justify-between border-t pt-5 text-lg font-bold"><span>Total</span><span>{formatPrice(total)}</span></div>
      </div>
      <div className="mt-7">{children}</div>
      <p className="mt-5 text-center text-xs text-[#999]">Secure demo checkout</p>
    </aside>
  );
}

/* ---------------- WISHLIST ---------------- */

function WishlistPage() {
  const { wishlist, removeWishlist, addToCart, buyNow } = useStore();
  const navigate = useNavigate();

  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <PageHeading eyebrow="SAVED FOR LATER" title="Your wishlist" />

      {!wishlist.length ? (
        <EmptyState title="Your wishlist is empty" text="Save products you love and find them here." link="/" label="Explore Collection" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[#e8e6df] bg-white p-4">
              <Link to={`/product/${item.id}`}>
                <img src={item.thumbnail} alt={item.title} className="h-56 w-full rounded-xl bg-[#f0efe9] object-contain p-4" />
                <h3 className="mt-4 font-semibold">{item.title}</h3>
              </Link>
              <p className="mt-2 font-semibold">{formatPrice(item.price * 85)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button secondary onClick={() => addToCart(item)}>Add to Cart</Button>
                <Button onClick={() => {
                  buyNow(item);
                  navigate("/checkout");
                }}>Buy Now</Button>
              </div>
              <button onClick={() => removeWishlist(item.id)} className="mt-4 text-xs text-red-500">Remove from wishlist</button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

/* ---------------- LOGIN AND REGISTER ---------------- */

function LoginPage() {
  const { login, register, user } = useStore();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", phone: "", email: "", password: "", confirm: "",
  });

  if (user) return <Navigate to="/account" replace />;

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");

    if (isRegister) {
      if (!form.name.trim() || !form.phone.trim()) {
        setError("Please enter your name and phone number.");
        return;
      }
      if (form.password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }
      if (form.password !== form.confirm) {
        setError("Passwords do not match.");
        return;
      }

      const success = register(form);
      if (!success) {
        setError("An account with this email already exists.");
        return;
      }
    } else {
      if (!login(form.email, form.password)) {
        setError("Incorrect email or password.");
        return;
      }
    }

    navigate("/account");
  };

  return (
    <main className="mx-auto grid min-h-[75vh] max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2">
      <div className="hidden rounded-3xl bg-[#e9e9df] p-12 md:block">
        <p className="text-xs font-bold tracking-[.3em] text-[#71816a]">WELCOME TO VELORA</p>
        <h1 className="mt-6 text-5xl font-semibold leading-tight">A little more beautiful, every day.</h1>
        <p className="mt-6 text-sm leading-7 text-[#777]">Sign in to manage your orders, save your favourite pieces and enjoy a thoughtful shopping experience.</p>
        <img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=700" alt="VELORA lifestyle" className="mt-10 h-52 w-full rounded-2xl object-cover" />
      </div>

      <div className="mx-auto w-full max-w-md">
        <p className="text-xs font-bold tracking-[.2em] text-[#829078]">YOUR VELORA ACCOUNT</p>
        <h1 className="mt-3 text-4xl font-semibold">{isRegister ? "Create account" : "Welcome back"}</h1>
        <p className="mt-3 text-sm text-[#777]">{isRegister ? "Create an account to begin your journey." : "Sign in to continue to your account."}</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          {isRegister && (
            <>
              <input name="name" value={form.name} onChange={update} placeholder="Full name" className="w-full rounded-xl border p-4 text-sm outline-none focus:border-[#829078]" required />
              <input name="phone" value={form.phone} onChange={update} placeholder="Phone number" className="w-full rounded-xl border p-4 text-sm outline-none focus:border-[#829078]" required />
            </>
          )}

          <input name="email" type="email" value={form.email} onChange={update} placeholder="Email address" className="w-full rounded-xl border p-4 text-sm outline-none focus:border-[#829078]" required />

          <div className="flex items-center rounded-xl border pr-4 focus-within:border-[#829078]">
            <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder="Password" className="w-full rounded-xl p-4 text-sm outline-none" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Show password">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {isRegister && (
            <input name="confirm" type="password" value={form.confirm} onChange={update} placeholder="Confirm password" className="w-full rounded-xl border p-4 text-sm outline-none" required />
          )}

          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <button type="submit" className="w-full rounded-full bg-[#252a23] py-4 text-sm font-semibold text-white hover:bg-[#71816a]">
            {isRegister ? "Create Account" : "Sign In"} <ArrowRight className="ml-2 inline" size={16} />
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#777]">
          {isRegister ? "Already have an account?" : "New to VELORA?"}{" "}
          <button onClick={() => { setIsRegister(!isRegister); setError(""); }} className="font-semibold text-[#53634c] underline">
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </p>
      </div>
    </main>
  );
}

/* ---------------- ACCOUNT ---------------- */

function AccountPage() {
  const { user, orders, logout } = useStore();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <PageHeading eyebrow="YOUR ACCOUNT" title={`Hello, ${user.name}`} description={user.email} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Link to="/my-orders" className="rounded-2xl border bg-white p-7 hover:border-[#829078]">
          <Package size={27} />
          <h2 className="mt-5 text-xl font-semibold">My Orders</h2>
          <p className="mt-2 text-sm text-[#777]">{orders.length} order(s) placed</p>
        </Link>
        <Link to="/wishlist" className="rounded-2xl border bg-white p-7 hover:border-[#829078]">
          <Heart size={27} />
          <h2 className="mt-5 text-xl font-semibold">Wishlist</h2>
          <p className="mt-2 text-sm text-[#777]">Your saved collection</p>
        </Link>
      </div>
      <div className="mt-7">
        <Button secondary onClick={logout}>
          <LogOut className="mr-2 inline" size={16} /> Logout
        </Button>
      </div>
    </main>
  );
}

/* ---------------- CHECKOUT ---------------- */

function CheckoutPage() {
  const { cart, subtotal, delivery, total, placeOrder, user } = useStore();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "Cash on Delivery",
  });

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!form.name || !form.email || !form.phone || !form.address ||
        !form.city || !form.state || !form.pincode) {
      setError("Please complete all delivery details.");
      return;
    }

    const order = placeOrder(form);
    if (!order) {
      setError("Unable to place your order. Please try again.");
      return;
    }

    navigate(`/order-success/${order.id}`, { replace: true });
  };

  if (!cart.length) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-16">
        <PageHeading eyebrow="CHECKOUT" title="Your bag is empty" />
        <Link to="/" className="underline">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-16">
      <PageHeading eyebrow="SECURE CHECKOUT" title="Delivery details" />
      <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_370px]">
        <div className="rounded-2xl border border-[#e8e6df] bg-white p-6 sm:p-9">
          <h2 className="mb-6 text-xl font-semibold">Shipping information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["name", "Full name"], ["email", "Email address"],
              ["phone", "Phone number"], ["pincode", "PIN code"],
              ["city", "City"], ["state", "State"],
            ].map(([name, placeholder]) => (
              <input key={name} name={name} value={form[name]} onChange={update} placeholder={placeholder} className="rounded-xl border p-4 text-sm outline-none focus:border-[#829078]" required />
            ))}
            <textarea name="address" value={form.address} onChange={update} placeholder="Full delivery address" className="min-h-28 rounded-xl border p-4 text-sm outline-none focus:border-[#829078] sm:col-span-2" required />
          </div>

          <h2 className="mb-5 mt-10 text-xl font-semibold">Payment method</h2>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-4">
            <input type="radio" name="paymentMethod" value="Cash on Delivery" checked={form.paymentMethod === "Cash on Delivery"} onChange={update} />
            <span className="text-sm">Cash on Delivery</span>
          </label>
          <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border p-4">
            <input type="radio" name="paymentMethod" value="Demo Online Payment" checked={form.paymentMethod === "Demo Online Payment"} onChange={update} />
            <span className="text-sm">Demo Online Payment</span>
          </label>

          {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <button type="submit" className="mt-7 w-full rounded-full bg-[#252a23] py-4 font-semibold text-white hover:bg-[#71816a]">
            Place Order · {formatPrice(total)}
          </button>
        </div>

        <OrderSummary subtotal={subtotal} delivery={delivery} total={total}>
          <p className="text-xs leading-6 text-[#888]">Your order will be saved in your VELORA order history after confirmation.</p>
        </OrderSummary>
      </form>
    </main>
  );
}

/* ---------------- EMPTY STATE ---------------- */

function EmptyState({ title, text, link, label }) {
  return (
    <div className="rounded-3xl border border-dashed border-[#d8d7ce] bg-white px-6 py-16 text-center">
      <ShoppingBag size={35} className="mx-auto text-[#829078]" />
      <h2 className="mt-5 text-2xl font-semibold">{title}</h2>
      <p className="mt-3 text-sm text-[#777]">{text}</p>
      <Link to={link} className="mt-7 inline-block rounded-full bg-[#252a23] px-7 py-3 text-sm font-semibold text-white">{label}</Link>
    </div>
  );
}

/* ---------------- ORDER SUCCESS ---------------- */

function OrderSuccessPage() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.id === id);

  if (!order) {
    return <main className="mx-auto max-w-5xl px-5 py-16"><EmptyState title="Order not found" text="Check your order history." link="/my-orders" label="My Orders" /></main>;
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-20 text-center">
      <CheckCircle className="mx-auto text-[#829078]" size={65} />
      <p className="mt-7 text-xs font-bold tracking-[.25em] text-[#829078]">ORDER CONFIRMED</p>
      <h1 className="mt-4 text-4xl font-semibold">Thank you for your order.</h1>
      <p className="mt-4 text-sm text-[#777]">Your order has been successfully placed.</p>
      <div className="mt-9 rounded-2xl border bg-white p-7 text-left">
        <p className="text-xs text-[#888]">ORDER NUMBER</p>
        <p className="mt-2 text-xl font-bold">{order.id}</p>
        <p className="mt-5 text-sm">Total paid / payable: <strong>{formatPrice(order.total)}</strong></p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/my-orders"><Button>View My Orders</Button></Link>
        <Link to={`/invoice/${order.id}`}><Button secondary>View Invoice</Button></Link>
      </div>
    </main>
  );
}

/* ---------------- ORDER HISTORY ---------------- */

function OrdersPage() {
  const { orders } = useStore();

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <PageHeading eyebrow="YOUR PURCHASES" title="My Orders" description="View your order history, track deliveries and download invoices." />

      {!orders.length ? (
        <EmptyState title="No orders yet" text="Your placed orders will appear here." link="/" label="Start Shopping" />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-[#e8e6df] bg-white p-6">
              <div className="flex flex-wrap justify-between gap-4 border-b pb-5">
                <div>
                  <p className="text-xs text-[#888]">ORDER ID</p>
                  <p className="mt-1 font-semibold">{order.id}</p>
                </div>
                <div>
                  <p className="text-xs text-[#888]">ORDER DATE</p>
                  <p className="mt-1 text-sm">{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-[#888]">TOTAL</p>
                  <p className="mt-1 font-semibold">{formatPrice(order.total)}</p>
                </div>
                <span className="h-fit rounded-full bg-[#edf1e9] px-4 py-2 text-xs font-semibold text-[#53634c]">{order.status}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-5 pt-5">
                <div className="flex items-center gap-4">
                  <img src={order.items[0]?.thumbnail} alt="" className="h-16 w-16 rounded-xl bg-[#f0efe9] object-contain p-2" />
                  <div>
                    <p className="font-semibold">{order.items[0]?.title}</p>
                    <p className="mt-1 text-xs text-[#888]">
                      {order.items.length} product type(s) · {order.items.reduce((sum, item) => sum + item.qty, 0)} item(s)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/orders/${order.id}`}><Button secondary>Details</Button></Link>
                  <Link to={`/track/${order.id}`}><Button secondary>Track</Button></Link>
                  <Link to={`/invoice/${order.id}`}><Button>View Bill</Button></Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

/* ---------------- ORDER DETAILS ---------------- */

function OrderDetailsPage() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.id === id);

  if (!order) return <main className="mx-auto max-w-5xl px-5 py-16"><EmptyState title="Order not found" text="Return to your order history." link="/my-orders" label="My Orders" /></main>;

  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <PageHeading eyebrow="ORDER DETAILS" title={`Order ${order.id}`} />
      <div className="rounded-2xl border bg-white p-7">
        <p className="font-semibold">{order.status}</p>
        <p className="mt-2 text-sm text-[#777]">Placed on {new Date(order.createdAt).toLocaleString("en-IN")}</p>
        <div className="mt-7 space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 border-b pb-4">
              <img src={item.thumbnail} alt={item.title} className="h-16 w-16 rounded-xl bg-[#f0efe9] object-contain p-2" />
              <div className="flex-1">
                <p className="font-semibold">{item.title}</p>
                <p className="text-xs text-[#888]">Quantity: {item.qty}</p>
              </div>
              <p className="font-semibold">{formatPrice(item.price * 85 * item.qty)}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-right text-xl font-bold">Total: {formatPrice(order.total)}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/track/${order.id}`}><Button>Track Order</Button></Link>
          <Link to={`/invoice/${order.id}`}><Button secondary>View Invoice</Button></Link>
        </div>
      </div>
    </main>
  );
}

/* ---------------- ORDER TRACKING ---------------- */

function TrackingPage() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.id === id);

  if (!order) return <main className="mx-auto max-w-5xl px-5 py-16"><EmptyState title="Order not found" text="Return to your order history." link="/my-orders" label="My Orders" /></main>;

  const steps = [
    ["Order Confirmed", "Your order has been received.", CheckCircle],
    ["Processing", "Your items are being prepared.", Package],
    ["Shipped", "Your package is on its way.", Truck],
    ["Out for Delivery", "Your package is with the delivery partner.", MapPin],
    ["Delivered", "Your order has reached you.", ShieldCheck],
  ];

  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <PageHeading eyebrow="DELIVERY UPDATES" title="Track your order" description={`Order ${order.id}`} />
      <div className="rounded-2xl border bg-white p-7">
        <div className="mb-8 rounded-xl bg-[#f1f2ec] p-5 text-sm text-[#53634c]">
          This is a demonstration tracking timeline. It is not connected to a live courier service.
        </div>
        <div className="space-y-8">
          {steps.map(([title, description, Icon], index) => (
            <div key={title} className="flex gap-5">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${index === 0 ? "bg-[#829078] text-white" : "bg-[#f0efe9] text-[#999]"}`}>
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-[#888]">{description}</p>
                {index === 0 && <p className="mt-2 text-xs text-[#829078]">Confirmed · {new Date(order.createdAt).toLocaleString("en-IN")}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

/* ---------------- PDF INVOICE ---------------- */

function downloadInvoice(order) {
  const doc = new jsPDF();
  const width = doc.internal.pageSize.getWidth();
  const customer = order.customer || {};
  const date = new Date(order.createdAt).toLocaleDateString("en-IN");

  doc.setFillColor(32, 37, 31);
  doc.rect(0, 0, width, 42, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(25);
  doc.text("VELORA.", 18, 22);
  doc.setFontSize(17);
  doc.text("INVOICE", width - 18, 22, { align: "right" });

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(10);
  doc.text(`Invoice / Order ID: ${order.id}`, 18, 57);
  doc.text(`Invoice Date: ${date}`, 18, 65);

  doc.setFont("helvetica", "bold");
  doc.text("BILL TO", 112, 57);
  doc.setFont("helvetica", "normal");

  [
    customer.name,
    customer.email,
    customer.phone,
    customer.address,
    [customer.city, customer.state].filter(Boolean).join(", "),
    customer.pincode,
  ].filter(Boolean).forEach((line, index) => {
    doc.text(String(line), 112, 65 + index * 6);
  });

  const rows = order.items.map((item) => [
    item.title,
    String(item.qty),
    formatPrice(item.price * 85),
    formatPrice(item.price * 85 * item.qty),
  ]);

  autoTable(doc, {
    startY: 108,
    head: [["PRODUCT", "QTY", "UNIT PRICE", "AMOUNT"]],
    body: rows,
    theme: "grid",
    margin: { left: 18, right: 18 },
    styles: { fontSize: 9, cellPadding: 5 },
    headStyles: { fillColor: [32, 37, 31] },
  });

  let y = doc.lastAutoTable.finalY + 12;
  if (y > 250) {
    doc.addPage();
    y = 25;
  }

  doc.setFont("helvetica", "normal");
  doc.text(`Subtotal: ${formatPrice(order.subtotal)}`, width - 18, y, { align: "right" });
  y += 8;
  doc.text(`Delivery: ${order.delivery === 0 ? "FREE" : formatPrice(order.delivery)}`, width - 18, y, { align: "right" });
  y += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`GRAND TOTAL: ${formatPrice(order.total)}`, width - 18, y, { align: "right" });
  y += 15;

  doc.setFontSize(9);
  doc.text(`Payment method: ${order.paymentMethod}`, 18, y);
  y += 7;
  doc.text(`Payment status: ${order.paymentStatus}`, 18, y);

  doc.setFontSize(10);
  doc.text("THANK YOU FOR SHOPPING WITH VELORA.", width / 2, 280, { align: "center" });
  doc.save(`VELORA-Invoice-${order.id}.pdf`);
}

function InvoicePage() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.id === id);

  if (!order) return <main className="mx-auto max-w-5xl px-5 py-16"><EmptyState title="Invoice unavailable" text="This order could not be found." link="/my-orders" label="My Orders" /></main>;

  const customer = order.customer || {};

  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <PageHeading eyebrow="VELORA BILLING" title="Your invoice" description={`Invoice for order ${order.id}`} />
        <Button onClick={() => downloadInvoice(order)}>
          <Download className="mr-2 inline" size={17} /> Download PDF
        </Button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#e8e6df] bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-5 bg-[#20251f] p-8 text-white sm:p-10">
          <div>
            <h2 className="text-3xl font-bold tracking-[.2em]">VELORA.</h2>
            <p className="mt-2 text-[10px] tracking-[.2em] text-white/60">THOUGHTFULLY CURATED. BEAUTIFULLY YOURS.</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs tracking-widest text-white/60">INVOICE</p>
            <p className="mt-2 font-semibold">{order.id}</p>
            <p className="mt-1 text-xs text-white/60">{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
          </div>
        </div>

        <div className="p-7 sm:p-10">
          <div className="grid gap-8 border-b pb-8 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#829078]">BILL TO</p>
              <h3 className="mt-3 font-semibold">{customer.name}</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#777]">
                {[customer.email, customer.phone, customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join("\n")}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold tracking-widest text-[#829078]">ORDER INFORMATION</p>
              <p className="mt-3 text-sm leading-7">Order ID: <strong>{order.id}</strong></p>
              <p className="text-sm leading-7">Payment: {order.paymentMethod}</p>
              <p className="text-sm leading-7">Payment status: {order.paymentStatus}</p>
              <p className="text-sm leading-7">Order status: {order.status}</p>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-[#f4f3ed] text-xs tracking-wider text-[#777]">
                <tr>
                  <th className="p-4">PRODUCT</th>
                  <th className="p-4 text-center">QTY</th>
                  <th className="p-4 text-right">UNIT PRICE</th>
                  <th className="p-4 text-right">AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-4 font-medium">{item.title}</td>
                    <td className="p-4 text-center">{item.qty}</td>
                    <td className="p-4 text-right">{formatPrice(item.price * 85)}</td>
                    <td className="p-4 text-right font-semibold">{formatPrice(item.price * 85 * item.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto mt-8 max-w-sm space-y-4 text-sm">
            <div className="flex justify-between"><span className="text-[#777]">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-[#777]">Delivery</span><span>{order.delivery === 0 ? "FREE" : formatPrice(order.delivery)}</span></div>
            <div className="flex justify-between border-t pt-5 text-xl font-bold"><span>Grand Total</span><span>{formatPrice(order.total)}</span></div>
          </div>

          <div className="mt-10 rounded-2xl bg-[#f4f3ed] p-6 text-center">
            <p className="font-semibold">Thank you for shopping with VELORA.</p>
            <p className="mt-2 text-xs text-[#777]">This is a computer-generated order invoice.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ---------------- FOOTER ---------------- */

function Footer() {
  return (
    <footer className="mt-16 bg-[#20251f] px-6 py-12 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[.2em]">VELORA.</h2>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">Thoughtfully curated pieces for beautifully lived everyday moments.</p>
        </div>
        <div>
          <h3 className="text-xs font-bold tracking-widest">QUICK LINKS</h3>
          <div className="mt-4 grid gap-3 text-sm text-white/70">
            <Link to="/">Home</Link>
            <Link to="/my-orders">My Orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Shopping Bag</Link>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-bold tracking-widest">CUSTOMER CARE</h3>
          <p className="mt-4 text-sm leading-6 text-white/70">A thoughtful shopping experience, from discovery to delivery.</p>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-white/15 pt-6 text-xs text-white/50">© {new Date().getFullYear()} VELORA. All rights reserved.</p>
    </footer>
  );
}

/* ---------------- APP ROUTES ---------------- */

function AppLayout() {
  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#252a23]">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-success/:id" element={<OrderSuccessPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/my-orders" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailsPage />} />
        <Route path="/track/:id" element={<TrackingPage />} />
        <Route path="/invoice/:id" element={<InvoicePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppLayout />
      </StoreProvider>
    </BrowserRouter>
  );
}