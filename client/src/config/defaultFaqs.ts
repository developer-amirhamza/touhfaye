import type { FaqItem } from "@/app/(main)/components/UI/FaqAccordion";

// Built-in answers to the questions customers ask most (from the website
// audit, section 7). Shown on the FAQ page and the home page whenever the
// admin panel has no FAQs of its own; once admin FAQs exist they replace
// these. `questionBn`/`answerBn` are converted to the regional dialects on
// display like any admin content. Keep delivery/payment facts in step with
// config/contact.ts.
export const DEFAULT_FAQS: FaqItem[] = [
    {
        id: "default-how-to-order",
        category: null,
        question: "How do I place an order?",
        questionBn: "কীভাবে অর্ডার করব?",
        answer: "Choose a product on the website and tap \"Order now\", or simply message us on Messenger or WhatsApp with what you'd like.",
        answerBn: "ওয়েবসাইটে প্রোডাক্ট বেছে \"এখনই অর্ডার করুন\" চাপুন, অথবা মেসেঞ্জার বা হোয়াটসঅ্যাপে আমাদের মেসেজ দিন।",
    },
    {
        id: "default-delivery",
        category: null,
        question: "How much is delivery and how long does it take?",
        questionBn: "ডেলিভারি চার্জ কত, কতদিন লাগে?",
        answer: "Inside Dhaka ৳70 (1–2 working days); outside Dhaka ৳130 (2–4 working days). Orders of ৳3000 or more ship free anywhere in Bangladesh.",
        answerBn: "ঢাকার ভেতরে ৳৭০ (১–২ কর্মদিবস), ঢাকার বাইরে ৳১৩০ (২–৪ কর্মদিবস)। ৳৩০০০ বা তার বেশি অর্ডারে সারা দেশে ডেলিভারি ফ্রি।",
    },
    {
        id: "default-payment",
        category: null,
        question: "How do I pay?",
        questionBn: "পেমেন্ট কীভাবে করব?",
        answer: "Cash on delivery — pay the courier when your parcel arrives. No advance payment needed.",
        answerBn: "ক্যাশ অন ডেলিভারি — পার্সেল হাতে পেয়ে কুরিয়ারকে টাকা দিন। আগে কোনো পেমেন্ট লাগবে না।",
    },
    {
        id: "default-gift-wrap",
        category: null,
        question: "Is gift wrapping free?",
        questionBn: "গিফট র‍্যাপ কি ফ্রি?",
        answer: "Yes — every order is gift-wrapped free with a handwritten card. Write your card message in the note box at checkout.",
        answerBn: "হ্যাঁ, প্রতিটি অর্ডারে ফ্রি গিফট র‍্যাপ ও হাতে লেখা কার্ড থাকে। চেকআউটে কার্ডের বার্তা লিখে দিন।",
    },
    {
        id: "default-send-to-recipient",
        category: null,
        question: "Can you send it straight to the person I'm gifting?",
        questionBn: "সরাসরি প্রাপকের ঠিকানায় পাঠানো যাবে?",
        answer: "Yes. Enter the recipient's name and address at checkout. If you like, we'll send it without a slip showing the price — just mention it in the note.",
        answerBn: "হ্যাঁ, চেকআউটে প্রাপকের নাম-ঠিকানা দিন। চাইলে দাম লেখা স্লিপ ছাড়াই পাঠাই — নোটে জানিয়ে দিন।",
    },
    {
        id: "default-burn-time",
        category: null,
        question: "How long does a candle burn?",
        questionBn: "মোমবাতি কতক্ষণ জ্বলে?",
        answer: "It depends on the size of the candle. Check the product page, or ask us on Messenger and we'll tell you for the one you're looking at.",
        answerBn: "মোমবাতির আকারভেদে দহন সময় আলাদা। প্রোডাক্ট পেজে দেখুন, অথবা মেসেঞ্জারে জিজ্ঞেস করুন — আমরা জানিয়ে দেব।",
    },
    {
        id: "default-damaged",
        category: null,
        question: "What if my item arrives broken or wrong?",
        questionBn: "ভাঙা বা ভুল পণ্য পেলে কী করব?",
        answer: "Send us a photo or video on Messenger within 24 hours of receiving it and we'll replace it.",
        answerBn: "হাতে পাওয়ার ২৪ ঘণ্টার মধ্যে ছবি বা ভিডিও মেসেঞ্জারে পাঠান, আমরা বদলে দেব।",
    },
    {
        id: "default-bulk",
        category: null,
        question: "Can I order in bulk for a corporate event or wedding?",
        questionBn: "কর্পোরেট বা বিয়ের জন্য বেশি পরিমাণে নেওয়া যাবে?",
        answer: "Yes — 20 pieces or more, with your logo on the card or box. Allow 7–10 days. Fill in the form on our corporate gifting page.",
        answerBn: "হ্যাঁ, ২০ বা তার বেশি পিস, কার্ড বা বক্সে আপনার লোগোসহ। ৭–১০ দিন সময় লাগে। কর্পোরেট গিফটিং পেজে ফর্মটি পূরণ করুন।",
    },
];
