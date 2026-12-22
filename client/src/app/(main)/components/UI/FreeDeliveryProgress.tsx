"use client";
import React from "react";
import { useTranslation } from "@/i18n/useTranslation";
import { DisplayPriceInBdt } from "@/utils/DisplayPriceInBdt";
import { DELIVERY_COST_DHAKA, DELIVERY_COST_OUTSIDE, FREE_DELIVERY_THRESHOLD } from "@/config/contact";

// "Add ৳X more for free delivery" bar plus the delivery charge that applies
// today — the same constants the checkout bills with.
const FreeDeliveryProgress: React.FC<{ subtotal: number; className?: string }> = ({ subtotal, className = "" }) => {
    const { t } = useTranslation();
    const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
    const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
    const free = remaining === 0;

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            <p className="text-[12.5px] text-title">
                {free
                    ? `🎉 ${t("cart.freeDeliveryUnlocked")}`
                    : t("cart.freeDeliveryRemaining").replace("{amount}", DisplayPriceInBdt(remaining))}
            </p>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <div className="h-full bg-secondary transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex items-center justify-between text-[12px] text-paragraph">
                <span>{t("cart.deliveryEstimate")}</span>
                <span>
                    {free
                        ? t("common.free")
                        : t("cart.deliveryEstimateValue")
                              .replace("{dhaka}", DisplayPriceInBdt(DELIVERY_COST_DHAKA))
                              .replace("{outside}", DisplayPriceInBdt(DELIVERY_COST_OUTSIDE))}
                </span>
            </div>
        </div>
    );
};

export default FreeDeliveryProgress;
