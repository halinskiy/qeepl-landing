import type { Metadata } from "next";

import { InstallClient } from "@/components/install/InstallClient";

export const metadata: Metadata = {
  title: "Install Qeepl",
  description:
    "Your Qeepl download started. Open the disk image, drag Qeepl to Applications, then launch it.",
  alternates: { canonical: "/install/" },
  robots: { index: false, follow: false },
};

/**
 * /install: post-download page.
 *
 * Starts the latest Qeepl DMG download on mount and walks the visitor
 * through the three install steps while it lands in Downloads.
 */
export default function InstallPage() {
  return <InstallClient />;
}
