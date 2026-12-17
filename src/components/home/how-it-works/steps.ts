import { Scale, ShieldCheck, Sprout, Truck, type LucideIcon } from "lucide-react";

export interface ProcessStepData {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Optional honest extra line (design spec: state the failure case at the decision point). */
  note?: string;
}

/** Journey steps in order — single source for HowItWorksSection (and later About reuse). */
export const PROCESS_STEPS: ProcessStepData[] = [
  {
    id: "choose-harvest",
    number: "01",
    title: "Choose a Harvest",
    description:
      "Explore available seasonal harvests and discover fresh agricultural products directly from local farmers.",
    icon: Sprout,
  },
  {
    id: "preorder-kg",
    number: "02",
    title: "Pre-order in KG",
    description:
      "Select your preferred harvest and reserve the quantity you need in kilograms before harvesting begins.",
    icon: Scale,
  },
  {
    id: "pay-securely",
    number: "03",
    title: "Pay Securely",
    description:
      "Complete your pre-order through a secure payment process with a clear order summary.",
    icon: ShieldCheck,
  },
  {
    id: "get-delivered",
    number: "04",
    title: "Get It Delivered",
    description:
      "Once the harvest is ready, your fresh products are prepared and delivered to your doorstep.",
    icon: Truck,
    note: "If a harvest fails, paid orders show Refund Pending.",
  },
];
