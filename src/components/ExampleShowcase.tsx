import { ReactNode } from "react";
import { Code2, Columns2, Eye } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Badge } from "kalki-ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Tab, Tabs } from "kalki-ui/tabs";

export interface ExampleShowcaseProps {
  id: string;
  title: string;
  description: string;
  category: "Core & Hooks" | "Plugin Kits";
  apiBadges: string[];
  fileName: string;
  code: string;
  language?: string;
  children: ReactNode;
}

export function ExampleShowcase({
  id,
  title,
  description,
  category,
  apiBadges,
  fileName,
  code,
  language = "tsx",
  children,
}: ExampleShowcaseProps) {
  const isCore = category === "Core & Hooks";

  return (
    <section id={id} className="scroll-mt-20">
      <Card
        className={`overflow-hidden ${
          isCore ? "accent-card-blue" : "accent-card-violet"
        }`}
      >
        <CardHeader className="gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-xl">{title}</CardTitle>
            <Badge variant={isCore ? "primary" : "help"} pill size="sm">
              {category}
            </Badge>
            {apiBadges.map((api) => (
              <Badge
                key={api}
                variant={isCore ? "info" : "secondary"}
                size="sm"
                className="font-mono"
              >
                {api}
              </Badge>
            ))}
          </div>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs size="sm" aria-label={`${title} view mode`}>
            <Tab
              label="Split"
              value="split"
              leftIcon={<Columns2 className="h-3.5 w-3.5" />}
            >
              <div className="grid grid-cols-1 gap-5 pt-2 xl:grid-cols-12 xl:items-start">
                <div className="xl:col-span-5">{children}</div>
                <div className="min-w-0 xl:col-span-7">
                  <CodeBlock
                    title={fileName}
                    language={language}
                    code={code}
                    maxHeightClass="max-h-[460px]"
                  />
                </div>
              </div>
            </Tab>

            <Tab
              label="Preview"
              value="preview"
              leftIcon={<Eye className="h-3.5 w-3.5" />}
            >
              <div className="mx-auto max-w-lg pt-2">{children}</div>
            </Tab>

            <Tab
              label="Code"
              value="code"
              leftIcon={<Code2 className="h-3.5 w-3.5" />}
            >
              <div className="pt-2">
                <CodeBlock title={fileName} language={language} code={code} />
              </div>
            </Tab>
          </Tabs>
        </CardContent>
      </Card>
    </section>
  );
}
