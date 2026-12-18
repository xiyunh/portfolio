import type { Metadata } from "next";
import ChocolateBox from "@/components/chocolate-box/ChocolateBox";

export const metadata: Metadata = { title: "Art" };

export default function ArtPage() {
  return <ChocolateBox />;
}
