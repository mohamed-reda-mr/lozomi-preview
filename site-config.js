/* ==========================================================================
   LOZOMI — the only file you edit to change links and contact.

   DOWNLOAD LINKS (the swap point)
   -------------------------------
   Right now there is no public build, so both are empty and every
   download button shows the "قريبًا" (coming soon) state.

   - Direct APK:   apkUrl:  'https://lozomi.com/downloads/lozomi-v1.0.apk'
   - Google Play:  playUrl: 'https://play.google.com/store/apps/details?id=...'

   Fill in either one (or both) and save. On the next load every download
   button on both pages turns into a live link, the "قريبًا" badges switch
   to "متاح الآن", and the Play button appears only if playUrl is set.
   Nothing else in the HTML needs to change.
   ========================================================================== */
window.LOZOMI = {
  apkUrl: '',
  playUrl: '',
  apkVersion: '',            /* optional, e.g. 'v1.0', shown next to the button */
  email: 'mohamedreda.support@gmail.com'
};
