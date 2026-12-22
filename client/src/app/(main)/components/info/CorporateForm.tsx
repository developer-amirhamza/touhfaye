"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";
import Axios from "@/utils/Axios";
import AxiosToastError from "@/utils/AxiosToastError";
import { SummeryApi } from "@/app/common/SummeryApi";
import { useTranslation } from "@/i18n/useTranslation";
import { trackEvent } from "@/utils/metaPixel";

const empty = { name: "", company: "", phone: "", email: "", quantity: "", neededBy: "", details: "" };

// Corporate / bulk gifting request — lands in Admin → Enquiries as type
// CORPORATE, and emails the team.
const CorporateForm = () => {
    const { t } = useTranslation();
    const [form, setForm] = useState(empty);
    const [sending, setSending] = useState(false);

    const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.phone.trim() || !form.quantity.trim()) {
            toast.error(t("corporate.required"));
            return;
        }
        setSending(true);
        try {
            const message = [
                `Quantity: ${form.quantity}`,
                form.neededBy ? `Needed by: ${form.neededBy}` : "",
                form.details ? `Details: ${form.details}` : "",
            ].filter(Boolean).join("\n");
            const res = await Axios({
                ...SummeryApi.submitEnquiry,
                data: { type: "CORPORATE", firstName: form.name, phone: form.phone, email: form.email || undefined, company: form.company || undefined, message },
            });
            if (res.data?.success) {
                toast.success(t("corporate.sent"));
                trackEvent("Lead");
                setForm(empty);
            }
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setSending(false);
        }
    };

    const field = "border border-primary-hover bg-white px-4 py-3.5 text-sm font-light outline-none focus:border-secondary w-full";

    return (
        <form onSubmit={submit} className="mt-12 bg-primary p-6 sm:p-8">
            <h2 className="font-secondary text-2xl text-title">{t("corporate.formTitle")}</h2>
            <p className="text-sm text-paragraph font-light mt-2">{t("corporate.formSubtitle")}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
                <input name="name" value={form.name} onChange={set} placeholder={t("corporate.name")} required className={field} />
                <input name="company" value={form.company} onChange={set} placeholder={t("corporate.company")} className={field} />
                <input name="phone" type="tel" inputMode="numeric" value={form.phone} onChange={set} placeholder={t("corporate.phone")} required className={field} />
                <input name="email" type="email" value={form.email} onChange={set} placeholder={t("corporate.email")} className={field} />
                <input name="quantity" type="number" min={1} value={form.quantity} onChange={set} placeholder={t("corporate.quantity")} required className={field} />
                <input name="neededBy" value={form.neededBy} onChange={set} placeholder={t("corporate.neededBy")} className={field} />
                <textarea name="details" value={form.details} onChange={set} placeholder={t("corporate.details")} rows={4} className={`${field} sm:col-span-2`} />
            </div>
            <button
                type="submit"
                disabled={sending}
                className="mt-5 bg-secondary hover:bg-secondary-hover disabled:opacity-60 text-background px-8 py-4 text-[12px] tracking-[.14em] transition-colors"
            >
                {sending ? t("common.processing") : t("corporate.submit")}
            </button>
        </form>
    );
};

export default CorporateForm;
