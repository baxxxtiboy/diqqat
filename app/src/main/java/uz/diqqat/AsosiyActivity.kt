package uz.diqqat

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.webkit.WebView

/** Asosiy oyna: web/index.html ni ko'rsatadi (reja, baholar, blok sozlamalari). */
open class AsosiyActivity : Activity() {

    protected lateinit var veb: WebView
    protected open val manzil = "file:///android_asset/index.html"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(saqlangan: Bundle?) {
        super.onCreate(saqlangan)
        veb = WebView(this)
        veb.setBackgroundColor(0xFF0F1629.toInt())
        veb.settings.javaScriptEnabled = true
        veb.settings.domStorageEnabled = true // reja va baholar localStorage'da
        veb.settings.allowFileAccess = true
        veb.addJavascriptInterface(Kopriq(this), "DiqqatAndroid")
        setContentView(veb)
        veb.loadUrl(manzil)
        if (javaClass == AsosiyActivity::class.java) Budilnik.rejalashtir(this)
    }

    override fun onResume() {
        super.onResume()
        // Budilnik mashqlari tugamagan bo'lsa — ilova ochilganda ham mashqlarga qaytaradi
        if (javaClass != BudilnikActivity::class.java && Budilnik.faol(this)) {
            startActivity(Intent(this, BudilnikActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }
    }

    override fun onDestroy() {
        veb.destroy()
        super.onDestroy()
    }
}
