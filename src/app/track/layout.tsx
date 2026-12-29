import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Track your SEEN 4 Clothes (SEEN-4 / @seenfor.eg) order status live using your order code and Egyptian mobile number.",
  alternates: {
    canonical: "/track",
  },
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
