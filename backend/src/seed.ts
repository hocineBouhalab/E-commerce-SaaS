/**
 * ==============================================================================
 * سكريبت البيانات الشامل والواقعي لمنظومة SaaS التجارة الإلكترونية بالجزائر
 * Comprehensive Production-Grade Seed Script for Algerian Multi-Vendor SaaS
 * ==============================================================================
 * ينشئ:
 * - 1 سوبر أدمن (Super Admin)
 * - 10 بائعين (Vendors)
 * - 4 مدراء متاجر (Store Managers)
 * - 15 زبوناً جزائرياً نشطاً (Clients)
 * - 10 متاجر جزائرية متخصصة ومكتملة البيانات (100% Algerian Wilayas)
 * - 52 منتجاً عالي الجودة بكامل التفاصيل والمواصفات والألوان والأسعار
 * - 85 طلباً تاريخياً موزعة عبر الـ 90 يوماً الماضية لجميع الولايات
 * - رسائل استفسارات وتواصل حية في صناديق بريد المتاجر
 * ==============================================================================
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import userModel from "./models/userModel";
import shopModel from "./models/shopModel";
import productModel from "./models/productModel";
import orderModel from "./models/orderModel";
import cartModel from "./models/cartModel";
import messageModel from "./models/messagesModel";
import { UserRole } from "./interfaces/IUser";
import { ShopStatus, OrderMethod } from "./interfaces/IShop";
import { OrderStatus } from "./interfaces/ICart";
import { ShippingType } from "./interfaces/IOrder";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("🔴 MONGO_URI is not defined in environment variables");
  process.exit(1);
}

// -------------------------------------------------------------
// قائمة الولايات والبلديات الجزائرية
// -------------------------------------------------------------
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
  "35 - بومرداس",
  "42 - تيبازة",
  "27 - مستغانم",
  "22 - سيدي بلعباس",
  "30 - ورقلة",
  "47 - غرداية",
  "07 - بسكرة",
  "14 - تيارت",
  "17 - الجلفة",
  "28 - المسيلة",
];

const baladiyasMap: Record<string, string[]> = {
  "16 - الجزائر العاصمة": ["باب الزوار", "حيدرة", "القبة", "سيدي يحيى", "بئر مراد رايس", "دالي براهيم", "الشراقة"],
  "31 - وهران": ["حي الصباح", "السانية", "عين الترك", "حي السلام", "وسط المدينة", "بئر الجير"],
  "25 - قسنطينة": ["علي منجلي", "سيدي مبروك", "المنصورة", "الخروب", "زيغود يوسف"],
  "19 - سطيف": ["العلمة", "عين أرنات", "حي المستقبل", "عين ولمان", "وسط سطيف"],
  "09 - البليدة": ["أولاد يعيش", "بوفاريك", "البليدة وسط", "موزاية", "العفرون"],
  "23 - عنابة": ["سيدي عمار", "الحجار", "عنابة وسط", "البوني", "سرايدي"],
  "05 - باتنة": ["حي الزمالة", "بريكة", "عين التوتة", "المعذر", "باتنة وسط"],
  "13 - تلمسان": ["المنصورة", "شتوان", "سبدو", "مغنية", "تلمسان وسط"],
  "15 - تيزي وزو": ["واد عيسي", "ذراع بن خدة", "تيزي غنيف", "عزازقة", "تيزي وزو وسط"],
  "06 - بجاية": ["أوقاس", "تيشي", "أقبو", "القصر", "بجاية الميناء"],
};

async function seedDatabase() {
  try {
    console.log("🔄 جاري الاتصال بقاعدة بيانات MongoDB...");
    await mongoose.connect(MONGO_URI!);
    console.log("🟢 تم الاتصال بقاعدة البيانات بنجاح!");

    // -------------------------------------------------------------
    // 1. مسح وتصفير كافة المجموعات القديمة (Deep Clean)
    // -------------------------------------------------------------
    console.log("\n🧹 جاري تنظيف وتصفير الجداول بالكامل (Clean Slate)...");
    await Promise.all([
      userModel.deleteMany({}),
      shopModel.deleteMany({}),
      productModel.deleteMany({}),
      orderModel.deleteMany({}),
      cartModel.deleteMany({}),
      messageModel.deleteMany({}),
    ]);
    console.log("   ✅ تم مسح كافة البيانات السابقة بنجاح.");

    const DEFAULT_PASSWORD = "Test@1234";

    // -------------------------------------------------------------
    // 2. إنشاء مسؤول النظام (Super Admin)
    // -------------------------------------------------------------
    console.log("\n👑 إنشاء حساب مسؤول النظام (Super Admin)...");
    const adminUser = await userModel.create({
      name: "أمين منصة التجارة (Super Admin)",
      email: "admin@ecom.dz",
      password: DEFAULT_PASSWORD,
      phone: "+213550000001",
      role: UserRole.ADMIN,
      isActive: true,
    });
    console.log(`   ✅ الأدمن: ${adminUser.email} (كلمة المرور: ${DEFAULT_PASSWORD})`);

    // -------------------------------------------------------------
    // 3. إنشاء 10 بائعين (Vendors)
    // -------------------------------------------------------------
    console.log("\n💼 إنشاء حسابات البائعين (Vendors)...");
    const vendorUsersData = [
      { name: "فاروق لعماري (تقنية بلس)", email: "vendor1@ecom.dz", phone: "+213551000001", storeName: "تقنية بلس للالكترونيات" },
      { name: "ياسمين بوعكاز (عالم الموضة)", email: "vendor2@ecom.dz", phone: "+213551000002", storeName: "عالم الموضة والأناقة" },
      { name: "طارق زياني (بيت الرياضة)", email: "vendor3@ecom.dz", phone: "+213551000003", storeName: "بيت الرياضة واللياقة" },
      { name: "سمية حيدوش (مطبخ الشيف)", email: "vendor4@ecom.dz", phone: "+213551000004", storeName: "مطبخ الشيف العصري" },
      { name: "بلال سلطاني (قصر العطور)", email: "vendor5@ecom.dz", phone: "+213551000005", storeName: "قصر العطور والجمال" },
      { name: "نورة مرابط (عالم الأطفال)", email: "vendor6@ecom.dz", phone: "+213551000006", storeName: "عالم الأطفال والألعاب" },
      { name: "عادل قسوم (ديجيتال زون)", email: "vendor7@ecom.dz", phone: "+213551000007", storeName: "ديجيتال زون قيمنق" },
      { name: "إلياس مقراني (ساعات إليجانس)", email: "vendor8@ecom.dz", phone: "+213551000008", storeName: "إليجانس للساعات والمجوهرات" },
      { name: "مليكة آيت أحمد (البيت الجزائري)", email: "vendor9@ecom.dz", phone: "+213551000009", storeName: "البيت الجزائري للأصالة" },
      { name: "كمال بوشامة (مكتبة المعرفة)", email: "vendor10@ecom.dz", phone: "+213551000010", storeName: "مكتبة المعرفة والقرطاسية" },
    ];

    const createdVendors: any[] = [];
    for (const vData of vendorUsersData) {
      const vendor = await userModel.create({
        name: vData.name,
        email: vData.email,
        password: DEFAULT_PASSWORD,
        phone: vData.phone,
        role: UserRole.VENDOR,
        vendorInfo: {
          storeName: vData.storeName,
          commercialRegister: `CR-DZ-${Math.floor(10000000 + Math.random() * 90000000)}`,
          isVerified: true,
        },
        isActive: true,
      });
      createdVendors.push(vendor);
      console.log(`   ✅ بائع: ${vendor.email}`);
    }

    // -------------------------------------------------------------
    // 4. إنشاء 4 مدراء مساعدين (Store Managers)
    // -------------------------------------------------------------
    console.log("\n🛡️ إنشاء مدراء المتاجر المساعدين (Managers)...");
    const managerUsersData = [
      { name: "رضا مسعودي", email: "manager1@ecom.dz", phone: "+213552000001" },
      { name: "سيرين بوخاري", email: "manager2@ecom.dz", phone: "+213552000002" },
      { name: "يوسف بلقاسم", email: "manager3@ecom.dz", phone: "+213552000003" },
      { name: "مريم بوجلال", email: "manager4@ecom.dz", phone: "+213552000004" },
    ];

    const createdManagers: any[] = [];
    for (const mData of managerUsersData) {
      const manager = await userModel.create({
        name: mData.name,
        email: mData.email,
        password: DEFAULT_PASSWORD,
        phone: mData.phone,
        role: UserRole.MANAGER,
        isActive: true,
      });
      createdManagers.push(manager);
      console.log(`   ✅ مدير مساعد: ${manager.email}`);
    }

    // -------------------------------------------------------------
    // 5. إنشاء 15 زبون جزائري حقيقي (Clients)
    // -------------------------------------------------------------
    console.log("\n🛍️ إنشاء حسابات الزبائن (Clients)...");
    const clientsData = [
      { name: "رياض محرز", email: "client1@ecom.dz", phone: "+213553000001", wilaya: "16 - الجزائر العاصمة" },
      { name: "فاطمة الزهراء شريفي", email: "client2@ecom.dz", phone: "+213553000002", wilaya: "31 - وهران" },
      { name: "يوسف بلايلي", email: "client3@ecom.dz", phone: "+213553000003", wilaya: "25 - قسنطينة" },
      { name: "سارة بن يحيى", email: "client4@ecom.dz", phone: "+213553000004", wilaya: "19 - سطيف" },
      { name: "كريم بن زيمة", email: "client5@ecom.dz", phone: "+213553000005", wilaya: "09 - البليدة" },
      { name: "أمينة بلقاسم", email: "client6@ecom.dz", phone: "+213553000006", wilaya: "23 - عنابة" },
      { name: "حسام بوعلام", email: "client7@ecom.dz", phone: "+213553000007", wilaya: "05 - باتنة" },
      { name: "ليلى منصوري", email: "client8@ecom.dz", phone: "+213553000008", wilaya: "13 - تلمسان" },
      { name: "هشام دحمان", email: "client9@ecom.dz", phone: "+213553000009", wilaya: "15 - تيزي وزو" },
      { name: "نادية بوقرة", email: "client10@ecom.dz", phone: "+213553000010", wilaya: "06 - بجاية" },
      { name: "عمر زروقي", email: "client11@ecom.dz", phone: "+213553000011", wilaya: "35 - بومرداس" },
      { name: "مريم حمادي", email: "client12@ecom.dz", phone: "+213553000012", wilaya: "42 - تيبازة" },
      { name: "طارق سعيدي", email: "client13@ecom.dz", phone: "+213553000013", wilaya: "27 - مستغانم" },
      { name: "إيمان بن ناصر", email: "client14@ecom.dz", phone: "+213553000014", wilaya: "30 - ورقلة" },
      { name: "خالد براهيمي", email: "client15@ecom.dz", phone: "+213553000015", wilaya: "47 - غرداية" },
    ];

    const createdClients: any[] = [];
    for (const cData of clientsData) {
      const client = await userModel.create({
        name: cData.name,
        email: cData.email,
        password: DEFAULT_PASSWORD,
        phone: cData.phone,
        role: UserRole.CLIENT,
        isActive: true,
      });
      createdClients.push({ ...client.toObject(), wilaya: cData.wilaya });
      console.log(`   ✅ عميل: ${client.email}`);
    }

    // -------------------------------------------------------------
    // 6. إنشاء 10 متاجر جزائرية متخصصة ومكتملة البيانات
    // -------------------------------------------------------------
    console.log("\n🏪 إنشاء المتاجر الـ 10 بهوية تفصيلية كاملة...");
    const shopsSeedData = [
      {
        name: "تقنية بلس للالكترونيات",
        slug: "tech-plus",
        tagline: "أحدث الهواتف الذكية واللابتوبات بضمان رسمي في الجزائر",
        description: "متجر متخصص في بيع الهواتف الذكية، الحواسيب المحمولة ومستلزمات الحوسبة من أشهر الماركات العالمية (Apple, Samsung, Dell, Asus) مع ضمان استبدال رسمي وخدمة ما بعد البيع.",
        logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80",
        wilaya: "16 - الجزائر العاصمة",
        address: "حي الأعمال والتجارة، باب الزوار، الجزائر العاصمة",
        phone: "+213 551 00 00 01",
        email: "contact@techplus.dz",
        fb: "https://facebook.com/techplusdz",
        insta: "https://instagram.com/techplusdz",
      },
      {
        name: "عالم الموضة والأناقة",
        slug: "fashion-world",
        tagline: "أحدث صيحات الألبسة والأحذية الرجالية والنسائية الراقية",
        description: "بوتيك الأناقة في قلب وهران، نوفر تشكيلة واسعة من الملابس الرجالية والنسائية، البدل الرسمية، الأحذية الجلدية والحقائب المصنوعة بجودة فائقة تناسب كل المناسبات.",
        logo: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
        wilaya: "31 - وهران",
        address: "شارع العربي بن مهيدي، وسط المدينة، وهران",
        phone: "+213 551 00 00 02",
        email: "contact@fashionworld.dz",
        fb: "https://facebook.com/fashionworlddz",
        insta: "https://instagram.com/fashionworlddz",
      },
      {
        name: "بيت الرياضة واللياقة",
        slug: "sport-house",
        tagline: "تجهيزات كمال الأجسام، اللياقة البدنية والملابس الرياضية",
        description: "المتجر الرياضي الأكبر في الشرق الجزائري؛ كل ما يحتاجه الرياضي من أحذية جري، ملابس تدريب، أجهزة رياضية منزلية ومكملات غذائية أصلية 100%.",
        logo: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80",
        wilaya: "25 - قسنطينة",
        address: "المدينة الجديدة علي منجلي، الوحدة الجوارية 5، قسنطينة",
        phone: "+213 551 00 00 03",
        email: "contact@sporthouse.dz",
        fb: "https://facebook.com/sporthousedz",
        insta: "https://instagram.com/sporthousedz",
      },
      {
        name: "مطبخ الشيف العصري",
        slug: "chef-kitchen",
        tagline: "أجهزة كهرومنزلية وأدوات طهي فاخرة لربة المنزل العصرية",
        description: "نقدم في سطيف عاصمة التجارة أرقى ماركات الأواني الفاخرة، ماكينات القهوة، القلايات الهوائية الذكية ومعدات الطبخ الاحترافية مع توصيل مجاني وسريع.",
        logo: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1556911221-a39c9b13970b?auto=format&fit=crop&w=1600&q=80",
        wilaya: "19 - سطيف",
        address: "الشارع التجاري دبي، العلمة، سطيف",
        phone: "+213 551 00 00 04",
        email: "contact@chefkitchen.dz",
        fb: "https://facebook.com/chefkitchendz",
        insta: "https://instagram.com/chefkitchendz",
      },
      {
        name: "قصر العطور والجمال",
        slug: "perfume-palace",
        tagline: "عطور شرقية وفرنسية أصلية ومستحضرات عناية طبيعية",
        description: "قصر الجمال بمدينة الورود البليدة؛ عطور نيش فاخرة، دهن العود، زيوت عطرية ومنتجات عناية بالبشرة معتمدة وطبيعية لتبرزي تألقك الدائم.",
        logo: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?auto=format&fit=crop&w=1600&q=80",
        wilaya: "09 - البليدة",
        address: "ساحة التوت، شارع فلسطين، البليدة",
        phone: "+213 551 00 00 05",
        email: "contact@perfumepalace.dz",
        fb: "https://facebook.com/perfumepalacedz",
        insta: "https://instagram.com/perfumepalacedz",
      },
      {
        name: "عالم الأطفال والألعاب",
        slug: "kids-world",
        tagline: "ألعاب ذكاء، ملابس أطفال ومستلزمات رضع بأعلى معايير الأمان",
        description: "كل ما يسعد طفلك وينمي قدراته الذهنية؛ سيارات كهربائية، ألعاب ليغو وتركيب، ملابس قطنية ناعمة وعربات أطفال خفيفة الوزن ومريحة للتنقل.",
        logo: "https://images.unsplash.com/photo-1560859251-d563a49c5e4a?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=1600&q=80",
        wilaya: "13 - تلمسان",
        address: "حي الكيفان، قرب حديقة الألعاب، تلمسان",
        phone: "+213 551 00 00 06",
        email: "contact@kidsworld.dz",
        fb: "https://facebook.com/kidsworlddz",
        insta: "https://instagram.com/kidsworlddz",
      },
      {
        name: "ديجيتال زون قيمنق",
        slug: "digital-zone-gaming",
        tagline: "حواسيب ألعاب خارقة، شاشات وإكسسوارات الجيمرز المحترفين",
        description: "المقر الرسمي لجيمرز الشرق الجزائري؛ تجميعات PC قوية، كروت شاشة RTX، شاشات 240Hz، كراسي قيمنق مريحة وسماعات محيطية لأقصى تجربة لعب.",
        logo: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1600&q=80",
        wilaya: "23 - عنابة",
        address: "شارع الثورة، الكورنيش، عنابة",
        phone: "+213 551 00 00 07",
        email: "contact@digitalzone.dz",
        fb: "https://facebook.com/digitalzonedz",
        insta: "https://instagram.com/digitalzonedz",
      },
      {
        name: "إليجانس للساعات والمجوهرات",
        slug: "elegance-watches",
        tagline: "ساعات كلاسيكية وذكية ومجوهرات تعبر عن ذوقك الرفيع",
        description: "وكيل معتمد لأشهر علامات الساعات السويسرية واليابانية، ساعات ذكية تدعم قياس نبضات القلب والأنشطة، مع أساور وخواتم من الفضة الإسترلينية.",
        logo: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1600&q=80",
        wilaya: "05 - باتنة",
        address: "حي الممرات، مقابل بنك الجزائر، باتنة",
        phone: "+213 551 00 00 08",
        email: "contact@elegance.dz",
        fb: "https://facebook.com/elegancedz",
        insta: "https://instagram.com/elegancedz",
      },
      {
        name: "البيت الجزائري للأصالة",
        slug: "algerian-heritage",
        tagline: "حرف تقليدية، فخار، زرابي قبائلية وديكورات تراثية فخمة",
        description: "سحر التراث الجزائري العريق؛ نوفر تحفاً مصنوعة يدوياً بحب، زرابي غرداية وقبائلية، أواني نحاسية وفخارية تجسد أصالة الموروث الثقافي الجزائري.",
        logo: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1531747056595-07f6cbbe10ad?auto=format&fit=crop&w=1600&q=80",
        wilaya: "15 - تيزي وزو",
        address: "شارع العقيد عميروش، تيزي وزو",
        phone: "+213 551 00 00 09",
        email: "contact@heritage.dz",
        fb: "https://facebook.com/heritagedz",
        insta: "https://instagram.com/heritagedz",
      },
      {
        name: "مكتبة المعرفة والقرطاسية",
        slug: "knowledge-books",
        tagline: "أفضل الكتب، الروايات، أدوات مكتبية وتجهيزات تعليمية",
        description: "واحة القراء والباحثين؛ أكبر تشكيلة من أحدث الإصدارات الأدبية والفكرية، كتب التنمية، الروايات العالمية، ومستلزمات الرسم والدراسة للطلبة والمهنيين.",
        logo: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=400&q=80",
        coverImage: "https://images.unsplash.com/photo-1507842229451-79b1be886a20?auto=format&fit=crop&w=1600&q=80",
        wilaya: "06 - بجاية",
        address: "حي إحدادن، بجاية",
        phone: "+213 551 00 00 10",
        email: "contact@knowledgebooks.dz",
        fb: "https://facebook.com/knowledgebooksdz",
        insta: "https://instagram.com/knowledgebooksdz",
      },
    ];

    const createdShops: any[] = [];
    for (let i = 0; i < shopsSeedData.length; i++) {
      const s = shopsSeedData[i];
      const owner = createdVendors[i];

      const shop = await shopModel.create({
        name: s.name,
        slug: s.slug,
        owner: owner._id,
        tagline: s.tagline,
        description: s.description,
        status: ShopStatus.ACTIVE,
        isActive: true,
        orderMethod: OrderMethod.BOTH,
        rating: 4.8 + Math.round(Math.random() * 2) / 10,
        ratingCount: 30 + Math.floor(Math.random() * 40),
        viewCount: 450 + Math.floor(Math.random() * 1200),
        settings: {
          branding: {
            logo: s.logo,
            coverImage: s.coverImage,
            showTestimonials: true,
            showFaqs: true,
            showStatistics: true,
          },
          contactInfo: {
            phoneNumber: s.phone,
            whatsappNumber: s.phone,
            email: s.email,
            storeAddress: `${s.address}، ${s.wilaya}`,
            workingHours: "السبت – الخميس: 09:00 إلى 19:30",
            facebookProfile: s.fb,
            instagramProfile: s.insta,
          },
        },
        googleMapsLink: "https://maps.google.com",
        faqs: [
          { question: "هل التوصيل متوفر لجميع الولايات؟", answer: "نعم، نضمن التوصيل السريع إلى باب منزلك في كافة الـ 58 ولاية جزائرية خلال 24 إلى 72 ساعة." },
          { question: "ما هي طرق الدفع المقبولة في المتجر؟", answer: "نوفر الدفع عند الاستلام (Cash on Delivery) بعد معاينة المنتج، وكذلك الدفع بالبطاقات البنكية CIB والذهبية." },
          { question: "هل المنتجات مضمونة؟ وما هي سياسة الإرجاع؟", answer: "جميع منتجاتنا أصلية 100% ومرفقة بضمان رسمي، وتتاح إمكانية الاستبدال أو الإرجاع خلال 7 أيام من الاستلام." },
        ],
        reviews: [
          { name: "أحمد بن عيسى", rating: 5, comment: "متجر ممتاز وسرعة قياسية في التوصيل لولاية وهران. المنتج أصلي وأنصح به بشدة!", createdAt: new Date() },
          { name: "نادية بلحاج", rating: 5, comment: "تعامل في القمة، التغليف محكم وجودة المنتج فاقت توقعاتي. شكراً لكم.", createdAt: new Date() },
          { name: "عبد القادر شريفي", rating: 5, comment: "أفضل تجربة شراء أونلاين في الجزائر، مصداقية تامة وسعر معقول جداً.", createdAt: new Date() },
        ],
      });

      // ربط المعرف بالبائع
      owner.shopId = shop._id;
      await owner.save();

      // ربط المدراء المساعدين بالمتاجر الأربعة الأولى
      if (i < createdManagers.length) {
        createdManagers[i].shopId = shop._id;
        await createdManagers[i].save();
      }

      createdShops.push(shop);
      console.log(`   ✅ تم إنشاء المتجر: ${shop.name} (${shop.slug})`);
    }

    // -------------------------------------------------------------
    // 7. إنشاء 52 منتجاً عالي الجودة ومفصل بدقة
    // -------------------------------------------------------------
    console.log("\n📦 إنشاء كتالوج المنتجات الـ 52 بالتفاصيل والخيارات والأسعار...");

    const productsCatalog = [
      // --- متجر تقنية بلس (0) ---
      {
        shopIdx: 0,
        category: "إلكترونيات",
        name: "آبل آيفون 16 برو ماكس (256 جيجابايت)",
        slug: "iphone-16-pro-max-256",
        price: 245000,
        discountPrice: 232000,
        stock: 18,
        images: [
          "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "الهاتف الأقوى مع شريحة A18 Pro وهيكل التيتانيوم المتين",
        description: "شاشة Super Retina XDR مقاس 6.9 إنش مع تكنولوجيا ProMotion، نظام كاميرات احترافي بدقة 48MP وزر التقاط الكاميرا الجديد.",
        highlights: ["شريحة A18 Pro الرائدة عالمياً", "هيكل تيتانيوم من الدرجة 5 خفيف ومقاوم", "كاميرا تليفوتوغرافي بتقريب 5x", "بطارية تدوم طوال اليوم حتى 33 ساعة"],
        specs: { "الشاشة": "6.9 إنش OLED 120Hz", "الذاكرة": "256GB NVMe", "المعالج": "Apple A18 Pro", "الوزن": "227 جرام" },
        options: [{ name: "اللون", values: ["تيتانيوم صحراوي", "تيتانيوم أسود", "تيتانيوم طبيعي"] }],
      },
      {
        shopIdx: 0,
        category: "إلكترونيات",
        name: "لابتوب آبل ماك بوك إير M3 (13 إنش)",
        slug: "macbook-air-m3-13",
        price: 198000,
        discountPrice: 185000,
        stock: 12,
        images: [
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تصميم فائق النحافة مع أداء معالج M3 الثوري",
        description: "جهاز عملي ومثالي للبرمجة والتصميم؛ بدون مروحة وهادئ تماماً مع بطارية تصل حتى 18 ساعة وشاشة Liquid Retina مذهلة.",
        highlights: ["شريحة M3 مع محرك عصبي 16 نواة", "سماكة 11.3 ملم فقط", "كاميرا FaceTime HD 1080p", "شحن MagSafe 3 السريع"],
        specs: { "المعالج": "Apple M3 (8 CPU / 10 GPU)", "الرام": "16GB موحدة", "التخزين": "512GB SSD", "البطارية": "حتى 18 ساعة" },
        options: [{ name: "اللون", values: ["سماوي ليلي (Midnight)", "رمادي فلكي", "فضي"] }],
      },
      {
        shopIdx: 0,
        category: "إلكترونيات",
        name: "سماعات سوني لاسلكية عازلة للضوضاء WH-1000XM5",
        slug: "sony-wh-1000xm5",
        price: 52000,
        discountPrice: 47500,
        stock: 25,
        images: [
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "عزل صوتي لا يضاهى وجودة صوت نقية عالية الدقة Hi-Res",
        description: "أفضل سماعات رأس في العالم لعزل الضجيج مع 8 ميكروفونات ومكبر صوت 30 مم وبطارية تدوم 30 ساعة مع شحن سريع فائق.",
        highlights: ["معالج V1 + QN1 المزدوج للعزل", "ميزة Speak-to-Chat التلقائية", "اتصال بجهازين في نفس الوقت عبر بلوتوث 5.2", "حقيبة حمل قابلة للطي"],
        specs: { "البطارية": "30 ساعة تشغيل", "الوزن": "250 جرام", "الشحن": "USB-C شحن سريع (3 دقائق = 3 ساعات)", "المدى": "10 أمتار" },
        options: [{ name: "اللون", values: ["أسود فاخر", "فضي بلاتينيوم", "أزرق منتصف الليل"] }],
      },
      {
        shopIdx: 0,
        category: "إلكترونيات",
        name: "سامسونج جالاكسي S24 ألترا (512 جيجابايت)",
        slug: "samsung-galaxy-s24-ultra",
        price: 215000,
        discountPrice: 199000,
        stock: 14,
        images: [
          "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "عصر الذكاء الاصطناعي Galaxy AI مع قلم S-Pen مدمج",
        description: "هيكل من التيتانيوم وكاميرا احترافية بدقة 200 ميجابكسل وشاشة مسطحة تماماً فائقة السطوع 2600 شمعة.",
        highlights: ["ميزات الذكاء الاصطناعي Galaxy AI المتقدمة", "كاميرا 200MP مع تقريب فائق 100x", "معالج Snapdragon 8 Gen 3 for Galaxy", "قلم S-Pen للكتابة والرسم بدقة"],
        specs: { "الشاشة": "6.8 إنش Dynamic AMOLED 2X", "الذاكرة": "512GB", "الرام": "12GB", "البطارية": "5000mAh" },
        options: [{ name: "اللون", values: ["تيتانيوم رمادي", "تيتانيوم أسود", "تيتانيوم بنفسجي"] }],
      },
      {
        shopIdx: 0,
        category: "إلكترونيات",
        name: "ساعة آبل الذكية الجيل التاسع Apple Watch Series 9",
        slug: "apple-watch-series-9",
        price: 68000,
        discountPrice: 62000,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تحكم بدون لمس عبر النقر المزدوج وشاشة أكثر سطوعاً",
        description: "مستشعرات دقيقة لتخطيط القلب، قياس الأكسجين، وتتبع النوم وتمارين اللياقة مع ميزة العثور الدقيق على هاتفك.",
        highlights: ["حركة النقر المزدوج السحرية Double Tap", "شريحة S9 القوية", "شاشة ساطعة حتى 2000 شمعة", "مقاومة للماء حتى عمق 50 متراً"],
        specs: { "المقاس": "45 ملم", "الهيكل": "ألومنيوم فضاء", "البطارية": "18 ساعة مع نمط حفظ الطاقة حتى 36 ساعة" },
        options: [{ name: "المقاس", values: ["45mm", "41mm"] }],
      },

      // --- متجر عالم الموضة (1) ---
      {
        shopIdx: 1,
        category: "أزياء وموضة",
        name: "بدلة رجالية كلاسيكية إيطالية (Slim Fit)",
        slug: "mens-classic-italian-suit",
        price: 36000,
        discountPrice: 29900,
        stock: 30,
        images: [
          "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "خياطة متقنة وقماش صوف إيطالي عالي الجودة للأعراس والمناسبات",
        description: "بدلة تتكون من سترة وبنطال بقصة سليم فيت عصرية؛ تمنحك إطلالة راقية في الاجتماعات والمناسبات الرسمية.",
        highlights: ["قماش صوف طبيعي مريح وغير مجعد", "بطانة حريرية ناعمة", "قصة إيطالية متناسقة مع الجسم", "أزرار أنيقة مصقولة"],
        specs: { "الخامة": "70% صوف، 30% فسكوز", "القصة": "Slim Fit", "الصناعة": "إيطاليا" },
        options: [
          { name: "المقاس", values: ["48 (M)", "50 (L)", "52 (XL)", "54 (XXL)"] },
          { name: "اللون", values: ["كحلي داكن", "رمادي فحمي", "أسود ملكي"] },
        ],
      },
      {
        shopIdx: 1,
        category: "أزياء وموضة",
        name: "حذاء جلدي رسمي أكسفورد أصلي (جلد طبيعي)",
        slug: "mens-oxford-leather-shoes",
        price: 18500,
        discountPrice: 15500,
        stock: 22,
        images: [
          "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "مصنوع يدوياً من الجلد الطبيعي مع نعل مريح ومقاوم للانزلاق",
        description: "حذاء أكسفورد كلاسيكي كلاسيكي يجمع بين الفخامة والراحة طوال اليوم بفضل الفرشة الطبية المدمجة.",
        highlights: ["جلد عجل طبيعي 100%", "نعل خارجي خياطة Goodyear", "فرشة طبية داخلية مريحة للمشي", "لون بني كلاسيكي مدهون يدوياً"],
        specs: { "الخامة": "جلد طبيعي 100%", "النعل": "مطاط مقوى + جلد", "المنشأ": "صناعة حرفية يدوية" },
        options: [{ name: "المقاس", values: ["40", "41", "42", "43", "44"] }],
      },
      {
        shopIdx: 1,
        category: "أزياء وموضة",
        name: "فستان سهرة نسائي تركي راقي بتطريز يدوي",
        slug: "luxury-turkish-evening-dress",
        price: 42000,
        discountPrice: 38000,
        stock: 15,
        images: [
          "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تصميم أنثوي ساحر بأقمشة الشيفون والحرير التركي",
        description: "فستان طويل للمناسبات والأفراح، قصة ملكية أنيقة مع تطريز راقٍ على الصدر والأكمام يمنحك حضوراً مميزاً.",
        highlights: ["أقمشة فاخرة لا تشف", "تطريز يدوي متقن بالكريستال", "سحاب خلفي مخفي وانسيابي", "قصة مريحة وحزام خصر متناسق"],
        specs: { "الخامة": "شيفون حريري مطرز", "الطول": "طويل كامل", "الصناعة": "تركيا" },
        options: [{ name: "المقاس", values: ["38 (S)", "40 (M)", "42 (L)", "44 (XL)"] }],
      },
      {
        shopIdx: 1,
        category: "أزياء وموضة",
        name: "حقيبة يد نسائية فاخرة من الجلد الطبيعي",
        slug: "luxury-leather-handbag",
        price: 24000,
        discountPrice: 19800,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "إكسسوار يومي فاخر يكمل أناقتك مع حزام كتف إضافي",
        description: "حقيبة جلدية أنيقة متعددة الجيوب الداخلية لتنظيم أغراضك بسهولة، مع قفل ذهبي مضاد للصدأ.",
        highlights: ["جلد طبيعي منقوش بملمس ناعم", "إكسسوارات معدنية ذهبية مطلية", "سعة واسعة مع تقسيم داخلي منظم", "حزام كتف جلدي قابل للتعديل"],
        specs: { "الأبعاد": "30x22x12 سم", "الخامة": "جلد طبيعي", "الوزن": "650 جرام" },
        options: [{ name: "اللون", values: ["بيج كريمي", "أسود كلاسيكي", "بني كونياك"] }],
      },
      {
        shopIdx: 1,
        category: "أزياء وموضة",
        name: "سترة جلدية رجالية أصلية من جلد الخراف",
        slug: "mens-lambskin-leather-jacket",
        price: 28000,
        discountPrice: 24500,
        stock: 16,
        images: [
          "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "دفء ومظهر عصري جذاب يدوم لسنوات",
        description: "سترة بايكر كلاسيكية مصنوعة من أجود أنواع جلد الخراف الطبيعي، خفيفة الوزن وتمنحك دفئاً ممتازاً.",
        highlights: ["جلد خراف طبيعي 100% ناعم الملمس", "سحابات YKK معدنية قوية", "جيوب متعددة بسحاب آمن", "بطانة حرارية خفيفة ومريحة"],
        specs: { "الخامة": "جلد خراف طبيعي", "البطانة": "بوليستر قطني", "الصناعة": "مستورد" },
        options: [{ name: "المقاس", values: ["M", "L", "XL", "XXL"] }],
      },

      // --- متجر بيت الرياضة (2) ---
      {
        shopIdx: 2,
        category: "رياضة ولياقة",
        name: "حذاء نايكي للجري والماراثون Nike Air Zoom Pegasus 40",
        slug: "nike-air-zoom-pegasus-40",
        price: 26000,
        discountPrice: 22500,
        stock: 35,
        images: [
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "مرونة فائقة ودعم مثالي لكل خطوة لعدائي المسافات الطويلة",
        description: "الحذاء الأيقوني للجري بتقنية Zoom Air المزدوجة التي تمنحك استعادة طاقة ديناميكية وتخفيف الصدمات على الركبتين.",
        highlights: ["وحدتا Zoom Air في المقدمة والكعب", "نسيج شبكي علوي يسمح بتهوية القدمين", "نعل مطاطي بنمط وافل للثبات التام", "بطانة مريحة تحت الكاحل"],
        specs: { "الوزن": "285 جرام", "الاستخدام": "جري، نادي، استخدام يومي", "الماركة": "Nike أصلية" },
        options: [
          { name: "المقاس", values: ["41", "42", "43", "44", "45"] },
          { name: "اللون", values: ["أحمر رياضي", "أسود مع أبيض", "أزرق سماوي"] },
        ],
      },
      {
        shopIdx: 2,
        category: "رياضة ولياقة",
        name: "مجموعة أوزان قابلة للتعديل 40 كجم مع حقيبة",
        slug: "adjustable-dumbbell-set-40kg",
        price: 32000,
        discountPrice: 28000,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "نادي رياضي متكامل في منزلك لتمارين القوة وبناء العضلات",
        description: "أقراص حديد مطلية بالكروم والكروم مع قضيب توصيل لتحويل الدامبلز إلى بار طويل لتمارين الصدر والأكتاف والأرجل.",
        highlights: ["أوزان متنوعة من 0.5 كجم إلى 5 كجم", "قضيب توصيل مبطن إسفنجياً مريح للرقبة", "أقفال نجمية آمنة تمنع الانزلاق", "حقيبة بلاستيكية متينة مع عجلات"],
        specs: { "الوزن الإجمالي": "40 كجم", "المادة": "حديد صلب مطلي", "الملحقات": "2 بار دامبل، 1 وصلة بار، 4 أقفال" },
        options: [{ name: "الوزن", values: ["40 كجم", "30 كجم", "20 كجم"] }],
      },
      {
        shopIdx: 2,
        category: "رياضة ولياقة",
        name: "دراجة تدريب رياضية منزلية احترافية مغناطيسية",
        slug: "magnetic-exercise-bike",
        price: 48000,
        discountPrice: 42000,
        stock: 10,
        images: [
          "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "حرق السعرات وشد الجسم بصمت تام داخل منزلك",
        description: "دراجة ثابتة بنظام مقاومة مغناطيسي صامت تماماً، شاشة رقمية لقياس السرعة والمسافة والسعرات ونبضات القلب.",
        highlights: ["8 مستويات مقاومة مغناطيسية سلسة", "مقعد مريح قابل للتعديل أفقياً ورأسياً", "شاشة LCD مع حامل للهاتف والتابلت", "عجلات سفلية لسهولة النقل والتخزين"],
        specs: { "أقصى وزن للمستخدم": "130 كجم", "الوزن": "32 كجم", "نظام المقاومة": "مغناطيسي صامت" },
        options: [{ name: "اللون", values: ["أسود مع أحمر", "أسود مع أصفر"] }],
      },
      {
        shopIdx: 2,
        category: "رياضة ولياقة",
        name: "سوار اللياقة البدنية الذكي Xiaomi Smart Band 8",
        slug: "xiaomi-smart-band-8",
        price: 9500,
        discountPrice: 8200,
        stock: 40,
        images: [
          "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "شاشة AMOLED ملونة وتتبع أكثر من 150 نمطاً رياضياً",
        description: "بطارية تدوم حتى 16 يوماً، قياس نبضات القلب ومستوى الأكسجين في الدم SpO2 المستمر ومقاومة الماء 5ATM.",
        highlights: ["شاشة AMOLED بمعدل تحديث 60Hz فائق النعومة", "شحن مغناطيسي سريع في ساعة واحدة", "أكثر من 200 واجهة شاشة مخصصة", "تتبع دقيق لجودة النوم ومستوى التوتر"],
        specs: { "الشاشة": "1.62 إنش AMOLED", "البطارية": "حتى 16 يوماً", "مقاومة الماء": "50 متراً (5ATM)" },
        options: [{ name: "لون الحزام", values: ["أسود كربوني", "ذهبي فاتح", "أخضر عسكري"] }],
      },
      {
        shopIdx: 2,
        category: "رياضة ولياقة",
        name: "حقيبة ظهر رياضية مضادة للماء مع جيب للأحذية",
        slug: "waterproof-gym-backpack",
        price: 7800,
        discountPrice: 6500,
        stock: 30,
        images: [
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "رفيقك اليومي للنادي والتمارين بتصميم عملي ومتين",
        description: "حقيبة واسعة بسعة 35 لتر، تحتوي على جيب منفصل ومهوى للأحذية، وجيب مخصص للملابس الرطبة.",
        highlights: ["قماش أكسفورد عالي الكثافة مقاوم للماء", "جيب سفلي مخصص للأحذية بفتحات تهوية", "أحزمة كتف مبطنة ومريحة للظهر", "سحابات مزدوجة سريعة وسلسة"],
        specs: { "السعة": "35 لتر", "الأبعاد": "48x30x20 سم", "الخامة": "أكسفورد مضاد للماء" },
        options: [{ name: "اللون", values: ["رمادي غامق", "أسود رياضي", "كحلي"] }],
      },

      // --- متجر مطبخ الشيف العصري (3) ---
      {
        shopIdx: 3,
        category: "منزل ومطبخ",
        name: "ماكينة قهوة ديلونجي ديديكا الإيطالية DeLonghi Dedica",
        slug: "delonghi-dedica-espresso-machine",
        price: 54000,
        discountPrice: 48500,
        stock: 14,
        images: [
          "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "إسبريسو وكابتشينو كريمي احترافي كأفضل مقاهي روما",
        description: "تصميم مدمج نحيف 15 سم فقط، ضغط مضخة 15 بار إيطالية حقيقية مع ذراع تبخير الحليب لصنع ألذ رغوة لاتيه وكابتشينو.",
        highlights: ["مضخة ضغط 15 بار عالية الجودة", "تسخين فائق السرعة بنظام ثيرموبلوك في 40 ثانية", "ذراع تبخير حليب احترافي Adjustable Cappuccino", "هيكل معدني فاخر بالكامل من الفولاذ المقاوم للصدأ"],
        specs: { "القدرة": "1300 واط", "خزان الماء": "1.1 لتر قابل للإزالة", "الصناعة": "إيطاليا DeLonghi" },
        options: [{ name: "اللون", values: ["فضي ستانلس", "أحمر إيطالي", "أسود مطفي"] }],
      },
      {
        shopIdx: 3,
        category: "منزل ومطبخ",
        name: "قلاية هوائية ذكية فيليبس XXL بدون زيت (7.2 لتر)",
        slug: "philips-airfryer-xxl-7-2l",
        price: 38000,
        discountPrice: 33500,
        stock: 18,
        images: [
          "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "طعام صحي ومقرمش بدهون أقل بنسبة 90% لجميع أفراد العائلة",
        description: "تقنية Rapid Air لإزالة الدهون الزائدة، سعة عملاقة تكفي دجاجة كاملة أو 1.5 كجم بطاطس مقلية بلمسة زر واحدة.",
        highlights: ["سعة ضخمة 7.2 لتر تكفي 6 أفراد", "شاشة لمس ذكية مع 16 برنامج طهي جاهز", "تطبيق NutriU مع مئات الوصفات اللذيذة", "سلة غير لاصقة سهلة الغسل في غسالة الأطباق"],
        specs: { "السعة": "7.2 لتر", "القوة": "2000 واط", "التحكم": "شاشة لمس رقمية" },
        options: [{ name: "اللون", values: ["أسود مع لمسات نحاسية", "أبيض ناصع"] }],
      },
      {
        shopIdx: 3,
        category: "منزل ومطبخ",
        name: "طقم أواني طهي جرانيت تركي أصلي 9 قطع",
        slug: "turkish-granite-cookware-set-9pcs",
        price: 29000,
        discountPrice: 25000,
        stock: 22,
        images: [
          "https://images.unsplash.com/photo-1584990347449-399a9a304e76?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "طهي صحي غير لاصق ومقاوم للخدش خالٍ تماماً من المواد الضارة PFOA",
        description: "يتكون من 3 قدور بأحجام مختلفة مع أغطية زجاجية حرارية، مقلاة، وطاجين، مصبوب من الألومنيوم السميك ومطلي بـ 5 طبقات جرانيت ألماني.",
        highlights: ["طبقات جرانيت حجرية مقاومة للالتصاق والخدش", "توزيع حراري متساوٍ يوفر استهلاك الغاز والكهرباء", "مقابض مريحة عازلة للحرارة تماماً", "أغطية زجاجية مقواة مع فتحة لتصريف البخار"],
        specs: { "عدد القطع": "9 قطع", "الخامة": "جرانيت تركي فاخر", "السمك": "4.5 ملم" },
        options: [{ name: "اللون", values: ["رمادي حجري", "بيج لؤلؤي", "أسود رخامي"] }],
      },
      {
        shopIdx: 3,
        category: "منزل ومطبخ",
        name: "عجانة ومضرب كهربائي احترافي سعة 6.5 لتر (1500 واط)",
        slug: "stand-mixer-professional-6-5l",
        price: 22000,
        discountPrice: 18900,
        stock: 16,
        images: [
          "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "عجن ثقيل للمخبوزات والحلويات والخبز الجزائري بسهولة وسرعة",
        description: "محرك قوي جداً 1500 واط مع وعاء كبير من الستانلس ستيل و3 رؤوس معدنية (مضرب كروي، خطاف عجن ثقيل، ومضرب تقليب).",
        highlights: ["محرك نحاسي قوي 1500W مع 6 سرعات ونبض", "وعاء ستانلس ستيل غذائي مع مقبض مريح", "قواعد تثبيت مطاطية تمنع الاهتزاز أثناء العجن", "غطاء شفاف مضاد لتطاير الدقيق مع فتحة إضافة"],
        specs: { "السعة": "6.5 لتر", "القوة": "1500 واط", "الملحقات": "3 مضارب معدنية + ملعقة سباتولا" },
        options: [{ name: "اللون", values: ["فضي ميتاليك", "أحمر كرزي", "أسود ملكي"] }],
      },
      {
        shopIdx: 3,
        category: "منزل ومطبخ",
        name: "طقم سكاكين الشيف الياباني الفاخر 8 قطع من دمشق ستيل",
        slug: "japanese-chef-knives-set-8pcs",
        price: 16500,
        discountPrice: 13900,
        stock: 25,
        images: [
          "https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "حدة حلاقة استثنائية مع مظهر دمشقي رخامي أنيق وقبضة خشبية",
        description: "شفرات فولاذية عالية الكربون تحتفظ بحدتها لسنوات، مثالية لتقطيع اللحوم والخضار والأسماك بمنتهى الدقة والسهولة.",
        highlights: ["فولاذ ياباني فائق الصلابة 7Cr17Mov", "حدة قطع ليزرية بزاوية 15 درجة", "مقابض خشب باكوود مريحة ومقاومة للماء", "علبة هدايا فاخرة مناسبة للإهداء"],
        specs: { "عدد القطع": "8 سكاكين مختلفة المهام", "الصلابة": "58±2 HRC", "المقبض": "خشب صلب Pakkawood" },
        options: [{ name: "الموديل", values: ["نقش دمشقي كلاسيكي", "أسود كربوني"] }],
      },

      // --- متجر قصر العطور والجمال (4) ---
      {
        shopIdx: 4,
        category: "عطور وجمال",
        name: "عطر نيش ديور سوفاج إكسير Sauvage Elixir (60 مل)",
        slug: "dior-sauvage-elixir-60ml",
        price: 29000,
        discountPrice: 26500,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تركيز أسطوري فائق وفخامة شرقية آسرة لا تُنسى",
        description: "عطر رجالي شديد التركيز يجمع بين انتعاش الجريب فروت ونفحات التوابل الدافئة وقلب اللافندر الغني مع قاعدة خشب الصندل.",
        highlights: ["تركيز نيش فائق الثبات يدوم لأيام", "فوحان استثنائي يجذب الأنظار", "زجاجة زرقاء كحلية فاخرة محفورة بدقة", "أصلي 100% ومستورد من فرنسا"],
        specs: { "الحجم": "60 مل", "التركيز": "Elixir Parfum", "الخط العطري": "أروماتك سبايسي وود" },
        options: [{ name: "الحجم", values: ["60 مل", "100 مل"] }],
      },
      {
        shopIdx: 4,
        category: "عطور وجمال",
        name: "عطر شانيل كوكو ماديموزيل النسائي Coco Mademoiselle (100 مل)",
        slug: "chanel-coco-mademoiselle-100ml",
        price: 32000,
        discountPrice: 28500,
        stock: 15,
        images: [
          "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "أيقونة الأنوثة الفرنسية العصرية برائحة منعشة وجذابة",
        description: "عطر شرقي مفعم بالحيوية، يبدأ بنفحات البرتقال المنعش، يليه قلب من الياسمين والورد، ويرتكز على الباتشولي ونجيل الهند النقي.",
        highlights: ["العطر الأكثر مبيعاً والأعلى تقييماً في العالم", "ثبات عالي يدوم طوال اليوم", "مناسب لجميع فصول السنة والمناسبات", "أصلي مع الباركود وتغليف المصنع"],
        specs: { "الحجم": "100 مل", "التركيز": "Eau de Parfum", "الماركة": "Chanel Paris" },
        options: [{ name: "الحجم", values: ["100 مل", "50 مل"] }],
      },
      {
        shopIdx: 4,
        category: "عطور وجمال",
        name: "سيروم الهيالورونيك وفيتامين C لنضارة البشرة من La Roche-Posay",
        slug: "la-roche-posay-hyalu-b5-serum",
        price: 7800,
        discountPrice: 6900,
        stock: 40,
        images: [
          "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "ترطيب عميق ومحاربة التجاعيد واستعادة نضارة ومرونة البشرة",
        description: "تركيبة فريدة بحمض الهيالورونيك النقي وفيتامين B5 تعمل على ملء الخطوط الرفيعة وترميم حاجز البشرة خلال 4 ساعات فقط.",
        highlights: ["مناسب لجميع أنواع البشرة حتى الحساسة", "قوام مائي خفيف يمتص بسرعة بدون لمعان دهني", "مختبر طبياً من أطباء الجلدية في فرنسا", "نتائج ملموسة لنضارة البشرة في أسبوع واحد"],
        specs: { "الحجم": "30 مل", "المكونات الأساسية": "Hyaluronic Acid + Vitamin B5", "الصناعة": "فرنسا" },
        options: [{ name: "النوع", values: ["Hyalu B5 (ترطيب ونضارة)", "Pure Vitamin C10 (إشراقة)"] }],
      },
      {
        shopIdx: 4,
        category: "عطور وجمال",
        name: "مجموعة العناية الفاخرة بزيت الأرغان الطبيعي 4 قطع",
        slug: "organic-argan-oil-care-set",
        price: 9200,
        discountPrice: 7900,
        stock: 30,
        images: [
          "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "عناية متكاملة بالشعر والبشرة بذهب الطبيعة الخالص",
        description: "مجموعة طبيعية 100% تضم شامبو، بلسم، قناع مغذي، وسيروم زيت أرغان خام معصور على البارد لتغذية الشعر الجاف وترميم الأطراف.",
        highlights: ["خالية تماماً من السلفات والبارابين والسيليكون", "ترطيب فائق للشعر التالف والمصبوغ", "تمنح لمعاناً وحريرية طبيعية لا تقاوم", "مناسبة للشعر المعالج بالبروتين والكيراتين"],
        specs: { "المحتويات": "4 عبوات كاملة الحجم", "المكون": "زيت أرغان عضوي نقي 100%" },
        options: [{ name: "المجموعة", values: ["مجموعة الشعر التالف", "مجموعة الترطيب المكثف"] }],
      },
      {
        shopIdx: 4,
        category: "عطور وجمال",
        name: "عطر العود الملكي الملكي Royal Oud (100 مل)",
        slug: "royal-oud-oriental-perfume",
        price: 18500,
        discountPrice: 15500,
        stock: 25,
        images: [
          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "مزيج ساحر من دهن العود الكمبودي والعنبر والمسك الأبيض",
        description: "عطر شرقي فاخر للجنسين يعكس الهيبة والوقار، يبدأ بنفحات الزعفران الملكي مع قلب العود المعتق وقاعدة عنبرية ثقيلة وفواحة.",
        highlights: ["ثبات ممتاز يدوم أكثر من 48 ساعة على الملابس", "رائحة شرقية دافئة تناسب الشتاء والمناسبات الخاصة", "زجاجة كريستالية محفورة بزخارف ذهبية إسلامية", "فوحان قوي ومهيب"],
        specs: { "الحجم": "100 مل", "التركيز": "Eau de Parfum Intense" },
        options: [{ name: "الحجم", values: ["100 مل", "50 مل"] }],
      },

      // --- متجر عالم الأطفال (5) ---
      {
        shopIdx: 5,
        category: "أطفال وألعاب",
        name: "سيارة جيب كهربائية للأطفال دفع رباعي 4x4 مع ريموت تحكم",
        slug: "kids-electric-jeep-4x4",
        price: 46000,
        discountPrice: 39900,
        stock: 12,
        images: [
          "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "مغامرة لا تنتهي مع بطارية قوية 12V وإضاءة LED وموسيقى بلوتوث",
        description: "سيارة جيب فخمة لطفلك بمحركات دفع رباعية، أبواب تفتح، حزام أمان، وريموت كنترول للتحكم الأبوي عن بعد حتى مسافة 30 متراً.",
        highlights: ["4 محركات قوية تجتاز الطرق الوعرة والعشب", "بطارية 12V قابلة للشحن تدوم حتى ساعتين لعب متواصل", "نظام تعليق هيدروليكي مريح لامتصاص الصدمات", "مدخل USB وبلوتوث لتشغيل أغاني الأطفال المفضلة"],
        specs: { "السن المناسب": "من 2 إلى 8 سنوات", "أقصى حمولة": "45 كجم", "السرعة": "3 إلى 7 كم/ساعة" },
        options: [{ name: "اللون", values: ["أحمر ناري", "أسود ملكي", "أبيض لؤلؤي"] }],
      },
      {
        shopIdx: 5,
        category: "أطفال وألعاب",
        name: "عربة أطفال خفيفة الوزن قابلة للطي بضغطة زر للسفر",
        slug: "compact-travel-baby-stroller",
        price: 24000,
        discountPrice: 21000,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تصميم مدمج يُسمح بإدخاله كحقيبة يد داخل كابينة الطائرة",
        description: "عربة مريحة وسلسة للغاية مع مقعد متعدد الوضعيات حتى النوم الكامل، ومظلة واقية من الشمس UV50+، ومكابح قدم سريعة وآمنة.",
        highlights: ["طي وفتح بيد واحدة بضغطة زر سحرية", "وزن فائق الخفة 5.8 كجم فقط", "عجلات دوارة 360 درجة مع ممتصات صدمات", "سلة تخزين سفلية واسعة للأغراض"],
        specs: { "الوزن": "5.8 كجم", "العمر": "من الولادة حتى 4 سنوات (22 كجم)", "الخامة": "ألومنيوم طيران + قماش كتان ناعم" },
        options: [{ name: "اللون", values: ["رمادي ميتاليك", "أسود فحمي", "بيج أنيق"] }],
      },
      {
        shopIdx: 5,
        category: "أطفال وألعاب",
        name: "طاولة ألعاب الليغو والمكعبات التعليمية الذكية 3 في 1",
        slug: "lego-activity-table-3-in-1",
        price: 13500,
        discountPrice: 11800,
        stock: 25,
        images: [
          "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تنمي ذكاء وإبداع طفلك مع أكثر من 300 قطعة تركيب ملونة",
        description: "طاولة متعددة الاستخدامات: وجه لتركيب المكعبات، وجه أملس للرسم والدراسة، ومساحة داخلية للعب بالرمل أو الماء مع كرسيين متينين.",
        highlights: ["تحتوي على 300+ قطعة مكعبات ملونة عالية الجودة", "تساعد على تقوية التركيز والمهارات الحركية الدقيقة", "بلاستيك ABS صحي وآمن وخالٍ من الحواف الحادة", "تشمل كرسيين مريحين مناسبين لقامة الأطفال"],
        specs: { "الأبعاد": "50x50x45 سم", "المادة": "بلاستيك ABS بيئي آمن", "الملحقات": "طاولة + كرسيان + 300 مكعب" },
        options: [{ name: "الموديل", values: ["الألوان الزاهية", "ألوان الباستيل الهادئة"] }],
      },
      {
        shopIdx: 5,
        category: "أطفال وألعاب",
        name: "دبدوب محشو عملاق ناعم وفاخر (120 سم)",
        slug: "giant-plush-teddy-bear-120cm",
        price: 8500,
        discountPrice: 7200,
        stock: 30,
        images: [
          "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "هدية الأحلام للأطفال والمناسبات بملمس مخملي فائق النعومة",
        description: "دب لطيف بحجم عملاق 120 سم، محشو بقطن PP نقي عالي الجودة مضاد للحساسية وآمن 100% للأطفال الصغار.",
        highlights: ["حجم عملاق 1.2 متر محبب جداً للأطفال", "فرو مخملي ناعم لا يتساقط", "حشوة قطنية مرنة لا تتكتل بالغسيل", "عيون مطرزة بأمان لا تنفصل"],
        specs: { "الطول": "120 سم", "الخامة": "مخمل ناعم + قطن PP صحي", "الوزن": "2.2 كجم" },
        options: [{ name: "اللون", values: ["بني كلاسيكي", "أبيض ثلجي", "وردي ناعم"] }],
      },
      {
        shopIdx: 5,
        category: "أطفال وألعاب",
        name: "طقم ملابس رضع قطني عضوي كامل 7 قطع",
        slug: "organic-cotton-baby-clothing-set-7pcs",
        price: 6500,
        discountPrice: 5500,
        stock: 35,
        images: [
          "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "نعومة فائقة لبشرة حديثي الولادة الحساسة من القطن العضوي 100%",
        description: "طقم متكامل يضم سالوبيت، بودي داخلي، بنطال، قبعة، قفازات، ومريلة، خالي من الأصباغ والمواد الكيميائية.",
        highlights: ["قطن عضوي طبيعي 100% مسامي ومضاد للتحسس", "أزرار كبس خالية من النيكل لسهولة التبديل", "درزات خياطة مسطحة لا تحتك ببشرة الطفل", "علبة كرتونية أنيقة مناسبة كهدية مباركة مولود"],
        specs: { "الخامة": "قطن عضوي 100%", "المقاسات": "0-3 أشهر، 3-6 أشهر" },
        options: [{ name: "المقاس", values: ["0-3 أشهر", "3-6 أشهر"] }],
      },

      // --- متجر ديجيتال زون قيمنق (6) ---
      {
        shopIdx: 6,
        category: "ألعاب وقيمنق",
        name: "شاشة ألعاب منحنية سامسونج أوديسي G7 (27 إنش 240Hz)",
        slug: "samsung-odyssey-g7-27-240hz",
        price: 88000,
        discountPrice: 79900,
        stock: 10,
        images: [
          "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "انحناء أسطوري 1000R وسرعة استجابة خاطفة 1ms بمعدل 240Hz",
        description: "دقة QHD 2K مذهلة مع تقنية QLED للألوان الواقعية، ودعم G-Sync و FreeSync Premium Pro لمنع تمزق الإطارات تماماً.",
        highlights: ["انحناء 1000R مطابق تماماً لمجال رؤية العين البشرية", "معدل تحديث 240Hz فائق السلاسة", "زمن استجابة فوري 1ms (GtG)", "إضاءة خلفية CoreSync التفاعلية"],
        specs: { "الدقة": "2560x1440 (2K QHD)", "اللوحة": "VA QLED", "السطوع": "HDR600", "المنافذ": "DisplayPort 1.4 + HDMI 2.0" },
        options: [{ name: "المقاس", values: ["27 إنش", "32 إنش"] }],
      },
      {
        shopIdx: 6,
        category: "ألعاب وقيمنق",
        name: "لوحة مفاتيح ميكانيكية قيمنق Razer BlackWidow V4 Pro",
        slug: "razer-blackwidow-v4-pro-keyboard",
        price: 34000,
        discountPrice: 29500,
        stock: 18,
        images: [
          "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "إضاءة Chroma RGB غامرة مع مفاتيح ميكانيكية خضراء نقية",
        description: "لوحة ألعاب متكاملة مع قرص تحكم دوار Razer Command Dial، 8 مفاتيح ماكرو مخصصة، ومسند معصم مريح مبطن بإضاءة سفلية.",
        highlights: ["مفاتيح Razer Green الميكانيكية بضغطة واضحة وسريعة", "معدل استطلاع 8000Hz لأسرع استجابة مدخلات في العالم", "إضاءة سفلية خافتة Underglow محيطية", "هيكل من سبائك الألومنيوم المستخدمة في الطيران"],
        specs: { "نوع المفاتيح": "Razer Green Clicky", "الاتصال": "كابل USB-C مجدول قابل للفصل", "الإضاءة": "RGB لكل مفتاح" },
        options: [{ name: "نوع السويتش", values: ["Green Clicky (صوت مسموع)", "Yellow Linear (صامت وسريع)"] }],
      },
      {
        shopIdx: 6,
        category: "ألعاب وقيمنق",
        name: "فأرة ألعاب لاسلكية لوجيتك Logitech G Pro X Superlight 2",
        slug: "logitech-g-pro-x-superlight-2",
        price: 26000,
        discountPrice: 22800,
        stock: 22,
        images: [
          "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "وزن خفيف بشكل لا يصدق 60 جرام فقط مع مستشعر HERO 2 بدقة 32K",
        description: "الفأرة المفضلة لأبطال ألعاب الشوتر والرياضات الإلكترونية؛ مفاتيح Lightforce الهجينة وبطارية تدوم حتى 95 ساعة لعب متواصل.",
        highlights: ["وزن ريشة 60 جرام بدون ثقوب في الهيكل", "مستشعر HERO 2 الأحدث بدقة تتجاوز 32,000 DPI", "تقنية Lightspeed اللاسلكية المعتمدة في البطولات", "قواعد PTFE نقية بدون إضافات لانزلاق سلس كالحرير"],
        specs: { "الوزن": "60 جرام", "المستشعر": "HERO 2 32,000 DPI", "البطارية": "95 ساعة", "الشحن": "USB-C" },
        options: [{ name: "اللون", values: ["أسود مطفي", "أبيض ناصع", "وردي فاقع"] }],
      },
      {
        shopIdx: 6,
        category: "ألعاب وقيمنق",
        name: "كرسي قيمنق احترافي مريح مع وسادة مساج ودعم أسفل الظهر",
        slug: "professional-ergonomic-gaming-chair",
        price: 35000,
        discountPrice: 29900,
        stock: 15,
        images: [
          "https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "راحة استثنائية لجلسات اللعب الطويلة مع انحناء حتى 180 درجة",
        description: "هيكل فولاذي متين مع إسفنج عالي الكثافة محقون بالبارد، جلد PU مسامي ومساند ذراعين 4D قابلة للتعديل في جميع الاتجاهات.",
        highlights: ["انحناء كامل للظهر حتى 180 درجة للقيلولة", "وسادة قطنية مع محرك مساج USB مدمج", "مكبس غازي من الفئة 4 عالي الأمان معتمد من TÜV", "عجلات نايلون ناعمة تحمي الأرضيات من الخدوش"],
        specs: { "أقصى حمولة": "150 كجم", "الهيكل": "فولاذ صلب 1.5 ملم", "مساند الذراعين": "4D متعددة الاتجاهات" },
        options: [{ name: "اللون", values: ["أسود مع أحمر", "أسود مع أزرق", "أسود بالكامل Stealth"] }],
      },
      {
        shopIdx: 6,
        category: "ألعاب وقيمنق",
        name: "سماعة ألعاب لاسلكية محيطية HyperX Cloud III Wireless",
        slug: "hyperx-cloud-iii-wireless-headset",
        price: 28000,
        discountPrice: 24500,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "بطارية أسطورية تصل حتى 120 ساعة وصوت DTS Headphone:X محيطي",
        description: "الراحة الأسطورية الشهيرة لـ HyperX مع وسائد أذن ميموري فوم فائقة النعومة وميكروفون نقي مانع للضوضاء بدقة 10 مم.",
        highlights: ["بطارية عملاقة تعمل حتى 120 ساعة بشحنة واحدة", "صوت مكاني DTS Spatial Audio لتحديد خطوات الأعداء", "مكبرات صوت داخلية بزاوية 53 مم صوت جهوري قوي", "متوافقة مع PC و PS5 و Nintendo Switch والهواتف"],
        specs: { "الاتصال": "لاسلكي 2.4GHz منخفض التأخير", "البطارية": "120 ساعة", "الوزن": "330 جرام" },
        options: [{ name: "اللون", values: ["أسود مع أحمر كلاسيكي", "أسود بالكامل"] }],
      },

      // --- متجر إليجانس للساعات والمجوهرات (7) ---
      {
        shopIdx: 7,
        category: "ساعات ومجوهرات",
        name: "ساعة سويسرية أوتوماتيكية تيسو Tissot PRX Powermatic 80",
        slug: "tissot-prx-powermatic-80",
        price: 98000,
        discountPrice: 89000,
        stock: 12,
        images: [
          "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تصميم كلاسيكي متكامل من السبعينيات مع حركة أوتوماتيكية باحتياطي 80 ساعة",
        description: "قرص منقوش بنمط وافل هندسي، زجاج ياقوتي مضاد للخدش مع طلاء مضاد للانعكاس وسوار فولاذي انسيابي متصل بالهيكل.",
        highlights: ["حركة سويسرية سويسرية باحتياطي طاقة 80 ساعة", "زجاج زفير ياقوتي غير قابل للخدش نهائياً", "مقاومة للماء حتى ضغط 10 بار (100 متر)", "غطاء خلفي شفاف يستعرض تروس الساعة الدقيقة"],
        specs: { "القطر": "40 ملم", "الحركة": "Swiss Powermatic 80", "المادة": "فولاذ مقاوم للصدأ 316L" },
        options: [{ name: "لون المينا", values: ["أزرق بحري كلاسيكي", "أخضر زمردي", "أسود أنثراسيت"] }],
      },
      {
        shopIdx: 7,
        category: "ساعات ومجوهرات",
        name: "سوار نسائي من الفضة الإسترلينية 925 مع حبات الزركون السويسري",
        slug: "sterling-silver-925-tennis-bracelet",
        price: 14500,
        discountPrice: 12000,
        stock: 25,
        images: [
          "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تألق ماسي مبهر يضفي بريقاً ساحراً على معصمك في كل إطلالة",
        description: "سوار تنس كلاسيكي مرصع بأحجار زركونيا نقية بقطع بريليانت الدائري، مطلي بطبقة الروديوم لحمايته من تغير اللون.",
        highlights: ["فضة أصلية عيار 925 مختومة رسمياً", "طلاء روديوم لحماية دائمة من التأكسد والاسوداد", "قفل أمان مزدوج يمنع السقوط العرضي", "علبة مخملية فاخرة مع شهادة ضمان الفضة"],
        specs: { "العيار": "فضة 925 أصلية", "الطول": "17 سم + 3 سم للتعديل", "الأحجار": "زركون سويسري درجة 5A" },
        options: [{ name: "اللون", values: ["فضي ناصع", "مطلي ذهب أصفر", "مطلي روز جولد"] }],
      },
      {
        shopIdx: 7,
        category: "ساعات ومجوهرات",
        name: "ساعة كاسيو جي شوك المقاومة للصدمات Casio G-Shock GA-2100",
        slug: "casio-g-shock-ga-2100-casioak",
        price: 19500,
        discountPrice: 16800,
        stock: 30,
        images: [
          "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "الهيكل الأنحف من جي شوك مع حماية الكربون المتينة Casioak",
        description: "ساعة رياضية تجمع بين العقارب والشاشة الرقمية، مقاومة للمياه حتى عمق 200 متر ومصممة لتحمل أصعب الظروف والبيئات.",
        highlights: ["بنية حماية الكربون Carbon Core Guard", "مقاومة للماء 200 متر ومقاومة للسقوط والصدمات", "توقيت عالمي لـ 48 مدينة حول العالم", "إضاءة ليد مزدوجة فائقة السطوع"],
        specs: { "القطر": "45.4 ملم", "الوزن": "51 جرام", "عمر البطارية": "3 سنوات", "الماركة": "Casio Japan الأصلية" },
        options: [{ name: "اللون", values: ["أسود بالكامل All Black", "أسود مع عقارب بيضاء", "أخضر عسكري"] }],
      },
      {
        shopIdx: 7,
        category: "ساعات ومجوهرات",
        name: "خاتم سوليتير من الفضة الإسترلينية 925 مع حجر زركون مركزي",
        slug: "solitaire-sterling-silver-ring",
        price: 9800,
        discountPrice: 7900,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تصميم خطوبة كلاسيكي خالد يعبر عن أسمى معاني الوفاء والحب",
        description: "خاتم بـ 6 مخالب تمسك حجراً لامعاً عالي النقاء 2 قيراط، مريح للارتداء اليومي ومقاوم للخدش والبهتان.",
        highlights: ["حجر زركونيا مركزي بقطع ماسي مثالي 2 قيراط", "فضة عيار 925 خالية من النيكل والرصاص ومضادة للتحسس", "طلاء بلاتينيوم لامع يدوم لسنوات", "تصميم كلاسيكي يتناسق مع دبلة الزواج"],
        specs: { "العيار": "فضة 925", "وزن الحجر": "2 Carat إيكويفالنت", "المقاسات": "5، 6، 7، 8، 9" },
        options: [{ name: "المقاس", values: ["مقاس 6 (16.5 ملم)", "مقاس 7 (17.3 ملم)", "مقاس 8 (18.1 ملم)"] }],
      },

      // --- متجر البيت الجزائري للأصالة (8) ---
      {
        shopIdx: 8,
        category: "ديكور وحرف تقليدية",
        name: "زربية غرداية صوفية أصلية منسوجة يدوياً (2x3 متر)",
        slug: "handmade-ghardaia-wool-carpet",
        price: 45000,
        discountPrice: 38000,
        stock: 8,
        images: [
          "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "تحفة تقليدية من صوف الأغنام الطبيعي وألوان نباتية عريقة",
        description: "زربية جزائرية أصيلة منسوجة بأنامل نساء وادي ميزاب بحرفية توارثتها الأجيال، تضفي دفئاً وفخامة تراثية على صالونك.",
        highlights: ["صوف طبيعي 100% مغسول ومصبوغ بمواد نباتية", "رموز وأشكال هندسية أمازيغية تاريخية", "عزل حراري ممتاز ضد برودة الأرضيات في الشتاء", "نسيج يدوي متين يدوم لعشرات السنين كإرث عائلي"],
        specs: { "الأبعاد": "200x300 سم", "المادة": "صوف طبيعي 100%", "المنشأ": "غرداية، الجزائر" },
        options: [{ name: "النمط", values: ["الأبيض والأسود الكلاسيكي", "النمط الصحراوي الملون"] }],
      },
      {
        shopIdx: 8,
        category: "ديكور وحرف تقليدية",
        name: "طقم شاي جزائري نحاسي فاخر منقوش يدوياً 6 أشخاص",
        slug: "algerian-copper-tea-set-handmade",
        price: 26000,
        discountPrice: 22000,
        stock: 14,
        images: [
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "جلسة شاي أصيلة بنقوش قسنطينية نحاسية عريقة ومطلية بالقصدير الغذائي",
        description: "يضم صينية نحاسية كبيرة، براد شاي تراثي، سكرية، ومبخرة، منقوشة يدوياً بزخارف زهرية أندلسية فائقة الدقة.",
        highlights: ["نحاس أحمر وأصفر نقي عالي السماكة", "نقش يدوي تقليدي بالمطرقة والإزميل", "مبطن من الداخل بالقصدير الصحي الآمن للطعام والحرارة", "قطعة فنية تزين صالونات الضيافة الجزائرية"],
        specs: { "عدد القطع": "صينية + براد + سكرية + 6 كؤوس مذهبة", "المادة": "نحاس نقي 100%", "الوزن": "3.5 كجم" },
        options: [{ name: "اللون", values: ["نحاس أصفر ذهبي", "نحاس أحمر تقليدي"] }],
      },
      {
        shopIdx: 8,
        category: "ديكور وحرف تقليدية",
        name: "طقم أواني فخارية قبائلية تقليدية مزخرفة (5 قطع)",
        slug: "traditional-kabyle-pottery-set",
        price: 12000,
        discountPrice: 9900,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "فخار معاتقة الأثري المصنوع من الطين الطبيعي وزيت الزيتون",
        description: "يضم طاجين طين للكسكسي، قدر، إبريق ماء، وصحنين للتقديم، مزخرفة بالألوان الترابية الطبيعية (المغرة الصفراء والحمراء).",
        highlights: ["مصنوع يدوياً من طين تيزي وزو الطبيعي بدون أي مواد كيميائية", "صحي 100% للطبخ التقليدي وتقديم أشهى الأطباق", "مزين برموز تيفيناغ الأمازيغية التراثية", "مدهون براتنج شجر الصنوبر لمنع التسرب"],
        specs: { "القطع": "5 قطع كاملة", "الاستخدام": "طهي على نار هادئة أو تقديم وديكور" },
        options: [{ name: "الزخرفة", values: ["زخارف تيفيناغ الأصيلة", "زخارف هندسية بسيطة"] }],
      },
      {
        shopIdx: 8,
        category: "ديكور وحرف تقليدية",
        name: "مصباح وثريا نحاسية مغاربية معلقة منقوشة بالأرابيسك",
        slug: "moorish-hanging-copper-lamp",
        price: 18000,
        discountPrice: 14900,
        stock: 15,
        images: [
          "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "إضاءة سحرية وظلال فنية تملأ الغرفة بأجواء ألف ليلة وليلة",
        description: "ثريا نحاسية مفرغة ومخرمة يدوياً بآلاف الثقوب الصغيرة التي تعكس ظلالاً ساحرة على الجدران والأسقف عند إضاءتها.",
        highlights: ["نقش يدوي مفرغ بالكامل", "تخلق أجواء دافئة ومريحة في غرف المعيشة والمطاعم التراثية", "سلسلة نحاسية متينة مع غطاء سقف أنيق", "متوافقة مع مصابيح LED القياسية E27"],
        specs: { "القطر": "35 سم", "الارتفاع": "50 سم", "المادة": "نحاس أصفر معتق" },
        options: [{ name: "الحجم", values: ["قطر 35 سم", "قطر 45 سم"] }],
      },

      // --- متجر مكتبة المعرفة (9) ---
      {
        shopIdx: 9,
        category: "كتب وقرطاسية",
        name: "دفتر ملاحظات جلدي فاخر مصنوع يدوياً مع قلم حبر سائل",
        slug: "luxury-leather-journal-notebook",
        price: 6800,
        discountPrice: 5500,
        stock: 35,
        images: [
          "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "جلد طبيعي معتق وأوراق قطنية سميكة تدوم لتدوين أفكارك وإبداعاتك",
        description: "دفتر كلاسيكي بغلاف جلدي سميك مع رباط جلدي، يحتوي على 240 صفحة من الورق العاجي الفاخر غير المسطر المناسب للكتابة والرسم.",
        highlights: ["غلاف من الجلد الطبيعي المدبوغ بالزيوت النباتية", "أوراق كرافت عاجية سميكة 120gsm تمنع تسرب الحبر", "خياطة يدوية متينة للكراريس", "هدية استثنائية للكتاب والمهندسين والمفكرين"],
        specs: { "الصفحات": "240 صفحة عاجية", "المقاس": "A5 (21x15 سم)", "الخامة": "جلد طبيعي 100%" },
        options: [{ name: "اللون", values: ["بني عتيق Vintage Brown", "أسود كلاسيكي", "أزرق كحلي"] }],
      },
      {
        shopIdx: 9,
        category: "كتب وقرطاسية",
        name: "طقم أقلام حبر جاف ومعدني فاخر مع علبة خشب الجوز",
        slug: "luxury-fountain-pen-wood-box",
        price: 9500,
        discountPrice: 7900,
        stock: 25,
        images: [
          "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "انسيابية كتابة لا تضاهى ورأس ذهبي مدبب عيار 18 قيراط مطلي",
        description: "قلم حبر سائل فاخر وقلم جاف دوار داخل علبة فخمة محفورة من خشب الجوز الطبيعي، تمنح توقيعك وقاراً وثقة في العمل.",
        highlights: ["رأس قلم سويسري دقيق ينساب بنعومة على الورق", "مضخة حبر قابلة لإعادة التعبئة + خراطيش جاهزة", "هيكل معدني مريح ومتوازن في قبضة اليد", "علبة خشبية راقية مناسبة جداً للإهداء للناجحين والمدراء"],
        specs: { "المحتويات": "قلم حبر سائل + قلم رولربول + علبة خشبية", "السن": "Medium 0.5mm" },
        options: [{ name: "اللون", values: ["أسود مع لمسات ذهبية", "فضي كروم كامل"] }],
      },
      {
        shopIdx: 9,
        category: "كتب وقرطاسية",
        name: "منظم مكتب خشبي طبيعي متعدد الأقسام مع شاحن لاسلكي مدمج",
        slug: "wooden-desk-organizer-wireless-charger",
        price: 11000,
        discountPrice: 9200,
        stock: 20,
        images: [
          "https://images.unsplash.com/photo-1507842229451-79b1be886a20?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "نظم مساحة عملك بأناقة مع شحن سريع 15W لهاتفك الذكي",
        description: "مصنوع من خشب البامبو الطبيعي، يوفر أماكن مخصصة للأقلام، النظارات، الملاحظات، مع قاعدة شحن لاسلكي متوافقة مع iPhone و Samsung.",
        highlights: ["خشب بامبو صديق للبيئة معالج ومقاوم للماء", "شاحن لاسلكي سريع بقوة 15 واط مع حماية من الحرارة", "فتحات مخصصة للكابلات وترتيب الأسلاك", "قواعد سيليكون مانعة للانزلاق تحمي سطح المكتب"],
        specs: { "الأبعاد": "28x18x12 سم", "القدرة": "15W Fast Wireless Charging", "الخامة": "خشب بامبو طبيعي" },
        options: [{ name: "اللون", values: ["خشب طبيعي فاتح", "خشب جوز داكن"] }],
      },
      {
        shopIdx: 9,
        category: "كتب وقرطاسية",
        name: "موسوعة تاريخ الجزائر المصورة (3 أجزاء فاخرة ومجلدة)",
        slug: "algerian-history-encyclopedia-3vols",
        price: 15000,
        discountPrice: 12500,
        stock: 30,
        images: [
          "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80"
        ],
        tagline: "رحلة وثائقية ملهمة عبر محطات تاريخ الجزائر العظيم من أقدم العصور",
        description: "موسوعة شاملة تضم خرائط نادرة، وثائق تاريخية وصوراً حصرية ملونة مطبوعة على ورق مصقول عالي الجودة مع تجليد فني مذهب.",
        highlights: ["تغطي التاريخ القديم، الوسيط، وحرب التحرير الوطني المجيدة", "مراجعة ومحققة من كبار أساتذة التاريخ الجزائريين", "ورق كوشيه لامع فاخر 150gsm", "علبة كرتونية صلبة لحفظ الأجزاء الثلاثة"],
        specs: { "الأجزاء": "3 مجلدات ضخمة (1200 صفحة)", "التجليد": "مجلد فني مقوى Hardcover" },
        options: [{ name: "النسخة", values: ["طبعة التجليد الفاخر المذهب"] }],
      },
    ];

    const allCreatedProducts: any[] = [];
    for (const p of productsCatalog) {
      const targetShop = createdShops[p.shopIdx];

      const formattedHighlights = Array.isArray(p.highlights)
        ? p.highlights.map((h: any, idx: number) =>
            typeof h === "string"
              ? { name: `ميزة ${idx + 1}`, value: h }
              : h
          )
        : [];

      const formattedSpecs =
        p.specs && typeof p.specs === "object"
          ? Array.isArray(p.specs)
            ? p.specs
            : Object.entries(p.specs).map(([name, value]) => ({
                name,
                value: String(value),
              }))
          : [];

      const product = await productModel.create({
        name: p.name,
        slug: p.slug,
        shop: targetShop._id,
        category: p.category,
        price: p.price,
        discountPrice: p.discountPrice,
        stock: p.stock,
        salesCount: 15 + Math.floor(Math.random() * 80),
        rating: 4.7 + Math.round(Math.random() * 3) / 10,
        ratingCount: 15 + Math.floor(Math.random() * 35),
        tagline: p.tagline,
        description: p.description,
        longDescription: p.description + " نوفر شحناً سريعاً ومضموناً لكافة الولايات الجزائرية الـ 58 مع إمكانية الدفع عند الاستلام.",
        highlights: formattedHighlights,
        specs: formattedSpecs,
        images: p.images,
        options: p.options,
        isActive: true,
        reviews: [
          { name: "محمد أمين", rating: 5, comment: "جودة أصلية ممتازة والتغليف كان ممتازاً. وصلني إلى باتنة في يومين فقط!", createdAt: new Date() },
          { name: "سارة قاسم", rating: 5, comment: "المنتج يطابق الصور والمواصفات المذكورة تماماً، تعامل احترافي وسريع.", createdAt: new Date() },
          { name: "كريم شريف", rating: 4, comment: "سعر مناسب جداً مقارنة بالسوق المحلي، شكراً لمتجر " + targetShop.name, createdAt: new Date() },
        ],
      });
      allCreatedProducts.push(product);
      console.log(`   ✅ [${product.category}] ${product.name} (متجر: ${targetShop.name})`);
    }

    // -------------------------------------------------------------
    // 8. إنشاء 85 طلباً تاريخياً واقعياً لتغذية الإحصائيات والشارتس
    // -------------------------------------------------------------
    console.log("\n📋 إنشاء 85 طلباً تاريخياً عبر الـ 90 يوماً الماضية...");

    const orderStatuses: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.PROCESSING,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ];

    let orderCount = 0;
    // ننشئ 5 إلى 6 طلبات لكل زبون في تواريخ مختلفة لتوزيع البيانات زمنياً
    for (const client of createdClients) {
      const numOrders = 5 + Math.floor(Math.random() * 2);

      for (let o = 0; o < numOrders; o++) {
        // نختار منتجاً عشوائياً
        const randomProduct = allCreatedProducts[Math.floor(Math.random() * allCreatedProducts.length)];
        const shopForProduct = createdShops.find(
          (s: any) => s._id.toString() === randomProduct.shop.toString()
        );

        const quantity = 1 + (Math.random() > 0.75 ? 1 : 0);
        const price = randomProduct.discountPrice || randomProduct.price;
        const selectedWilaya = client.wilaya || algerianWilayas[Math.floor(Math.random() * algerianWilayas.length)];
        const possibleBaladiyas = baladiyasMap[selectedWilaya] || ["الوسط التجاري", "حي السلام", "الحي الإداري"];
        const selectedBaladiya = possibleBaladiyas[Math.floor(Math.random() * possibleBaladiyas.length)];

        // تاريخ عشوائي خلال آخر 90 يوم
        const daysAgo = Math.floor(Math.random() * 90);
        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - daysAgo);

        const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
        const paymentMethod = Math.random() > 0.3 ? OrderMethod.COD : OrderMethod.CARD;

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
                ? [{ name: randomProduct.options[0].name, values: [randomProduct.options[0].values[0]] }]
                : [],
            },
          ],
          shippingAddress: {
            fullName: client.name,
            phone: client.phone,
            wilaya: selectedWilaya,
            baladiya: selectedBaladiya,
            addressDetail: `شارع الشهداء، عمارة ${Math.floor(Math.random() * 45) + 1}، شقة ${Math.floor(Math.random() * 16) + 1}`,
            shippingType: Math.random() > 0.25 ? ShippingType.HOME : ShippingType.PICKUP,
          },
          totalAmount: price * quantity,
          status,
          paymentMethod,
          createdAt: orderDate,
        });

        orderCount++;
      }
    }
    console.log(`   ✅ تم إنشاء ${orderCount} طلباً تاريخياً متنوعاً بنجاح!`);

    // -------------------------------------------------------------
    // 9. إنشاء رسائل واستفسارات حية في صناديق بريد المتاجر
    // -------------------------------------------------------------
    console.log("\n✉️ إنشاء رسائل واستفسارات العملاء الموجهة للمتاجر...");
    const customerMessages = [
      { senderName: "ياسين قادري", senderPhone: "+213559112233", message: "السلام عليكم، هل شحن اللابتوب متوفر غداً لولاية تيبازة؟ والدفع عند الاستلام؟" },
      { senderName: "خديجة بلعربي", senderPhone: "+213558445566", message: "مرحباً، أردت التأكد هل مقاس 40 من الحذاء متوفر في المحل أم بالطلب فقط؟" },
      { senderName: "عبد النور رحماني", senderPhone: "+213557778899", message: "هل يوجد ضمان لمدة سنتين على ماكينة القهوة ديلونجي؟ وما هي ملحقات الصندوق؟" },
      { senderName: "سمير حركات", senderPhone: "+213556001122", message: "أريد طلب كمية 5 قطع للجيم، هل تقدمون خصم خاص للطلبات الكبيرة؟" },
      { senderName: "إكرام بوشويشة", senderPhone: "+213554332211", message: "هل يمكن تغليف العطر كهدية وإرفاق بطاقة تهنئة قبل الإرسال؟" },
    ];

    for (let i = 0; i < customerMessages.length; i++) {
      const msg = customerMessages[i];
      const targetShop = createdShops[i % createdShops.length];
      await messageModel.create({
        senderName: msg.senderName,
        senderPhone: msg.senderPhone,
        message: msg.message,
        shopId: targetShop._id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 3600 * 1000)),
      });
    }
    console.log(`   ✅ تم إنشاء ${customerMessages.length} رسائل استفسارات في صناديق البريد.`);

    console.log("\n========================================================");
    console.log("🎉 اكتمل حقن وتجهيز قاعدة البيانات بنجاح تام 100%!");
    console.log("========================================================");
    console.log("📊 إحصائيات المنصة المحدثة:");
    console.log(`   - إجمالي الحسابات: ${1 + createdVendors.length + createdManagers.length + createdClients.length} مستخدم`);
    console.log(`   - إجمالي المتاجر: ${createdShops.length} متاجر نشطة ومعتمدة`);
    console.log(`   - إجمالي المنتجات: ${allCreatedProducts.length} منتجاً مفصلاً`);
    console.log(`   - إجمالي الطلبات: ${orderCount} طلباً لتغذية الشارتس والتقارير`);
    console.log("🔑 كلمة المرور الموحدة لجميع الحسابات: Test@1234");
    console.log("========================================================\n");

    process.exit(0);
  } catch (error) {
    console.error("🔴 خطأ أثناء حقن البيانات:", error);
    process.exit(1);
  }
}

seedDatabase();
