import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        toast.success("Copied to clipboard");
        window.setTimeout(() => setCopied(false), 1500);
      },
      () => toast.error("Could not copy. Select the text and copy it manually."),
    );
  };
  return (
    <Button type="button" variant="ghost" size="sm" onClick={copy} disabled={!text}>
      {copied ? <Check /> : <Copy />}
      {label}
    </Button>
  );
}
