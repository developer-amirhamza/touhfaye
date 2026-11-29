"use client"
import React from 'react'
import Link from 'next/link'
import { useTranslation } from '@/i18n/useTranslation'

const Hero = () => {
    const { t } = useTranslation()
    return (
        <section className="relative min-h-140 md:min-h-160 flex items-center overflow-hidden bg-primary">
            <video
                className="absolute inset-0 w-full h-full object-cover"
                src="/touhfaye/gift-box-1.mp4"
                autoPlay
                loop
                muted
                playsInline
            />
            <div
                className="absolute inset-0"
                // style={{ background: "linear-gradient(90deg, rgba(10,20,14,.62) 0%, rgba(10,20,14,.4) 35%, rgba(10,20,14,.15) 100%)" }}
            />

            {/* <div className="relative z-10 container mx-auto px-6 py-18 w-full">
                <div className="px-9 py-10 max-w-[460px] bg-black/10 rounded-xl  border border-primary">
                    <span className="inline-block border border-accent-light text-accent-light text-[10px] tracking-[.2em] px-3 py-1.5">
                        {t('home.newStock')}
                    </span>
                    <h1 className="font-secondary text-4xl sm:text-5xl leading-[1.08] mt-4 text-secondary-light">
                        {t('home.heroTitle')}
                    </h1>
                    <p className="text-[15px] leading-relaxed text-secondary-light/85 font-light mt-4">
                        {t('home.heroSubtitle')}
                    </p>
                    <div className="flex gap-3 mt-6 flex-wrap">
                        <Link
                            href="/products"
                            className="bg-secondary hover:bg-secondary-hover text-background px-8 py-4 text-[11px] tracking-[.18em] transition-colors"
                        >
                            {t('home.shopTheCollection')}
                        </Link>
                        <Link
                            href="/products?category=gift-sets"
                            className="border border-secondary-light text-secondary-light hover:bg-white/10 px-6 py-4 text-[11px] tracking-[.18em] transition-colors"
                        >
                            {t('home.giftSets')}
                        </Link>
                    </div>
                </div>
            </div> */}
        </section>
    )
}

export default Hero
