package uz.diqqat

import android.content.Intent

/** Bloklangan ilova ochilganda chiqadigan ekran (index.html#blok). */
class BlokActivity : AsosiyActivity() {

    override val manzil = "file:///android_asset/index.html#blok"

    override fun onResume() {
        super.onResume()
        // Blok tugagan bo'lsa bu ekran kerak emas
        if (!Sozlama.bloklanganmi(this)) finish()
    }

    // "Orqaga" bloklangan ilovaga emas, bosh ekranga olib boradi
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        startActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        finish()
    }
}
