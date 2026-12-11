"use client"
import React from 'react';
import logo from "@/assets/touhfaye-logo.png";
import Image from 'next/image';
import Link from 'next/link';
import { IoCall, IoMail, IoLocationSharp } from 'react-icons/io5';
import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { useTranslation } from '@/i18n/useTranslation';
import { TranslationKey } from '@/i18n/translations';
import { SHOP_PHONE_DISPLAY, SHOP_PHONE_TEL } from '@/config/contact';

const SHOP_LINKS: { labelKey: TranslationKey; href: string }[] = [
    { labelKey: 'footer.link.scentedCandles', href: '/products?category=candles' },
    { labelKey: 'footer.link.jewellery', href: '/products?category=jewellery' },
    { labelKey: 'footer.link.giftSets', href: '/products?category=gift-sets' },
    { labelKey: 'footer.link.corporateGifting', href: '/events' },
]

const HELP_LINKS: { labelKey: TranslationKey; href: string }[] = [
    { labelKey: 'footer.link.delivery', href: '/contact-us' },
    { labelKey: 'footer.link.returns', href: '/contact-us' },
    { labelKey: 'footer.link.candleCare', href: '/blog' },
    { labelKey: 'footer.link.faq', href: '/faq' },
    { labelKey: 'footer.link.contactUs', href: '/contact-us' },
]

const Footer = () => {
    const { t } = useTranslation()
    return (
        <footer className="w-full bg-secondary pt-12 text-secondary-light">

            {/* Main footer content */}
            <div className="container mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">

                {/* Brand column */}
                <div className="flex flex-col gap-5">
                    <div className="w-28 h-28 rounded-full bg-background flex items-center justify-center overflow-hidden">
                        <Image src={logo} alt="Touhfaye" className="w-24 h-24 object-contain" />
                    </div>
                    <p className="text-secondary-light/80 text-sm leading-relaxed max-w-[32ch]">
                        {t('footer.tagline')}
                    </p>
                </div>

                {/* Shop column */}
                <div className="flex flex-col gap-4">
                    <h3 className="text-[10.5px] font-medium uppercase tracking-[.2em] text-secondary-light/60 mb-1">{t('footer.shopHeading')}</h3>
                    {SHOP_LINKS.map((link) => (
                        <Link
                            key={link.labelKey}
                            href={link.href}
                            className="text-secondary-light text-sm font-light hover:text-accent-light transition-colors"
                        >
                            {t(link.labelKey)}
                        </Link>
                    ))}
                </div>

                {/* Help column */}
                <div className="flex flex-col gap-4">
                    <h3 className="text-[10.5px] font-medium uppercase tracking-[.2em] text-secondary-light/60 mb-1">{t('footer.helpHeading')}</h3>
                    {HELP_LINKS.map((link) => (
                        <Link
                            key={link.labelKey}
                            href={link.href}
                            className="text-secondary-light text-sm font-light hover:text-accent-light transition-colors"
                        >
                            {t(link.labelKey)}
                        </Link>
                    ))}
                </div>

                {/* Contact info */}
                <div className="flex flex-col gap-4">
                    <h3 className="text-[10.5px] font-medium uppercase tracking-[.2em] text-secondary-light/60 mb-1">{t('footer.contactHeading')}</h3>
                    <div className="flex flex-col gap-3 text-sm font-light text-secondary-light">
                        <a href={`tel:${SHOP_PHONE_TEL}`} className="flex items-center gap-2 hover:text-accent-light transition-colors">
                            <IoCall className="shrink-0" size={16} />
                            {SHOP_PHONE_DISPLAY}
                        </a>
                        <a href="mailto:hello@touhfaye.com" className="flex items-center gap-2 hover:text-accent-light transition-colors">
                            <IoMail className="shrink-0" size={16} />
                            touhfaye@gmail.com
                        </a>
                        <div className="flex items-center gap-2">
                            <IoLocationSharp className="shrink-0" size={16} />
                            {t('common.address')}
                        </div>
                    </div>
                    {/* Social icons */}
                    <div className="flex items-center gap-3 mt-1">
                        <Link
                            href="https://www.facebook.com/touhfaye"
                            className="w-9 h-9 rounded-full bg-secondary-hover hover:bg-accent hover:text-secondary flex items-center justify-center transition-colors"
                        >
                            <FaFacebookF size={14} />
                        </Link>
                        <Link
                            href="https://www.instagram.com/touhfaye"
                            className="w-9 h-9 rounded-full bg-secondary-hover hover:bg-accent hover:text-secondary flex items-center justify-center transition-colors"
                        >
                            <FaInstagram size={14} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-secondary-hover mt-5">
                <div className="container mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-secondary-light/60">
                    <p className="py-5">© {new Date().getFullYear()} {t('footer.copyright')}</p>
                    <div className="flex items-center gap-4">
                        <span>{t('footer.paymentNote')}</span>
                        <span>·</span>
                        <span>{t('footer.deliveryNote')}</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
