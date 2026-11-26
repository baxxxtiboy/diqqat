package uz.diqqat

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import java.util.Calendar

/**
 * Budilnik: vaqtni rejalashtirish, jiringlash va "faol" holat.
 * Mashqlar (10 otjimaniya, 10 o'tirib-turish, 1 daq planka) tugamaguncha faol qoladi.
 *
 * SharedPreferences "budilnik":
 *   yoqilgan        Boolean (standart true)
 *   vaqt            "06:00"
 *   kunlar          "1,2,3,4,5,6"  (0 = yakshanba ... 6 = shanba, JS getDay() bilan bir xil)
 *   faolBoshlangan  Long (budilnik chalingan vaqt, epoch ms; 0 = faol emas)
 */
object Budilnik {
    private const val FAOL_MAKS_MS = 2 * 60 * 60_000L // 2 soatdan keyin o'zi o'chadi (xato bo'lsa qamalib qolmaslik uchun)

    private var pleer: MediaPlayer? = null
    private var vibrator: Vibrator? = null

    private fun prefs(c: Context) = c.getSharedPreferences("budilnik", Context.MODE_PRIVATE)
    private fun am(c: Context) = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    fun yoqilgan(c: Context) = prefs(c).getBoolean("yoqilgan", true)
    fun vaqt(c: Context) = prefs(c).getString("vaqt", "06:00") ?: "06:00"
    fun kunlar(c: Context): Set<Int> = (prefs(c).getString("kunlar", "1,2,3,4,5,6") ?: "")
        .split(',').mapNotNull { it.trim().toIntOrNull() }.filter { it in 0..6 }.toSet()

    fun saqla(c: Context, yoq: Boolean, vaqt: String, kunlar: String) {
        val toza = if (Regex("^\\d{2}:\\d{2}$").matches(vaqt)) vaqt else "06:00"
        prefs(c).edit().putBoolean("yoqilgan", yoq).putString("vaqt", toza).putString("kunlar", kunlar).apply()
        rejalashtir(c)
    }

    /** Keyingi chalish vaqti (epoch ms), 0 = yo'q. */
    fun keyingi(c: Context): Long {
        if (!yoqilgan(c)) return 0
        val kun = kunlar(c)
        if (kun.isEmpty()) return 0
        val (soat, daq) = vaqt(c).split(':').map { it.toInt() }
        val hozir = System.currentTimeMillis()
        for (i in 0..7) {
            val t = Calendar.getInstance().apply {
                add(Calendar.DAY_OF_YEAR, i)
                set(Calendar.HOUR_OF_DAY, soat)
                set(Calendar.MINUTE, daq)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            if (t.timeInMillis > hozir + 1000 && (t.get(Calendar.DAY_OF_WEEK) - 1) in kun) return t.timeInMillis
        }
        return 0
    }

    fun aniqRuxsat(c: Context): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am(c).canScheduleExactAlarms()

    private fun ochish(c: Context): PendingIntent = PendingIntent.getActivity(
        c, 7, Intent(c, BudilnikActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    fun rejalashtir(c: Context) {
        val t = keyingi(c)
        if (t == 0L) am(c).cancel(ochish(c)) else qoy(c, t)
    }

    /** "Sinab ko'rish": 10 soniyadan keyin chaladi. Chalgach asl jadval qayta qo'yiladi. */
    fun sinov(c: Context) = qoy(c, System.currentTimeMillis() + 10_000)

    private fun qoy(c: Context, vaqt: Long) {
        try {
            if (aniqRuxsat(c)) {
                val korsat = PendingIntent.getActivity(
                    c, 8, Intent(c, AsosiyActivity::class.java), PendingIntent.FLAG_IMMUTABLE
                )
                am(c).setAlarmClock(AlarmManager.AlarmClockInfo(vaqt, korsat), ochish(c))
            } else {
                am(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, vaqt, ochish(c))
            }
        } catch (_: SecurityException) {
            am(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, vaqt, ochish(c))
        }
    }

    // ---------- Faol holat (mashqlar tugamagan) ----------

    fun faol(c: Context): Boolean {
        val b = prefs(c).getLong("faolBoshlangan", 0)
        return b > 0 && System.currentTimeMillis() - b < FAOL_MAKS_MS
    }

    fun boshla(c: Context) {
        if (!faol(c)) prefs(c).edit().putLong("faolBoshlangan", System.currentTimeMillis()).apply()
        ovozYoq(c)
        rejalashtir(c) // ertangi budilnik
    }

    fun tugat(c: Context) {
        prefs(c).edit().putLong("faolBoshlangan", 0).apply()
        ovozOchir()
    }

    // ---------- Ovoz va titrash ----------

    fun ovozYoq(c: Context) {
        val ctx = c.applicationContext
        if (pleer == null) {
            try {
                // Budilnik ovozi juda past bo'lsa, 70% gacha ko'taramiz
                val audio = ctx.getSystemService(Context.AUDIO_SERVICE) as AudioManager
                val maks = audio.getStreamMaxVolume(AudioManager.STREAM_ALARM)
                if (audio.getStreamVolume(AudioManager.STREAM_ALARM) < maks * 7 / 10) {
                    audio.setStreamVolume(AudioManager.STREAM_ALARM, maks * 7 / 10, 0)
                }
                val manba = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                    ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
                pleer = MediaPlayer().apply {
                    setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                    )
                    setDataSource(ctx, manba)
                    isLooping = true
                    prepare()
                    start()
                }
            } catch (_: Exception) {
                pleer = null
            }
        }
        if (vibrator == null) {
            @Suppress("DEPRECATION")
            val v = ctx.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            val naqsh = longArrayOf(0, 800, 600)
            if (Build.VERSION.SDK_INT >= 26) {
                v.vibrate(VibrationEffect.createWaveform(naqsh, 0))
            } else {
                @Suppress("DEPRECATION")
                v.vibrate(naqsh, 0)
            }
            vibrator = v
        }
    }

    fun ovozOchir() {
        pleer?.let {
            try { it.stop() } catch (_: Exception) {}
            it.release()
        }
        pleer = null
        vibrator?.cancel()
        vibrator = null
    }
}
