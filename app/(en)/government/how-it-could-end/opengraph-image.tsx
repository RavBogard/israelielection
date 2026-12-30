import { deadlineCard } from "@/lib/og-deadlines";

export const alt = "Will Israel's government last? The dates that could end it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return deadlineCard("en", size);
}
