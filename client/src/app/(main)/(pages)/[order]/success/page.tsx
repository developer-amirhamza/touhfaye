"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { FaFacebookMessenger, FaWhatsapp } from "react-icons/fa";
import { RootState } from "@/redux/store";
import { useTranslation } from "@/i18n/useTranslation";
import { DisplayPriceInBdt } from "@/utils/DisplayPriceInBdt";
import { SHOP_MESSENGER_URL, SHOP_WHATSAPP_URL } from "@/config/contact";

export default function OrderSuccessPage() {
  const { t } = useTranslation();
  // Set by the placeOrder thunk just before checkout navigates here; empty
  // if the page is reloaded, in which case only the generic message shows.
  const order = useSelector((state: RootState) => state.orderSlice.currentOrder);
  const user = useSelector((state: RootState) => state.userSlice.user);

  return (
    <div className="bg-background min-h-screen py-20 px-6 flex flex-col items-center justify-center text-center gap-5">
      <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-secondary">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h1 className="font-secondary text-3xl text-title">{t('orders.placedTitle')}</h1>

      {order?.orderNumber && (
        <div className="border border-primary-hover bg-white px-8 py-4 flex flex-col gap-1">
          <span className="text-xs tracking-[.14em] text-accent">{t('orders.yourOrderNumber')}</span>
          <span className="font-secondary text-2xl text-title tracking-wide">{order.orderNumber}</span>
          {order.paymentMethod === "COD" && typeof order.total === "number" && (
            <span className="text-sm font-light text-paragraph mt-1">
              {t('orders.totalToPay')}: <span className="font-medium text-title">{DisplayPriceInBdt(order.total)}</span>
            </span>
          )}
        </div>
      )}

      <p className="text-foreground font-light max-w-md">
        {t('orders.placedThankYou')}
        {order?.email ? ` ${t('orders.emailSent')}` : ""}
      </p>

      <div className="flex flex-col items-center gap-2.5">
        <p className="text-sm font-light text-paragraph">{t('orders.questions')}</p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a href={SHOP_MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-secondary text-secondary hover:bg-secondary/10 px-4 py-2 text-sm transition-colors">
            <FaFacebookMessenger size={15} /> {t('contact.messenger')}
          </a>
          <a href={SHOP_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-secondary text-secondary hover:bg-secondary/10 px-4 py-2 text-sm transition-colors">
            <FaWhatsapp size={15} /> {t('contact.whatsapp')}
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
        {user && (
          <Link href="/order/my-orders/" className="bg-secondary hover:bg-secondary-hover text-background px-7 py-3.5 text-[11px] tracking-[.18em] transition-colors">
            {t('orders.viewOrdersBtn')}
          </Link>
        )}
        <Link href="/products/" className="border border-secondary text-secondary hover:bg-secondary/10 px-7 py-3.5 text-[11px] tracking-[.18em] transition-colors">
          {t('orders.continueShoppingBtn')}
        </Link>
      </div>
    </div>
  );
}
