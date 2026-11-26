package uz.diqqat

import android.accessibilityservice.AccessibilityService
import android.app.KeyguardManager
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent
import android.view.inputmethod.InputMethodManager

/**
 * Qaysi ilova ochiqligini kuzatadi:
 *  - ruxsatsiz ilovada o'tgan vaqtni hisoblaydi (Sozlama.qosh)
 *  - blok paytida ruxsatsiz ilova ochilsa, bosh ekranga qaytarib blok ekranini ko'rsatadi
 */
class Kuzatuvchi : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private var joriy: String? = null
    private var oxirgiTik = 0L
    private var oxirgiHaydash = 0L
    private var doimOchiq = setOf<String>()
    private var favqulodda = setOf<String>()
    private var klaviaturalar = setOf<String>()

    private val tik = object : Runnable {
        override fun run() {
            hisobla()
            tekshir()
            handler.postDelayed(this, 2000)
        }
    }

    override fun onServiceConnected() {
        ruxsatlarniYangila()
        oxirgiTik = SystemClock.elapsedRealtime()
        handler.removeCallbacks(tik)
        handler.post(tik)
    }

    override fun onAccessibilityEvent(e: AccessibilityEvent) {
        if (e.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
        val paket = e.packageName?.toString() ?: return
        // Klaviatura va bildirishnoma pardasi ilova almashtirmaydi
        if (paket in klaviaturalar || paket == "com.android.systemui") return
        hisobla()
        if (paket != joriy) ruxsatlarniYangila()
        joriy = paket
        tekshir()
    }

    override fun onInterrupt() {}

    override fun onDestroy() {
        handler.removeCallbacks(tik)
        super.onDestroy()
    }

    /** O'tgan vaqtni joriy ilovaga yozadi (faqat ekran yoniq va qulf ochiq bo'lsa). */
    private fun hisobla() {
        val hozir = SystemClock.elapsedRealtime()
        val farq = hozir - oxirgiTik
        oxirgiTik = hozir
        val p = joriy ?: return
        // 10 soniyadan katta uzilish = telefon uxlagan, sanamaymiz
        if (farq in 1..10_000 && ekranOchiq() && !ruxsatli(p)) {
            Sozlama.qosh(this, farq)
        }
    }

    private fun tekshir() {
        val p = joriy ?: return
        // Budilnik mashqlari tugamagan bo'lsa: faqat qo'ng'iroq va sozlamalar ochiq, qolgani mashqlarga qaytadi
        if (Budilnik.faol(this)) {
            if (ekranOchiq() && p != packageName && p !in favqulodda) budilnikkaQayt()
            return
        }
        if (Sozlama.bloklanganmi(this) && ekranOchiq() && !ruxsatli(p)) haydash()
    }

    private fun budilnikkaQayt() {
        val hozir = SystemClock.elapsedRealtime()
        if (hozir - oxirgiHaydash < 1500) return
        oxirgiHaydash = hozir
        try {
            startActivity(Intent(this, BudilnikActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: Exception) {
        }
    }

    private fun haydash() {
        val hozir = SystemClock.elapsedRealtime()
        if (hozir - oxirgiHaydash < 1500) return
        oxirgiHaydash = hozir
        performGlobalAction(GLOBAL_ACTION_HOME)
        val i = Intent(this, BlokActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        try {
            startActivity(i)
        } catch (_: Exception) {
            // Ba'zi telefonlar fon'dan ochishga ruxsat bermaydi — bosh ekranga qaytarish yetarli
        }
    }

    private fun ekranOchiq(): Boolean {
        val pm = getSystemService(POWER_SERVICE) as PowerManager
        val km = getSystemService(KEYGUARD_SERVICE) as KeyguardManager
        return pm.isInteractive && !km.isKeyguardLocked
    }

    private fun ruxsatli(paket: String): Boolean =
        paket in doimOchiq || paket.startsWith("org.telegram") || paket == "org.thunderdog.challegram"

    /** Telegram, bosh ekran, qo'ng'iroqlar, sozlamalar va o'zimiz — doim ochiq. */
    private fun ruxsatlarniYangila() {
        val pm = packageManager
        val toplam = mutableSetOf(
            packageName, "android", "com.android.systemui",
            "com.android.settings", "com.android.phone", "com.android.server.telecom",
            "com.google.android.dialer", "com.android.dialer", "com.android.incallui",
            "com.samsung.android.incallui", "com.samsung.android.dialer",
            "com.android.emergency", "com.google.android.permissioncontroller",
            "com.android.permissioncontroller", "com.android.packageinstaller",
            "com.google.android.packageinstaller",
        )
        pm.queryIntentActivities(Intent(Intent.ACTION_DIAL), 0).forEach { toplam.add(it.activityInfo.packageName) }
        // Budilnik paytida ham ochiq: qo'ng'iroq, sozlamalar (bosh ekran emas)
        favqulodda = toplam.toSet()
        val uy = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
        pm.queryIntentActivities(uy, 0).forEach { toplam.add(it.activityInfo.packageName) }
        doimOchiq = toplam

        val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
        klaviaturalar = imm.enabledInputMethodList.map { it.packageName }.toSet() +
            (Settings.Secure.getString(contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD)
                ?.substringBefore('/')?.let { setOf(it) } ?: emptySet())
    }
}
