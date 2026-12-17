/**
 * FAQ content for the homepage FAQ section (DESIGN-DIRECTION §8, §27 C19).
 * Answers are grounded in the implemented spec only — PRD, ORDER-LIFECYCLE,
 * PAYMENT-FLOW and API-SPEC. Nothing here promises features, payment
 * methods, cancellation rights, or support channels that do not exist.
 */
export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    id: "what-is-krishihaat",
    question: "What is KrishiHaat?",
    answer:
      "KrishiHaat is an agricultural marketplace that connects buyers directly with local farmers, allowing customers to discover and pre-order seasonal agricultural products. Every listing shows the farm, district, and expected harvest date, so you know where your food comes from before you order.",
  },
  {
    id: "how-pre-ordering-works",
    question: "How does pre-ordering work?",
    answer:
      "Browse open harvests, open a listing to see its farm, district, harvest date, and price per kilogram, then choose your quantity in kilograms and pay in full at checkout. Your order is confirmed against that specific harvest, and the total — quantity × price per kg plus the delivery charge — is shown before you pay.",
  },
  {
    id: "when-receive-order",
    question: "When will I receive my order?",
    answer:
      "Your order is delivered after the harvest is ready: the farmer dispatches the batch once harvesting is complete, then marks it delivered. Each listing shows the expected harvest date — treat that as the timeframe, not a guaranteed delivery date, since farming timelines can shift with the weather.",
  },
  {
    id: "quantity-in-kilograms",
    question: "Can I choose the quantity in kilograms?",
    answer:
      "Yes. Choose any quantity in whole kilograms, from the batch minimum order up to the kilograms still available. The price updates as you choose, and the final total is confirmed before payment.",
  },
  {
    id: "how-to-pay",
    question: "How can I pay for my order?",
    answer:
      "Payment is completed in full at checkout through KrishiHaat's secure online payment gateway (SSLCommerz); the available payment options are shown on the gateway page. KrishiHaat does not offer cash on delivery.",
  },
  {
    id: "harvest-delayed",
    question: "What happens if the harvest is delayed?",
    answer:
      "Harvest timelines can shift because of weather and farming conditions, so a harvest date may move. Follow your order in your buyer dashboard — its status is always the most up-to-date information. If a harvest fails entirely, the batch will be cancelled and any paid order will show as Refund Pending.",
  },
  {
    id: "cancel-pre-order",
    question: "Can I cancel my pre-order?",
    answer:
      "Once an order is paid and confirmed, it cannot be cancelled from your account — its status changes only when the farmer dispatches or delivers the harvest, or if the harvest itself is cancelled. If you leave checkout before paying, nothing is charged. If a harvest fails after you have paid, your order will show as Refund Pending.",
  },
  {
    id: "contact-farmer",
    question: "How can I contact a farmer?",
    answer:
      "KrishiHaat doesn't offer direct messaging between buyers and farmers. Instead, every listing shows the farm name and district so you can see exactly who is growing your order, and your dashboard keeps the order status up to date.",
  },
  {
    id: "become-a-farmer",
    question: "How can I become a farmer on KrishiHaat?",
    answer:
      "Register on KrishiHaat as an operator and complete your profile. A platform admin then verifies your account — only verified operators can publish harvest batches — so create your account early, ahead of your harvest season.",
  },
  {
    id: "track-order",
    question: "How can I track my order?",
    answer:
      "Sign in and open your buyer dashboard to see your orders. Each order shows its current status — Confirmed, Dispatched, or Delivered — alongside its payment status, so you always know where your pre-order stands.",
  },
];
