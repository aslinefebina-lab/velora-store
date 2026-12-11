
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { getItem, setItem } from "../utils/storage";

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(
    () => getItem("orders")
  );

  useEffect(() => {
    setItem("orders", orders);
  }, [orders]);

  function placeOrder(orderDetails) {
    const newOrder = {
      id: `VEL-${Date.now()}`,
      ...orderDetails,
      status: "Confirmed",
      paymentStatus:
        orderDetails.paymentMethod === "Cash on Delivery"
          ? "Pending"
          : "Paid (Demo)",
      createdAt: new Date().toISOString(),
      estimatedDelivery: new Date(
        Date.now() + 5 * 24 * 60 * 60 * 1000
      ).toISOString(),
      trackingHistory: [
        {
          status: "Order Confirmed",
          date: new Date().toISOString(),
          description: "Your order has been successfully placed.",
        },
      ],
    };

    setOrders((previousOrders) => [
      newOrder,
      ...previousOrders,
    ]);

    return newOrder;
  }

  function getOrderById(id) {
    return orders.find((order) => order.id === id);
  }

  function updateOrderStatus(id, status, description) {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? {
              ...order,
              status,
              trackingHistory: [
                ...order.trackingHistory,
                {
                  status,
                  date: new Date().toISOString(),
                  description,
                },
              ],
            }
          : order
      )
    );
  }

  const value = {
    orders,
    placeOrder,
    getOrderById,
    updateOrderStatus,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error(
      "useOrders must be used inside OrderProvider"
    );
  }

  return context;
}
