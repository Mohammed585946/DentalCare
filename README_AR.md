# DentalCare — نظام إدارة عيادة أسنان مصغر

## المتطلبات
- Python مثبت على الجهاز
- اتصال إنترنت أول مرة لتثبيت المكتبات وتحميل خط Cairo (اختياري؛ التصميم يستخدم بدائل إذا لم يتوفر الخط)

## 1) تشغيل الـ Backend
افتح Terminal داخل مجلد `dental_clinic_system` ونفذ:

```bash
python -m venv .venv
```

على Windows:
```bash
.venv\Scripts\activate
python -m pip install -r requirements.txt
python manage.py makemigrations clinic
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

إذا كان أمر `python` لا يعمل عندك، جرّب `py` أو مسار تثبيت Python الصحيح. لا تحذف أي نسخة Python موجودة.

## 2) أضف أطباء
افتح:
`http://127.0.0.1:8000/admin/`
وسجل الدخول بحساب superuser الذي أنشأته، ثم أضف أطباء من Doctors. الحجز يحتاج طبيبًا موجودًا أولًا.

## 3) تشغيل الـ Frontend
اترك Django شغالًا. افتح Terminal ثاني داخل مجلد المشروع ثم نفّذ:

```bash
python -m http.server 5500 --directory frontend
```

ثم افتح:
`http://127.0.0.1:5500`

لا تفتح index.html بالنقر المزدوج؛ شغّله عبر خادم HTTP كما سبق.

## API Endpoints
- `GET /api/dashboard/` — أرقام الملخص
- `GET /api/doctors/` — قائمة الأطباء
- `GET /api/appointments/` — عرض الحجوزات
- `POST /api/appointments/` — إنشاء حجز
- `PATCH /api/appointments/<id>/` — تعديل الحجز
- `DELETE /api/appointments/<id>/` — حذف الحجز

البيانات محفوظة في `db.sqlite3` داخل مجلد المشروع. يمكنك أيضًا إضافة الحجوزات وإدارتها من واجهة النظام بعد إضافة طبيب.

## ملاحظات مهمة
- هذا مشروع تعليمي محلي: واجهات API مفتوحة للتجربة ولا يحتوي على تسجيل دخول أو صلاحيات مستخدمين. لا تضع بيانات مرضى حقيقية ولا تنشره على الإنترنت قبل إضافة المصادقة والصلاحيات وإعدادات الإنتاج.
- يستخدم المشروع موديل Doctor مستقلًا في تطبيق clinic. لو عندك مشروع DentalClinicSystem قديم بموديلات Doctor وAppointments بالفعل، لا تنسخ هذا الموديل فوق موديلاتك القديمة؛ خذ نسخة احتياطية أولًا، ثم نقدر نعدّل الـ serializers والـ views لتناسب أسماء حقول مشروعك الحالي.
