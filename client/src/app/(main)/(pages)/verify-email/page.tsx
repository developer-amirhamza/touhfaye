"use client"
import { SummeryApi } from '@/app/common/SummeryApi';
import Axios from '@/utils/Axios';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react'
import { useTranslation } from '@/i18n/useTranslation';

type Status = "pending" | "checking" | "success" | "error";

const VerifyEmailContent = () => {
    const { t } = useTranslation();
    const searchParams = useSearchParams();
    const code = searchParams.get("code");
    const [status, setStatus] = useState<Status>(code ? "checking" : "pending");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!code) return;
        (async () => {
            try {
                const response = await Axios({
                    ...SummeryApi.verifyEmail,
                    data: { code },
                });
                if (response.data.success) {
                    setStatus("success");
                    setMessage(t('auth.emailVerifiedText'));
                } else {
                    setStatus("error");
                    setMessage(response.data.message || t('auth.invalidResetLink'));
                }
            } catch (error: any) {
                setStatus("error");
                setMessage(error?.response?.data?.message || t('auth.invalidOrExpiredLink'));
            }
        })();
    }, [code]);

    return (
        <section className='w-full min-h-screen bg-background py-14'>
            <div className="container px-5 mx-auto flex w-full justify-center">
                <div className="bg-white border border-primary-hover shadow-[0_1px_2px_rgba(18,40,28,.05),0_12px_32px_rgba(18,40,28,.07)] p-10 flex justify-center items-center w-full max-w-md flex-col gap-5 text-center">
                    {status === "pending" && (
                        <>
                            <h1 className="text-2xl text-text uppercase font-semibold">{t('auth.checkYourEmail')}</h1>
                            <p className="text-text-hover text-base">
                                {t('auth.verificationSentText')}
                            </p>
                        </>
                    )}
                    {status === "checking" && (
                        <>
                            <h1 className="text-2xl text-text uppercase font-semibold">{t('auth.verifyingEmail')}</h1>
                            <p className="text-text-hover text-base">{t('auth.pleaseWaitMoment')}</p>
                        </>
                    )}
                    {status === "success" && (
                        <>
                            <h1 className="text-2xl text-text uppercase font-semibold">{t('auth.emailVerified')}</h1>
                            <p className="text-text-hover text-base">{message}</p>
                        </>
                    )}
                    {status === "error" && (
                        <>
                            <h1 className="text-2xl text-text uppercase font-semibold">{t('auth.verificationFailed')}</h1>
                            <p className="text-text-hover text-base">{message}</p>
                        </>
                    )}
                    <Link href={"/"} className='text-xl font-bold text-secondary hover:underline'>{t('auth.continueToPortal')} </Link>
                </div>
            </div>
        </section>
    )
}

const VerifyEmail = () => (
    <Suspense fallback={null}>
        <VerifyEmailContent />
    </Suspense>
)

export default VerifyEmail
