# Cómo compilar Vrubi APK — Guía completa

## Qué necesitas instalar en tu PC (solo la primera vez)

### 1. Node.js 20 LTS
- Descarga de: https://nodejs.org
- Versión: 20 LTS (la verde)
- Instala normalmente

### 2. Java 17 (JDK)
- Descarga de: https://adoptium.net
- Versión: Temurin 17
- Instala normalmente
- IMPORTANTE: Elige "Set JAVA_HOME variable" durante la instalación

### 3. Android Studio
- Descarga de: https://developer.android.com/studio
- Instala normalmente
- Al abrir por primera vez, deja que instale todo lo que pide (SDK, etc.)

#### Dentro de Android Studio instala el NDK:
1. Abre Android Studio
2. Ve a: `Tools > SDK Manager`
3. Pestaña `SDK Tools`
4. Marca: `NDK (Side by side)` y `CMake`
5. Haz clic en OK y deja que descargue

---

## Cómo compilar

### Paso 1: Abre una terminal en la carpeta del proyecto
```
cd vrubi-final
```

### Paso 2: Instala las dependencias de Node
```
npm install
```
Espera a que termine (puede tardar 3-5 minutos, descarga llama.rn y todo).

### Paso 3: Conecta tu teléfono Android
1. En tu teléfono: Ajustes > Acerca del teléfono
2. Toca 7 veces en "Número de compilación" (activa opciones de desarrollador)
3. Ve a: Ajustes > Opciones de desarrollador
4. Activa: "Depuración USB"
5. Conecta el cable USB
6. En tu teléfono aparecerá un mensaje: "¿Permitir depuración USB?" → toca SÍ

### Paso 4: Instala en tu teléfono (para probar)
```
npm run android
```
Esto compila e instala la app directo en tu teléfono. Tarda 5-15 minutos la primera vez.

### Paso 5: Generar el APK para compartir
```
npm run build-release
```
El APK queda en: `android/app/build/outputs/apk/release/app-release.apk`

---

## Si algo falla

### Error: "JAVA_HOME not set"
- Reinstala Java 17 y asegúrate de marcar "Set JAVA_HOME" en el instalador
- O ejecuta en PowerShell: `$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17..."`

### Error: "SDK location not found"
1. Abre Android Studio
2. Ve a: `File > Project Structure > SDK Location`
3. Copia la ruta del Android SDK
4. Crea el archivo: `android/local.properties`
5. Contenido: `sdk.dir=C:\\Users\\TU_USUARIO\\AppData\\Local\\Android\\Sdk`

### Error: "NDK not found"
- Asegúrate de haber instalado el NDK en el paso 3 de arriba

### La app se cuelga al cargar el modelo
- El modelo es muy grande para tu teléfono
- Prueba con un modelo más pequeño (0.5B o 1.5B)

---

## Cómo funciona la IA

- La app usa **llama.rn** — el motor llama.cpp compilado para Android
- Los modelos se descargan en formato GGUF (cuantizados en Q4)
- Una vez descargados, funcionan **sin internet**
- El modelo queda guardado en el almacenamiento interno del teléfono

## Modelos recomendados para empezar

| Modelo | RAM necesaria | Para qué es bueno |
|--------|--------------|-------------------|
| Qwen 2.5 · 0.5B | 1 GB | Cualquier teléfono, respuestas rápidas |
| Qwen 2.5 · 1.5B | 2 GB | El mejor equilibrio velocidad/calidad |
| DeepSeek R1 · 1.5B | 2 GB | Matemáticas y razonamiento |
| Gemma 3 · 1B | 1.5 GB | Muy rápido en Android |

---

## Agregar modelos personalizados

Puedes cargar cualquier modelo GGUF desde HuggingFace.
En la app, toca "+ Agregar modelo desde URL" y pega la URL directa del archivo .gguf.

Compatible con: Qwen, DeepSeek, Gemma, Phi, Llama, Mistral, y cualquier modelo en formato GGUF.
