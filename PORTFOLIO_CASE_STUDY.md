# EcoMart — Portfolio Case Study | دراسة حالة المشروع للبورتفوليو

> **Verification Tags / وسوم التحقق:**
>
> - `[SUPPORTED BY CONTEXT]` / `[مدعوم بالسياق البرمجي]`: Proven directly by codebase, controllers, tests, or commits.
> - `[NEEDS MY CONFIRMATION]` / `[يحتاج تأكيدك]`: Plausible based on project architecture, requiring your final personal validation.

---

## 🇬🇧 English Version

### 1. Project Overview

EcoMart is a full-stack, multi-vendor e-commerce web platform engineered for localized commerce in the Algerian market `[SUPPORTED BY CONTEXT]`. The application structures access across four distinct user roles: Customers, Vendors, Store Managers, and Super Administrators `[SUPPORTED BY CONTEXT]`. It addresses local e-commerce requirements by providing shipping address selection and delivery fee calculation across all 69 Algerian administrative wilayas, unified shopping carts supporting items from multiple vendors, localized Cash on Delivery (COD) workflows, and role-isolated vendor dashboards `[SUPPORTED BY CONTEXT]`. The system was developed as a comprehensive technical portfolio capstone to demonstrate end-to-end full-stack web engineering `[NEEDS MY CONFIRMATION]`.

### 2. Project Status (Completed & Locally Verified)

- **Core Application Features:**
  - Multi-role JWT authentication pipeline utilizing HttpOnly refresh cookies and session persistence `[SUPPORTED BY CONTEXT]`.
  - Dynamic product catalog featuring debounced text search, category filtering, and promotional flash deals `[SUPPORTED BY CONTEXT]`.
  - Dual-mode shopping cart supporting both anonymous guest sessions and authenticated users `[SUPPORTED BY CONTEXT]`.
  - Localized checkout interface with address selection for 69 Algerian wilayas and Cash on Delivery order submission `[SUPPORTED BY CONTEXT]`.
  - Vendor store administration portal: product inventory management, manager assignment, and shop profile settings `[SUPPORTED BY CONTEXT]`.
  - Central Super Admin console: on-demand platform statistics via database aggregations, store moderation, and user management `[SUPPORTED BY CONTEXT]`.
  - Complete Next.js 16 App Router build comprising 28 static and dynamic routes compiling with zero TypeScript errors `[SUPPORTED BY CONTEXT]`.

### 3. My Contribution

- **Scoping & Functional Requirements:** Defined the user role hierarchy and localized market requirements (DZD currency and 69 wilayas address validation) `[SUPPORTED BY CONTEXT]`.
- **Code Auditing & Problem Discovery:** Tested the running application to identify operational and logic defects (e.g., MongoDB operator casing bug in flash deals, category count zeroing on filter selection, and sidebar layout scroll issues) `[SUPPORTED BY CONTEXT]`.
- **Development & Technical Refactoring:** Developed backend controllers, refactored database queries, improved checkout validation rules, and resolved routing errors prior to Git commits `[SUPPORTED BY CONTEXT]`.
- **Testing & Verification:** Conducted manual end-to-end user journey testing and verified automated backend test execution `[SUPPORTED BY CONTEXT]`.

### 4. Key User Workflow: Multi-Vendor Cart to Decomposed Order

1. **Catalog Browsing & Unified Cart:** A customer adds products from distinct independent shops into a single unified cart `[SUPPORTED BY CONTEXT]`.
2. **Delivery & Payment Selection:** The buyer selects their destination wilaya (from 69 wilayas) and selects Cash on Delivery (COD) as the primary localized payment method `[SUPPORTED BY CONTEXT]`.
3. **Transactional Order Decomposition (`createOrder.ts`):** Upon submission, the API authenticates the request and executes a MongoDB transaction (`session.startTransaction()`) that splits the single checkout into isolated, shop-specific sub-orders with unique IDs while decrementing inventory counts with rollback protection `[SUPPORTED BY CONTEXT]`.
4. **Cart Clearance:** Following successful order creation, the customer's cart items are removed `[SUPPORTED BY CONTEXT]`.
5. **Dashboard Visibility:** Each vendor views their specific sub-order in their private dashboard, while Super Admin aggregate metrics reflect the new orders upon page refresh or manual sync `[SUPPORTED BY CONTEXT]`.

### 5. Technical Approach

- **Frontend:** Next.js (App Router, React, TypeScript), Tailwind CSS, Framer Motion, Recharts, and Zustand `[SUPPORTED BY CONTEXT]`.
- **Backend:** Node.js, Express 5, TypeScript, MongoDB Atlas via Mongoose, JWT + HttpOnly Cookies, and Zod validation schemas `[SUPPORTED BY CONTEXT]`.
- **Architecture:** Modular Monolithic REST API with Role-Based Access Control (RBAC) and Jest integration testing `[SUPPORTED BY CONTEXT]`.

### 6. Key Decisions and Technical Challenges

- **Multi-Store Order Decomposition:** Rather than forcing buyers to execute separate checkouts for each vendor, the checkout pipeline accepts a unified cart and algorithmically partitions line items by vendor into independent order records with dedicated lifecycle states `[SUPPORTED BY CONTEXT]`.
- **Shop Ownership Verification (IDOR Mitigation):** Secured store management endpoints (such as `updateShopSettings`) by verifying that the requesting user's `shopId` matches the target resource or possesses Super Admin clearance, preventing horizontal privilege escalation `[SUPPORTED BY CONTEXT]`.
- **Dual-Token Authentication with HttpOnly Cookies:** Implemented a JWT authentication flow separating short-lived access tokens from cryptographically signed HttpOnly refresh cookies with database-backed token storage, mitigating client-side token exfiltration risks while preserving session persistence `[SUPPORTED BY CONTEXT]`.

### 7. Testing and Results

- **Backend Integration Suite:** 8 out of 8 integration tests passing in Jest (`api.test.ts`), verifying authentication validation, guest cart manipulation, payment constraints, and global error middleware `[SUPPORTED BY CONTEXT]`.
- **Type-Safe Frontend Build:** 28 out of 28 static and dynamic Next.js routes successfully compiled and generated with zero TypeScript compilation errors (`tsc --noEmit` and `next build` passed) `[SUPPORTED BY CONTEXT]`.

---

## 🇩🇿 النسخة العربية (Arabic Version)

### 1. نظرة عامة على المشروع (Project Overview)

مشروع EcoMart هو تطبيق ويب متكامل لتجارة إلكترونية متعددة المتاجر (Multi-Vendor Marketplace) مهندس لخدمة متطلبات السوق الجزائري `[مدعوم بالسياق البرمجي]`. تخدم المنصة أربعة أدوار مستخدمين رئيسية: الزبائن، التجار، مدراء المتاجر، والمدير العام (Super Admin) `[مدعوم بالسياق البرمجي]`. يعالج التطبيق متطلبات التجارة الإلكترونية المحلية بتوفير واجهة لاختيار العناوين واحتساب تكاليف التوصيل لـ 69 ولاية جزائرية، وسلة تسوق موحدة تدعم الشراء من عدة متاجر في معاملة واحدة، والاعتماد على الدفع عند الاستلام (COD) كخيار دفع أساسي، مع لوحات تحكم مخصصة لإدارة العمليات `[مدعوم بالسياق البرمجي]`. تم بناء النظام كمشروع تقني شامل للبورتفوليو لإثبات القدرة على تطوير تطبيقات الويب المتكاملة (Full-Stack) `[يحتاج تأكيدك]`.

### 2. حالة المشروع (الميزات المكتملة والمحققة محلياً)

- **ميزات التطبيق الأساسية المكتملة والمفحوصة:**
  - نظام مصادقة متعدد الصلاحيات عبر JWT مع كوكيز التحديث الآمنة (HttpOnly) واستمرارية الجلسة `[مدعوم بالسياق البرمجي]`.
  - كتالوج منتجات تفاعلي مع بحث فوري، فلترة متعددة المعايير، وعروض تخفيضية سارية `[مدعوم بالسياق البرمجي]`.
  - سلة تسوق مزدوجة تدعم كلاً من الزوار غير المسجلين (Guest Cart) والزبائن المسجلين مع الدمج التلقائي `[مدعوم بالسياق البرمجي]`.
  - واجهة إتمام طلبات توفر التحقق من عناوين 69 ولاية جزائرية مع تدفق الدفع عند الاستلام `[مدعوم بالسياق البرمجي]`.
  - بوابة إدارة التاجر: إدارة منتجات المتجر، تفويض المدراء، وضبط إعدادات المتجر `[مدعوم بالسياق البرمجي]`.
  - لوحة تحكم السوبر آدمن المركزية: إحصائيات مجمعة من قاعدة البيانات عند الطلب، واعتماد المتاجر، وإدارة المستخدمين `[مدعوم بالسياق البرمجي]`.
  - بناء وتجميع كامل لـ 28 صفحة ومساراً على Next.js 16 App Router بنجاح وبدون أي أخطاء في TypeScript `[مدعوم بالسياق البرمجي]`.

### 3. دوري ومساهمتي في المشروع (My Contribution)

- **تحديد المتطلبات ونطاق العمل:** حددت هيكلية الأدوار ومتطلبات التوطين الجزائري (اعتماد عملة د.ج وخيارات العناوين لـ 69 ولاية) `[مدعوم بالسياق البرمجي]`.
- **مراجعة الكود واكتشاف الأخطاء:** فحصت التطبيق ميدانياً واكتشفت أخطاء برمجية وتشغيلية جوهرية (مثل أخطاء حالة الأحرف في استعلام العروض، وتصفير عدادات الفئات عند التصفح، وضبط استقرار القائمة الجانبية) `[مدعوم بالسياق البرمجي]`.
- **التطوير وإعادة الهيكلة البرمجية:** طوّرت دوال التحكم في الـ Backend، وأصلحت استعلامات قاعدة البيانات، وحسّنت شروط التحقق من الطلبات، وتأكدت من خلو الكود من الأخطاء قبل اعتماده في Git `[مدعوم بالسياق البرمجي]`.
- **الفحص والاختبار:** قمت باختبار مسارات تجربة المستخدم يدوياً والتحقق من اجتياز حزمة الاختبارات الآلية `[مدعوم بالسياق البرمجي]`.

### 4. التدفق الرئيسي للمستخدم: من السلة الموحدة إلى تجزئة الطلبات (Key User Workflow)

1. **تصفح الكتالوج والسلة الموحدة:** يضيف الزبون منتجات تنتمي إلى متاجر مختلفة في سلة تسوق موحدة واحدة `[مدعوم بالسياق البرمجي]`.
2. **تحديد العنوان والدفع:** يختار المشتري ولاية التوصيل من بين الـ 69 ولاية، ويعتمد الدفع عند الاستلام (COD) كطريقة دفع أساسية `[مدعوم بالسياق البرمجي]`.
3. **تجزئة الطلبات داخل Transaction برمجية (`createOrder.ts`):** عند التأكيد، يتحقق السيرفر من الحساب وينفذ معاملة قاعدة بيانات (`session.startTransaction()`) تقوم بتفكيك السلة الواحدة إلى طلبات مستقلة لكل متجر مع أرقام تتبع منفصلة وخصم المخزون مع إمكانية التراجع (Rollback) في حال حدوث أي خطأ `[مدعوم بالسياق البرمجي]`.
4. **تفريغ السلة:** بعد اكتمال حفظ الطلبات، تُفرغ سلة الزبون تلقائياً `[مدعوم بالسياق البرمجي]`.
5. **انعكاس البيانات في اللوحات:** يستلم كل تاجر طلبه في لوحة تحكمه، وتتحدث إحصائيات المبيعات المركزية في لوحة الإدارة عند تحديث الصفحة أو الضغط على زر التحديث `[مدعوم بالسياق البرمجي]`.

### 5. النهج التقني والمعماري (Technical Approach)

- **الواجهة الأمامية (Frontend):** Next.js (App Router, React, TypeScript)، Tailwind CSS، Framer Motion، Recharts، و Zustand `[مدعوم بالسياق البرمجي]`.
- **الخلفية (Backend):** Node.js، Express 5، TypeScript، قاعدة بيانات MongoDB Atlas عبر Mongoose، كوكيز HttpOnly و JWT، ونظام Zod للتحقق من المدخلات `[مدعوم بالسياق البرمجي]`.
- **المعمارية:** Modular Monolithic REST API بنظام صلاحيات دقيق (RBAC) واختبارات تكامل عبر Jest `[مدعوم بالسياق البرمجي]`.

### 6. أهم القرارات والتحديات الهندسية (Key Architectural Decisions)

- **تجزئة الطلبات متعددة المتاجر برمجياً (Multi-Store Order Decomposition):** بدلاً من إلزام المشتري بإجراء عمليات دفع متعددة لكل متجر، صممنا محرك الشراء ليقبل سلة مدمجة ويقوم الخادم تلقائياً بتفكيكها إلى طلبات مستقلة تتبع كل متجر على حدة مع دورة حياة محاسبية منفصلة `[مدعوم بالسياق البرمجي]`.
- **التحقق من ملكية المتاجر للحد من ثغرات IDOR:** تأمين مسارات التاجر (مثل تعديل إعدادات المتجر `updateShopSettings`) بفرض فحص ملكية المتجر عبر الـ JWT (`shopId === req.user.shopId`) لمنع الوصول غير المصرح لبيانات المتاجر الأخرى `[مدعوم بالسياق البرمجي]`.
- **نظام مصادقة ثنائي الرموز عبر كوكيز HttpOnly:** تصميم استراتيجية مصادقة تفصل الـ Access Token قصير الأجل عن الـ Refresh Token المخزن في كوكيز آمنة (HttpOnly) ومدعوم ببيانات الجلسة في MongoDB، للحد من مخاطر سرقة الرموز عبر XSS مع الحفاظ على استمرارية تسجيل الدخول `[مدعوم بالسياق البرمجي]`.

### 7. الاختبارات والنتائج المحققة (Testing & Results)

- **اختبارات تكامل آلية في الـ Backend:** اجتياز 8 من أصل 8 اختبارات عبر Jest (`api.test.ts`)، تشمل مسارات المصادقة، وسلة الزوار، وقواعد الدفع، والتعامل المعياري مع الأخطاء `[مدعوم بالسياق البرمجي]`.
- **سلامة بناء الواجهة الأمامية:** بناء وتوليد جميع مسارات Next.js الـ 28 بنجاح تام وبدون أي أخطاء في فحص الأنواع (Type-checking) بـ TypeScript `[مدعوم بالسياق البرمجي]`.

---

## 📄 ATS-Friendly CV Entry (English & Arabic)

### 🇬🇧 English CV Entry

**EcoMart — Multi-Vendor E-Commerce Platform**  
_Role: Full-Stack Web Developer_

- Developed backend REST controllers, Mongoose data models, and Next.js 16 frontend pages for a multi-vendor marketplace, delivering 28 routes with passing TypeScript and production build checks.
- Built an automated checkout pipeline that decomposes multi-store shopping carts into vendor-specific orders and updates stock counts inside a MongoDB transaction with rollback protection.
- Implemented JWT authentication with HttpOnly refresh cookies and enforced Role-Based Access Control (RBAC) with shop ownership checks across Client, Vendor, Manager, and Admin routes.
- Ran and verified automated Jest integration tests (8/8 passed) covering cart lifecycles, authentication flows, and payment compatibility rules.
- **Technologies:** Next.js 16, React, TypeScript, Node.js, Express 5, MongoDB, Mongoose, Tailwind CSS, Zustand, Zod, Jest.

---

### 🇩🇿 مدخل السيرة الذاتية المتوافق مع ATS (النسخة العربية)

**منصة EcoMart — منصة تجارة إلكترونية متعددة المتاجر**  
_المسمى الوظيفي: مطور ويب وتطبيقات متكاملة (Full-Stack Web Developer)_

- طوّرت وحدات التحكم الخلفية (Controllers)، ونماذج البيانات، Next.js 16 لسوق متعدد التجار، مع إنجاز 28 مساراً بنجاح واجتياز كامل فحوصات TypeScript.
- نفّذت مسار شراء مؤتمت يفكك السلة متعددة المتاجر إلى طلبات مستقلة لكل بائع ويحدث المخزون داخل MongoDB Transaction مع دعم التراجع التلقائي (Rollback) عند حدوث أي خطأ.
- طبّقت نظام مصادقة JWT مع كوكيز Refresh محمية (HttpOnly)، وفرضت صلاحيات الوصول (RBAC) وفحوصات ملكية المتاجر عبر مسارات الزبون، التاجر، المدير، والمسؤول العام.
- شغّلت وتحققت من حزمة اختبارات تكامل آلية في Jest (اجتياز 8 من 8 بنجاح) تغطي عمليات سلة التسوق، وتدفقات المصادقة، وقواعد الدفع.
- **التقنيات المستخدمة:** Next.js 16, React, TypeScript, Node.js, Express 5, MongoDB, Mongoose, Tailwind CSS, Zustand, Zod, Jest.

---

### ⚠️ Wording & Claims Audit / تدقيق الصياغة للمقابلات التقنية

1. **البيئة التشغيلية (Environment):** المشروع تم اختباره وبناؤه محلياً كنموذج تقني متكامل وجاهز للنشر (Portfolio Demonstration)، ولم يُطلق بعد في بيئة إنتاجية حية ذات حركة زوار مستمرة.
2. **طرق الدفع (Payment Methods):** الدفع المنفذ والمختبر بالكامل هو الدفع عند الاستلام (COD)، في حين أن الربط مع بوابات الدفع الإلكتروني البنكية (CIB/Satim/Stripe) يمثل ميزة مستقبلية مخططة.
3. **نطاق الاختبارات (Test Scope):** الاختبارات الحالية هي اختبارات تكامل للـ Backend (8 اختبارات في Jest) بالإضافة لاختبار البناء الشامل للواجهة (`next build` و `tsc`)، ولا تشمل اختبارات واجهة مستخدم شاملة (E2E) مثل Cypress أو Playwright.

---

## 🚀 التطويرات المستقبلية المخططة وجاهزية النظام (Future Roadmap & Architectural Readiness)

1. **الربط المصرفي مع بوابات الدفع الإلكتروني (CIB / البطاقة الذهبية / SATIM):**
   - **الوضع الحالي:** المنصة تعمل بالكامل وبشكل موثوق على الدفع عند الاستلام (COD)، مع ظهور خيار البطاقة كـ "قريباً (قيد الاعتماد المصرفي)" في صفحة الـ Checkout وإعدادات المتجر.
   - **الجاهزية الهندسية:** بنية النظام (Schema و Checkout Engine) مهيأة بالكامل بحقول `paymentMethod` و `OrderMethod` لاستقبال مفاتيح الـ API و Webhooks الخاصة بأي بوابة دفع وطنية فور الحصول على الاعتماد التجاري البنكي الرسمي.

2. **توزيع الـ Rate Limiting عبر Redis لمواجهة الضغط العالي:**
   - **الوضع الحالي:** تم تفعيل وتأمين مسارات المصادقة والـ API بحماية In-Memory Rate Limiter معيارية عبر `express-rate-limit` لمنع هجمات التخمين (Brute-Force).
   - **التطوير المستقبلي:** ربط الـ Rate Limiter بخادم Redis مستقل عند نشر التطبيق على عدة نسخ متزامنة (Multi-Instance / Cluster Scaling).

3. **نشر المنصة والـ CI/CD المؤتمت:**
   - **الوضع الحالي:** المشروع يجتاز فحص البناء بالكامل محلياً (28 مساراً في Next.js بدون أي أخطاء في TypeScript و8/8 اختبارات في Jest).
   - **التطوير المستقبلي:** نشر واجهة Next.js على Vercel وخدمات Express API على منصة سحابية (Render/Railway) مع تفعيل مسارات الـ CI/CD عبر GitHub Actions.
