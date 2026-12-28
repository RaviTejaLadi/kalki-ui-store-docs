import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  oneDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon, ButtonText } from "kalki-ui/button";
import { Card } from "kalki-ui/card";
import { useThemeStore } from "@/lib/theme";

interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
  className?: string;
  maxHeightClass?: string;
}

const LANG_VARIANT: Record<string, "primary" | "help" | "info" | "success" | "warning"> = {
  tsx: "primary",
  ts: "info",
  typescript: "info",
  bash: "success",
  sh: "success",
  json: "warning",
};

function CodeBlock({
  code,
  language,
  title,
  className = "",
  maxHeightClass = "",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const resolvedTheme = useThemeStore((s) => s.resolvedTheme);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in insecure contexts
    }
  };

  return (
    <Card className={`overflow-hidden ${className}`}>
      <div
        className="flex items-center justify-between gap-2 border-b px-3 py-2"
        style={{
          background:
            resolvedTheme === "dark"
              ? "linear-gradient(90deg, rgba(59,130,246,0.12), rgba(168,85,247,0.10))"
              : "linear-gradient(90deg, rgba(0,113,227,0.06), rgba(124,58,237,0.06))",
        }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </span>
          {title && (
            <span className="truncate font-mono text-xs font-medium">
              {title}
            </span>
          )}
          <Badge
            variant={LANG_VARIANT[language] ?? "help"}
            size="sm"
            pill
            className="font-mono uppercase"
          >
            {language}
          </Badge>
        </div>

        <Button
          variant={copied ? "success" : "ghost"}
          size="xs"
          onClick={handleCopy}
          aria-label={copied ? "Copied code" : "Copy code"}
        >
          <ButtonIcon>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </ButtonIcon>
          <ButtonText>{copied ? "Copied" : "Copy"}</ButtonText>
        </Button>
      </div>

      <div className={`overflow-auto ${maxHeightClass}`}>
        <SyntaxHighlighter
          language={language}
          style={resolvedTheme === "dark" ? oneDark : oneLight}
          customStyle={{
            margin: 0,
            padding: "1rem",
            fontSize: "0.83rem",
            lineHeight: "1.6",
            borderRadius: 0,
            background: "hsl(var(--card))",
          }}
          codeTagProps={{
            style: {
              background: "transparent",
              fontFamily: "JetBrains Mono, ui-monospace, monospace",
            },
          }}
        >
          {code.trim()}
        </SyntaxHighlighter>
      </div>
    </Card>
  );
}

export default CodeBlock;
