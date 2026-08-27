"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";

export default function PaymentModal({ isOpen, onClose, paymentUrl }) {
  const t = useTranslations();
  const locale = t("locale");
  const isRTL = locale === "ar";
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!paymentUrl) return;
    navigator.clipboard.writeText(paymentUrl);
    setIsCopied(true);
    toast.success(t("Students.subscribe.copySuccess"));
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-[999] p-4">
      <div className="bg-white dark:bg-card p-6 rounded-xl shadow-2xl w-full max-w-md flex flex-col gap-3 border border-border">
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 rounded-lg ms-auto"
          >
            <Icon icon="heroicons:x-mark" className="w-5 h-5" />
          </button>

        <p className="text-sm text-gray-600 dark:text-gray-300">
          {isRTL
            ? "يمكنك نسخ رابط دفع الفاتورة أدناه:"
            : "Copy the payment invoice link below:"}
        </p>

        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-2 rounded-lg border">
          <Input
            type="text"
            readOnly
            value={paymentUrl}
            className="bg-transparent border-0 focus-visible:ring-0 text-xs md:text-sm font-mono truncate"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleCopy}
            className="flex items-center gap-1 sm:min-w-[95px]"
          >
            <Icon
              icon={isCopied ? "heroicons:check" : "heroicons:clipboard-document"}
              className="w-4 h-4"
            />
           <span className="hidden sm:block">
             {isCopied
              ? t("Students.subscribe.copiedLink")
              : t("Students.subscribe.copyLink")}
              </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
