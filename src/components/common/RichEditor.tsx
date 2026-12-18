"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: [] }, { background: [] }],
  [{ list: "ordered" }, { list: "bullet" }],
  [{ align: [] }],
  ["link", "image"],
  ["clean"],
];

const SELF_CLOSING = new Set(["img", "br", "hr", "input", "meta", "link"]);

function formatHtml(html: string): string {
  if (!html) return "";
  let result = "";
  let indent = 0;
  const tokens = html.replace(/>\s*</g, ">\n<").split("\n");

  for (const raw of tokens) {
    const token = raw.trim();
    if (!token) continue;

    const isClosing = /^<\//.test(token);
    const tagMatch = token.match(/^<\/?([a-zA-Z][a-zA-Z0-9]*)/);
    const tagName = tagMatch ? tagMatch[1].toLowerCase() : "";
    const isSelfClosing = SELF_CLOSING.has(tagName) || /\/>$/.test(token);
    const hasClosingInSame = new RegExp(`<${tagName}[^>]*>.*</${tagName}>`, "s").test(token);

    if (isClosing) indent = Math.max(0, indent - 1);
    result += "  ".repeat(indent) + token + "\n";
    if (!isClosing && !isSelfClosing && !hasClosingInSame) indent++;
  }

  return result.trimEnd();
}

function wrapWithDiv(html: string): string {
  if (!html || html === "<p><br></p>") return html;
  const trimmed = html.trim();
  if (/^<div[\s>]/i.test(trimmed) && trimmed.endsWith("</div>")) return html;
  return `<div>${html}</div>`;
}

interface RichEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichEditor({ value, onChange, placeholder }: RichEditorProps) {
  const [htmlMode, setHtmlMode] = useState(false);

  const handleChange = (newValue: string) => {
    if (!newValue || newValue === "<p><br></p>") {
      onChange(newValue);
      return;
    }
    onChange(wrapWithDiv(newValue));
  };

  const formattedValue = useMemo(() => {
    if (!htmlMode) return value;
    return formatHtml(value);
  }, [htmlMode, value]);

  return (
    <div>
      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        marginBottom: 6,
      }}>
        <button
          type="button"
          onClick={() => setHtmlMode(!htmlMode)}
          style={{
            padding: "4px 12px",
            fontSize: 12,
            fontWeight: 600,
            border: "1px solid var(--color-border)",
            borderRadius: 6,
            background: htmlMode ? "var(--color-primary)" : "var(--color-surface)",
            color: htmlMode ? "#fff" : "var(--color-text-secondary)",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          {"</>"}  HTML
        </button>
      </div>

      {htmlMode ? (
        <textarea
          value={formattedValue}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: "100%",
            minHeight: 300,
            padding: 16,
            fontSize: 13,
            fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
            lineHeight: 1.7,
            border: "1px solid var(--color-border)",
            borderRadius: 10,
            background: "#1e1e2e",
            color: "#cdd6f4",
            resize: "vertical",
            outline: "none",
            tabSize: 2,
            whiteSpace: "pre",
            overflowWrap: "normal",
          }}
        />
      ) : (
        <ReactQuill
          theme="snow"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          modules={{ toolbar: TOOLBAR_OPTIONS }}
        />
      )}
    </div>
  );
}
