# Nur Academy — onlayn Islomiy akademiya

Kurslar: **Arab tili**, **Islomiy qissalar va Qur'on**, **Tajvid**.

Ochish: `/academy` (Vercel) yoki `academy/index.html` faylini brauzerda oching.

## Rollar va panellar

| Rol | Demo login | Nimani ko'radi |
|---|---|---|
| Administrator | `admin` / `admin123` | Butun akademiya: nazorat paneli, barcha sinf xonalar, o'quvchilar, xodimlar, eksport/import |
| Koordinator | `koordinator1` / `koord123` | Faqat o'ziga biriktirilgan sinf xonalar: davomat, baholar, o'quvchi qo'shish |
| Ustoz | `ustoz1` / `ustoz123` | O'zi dars beradigan sinf xonalar: jonli dars davomati, baholar |
| O'quvchi | `t001` / `1234` | Shaxsiy natijalar: davomat, baholar, guruhdagi o'rni, keyingi dars va darsga kirish havolasi |

## Asosiy imkoniyatlar

- **Sinf xonalar** — har biri 60 o'ringacha (sig'im sozlanadi). Kurs, ustoz, koordinator, dars kunlari/vaqti, onlayn dars havolasi.
- **Jonli dars** — 60 o'rinli "o'rindiqlar" to'ri: bosib keldi / kechikdi / kelmadi belgilanadi, "Hammasi keldi" tugmasi.
- **Baholar** — test, uy vazifasi, qiroat, yodlash, imtihon; butun guruh uchun bitta jadvalda kiritiladi.
- **Nazorat paneli** — o'quvchilar soni, bandlik, o'rtacha davomat va ball, kurslar bo'yicha davomat grafigi, guruhlar jadvali, xavf ostidagi o'quvchilar.
- **Eksport** — JSON zaxira nusxa va CSV natijalar.

## Muhim eslatma

Bu versiya ma'lumotlarni **brauzerning localStorage** xotirasida saqlaydi (demo/prototip).
Haqiqiy foydalanish uchun (bir nechta qurilmadan kirish, xavfsiz parollar) server va ma'lumotlar bazasi
(masalan Supabase/Firebase) ulanishi kerak — interfeys va ma'lumotlar modeli bunga tayyor.
