# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# React Native Firebase
-keep class io.invertase.firebase.** { *; }
-dontwarn io.invertase.firebase.**

# React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.fbreact.** { *; }
-keep class com.facebook.jni.** { *; }

# React Native Screens
-keep class com.swmansion.rnscreens.** { *; }
-dontwarn com.swmansion.rnscreens.**

# Suppress R8/D8 warnings
-dontwarn java.lang.invoke.StringConcatFactory
-dontwarn javax.**
-dontwarn org.slf4j.**
-dontwarn org.apache.**

# Kotlin Coroutines - prevent D8 metadata errors
-keep class kotlinx.coroutines.** { *; }
-dontwarn kotlinx.coroutines.**
-keep class kotlin.coroutines.** { *; }
-dontwarn kotlin.coroutines.**

# Kotlin metadata - prevent D8 parsing errors
-keep class kotlin.Metadata { *; }
-keep class kotlin.** { *; }
-dontwarn kotlin.**

# Specific D8 error suppressions
-keep class kotlinx.coroutines.flow.** { *; }
-keep class kotlinx.coroutines.scheduling.** { *; }
-keep class kotlinx.coroutines.internal.** { *; }
-dontwarn kotlinx.coroutines.flow.**
-dontwarn kotlinx.coroutines.scheduling.**
-dontwarn kotlinx.coroutines.internal.**
