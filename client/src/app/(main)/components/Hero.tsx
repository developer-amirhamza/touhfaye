"use client"
import React from 'react'
import Link from 'next/link'
import { FaFacebookMessenger } from 'react-icons/fa'
import { useTranslation } from '@/i18n/useTranslation'
import { SHOP_MESSENGER_URL } from '@/config/contact'

// Text sits beside the video, never on top of it: the video carries its own
// burned-in Bangla caption along the bottom, so it is shown at its native
// 16:9 ratio (no cropping) and nothing overlaps it.
const Hero = () => {
    const { t } = useTranslation()
    return (
        <section className="bg-primary">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center">
                <div className="order-2 lg:order-1 px-6 sm:px-10 lg:pl-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] lg:pr-12 py-10 lg:py-14">
                    <h1 className="font-secondary text-[32px] sm:text-[42px] xl:text-5xl leading-[1.2] text-title">
                        {t('home.heroTitle')}
                    </h1>
                    <p className="text-[15px] leading-relaxed text-paragraph font-light mt-4 max-w-[46ch]">
                        {t('home.heroSubtitle')}
                    </p>
                    <div className="flex gap-3 mt-7 flex-wrap">
                        <Link
                            href="/products?category=candles"
                            className="bg-secondary hover:bg-secondary-hover text-background px-7 py-4 text-[12px] tracking-[.12em] transition-colors"
                        >
                            {t('home.heroShopCandles')}
                        </Link>
                        <a
                            href={SHOP_MESSENGER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 border border-secondary text-secondary hover:bg-secondary/10 px-6 py-4 text-[12px] tracking-[.12em] transition-colors"
                        >
                            <FaFacebookMessenger size={15} />
                            {t('home.heroOrderMessenger')}
                        </a>
                    </div>
                </div>
                <div className="order-1 lg:order-2 relative aspect-video w-full overflow-hidden bg-black/5">
                    <video
                        className="absolute inset-0 w-full h-full object-cover"
                        src="/touhfaye/gift-box-1.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        aria-hidden="true"
                    />
                </div>
            </div>
        </section>
    )
}

export default Hero
