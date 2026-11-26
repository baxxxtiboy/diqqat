package uz.diqqat

import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager

/** Budilnik ekrani (index.html#budilnik): qulflangan ekran ustida ochiladi, mashqlarsiz yopilmaydi. */
class BudilnikActivity : AsosiyActivity() {

    override val manzil = "file:///android_asset/index.html#budilnik"

    override fun onCreate(saqlangan: Bundle?) {
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        super.onCreate(saqlangan)
        Budilnik.boshla(this)
    }

    // "Orqaga" tugmasi ishlamaydi — avval mashqlar
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {}

    override fun onDestroy() {
        super.onDestroy()
        // Mashqlar tugamay yopib yuborilsa — qaytadan ochiladi
        if (Budilnik.faol(this)) {
            try {
                startActivity(Intent(this, BudilnikActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            } catch (_: Exception) {
            }
        }
    }
}
