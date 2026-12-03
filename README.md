# Biletrio

Konser, festival ve tur biletleri için Next.js 15 + Supabase MVP.

Mock ödemeli; idempotency, satır kilidi (FOR UPDATE) ve RLS ile gerçek ödeme API’sine geçişe hazır.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript `strict`
- Supabase (PostgreSQL + Auth + RLS) via `@supabase/ssr`
- Zustand (persist), Zod, Tailwind CSS
- Paket yöneticisi: **pnpm**

## Kurulum

```bash
pnpm install
cp .env.example .env.local
# .env.local içine Supabase URL / anon / service_role anahtarlarını yazın
pnpm dev
```

Uygulama: [http://localhost:3000](http://localhost:3000)

**Keşfet üyelik gerektirmez.** Supabase yapılandırılmamışsa (`example.supabase.co` veya bağlantı hatası) uygulama yerel demo katalogunu gösterir (2 konser + 1 tur). Kayıt / giriş / ödeme için gerçek Supabase anahtarları zorunludur.

## Cursor Supabase eklentisi

Sidebar’da **Supabase** ikonunu açın:

1. **Sign in** → organizasyon / proje seçin (yoksa Dashboard’da yeni proje oluşturun).
2. **Link project** / **Add to workspace** ile bu repo’yu bağlayın.
3. Eklentide **Copy env** / **Add to `.env.local`** benzeri aksiyon varsa kullanın; yoksa Project Settings → API’den elle doldurun:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (checkout için; asla client’a koymayın)
4. SQL: eklentiden `supabase/schema.sql` dosyasını açıp çalıştırın veya SQL Editor’e yapıştırın; ardından `supabase/upgrades-v2.sql`, `supabase/upgrades-v3.sql` ve `supabase/upgrades-v4.sql` dosyalarını sırayla çalıştırın. Son olarak isteğe bağlı `supabase/seed.sql`.
5. Bağlantı testi: `node scripts/check-supabase.mjs`
6. Dev sunucusunu yeniden başlatın (`pnpm dev`). Demo banner kaybolur; Keşfet ve `/register` gerçek DB’ye gider.

Auth’ta **Confirm email** açıksa kayıttan sonra gelen maili onaylamanız gerekir; gelmiyorsa Dashboard → Authentication → Providers / Email ayarlarını kontrol edin.

## Supabase: şema + seed

1. [Supabase SQL Editor](https://supabase.com/dashboard) açın.
2. `supabase/schema.sql` içeriğini yapıştırıp çalıştırın (ENUM, tablolar, `purchase_ticket_atomic`, RLS, GRANT).
2b. Ardından upgrade dosyalarını sırayla çalıştırın:
   - `supabase/upgrades-v2.sql` (`refunded` enum, `validate_and_use_ticket`, `cancel_booking_atomic`)
   - `supabase/upgrades-v3.sql` (`purchase_cart_atomic` ile çok kalemli checkout atomikliği)
   - `supabase/upgrades-v4.sql` (self-serve kayıtta rolü `customer` olarak kilitler)
3. Uygulamadan bir kullanıcı kaydedin (`/register`).
4. Organizatör yapmak için (manuel onay — public self-serve yok). Adaylar `/partners` üzerinden başvurur; onay sonrası:

```sql
UPDATE public.profiles
SET role = 'organizer'
WHERE email = 'SIZIN@EMAIL.com';
```

Onaylı organizatörler `/login?next=/dashboard/organizer` ile panele girer. Panel URL’si public menüde gösterilmez.
5. `supabase/seed.sql` çalıştırın (2 konser + 1 tur). Seed, mevcut organizer profilini kullanır.

## Ödeme notu

Checkout Server Action ~2 sn mock banka onayı bekler, sonra **service role** ile `purchase_cart_atomic` RPC çağırır.

- Service role yalnızca `src/lib/supabase/service.ts` içinde (`server-only` korumalı).
- Client bundle’a sızmaz.

## E-posta bildirimleri (Resend)

Checkout onayı ve iptal/iade mailleri [`src/lib/notifications.ts`](src/lib/notifications.ts) üzerinden gider.

1. [Resend](https://resend.com) hesabı açın, domain doğrulayın (veya test için `onboarding@resend.dev`).
2. `.env.local` içine ekleyin:
   - `RESEND_API_KEY` — API anahtarı
   - `NOTIFICATION_FROM_EMAIL` — örn. `Biletrio <bilet@biletrio.com>` (doğrulanmış domain)
   - `NOTIFICATIONS_ENABLED` — opsiyonel; `false` ile zorla mock
3. Key yoksa veya `NOTIFICATIONS_ENABLED=false` ise gönderim `console.info` mock’a düşer; checkout yine başarılı döner (e-posta hatası rezervasyonu bozmaz).

## TODO (kapsam dışı)

- Gerçek ödeme: Stripe / Iyzico
- SMS bilet teslimi
- Uygulama içi bildirim merkezi
- Etkinlik hatırlatıcıları (24s önce e-posta)
- Admin paneli (organizer başvuru onayı UI)
- i18n
- Test suite (kod test edilebilir tutuldu)

## Partner / organizatör

Public vitrin B2C’dir. Organizatör paneli menüde yoktur; başvuru [`/partners`](/partners) üzerinden yapılır. Rol `organizer` manuel SQL ile verilir (yukarıdaki seed adımı).

## Güvenlik kabul kriterleri

| Kriter | Nasıl |
|--------|--------|
| Idempotency | `bookings.idempotency_key UNIQUE`; aynı key ikinci çağrıda mevcut booking döner |
| Oversell yok | RPC içinde `SELECT … FOR UPDATE` + atomik `remaining_capacity` azaltımı |
| RLS | Tüm tablolarda ENABLED; kullanıcı yalnız kendi kayıtlarını görür |
| Sunucu-only ödeme | `createServiceClient` → `server-only`; `"use client"` import yok |
