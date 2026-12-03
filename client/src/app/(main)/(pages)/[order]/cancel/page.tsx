"use client";
import React from 'react'
import { useTranslation } from '@/i18n/useTranslation'

const Cancel = () => {
  const { t } = useTranslation()
  return (
    <div>{t('profile.cancel')}</div>
  )
}

export default Cancel