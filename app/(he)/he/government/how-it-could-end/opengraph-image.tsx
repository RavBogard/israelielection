import { deadlineCard } from "@/lib/og-deadlines";

export const alt = "האם הממשלה תחזיק מעמד? המועדים שעלולים לסיים את כהונתה.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return deadlineCard("he", size);
}
