import React from "react";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, HelpCircle, FileText, ArrowRight } from "lucide-react";

interface ResultRendererProps {
  text: string;
}

const ICONS = [
  <FileText className="w-5 h-5 text-blue-500" data-testid="icon-summary" />,
  <CheckCircle2 className="w-5 h-5 text-green-500" data-testid="icon-verify" />,
  <AlertCircle className="w-5 h-5 text-red-500" data-testid="icon-risks" />,
  <HelpCircle className="w-5 h-5 text-purple-500" data-testid="icon-questions" />,
  <ArrowRight className="w-5 h-5 text-orange-500" data-testid="icon-next-steps" />,
];

export function ResultRenderer({ text }: ResultRendererProps) {
  // Parse sections
  // It looks for "1)", "2)", "3)", "4)", "5)" or "1.", "2.", etc.
  const sectionRegex = /(?:^|\n)(?:[1-5][\)\.]\s*)(.*?)(?=(?:\n[1-5][\)\.]\s*)|(?:\nNot financial advice)|\Z)/gs;
  const sections: { title: string; content: string }[] = [];
  
  let match;
  while ((match = sectionRegex.exec(text)) !== null) {
    const block = match[1].trim();
    // The first line might be the title, the rest is content
    const lines = block.split("\n");
    const title = lines[0].trim();
    const content = lines.slice(1).join("\n").trim();
    sections.push({ title, content });
  }

  // Parse disclaimer
  const disclaimerRegex = /Not financial advice.*/i;
  const disclaimerMatch = text.match(disclaimerRegex);
  const disclaimer = disclaimerMatch ? disclaimerMatch[0] : "";

  // Render content with bullet points
  const renderContent = (content: string) => {
    const lines = content.split("\n");
    const elements: React.ReactNode[] = [];
    let currentList: string[] = [];

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc pl-5 space-y-2 mb-4 text-muted-foreground leading-relaxed">
            {currentList.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    lines.forEach((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        currentList.push(trimmed.substring(1).trim());
      } else if (trimmed) {
        flushList();
        elements.push(
          <p key={`p-${elements.length}`} className="mb-4 text-muted-foreground leading-relaxed">
            {trimmed}
          </p>
        );
      }
    });
    flushList();

    return elements;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700" data-testid="result-renderer">
      <div className="grid gap-6">
        {sections.map((section, index) => (
          <Card key={index} className="overflow-hidden border-border/50 shadow-sm" data-testid={`section-card-${index}`}>
            <div className="p-6 bg-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center font-mono text-sm font-bold text-foreground">
                  {index + 1}
                </div>
                <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  {section.title}
                </h3>
                <div className="ml-auto opacity-70">
                  {ICONS[index % ICONS.length]}
                </div>
              </div>
              <div className="pl-11">
                {renderContent(section.content || section.title)}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {disclaimer && (
        <div className="pt-8 border-t border-border/50 text-center" data-testid="disclaimer">
          <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
            {disclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
