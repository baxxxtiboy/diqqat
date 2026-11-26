package uz.diqqat

import android.annotation.SuppressLint
import android.app.Activity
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
    }

    override fun onDestroy() {
        veb.destroy()
        super.onDestroy()
    }
}
