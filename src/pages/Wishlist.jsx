
import { Link } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react";

import { formatPrice } from "../utils/formatPrice";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Wishlist() {
  const { addToCart } = useCart();

  const {
    wishlist,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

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
              Your favourites
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#20251f] md:text-4xl">
              My Wishlist
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {wishlist.length} saved{" "}
              {wishlist.length === 1 ? "product" : "products"}
            </p>
          </div>

          {wishlist.length > 0 && (
            <button
              onClick={clearWishlist}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Clear wishlist
            </button>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center">
            <Heart size={48} className="mx-auto text-gray-300" />

            <h2 className="mt-5 text-2xl font-bold">
              Your wishlist is empty
            </h2>

            <p className="mt-2 text-gray-500">
              Save the products you love and find them here.
            </p>

            <Link
              to="/"
              className="mt-7 inline-block rounded-full bg-[#273326] px-8 py-3 font-semibold text-white hover:bg-[#3b4b38]"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlist.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-2xl bg-white"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="flex h-56 items-center justify-center bg-[#f3f2ed] p-6"
                >
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-contain transition duration-300 hover:scale-105"
                  />
                </Link>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#78836b]">
                    {product.category}
                  </p>

                  <Link to={`/product/${product.id}`}>
                    <h2 className="mt-2 font-bold text-[#20251f] hover:underline">
                      {product.title}
                    </h2>
                  </Link>

                  <p className="mt-3 text-lg font-bold">
                    {formatPrice(product.price)}
                  </p>

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock <= 0}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#273326] px-3 py-3 text-sm font-semibold text-white hover:bg-[#3b4b38] disabled:opacity-50"
                    >
                      <ShoppingBag size={16} />
                      Add to cart
                    </button>

                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      className="rounded-full border border-gray-200 p-3 text-red-500 hover:bg-red-50"
                      aria-label={`Remove ${product.title} from wishlist`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
