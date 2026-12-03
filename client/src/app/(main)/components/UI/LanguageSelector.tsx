"use client"
import React, { useEffect, useRef, useState } from 'react'
import { IoLanguageOutline } from 'react-icons/io5'
import { FaCheck } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { LANGUAGES } from '@/i18n/languages'
import { useTranslation } from '@/i18n/useTranslation'

// A single dropdown/popover for picking one of the supported Bangladesh
// regional languages. Styled to match the existing icon-action buttons and
// dropdown panels in Header.tsx (Favourites/Account button sizing, the
// UserMenu panel's absolute-positioned card) rather than introducing a new
// visual pattern. Works the same in the desktop icon row and the mobile
// drawer — the caller just drops it in; it owns its own open/close state.
const LanguageSelector = () => {
    const { language, setLanguage, t } = useTranslation()
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!open) return
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        document.addEventListener('keydown', handleKey)
        return () => {
            document.removeEventListener('mousedown', handleClick)
            document.removeEventListener('keydown', handleKey)
        }
    }, [open])

    const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen((v) => !v)}
                title={t('header.language')}
                aria-label={t('header.language')}
                aria-haspopup="menu"
                aria-expanded={open}
                className="flex items-center gap-1 p-2 hover:text-secondary transition-colors"
            >
                <IoLanguageOutline size={19} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        role="menu"
                        aria-label={t('header.language')}
                        className="absolute top-11 right-0 bg-background shadow-[0_18px_40px_rgba(18,40,28,.14)] w-56 border border-primary-hover z-50 py-1.5"
                    >
                        {LANGUAGES.map((lang) => {
                            const selected = lang.code === current.code
                            return (
                                <button
                                    key={lang.code}
                                    role="menuitemradio"
                                    aria-checked={selected}
                                    onClick={() => {
                                        setLanguage(lang.code)
                                        setOpen(false)
                                    }}
                                    title={!lang.reviewed ? `${lang.englishName} translation is an AI best-effort approximation, not yet reviewed by a native speaker` : undefined}
                                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-primary transition-colors ${selected ? 'text-secondary' : 'text-foreground'}`}
                                >
                                    <span className="flex flex-col">
                                        <span className="text-[14px]">{lang.nativeName}</span>
                                        <span className="text-[11px] text-accent font-light">
                                            {lang.englishName}
                                            {!lang.reviewed && ' · beta'}
                                        </span>
                                    </span>
                                    {selected && <FaCheck size={12} className="flex-none" />}
                                </button>
                            )
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default LanguageSelector
