
export function formatPrice(price) {
  const inrPrice = Math.round(price * 85);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(inrPrice);
}
