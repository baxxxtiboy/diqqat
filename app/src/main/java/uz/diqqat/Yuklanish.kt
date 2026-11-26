package uz.diqqat

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Telefon qayta yoqilganda, ilova yangilanganda yoki soat o'zgarganda budilnikni qayta qo'yadi. */
class Yuklanish : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        Budilnik.rejalashtir(c)
    }
}
