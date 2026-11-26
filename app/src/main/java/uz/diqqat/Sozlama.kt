package uz.diqqat

import android.content.Context
import android.provider.Settings
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Bloklash qoidalari va ularning saqlanishi.
 *
 * Qoida: Telegramdan boshqa ilovalarda [limitDaq] daqiqa o'tirilsa,
 * ular [BLOK_DAQ] daqiqaga (3 soat) yopiladi. Blok tugagach hisob yana noldan boshlanadi.
 * Yarim tunda ham hisob nolga tushadi.
 *
 * SharedPreferences "diqqat":
 *   limitDaq      Int   (standart 60)
 *   ishlatilganMs Long  (shu davrda ishlatilgan vaqt)
 *   sana          "2026-11-26" (hisob qaysi kunniki)
 *   blokTugashi   Long  (blok tugaydigan vaqt, epoch ms; 0 = blok yo'q)
 */
object Sozlama {
    const val BLOK_DAQ = 180

    private fun prefs(c: Context) = c.getSharedPreferences("diqqat", Context.MODE_PRIVATE)

    private fun bugun(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

    private fun kunniYangila(c: Context) {
        val p = prefs(c)
        if (p.getString("sana", "") != bugun()) {
            p.edit().putString("sana", bugun()).putLong("ishlatilganMs", 0).apply()
        }
    }

    fun limitDaq(c: Context) = prefs(c).getInt("limitDaq", 60)

    fun ishlatilganMs(c: Context): Long {
        kunniYangila(c)
        return prefs(c).getLong("ishlatilganMs", 0)
    }

    fun blokTugashi(c: Context) = prefs(c).getLong("blokTugashi", 0)

    fun bloklanganmi(c: Context) = blokTugashi(c) > System.currentTimeMillis()

    /** Kuzatuvchi har necha soniyada chaqiradi: ruxsatsiz ilovada o'tgan vaqtni qo'shadi. */
    fun qosh(c: Context, ms: Long) {
        if (bloklanganmi(c)) return
        kunniYangila(c)
        val p = prefs(c)
        val yangi = p.getLong("ishlatilganMs", 0) + ms
        if (yangi >= limitDaq(c) * 60_000L) {
            blokBoshla(c, BLOK_DAQ)
        } else {
            p.edit().putLong("ishlatilganMs", yangi).apply()
        }
    }

    fun blokBoshla(c: Context, daq: Int) {
        val tugash = System.currentTimeMillis() + daq * 60_000L
        // Allaqachon uzunroq blok bo'lsa, qisqartirmaymiz
        if (tugash <= blokTugashi(c)) return
        prefs(c).edit()
            .putLong("blokTugashi", tugash)
            .putLong("ishlatilganMs", 0)
            .apply()
    }

    fun limitQoy(c: Context, daq: Int) {
        if (bloklanganmi(c)) return // blok paytida o'zgartirib bo'lmaydi
        prefs(c).edit().putInt("limitDaq", daq.coerceIn(5, 240)).apply()
    }

    /** Foydalanuvchi "Diqqat" maxsus imkoniyatini yoqqanmi? */
    fun xizmatYoqilgan(c: Context): Boolean {
        val yoqilgan = Settings.Secure.getString(c.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: return false
        val bizniki = "${c.packageName}/${Kuzatuvchi::class.java.name}"
        val qisqa = "${c.packageName}/.Kuzatuvchi"
        return yoqilgan.split(':').any { it.equals(bizniki, true) || it.equals(qisqa, true) }
    }
}
