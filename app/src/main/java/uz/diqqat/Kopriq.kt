package uz.diqqat

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import android.webkit.JavascriptInterface
import org.json.JSONObject

/**
 * HTML (web/js/4-blok.js) va Android o'rtasidagi ko'prik.
 * JS da window.DiqqatAndroid nomi bilan ko'rinadi.
 */
class Kopriq(private val oyna: Activity) {

    @JavascriptInterface
    fun holat(): String = JSONObject()
        .put("xizmat", Sozlama.xizmatYoqilgan(oyna))
        .put("limitDaq", Sozlama.limitDaq(oyna))
        .put("ishlatilganMs", Sozlama.ishlatilganMs(oyna))
        .put("blokTugashi", Sozlama.blokTugashi(oyna))
        .toString()

    @JavascriptInterface
    fun limitQoy(daq: Int) = Sozlama.limitQoy(oyna, daq)

    @JavascriptInterface
    fun blokBoshla(daq: Int) = Sozlama.blokBoshla(oyna, daq.coerceIn(1, 240))

    @JavascriptInterface
    fun maxsusSozlama() = och(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))

    @JavascriptInterface
    fun ilovaMalumot() = och(
        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + oyna.packageName))
    )

    @JavascriptInterface
    fun telegramOch() {
        val pm = oyna.packageManager
        val ilova = listOf("org.telegram.messenger", "org.telegram.messenger.web", "org.thunderdog.challegram")
            .firstNotNullOfOrNull { pm.getLaunchIntentForPackage(it) }
        och(ilova ?: Intent(Intent.ACTION_VIEW, Uri.parse("https://t.me")))
    }

    private fun och(i: Intent) {
        oyna.runOnUiThread {
            try {
                oyna.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            } catch (_: Exception) {
            }
        }
    }
}
