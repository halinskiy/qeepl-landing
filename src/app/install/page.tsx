import type { Metadata } from "next";

import { InstallClient } from "@/components/install/InstallClient";
import { pageMeta } from "@/lib/page-meta";

// noindex: the page starts a download. follow: its links (releases,
// support, home) still count.
export const metadata: Metadata = pageMeta({
  path: "/install/",
  title: { absolute: "Installing Qeepl" },
  description:
    "Your Qeepl download started. Open the disk image, drag Qeepl to Applications, then launch it.",
  ogTitle: "Qeepl",
  noindex: true,
});

/**
 * /install: post-download page.
 *
 * Starts the latest Qeepl DMG download on mount and walks the visitor
 * through the three install steps while it lands in Downloads.
 */
export default function InstallPage() {
  return <InstallClient />;
}
