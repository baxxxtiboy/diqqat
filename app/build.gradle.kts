plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Imzo kaliti GitHub Actions'da yaratiladi (app/imzo.jks). Parol GitHub secret'da.
val imzoFayl = file("imzo.jks")
val imzoParol = System.getenv("IMZO_PAROL") ?: ""

android {
    namespace = "uz.diqqat"
    compileSdk = 34

    defaultConfig {
        applicationId = "uz.diqqat"
        minSdk = 24
        targetSdk = 34
        // GitHub Actions har yig'ishda raqamni oshiradi, shunda yangi APK eskisining ustiga o'rnatiladi
        versionCode = (System.getenv("VERSIYA") ?: "1").toInt()
        versionName = "1." + (System.getenv("VERSIYA") ?: "0")
    }

    signingConfigs {
        create("imzo") {
            if (imzoFayl.exists()) {
                storeFile = imzoFayl
                storePassword = imzoParol
                keyAlias = "diqqat"
                keyPassword = imzoParol
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = if (imzoFayl.exists()) signingConfigs.getByName("imzo") else signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }

    // Interfeys sayt bilan bir xil: ../web papkasi ilova ichiga joylanadi
    sourceSets["main"].assets.srcDirs("../web")
}
