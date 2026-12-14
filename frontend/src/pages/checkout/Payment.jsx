
import { useNavigate, useSearchParams } from "react-router-dom";
import { useRef, useState } from "react";
import { useCart } from "../../context/CartContext";
import { createOrder } from "../../services/ordersApi";
import {
  createRazorpayOrder,
  loadRazorpayCheckout,
  markPaymentFailed,
  retryPayment,
  verifyRazorpayPayment,
} from "../../services/paymentApi";

function Payment() {
  const [searchParams] = useSearchParams();
  const retryPaymentId = searchParams.get("retry_payment_id");
  const [method, setMethod] = useState(() =>
    retryPaymentId ? "RAZORPAY" : "COD"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const paymentHandled = useRef(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const savedAddress = sessionStorage.getItem("checkoutAddress");
    if (!retryPaymentId && !savedAddress) {
      setError("Please enter your delivery address first.");
      navigate("/checkout/address");
      return;
    }

    try {
      let shippingAddress = "";
      if (savedAddress) {
        const address = JSON.parse(savedAddress);
        shippingAddress = [
          `${address.fullName}, ${address.phone}`,
          address.street,
          `${address.city}, ${address.state} ${address.pincode}`,
        ].join("\n");
      }

      setLoading(true);
      setError("");
      if (method === "COD") {
        const order = await createOrder({
          shippingAddress,
          paymentMethod: method,
        });
        sessionStorage.setItem("lastOrderId", String(order.id));
        sessionStorage.removeItem("lastPaymentId");
        sessionStorage.removeItem("checkoutAddress");
        sessionStorage.removeItem("checkoutIdempotencyKey");
        await refreshCart();
        navigate("/checkout/success", {
          replace: true,
          state: { order },
        });
        return;
      }

      let checkout;
      if (retryPaymentId) {
        checkout = await retryPayment(retryPaymentId);
      } else {
        const idempotencyKey =
          sessionStorage.getItem("checkoutIdempotencyKey") ||
          crypto.randomUUID();
        sessionStorage.setItem("checkoutIdempotencyKey", idempotencyKey);
        checkout = await createRazorpayOrder({
          shippingAddress,
          idempotencyKey,
        });
      }
      await loadRazorpayCheckout();
      if (!window.Razorpay) {
        throw new Error("Razorpay Checkout did not initialize.");
      }

      paymentHandled.current = false;
      const razorpay = new window.Razorpay({
        key: checkout.key_id,
        amount: checkout.amount_paise,
        currency: checkout.currency,
        name: "ShopZone",
        description: `Order ${checkout.order.order_number}`,
        order_id: checkout.razorpay_order_id,
        notes: { order_number: checkout.order.order_number },
        theme: { color: "#2563eb" },
        handler: async (paymentResponse) => {
          if (paymentHandled.current) return;
          paymentHandled.current = true;
          setLoading(true);
          try {
            const verified = await verifyRazorpayPayment(paymentResponse);
            if (verified.payment.status === "SUCCESS") {
              sessionStorage.setItem("lastOrderId", String(verified.order.id));
              sessionStorage.setItem(
                "lastPaymentId",
                String(verified.payment.id)
              );
              sessionStorage.removeItem("checkoutAddress");
              sessionStorage.removeItem("checkoutIdempotencyKey");
              await refreshCart();
            }
            navigate("/checkout/success", {
              replace: true,
              state: {
                order: verified.order,
                payment: verified.payment,
              },
            });
          } catch (verificationError) {
            navigate(
              `/checkout/payment-failure?payment_id=${checkout.payment.id}`,
              {
                replace: true,
                state: {
                  message:
                    verificationError.message ||
                    "Payment verification failed. Please retry.",
                },
              }
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            if (paymentHandled.current) return;
            paymentHandled.current = true;
            try {
              await markPaymentFailed(checkout.payment.id);
            } catch (failureError) {
              setError(
                failureError.message ||
                  "Unable to update the cancelled payment."
              );
            }
            navigate(
              `/checkout/payment-failure?payment_id=${checkout.payment.id}`,
              { replace: true }
            );
          },
        },
      });
      razorpay.on("payment.failed", async (failure) => {
        if (paymentHandled.current) return;
        paymentHandled.current = true;
        try {
          await markPaymentFailed(checkout.payment.id);
        } catch (failureError) {
          setError(
            failureError.message || "Unable to update the failed payment."
          );
        }
        navigate(
          `/checkout/payment-failure?payment_id=${checkout.payment.id}`,
          {
            replace: true,
            state: {
              message:
                failure.error?.description || "The payment was not completed.",
            },
          }
        );
      });
      razorpay.open();
      setLoading(false);
    } catch (requestError) {
      setError(requestError.message || "Unable to place your order.");
      setLoading(false);
    }
  }

  return (
    <section className="container section">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Payment Method</h1>
        {error && <p className="error-message">{error}</p>}

        {!retryPaymentId && (
          <label className="radio-label">
            <input
              type="radio"
              value="COD"
              checked={method === "COD"}
              onChange={(e) => setMethod(e.target.value)}
            />
            Cash on Delivery
          </label>
        )}

        <label className="radio-label">
          <input
            type="radio"
            value="RAZORPAY"
            checked={method === "RAZORPAY"}
            onChange={(e) => setMethod(e.target.value)}
          />
          Online Payment (Razorpay)
        </label>

        <button type="submit" disabled={loading}>
          {loading
            ? "Processing..."
            : method === "COD" && !retryPaymentId
              ? "Place Order"
              : "Pay with Razorpay"}
        </button>
      </form>
    </section>
  );
}

export default Payment;
