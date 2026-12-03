"use client"
import React from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { TranslationKey } from '@/i18n/translations'

const ITEMS: { titleKey: TranslationKey; subKey: TranslationKey }[] = [
    { titleKey: 'home.trust.item1Title', subKey: 'home.trust.item1Sub' },
    { titleKey: 'home.trust.item2Title', subKey: 'home.trust.item2Sub' },
    { titleKey: 'home.trust.item3Title', subKey: 'home.trust.item3Sub' },
    { titleKey: 'home.trust.item4Title', subKey: 'home.trust.item4Sub' },
]

const TrustStrip = () => {
    const { t } = useTranslation()
    return (
        <section className="bg-secondary text-secondary-light py-6">
            <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                {ITEMS.map((item) => (
                    <div key={item.titleKey}>
                        <div className="text-[13.5px] text-background">{t(item.titleKey)}</div>
                        <div className="text-[11.5px] text-secondary-light/70 mt-1 font-light">{t(item.subKey)}</div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default TrustStrip
