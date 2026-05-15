import type { Preview } from "@storybook/nextjs";
import "../src/app/globals.css";

const preview: Preview = {
  parameters: {
    controls: { expanded: true, matchers: { color: /(background|color)$/i, date: /Date$/i } },
    viewport: {
      viewports: {
        mobile:  { name: "Mobile (375)",  styles: { width: "375px",  height: "812px"  } },
        tablet:  { name: "Tablet (768)",  styles: { width: "768px",  height: "1024px" } },
        desktop: { name: "Desktop (1440)", styles: { width: "1440px", height: "900px"  } },
      },
      defaultViewport: "desktop",
    },
    a11y: {
      element: "#storybook-root",
      manual: false,
    },
    options: {
      storySort: { order: ["Primitives", "Sections", "*"] },
    },
  },
};

export default preview;
