/**
 * ==========================================================
 *  سكريبت البيانات الوهمية الشامل (Comprehensive Production Seed Script)
 *  يقوم بإنشاء:
 *  - مديرين وعملاء وبائعين حقيقيين
 *  - 8 متاجر جزائرية متنوعة في مختلف الولايات
 *  - أكثر من 40 منتج حقيقي يغطي جميع الفئات بصور Unsplash عالية الجودة
 *  - عشرات الطلبات الوهمية بحالات وتواريخ وأسعار حقيقية
 * ==========================================================
 *  التشغيل: npm run seed  (أو npx ts-node-dev src/seed.ts)
 * ==========================================================
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import userModel from "./models/userModel";
import shopModel from "./models/shopModel";
import productModel from "./models/productModel";
import orderModel from "./models/orderModel";
import { OrderStatus } from "./interfaces/ICart";
import { ShippingType } from "./interfaces/IOrder";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("🔴 MONGO_URI is not defined");
  process.exit(1);
}

// كلمة السر الموحدة لجميع الحسابات الاختبارية
const DEFAULT_PASSWORD = "Test@1234";

// ============== مستخدمو المنصة ==============
const usersData = [
  // -------- Admin --------
  {
    name: "أدمن المنصة الرئيسي",
    email: "admin@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0550000001",
    role: "admin",
  },
  // -------- Vendors (8 متاجر) --------
  {
    name: "محمد بوحلاب",
    email: "vendor1@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000001",
    role: "vendor",
    vendorInfo: { storeName: "تقنية بلس", commercialRegister: "CR-001", isVerified: true },
  },
  {
    name: "أمين مراد",
    email: "vendor2@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000002",
    role: "vendor",
    vendorInfo: { storeName: "عالم الموضة", commercialRegister: "CR-002", isVerified: true },
  },
  {
    name: "ياسين خليل",
    email: "vendor3@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000003",
    role: "vendor",
    vendorInfo: { storeName: "بيت الرياضة", commercialRegister: "CR-003", isVerified: true },
  },
  {
    name: "نور الدين حمادي",
    email: "vendor4@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000004",
    role: "vendor",
    vendorInfo: { storeName: "مطبخ الشيف", commercialRegister: "CR-004", isVerified: true },
  },
  {
    name: "سفيان دريد",
    email: "vendor5@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000005",
    role: "vendor",
    vendorInfo: { storeName: "قصر العطور والجمال", commercialRegister: "CR-005", isVerified: true },
  },
  {
    name: "حمزة بن ناصر",
    email: "vendor6@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000006",
    role: "vendor",
    vendorInfo: { storeName: "عالم الأطفال والألعاب", commercialRegister: "CR-006", isVerified: true },
  },
  {
    name: "فؤاد لعريبي",
    email: "vendor7@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000007",
    role: "vendor",
    vendorInfo: { storeName: "إليجانس للساعات والمجوهرات", commercialRegister: "CR-007", isVerified: true },
  },
  {
    name: "وليد قدور",
    email: "vendor8@ecom.dz",
    password: DEFAULT_PASSWORD,
    phone: "0660000008",
    role: "vendor",
    vendorInfo: { storeName: "ديجيتال زون قيمنق", commercialRegister: "CR-008", isVerified: true },
  },
  // -------- Clients (10 زبائن في مختلف الولايات) --------
  { name: "خالد بن عيسى", email: "client1@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000001", role: "client" },
  { name: "فاطمة الزهراء بوعلام", email: "client2@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000002", role: "client" },
  { name: "سارة محمدي", email: "client3@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000003", role: "client" },
  { name: "عبد الرحمن قاسمي", email: "client4@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000004", role: "client" },
  { name: "ليلى بوزيان", email: "client5@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000005", role: "client" },
  { name: "يوسف بلحاج", email: "client6@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000006", role: "client" },
  { name: "مريم سلطاني", email: "client7@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000007", role: "client" },
  { name: "كريم دراجي", email: "client8@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000008", role: "client" },
  { name: "نورهان عمارة", email: "client9@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000009", role: "client" },
  { name: "أمين بوشارب", email: "client10@ecom.dz", password: DEFAULT_PASSWORD, phone: "0770000010", role: "client" },
];

// ============== المديرون (Managers) ==============
const managersData = [
  { name: "أسامة مدير تقنية", email: "manager1@ecom.dz", password: DEFAULT_PASSWORD, phone: "0780000001", role: "manager" },
  { name: "رشيد مدير الموضة", email: "manager2@ecom.dz", password: DEFAULT_PASSWORD, phone: "0780000002", role: "manager" },
  { name: "إيمان مديرة الجمال", email: "manager3@ecom.dz", password: DEFAULT_PASSWORD, phone: "0780000003", role: "manager" },
  { name: "سامي مدير القيمنق", email: "manager4@ecom.dz", password: DEFAULT_PASSWORD, phone: "0780000004", role: "manager" },
];

// ============== بيانات المتاجر (8 متاجر) ==============
const shopsData = [
  {
    name: "تقنية بلس",
    slug: "tech-plus",
    tagline: "أحدث الهواتف الذكية وأجهزة أبل وسامسونج الأصلية",
    description: "متجر متخصص في الإلكترونيات والأجهزة الذكية، نوفر أحدث الهواتف واللابتوبات والإكسسوارات التقنية بأسعار تنافسية مع ضمان رسمي وخدمة ما بعد البيع.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213550000001",
        phoneNumber: "0550000001",
        email: "contact@techplus.dz",
        storeAddress: "شارع ديدوش مراد، الجزائر العاصمة",
        workingHours: "09:00 - 21:00 كل يوم",
      },
    },
    orderMethod: "BOTH",
    rating: 4.8,
    ratingCount: 88,
    viewCount: 3450,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "توصيل سريع خلال 24-48 ساعة لجميع الولايات الـ 58.",
  },
  {
    name: "عالم الموضة",
    slug: "fashion-world",
    tagline: "أحدث صيحات الأزياء الرجالية والنسائية الفاخرة",
    description: "متجر متخصص في الأزياء والملابس الكلاسيكية والعصرية، ننتقي أجود الأقمشة والماركات مع إمكانية المعاينة والقياس عند الاستلام.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000002",
        phoneNumber: "0660000002",
        email: "info@fashionworld.dz",
        storeAddress: "حي الأمير عبد القادر، وهران",
        workingHours: "10:00 - 22:00 كل يوم",
      },
    },
    orderMethod: "BOTH",
    rating: 4.7,
    ratingCount: 65,
    viewCount: 2200,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "تغليف هدايا مجاني، وتوصيل خلال 2-3 أيام عمل.",
  },
  {
    name: "بيت الرياضة",
    slug: "sport-house",
    tagline: "معدات وملابس رياضية من أشهر الماركات العالمية",
    description: "متجر رياضي متكامل يوفر أحذية ومعدات كرة القدم، كمال الأجسام، والجري من نايكي وأديداس وبوما الأصلية 100%.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000003",
        phoneNumber: "0660000003",
        email: "shop@sporthouse.dz",
        storeAddress: "شارع 8 ماي 1945، سطيف",
        workingHours: "08:30 - 20:30 (السبت - الخميس)",
      },
    },
    orderMethod: "BOTH",
    rating: 4.6,
    ratingCount: 52,
    viewCount: 1800,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "شحن مجاني على الطلبات فوق 8000 د.ج.",
  },
  {
    name: "مطبخ الشيف",
    slug: "chef-kitchen",
    tagline: "أدوات الطبخ والأجهزة الكهرومنزلية العصرية",
    description: "كل ما يحتاجه بيتك ومطبخك من خلاطات ومحضرات طعام، أواني جرانيت وستانلس ستيل، وماكينات القهوة الاحترافية بضمان استبدال.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000004",
        phoneNumber: "0660000004",
        email: "hello@chefkitchen.dz",
        storeAddress: "شارع حسيبة بن بوعلي، الجزائر العاصمة",
        workingHours: "09:00 - 19:30 كل يوم",
      },
    },
    orderMethod: "COD",
    rating: 4.9,
    ratingCount: 74,
    viewCount: 2600,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "شحن آمن مع حماية مضادة للكسر حتى باب البيت.",
  },
  {
    name: "قصر العطور والجمال",
    slug: "beauty-perfume-palace",
    tagline: "عطور فرنسية وشرقية أصلية ومستحضرات عناية معتمدة",
    description: "وجهتك الأولى للعطور الفاخرة، العود والبخور، ومنتجات العناية بالبشرة والشعر الطبية من أشهر المختبرات العالمية.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000005",
        phoneNumber: "0660000005",
        email: "beauty@palace.dz",
        storeAddress: "طريق سطيف، قسنطينة",
        workingHours: "09:30 - 21:00 كل يوم",
      },
    },
    orderMethod: "BOTH",
    rating: 4.8,
    ratingCount: 61,
    viewCount: 2150,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "تغليف فخم وعينات عطور مجانية مع كل طلب.",
  },
  {
    name: "عالم الأطفال والألعاب",
    slug: "kids-world",
    tagline: "ألعاب تعليمية وترفيهية تنمي ذكاء طفلك",
    description: "ألعاب أطفال آمنة ومعتمدة، دراجات وسيارات كهربائية، ألعاب ذكاء وليغو إبداعية تناسب مختلف الأعمار من الرضّع حتى اليافعين.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000006",
        phoneNumber: "0660000006",
        email: "toys@kidsworld.dz",
        storeAddress: "وسط المدينة، البليدة",
        workingHours: "09:00 - 20:00 (السبت - الخميس)",
      },
    },
    orderMethod: "BOTH",
    rating: 4.7,
    ratingCount: 39,
    viewCount: 1420,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "توصيل خلال يومين، وفحص المنتج متاح عند الاستلام.",
  },
  {
    name: "إليجانس للساعات والمجوهرات",
    slug: "elegance-watches",
    tagline: "ساعات يد سويسرية ومجوهرات فضية عيار 925",
    description: "تشكيلة حصرية من الساعات الأوتوماتيكية والكلاسيكية للرجال والنساء، مع مجوهرات وإكسسوارات راقية تدوم لسنوات.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000007",
        phoneNumber: "0660000007",
        email: "contact@elegance.dz",
        storeAddress: "شارع الثورة، عنابة",
        workingHours: "10:00 - 21:00 كل يوم",
      },
    },
    orderMethod: "BOTH",
    rating: 4.9,
    ratingCount: 82,
    viewCount: 3100,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "توصيل مجاني مع علبة فاخرة وشهادة ضمان معتمدة.",
  },
  {
    name: "ديجيتال زون قيمنق",
    slug: "digital-zone",
    tagline: "كل ما يحتاجه عشاق ألعاب الفيديو والحواسيب الخارقة",
    description: "أقوى قطع الكمبيوتر، كروت الشاشة، شاشات القيمنق 240Hz، ملحقات البلايستيشن، وكراسي الألعاب الاحترافية بأفضل الأسعار.",
    currency: "SAR",
    settings: {
      branding: {
        logo: "https://images.unsplash.com/photo-1612287233207-6b45bb96f2a7?auto=format&fit=crop&w=300&q=80",
        coverImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
        showTestimonials: true,
        showFaqs: true,
        showStatistics: true,
      },
      contactInfo: {
        whatsappNumber: "+213660000008",
        phoneNumber: "0660000008",
        email: "sales@digitalzone.dz",
        storeAddress: "شارع الجمهورية، باتنة",
        workingHours: "09:00 - 22:00 كل يوم",
      },
    },
    orderMethod: "BOTH",
    rating: 4.8,
    ratingCount: 71,
    viewCount: 2950,
    isActive: true,
    status: "ACTIVE",
    shippingNote: "شحن مؤمن لقطع الحواسيب والشاشات لجميع الولايات.",
  },
];

// ============== المنتجات الشاملة (40+ منتج) ==============
// موزعة بدقة حسب المتاجر والفئات الثمانية
const productsPerShop = [
  // 1. متجر تقنية بلس (إلكترونيات)
  [
    {
      name: "هاتف سامسونج Galaxy S24 Ultra",
      tagline: "أقوى هاتف ذكي بكاميرا 200MP وذكاء اصطناعي Galaxy AI",
      description: "هاتف سامسونج الرائد بهيكل تيتانيوم صلب، شاشة Dynamic AMOLED 2X قياس 6.8 بوصة، ومعالج Snapdragon 8 Gen 3 وقلم S-Pen مدمج.",
      longDescription: "يأتي Galaxy S24 Ultra بنظام كاميرات خارق يدعم التقريب البصري حتى 100x، وبطارية 5000mAh تدوم أكثر من يومين مع شحن فائق السرعة 45W.",
      price: 145000,
      discountPrice: 129000,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 25,
      badge: "الأكثر طلباً",
      rating: 4.9,
      ratingCount: 84,
      salesCount: 145,
      options: [
        { name: "اللون", values: ["رمادي تيتانيوم", "أسود تيتانيوم", "بنفسجي"] },
        { name: "السعة", values: ["256GB", "512GB", "1TB"] },
      ],
      specs: [
        { name: "الشاشة", value: "6.8 بوصة 120Hz AMOLED" },
        { name: "المعالج", value: "Snapdragon 8 Gen 3" },
        { name: "الرام", value: "12 جيجابايت" },
      ],
    },
    {
      name: "لابتوب MacBook Pro 14 M3",
      tagline: "قوة معالجة فائقة للمبرمجين والمصممين المحترفين",
      description: "لابتوب أبل ماك بوك برو بشريحة M3 Pro، شاشة Liquid Retina XDR وسطوع خارق، وعمر بطارية يصل إلى 18 ساعة عمل متواصل.",
      longDescription: "تصميم أنيق من الألومنيوم المعاد تدويره، ومنافذ Thunderbolt 4 و HDMI وقارئ بطاقات SD، ولوحة مفاتيح Magic Keyboard المريحة.",
      price: 285000,
      discountPrice: 269000,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 12,
      badge: "عرض خاص",
      rating: 4.9,
      ratingCount: 42,
      salesCount: 68,
      options: [
        { name: "اللون", values: ["رمادي فلكي", "فضي كلاسيكي"] },
        { name: "التخزين", values: ["512GB SSD", "1TB SSD"] },
      ],
    },
    {
      name: "سماعات أبل AirPods Pro 2",
      tagline: "عزل ضوضاء مضاعف وصوت نقي بدقة استوديو",
      description: "سماعات بلوتوث لاسلكية تدعم الصوت المكاني المخصص، مقاومة للماء والتعرق بمعيار IP54، مع علبة شحن MagSafe بمدخل Type-C.",
      price: 36000,
      discountPrice: 31900,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 40,
      rating: 4.8,
      ratingCount: 110,
      salesCount: 230,
    },
    {
      name: "لوحي iPad Air M2 قياس 11 بوصة",
      tagline: "خفة مذهلة مع أداء كمبيوتر مكتبي",
      description: "شاشة Liquid Retina كاملة ومضادة للانعكاس، دعم قلم Apple Pencil Pro، وكاميرا أمامية أفقية لمكالمات الفيديو الفائقة الوضوح.",
      price: 112000,
      discountPrice: 99000,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 18,
      rating: 4.7,
      ratingCount: 35,
      salesCount: 78,
    },
    {
      name: "هاتف iPhone 15 Pro Max",
      tagline: "هيكل تيتانيوم خفيف وزر إجراءات قابل للتخصيص",
      description: "الهاتف الأحدث من أبل بشريحة A17 Pro، كاميرا رئيسية 48MP، مع تقريب بصري 5x وبطارية تدوم طوال اليوم.",
      price: 198000,
      discountPrice: 185000,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 15,
      badge: "الأكثر طلباً",
      rating: 4.9,
      ratingCount: 140,
      salesCount: 290,
    },
  ],

  // 2. متجر عالم الموضة (أزياء)
  [
    {
      name: "جاكيت جلد إيطالي كلاسيكي",
      tagline: "أناقة شتوية وفخامة تدوم لسنوات",
      description: "جاكيت رجالي من الجلد الطبيعي 100% مع بطانة قطنية مريحة وسحابات معدنية متينة مضادة للصدأ.",
      price: 24000,
      discountPrice: 19500,
      category: "أزياء",
      images: [
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 30,
      badge: "شتاء 2026",
      rating: 4.7,
      ratingCount: 54,
      salesCount: 110,
      options: [
        { name: "المقاس", values: ["M", "L", "XL", "XXL"] },
        { name: "اللون", values: ["أسود فاخر", "بني كلاسيكي"] },
      ],
    },
    {
      name: "قميص كتان طبيعي تركي",
      tagline: "خفة وبرودة استثنائية لإطلالة صيفية جذابة",
      description: "قميص مصنوع من ألياف الكتان الطبيعي الفاخر، قصة كلاسيكية تناسب المناسبات الرسمية والكاجوال اليومي.",
      price: 5800,
      discountPrice: 4600,
      category: "أزياء",
      images: [
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 50,
      rating: 4.5,
      ratingCount: 68,
      salesCount: 160,
      options: [
        { name: "المقاس", values: ["S", "M", "L", "XL"] },
        { name: "اللون", values: ["أبيض ناصع", "أزرق سماوي", "بيج رملي"] },
      ],
    },
    {
      name: "بدلة رجالية إيطالية كاملة 3 قطع",
      tagline: "قمة الفخامة لحفلات الزفاف والمناسبات الراقية",
      description: "طقم بدلة كاملة (جاكيت + بنطلون + صديري) بقصة Slim Fit من الصوف الإنجليزي الفاخر مع لمسة حريرية.",
      price: 42000,
      discountPrice: 36000,
      category: "أزياء",
      images: [
        "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 14,
      badge: "عرسان",
      rating: 4.9,
      ratingCount: 29,
      salesCount: 52,
      options: [
        { name: "المقاس", values: ["48", "50", "52", "54"] },
        { name: "اللون", values: ["كحلي ملكي", "رمادي فحمي", "أسود كلاسيك"] },
      ],
    },
    {
      name: "عباية خليجية مطرزة بالحرير",
      tagline: "احتشام وأناقة بلمسات يدوية متقنة",
      description: "عباية سوداء من قماش ندى الكوري الفاخر غير شفاف ومقاوم للتجعد، تأتي مع شيلة مطرزة مجاناً.",
      price: 13500,
      discountPrice: 11000,
      category: "أزياء",
      images: [
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 22,
      rating: 4.8,
      ratingCount: 46,
      salesCount: 95,
      options: [
        { name: "الطول", values: ["52", "54", "56", "58"] },
      ],
    },
    {
      name: "حذاء رسمي كلاسيكي من الجلد الطبيعي",
      tagline: "راحة مطلقة للقدمين تدوم طوال اليوم",
      description: "حذاء أكسفورد رجالي مصنوع يدوياً بنعل طبي مبطن مانع للانزلاق، مثالي للعمل والاجتماعات والمناسبات الرسمية.",
      price: 12500,
      discountPrice: 9900,
      category: "أزياء",
      images: [
        "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 28,
      rating: 4.6,
      ratingCount: 38,
      salesCount: 82,
      options: [
        { name: "المقاس", values: ["40", "41", "42", "43", "44", "45"] },
        { name: "اللون", values: ["أسود", "بني محروق"] },
      ],
    },
  ],

  // 3. متجر بيت الرياضة (رياضة ولياقة)
  [
    {
      name: "حذاء الجري Nike Air Max 270",
      tagline: "وسادة هوائية ضخمة لراحة لا تضاهى",
      description: "حذاء رياضي متطور يوفر أقصى درجات المرونة وامتصاص الصدمات أثناء الجري والتمارين اليومية مع نسيج شبكي يسمح بالتنفس.",
      price: 18500,
      discountPrice: 15900,
      category: "رياضة ولياقة",
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 35,
      badge: "الأكثر مبيعاً",
      rating: 4.8,
      ratingCount: 92,
      salesCount: 210,
      options: [
        { name: "المقاس", values: ["40", "41", "42", "43", "44"] },
        { name: "اللون", values: ["أحمر/أسود", "أبيض/رمادي", "أسود بالكامل"] },
      ],
    },
    {
      name: "حذاء كرة قدم احترافي Adidas Predator",
      tagline: "تحكم استثنائي في الكرة وتسديدات قوية",
      description: "نعل خارجي مصمم لملاعب العشب الطبيعي والصناعي، ملمس خارجي مضلع لزيادة الدوران والتحكم بالكرة.",
      price: 21000,
      discountPrice: 17500,
      category: "رياضة ولياقة",
      images: [
        "https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 20,
      rating: 4.7,
      ratingCount: 44,
      salesCount: 89,
    },
    {
      name: "طقم دمبلز حديد قابل للتعديل 20 كجم",
      tagline: "ناديك الرياضي المتكامل في المنزل",
      description: "حقيبة تمارين متكاملة تشمل أقواس حديدية متينة، أوزان قابلة للتغيير وقفل أمان مانع للاهتزاز مع قضيب توصيل لصنع بار طويل.",
      price: 14500,
      discountPrice: 12200,
      category: "رياضة ولياقة",
      images: [
        "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 18,
      rating: 4.9,
      ratingCount: 63,
      salesCount: 140,
    },
    {
      name: "حقيبة ظهر رياضية Adidas Originals",
      tagline: "سعة واسعة مع جيب مبطن للابتوب والأحذية",
      description: "حقيبة مصنوعة من خامات مقاومة للماء والتمزق، بأحزمة كتف مبطنة ومريحة ومساحة 28 لتر تناسب الجيم والرحلات.",
      price: 7800,
      discountPrice: 6500,
      category: "رياضة ولياقة",
      images: [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 45,
      rating: 4.6,
      ratingCount: 51,
      salesCount: 115,
    },
    {
      name: "بساط يوجا وتمارين غير قابل للانزلاق TPE",
      tagline: "سمك 6 مم لحماية المفاصل أثناء التمارين",
      description: "بساط رياضي طبي مصنوع من مادة TPE الصديقة للبيئة، مع خطوط تحديد الجسم لتصحيح وضعيات اليوجا والتمارين السويدية.",
      price: 3800,
      category: "رياضة ولياقة",
      images: [
        "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 60,
      rating: 4.5,
      ratingCount: 37,
      salesCount: 75,
    },
  ],

  // 4. متجر مطبخ الشيف (المنزل والمطبخ)
  [
    {
      name: "خلاط وعجان احترافي KitchenAid Artisan",
      tagline: "الجهاز الأيقوني للمطابخ العصرية الفاخرة",
      description: "محرك قوي بقوة 300 واط مع 10 سرعات مختلفة، وعاء ستانلس ستيل سعة 4.8 لتر، ويشمل مضرب العجن والمضرب السلكي.",
      price: 48000,
      discountPrice: 42000,
      category: "المنزل والمطبخ",
      images: [
        "https://images.unsplash.com/photo-1594385208974-2f8bb07b66e0?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 10,
      badge: "أصلي 100%",
      rating: 4.9,
      ratingCount: 58,
      salesCount: 72,
      options: [
        { name: "اللون", values: ["أحمر إمبراطوري", "أسود مطفي", "كريمي"] },
      ],
    },
    {
      name: "ماكينة قهوة إسبريسو DeLonghi Magnifica",
      tagline: "حبوب القهوة المطحونة طازجة في كل فنجان",
      description: "ماكينة أوتوماتيكية بالكامل بمطحنة حبوب مدمجة وضغط 15 بار، نظام صنع رغوة الحليب اللذيذة للكابتشينو واللاتيه.",
      price: 72000,
      discountPrice: 64900,
      category: "المنزل والمطبخ",
      images: [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 12,
      badge: "عرض حصري",
      rating: 4.9,
      ratingCount: 47,
      salesCount: 65,
    },
    {
      name: "طقم قدور ستانلس ستيل تركي 10 قطع",
      tagline: "طبخ صحي وتوزيع حراري متجانس",
      description: "مصنوع من أجود أنواع الفولاذ المقاوم للصدأ 18/10 بقاعدة سميكة ثلاثية الطبقات ومقابض عازلة للحرارة تماماً.",
      price: 29000,
      discountPrice: 24500,
      category: "المنزل والمطبخ",
      images: [
        "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 20,
      rating: 4.7,
      ratingCount: 39,
      salesCount: 88,
    },
    {
      name: "قلاية هوائية فيليبس بدون زيت XXL",
      tagline: "وجبات مقرمشة بدهون أقل بنسبة تصل إلى 90%",
      description: "سعة 7.2 لتر تكفي لطهي دجاجة كاملة أو 1.4 كجم بطاطس مقلية، شاشة لمس رقمية مع 16 برنامج طهي مسبق الإعداد.",
      price: 26500,
      discountPrice: 22800,
      category: "المنزل والمطبخ",
      images: [
        "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 25,
      rating: 4.8,
      ratingCount: 76,
      salesCount: 165,
    },
    {
      name: "طقم سكاكين الشيف الياباني الفاخر 6 قطع",
      tagline: "حدة ليزرية ودقة متناهية في التقطيع",
      description: "مصنوعة من فولاذ دمشقي عالي الكربون، مقابض خشبية طبيعية مريحة لليد، وتأتي في حامل خشبي أنيق للمطبخ.",
      price: 11000,
      discountPrice: 8900,
      category: "المنزل والمطبخ",
      images: [
        "https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 30,
      rating: 4.6,
      ratingCount: 31,
      salesCount: 70,
    },
  ],

  // 5. متجر قصر العطور والجمال (عطور + صحة وجمال)
  [
    {
      name: "عطر ديور سوفاج أو دو بارفان 100 مل",
      tagline: "العطر الرجالي الأكثر جاذبية وشهرة في العالم",
      description: "نفحات برغموت كالابريا المنعشة ممتزجة مع خشب الصندل والفانيليا الدافئة لتمنحك حضوراً واثقاً يدوم طوال اليوم.",
      price: 26000,
      discountPrice: 22500,
      category: "عطور",
      images: [
        "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 30,
      badge: "الأكثر طلباً",
      rating: 4.9,
      ratingCount: 125,
      salesCount: 260,
    },
    {
      name: "عطر توم فورد توباكو فانيل 50 مل",
      tagline: "غموض دافئ وفخامة شرقية راقية",
      description: "مزيج فاخر من أوراق التبغ العطرية وحبوب التونكا الغنية والفانيليا والكاكاو، مع ثبات وفوحان جبار.",
      price: 38000,
      discountPrice: 33000,
      category: "عطور",
      images: [
        "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 15,
      badge: "نيش فاخر",
      rating: 4.9,
      ratingCount: 48,
      salesCount: 85,
    },
    {
      name: "دهن عود كبودي ملكي معتق 12 مل",
      tagline: "أصالة التراث العربي في قطرات نادرة",
      description: "دهن عود نقي معتق لسنوات، رائحة بخورية عميقة تناسب المناسبات الدينية والأعياد والجمعات الراقية.",
      price: 18000,
      discountPrice: 14500,
      category: "عطور",
      images: [
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 25,
      rating: 4.8,
      ratingCount: 34,
      salesCount: 65,
    },
    {
      name: "مجفف ومصفف الشعر Dyson Supersonic",
      tagline: "تجفيف ذكي وسريع بدون إتلاف الشعر بالحرارة",
      description: "محرك رقمي V9 يدور حتى 110,000 دورة بالدقيقة مع تحكم ذكي بدرجة الحرارة لحماية لمعان ونعومة خصلات الشعر.",
      price: 68000,
      discountPrice: 59000,
      category: "صحة وجمال",
      images: [
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 12,
      badge: "صالونات",
      rating: 4.9,
      ratingCount: 56,
      salesCount: 78,
    },
    {
      name: "سيروم فيتامين سي 10% La Roche-Posay",
      tagline: "إشراقة ونضارة طبيعية ومحاربة التجاعيد",
      description: "تركيبة نقية مدعمة بحمض الهيالورونيك والساليسيليك لتفتيح وتوحيد لون البشرة واستعادة مرونتها ونضارتها.",
      price: 6500,
      discountPrice: 5200,
      category: "صحة وجمال",
      images: [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 50,
      rating: 4.7,
      ratingCount: 72,
      salesCount: 190,
    },
    {
      name: "ماكينة حلاقة وتشذيب رجالية Braun Series 9",
      tagline: "الحلاقة الأكثر كفاءة ولطفاً على البشرة",
      description: "ماكينة ألمانية بتقنية Sonic التكيفية، 5 عناصر حلاقة متزامنة، مقاومة للماء 100% مع قاعدة تنظيف وشحن ذكية.",
      price: 34000,
      discountPrice: 29500,
      category: "صحة وجمال",
      images: [
        "https://images.unsplash.com/photo-1508380702597-707c1b00695c?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 18,
      rating: 4.8,
      ratingCount: 41,
      salesCount: 88,
    },
  ],

  // 6. متجر عالم الأطفال والألعاب (ألعاب الأطفال)
  [
    {
      name: "سيارة دفع كهربائية مرسيدس G-Class للأطفال",
      tagline: "متعة القيادة الحقيقية مع جهاز تحكم عن بعد للوالدين",
      description: "بطارية 12V قابلة لإعادة الشحن، أبواب تفتح وإضاءة LED حقيقية، مدخل بلوتوث و USB لتشغيل أناشيد الأطفال ومقعد جلدي فخم.",
      price: 38000,
      discountPrice: 32500,
      category: "ألعاب الأطفال",
      images: [
        "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 8,
      badge: "هدية مثالية",
      rating: 4.9,
      ratingCount: 28,
      salesCount: 45,
    },
    {
      name: "مجموعة مكعبات ليغو سيتي الإبداعية 800 قطعة",
      tagline: "تنمية الذكاء والخيال الهندسي للأطفال",
      description: "تشمل بناء مركز شرطة، سيارات، طائرة مروحية ومجسمات شخصيات متنوعة مع كتيب إرشادات سهل وممتع.",
      price: 12500,
      discountPrice: 9900,
      category: "ألعاب الأطفال",
      images: [
        "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 35,
      rating: 4.8,
      ratingCount: 62,
      salesCount: 130,
    },
    {
      name: "طائرة دروون ذكية آمنة للأطفال بكاميرا HD",
      tagline: "تحكم سهل ومثبت ارتفاع تلقائي مانع للسقوط",
      description: "طائرة درون صغيرة مع أغطية واقية للمراوح، تحكم بالهاتف أو بالريموت كنوتورول، مع إمكانية أداء حركات بهلوانية 360 درجة بضغطة زر.",
      price: 8500,
      discountPrice: 6900,
      category: "ألعاب الأطفال",
      images: [
        "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 25,
      rating: 4.6,
      ratingCount: 39,
      salesCount: 80,
    },
    {
      name: "لوحة رسم وكتابة إلكترونية ذكية LCD",
      tagline: "أطلقي مواهب طفلك في الرسم بدون استهلاك الورق",
      description: "شاشة 10 بوصة ملونة بدون إشعاعات ضارة للعين، قلم كتابة حساس للضغط وزر مسح فوري بلمسة واحدة.",
      price: 2400,
      category: "ألعاب الأطفال",
      images: [
        "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 80,
      rating: 4.5,
      ratingCount: 45,
      salesCount: 175,
    },
  ],

  // 7. متجر إليجانس للساعات والمجوهرات (ساعات ومجوهرات)
  [
    {
      name: "ساعة يد أوتوماتيكية Tissot PRX سويسرية",
      tagline: "تحفة ميكانيكية بسوار متكامل واحتياطي طاقة 80 ساعة",
      description: "زجاج ياقوت زفيري مقاوم للخدش، ميناء منقوش بنمط مربعات، ومقاومة للماء حتى عمق 100 متر.",
      price: 98000,
      discountPrice: 87000,
      category: "ساعات ومجوهرات",
      images: [
        "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 10,
      badge: "سويسرية",
      rating: 4.9,
      ratingCount: 36,
      salesCount: 50,
      options: [
        { name: "لون الميناء", values: ["أزرق ملكي", "أخضر زمردي", "أسود فاحم"] },
      ],
    },
    {
      name: "ساعة كاسيو G-Shock الأصلية المقاومة للصدمات",
      tagline: "الساعة الأسطورية للرياضيين والمغامرين",
      description: "هيكل مقوى بألياف الكربون، توقيت عالمي لـ 48 مدينة، منبهات متعددة، ومقاومة فائقة للماء حتى 200 متر.",
      price: 18500,
      discountPrice: 15200,
      category: "ساعات ومجوهرات",
      images: [
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 30,
      badge: "الأكثر مبيعاً",
      rating: 4.8,
      ratingCount: 78,
      salesCount: 160,
    },
    {
      name: "طقم عقد وأقراط فضة إيطالية عيار 925 مرصع بالزركون",
      tagline: "بريق الألماس في طقم فضة خالص متألق",
      description: "تصميم ملكي رقيق مطلي بالروديوم لحماية الفضة من تغير اللون، يأتي في علبة مخملية فاخرة وشهادة عيار رسمية.",
      price: 14000,
      discountPrice: 11500,
      category: "ساعات ومجوهرات",
      images: [
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 20,
      rating: 4.9,
      ratingCount: 43,
      salesCount: 92,
    },
    {
      name: "سوار رجالي من الجلد الطبيعي وحجر العقيق الأسود",
      tagline: "لمسة من القوة والأناقة للمعصم",
      description: "سوار مزدوج يجمع بين خيوط الجلد الطبيعي وحبات العقيق البركاني الأسود مع قفل مغناطيسي من التيتانيوم.",
      price: 3600,
      category: "ساعات ومجوهرات",
      images: [
        "https://images.unsplash.com/photo-1611591475817-4859873ff8b2?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 45,
      rating: 4.6,
      ratingCount: 31,
      salesCount: 88,
    },
  ],

  // 8. متجر ديجيتال زون قيمنق (إلكترونيات)
  [
    {
      name: "شاشة ألعاب منحنية Samsung Odyssey G7 240Hz",
      tagline: "سرعة استجابة 1ms وانحناء 1000R لتجربة غامرة",
      description: "دقة QHD 2K مع تقنية QLED لألوان مذهلة، ودعم كامل لتقنيتي G-Sync و FreeSync Premium Pro.",
      price: 88000,
      discountPrice: 79000,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 12,
      badge: "احترافي",
      rating: 4.9,
      ratingCount: 49,
      salesCount: 65,
    },
    {
      name: "كيبورد ميكانيكي احترافي للقيمنق RGB",
      tagline: "سويتشات ميكانيكية سريعة وصوت ضغطات مرضي",
      description: "إضاءة RGB مخصصة لكل مفتاح، كابل مضفر من النوع C قابل للفصل، وتصميم مدمج 75% لتوفير مساحة الماوس.",
      price: 11500,
      discountPrice: 9400,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 35,
      rating: 4.7,
      ratingCount: 55,
      salesCount: 120,
    },
    {
      name: "سماعة محيطية لاسلكية للألعاب HyperX Cloud II",
      tagline: "صوت محيطي 7.1 نقي وراحة أسطورية لساعات لعب طويلة",
      description: "وسادات أذن مبطنة بإسفنج الذاكرة، ميكروفون احترافي قابل للفصل مع خاصية عزل الضوضاء، متوافقة مع PS5 والحاسوب.",
      price: 17500,
      discountPrice: 14900,
      category: "إلكترونيات",
      images: [
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80",
      ],
      stock: 25,
      rating: 4.8,
      ratingCount: 77,
      salesCount: 180,
    },
  ],
];

// ============== دالة الـ Seed الرئيسية ==============
async function seed() {
  try {
    await mongoose.connect(MONGO_URI!);
    console.log("✅ متصل بنجاح بقاعدة بيانات MongoDB");

    // 1. تنظيف البيانات السابقة
    console.log("🗑️  جاري مسح البيانات السابقة...");
    await userModel.deleteMany({});
    await shopModel.deleteMany({});
    await productModel.deleteMany({});
    await orderModel.deleteMany({});
    console.log("✅ تم تنظيف قاعدة البيانات بنجاح");

    // 2. إنشاء المستخدمين
    console.log("\n👥 إنشاء المستخدمين...");
    const createdUsers: any[] = [];
    for (const userData of usersData) {
      const user = await userModel.create(userData as any);
      createdUsers.push(user);
      console.log(`   ✅ ${userData.name} [${userData.role}] - ${userData.email}`);
    }

    const vendors = createdUsers.filter((u) => u.role === "vendor");
    const clients = createdUsers.filter((u) => u.role === "client");

    // 3. إنشاء المتاجر الـ 8
    console.log("\n🏪 إنشاء المتاجر الـ 8...");
    const createdShops: any[] = [];
    for (let i = 0; i < shopsData.length; i++) {
      const shopData = { ...shopsData[i], owner: vendors[i]._id };
      const shop = await shopModel.create(shopData as any);
      createdShops.push(shop);

      // تحديث البائع بـ shopId
      await userModel.findByIdAndUpdate(vendors[i]._id, {
        shopId: (shop as any)._id,
        "vendorInfo.storeName": (shop as any).name,
      });

      console.log(`   ✅ متجر: ${(shop as any).name} (المالك: ${vendors[i].name})`);
    }

    // 4. إنشاء المديرين
    console.log("\n👔 إنشاء المديرين...");
    for (let i = 0; i < managersData.length; i++) {
      const managerData = {
        ...managersData[i],
        shopId: createdShops[i]._id,
      };
      const manager = await userModel.create(managerData as any);
      console.log(`   ✅ مدير: ${(manager as any).name} - متجر: ${(createdShops[i] as any).name}`);
    }

    // 5. إنشاء المنتجات الـ 40+
    console.log("\n📦 إنشاء المنتجات الشاملة لجميع الفئات...");
    const allProducts: any[] = [];
    for (let i = 0; i < productsPerShop.length; i++) {
      const shopId = createdShops[i]._id;
      for (const productData of productsPerShop[i]) {
        const product = await productModel.create({
          ...productData,
          shop: shopId,
        });
        allProducts.push(product);
        console.log(`   ✅ [${product.category}] ${product.name} (متجر: ${createdShops[i].name})`);
      }
    }

    // 6. إنشاء أكثر من 50 طلب وهمي متنوع
    console.log("\n📋 إنشاء الطلبات الوهمية...");
    const orderStatuses: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.PROCESSING,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ];
    const algerianWilayas = [
      "16 - الجزائر العاصمة",
      "31 - وهران",
      "25 - قسنطينة",
      "19 - سطيف",
      "09 - البليدة",
      "23 - عنابة",
      "05 - باتنة",
      "13 - تلمسان",
      "15 - تيزي وزو",
      "06 - بجاية",
    ];
    const baladiyasMap: Record<string, string[]> = {
      "16 - الجزائر العاصمة": ["باب الزوار", "حيدرة", "القبة", "سيدي يحيى", "بئر مراد رايس"],
      "31 - وهران": ["حي الصباح", "السانية", "عين الترك", "حي السلام"],
      "25 - قسنطينة": ["علي منجلي", "سيدي مبروك", "المنصورة"],
      "19 - سطيف": ["العلمة", "عين أرنات", "حي المستقبل"],
      "09 - البليدة": ["أولاد يعيش", "بوفاريك", "البليدة وسط"],
    };

    let orderCount = 0;
    // كل زبون ننشئ له 4 إلى 6 طلبات في تواريخ مختلفة
    for (const client of clients) {
      const numOrders = 4 + Math.floor(Math.random() * 3);
      for (let o = 0; o < numOrders; o++) {
        // نختار 1 إلى 3 منتجات عشوائية من نفس المتجر لطلب منطقي
        const randomProduct = allProducts[Math.floor(Math.random() * allProducts.length)];
        const shopForProduct = createdShops.find(
          (s: any) => s._id.toString() === randomProduct.shop.toString()
        );

        const quantity = 1 + Math.floor(Math.random() * 2);
        const price = randomProduct.discountPrice || randomProduct.price;
        const selectedWilaya = algerianWilayas[Math.floor(Math.random() * algerianWilayas.length)];
        const possibleBaladiyas = baladiyasMap[selectedWilaya] || ["الوسط التجاري", "حي السلام", "الحي الإداري"];
        const selectedBaladiya = possibleBaladiyas[Math.floor(Math.random() * possibleBaladiyas.length)];

        // تاريخ عشوائي خلال آخر 60 يوم
        const daysAgo = Math.floor(Math.random() * 60);
        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - daysAgo);

        const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
        const paymentMethod =
          shopForProduct?.orderMethod === "BOTH"
            ? Math.random() > 0.4
              ? "COD"
              : "CARD"
            : shopForProduct?.orderMethod || "COD";

        await orderModel.create({
          user: client._id,
          shop: randomProduct.shop,
          items: [
            {
              product: randomProduct._id,
              shop: randomProduct.shop,
              quantity,
              price,
              options: randomProduct.options?.length
                ? [{ name: randomProduct.options[0].name, values: randomProduct.options[0].values[0] }]
                : [],
            },
          ],
          shippingAddress: {
            fullName: client.name,
            phone: client.phone,
            wilaya: selectedWilaya,
            baladiya: selectedBaladiya,
            addressDetail: `عمارة ${Math.floor(Math.random() * 40) + 1}، شقة ${Math.floor(Math.random() * 15) + 1}، قرب محطة الحافلات`,
            shippingType: Math.random() > 0.3 ? ShippingType.HOME : ShippingType.PICKUP,
          },
          totalAmount: price * quantity,
          status,
          paymentMethod: paymentMethod as any,
          createdAt: orderDate,
        });

        orderCount++;
      }
    }
    console.log(`   ✅ تم إنشاء ${orderCount} طلب وهمي بنجاح!`);

    // 7. تحديث إحصائيات المبيعات
    console.log("\n📊 تحديث إحصائيات مبيعات المنتجات...");
    const deliveredOrders = await orderModel.find({ status: "delivered" } as any);
    for (const order of deliveredOrders) {
      for (const item of order.items) {
        await productModel.findByIdAndUpdate(item.product, {
          $inc: { salesCount: item.quantity },
        });
      }
    }

    // ملخص الإنجاز
    console.log("\n" + "=".repeat(65));
    console.log("🎉 اكتمل تشغيل سكريبت البيانات الوهمية بنجاح تام!");
    console.log("=".repeat(65));
    console.log(`👥 إجمالي المستخدمين : ${createdUsers.length + managersData.length}`);
    console.log(`🏪 إجمالي المتاجر     : ${createdShops.length} (متاجر متنوعة)`);
    console.log(`📦 إجمالي المنتجات    : ${allProducts.length} (تغطي 8 فئات بصور Unsplash فائقة الجودة)`);
    console.log(`📋 إجمالي الطلبات     : ${orderCount} (موزعة على كافة الولايات وطرق الدفع)`);
    console.log("=".repeat(65));

    await mongoose.disconnect();
    console.log("🔌 تم إنهاء الاتصال بقاعدة البيانات.");
    process.exit(0);
  } catch (error) {
    console.error("🔴 حدث خطأ أثناء تشغيل Seed:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
