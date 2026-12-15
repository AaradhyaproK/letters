import type { Metadata } from "next";
import ManageWebsitePage from "@/app/manage/page";

export const metadata: Metadata = {
  title: "Delete Your LoveLink",
  description: "Manage or delete your LoveLink gift website.",
  alternates: { canonical: "/manage" },
  robots: { index: false, follow: false },
};

export default ManageWebsitePage;
