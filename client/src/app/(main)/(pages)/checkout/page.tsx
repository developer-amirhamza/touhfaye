"use client";
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { AppDispatch, RootState } from "@/redux/store";
import { createCheckoutSession, clearStripeUrl, placeOrder } from "@/redux/slices/orderSlice";
import { fetchCart } from "@/redux/slices/cartSlice";
import { DisplayPriceInBdt } from "@/utils/DisplayPriceInBdt";
import toast from "react-hot-toast";
import LocationSelect from "../../components/UI/LocationSelect";
import { useTranslation } from "@/i18n/useTranslation";
import { TranslationKey } from "@/i18n/translations";
import { DELIVERY_COST_DHAKA, DELIVERY_COST_OUTSIDE, FREE_DELIVERY_THRESHOLD, MFS_ACCOUNT_TYPE, MFS_NUMBER } from "@/config/contact";
import { trackEvent } from "@/utils/metaPixel";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  district: string;
  union: string;
  pincode: string;
}

type PayMethod = "COD" | "BKASH" | "NAGAD";
type DeliveryArea = "DHAKA" | "OUTSIDE";

// bKash/Nagad stay hidden until the shop's number is set in config/contact.ts,
// so customers are never asked to pay without being told where.
const PAY_METHODS: { value: PayMethod; labelKey: TranslationKey; noteKey: TranslationKey }[] = [
  { value: "COD", labelKey: "checkout.cashOnDelivery", noteKey: "checkout.cashOnDeliveryNote" },
  ...(MFS_NUMBER
    ? [
        { value: "BKASH" as const, labelKey: "checkout.bkash" as TranslationKey, noteKey: "checkout.mfsNote" as TranslationKey },
        { value: "NAGAD" as const, labelKey: "checkout.nagad" as TranslationKey, noteKey: "checkout.mfsNote" as TranslationKey },
      ]
    : []),
];

// Bangladeshi mobile numbers: 01[3-9] + 8 digits, optionally written with +88/88.
const normalizePhone = (raw: string) => {
  const digits = raw.replace(/[^\d]/g, "").replace(/^88(?=01)/, "");
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
};

const CheckoutPage = () => {
  const { t, localized } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { cart, status: cartStatus } = useSelector((state: RootState) => state.cartSlice);
  const { stripeUrl, status: orderStatus, error } = useSelector((state: RootState) => state.orderSlice);
  const user = useSelector((state: RootState) => state.userSlice.user);

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    addressLine: "",
    city: "",
    district: "",
    union: "",
    pincode: "",
  });

  const [payMethod, setPayMethod] = useState<PayMethod>("COD");
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>("DHAKA");
  const [orderNote, setOrderNote] = useState("");
  const [mfsNumber, setMfsNumber] = useState("");
  const [mfsTxnId, setMfsTxnId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email || "",
        phone: user?.mobile || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (cartStatus === "idle") {
      dispatch(fetchCart());
    }
  }, [cartStatus, dispatch]);

  // InitiateCheckout once per visit, when the bag has loaded.
  const checkoutTracked = React.useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !cart?.items.length) return;
    checkoutTracked.current = true;
    trackEvent("InitiateCheckout", {
      value: cart.items.reduce((sum, i) => sum + ((i as any).displayPrice ?? i.product.price) * i.quantity, 0),
      num_items: cart.items.reduce((n, i) => n + i.quantity, 0),
      content_ids: cart.items.map((i) => i.product.id),
      content_type: "product",
    });
  }, [cart]);

  useEffect(() => {
    if (stripeUrl) {
      window.location.href = stripeUrl;
      dispatch(clearStripeUrl());
    }
  }, [stripeUrl, dispatch]);

  // Delivery method follows the selected address — "Dhaka" district means
  // the metro delivery rate/window, anything else is "Outside Dhaka".
  useEffect(() => {
    if (!form.district) return;
    setDeliveryArea(form.district.trim().toLowerCase() === "dhaka" ? "DHAKA" : "OUTSIDE");
  }, [form.district]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { firstName, email, phone, addressLine, city, district, union, pincode } = form;
    if (!firstName || !phone || !addressLine || !district) {
      toast.error(t('checkout.fillContactDelivery'));
      return;
    }
    const mobile = normalizePhone(phone);
    if (!mobile) {
      toast.error(t('checkout.invalidPhone'));
      return;
    }
    if ((payMethod === "BKASH" || payMethod === "NAGAD") && (!mfsNumber || !mfsTxnId)) {
      toast.error(t('checkout.fillMfsDetails'));
      return;
    }
    const shippingAddress = [addressLine, union, city, district, pincode, "Bangladesh"].filter(Boolean).join(", ");

    setIsSubmitting(true);
    try {
      // if (payMethod === "CARD") {
      //   await dispatch(
      //     createCheckoutSession({ firstName, lastName: form.lastName, email, phone, shippingAddress, orderNote } as any)
      //   ).unwrap();
      //   // The stripeUrl effect handles the redirect.
      // } else {
        await dispatch(
          placeOrder({
            firstName,
            lastName: form.lastName,
            email: email.trim() || undefined,
            phone: mobile,
            shippingAddress,
            orderNote: orderNote || "",
            paymentMethod: payMethod,
            deliveryArea,
            fundingDetails:
              payMethod === "BKASH" || payMethod === "NAGAD"
                ? { method: payMethod, senderNumber: mfsNumber, transactionId: mfsTxnId }
                : undefined,
          })
        ).unwrap();
        trackEvent("Purchase", {
          value: grandTotal,
          currency: "BDT",
          num_items: cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0,
          content_ids: cart?.items.map((i) => i.product.id) ?? [],
          content_type: "product",
        });
        toast.success(t('checkout.orderPlaced'));
        dispatch(fetchCart());
        router.push("/order/success");
      // }
    } catch (err: any) {
      toast.error(err?.message || err || t('checkout.orderFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="text-center py-24 bg-background">
        <p className="text-foreground font-light">{t('checkout.bagEmpty')}</p>
        <a href="/products" className="text-secondary font-medium underline mt-2 inline-block">{t('common.continueShopping')}</a>
      </div>
    );
  }

  let subtotal = 0;
  for (const item of cart.items) {
    const price = (item as any).displayPrice ?? item.product.price;
    subtotal += price * item.quantity;
  }

  const shippingCost = subtotal >= FREE_DELIVERY_THRESHOLD
    ? 0
    : (deliveryArea === "OUTSIDE" ? DELIVERY_COST_OUTSIDE : DELIVERY_COST_DHAKA);
  const grandTotal = subtotal + shippingCost;

  const fieldCls = "border border-primary-hover bg-white px-4 py-3.5 text-sm font-light outline-none focus:border-secondary w-full";
  const busy = isSubmitting || orderStatus === "loading";
  const ctaLabel = busy ? t('common.processing') :  `${t('checkout.placeOrder')} — ${DisplayPriceInBdt(grandTotal)}`;

  return (
    <section className="bg-background min-h-screen py-10">
      <div className="container mx-auto px-6">
        <h1 className="font-secondary text-4xl text-title">{t('checkout.title')}</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-10 mt-8 items-start">
          <div className="min-w-0 flex flex-col gap-9">
            <div>
              <div className="text-[11px] tracking-[.2em] text-title border-b border-secondary pb-2.5">{t('checkout.contact')}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
                <input name="firstName" placeholder={t('checkout.fullName')} value={form.firstName} onChange={handleInputChange} required className={`${fieldCls} sm:col-span-2`} />
                <input name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder={t('checkout.mobileNumber')} value={form.phone} onChange={handleInputChange} required className={fieldCls} />
                <input name="email" type="email" autoComplete="email" placeholder={t('checkout.emailOptional')} value={form.email} onChange={handleInputChange} className={fieldCls} />
              </div>
            </div>

            <div>
              <div className="text-[11px] tracking-[.2em] text-title border-b border-secondary pb-2.5">{t('checkout.deliveryAddress')}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
                <input name="addressLine" placeholder={t('checkout.addressLine')} value={form.addressLine} onChange={handleInputChange} required className={`${fieldCls} sm:col-span-2`} />
                <LocationSelect
                  fieldClassName={fieldCls}
                  onChange={(loc) => setForm((prev) => ({ ...prev, district: loc.district, city: loc.upazila, union: loc.union }))}
                />
                <input name="pincode" placeholder={t('checkout.postcodeOptional')} value={form.pincode} onChange={handleInputChange} className={fieldCls} />
              </div>
            </div>

            <div>
              <div className="text-[11px] tracking-[.2em] text-title border-b border-secondary pb-2.5">{t('checkout.deliveryMethod')}</div>
              <div className="flex flex-col gap-2.5 mt-4">
                {([
                  { value: "DHAKA" as const, labelKey: "checkout.insideDhaka" as TranslationKey, etaKey: "checkout.eta1to2" as TranslationKey },
                  { value: "OUTSIDE" as const, labelKey: "checkout.outsideDhaka" as TranslationKey, etaKey: "checkout.eta2to4" as TranslationKey },
                ]).map((o) => {
                  const active = deliveryArea === o.value;
                  const cost = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : (o.value === "OUTSIDE" ? DELIVERY_COST_OUTSIDE : DELIVERY_COST_DHAKA);
                  return (
                    <button
                      type="button"
                      key={o.value}
                      onClick={() => setDeliveryArea(o.value)}
                      className={`flex items-center gap-3.5 border px-4 py-3.5 text-left transition-colors ${active ? "border-secondary bg-primary" : "border-primary-hover bg-white"}`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full border flex-none ${active ? "bg-accent border-accent" : "border-accent"}`} />
                      <span className="flex-1">
                        <span className="block text-sm">{t(o.labelKey)}</span>
                        <span className="block text-xs text-accent font-light mt-0.5">{t(o.etaKey)}</span>
                      </span>
                      <span className="text-sm">{cost === 0 ? t('common.free') : DisplayPriceInBdt(cost)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] tracking-[.2em] text-title border-b border-secondary pb-2.5">{t('checkout.payment')}</div>
              <div className="flex flex-col gap-2.5 mt-4">
                {PAY_METHODS.map((o) => {
                  const active = payMethod === o.value;
                  return (
                    <button
                      type="button"
                      key={o.value}
                      onClick={() => setPayMethod(o.value)}
                      className={`flex items-center gap-3.5 border px-4 py-3.5 text-left transition-colors ${active ? "border-secondary bg-primary" : "border-primary-hover bg-white"}`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full border flex-none ${active ? "bg-accent border-accent" : "border-accent"}`} />
                      <span className="flex-1">
                        <span className="block text-sm">{t(o.labelKey)}</span>
                        <span className="block text-xs text-accent font-light mt-0.5">{t(o.noteKey)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {(payMethod === "BKASH" || payMethod === "NAGAD") && (
                <>
                <div className="mt-3.5 border border-accent/40 bg-primary px-4 py-3.5 text-[13px] font-light leading-relaxed text-paragraph">
                  <p>
                    {t('checkout.mfsInstructions')
                      .replace('{method}', payMethod === "BKASH" ? t('checkout.bkash') : t('checkout.nagad'))
                      .replace('{type}', MFS_ACCOUNT_TYPE)
                      .replace('{number}', MFS_NUMBER)
                      .replace('{amount}', DisplayPriceInBdt(grandTotal))
                      .replace('{action}', MFS_ACCOUNT_TYPE === "Merchant" ? t('checkout.makePayment') : t('checkout.sendMoney'))}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(MFS_NUMBER).then(() => toast.success(t('checkout.copied')))}
                    className="mt-2 inline-flex items-center gap-2 border border-secondary px-3 py-1.5 text-xs text-secondary"
                  >
                    <span className="font-medium tracking-wide">{MFS_NUMBER}</span>
                    <span>· {t('checkout.copy')}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-3.5">
                  <input
                    placeholder={`${payMethod === "BKASH" ? t('checkout.bkash') : t('checkout.nagad')} ${t('checkout.numberPaidFrom')}`}
                    value={mfsNumber}
                    onChange={(e) => setMfsNumber(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    placeholder={t('checkout.transactionId')}
                    value={mfsTxnId}
                    onChange={(e) => setMfsTxnId(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                </>
              )}
            </div>

            <div>
              <label className="text-[11px] tracking-[.2em] text-title">{t('checkout.orderNoteOptional')}</label>
              <textarea
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder={t('checkout.orderNotePlaceholder')}
                rows={3}
                className={`${fieldCls} mt-3`}
              />
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}
          </div>

          {/* Order summary */}
          <aside className="bg-secondary-light p-6 lg:sticky lg:top-24">
            <div className="font-secondary text-xl text-title">{t('checkout.order')}</div>
            <div className="flex flex-col gap-3 mt-4">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <div className="w-12 aspect-4/5 flex-none bg-primary overflow-hidden">
                    {item.product.images?.[0] && (
                      <img src={item.product.images[0]} alt={localized(item.product, 'title')} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] text-title truncate">{localized(item.product, 'title')}</div>
                    <div className="text-[11.5px] text-accent font-light mt-0.5">
                      {item.variantLabel ? `${item.variantLabel} · ` : ''}{t('common.qty')} {item.quantity}
                    </div>
                  </div>
                  <div className="text-[13.5px] whitespace-nowrap">{DisplayPriceInBdt(((item as any).displayPrice ?? item.product.price) * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-primary-hover mt-5 pt-4 flex flex-col gap-2.5 text-[13.5px] font-light text-paragraph">
              <div className="flex justify-between"><span>{t('checkout.subtotal')}</span><span>{DisplayPriceInBdt(subtotal)}</span></div>
              <div className="flex justify-between"><span>{t('checkout.delivery')}</span><span>{shippingCost === 0 ? t('common.free') : DisplayPriceInBdt(shippingCost)}</span></div>
              <div className="flex justify-between"><span>{t('checkout.giftWrap')}</span><span>{t('common.free')}</span></div>
            </div>
            <div className="flex justify-between items-baseline border-t border-primary-hover mt-4 pt-4">
              <span className="text-[13px] tracking-[.14em] text-accent">{t('checkout.total')}</span>
              <span className="font-secondary text-2xl text-title">{DisplayPriceInBdt(grandTotal)}</span>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full mt-5 bg-secondary hover:bg-secondary-hover disabled:opacity-60 text-background h-13 text-[11.5px] tracking-[.18em] transition-colors"
            >
              {ctaLabel}
            </button>
          </aside>
        </form>
      </div>
    </section>
  );
};

export default CheckoutPage;
