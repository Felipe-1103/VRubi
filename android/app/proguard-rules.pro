# Add project specific ProGuard rules here.

# react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# llama.rn / RN Llama C++ Native Module Keep Rules
-keep class com.rnllama.** { *; }
-keepclassmembers class com.rnllama.** { *; }
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep C++ JNI bridge symbols
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

-keep class com.facebook.react.bridge.** { *; }
-dontwarn com.rnllama.**
