import React, { useState } from "react";
import { useAnalyze } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResultRenderer } from "@/components/ResultRenderer";
import {
  Shield,
  Sparkles,
  Loader2,
  AlertTriangle,
  FileText,
  Copy,
  Download,
  Check,
} from "lucide-react";

const MODELS = [
  { id: "openai/gpt-oss-120b:free", label: "GPT OSS 120B", badge: "Free" },
  { id: "moonshotai/kimi-k2.6:free", label: "Kimi K2.6", badge: "Free" },
  { id: "google/gemma-4-31b-it:free", label: "Gemma 4 31B", badge: "Free" },
  { id: "qwen/qwen3-next-80b-a3b-instruct:free", label: "Qwen3 80B", badge: "Free" },
  { id: "nvidia/nemotron-3-super-120b-a12b:free", label: "Nemotron 120B", badge: "Free" },
  { id: "google/gemini-2.5-flash-preview-05-20", label: "Gemini 2.5 Flash", badge: "Paid" },
  { id: "openai/gpt-4o-mini", label: "GPT-4o Mini", badge: "Paid" },
  { id: "anthropic/claude-haiku-4-5", label: "Claude Haiku 4.5", badge: "Paid" },
];

const DEFAULT_MODEL = MODELS[0].id;

const EXAMPLES = [
  {
    label: "Anonymous 100x team",
    prompt: "Anonymous team, promises 100x returns, no docs, only Twitter hype.",
  },
  {
    label: "90% team wallet",
    prompt: "Tokenomics: 90% supply in team wallet, 5% liquidity, no vesting.",
  },
  {
    label: "Guaranteed 20% monthly",
    prompt: "Project claims a decentralized bank with guaranteed 20% monthly returns.",
  },
];

export function Home() {
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [copied, setCopied] = useState(false);
  const analyze = useAnalyze();

  const handleAnalyze = () => {
    if (!input.trim()) return;
    analyze.mutate({ data: { input: input.trim(), model: selectedModel } });
  };

  const handleCopy = () => {
    if (!analyze.data?.text) return;
    navigator.clipboard.writeText(analyze.data.text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    if (!analyze.data?.text) return;
    const blob = new Blob([analyze.data.text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "web3-analysis.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen w-full bg-background selection:bg-primary/20 selection:text-primary">
      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24 space-y-12">

        {/* Header */}
        <header className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-mono font-bold uppercase tracking-wider mb-2">
            <Shield className="w-4 h-4" />
            De-Risk Web3
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
            Clarity in the noise.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Paste a whitepaper excerpt, tokenomics description, or smart contract snippet. Get a structured, hype-free analysis of what it actually means.
          </p>
          <p className="text-sm text-muted-foreground/70 max-w-2xl leading-relaxed border-l-2 border-primary/30 pl-4 italic">
            A thinking aid that turns messy Web3 info into a structured risk checklist and the right questions to ask — so beginners slow down and investigate before risking money.
          </p>
        </header>

        {/* Input Area */}
        <section className="space-y-3" data-testid="input-section">

          {/* Example buttons */}
          <div className="flex flex-wrap gap-2" data-testid="example-buttons">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                onClick={() => setInput(ex.prompt)}
                className="text-xs px-3 py-1.5 rounded-full border border-border/60 bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground hover:border-border transition-colors font-mono"
                data-testid={`button-example-${ex.label.replace(/\s+/g, "-").toLowerCase()}`}
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div className="relative group">
            <Textarea
              placeholder="Paste Web3 content here (e.g. 'The protocol utilizes a novel proof-of-stake derivative to bootstrap liquidity...')"
              className="min-h-[200px] text-base resize-y p-6 pb-20 bg-card border-border/50 shadow-sm focus-visible:ring-primary focus-visible:border-primary transition-all rounded-xl"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              data-testid="input-textarea"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger
                  className="w-auto max-w-[220px] h-9 text-xs bg-background/80 border-border/60 rounded-lg backdrop-blur-sm"
                  data-testid="select-model"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MODELS.map((m) => (
                    <SelectItem key={m.id} value={m.id} data-testid={`option-model-${m.id}`}>
                      <span className="flex items-center gap-2">
                        {m.label}
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          {m.badge}
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                onClick={handleAnalyze}
                disabled={analyze.isPending || !input.trim()}
                className="rounded-full px-8 shadow-md hover:shadow-lg transition-all h-9"
                data-testid="button-analyze"
              >
                {analyze.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Explain
                  </>
                )}
              </Button>
            </div>
          </div>

          {analyze.isError && (
            <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3 text-destructive animate-in fade-in" data-testid="error-message">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold">Analysis Failed</h4>
                <p className="text-sm opacity-90">
                  {(analyze.error?.data as { error?: string } | null)?.error ?? analyze.error?.message ?? "We couldn't process this content. Please try again or try a shorter excerpt."}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Results Area */}
        <section data-testid="results-section">
          {analyze.data ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border/50 pb-4">
                <h2 className="text-2xl font-bold">Analysis Result</h2>
                <div className="flex items-center gap-2">
                  {analyze.data.model && (
                    <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded" data-testid="text-model-used">
                      {analyze.data.model}
                    </span>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="gap-1.5 text-xs h-8"
                    data-testid="button-copy"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="gap-1.5 text-xs h-8"
                    data-testid="button-download"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </Button>
                </div>
              </div>
              <ResultRenderer text={analyze.data.text ?? ""} />
            </div>
          ) : (
            <div className="py-20 border-2 border-dashed border-border/50 rounded-xl flex flex-col items-center justify-center text-center p-6 bg-muted/20" data-testid="empty-state">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-6">
                <FileText className="w-8 h-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No analysis yet</h3>
              <p className="text-muted-foreground max-w-sm">
                Paste some content above and click Explain — or try one of the example prompts.
              </p>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
