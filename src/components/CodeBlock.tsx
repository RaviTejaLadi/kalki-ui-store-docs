import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  oneDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useThemeStore } from "@/lib/theme";

import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
  className?: string;
  maxHeightClass?: string;
}

function CodeBlock({
  code,
  language,
  title,
  className,
  maxHeightClass,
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
    <Card className={cn("overflow-hidden shadow-none", className)}>
      <div className="flex items-center justify-between border-b bg-muted/50 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          {title ? (
            <span className="truncate font-mono text-xs text-foreground">
              {title}
            </span>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">
              snippet
            </span>
          )}
          <Badge variant="outline" className="font-mono text-[10px] uppercase">
            {language}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          aria-label={copied ? "Copied code" : "Copy code"}
          className="h-7 gap-1.5 px-2 text-xs"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </Button>
      </div>
      <div className={cn("overflow-auto", maxHeightClass)}>
        <SyntaxHighlighter
          language={language}
          style={resolvedTheme === "dark" ? oneDark : oneLight}
          customStyle={{
            margin: 0,
            padding: "1rem",
            fontSize: "0.84rem",
            lineHeight: "1.6",
            borderRadius: 0,
            background: "hsl(var(--card))",
          }}
          codeTagProps={{
            style: {
              background: "transparent",
              fontFamily: "var(--font-mono, JetBrains Mono, monospace)",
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
