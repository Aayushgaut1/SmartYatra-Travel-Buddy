export type TravelCategory =
  | "sight"
  | "food"
  | "transport"
  | "stay"
  | "activity"
  | "tip";

export interface TravelEntry {
  destination: string;
  category: TravelCategory;
  name: string;
  duration_hours?: number;
  notes?: string;
  area?: string;
  cost_band?: "free" | "low" | "mid" | "high";
  best_time?: string;
  /** Optional direct map link from your sheet; otherwise UI builds a Google Maps search URL. */
  maps_url?: string;
}

export interface TravelCatalog {
  entries: TravelEntry[];
}

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
