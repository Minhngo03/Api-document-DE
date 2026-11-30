import { Fragment } from "react";

function inline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
      return <code key={index} className="break-all rounded-sm bg-surface-hover px-1 font-mono text-caption">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index} className="font-semibold text-text">{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

const heading = /^#{1,6}\s+(.+)/;
const listItem = /^(\d+[.)]|[-*])\s+(.+)/;

export function KnowledgeAnswer({ text }: { text: string }) {
  const lines = text.trim().split(/\r?\n/);
  const blocks = [];
  for (let index = 0; index < lines.length;) {
    const line = lines[index].trim();
    const key = index++;
    if (!line) continue;
    const title = line.match(heading);
    if (title) {
      blocks.push(<h3 key={key} className="text-h3 text-text">{inline(title[1])}</h3>);
      continue;
    }
    const item = line.match(listItem);
    if (item) {
      const ordered = /^\d/.test(item[1]);
      const List = ordered ? "ol" : "ul";
      const items = [item[2]];
      while (index < lines.length) {
        const next = lines[index].trim().match(listItem);
        if (!next || /^\d/.test(next[1]) !== ordered) break;
        items.push(next[2]);
        index++;
      }
      blocks.push(<List key={key} start={ordered ? Number.parseInt(item[1], 10) : undefined}
        className={`space-y-1 pl-4 ${ordered ? "list-decimal" : "list-disc"}`}>
        {items.map((value, i) => <li key={i}>{inline(value)}</li>)}
      </List>);
      continue;
    }
    if (line.startsWith("```")) {
      const code = [];
      while (index < lines.length && !lines[index].trim().startsWith("```")) code.push(lines[index++]);
      if (index < lines.length) index++;
      blocks.push(<pre key={key} className="overflow-x-auto rounded-md bg-surface-hover p-3 text-caption"><code>{code.join("\n")}</code></pre>);
      continue;
    }
    blocks.push(<p key={key}>{inline(line)}</p>);
  }
  return <div className="flex min-w-0 flex-col gap-2 break-words">{blocks}</div>;
}
