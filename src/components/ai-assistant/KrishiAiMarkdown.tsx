/* eslint-disable @typescript-eslint/no-unused-vars -- react-markdown injects a `node` prop that must be stripped before spreading props onto DOM elements */
"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/**
 * Renders a Krishi AI reply (Markdown from the model) in the site's visual
 * language: Sora headings, DM Sans body, hairline table cards that scroll
 * horizontally instead of breaking the layout. Raw HTML in model output is
 * never rendered (react-markdown default), so replies cannot inject markup.
 */
export function KrishiAiMarkdown({ content }: { content: string }) {
  return (
    <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ node: _node, className, ...props }) => (
            <p className={cn("my-2.5 text-[15px] leading-7 text-ink", className)} {...props} />
          ),
          h1: ({ node: _node, className, ...props }) => (
            <h1
              className={cn("font-display mt-5 mb-2 text-xl font-semibold text-foreground", className)}
              {...props}
            />
          ),
          h2: ({ node: _node, className, ...props }) => (
            <h2
              className={cn("font-display mt-5 mb-2 text-lg font-semibold text-foreground", className)}
              {...props}
            />
          ),
          h3: ({ node: _node, className, ...props }) => (
            <h3
              className={cn("font-display mt-4 mb-1.5 text-base font-semibold text-foreground", className)}
              {...props}
            />
          ),
          h4: ({ node: _node, className, ...props }) => (
            <h4
              className={cn("mt-4 mb-1.5 text-[15px] font-semibold text-foreground", className)}
              {...props}
            />
          ),
          ul: ({ node: _node, className, ...props }) => (
            <ul
              className={cn(
                "my-2.5 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-ink marker:text-brand-700",
                className,
              )}
              {...props}
            />
          ),
          ol: ({ node: _node, className, ...props }) => (
            <ol
              className={cn(
                "my-2.5 list-decimal space-y-1.5 pl-5 text-[15px] leading-7 text-ink marker:text-brand-700",
                className,
              )}
              {...props}
            />
          ),
          li: ({ node: _node, className, ...props }) => (
            <li className={cn("leading-7 text-ink [&>p]:my-0", className)} {...props} />
          ),
          strong: ({ node: _node, className, ...props }) => (
            <strong className={cn("font-semibold text-ink", className)} {...props} />
          ),
          em: ({ node: _node, className, ...props }) => (
            <em className={cn("text-ink", className)} {...props} />
          ),
          a: ({ node: _node, className, ...props }) => (
            <a
              className={cn(
                "font-medium text-brand-700 underline underline-offset-2 hover:text-brand-900",
                className,
              )}
              target="_blank"
              rel="noreferrer"
              {...props}
            />
          ),
          blockquote: ({ node: _node, className, ...props }) => (
            <blockquote
              className={cn(
                "my-3 border-l-2 border-brand-700 pl-3.5 text-muted-foreground [&>p]:my-1",
                className,
              )}
              {...props}
            />
          ),
          hr: ({ node: _node, ...props }) => <hr className="my-4 border-line" {...props} />,
          code: ({ node: _node, className, ...props }) => (
            <code
              className={cn(
                "rounded-md bg-sand px-1.5 py-0.5 font-mono text-[13px] text-ink",
                className,
              )}
              {...props}
            />
          ),
          pre: ({ node: _node, className, ...props }) => (
            <pre
              className={cn(
                "my-3 overflow-x-auto rounded-xl bg-brand-950 p-3.5 text-sm leading-6 text-cream [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-cream",
                className,
              )}
              {...props}
            />
          ),
          table: ({ node: _node, className, ...props }) => (
            <div className="my-3 overflow-x-auto rounded-xl border border-line bg-card">
              <table className={cn("w-full border-collapse text-sm", className)} {...props} />
            </div>
          ),
          thead: ({ node: _node, className, ...props }) => (
            <thead className={cn("bg-sand/60", className)} {...props} />
          ),
          th: ({ node: _node, className, ...props }) => (
            <th
              className={cn(
                "border-b border-line px-3 py-2 text-left text-xs font-semibold whitespace-nowrap text-muted-foreground",
                className,
              )}
              {...props}
            />
          ),
          tr: ({ node: _node, className, ...props }) => (
            <tr className={cn("border-b border-line/70 last:border-b-0", className)} {...props} />
          ),
          td: ({ node: _node, className, ...props }) => (
            <td className={cn("px-3 py-2 align-top text-ink", className)} {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
