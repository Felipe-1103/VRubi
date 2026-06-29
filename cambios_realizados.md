# Resumen de Cambios y Correcciones (Vrubi)

A continuación, se detalla la lista de problemas encontrados que impedían la correcta instalación y compilación de la aplicación en Android, junto con las soluciones aplicadas:

## 1. Problemas con Dependencias (`package.json`)
*   **Fallo:** Las dependencias de Babel (`@babel/core`, `@babel/preset-env`, `@babel/runtime`) exigían la versión exacta `7.25.0`, la cual no estaba disponible en el registro de npm, bloqueando la instalación de los módulos.
*   **Solución:** Se flexibilizó la versión utilizando el prefijo `^` (ej. `^7.25.0`) para permitir que npm descargue la versión menor más reciente y compatible (como `7.25.2`).
*   **Fallo:** Hacía falta la dependencia `@react-native-community/cli` para compilar vía comandos modernos en React Native 0.76.
*   **Solución:** Se instaló `@react-native-community/cli` en las `devDependencies`.

## 2. Archivos de Gradle Faltantes
*   **Fallo:** El proyecto no contaba con los archivos del *Gradle Wrapper* (`gradlew`, `gradlew.bat` y `gradle/wrapper/gradle-wrapper.jar`). Esto hacía imposible ejecutar la compilación de Android sin tener Gradle instalado globalmente.
*   **Solución:** Se descargaron los archivos oficiales del Gradle Wrapper y se colocaron en la carpeta `android/` para habilitar el comando `./gradlew`.

## 3. Configuración Obsoleta de React Native en Android
El proyecto había sido actualizado a React Native `0.76.5`, pero los archivos de Gradle de Android seguían utilizando la arquitectura antigua, lo que causaba que fallara el build. Se realizaron los siguientes cambios:

*   **En `android/gradle.properties`:**
    *   Se eliminó la propiedad deprecada `android.enablePrefab=true`, ya que causa errores en el plugin de Android 4.1+.
*   **En `android/app/build.gradle`:**
    *   Se reemplazó la dependencia antigua de `enablePrefab` agregando el bloque `buildFeatures { prefab true }`.
    *   Se eliminó `enableHermes = true` del bloque `react {}` (esta sintaxis fue removida en RN 0.76).
    *   Se actualizó el sistema de *Autolinking*: se removió la antigua importación `apply from: ... native_modules.gradle` y en su lugar se agregó `autolinkLibrariesWithApp()` dentro del bloque `react {}`.
*   **En `android/build.gradle`:**
    *   Se eliminó el plugin obsoleto `com.facebook.react.rootproject` que ya no es compatible.
    *   Se agregó la dependencia vital `classpath("com.facebook.react:react-native-gradle-plugin")` para que el compilador logre identificar el entorno de React.

## 4. Corrección de Estilos en Android (`styles.xml`)
*   **Fallo:** El proceso final de empaquetado del APK fallaba con el error `style attribute 'android:attr/editTextBackgroundMode' not found`. Inicialmente parecía un conflicto de versiones de `react-native-screens`.
*   **Solución:** Tras revisar el código, se encontró que había un error de escritura (typo) en el archivo `android/app/src/main/res/values/styles.xml`. Tenía escrito `android:editTextBackgroundMode`, una propiedad que no existe en el Android SDK 35 moderno. Se cambió correctamente a `android:editTextBackground`, lo que permitió que la aplicación por fin lograra compilar sin requerir bajar las versiones (downgrade) de las librerías.
*   **iOS:** El proyecto no cuenta con la carpeta `ios/`, por lo que su compilación es exclusiva para Android hasta que se decida inicializar el ecosistema de Apple.

---

> He inicializado un repositorio Git local (`git init`) con estos cambios guardados (commit) para que el equipo pueda revisar exactamente qué archivos se modificaron (usando `git log -p` o herramientas visuales) sin necesidad de subir nada a GitHub.
