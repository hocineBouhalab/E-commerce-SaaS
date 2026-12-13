import { IProduct, short } from "./IProduct";
import { OrderMethod } from "./IProduct";

enum currency {
    DZD = "DZD",
    USD = "USD",
    EUR = "EUR",
}

export interface StoreSettings {
    name: string;
    slug: string;
    tagline: string;
    description: string;
    currency: currency;
    settings: {
        branding: {
            logo?: string;
            coverImage?: string;
            showTestimonials: boolean;
            showFaqs: boolean;
            showStatistics: boolean;
        };
        contactInfo: {
            whatsappNumber?: string;
            instagramProfile?: string;
            facebookProfile?: string;
            storeAddress?: string;
            phoneNumber?: string;
            email?: string;
            workingHours?: string;
        };
    };
    shippingNote: string;
    faqs: short[];
    products: IProduct[];
    orderMethod: OrderMethod[];
    googleMapsLink: string;
    isActive: boolean;
};     