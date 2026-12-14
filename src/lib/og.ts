// Builds the 1200x630 social card (Open Graph image) for a page at build time.
import { readFile } from "node:fs/promises";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { SITE } from "@/config";

// Satori reads WOFF but not WOFF2, so the cards use the static Fontsource package.
const fontDir = "node_modules/@fontsource/schibsted-grotesk/files";
const fonts = Promise.all([
  readFile(`${fontDir}/schibsted-grotesk-latin-400-normal.woff`),
  readFile(`${fontDir}/schibsted-grotesk-latin-600-normal.woff`),
]);

// Light theme values from src/styles/global.css. Satori can't read CSS variables.
const COLORS = {
  paper: "#0e1520",
  ink: "#e8edf5",
  muted: "#9ba8ba",
  rule: "#253246",
  change: "#f0b62e",
  added: "#5cc48a",
};

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export interface CardInput {
  title: string;
  label: string;
  state: "added" | "changed";
}

export async function renderCard({ title, label, state }: CardInput): Promise<Uint8Array> {
  const [regular, semibold] = await fonts;
  const titleSize = title.length > 70 ? 58 : title.length > 40 ? 68 : 80;

  const tree = h(
    "div",
    {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      background: COLORS.paper,
      padding: "72px 80px",
      // Without this, Satori adds the padding on top of 100% and the card overflows.
      boxSizing: "border-box",
      fontFamily: "Schibsted Grotesk",
    },
    [
      h("div", { display: "flex", fontSize: 30, color: COLORS.muted }, label),
      h("div", { display: "flex", alignItems: "stretch", gap: 36 }, [
        h("div", {
          width: 10,
          borderRadius: 5,
          background: state === "changed" ? COLORS.change : COLORS.added,
        }),
        h(
          "div",
          {
            display: "flex",
            flex: 1,
            minWidth: 0,
            fontSize: titleSize,
            fontWeight: 600,
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: COLORS.ink,
          },
          title,
        ),
      ]),
      h(
        "div",
        {
          display: "flex",
          justifyContent: "space-between",
          borderTop: `2px solid ${COLORS.rule}`,
          paddingTop: 28,
          fontSize: 30,
        },
        [
          h("div", { display: "flex", color: COLORS.ink, fontWeight: 600 }, SITE.title),
          h("div", { display: "flex", color: COLORS.muted }, new URL(import.meta.env.SITE).host),
        ],
      ),
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Schibsted Grotesk", data: regular, weight: 400, style: "normal" },
      { name: "Schibsted Grotesk", data: semibold, weight: 600, style: "normal" },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}
