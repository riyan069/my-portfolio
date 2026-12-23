import { Fragment } from "react";

const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?/g;

/** Pretty-printed JSON with token colours. Builds React text nodes, never HTML strings. */
export function JsonView({ value }: { value: unknown }) {
  const text = JSON.stringify(value, null, 2);
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const at = match.index;
    const [token, string, colon] = match;
    parts.push(<Fragment key={`t${at}`}>{text.slice(last, at)}</Fragment>);
    if (string && colon) {
      parts.push(
        <Fragment key={at}>
          <span className="text-muted">{string}</span>
          {colon}
        </Fragment>,
      );
    } else {
      parts.push(
        <span key={at} className={string ? "text-fg" : "text-accent"}>
          {token}
        </span>,
      );
    }
    last = at + token.length;
  }
  parts.push(<Fragment key="end">{text.slice(last)}</Fragment>);
  return <code className="text-subtle">{parts}</code>;
}
