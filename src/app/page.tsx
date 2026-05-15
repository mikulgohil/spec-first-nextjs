import { Card } from "@/components/card";

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-text-primary">spec-first-nextjs</h1>
      <p className="mt-2 max-w-2xl text-text-secondary">
        A spec-first workflow for Figma → Next.js components. Read{" "}
        <code className="rounded bg-surface-tint px-1.5 py-0.5 text-sm">specs/README.md</code> to
        learn the loop, then run{" "}
        <code className="rounded bg-surface-tint px-1.5 py-0.5 text-sm">pnpm new &lt;name&gt;</code>{" "}
        to scaffold your first component.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card
          title="Spec-first"
          body="Every component starts with a contract in specs/<name>.md before any code is written."
        />
        <Card
          title="Verified"
          body="pnpm verify gates the spec ↔ component invariant. CI fails on drift."
        />
        <Card
          title="Visual diff"
          body="pixelmatch catches drift from your Figma reference per viewport."
        />
      </div>
    </main>
  );
}
