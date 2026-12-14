import type { PillarId } from "./taxonomy";

// Simple 24×24 line glyphs drawn for this site, one per product. Used by ProductTile.astro
// and the catalog filter (React), so both always match.
export const PRODUCT_GLYPHS: Record<PillarId, string> = {
  "copilot-studio":
    "M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h0A2.5 2.5 0 0 1 4.5 12.5M12 7.5v4M10 9.5h4",
  "m365-copilot": "M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM16.5 13.5v6M13.5 16.5h6",
  azure: "M7 18.5h10.5a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.6 9.1 4.75 4.75 0 0 0 7 18.5z",
  intune:
    "M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM9.5 12l2 2 3.5-4",
  news: "M4.5 5.5h11v13h-9a2 2 0 0 1-2-2zM15.5 9.5h4v7a2 2 0 0 1-2 2h-2M7.5 9h5M7.5 12h5M7.5 15h3",
};
