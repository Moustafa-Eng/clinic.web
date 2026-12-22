# ClinicDemo — Front-end (Angular)

واجهة الويب لتطبيق العيادة: تسجيل دخول الدكتور، إدارة المرضى، وكتابة وطباعة الروشتات.
بتتكلم مع الـAPI بتاع `ClinicDemo.Api`.

- **Angular 20.3** — standalone components، signals، zoneless change detection
- **Clean / feature-based architecture**: `core` / `shared` / `features` / `layout`
- **Strict TypeScript** + typed reactive forms + lazy routes

## التشغيل

```bash
npm install
npm start
```

بيشتغل على <http://localhost:4200> — البورت ده مقصود، لأن الـCORS في الـAPI بيسمح بيه بالتحديد.

```bash
npm run build   # dist/clinic-web/browser  (SPA ساكن، مفيش SSR)
```

## عنوان الـAPI

| الملف | بيستخدم إمتى | apiUrl |
| --- | --- | --- |
| `src/environments/environment.development.ts` | `ng serve` | `http://localhost:7000/api` |
| `src/environments/environment.ts` | `ng build` | `https://clinicdemo.tryasp.net/api` |

التبديل بيحصل عن طريق `fileReplacements` في `angular.json`، مش بكود.

## الهيكل باختصار

```text
src/app/
  core/       الجلسة + الـinterceptor + الـguards   (singletons)
  shared/     components عرض بس                     (مفيش HTTP)
  features/   auth (login) · patients (list/detail/form)
  layout/     shell + header
```

القاعدة: `features` تنادي `core` و `shared`، والعكس ممنوع. مفيش `HttpClient` جوه أي component.

التفاصيل الكاملة والسبب ورا كل قرار: **[docs/FRONTEND-ARCHITECTURE.md](docs/FRONTEND-ARCHITECTURE.md)**

## حساب تجريبي

بيانات الدخول بتتظبط من الـbackend؛ الحساب اللي مستخدم في الديمو اللايف هو `dr.ahmed`.
