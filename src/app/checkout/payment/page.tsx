"use client";

import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface OrderInfo {
  id: string;
  totalAmount: string;
  payment: { razorpayOrderId: string } | null;
}

function PaymentPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    fetch(`/api/orders/${orderId}`)
      .then((res) => res.json())
      .then((data) => setOrder(data.order))
      .catch(() => setError("Could not load order"));
  }, [orderId]);

  if (!orderId) {
    return <p className="mx-auto max-w-md px-4 py-16 text-sm">Missing order.</p>;
  }

  function payNow() {
    if (!order?.payment) return;
    const rzp = new window.Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: Math.round(Number(order.totalAmount) * 100),
      currency: "INR",
      name: "StyleHub",
      order_id: order.payment.razorpayOrderId,
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, ...response }),
        });
        if (res.ok) {
          router.push(`/orders/${orderId}/success`);
        } else {
          setError("Payment verification failed. Please contact support.");
        }
      },
      theme: { color: "#000000" },
    });
    rzp.open();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onReady={() => setScriptReady(true)}
      />
      <h1 className="mb-4 text-2xl font-semibold">Payment</h1>

      {order ? (
        <>
          <p className="mb-6 text-ink-soft">
            Amount due: {formatPrice(order.totalAmount)}
          </p>
          <button
            onClick={payNow}
            disabled={!scriptReady}
            className="rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            Pay now
          </button>
        </>
      ) : (
        <p className="text-sm text-ink-soft">Loading order...</p>
      )}

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentPageInner />
    </Suspense>
  );
}
