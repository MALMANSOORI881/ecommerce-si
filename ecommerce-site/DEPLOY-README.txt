============================
RoyalShop Ecommerce – Deploy Guide
============================

هذا الملف يشرح للمشتري كيف يجعل موقع المتجر أونلاين بحيث يمكن للجميع زيارته.
The file explains how to put the store online so everyone can visit it.

المجلد الخاص بالموقع / Site folder:
-----------------------------------
C:\Users\...\CascadeProjects\ecommerce-site
(أو أي مسار آخر بعد فك الضغط – المهم أن يحتوي على index.html و styles.css و app.js)


الجزء الأول: نشر الموقع باستخدام Netlify (مقترح – مجاني وسهل)
PART 1: Deploying using Netlify (recommended – free & easy)
-----------------------------------------------------------

A) خطوات بالعربي / Arabic steps
--------------------------------
1) إنشاء حساب Netlify
   - افتح المتصفح واذهب إلى: https://www.netlify.com/
   - اضغط على "Sign up" وأنشئ حسابًا (بالبريد أو GitHub أو غيره).
   - بعد التسجيل، سجّل الدخول إلى لوحة Netlify.

2) إنشاء موقع جديد من مجلد جاهز
   - بعد الدخول، في صفحة Dashboard، ابحث عن خيار:
     "Add new site" → ثم اختر "Deploy manually" (إن وجد)
   - ستشاهد مساحة كبيرة مكتوب فيها شيء مثل:
     "Drag and drop your site folder here"

3) سحب مجلد الموقع ورفعه
   - افتح مستكشف الملفات (File Explorer) على جهازك.
   - انتقل إلى مكان مجلد المشروع: ecommerce-site
   - اسحب مجلد ecommerce-site كاملاً، ثم أفلت (Drop) المجلد في منطقة الرفع في Netlify.

4) انتظار عملية النشر
   - انتظر حتى ينتهي Netlify من الرفع والبناء.
   - بعد النجاح، سيعطيك رابط URL مثل:
     https://your-shop-name.netlify.app
   - هذا الرابط يمكنك إرساله لأي شخص في العالم لزيارة المتجر.

5) (اختياري) تخصيص اسم الدومين
   - من إعدادات الموقع في Netlify يمكنك تغيير اسم الرابط إلى اسم أسهل:
     - مثلاً: royalshop-demo.netlify.app (إن كان متاحاً).


B) English steps
----------------
1) Create a Netlify account
   - Open your browser and go to: https://www.netlify.com/
   - Click "Sign up" and create an account (using email, GitHub, etc.).
   - After signing up, log in to the Netlify dashboard.

2) Create a new site from a folder
   - On the dashboard, click:
     "Add new site" → then "Deploy manually" (or similar wording).
   - You will see an upload area that says something like:
     "Drag and drop your site folder here".

3) Drag & drop the ecommerce-site folder
   - Open your file explorer on your computer.
   - Navigate to the folder that contains the project: ecommerce-site
   - Drag the whole "ecommerce-site" folder and drop it into the Netlify upload area.

4) Wait for the deployment
   - Netlify will upload and deploy the static site.
   - Once it finishes, it will give you a URL like:
     https://your-shop-name.netlify.app
   - This URL can be shared with anyone to access your store online.

5) (Optional) Customize the domain name
   - From site settings in Netlify, you can change the site name to something nicer, e.g.:
     royalshop-store.netlify.app (if available).


ملاحظة عن الصور / Note about screenshots
----------------------------------------
- يُفضّل إضافة صور (لقطات شاشة) في صفحة بيع المنتج لشرح الخطوات بصرياً.
- أما داخل هذا الملف فلا يمكن تضمين صور مباشرة، لكن يمكنك التقاط لقطات شاشة أثناء:
  1) صفحة Dashboard في Netlify مع سهم يشير إلى "Add new site".
  2) شاشة "Drag and drop your site folder here".
  3) صفحة نجاح النشر مع الرابط النهائي للموقع.

يمكنك حفظ هذه الصور في مجلد "docs" أو "screenshots" داخل المشروع واستخدامها في عرضك التسويقي أو المستندات الأخرى.


الجزء الثاني: نشر الموقع على استضافة تقليدية (cPanel أو غيرها)
PART 2: Deploying on a traditional hosting (cPanel, etc.)
--------------------------------------------------------

A) بالعربي / Arabic
--------------------
1) الدخول للوحة الاستضافة (مثل cPanel).
2) فتح File Manager (مدير الملفات).
3) الدخول إلى مجلد الموقع الرئيسي، غالباً اسمه public_html أو www.
4) ارفع الملفات التالية من مجلد ecommerce-site:
   - index.html
   - styles.css
   - app.js
   - وأي مجلدات إضافية (مثل images/ إن وجدت).
5) تأكد أن ملف index.html موجود في جذر مجلد الموقع.
6) افتح المتصفح واكتب اسم الدومين المرتبط بالاستضافة، يجب أن يظهر موقعك.

B) English
----------
1) Log in to your hosting control panel (e.g., cPanel).
2) Open the File Manager.
3) Navigate to your main web root folder, usually named public_html or www.
4) Upload the contents of the ecommerce-site folder:
   - index.html
   - styles.css
   - app.js
   - Any additional folders (e.g., images/ if you have them).
5) Make sure index.html is placed directly in the root of the site folder.
6) Open your browser and go to your domain; you should see your store online.


خلاصة / Summary
----------------
- مجلد ecommerce-site يحتوي على نسخة كاملة من واجهة المتجر (HTML/CSS/JS).
- يمكن تشغيله محلياً بفتح index.html مباشرة.
- يمكن نشره أونلاين بسهولة باستخدام Netlify أو أي استضافة عادية.
- عدّاد المبيعات في النسخة الحالية يعتمد على Local Storage لكل زائر، ولا يتطلب باك-إند لتشغيله.
