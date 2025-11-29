RoyalShop API (Express + SQLite)

المتطلبات:
- تثبيت Node.js على الجهاز

خطوات التشغيل:
1) افتح مجلد المشروع في الطرفية:
   C:\Users\TEMP.DESKTOP-G9KR5MH.013\CascadeProjects\royalshop-api

2) ثبّت الحزم:
   npm install

3) شغّل الخادم:
   npm start

سيعمل الـ API على المنفذ 4000 افتراضياً:
   http://localhost:4000

نقاط API المهمة:
- GET  /api/products
  جلب المنتجات الفعّالة للمتجر.

- POST /api/orders
  إنشاء طلب جديد وتحديث عداد المبيعات. جسم الطلب:
  {
    "items": [
      { "productId": 1, "quantity": 2 },
      { "productId": 3, "quantity": 1 }
    ]
  }

- GET  /api/admin/products
- POST /api/admin/products
- PUT  /api/admin/products/:id
- DELETE /api/admin/products/:id

- GET  /api/admin/analytics/overview

لاحقاً يمكن ربط:
- موقع المتجر (ecommerce-site) مع /api/products و /api/orders
- لوحة التحكم (ecommerce-admin) مع مسارات admin و analytics
