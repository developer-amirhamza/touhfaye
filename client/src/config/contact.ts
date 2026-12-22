// The shop's contact details and delivery terms — one place for the footer,
// contact page, product page, cart and checkout.
export const SHOP_PHONE_DISPLAY = "+880 1613-696715";
export const SHOP_PHONE_TEL = "+8801613696715";
// wa.me wants the number in international format without "+" or spaces.
export const SHOP_WHATSAPP = "8801613696715";
export const SHOP_WHATSAPP_URL = `https://wa.me/${SHOP_WHATSAPP}`;
export const SHOP_EMAIL = "touhfaye@gmail.com";
export const SHOP_FACEBOOK_URL = "https://www.facebook.com/touhfaye";
export const SHOP_INSTAGRAM_URL = "https://www.instagram.com/touhfaye";
// Messenger opens the Facebook page's inbox: m.me/<page username>.
export const SHOP_MESSENGER_URL = "https://m.me/touhfaye";

// Delivery terms — keep in sync with server/src/controllers/order.controllers.ts,
// which computes the charge actually billed.
export const FREE_DELIVERY_THRESHOLD = 3000;
export const DELIVERY_COST_DHAKA = 70;
export const DELIVERY_COST_OUTSIDE = 130;

// bKash / Nagad "Send Money" details shown at checkout. Leave the number
// empty to hide the bKash/Nagad options (cash on delivery only).
export const MFS_NUMBER = "";
export const MFS_ACCOUNT_TYPE: "Personal" | "Merchant" = "Personal";
