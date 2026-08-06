"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import { Copy, Check } from "lucide-react";
import { toast } from "react-toastify";

export default function TranscriptModal({
  isOpen,
  onClose,
  transcript = "",
  loading = false,
}) {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!transcript) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      toast.success(t("AllRecordings.copiedSuccess"));
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent size="2xl" className="p-6">
        <DialogHeader className="flex flex-row-reverse items-center pe-4 justify-between">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
            {t("AllRecordings.transcriptTitle")}
          </DialogTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!transcript || loading}
            className="flex items-center gap-2 text-xs font-medium border-primary/20 hover:bg-primary/10 transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-primary" />
            )}
          </Button>
        </DialogHeader>

        {/* Content Box */}
        <div className="relative min-h-[150px] max-h-[60vh] overflow-y-auto bg-muted/40 border border-border p-4 rounded-xl">
          {loading ? (
            <div className="flex flex-col justify-center items-center h-[150px] gap-3">
              <CircularProgress
                value="50"
                color="primary"
                loading
                size="sm"
                className="w-8 h-8"
              />
            </div>
          ) : transcript ? (
            <p
              dir="rtl"
              className="text-right text-base text-foreground leading-relaxed whitespace-pre-wrap font-sans select-text"
            >
              {transcript}
            </p>
          ) : (
            <div className="flex justify-center items-center h-[150px] text-muted-foreground text-sm">
              {t("AllRecordings.noTranscript")}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
