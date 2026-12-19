import type { ChatService } from "./chat-service";
import { createId, type SendChatInput } from "./types";

/**
 * DEVELOPMENT ONLY — simulated assistant for the frontend-only phase.
 *
 * This provider never touches the network. Replies are canned guidance
 * grounded in KrishiHaat's documented pre-order flow; they intentionally
 * contain no live marketplace data (no batches, prices, or stock) because
 * Krishi AI is not connected to the backend yet. Replace this class with a
 * real `ChatService` backed by `lib/api.ts` when the server endpoint lands.
 */

const PREVIEW_NOTE =
  "Preview mode: my responses are simulated for now, so I can't check live harvests yet. Here's the general guidance:";

function replyFor(message: string): string {
  const text = message.toLowerCase();

  if (text.includes("near me") || text.includes("find available") || text.includes("find harvest")) {
    return `${PREVIEW_NOTE}\n\nYou can browse open harvest batches on KrishiHaat and filter by crop and district. Once I'm connected, I'll be able to search live batches for you — for now, please check the Harvest Batches page directly.`;
  }

  if (text.includes("mango") && (text.includes("dhaka") || text.includes("this month"))) {
    return `${PREVIEW_NOTE}\n\nI can't check live mango harvests in Dhaka yet. On the Harvest Batches page you can search by crop and district, then check each batch's harvest date, price per kg, and available quantity before pre-ordering.`;
  }

  if (text.includes("disease") || text.includes("rice diseases")) {
    return `Common stresses to check for in rice include leaf spots, discolouration, and stunted growth, but a photo or a leaf sample is usually needed for a confident identification.\n\nPractical next steps:\n• Inspect both leaf surfaces and the stem base, and note whether the problem is spreading.\n• Check recent weather, water level, and fertilizer history — several “disease-like” symptoms start as nutrient or water stress.\n• Take a sample to your local agriculture office or a trusted agronomist before spraying, and follow the label instructions for any product you use.`;
  }

  if (text.includes("fertilizer") || text.includes("fertiliser")) {
    return `A tomato fertilizer plan works best in stages rather than one heavy dose:\n\n• Before planting: work compost or well-rotted manure into the bed.\n• Early growth: a balanced feed supports vines and leaves.\n• Flowering and fruiting: shift toward a feed that supports fruit set, applied in smaller, regular doses.\n\nAlways follow the product label for rates, water after feeding, and avoid over-fertilizing — excess nitrogen gives lush leaves with poor fruiting. Your local input dealer or agriculture office can refine rates for your soil.`;
  }

  if (text.includes("store") || text.includes("storage")) {
    return `For harvested vegetables, the goal is to slow moisture loss and damage:\n\n• Harvest in the cooler part of the day and remove field heat where you can.\n• Sort out damaged produce, then clean gently only if needed — excess surface water speeds up spoilage.\n• Store in shade with airflow: breathable crates or woven baskets beat sealed plastic for most vegetables.\n• Check stored produce daily and remove anything rotting before it spreads.`;
  }

  if (text.includes("improve rice") || text.includes("rice production")) {
    return `Steady, small improvements usually beat one big change:\n\n• Start with healthy seed and a short nursery, transplanted young.\n• Keep water management even — avoid letting the field dry out hard or flood deeply at sensitive stages.\n• Apply nitrogen in splits through the season instead of all at planting.\n• Scout weekly for pests and disease so problems are caught while they're small.\n• Note your harvest date, yield, and what you spent — next season's plan gets much easier with records.`;
  }

  if (
    (text.includes("suitable for this season") || text.includes("which crops") || text.includes("season")) &&
    !text.includes("plan")
  ) {
    return `Which crops suit this season depends on your district, soil, and whether you have irrigation. As a starting point for Bangladesh:\n\n• Kharif (monsoon) season leans toward rice, jute, and monsoon vegetables.\n• Rabi (winter) season suits vegetables, pulses, oilseeds, and wheat in suitable areas.\n\nTell me your district and whether you have irrigation, and I can narrow this down. On KrishiHaat, Crops in Season and the Harvest Batches listings are also good signals of what's being planted and pre-ordered now.`;
  }

  if (
    (text.includes("pre-order") ||
      text.includes("preorder") ||
      text.includes("pre order") ||
      text.includes("how does krishihaat work") ||
      text.includes("how does it work")) &&
    !text.includes("check before")
  ) {
    return `KrishiHaat is a harvest pre-order marketplace:\n\n• Verified farmer groups list an upcoming harvest batch — crop, district, harvest date, total quantity, and price per kg.\n• You pre-order the kilograms you want and pay in full at checkout, before the harvest.\n• After harvest, the produce is delivered, and your order tracking shows its status.\n• If a harvest fails, paid orders are marked Refund Pending.\n\nTo start, open Harvest Batches, choose a batch, and check its harvest date and available quantity before pre-ordering.`;
  }

  if (text.includes("available quantity") || text.includes("availablekg") || text.includes("available kg")) {
    return `“Available quantity” is how many kilograms of a batch are still open for pre-order. It starts at the batch's total harvest quantity and reduces as buyers pre-order and pay.\n\nWhen it reaches zero, the batch shows as Sold Out. Checking it tells you whether your desired quantity is still open — once I'm connected to live data, I can check this for a specific batch.`;
  }

  if (text.includes("plan a seasonal harvest") || text.includes("harvest planning") || text.includes("plan") && text.includes("harvest")) {
    return `A simple seasonal harvest plan:\n\n• Pick crops for your soil, water, and the season window.\n• Work backwards from expected harvest dates to planting dates.\n• Estimate quantities honestly — pre-orders on KrishiHaat are paid before harvest, so demand becomes visible early.\n• Line up labour, crates, and transport for harvest week, not the day before.\n• Keep short records (dates, inputs, yield) so each season improves on the last.`;
  }

  if (text.includes("before pre-ordering") || text.includes("check before")) {
    return `Before pre-ordering a batch, check:\n\n• Crop, farm name, and district\n• Harvest date — is it in the future?\n• Price per kg and the minimum order quantity\n• Delivery charge and your delivery district\n• Available quantity versus the kilograms you want\n• The batch description and photos\n\nIf anything is unclear, ask before paying rather than after.`;
  }

  if (text.includes("hello") || text.includes("hi") || text.includes("assalamu")) {
    return `Hello! I'm Krishi AI, your agricultural companion on KrishiHaat.\n\nI can help with crop questions, harvest planning, and explaining how pre-ordering works here. What are you growing — or looking to buy — this season?`;
  }

  return `${PREVIEW_NOTE}\n\nI can help with crop and farming questions (for example, rice production, tomato fertilizer, or storing vegetables), harvest planning, and explaining how KrishiHaat pre-ordering works. Try one of the suggested prompts below, or rephrase your question.`;
}

function simulatedDelay(message: string): number {
  // Deterministic 900–1400ms so the typing state is reliably visible in demos.
  const seed = [...message].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return 900 + (seed % 500);
}

export class MockChatService implements ChatService {
  async send(input: SendChatInput) {
    const message = input.message.trim();
    await new Promise((resolve) => setTimeout(resolve, simulatedDelay(message)));
    return {
      reply: replyFor(message),
      conversationId: input.conversationId ?? createId(),
    };
  }
}

export const mockChatService: ChatService = new MockChatService();
