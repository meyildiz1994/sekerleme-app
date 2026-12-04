# App Review cevabı (1.0 reddi, 3 Aralık 2026)

App Store Connect > Uygulama > App Review > mesajı yanıtla. Ekran kaydını (.mov/.mp4) ekle.
Aynı metni ve kaydı "App Review Information > Notes" alanına da koy.

---

Hello,

Thank you for the review. We have addressed both issues:

**Guideline 2.3.10** – All iPhone screenshots have been replaced. The placeholder status bar has been removed and replaced with a standard iOS status bar. The app is iPhone-only (supportsTablet = false), so there are no iPad screenshot sets.

**Guideline 2.1 (App Tracking Transparency)** – In build 1.0 (8) the ATT request was only shown 24 hours after first launch, together with ad loading, which is why it did not appear during review. In the new build the ATT permission request is shown right after the user completes the first setup screens (baby name and birth date), while the app is active and before the ad SDK is initialized or any data that could be used for tracking is collected. Users who decline can use the whole app; ads are then non-personalized.

Attached is a screen recording on a physical iPhone that shows: a fresh install, the setup flow, the App Tracking Transparency request, and the app flow after the user responds.

Steps to see the request: install the app → tap "Başlayalım" → accept the two privacy checkboxes → "Devam" → enter a name → "Devam" → enter a birth date → "Kaydet ve başla". The ATT request appears immediately after.

Best regards
