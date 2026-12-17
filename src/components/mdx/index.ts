// Components available in every .mdx file without an import.
// Pass this object to <Content components={mdxComponents} />.
import Architecture from "./Architecture.astro";
import Callout from "./Callout.astro";
import Checklist from "./Checklist.astro";
import Figure from "./Figure.astro";
import Steps from "./Steps.astro";
import Tab from "./Tab.astro";
import Tabs from "./Tabs.astro";

export const mdxComponents = { Architecture, Callout, Checklist, Figure, Steps, Tab, Tabs };
