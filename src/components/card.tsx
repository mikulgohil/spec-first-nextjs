/**
 * Spec: ../../specs/card.md
 * Figma: <fill from spec frontmatter once you have a Figma file>
 */
import type { ReactNode } from "react";

export interface CardProps {
  title: string;
  body: string;
  icon?: ReactNode;
  href?: string;
  className?: string;
}

export function Card({ title, body, icon, href, className = "" }: CardProps) {
  const inner = (
    <>
      {icon ? <div className="mb-3 size-10 text-brand-600">{icon}</div> : null}
      <h3 className="text-lg font-medium text-text-primary">{title}</h3>
      <p className="mt-1 text-sm text-text-secondary">{body}</p>
    </>
  );
  const classes =
    `block rounded-2xl border border-border-subtle bg-surface p-6 transition-colors hover:border-brand-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${className}`.trim();
  if (href) {
    return (
      <a href={href} className={classes}>
        {inner}
      </a>
    );
  }
  return <div className={classes}>{inner}</div>;
}
