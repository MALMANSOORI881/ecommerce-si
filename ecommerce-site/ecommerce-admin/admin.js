// تبديل الأقسام في لوحة التحكم حسب الضغط على الأزرار في الشريط الجانبي
const navLinks = document.querySelectorAll(".admin-nav-link");
const sections = document.querySelectorAll(".admin-section");

navLinks.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-section");

    navLinks.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    sections.forEach((sec) => {
      const id = sec.id.replace("section-", "");
      sec.classList.toggle("hidden", id !== target);
    });
  });
});

// زر تصفير مبيعات كل المنتجات في المتجر (يمسح بيانات المبيعات من localStorage)
const resetSalesBtn = document.getElementById("resetSalesBtn");
if (resetSalesBtn) {
  resetSalesBtn.addEventListener("click", () => {
    const ok = confirm("هل أنت متأكد من تصفير مبيعات جميع المنتجات في المتجر على هذا الجهاز؟");
    if (!ok) return;

    try {
      // نفس المفتاح المستخدم في واجهة المتجر لحفظ المبيعات
      localStorage.removeItem("ecom_products_v1");
      alert("تم تصفير مبيعات كل المنتجات (محلياً في هذا المتصفح). عند فتح المتجر ستبدأ العدادات من 0.");
    } catch (e) {
      console.error(e);
      alert("تعذّر تصفير المبيعات بسبب إعدادات المتصفح.");
    }
  });
}

// حالياً لا يوجد ربط بقاعدة بيانات، هذه فقط واجهة شكلية جاهزة للتطوير لاحقاً.
