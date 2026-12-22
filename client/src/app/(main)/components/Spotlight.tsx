"use client"
import React from 'react'
import Link from 'next/link'
import { useTranslation } from '@/i18n/useTranslation'
import { TranslationKey } from '@/i18n/translations'

const FEATURES: { titleKey: TranslationKey; subKey: TranslationKey }[] = [
    { titleKey: 'home.spotlight.feature1Title', subKey: 'home.spotlight.feature1Sub' },
    { titleKey: 'home.spotlight.feature2Title', subKey: 'home.spotlight.feature2Sub' },
    { titleKey: 'home.spotlight.feature3Title', subKey: 'home.spotlight.feature3Sub' },
    { titleKey: 'home.spotlight.feature4Title', subKey: 'home.spotlight.feature4Sub' },
]

const Spotlight = () => {
    const { t } = useTranslation()
    return (
        <section className="container mx-auto px-6 py-14">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center bg-primary p-9">
                <div className="aspect-square bg-[url('/touhfaye/signature-candle-jars.jpg')] bg-cover bg-center" />
                <div>
                    <div className="text-[10.5px] tracking-[.24em] text-accent">{t('home.spotlight.eyebrow')}</div>
                    <h2 className="font-secondary text-3xl md:text-4xl leading-tight mt-3 text-title">{t('home.spotlight.title')}</h2>
                    <p className="text-[14.5px] leading-relaxed text-foreground font-light mt-3 max-w-[46ch]">
                        {t('home.spotlight.desc')}
                    </p>
                    <div className="grid grid-cols-2 gap-5 mt-6">
                        {FEATURES.map((f) => (
                            <div key={f.titleKey}>
                                <div className="text-[13.5px] text-title">{t(f.titleKey)}</div>
                                <div className="text-[12.5px] text-foreground font-light mt-1">{t(f.subKey)}</div>
                            </div>
                        ))}
                    </div>
                    <Link
                        href="/products?category=candles"
                        className="inline-block mt-7 border border-secondary text-secondary hover:bg-secondary hover:text-background px-7 py-3.5 text-[11px] tracking-[.18em] transition-colors"
                    >
                        {t('home.spotlight.cta')}
                    </Link>
                </div>
            </div>
        </section>
    )
}

export default Spotlight
