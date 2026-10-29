"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

export default function BookingSuccessScreen({
  createdResult,
  onCreateAnother,
}) {
  const t = useTranslations();
  const locale = t("locale");
  const isAr = locale === "ar";
  const router = useRouter();

  const handleCopyPaymentLink = (url) => {
    if (url && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success(t("PrivateClasses.toast.linkCopied"));
    }
  };

  const handleShareWhatsApp = (url, phone, name) => {
    const cleanPhone = phone ? phone.replace(/[^0-9]/g, "") : "";
    const msg = encodeURIComponent(
      isAr
        ? `مرحباً ${name}، رابط الدفع لحصة التدريس المنزلي:\n${url}`
        : `Hello ${name}, here is your payment link for the home tutoring session:\n${url}`,
    );
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
  };

  return (
    <div className="py-8 space-y-6 text-center">
      <div className="w-16 h-16 bg-success/15 text-success rounded-full flex items-center justify-center mx-auto">
        <Icon icon="heroicons:check-circle" className="w-10 h-10" />
      </div>

      <div>
        <h3 className="text-xl font-bold text-foreground">
          {t("PrivateClasses.createModal.successTitle")}
        </h3>
        {createdResult?.payment_url && (
          <p className="text-sm text-muted-foreground mt-1.5 max-w-md mx-auto">
            {t("PrivateClasses.createModal.paymentUrlNote")}
          </p>
        )}
      </div>

      {createdResult?.payment_url && (
        <div className="p-5 rounded-xl border border-primary/20 bg-primary/5 max-w-lg mx-auto space-y-4">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background border text-xs font-mono break-all text-start">
            <span className="flex-1 select-all">
              {createdResult.payment_url}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              color="primary"
              className="w-full sm:w-auto flex items-center justify-center gap-2"
              onClick={() => handleCopyPaymentLink(createdResult.payment_url)}
            >
              <Icon icon="heroicons:clipboard-document" className="w-4 h-4" />
              <span>{t("PrivateClasses.createModal.copyLink")}</span>
            </Button>

            <Button
              type="button"
              color="success"
              className="w-full sm:w-auto bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center gap-2"
              onClick={() =>
                handleShareWhatsApp(
                  createdResult.payment_url,
                  createdResult.phone,
                  createdResult.studentName,
                )
              }
            >
              <Icon icon="ri:whatsapp-fill" className="w-4 h-4" />
              <span>{t("PrivateClasses.createModal.sendWhatsApp")}</span>
            </Button>
          </div>
        </div>
      )}

      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          color="secondary"
          onClick={() =>
            router.push(`/${locale}/show-private-classes-bookings`)
          }
        >
          {isAr ? "العودة إلى جدول الحجوزات" : "Back to Bookings"}
        </Button>
        <Button type="button" color="primary" onClick={onCreateAnother}>
          {isAr ? "إنشاء حجز آخر" : "Create Another Booking"}
        </Button>
      </div>
    </div>
  );
}
