
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Wishlist from "./pages/Wishlist.jsx";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f7f3] px-6 text-center">
      <h1 className="text-7xl font-bold text-[#273326]">404</h1>
      <h2 className="mt-4 text-2xl font-bold">Page not found</h2>
      <p className="mt-2 text-gray-500">
        Sorry, the page you are looking for doesn't exist.
      </p>
      <a
        href="/"
        className="mt-7 rounded-full bg-[#273326] px-8 py-3 font-semibold text-white"
      >
        Back to Home
      </a>
    </div>
  );
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
