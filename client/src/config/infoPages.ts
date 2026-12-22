// Copy for the static information pages (about, delivery, refunds, privacy,
// terms, corporate). Each text has an English field and a `…Bn` twin; the
// page renders them through `localized()`, so every non-English language
// shows the Bangla (converted to the regional dialect where one is chosen).
//
// The policy texts are plain-language starting points written for a small
// cash-on-delivery gift shop. Have them checked before relying on them.
// Delivery charges/times must match config/contact.ts and the server.

export interface InfoSection {
    heading?: string;
    headingBn?: string;
    paragraphs: string[];
    paragraphsBn: string[];
}

export interface InfoPage {
    title: string;
    titleBn: string;
    intro: string;
    introBn: string;
    // Bangla, for search results and link previews.
    metaDescription: string;
    sections: InfoSection[];
    updated?: string; // shown as "last updated" on policy pages
}

export type InfoPageSlug = "about" | "delivery" | "refund-policy" | "privacy-policy" | "terms" | "corporate";

export const INFO_PAGES: Record<InfoPageSlug, InfoPage> = {
    about: {
        title: "About Touhfaye",
        titleBn: "আমাদের সম্পর্কে",
        intro: "Touhfaye began with a small wish: that a gift should be more than a thing — it should be a feeling worth remembering.",
        introBn: "তোহফায়ে শুরু হয়েছিল একটা ছোট ইচ্ছা থেকে: উপহার যেন শুধু একটা জিনিস না হয়, হয় মনে রাখার মতো একটা অনুভূতি।",
        metaDescription: "তোহফায়ে — ঢাকার মিরপুর থেকে সুগন্ধি মোমবাতি আর গিফট সেট, যত্ন করে মুড়িয়ে সারা বাংলাদেশে পৌঁছে দিই।",
        sections: [
            {
                heading: "Our story",
                headingBn: "আমাদের গল্প",
                paragraphs: [
                    "From Mirpur, Dhaka, we send scented candles and gift sets to every corner of the country, mostly to people who found us on Facebook.",
                    "We pack every order by hand, and each one goes out with free gift wrap and a handwritten card.",
                ],
                paragraphsBn: [
                    "ঢাকার মিরপুর থেকে আমরা সুগন্ধি মোমবাতি আর গিফট সেট পৌঁছে দিচ্ছি দেশের নানা প্রান্তে — আমাদের বেশিরভাগ ক্রেতা আমাদের খুঁজে পেয়েছেন ফেসবুকে।",
                    "প্রতিটি অর্ডার আমরা নিজ হাতে প্যাক করি, সাথে থাকে ফ্রি গিফট র‍্যাপ আর হাতে লেখা কার্ড।",
                ],
            },
            {
                heading: "Online only",
                headingBn: "শুধু অনলাইনে",
                paragraphs: [
                    "We have no showroom. That keeps our costs low, so we can offer better quality for the price. Message us on Messenger or WhatsApp for anything you need.",
                ],
                paragraphsBn: [
                    "আমাদের কোনো শোরুম নেই, তাই খরচ কম রেখে ভালো মানের পণ্য দিতে পারি। যেকোনো প্রয়োজনে মেসেঞ্জার বা হোয়াটসঅ্যাপে মেসেজ দিন।",
                ],
            },
        ],
    },

    delivery: {
        title: "Delivery information",
        titleBn: "ডেলিভারি তথ্য",
        intro: "We deliver anywhere in Bangladesh through courier, and you pay when the parcel reaches you.",
        introBn: "আমরা কুরিয়ারের মাধ্যমে বাংলাদেশের যেকোনো জায়গায় ডেলিভারি দিই, আর পার্সেল হাতে পেয়ে টাকা দেন।",
        metaDescription: "ডেলিভারি চার্জ: ঢাকার ভেতরে ৳৭০ (১–২ দিন), ঢাকার বাইরে ৳১৩০ (২–৪ দিন)। ৳৩০০০+ অর্ডারে ফ্রি ডেলিভারি। ক্যাশ অন ডেলিভারি।",
        sections: [
            {
                heading: "Charges and timing",
                headingBn: "চার্জ ও সময়",
                paragraphs: [
                    "Inside Dhaka: ৳70, usually 1–2 working days.",
                    "Outside Dhaka: ৳130, usually 2–4 working days.",
                    "Orders of ৳3000 or more: delivery is free anywhere in Bangladesh.",
                ],
                paragraphsBn: [
                    "ঢাকার ভেতরে: ৳৭০, সাধারণত ১–২ কর্মদিবস।",
                    "ঢাকার বাইরে: ৳১৩০, সাধারণত ২–৪ কর্মদিবস।",
                    "৳৩০০০ বা তার বেশি অর্ডারে: সারা দেশে ডেলিভারি ফ্রি।",
                ],
            },
            {
                heading: "How it works",
                headingBn: "কীভাবে হয়",
                paragraphs: [
                    "After you order, we call you to confirm. Then we wrap the order and hand it to the courier.",
                    "Once it is on its way we let you know, and you pay the courier in cash when it arrives. If you have an account, you can also follow the order under \"My orders\".",
                    "Delivery can take longer during Eid, hartals or bad weather; we will tell you if there is a delay.",
                ],
                paragraphsBn: [
                    "অর্ডার করার পর আমরা ফোন করে কনফার্ম করি, তারপর গিফট-র‍্যাপ করে কুরিয়ারে দিই।",
                    "পার্সেল রওনা হলে আপনাকে জানিয়ে দিই; হাতে পেয়ে কুরিয়ারকে নগদ টাকা দেন। অ্যাকাউন্ট থাকলে \"আমার অর্ডার\" পেজেও অর্ডারের অবস্থা দেখতে পাবেন।",
                    "ঈদ, হরতাল বা খারাপ আবহাওয়ায় একটু দেরি হতে পারে; দেরি হলে আমরা জানিয়ে দেব।",
                ],
            },
            {
                heading: "Sending a gift",
                headingBn: "উপহার পাঠানো",
                paragraphs: [
                    "You can send the order straight to the person you are gifting — enter their name and address at checkout, and tell us in the note if the slip should not show the price.",
                ],
                paragraphsBn: [
                    "উপহার সরাসরি প্রাপকের ঠিকানায় পাঠাতে পারেন — চেকআউটে প্রাপকের নাম-ঠিকানা দিন, আর দাম লেখা স্লিপ না চাইলে নোটে জানিয়ে দিন।",
                ],
            },
        ],
    },

    "refund-policy": {
        title: "Returns and refunds",
        titleBn: "রিটার্ন ও রিফান্ড",
        intro: "We want every gift to arrive just right. If something is wrong, tell us and we will make it right.",
        introBn: "আমরা চাই প্রতিটি উপহার ঠিকঠাক পৌঁছাক। কোনো সমস্যা হলে জানান, আমরা সমাধান করব।",
        metaDescription: "তোহফায়ের রিটার্ন ও রিফান্ড নীতি: ভাঙা বা ভুল পণ্য ২৪ ঘণ্টার মধ্যে জানালে বদলে দিই; অব্যবহৃত পণ্য ৭ দিনের মধ্যে ফেরত।",
        updated: "2026-12-22",
        sections: [
            {
                heading: "Broken, damaged or wrong item",
                headingBn: "ভাঙা, ক্ষতিগ্রস্ত বা ভুল পণ্য",
                paragraphs: [
                    "Send a photo or video of the parcel and the item on Messenger or WhatsApp within 24 hours of receiving it.",
                    "We will send a replacement at no cost to you, or refund you if the item is out of stock.",
                ],
                paragraphsBn: [
                    "পণ্য হাতে পাওয়ার ২৪ ঘণ্টার মধ্যে পার্সেল ও পণ্যের ছবি বা ভিডিও মেসেঞ্জার বা হোয়াটসঅ্যাপে পাঠান।",
                    "আমরা বিনা খরচে বদলে দেব; পণ্যটি স্টকে না থাকলে টাকা ফেরত দেব।",
                ],
            },
            {
                heading: "Changed your mind",
                headingBn: "মত বদলালে",
                paragraphs: [
                    "Unused items in their original packaging can be returned within 7 days of delivery. Candles that have been lit cannot be returned.",
                    "For change-of-mind returns, the delivery charges are paid by the customer.",
                ],
                paragraphsBn: [
                    "অব্যবহৃত পণ্য মূল প্যাকেটসহ ডেলিভারির ৭ দিনের মধ্যে ফেরত দেওয়া যাবে। জ্বালানো মোমবাতি ফেরত নেওয়া যাবে না।",
                    "মত বদলের কারণে ফেরত দিলে ডেলিভারি চার্জ ক্রেতাকে দিতে হবে।",
                ],
            },
            {
                heading: "Refunds",
                headingBn: "টাকা ফেরত",
                paragraphs: [
                    "Once we receive the returned item, we refund by bKash, Nagad or bank transfer within 3–5 working days.",
                ],
                paragraphsBn: [
                    "ফেরত পণ্য হাতে পাওয়ার পর ৩–৫ কর্মদিবসের মধ্যে বিকাশ, নগদ বা ব্যাংকে টাকা ফেরত দিই।",
                ],
            },
        ],
    },

    "privacy-policy": {
        title: "Privacy policy",
        titleBn: "প্রাইভেসি পলিসি",
        intro: "This page explains what information we collect when you order from Touhfaye and how we use it.",
        introBn: "তোহফায়ে থেকে অর্ডার করলে আমরা কী তথ্য নিই আর কীভাবে ব্যবহার করি, এই পেজে তা বলা আছে।",
        metaDescription: "তোহফায়ে কী তথ্য সংগ্রহ করে, কীভাবে ব্যবহার করে, আর কখনো বিক্রি করে না — প্রাইভেসি পলিসি।",
        updated: "2026-12-22",
        sections: [
            {
                heading: "What we collect",
                headingBn: "আমরা কী তথ্য নিই",
                paragraphs: [
                    "Your name, mobile number and delivery address; your email if you give it; what you ordered; and any message you write for the gift card.",
                ],
                paragraphsBn: [
                    "আপনার নাম, মোবাইল নম্বর ও ডেলিভারির ঠিকানা; দিলে ইমেইল; কী অর্ডার করেছেন; আর গিফট কার্ডের জন্য লেখা বার্তা।",
                ],
            },
            {
                heading: "How we use it",
                headingBn: "কীভাবে ব্যবহার করি",
                paragraphs: [
                    "To confirm your order by phone, deliver it, send you a receipt, and answer your questions. We share your name, phone and address only with the courier delivering your parcel.",
                ],
                paragraphsBn: [
                    "অর্ডার ফোনে কনফার্ম করতে, ডেলিভারি দিতে, রসিদ পাঠাতে আর আপনার প্রশ্নের উত্তর দিতে। আপনার নাম, ফোন ও ঠিকানা শুধু পার্সেল পৌঁছে দেওয়া কুরিয়ারের সাথে শেয়ার করি।",
                ],
            },
            {
                heading: "Cookies, Meta Pixel and analytics",
                headingBn: "কুকি, মেটা পিক্সেল ও অ্যানালিটিক্স",
                paragraphs: [
                    "The website uses cookies to keep your bag and language choice. We also use Meta Pixel (Facebook/Instagram) and Google Analytics to understand which pages and ads help people find us. These tools receive information such as the pages you view and whether you placed an order.",
                ],
                paragraphsBn: [
                    "ব্যাগ ও ভাষার পছন্দ মনে রাখতে ওয়েবসাইট কুকি ব্যবহার করে। কোন পেজ ও বিজ্ঞাপন মানুষকে আমাদের খুঁজে পেতে সাহায্য করে তা বুঝতে আমরা মেটা পিক্সেল (ফেসবুক/ইনস্টাগ্রাম) ও গুগল অ্যানালিটিক্স ব্যবহার করি। এগুলো আপনি কোন পেজ দেখেছেন বা অর্ডার করেছেন কি না, এমন তথ্য পায়।",
                ],
            },
            {
                heading: "We never sell your information",
                headingBn: "আমরা কখনো আপনার তথ্য বিক্রি করি না",
                paragraphs: [
                    "We do not sell or rent your information to anyone. To see, correct or delete what we hold about you, message us on Messenger or WhatsApp, or email touhfaye@gmail.com.",
                ],
                paragraphsBn: [
                    "আমরা কারও কাছে আপনার তথ্য বিক্রি বা ভাড়া দিই না। আপনার কোন তথ্য আমাদের কাছে আছে তা দেখতে, ঠিক করতে বা মুছে ফেলতে মেসেঞ্জার বা হোয়াটসঅ্যাপে মেসেজ দিন, অথবা touhfaye@gmail.com-এ ইমেইল করুন।",
                ],
            },
        ],
    },

    terms: {
        title: "Terms and conditions",
        titleBn: "শর্তাবলি",
        intro: "By ordering from Touhfaye you agree to these terms.",
        introBn: "তোহফায়ে থেকে অর্ডার করলে আপনি নিচের শর্তগুলো মেনে নিচ্ছেন।",
        metaDescription: "তোহফায়ে থেকে অর্ডারের শর্তাবলি: অর্ডার কনফার্মেশন, দাম, পেমেন্ট ও বাতিল।",
        updated: "2026-12-22",
        sections: [
            {
                heading: "Order confirmation",
                headingBn: "অর্ডার কনফার্মেশন",
                paragraphs: [
                    "An order is confirmed only after we call you. If we cannot reach you after a few tries, we may cancel the order.",
                ],
                paragraphsBn: [
                    "আমরা ফোন করে কনফার্ম করার পরই অর্ডার নিশ্চিত হয়। কয়েকবার চেষ্টা করেও যোগাযোগ করতে না পারলে অর্ডারটি বাতিল হতে পারে।",
                ],
            },
            {
                heading: "Prices",
                headingBn: "দাম",
                paragraphs: [
                    "Prices are in Bangladeshi taka and may change without notice. The price shown when you place an order is the price you pay for that order.",
                ],
                paragraphsBn: [
                    "সব দাম বাংলাদেশি টাকায়, এবং আগে না জানিয়ে বদলাতে পারে। অর্ডার করার সময় যে দাম দেখানো হয়েছে, সেই অর্ডারে সেটাই দিতে হবে।",
                ],
            },
            {
                heading: "Payment",
                headingBn: "পেমেন্ট",
                paragraphs: [
                    "Regular orders are cash on delivery, with no advance payment. Custom, bulk or corporate orders may need an advance, which we agree with you before starting.",
                ],
                paragraphsBn: [
                    "সাধারণ অর্ডারে ক্যাশ অন ডেলিভারি, কোনো অগ্রিম লাগে না। কাস্টম, বেশি পরিমাণ বা কর্পোরেট অর্ডারে অগ্রিম লাগতে পারে — কাজ শুরুর আগে আপনার সাথে কথা বলে ঠিক করি।",
                ],
            },
            {
                heading: "Cancellation",
                headingBn: "অর্ডার বাতিল",
                paragraphs: [
                    "You can cancel free of charge before the order is handed to the courier. If an order is refused at the door without a valid reason, we may ask for the delivery charge before accepting future orders.",
                ],
                paragraphsBn: [
                    "কুরিয়ারে দেওয়ার আগে বিনা খরচে অর্ডার বাতিল করতে পারেন। কোনো কারণ ছাড়া দরজায় পার্সেল ফিরিয়ে দিলে, পরের অর্ডারের আগে ডেলিভারি চার্জ অগ্রিম চাইতে পারি।",
                ],
            },
            {
                heading: "Product photos",
                headingBn: "পণ্যের ছবি",
                paragraphs: [
                    "Candles and wrapping are put together by hand, so colours and details can differ slightly from the photos.",
                ],
                paragraphsBn: [
                    "মোমবাতি ও মোড়ক হাতে সাজানো হয়, তাই রং ও খুঁটিনাটি ছবির থেকে সামান্য আলাদা হতে পারে।",
                ],
            },
        ],
    },

    corporate: {
        title: "Corporate and bulk gifting",
        titleBn: "কর্পোরেট ও বাল্ক গিফটিং",
        intro: "Gifts for your team, clients, wedding or event — scented candles and gift sets, wrapped with your logo.",
        introBn: "আপনার টিম, ক্লায়েন্ট, বিয়ে বা অনুষ্ঠানের জন্য উপহার — সুগন্ধি মোমবাতি আর গিফট সেট, আপনার লোগোসহ মোড়ানো।",
        metaDescription: "কর্পোরেট ও বিয়ের উপহার: ২০+ পিস, লোগোসহ কার্ড বা বক্স, আগে নমুনা, ৭–১০ দিনে ডেলিভারি। তোহফায়েতে রিকোয়েস্ট পাঠান।",
        sections: [
            {
                heading: "How it works",
                headingBn: "কীভাবে হয়",
                paragraphs: [
                    "Minimum 20 pieces.",
                    "Your logo or message on the card or box.",
                    "We send a wrapped sample for your approval before the full order.",
                    "Delivery in 7–10 days after the sample is approved.",
                ],
                paragraphsBn: [
                    "সর্বনিম্ন ২০ পিস।",
                    "কার্ড বা বক্সে আপনার লোগো বা বার্তা।",
                    "পুরো অর্ডারের আগে অনুমোদনের জন্য একটি মোড়ানো নমুনা পাঠাই।",
                    "নমুনা অনুমোদনের পর ৭–১০ দিনে ডেলিভারি।",
                ],
            },
        ],
    },
};
