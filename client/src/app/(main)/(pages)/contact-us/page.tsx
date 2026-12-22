"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { IoCall, IoMail, IoLogoWhatsapp, IoStorefrontOutline } from "react-icons/io5";
import { FaFacebookF, FaFacebookMessenger, FaInstagram } from "react-icons/fa";

import { SummeryApi } from "@/app/common/SummeryApi";
import Axios from "@/utils/Axios";
import AxiosToastError from "@/utils/AxiosToastError";
import Link from "next/link";
import { useTranslation } from "@/i18n/useTranslation";
import { SHOP_EMAIL, SHOP_FACEBOOK_URL, SHOP_INSTAGRAM_URL, SHOP_MESSENGER_URL, SHOP_PHONE_DISPLAY, SHOP_PHONE_TEL, SHOP_WHATSAPP_URL } from "@/config/contact";

const initialFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  message: "",
};

const ContactUs = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await Axios({
        ...SummeryApi.submitEnquiry,
        data: {
          type: "GENERAL",
          ...formData,
        },
      });
      if (response.data?.success) {
        toast.success(
          t('contact.thanksTouch')
        );
        setFormData(initialFormData);
      }
    } catch (error) {
      AxiosToastError(error);
    } finally {
      setLoading(false);
    }
  };

  const validInput = formData.firstName && formData.email && formData.message;

  const inputClass =
    "w-full p-3 border border-black/10 rounded-lg outline-none bg-background text-text text-sm focus:border-secondary transition-colors";

  return (
    <section className="w-full bg-background py-14 lg:py-20">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3">
            {t('contact.eyebrow')}
          </p>
          <h1 className="playfair-display text-3xl md:text-4xl text-foreground mb-4">
            {t('contact.title')}
          </h1>
          <p className="text-text text-sm md:text-base leading-relaxed">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 max-w-5xl mx-auto">
          {/* Contact info */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-primary rounded-2xl p-6 flex flex-col gap-5">
              <ContactRow
                icon={<IoLogoWhatsapp size={18} />}
                label={t('contact.whatsapp')}
                value={SHOP_PHONE_DISPLAY}
                href={SHOP_WHATSAPP_URL}
              />
              <ContactRow
                icon={<FaFacebookMessenger size={16} />}
                label={t('contact.messenger')}
                value={t('contact.messengerValue')}
                href={SHOP_MESSENGER_URL}
              />
              <ContactRow
                icon={<IoCall size={18} />}
                label={t('contact.call')}
                value={SHOP_PHONE_DISPLAY}
                href={`tel:${SHOP_PHONE_TEL}`}
              />
              <ContactRow
                icon={<IoMail size={18} />}
                label={t('checkout.email')}
                value={SHOP_EMAIL}
                href={`mailto:${SHOP_EMAIL}`}
              />
              <ContactRow
                icon={<IoStorefrontOutline size={18} />}
                label={t('contact.onlineOnlyTitle')}
                value={t('contact.onlineOnlyBody')}
              />

              <div className="flex items-center gap-3 mt-2 pt-5 border-t border-black/10">
                <a
                  href={SHOP_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-secondary hover:bg-secondary-hover text-white flex items-center justify-center transition-colors"
                >
                  <FaFacebookF size={14} />
                </a>
                <a
                  href={SHOP_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-secondary hover:bg-secondary-hover text-white flex items-center justify-center transition-colors"
                >
                  <FaInstagram size={14} />
                </a>
              </div>
            </div>

            <div className="bg-primary rounded-2xl p-6">
              <h3 className="playfair-display text-lg text-foreground mb-2">
                {t('contact.corporateGiftingTitle')}
              </h3>
              <p className="text-text text-sm leading-relaxed mb-4">
                {t('contact.corporateGiftingDesc')}
              </p>
              <span className="inline-block text-sm font-semibold text-secondary">
                {t('contact.corporateGiftingNote')}
              </span>
              <Link href="/corporate" className="block mt-3 text-sm text-secondary underline underline-offset-4">
                {t('corporate.formTitle')} →
              </Link>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="bg-white shadow-card rounded-2xl border border-black/5 p-7 flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={t('contact.firstNameLabel')}>
                  <input
                    className={inputClass}
                    type="text"
                    name="firstName"
                    id="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder={t('contact.firstNamePlaceholder')}
                    required
                  />
                </Field>
                <Field label={t('contact.lastNameLabel')}>
                  <input
                    className={inputClass}
                    type="text"
                    name="lastName"
                    id="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder={t('contact.lastNamePlaceholder')}
                    required
                  />
                </Field>
                <Field label={t('checkout.email')}>
                  <input
                    className={inputClass}
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t('auth.emailPlaceholder')}
                    required
                  />
                </Field>
              </div>

              <Field label={t('contact.phoneOptionalLabel')}>
                <input
                  className={inputClass}
                  type="tel"
                  name="phone"
                  id="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t('contact.phonePlaceholder')}
                />
              </Field>

              <Field label={t('contact.messageLabel')}>
                <textarea
                  className={inputClass}
                  name="message"
                  id="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t('contact.messagePlaceholder')}
                  required
                />
              </Field>

              <button
                type="submit"
                disabled={!validInput || loading}
                className={`mt-2 rounded-full font-semibold text-sm px-6 py-3 transition-colors text-white ${
                  validInput && !loading
                    ? "bg-secondary hover:bg-secondary-hover cursor-pointer"
                    : "bg-secondary/40 cursor-not-allowed"
                }`}
              >
                {loading ? t('contact.sendingEllipsis') : t('contact.sendMessage')}
              </button>
              <p className="text-xs text-text/70 text-center">
                {t('contact.replyNote')}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

const ContactRow = ({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) => {
  const content = (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 shrink-0 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-xs uppercase tracking-wide text-text/60">
          {label}
        </span>
        <span className="text-sm font-medium text-foreground">{value}</span>
      </div>
    </div>
  );

  return href ? (
    <a
      href={href}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="hover:opacity-80 transition-opacity"
    >
      {content}
    </a>
  ) : (
    content
  );
};

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-xs font-medium text-text/80">{label}</span>
    {children}
  </label>
);

export default ContactUs;