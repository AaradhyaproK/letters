import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit or Delete Your LoveLink",
  description:
    "Manage your personalized LoveLink gift website using your email address.",
  alternates: { canonical: "/manage" },
};

export default function ManageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
