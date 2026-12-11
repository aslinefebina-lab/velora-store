
import { Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { formatPrice } from "../utils/formatPrice";
import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cart,
    cartCount,
    subtotal,
    deliveryFee,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <main className="min-h-screen bg-[#f8f7f3] px-5 py-10 md:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-black"
        >
          <ArrowLeft size={18} />
          Continue shopping
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#78836b]">
              Your selections
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#20251f] md:text-4xl">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Clear cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center">
            <ShoppingBag size={48} className="mx-auto text-gray-300" />
            <h2 className="mt-5 text-2xl font-bold">Your cart is empty</h2>
            <p className="mt-2 text-gray-500">
              Discover something you'll love.
            </p>
            <Link
              to="/"
              className="mt-7 inline-block rounded-full bg-[#273326] px-8 py-3 font-semibold text-white hover:bg-[#3b4b38]"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4">
              {cart.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex h-28 w-full items-center justify-center rounded-xl bg-[#f8f7f3] p-3 sm:w-28">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-[#20251f]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {formatPrice(item.price)}
                    </p>

                    <div className="mt-4 flex items-center gap-3">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.qty - 1)
                        }
                        disabled={item.qty <= 1}
                        className="rounded-full border p-2 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-5 text-center font-semibold">
                        {item.qty}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.qty + 1)
                        }
                        disabled={item.qty >= item.stock}
                        className="rounded-full border p-2 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="font-bold">
                      {formatPrice(item.price * item.qty)}
                    </p>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-2xl bg-white p-6">
              <h2 className="text-xl font-bold">Order Summary</h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery</span>
                  <span className="font-semibold">
                    {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                  </span>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-base">
                    <span className="font-bold">Total</span>
                    <span className="font-bold">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs text-gray-500">
                Free delivery on orders above ₹999.
              </p>

              <button
                disabled
                className="mt-7 w-full rounded-full bg-[#273326] px-6 py-4 font-semibold text-white opacity-60"
              >
                Checkout — Coming Soon
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
