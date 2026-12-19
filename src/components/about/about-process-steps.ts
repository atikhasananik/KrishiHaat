import {
  ClipboardCheck,
  Scale,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import type { ProcessStepData } from "@/components/home/how-it-works/steps";

export const ABOUT_PROCESS_STEPS: ProcessStepData[] = [
  {
    id: "choose-harvest",
    number: "01",
    title: "Choose a harvest",
    description:
      "Browse upcoming batches published by verified operators representing farming groups.",
    icon: Sprout,
  },
  {
    id: "preorder-kilograms",
    number: "02",
    title: "Pre-order in kilograms",
    description:
      "Choose a batch and reserve the amount you need before the harvest.",
    icon: Scale,
  },
  {
    id: "pay-through-stripe",
    number: "03",
    title: "Pay securely",
    description:
      "Pay in full through Stripe Checkout. Payment is verified before an order is confirmed.",
    icon: ShieldCheck,
  },
  {
    id: "follow-fulfilment",
    number: "04",
    title: "Receive your harvest",
    description:
      "Follow the order as the operator prepares, dispatches, and marks the harvest delivered.",
    icon: ClipboardCheck,
    note: "If a harvest fails, paid orders are marked Refund Pending.",
  },
];
