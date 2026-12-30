import { expect, it } from "vitest";
import { posts } from "./knesset-posts";

it("has one prime minister", () => {
  expect(posts.offices.filter((o) => o.role === "pm")).toHaveLength(1);
});
