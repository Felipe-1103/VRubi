if(NOT TARGET hermes-engine::libhermes)
add_library(hermes-engine::libhermes SHARED IMPORTED)
set_target_properties(hermes-engine::libhermes PROPERTIES
    IMPORTED_LOCATION "C:/Users/aroni/.gradle/caches/8.8/transforms/f83e6bde72ca1ce6953a0e0d153b50a6/transformed/jetified-hermes-android-0.76.5-release/prefab/modules/libhermes/libs/android.arm64-v8a/libhermes.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/aroni/.gradle/caches/8.8/transforms/f83e6bde72ca1ce6953a0e0d153b50a6/transformed/jetified-hermes-android-0.76.5-release/prefab/modules/libhermes/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

