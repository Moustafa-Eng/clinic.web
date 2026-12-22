# ClinicDemo — Front-end Architecture

واجهة Angular لتطبيق العيادة (ClinicDemo). الكلام هنا مش وصف للفولدرز وبس،
ده شرح **ليه** كل حاجة في مكانها، وإيه القرارات اللي كانت غير بديهية.

- Angular **20.3** (standalone components، signals، zoneless change detection)
- TypeScript strict بالكامل (`strict`, `strictTemplates`)
- مفيش SSR: التطبيق SPA بيقرا التوكن من `localStorage`، والـAPI على origin تاني.

---

## 1. الهيكل

```text
src/
  app/
    core/                        # حاجات singleton بيستخدمها أكتر من feature
      auth/
        session.service.ts       # الحالة الوحيدة للجلسة: التوكن + اسم الدكتور
      interceptors/
        auth.interceptor.ts      # بيحط الـBearer token + بيعالج 401
      guards/
        auth.guard.ts            # authGuard + guestGuard
    shared/                      # components عرض بس، مفيش HTTP ولا state
      ui/
        page-header/
        empty-state/
        alert/
    features/
      auth/
        pages/login/             # صفحة اللوجن
        models/auth.model.ts
        services/auth-api.service.ts
        auth.routes.ts
      patients/
        pages/
          patient-list/          # قائمة المرضى
          patient-detail/        # ملف المريض + روشتاته + الطباعة
          patient-form/          # إنشاء/تعديل مريض
        components/
          patient-card/          # كارت مريض (presentational)
          prescription-row/      # صف روشتة (presentational)
        models/patient.model.ts
        models/prescription.model.ts
        services/patient-api.service.ts
        services/prescription-api.service.ts
        patients.routes.ts
    layout/
      shell/                     # الإطار اللي بيلف الصفحات المحمية
      header/                    # هيدر: اسم الدكتور + خروج
    app.config.ts                # providers التطبيق
    app.routes.ts                # الراوتس الأساسية
    app.ts                       # root component
  environments/
    environment.ts               # production
    environment.development.ts   # ng serve
  styles.scss                    # tokens + كلاسات مشتركة
```

### كل فولدر وليه موجود

| الفولدر | ليه موجود |
| --- | --- |
| `core/` | الحاجات اللي لازم تبقى **نسخة واحدة** في التطبيق كله: الجلسة، الـinterceptor، الـguards. لو حطيناها في feature، كل feature هتعمل نسخة والـtoken هيبقى في مكانين. |
| `core/auth/` | `SessionService` هو المصدر الوحيد للتوكن. الـinterceptor والـguard والـheader كلهم بيقروا منه، ومحدش غير الـservice نفسه بيكتب فيه. |
| `core/interceptors/` | سلوك بيحصل على **كل** request، مش على feature معينة. |
| `core/guards/` | قرار الدخول على الراوتس مكان واحد، مش متكرر في كل feature. |
| `shared/` | components عرض عامة. أي حاجة هنا لازم تشتغل في أي feature، ولو احتاجت بيانات بتاخدها كـ`input`. |
| `features/auth/` | كل حاجة عن تسجيل الدخول: الصفحة، موديلز الـauth، ونداءات `/auth`. |
| `features/patients/` | كل حاجة عن المرضى والروشتات: الصفحات، الكومبوننتس، الموديلز، والخدمات. |
| `features/*/pages/` | صفحات = بتوصل لـservice، بتدير state، وبتربط الراوت. |
| `features/*/components/` | كومبوننتس جوه الـfeature، عرض بس، بتاخد `input` وبتبعت `output`. |
| `features/*/models/` | شكل البيانات كما هي في الـAPI. |
| `features/*/services/` | نداءات HTTP للـfeature. مفيش state جوه الخدمة. |
| `layout/` | الهيكل الخارجي (shell + header). طبقة تركيب فوق الـfeatures. |
| `environments/` | عنوان الـAPI بيتغير وقت الـbuild، مش في الكود. |

---

## 2. قاعدة الاعتمادية (أهم جزء)

```text
layout  →  features  →  core + shared
                ↑
             shared (مستقل تمامًا)
```

| مسموح | ممنوع |
| --- | --- |
| feature تنادي `core` و `shared` | `core` تنادي feature |
| `layout` تركّب features | `shared` تنادي `core` أو feature |
| `shared` تستخدم Angular بس | أي `HttpClient` جوه أي component |
| feature تستخدم feature تانية عن طريق راوتها | feature تعمل import من جوه feature تانية بالمسار |

الحاجات اللي القاعدة دي بتمنعها عمليًا:

- **مفيش `HttpClient` في أي component.** الصفحة بتنادي `PatientApiService`، والـservice هو اللي بيعرف الـURL. لو الـAPI اتغير، بيتعدل في مكان واحد.
- **`shared` مش عارفة حاجة عن البيزنس.** `page-header` ميعرفش يعني إيه مريض؛ بياخد `title` وبيعرضه.
- **`core` مفيش فيها موديل خاص بـfeature.** `auth.model.ts` و `patient.model.ts` قاعدين جوه الـfeature بتاعتهم. النوع الوحيد اللي في `core` هو شكل الجلسة المحفوظة (`StoredSession`) لأنه ملك `SessionService` نفسه.

> استثناء واحد مكتوب ومقصود: `layout/shell` بينادي `AuthApiService` عشان يسأل `/auth/me` مرة واحدة عند التحميل.
> السبب إن الـshell هو طبقة التركيب اللي فوق الـfeatures، وده مكانه الطبيعي، والاتجاه (فوق → تحت) هو الاتجاه الصح.
> الاتجاه الممنوع هو `core`/`shared` → feature، وده مش بيحصل.

---

## 3. مسار الطلب: من الكليك للـAPI

مثال: فتح ملف مريض.

```text
patient-detail.page.ts
   │  inject(PatientApiService)
   ▼
patient-api.service.ts       GET {apiUrl}/patients/7
   │  HttpClient
   ▼
auth.interceptor.ts          + Authorization: Bearer <token>
   │
   ▼
ClinicDemo.Api               (JWT → DoctorId → بيانات الدكتور بس)
   │
   ▼
interceptor (catchError)     401؟ → session.clear() → /login
   │
   ▼
patient-detail.page.ts       patient.set(res)  ← signal → إعادة رسم
```

---

## 4. القرارات غير البديهية

### 4.1 Signals بدل BehaviorSubject

`SessionService` بيستخدم `signal` + `computed`:

```ts
private readonly state = signal<StoredSession | null>(this.readFromStorage());
readonly token = computed(() => this.state()?.token ?? null);
readonly isAuthenticated = computed(() => this.state() !== null);
```

ليه:

- **مفيش اشتراك يتقفل.** `BehaviorSubject` لازم حد يعمل `subscribe` و `unsubscribe`؛ الـsignal بيتقرأ في أي مكان من غير دورة حياة.
- **الـcomputed بيشتغل لوحده.** `isAuthenticated` مش نسخة من التوكن، هو مشتق منه؛ مستحيل يبقوا متضاربين.
- **التحديث دقيق.** لما التوكن يتغير، اللي بيقرأ `token` بس هو اللي بيتأثر، مش كل التطبيق.
- **مع zoneless change detection** الـsignal هو اللي بيقول لـAngular "فيه حاجة اتغيرت". مع `BehaviorSubject` كان لازم نتدخّل يدويًا.

الـstate اللي بيخص صفحة واحدة (قائمة المرضى، المريض المفتوح) عايش في الصفحة نفسها كـ`signal`، ومش مرفوع لخدمة عامة. الخدمة العامة للبيانات المشتركة بس؛ رفع state لخدمة عشان "يمكن حد يحتاجه بعدين" هو اللي بيخلي التطبيقات تتلخبط.

### 4.2 `AuthApiService` منفصل عن `SessionService`

- `AuthApiService` (جوه `features/auth`): بينادي `/auth/login` و `/auth/me`. شغله HTTP وبس.
- `SessionService` (جوه `core/auth`): بيمسك التوكن في الذاكرة وفي `localStorage`.

لو دمجناهم، الـ`core` هيبقى فيها `HttpClient` بيعمل login، والـfeature هتبقى بلا معنى. الفصل كمان بيخلي الـinterceptor والـguard يعتمدوا على حاجة صغيرة (الجلسة) مش على خدمة بتتكلم مع السيرفر.

### 4.3 الـinterceptor وظيفي (functional) ووظيفته اتنين

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const token = session.token();
  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token !== null) session.clear();
      return throwError(() => error);
    }),
  );
};
```

- **حط التوكن:** بدل ما كل service يكتب `headers: { Authorization: ... }` ويتنسى واحد.
- **اعالج 401:** توكن منتهي أو مرفوض = جلسة ميتة، فالخروج تلقائي.
- **شرط `token !== null` مقصود:** 401 على `/auth/login` معناها كلمة مرور غلط، مش جلسة منتهية. من غير الشرط ده، أي محاولة لوجن غلط هتودّي اليوزر لصفحة اللوجن اللي هو واقف عليها أصلًا وتفضل تـreload.

النسخة الوظيفية (`HttpInterceptorFn`) هي الطريقة الحالية؛ الكلاس + `HTTP_INTERCEPTORS` بقى legacy.

### 4.4 الـguard وظيفي، وواحد للداخل وواحد للخارج

- `authGuard` على راوت الـshell: من غير توكن → `/login?returnUrl=...`.
- `guestGuard` على صفحة اللوجن: لو داخل بالفعل → `/patients`.

الـ`returnUrl` بيترجع له بعد اللوجن، لأن ده اللي بيحصل في الاستخدام الحقيقي: حد بيفتح لينك مباشر، يتوجه للوجن، وبعدها يكمّل من نفس المكان.

### 4.5 Lazy routes لكل feature

```ts
{ path: 'login',   loadChildren: () => import('@features/auth/auth.routes').then(m => m.AUTH_ROUTES) },
{ path: 'patients',loadChildren: () => import('@features/patients/patients.routes').then(m => m.PATIENTS_ROUTES) },
```

اليوزر اللي على صفحة اللوجن مبيحمّلش كود المرضى خالص. وكل feature عندها `*.routes.ts` بتاعها، فالراوتس بتاعة أي feature متجمعة في ملف واحد بدل ما `app.routes.ts` يبقى قائمة طويلة.

كمان `loadComponent` لكل صفحة: صفحة التفاصيل مش بتتحمّل غير لما تفتح.

### 4.6 الموديلز منفصلة عن الخدمات

`patient.model.ts` فيه `Patient`، `PatientDetails`، `SavePatientRequest`. الخدمة بتستوردهم.

ليه:

- الـinterface بتوصف **شكل البيانات**، والخدمة بتوصف **السلوك**. حاجتين مختلفين.
- لو النوع جوه الخدمة، أي component عايز النوع بس لازم يستورد الخدمة كلها، فيتربط بيها لمجرد `type`. وده بالظبط اللي بيخلي إعادة الاستخدام مستحيلة.
- لما الـAPI يتغير، بتعدل ملف واحد.

فيه تفصيلة مقصودة: `PatientPrescription` (بدون `patientId`) منفصل عن `Prescription` (بالـ`patientId`)، لأن `GET /patients/{id}` بيرجّع الروشتة مختصرة، و `GET /prescriptions/{id}` بيرجّعها كاملة. كذب النوع على الكومبايلر عشان "نستخدم نوع واحد" بيخلق باجات وقت التشغيل.

### 4.7 الطباعة بالتوكن — أهم قرار تقني في المشروع

`GET /api/prescriptions/{id}/print` بيرجّع HTML، ومحتاج `Authorization: Bearer`. يعني:

```ts
window.open(`${environment.apiUrl}/prescriptions/${id}/print`); // ❌ 401 دايماً
```

لأن المتصفح لما بيعمل تنقل (navigation) مبيبعتش هيدرز مخصصة. الهيدر بيتحط من JavaScript على XHR/fetch بس.

الحل المطبّق:

```ts
const tab = window.open('', '_blank');          // 1) التاب يتفتح في نفس لحظة الكليك
this.prescriptionsApi.printHtml(id).subscribe({  // 2) HttpClient → interceptor → التوكن
  next: (html) => {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    tab.location.href = url;                     // 3) التاب يروح للـblob
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
});
```

تلات تفاصيل صغيرة كل واحدة فيهم بتكسر الحل لو اتشالت:

1. **التاب بيتفتح الأول، مش بعد الرد.** `window.open` بعد `subscribe` مش جوه الـuser gesture، فالمتصفح بيعتبره popup وبيبلوكه.
2. **blob URL مش `document.write`.** الـblob ليه origin آمن، والمحتوى بيتعرض كصفحة عادية، والـRTL والستايل اللي جايين من السيرفر شغالين زي ما هما.
3. **`revokeObjectURL` متأخر 60 ثانية.** لو استرجعناه فورًا، التاب ممكن يلاقي الـURL اتشال قبل ما يحمّل، والطباعة تطلع بيضاء.

`printHtml` في الخدمة مكتوبة كده:

```ts
printHtml(id: number): Observable<string> {
  return this.http.get(`${this.baseUrl}/${id}/print`, { responseType: 'text' });
}
```

`responseType: 'text'` مقصود: Angular بيفشل لو حاول يفكّها JSON.

### 4.8 صفحة واحدة للإنشاء والتعديل

`patient-form.page.ts` بتقرا `:id` من الراوت. موجود = تعديل، مش موجود = إنشاء.

ليه: نسختين من نفس الفورم معناها إن أي حقل جديد هيتضاف في واحدة وتتنسى في التانية. الفرق بينهم سطرين، مش صفحتين.

### 4.9 `withComponentInputBinding`

```ts
provideRouter(routes, withComponentInputBinding())
```

بها `:id` في الراوت بيتحول لـ`input` في الصفحة:

```ts
readonly id = input.required<string>();   // /patients/:id
readonly returnUrl = input<string>('/patients'); // ?returnUrl=...
```

بدل `ActivatedRoute.snapshot.paramMap.get('id')` + تحويل يدوي + `unsubscribe`. الأنواع بقت معروفة للكومبايلر، والـ`strictTemplates` بيتحقق منها.

### 4.10 Typed reactive forms

```ts
readonly form = this.formBuilder.group({
  name: this.formBuilder.control('', [Validators.required]),
  age: this.formBuilder.control<number | null>(null, [Validators.min(0), Validators.max(130)]),
});
```

`NonNullableFormBuilder` بيخلي الحقول النصية `string` مش `string | null`، فالـ`getRawValue()` بيرجّع نوع معروف. `age` مسموح `null` عن قصد، لأن السن اختياري في الـAPI.

فيه نقطة تحويل صغيرة في `toRequest()`: الفورم بيرجّع نصوص فاضية `''`، والـAPI بيفرّق بين `null` و `''` (في الداتابيز `NULL` مقابل نص فاضي). بنحوّل الفاضي لـ`null` في مكان واحد.

### 4.11 إزالة SSR

المشروع الأصلي كان متعمل بـSSR. اتشال لأن:

- التوكن في `localStorage`، و`localStorage` مش موجود على السيرفر. أي محاولة قراءة أثناء الـrender على السيرفر هترمي.
- الصفحات كلها محمية بتوكن، فمفيش حاجة مفيدة تتعمل render على السيرفر.
- الـAPI على origin تاني، وSSR كان هيزوّد سيرفر Node يتكلم معاه من غير أي فايدة للمستخدم.

النتيجة: `ng build` بيطلّع SPA ساكن في `dist/clinic-web/browser`، ينفع يترفع على أي static host.

### 4.12 Zoneless + OnPush

كل كومبوننت `ChangeDetectionStrategy.OnPush`، والتطبيق كله `provideZonelessChangeDetection()`. مع الـsignals، Angular بيعرف يتغير إيه بالظبط. النتيجة: مفيش `zone.js`، ومفيش إعادة رسم للصفحة كلها عشان قيمة واحدة اتغيرت.

---

## 5. الـAPI المستهلك

| الغرض | الـendpoint | بيرجّع |
| --- | --- | --- |
| لوجن | `POST /api/auth/login` | `{ token, fullName }` |
| بيانات الدكتور | `GET /api/auth/me` | `{ id, username, fullName }` |
| قائمة المرضى | `GET /api/patients` | `Patient[]` |
| مريض + روشتاته | `GET /api/patients/{id}` | `PatientDetails` |
| إضافة مريض | `POST /api/patients` | `Patient` |
| تعديل مريض | `PUT /api/patients/{id}` | `204` |
| حذف مريض | `DELETE /api/patients/{id}` | `204` |
| إضافة روشتة | `POST /api/prescriptions` | `Prescription` |
| طباعة روشتة | `GET /api/prescriptions/{id}/print` | HTML |

ملاحظتين من الـbackend بيأثروا على الواجهة:

- كل قراءة وكتابة مفلترة بـ`DoctorId` من الـJWT، فالواجهة مش بتبعت `doctorId` خالص. لو بعتّ، السيرفر بيتجاهله.
- مريض مش بتاع الدكتور بيرجّع **404 مش 403** (عشان ميتسربش وجوده). الواجهة بتتعامل مع 404 على إنه "مش موجود أو مش تابع لك".

---

## 6. التشغيل

```bash
npm install
npm start        # http://localhost:4200  (لازم البورت ده — الـCORS في الـAPI بيسمح بيه)
npm run build    # dist/clinic-web/browser
```

- `environment.development.ts` → `http://localhost:7000/api` (الباك إند المحلي).
- `environment.ts` → `https://clinicdemo.tryasp.net/api` (اللايف).

`fileReplacements` في `angular.json` هي اللي بتستبدل الملف وقت الـbuild، فالـbundle النهائي فيه ملف واحد بس.

---

## 7. اللي لسه (لو المشروع هيكمل)

1. **صفحة تسجيل حساب** — `POST /auth/register` موجودة في الـAPI، والواجهة مفيهاش ليها شاشة.
2. **Refresh token** — التوكن الحالي بيتعمل له logout عند الانتهاء، مفيش تجديد صامت.
3. **Tests** — مفيش unit tests. أول حاجة تستحق: `SessionService` (منطق التوكن) و `authInterceptor` (401 وشرط الـlogin).
4. **حذف/تعديل روشتة** — الـAPI فيه `PUT` و `DELETE` للروشتة، والواجهة فيها إنشاء وطباعة بس.
5. **Pagination** — `GET /patients` بيرجّع الكل؛ لما العدد يكبر لازم paging من السيرفر.
