import { ReactNode } from "react";
import { Code2, Eye, Columns2 } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  return (
    <section id={id} className="scroll-mt-20">
      <Card className="overflow-hidden">
        <Tabs defaultValue="split">
          <CardHeader className="gap-4 bg-muted/25">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-xl">{title}</CardTitle>
                  <Badge
                    variant={category === "Core & Hooks" ? "secondary" : "outline"}
                  >
                    {category}
                  </Badge>
                  {apiBadges.map((api) => (
                    <Badge
                      key={api}
                      variant="outline"
                      className="font-mono text-[11px]"
                    >
                      {api}
                    </Badge>
                  ))}
                </div>
                <CardDescription className="max-w-2xl">
                  {description}
                </CardDescription>
              </div>

              <TabsList className="w-fit shrink-0">
                <TabsTrigger value="split" className="gap-1.5 text-xs">
                  <Columns2 className="h-3.5 w-3.5" />
                  Split
                </TabsTrigger>
                <TabsTrigger value="preview" className="gap-1.5 text-xs">
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </TabsTrigger>
                <TabsTrigger value="code" className="gap-1.5 text-xs">
                  <Code2 className="h-3.5 w-3.5" />
                  Code
                </TabsTrigger>
              </TabsList>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="p-4 sm:p-6">
            <TabsContent value="split" className="mt-0">
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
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
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <div className="mx-auto max-w-lg">{children}</div>
            </TabsContent>

            <TabsContent value="code" className="mt-0">
              <CodeBlock title={fileName} language={language} code={code} />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </section>
  );
}
