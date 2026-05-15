import type { Meta, StoryObj } from "@storybook/nextjs";
import { Card } from "@/components/card";

const meta: Meta<typeof Card> = {
  title: "Primitives/Card",
  component: Card,
  parameters: {
    design: {
      type: "figma",
      // Paste figma_url from specs/card.md once you wire it to your Figma file
      url: "",
    },
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    title: "Spec-first",
    body: "Every component starts with a contract in specs/",
  },
};

export const WithLink: Story = {
  args: {
    title: "Read the docs",
    body: "Click to learn the spec lifecycle",
    href: "#",
  },
};
