"use client";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchMyOrders } from "@/redux/slices/orderSlice";
import { DisplayPriceInBdt } from "@/utils/DisplayPriceInBdt";
import { translatedOrderStatusLabel } from "@/app/common/orderStatus";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Loader from "@/app/(main)/components/UI/Loader";
import { useTranslation } from "@/i18n/useTranslation";

const statusStyle = (status: string) => {
    if (status === "Delivered") return "bg-secondary-light text-secondary";
    if (status === "Cancelled") return "bg-red-100 text-red-700";
    return "bg-primary text-accent";
};

const MyOrdersPage = () => {
    const { t, formatDate, localized } = useTranslation();
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { orders, myOrdersStatus, myOrdersError } = useSelector((state: RootState) => state.orderSlice);
    const { user, status: authStatus } = useSelector((state: RootState) => state.userSlice);
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

    useEffect(() => {
        if (authStatus === "succeeded" && !user) {
            router.push("/signin?redirect=/orders");
        }
    }, [authStatus, user, router]);

    useEffect(() => {
        if (user && myOrdersStatus === "idle") {
            dispatch(fetchMyOrders());
        }
    }, [user, myOrdersStatus, dispatch]);

    const toggleOrderDetails = (orderId: string) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };

    if (myOrdersStatus === "loading" || myOrdersStatus === "idle") {
        return (
            <div className="bg-background flex justify-center items-center min-h-[60vh]">
                <Loader />
            </div>
        );
    }

    if (myOrdersError) {
        return (
            <div className="bg-background text-center py-24">
                <p className="text-red-600 font-light">{t('orders.failedToLoad')} {myOrdersError}</p>
                <button
                    onClick={() => dispatch(fetchMyOrders())}
                    className="mt-4 bg-secondary hover:bg-secondary-hover text-background px-6 py-3 text-[11px] tracking-[.18em] transition-colors"
                >
                    {t('orders.tryAgain')}
                </button>
            </div>
        );
    }

    if (!orders || orders.length === 0) {
        return (
            <div className="bg-background text-center py-24">
                <p className="text-foreground font-light">{t('orders.noOrdersYet')}</p>
                <a href="/products" className="text-secondary font-medium underline mt-2 inline-block">{t('orders.startShopping')}</a>
            </div>
        );
    }

    return (
        <div className="bg-background min-h-screen py-10">
            <div className="container mx-auto px-6">
                <h1 className="font-secondary text-4xl text-title mb-8">{t('orders.yourOrders')}</h1>
                <div className="flex flex-col gap-4">
                    {orders.map((order: any) => (
                        <div key={order.id} className="border border-primary-hover bg-white overflow-hidden">
                            <div
                                className="p-5 bg-primary cursor-pointer hover:bg-primary-hover transition-colors flex flex-wrap items-center justify-between gap-3"
                                onClick={() => toggleOrderDetails(order.id)}
                            >
                                <div>
                                    <p className="font-secondary text-lg text-title">{order.orderNumber}</p>
                                    <p className="text-[12.5px] text-accent font-light mt-0.5">
                                        {formatDate(order.createdAt, { time: true })}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-title font-medium">{DisplayPriceInBdt(order.total)}</p>
                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full inline-block mt-1 ${statusStyle(order.orderStatus)}`}>
                                        {translatedOrderStatusLabel(order.orderStatus, t)}
                                    </span>
                                </div>
                            </div>

                            {expandedOrder === order.id && (
                                <div className="p-5 border-t border-primary-hover">
                                    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-[11px] tracking-[.18em] text-accent mb-2">{t('orders.delivery')}</h3>
                                            <p className="text-sm text-paragraph font-light">{order.email} · {order.phone}</p>
                                            <p className="text-sm text-paragraph font-light">{order.shippingAddress}</p>
                                        </div>
                                        <Link
                                            href={`/order/my-orders/${order.orderNumber}`}
                                            onClick={(e) => e.stopPropagation()}
                                            className="bg-secondary hover:bg-secondary-hover text-background px-5 py-2.5 text-[11px] tracking-[.18em] transition-colors shrink-0"
                                        >
                                            {t('orders.trackOrder')}
                                        </Link>
                                    </div>
                                    <div>
                                        <h3 className="text-[11px] tracking-[.18em] text-accent mb-3">{t('orders.itemsHeading')}</h3>
                                        <div className="flex flex-col gap-3">
                                            {order.items.map((item: any) => {
                                                const options = [item.swatchLabel, item.variantLabel].filter(Boolean).join(" · ");
                                                return (
                                                    <div key={item.id} className="flex gap-3 border-b border-primary-hover pb-3 last:border-0">
                                                        {item.productImage && (
                                                            <img
                                                                src={item.productImage}
                                                                alt={localized(item, 'productName')}
                                                                className="w-16 h-16 object-cover flex-none bg-primary"
                                                            />
                                                        )}
                                                        <div className="flex-1">
                                                            <p className="text-[14px] text-title">{localized(item, 'productName')}</p>
                                                            {options && (
                                                                <p className="text-[12px] text-accent font-light mt-0.5">{options}</p>
                                                            )}
                                                            <p className="text-[12.5px] text-foreground font-light mt-1">
                                                                {t('orders.qty')} {item.quantity} × {DisplayPriceInBdt(item.price)}
                                                            </p>
                                                        </div>
                                                        <p className="text-[14px] text-title whitespace-nowrap">{DisplayPriceInBdt(item.total)}</p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div className="mt-5 pt-4 border-t border-primary-hover flex flex-col items-end gap-1">
                                        <p className="text-[13px] text-foreground font-light">{t('orders.subtotalLine')} {DisplayPriceInBdt(order.subtotal)}</p>
                                        <p className="font-secondary text-xl text-title">{t('orders.totalLine')} {DisplayPriceInBdt(order.total)}</p>
                                        <p className="text-[12px] text-accent font-light">{t('orders.paymentLine')} {order.paymentMethod} · {t('orders.statusLine')} {order.paymentStatus}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MyOrdersPage;
