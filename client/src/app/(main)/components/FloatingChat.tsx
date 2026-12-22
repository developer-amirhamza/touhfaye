"use client";
import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { FaFacebookMessenger, FaWhatsapp } from "react-icons/fa";
import { IoChatbubbleEllipses, IoClose } from "react-icons/io5";
import { useTranslation } from "@/i18n/useTranslation";
import { SHOP_MESSENGER_URL, SHOP_WHATSAPP_URL } from "@/config/contact";
import { trackEvent } from "@/utils/metaPixel";

// Floating "message us" button on every storefront page: opens Messenger
// or WhatsApp. Hidden on checkout so it never covers the order button.
const FloatingChat = () => {
    const { t } = useTranslation();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    if (pathname?.startsWith("/checkout")) return null;

    const item = "flex items-center gap-2.5 rounded-full pl-3 pr-4 py-2.5 text-white text-sm shadow-lg transition-transform hover:scale-[1.03]";

    return (
        <div className="fixed bottom-5 right-4 z-900 flex flex-col items-end gap-2.5">
            {open && (
                <>
                    <a href={SHOP_MESSENGER_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("Contact")} className={`${item} bg-[#0866FF]`}>
                        <FaFacebookMessenger size={18} /> {t("contact.messenger")}
                    </a>
                    <a href={SHOP_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("Contact")} className={`${item} bg-[#25D366]`}>
                        <FaWhatsapp size={19} /> {t("contact.whatsapp")}
                    </a>
                </>
            )}
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label={t("footer.contactHeading")}
                className="w-14 h-14 rounded-full bg-secondary text-background shadow-xl flex items-center justify-center hover:bg-secondary-hover transition-colors"
            >
                {open ? <IoClose size={24} /> : <IoChatbubbleEllipses size={24} />}
            </button>
        </div>
    );
};

export default FloatingChat;
