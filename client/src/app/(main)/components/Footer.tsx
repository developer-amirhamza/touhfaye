"use client"
import React from 'react';
import logo from "@/assets/touhfaye-logo.png";
import Image from 'next/image';
import Link from 'next/link';
import { IoCall, IoMail, IoLogoWhatsapp } from 'react-icons/io5';
import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { useTranslation } from '@/i18n/useTranslation';
import { TranslationKey } from '@/i18n/translations';
import { SHOP_EMAIL, SHOP_FACEBOOK_URL, SHOP_INSTAGRAM_URL, SHOP_PHONE_DISPLAY, SHOP_PHONE_TEL, SHOP_WHATSAPP_URL } from '@/config/contact';

type FooterLink = { labelKey: TranslationKey; href: string };

const COLUMNS: { headingKey: TranslationKey; links: FooterLink[] }[] = [
    {
        headingKey: 'footer.shopHeading',
        links: [
            { labelKey: 'footer.link.scentedCandles', href: '/products?category=candles' },
            { labelKey: 'footer.link.giftSets', href: '/products?category=gift-sets' },
            { labelKey: 'footer.link.comboOffer', href: '/products?category=combo' },
            { labelKey: 'footer.link.corporateGifting', href: '/corporate' },
        ],
    },
    {
        headingKey: 'footer.helpHeading',
        links: [
            { labelKey: 'footer.link.delivery', href: '/delivery' },
            { labelKey: 'footer.link.returns', href: '/refund-policy' },
            { labelKey: 'footer.link.candleCare', href: '/blog' },
            { labelKey: 'footer.link.faq', href: '/faq' },
        ],
    },
    {
        headingKey: 'footer.aboutHeading',
        links: [
            { labelKey: 'footer.link.aboutUs', href: '/about' },
            { labelKey: 'footer.link.contactUs', href: '/contact-us' },
            { labelKey: 'footer.link.privacy', href: '/privacy-policy' },
            { labelKey: 'footer.link.terms', href: '/terms' },
        ],
    },
];

const socialCls = "w-9 h-9 rounded-full bg-secondary-hover hover:bg-accent hover:text-secondary flex items-center justify-center transition-colors";
const contactCls = "flex items-center gap-2 hover:text-accent-light transition-colors";

const Footer = () => {
    const { t } = useTranslation()
    return (
        <footer className="w-full bg-secondary pt-12 text-secondary-light">

            {/* Main footer content */}
            <div className="container mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                {/* Brand + contact column */}
                <div className="flex flex-col gap-5">
                    <div className="w-28 h-28 rounded-full bg-background flex items-center justify-center overflow-hidden">
                        <Image src={logo} alt="Touhfaye" className="w-24 h-24 object-contain" />
                    </div>
                    <p className="text-secondary-light/80 text-sm leading-relaxed max-w-[32ch]">
                        {t('footer.tagline')}
                    </p>
                    <div className="flex flex-col gap-2.5 text-sm font-light text-secondary-light">
                        <a href={`tel:${SHOP_PHONE_TEL}`} className={contactCls}>
                            <IoCall className="shrink-0" size={16} />
                            {SHOP_PHONE_DISPLAY}
                        </a>
                        <a href={SHOP_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={contactCls}>
                            <IoLogoWhatsapp className="shrink-0" size={16} />
                            {t('contact.whatsapp')}
                        </a>
                        <a href={`mailto:${SHOP_EMAIL}`} className={contactCls}>
                            <IoMail className="shrink-0" size={16} />
                            {SHOP_EMAIL}
                        </a>
                    </div>
                    <div className="flex items-center gap-3">
                        <a href={SHOP_FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={socialCls}>
                            <FaFacebookF size={14} />
                        </a>
                        <a href={SHOP_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={socialCls}>
                            <FaInstagram size={14} />
                        </a>
                    </div>
                </div>

                {COLUMNS.map((col) => (
                    <div key={col.headingKey} className="flex flex-col gap-4">
                        <h3 className="text-[10.5px] font-medium uppercase tracking-[.2em] text-secondary-light/60 mb-1">{t(col.headingKey)}</h3>
                        {col.links.map((link) => (
                            <Link
                                key={link.labelKey}
                                href={link.href}
                                className="text-secondary-light text-sm font-light hover:text-accent-light transition-colors"
                            >
                                {t(link.labelKey)}
                            </Link>
                        ))}
                    </div>
                ))}
            </div>

            {/* Bottom bar */}
            <div className="border-t border-secondary-hover mt-5">
                <div className="container mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-secondary-light/60">
                    <p className="py-5">© {new Date().getFullYear()} {t('footer.copyright')}</p>
                    <div className="flex items-center gap-4">
                        <span>{t('footer.paymentNote')}</span>
                        <span>·</span>
                        <span>{t('footer.onlineOnly')}</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
