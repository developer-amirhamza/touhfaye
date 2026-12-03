"use client"
import { SummeryApi } from '@/app/common/SummeryApi';
import Axios from '@/utils/Axios';
import AxiosToastError from '@/utils/AxiosToastError';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChangeEvent, FormEvent, useState } from 'react'
import toast from 'react-hot-toast';
import { useTranslation } from '@/i18n/useTranslation';

const ForgotPassword = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await Axios({
                ...SummeryApi.forgotPassword,
                data: { email },
            });
            if (response.data.success) {
                toast.success(t('auth.resetCodeSent'));
                router.push(`/reset-password?email=${encodeURIComponent(email)}`);
            }
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className='w-full min-h-screen bg-background py-14'>
            <div className="container px-5 mx-auto flex w-full justify-center">
                <div className="bg-white border border-primary-hover shadow-[0_1px_2px_rgba(18,40,28,.05),0_12px_32px_rgba(18,40,28,.07)] p-10 flex justify-center items-center w-full max-w-md flex-col gap-5">
                    <h1 className="font-secondary text-3xl text-title text-center">{t('auth.forgotPasswordTitle')}</h1>
                    <p className="text-foreground font-light text-center text-sm -mt-3">
                        {t('auth.forgotPasswordSubtitle')}
                    </p>
                    <form onSubmit={handleSubmit} className="grid gap-5 w-full text-lg">
                        <div className="grid gap-2 place-items-start">
                            <label htmlFor="email" className="font-medium text-text-hover">{t('auth.emailColonLabel')}</label>
                            <input className='w-full font-medium text-text p-2 outline-none border-2 border-secondary rounded focus-within:border-text'
                                value={email} type="email" onChange={handleOnChange} name="email" id="email" placeholder={t('auth.enterYourEmail')} required />
                        </div>
                        <input disabled={!email || loading} type="submit" value={loading ? t('auth.sendingEllipsis') : t('auth.sendResetCode')}
                            className={`${email && !loading ? "bg-secondary-hover text-white cursor-pointer hover:bg-secondary" : "bg-primary-hover cursor-not-allowed"} p-2 text-secondary
                                  text-xl font-semibold rounded`} />
                        <div className="flex justify-between w-full px-1">
                            <h1 className="text-slate-600 font-medium">{t('auth.alreadyHaveCode')}</h1>
                            <Link href={"/reset-password"} className='text-xl font-bold text-secondary'>{t('auth.resetPasswordLink')}</Link>
                        </div>
                        <div className="flex justify-center w-full px-1">
                            <Link href={"/signin"} className='text-base font-medium text-text-hover hover:underline'>{t('auth.backToSignIn')}</Link>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default ForgotPassword
