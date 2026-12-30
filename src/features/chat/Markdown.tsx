import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { resolveAssetUrl } from "@/lib/format";

/**
 * A small Markdown renderer for chat replies: headings, lists, links, emphasis, inline code and
 * code blocks. It builds React elements and never injects HTML, so replies cannot run scripts.
 */
export function Markdown({ text, onNavigate }: { text: string; onNavigate?: () => void }) {
  return <div className="space-y-2.5 break-words">{blocks(text, onNavigate)}</div>;
}

const LIST_ITEM = /^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/;
const HEADING = /^(#{1,6})\s+(.*)$/;
const FENCE = /^\s*```/;

function blocks(text: string, onNavigate?: () => void): ReactNode[] {
  const source = text.replace(/\r\n?/g, "\n").split("\n");
  const output: ReactNode[] = [];
  let index = 0;

  while (index < source.length) {
    const line = source[index];
    const key = output.length;

    if (!line.trim()) {
      index += 1;
    } else if (FENCE.test(line)) {
      const code: string[] = [];
      index += 1;
      while (index < source.length && !FENCE.test(source[index])) code.push(source[index++]);
      index += 1;
      output.push(
        <pre key={key} tabIndex={0} className="overflow-x-auto rounded-lg bg-midnight p-3 font-mono text-sm text-white">
          <code>{code.join("\n")}</code>
        </pre>,
      );
    } else if (HEADING.test(line)) {
      output.push(
        <p key={key} role="heading" aria-level={3} className="font-display text-lg font-bold">
          {inline(line.match(HEADING)![2], onNavigate)}
        </p>,
      );
      index += 1;
    } else if (LIST_ITEM.test(line)) {
      const ordered = LIST_ITEM.exec(line)![1] !== undefined;
      const items: ReactNode[] = [];
      while (index < source.length) {
        const match = LIST_ITEM.exec(source[index]);
        if (!match || (match[1] !== undefined) !== ordered) break;
        items.push(<li key={items.length}>{inline(match[2], onNavigate)}</li>);
        index += 1;
      }
      const List = ordered ? "ol" : "ul";
      output.push(
        <List key={key} className={`space-y-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}>
          {items}
        </List>,
      );
    } else {
      const paragraph: string[] = [];
      while (
        index < source.length &&
        source[index].trim() &&
        !FENCE.test(source[index]) &&
        !HEADING.test(source[index]) &&
        !LIST_ITEM.test(source[index])
      ) {
        paragraph.push(source[index++]);
      }
      output.push(
        <p key={key} className="whitespace-pre-line">
          {inline(paragraph.join("\n"), onNavigate)}
        </p>,
      );
    }
  }
  return output;
}

const INLINE = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^\s)]+)\)|(https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"])|\*([^*\s][^*]*)\*/g;

function inline(text: string, onNavigate?: () => void): ReactNode[] {
  const output: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, code, bold, label, href, url, italic] = match;
    if (match.index > last) output.push(text.slice(last, match.index));
    last = match.index + whole.length;
    output.push(
      <Fragment key={match.index}>
        {code !== undefined ? (
          <code className="rounded bg-ink/10 px-1 py-0.5 font-mono text-[0.9em]">{code}</code>
        ) : bold !== undefined ? (
          <strong>{inline(bold, onNavigate)}</strong>
        ) : italic !== undefined ? (
          <em>{italic}</em>
        ) : (
          <SafeLink href={href ?? url} onNavigate={onNavigate}>
            {label ?? url}
          </SafeLink>
        )}
      </Fragment>,
    );
  }
  if (last < text.length) output.push(text.slice(last));
  return output;
}

function SafeLink({
  href,
  onNavigate,
  children,
}: {
  href: string;
  onNavigate?: () => void;
  children: ReactNode;
}) {
  const style = "font-semibold text-link underline underline-offset-2";
  if (/^\/(?!\/|uploads\/)/.test(href)) {
    return (
      <Link href={href} onClick={onNavigate} className={style}>
        {children}
      </Link>
    );
  }
  if (/^(mailto|tel):/i.test(href)) {
    return (
      <a href={href} className={style}>
        {children}
      </a>
    );
  }
  if (/^https?:\/\//i.test(href) || href.startsWith("/uploads/")) {
    return (
      <a href={resolveAssetUrl(href)} target="_blank" rel="noopener noreferrer" className={style}>
        {children}
      </a>
    );
  }
  // Any other scheme, such as javascript:, stays plain text.
  return <>{children}</>;
}
