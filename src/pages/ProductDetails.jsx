
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
} from "lucide-react";

import { getProductById } from "../api/products";
import { formatPrice } from "../utils/formatPrice";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        setError("Unable to load this product. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <p className="text-gray-500">{error}</p>
        <Link to="/" className="font-semibold underline">
          Return to shopping
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);

  return (
    <main className="min-h-screen bg-[#f8f7f3] px-5 py-10 md:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-black"
        >
          <ArrowLeft size={18} />
          Back to shopping
        </Link>

        <div className="grid gap-12 md:grid-cols-2">
          <div className="flex min-h-[350px] items-center justify-center rounded-3xl bg-white p-8 md:min-h-[520px]">
            <img
              src={product.thumbnail}
              alt={product.title}
              className="max-h-[420px] w-full object-contain"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#78836b]">
              {product.category}
            </p>

            <h1 className="text-3xl font-bold leading-tight text-[#20251f] md:text-4xl">
              {product.title}
            </h1>

            <div className="mt-5 flex items-center gap-2">
              <Star size={18} className="fill-amber-400 text-amber-400" />
              <span className="font-semibold">{product.rating}</span>
              <span className="text-sm text-gray-500">
                ({product.reviews?.length || 0} reviews)
              </span>
            </div>

            <p className="mt-6 text-3xl font-bold text-[#20251f]">
              {formatPrice(product.price)}
            </p>

            <p className="mt-6 leading-7 text-gray-600">
              {product.description}
            </p>

            <p className="mt-5 text-sm text-gray-500">
              {product.stock > 0
                ? `${product.stock} items available`
                : "Currently out of stock"}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#273326] px-7 py-4 font-semibold text-white transition hover:bg-[#3b4b38] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag size={18} />
                Add to cart
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-6 py-4 font-semibold transition hover:bg-white"
              >
                <Heart
                  size={18}
                  className={wishlisted ? "fill-red-500 text-red-500" : ""}
                />
                {wishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
