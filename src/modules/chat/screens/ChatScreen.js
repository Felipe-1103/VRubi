import React, {useState, useRef, useCallback, useEffect} from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform, Keyboard, Image, Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {initLlama, releaseAllLlama} from 'llama.rn';
import RNFS from 'react-native-fs';

import {colors, fonts, radius} from '../../../theme';
import {store} from '../../../services/storage';
import {construirPrompt, stopTokens, detectarIntent} from '../../../services/router';
import {searchService} from '../../../services/search';
import {REASONING_MODES, getModoActual} from '../../settings/services/reasoning.service';

import ChatHeader from '../components/ChatHeader';
import MessageList from '../components/MessageList';
import ChatInput from '../components/ChatInput';
import OnboardingModal from '../../models/components/OnboardingModal';
import GeminiModelSelector from '../../models/components/GeminiModelSelector';
import DeleteConfirmationModal from '../../models/components/DeleteConfirmationModal';
import ReasoningModal from '../../settings/components/ReasoningModal';
import SideMenuDrawer from '../../navigation/components/SideMenuDrawer';
import GemsCatalogModal from '../../gems/components/GemsCatalogModal';
import AdBanner from '../../ads/components/AdBanner';

const LOGO = require('../../../assets/logo2.jpg');
const uid = () => Math.random().toString(36).slice(2);

export default function ChatScreen({navigation, route}) {
  const insets = useSafeAreaInsets();
  const template = route?.params?.template || 'chatml';
  const [mensajes, setMensajes] = useState([]);
  const [input, setInput] = useState('');
  const [generando, setGenerando] = useState(false);
  const [tokSeg, setTokSeg] = useState(null);
  const [modelNombre, setModelNombre] = useState('');
  
  // Estado de modelos e instalación
  const [instalados, setInstalados] = useState([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showReasoningModal, setShowReasoningModal] = useState(false);
  const [showSideMenu, setShowSideMenu] = useState(false);
  const [showGemsCatalog, setShowGemsCatalog] = useState(false);
  const [gemActiva, setGemActiva] = useState(null);
  const [busquedaWebActiva, setBusquedaWebActiva] = useState(false);
  const [modeloParaEliminar, setModeloParaEliminar] = useState(null);
  const [modoReasoning, setModoReasoning] = useState(REASONING_MODES[1]);
  const [descargandoId, setDescargandoId] = useState(null);
  const [progresoDescarga, setProgresoDescarga] = useState(0);
  const [cargandoPath, setCargandoPath] = useState(null);

  const chatIdRef = useRef('chat_' + Date.now());
  const chatId = chatIdRef.current;
  const listRef = useRef(null);
  const stopRef = useRef(false);
  const cfgRef = useRef(null);
  const modelDir = RNFS.DocumentDirectoryPath + '/vrubi_models';

  // Función para reiniciar el chat (Nuevo Chat)
  const handleNuevoChat = useCallback(() => {
    setMensajes([]);
    setTokSeg(null);
    setInput('');
    chatIdRef.current = 'chat_' + Date.now();
  }, []);

  // Función para cargar un chat del historial
  const handleCargarChat = useCallback((chatGuardado) => {
    chatIdRef.current = chatGuardado.id;
    setMensajes(chatGuardado.mensajes || []);
    setTokSeg(null);
    setInput('');
  }, []);

  // Guardar cambio de modo de razonamiento
  const guardarModoReasoning = useCallback(async (modo) => {
    setModoReasoning(modo);
    const cfg = cfgRef.current || {};
    const nuevo = {
      ...cfg,
      temperature: modo.temperature,
      maxTokens: modo.maxTokens,
      contextSize: modo.contextSize,
    };
    cfgRef.current = nuevo;
    await store.saveConfig(nuevo);
  }, []);

  // Comprobación de integridad GGUF (cabecera mágica GGUF y peso mínimo)
  const verificarIntegridadGGUF = useCallback(async (path) => {
    try {
      const info = await RNFS.stat(path);
      if (info.size < 50 * 1024 * 1024) return false;
      const header = await RNFS.read(path, 4, 0, 'ascii');
      return header === 'GGUF';
    } catch {
      return false;
    }
  }, []);

  // Escanear modelos instalados (limpiando automáticamente archivos truncados)
  const escanearModelos = useCallback(async () => {
    try {
      await RNFS.mkdir(modelDir);
      const files = await RNFS.readDir(modelDir);
      const validos = [];
      for (const f of files) {
        if (f.name.endsWith('.gguf')) {
          const ok = await verificarIntegridadGGUF(f.path);
          if (!ok) {
            await RNFS.unlink(f.path).catch(() => {});
          } else {
            validos.push({
              nombre: f.name,
              path: f.path,
              size: (f.size / 1073741824).toFixed(2) + ' GB',
            });
          }
        }
      }
      setInstalados(validos);
      return validos;
    } catch {
      setInstalados([]);
      return [];
    }
  }, [modelDir, verificarIntegridadGGUF]);

  // Cargar modelo en memoria RAM con protección anti-bloqueos
  const cargarModelo = useCallback(async (path, tpl = 'chatml', nombre = '') => {
    // Si el usuario intenta seleccionar DeepSeek en modo Debug, advertir antes de trabar la RAM
    if (path.toLowerCase().includes('deepseek')) {
      setCargandoPath(null);
      setDescargandoId(null);
      Alert.alert(
        '⚠️ Modelo de Razonamiento Pesado',
        'DeepSeek R1 requiere compilación Release para ejecutarse de forma fluida.\n\nEn modo Debug puede congelar la memoria RAM. Te recomendamos usar Qwen 2.5 (390 MB) o Qwen 1.5B.',
      );
      return false;
    }

    // Verificar existencia e integridad del archivo
    const integro = await verificarIntegridadGGUF(path);
    if (!integro) {
      await RNFS.unlink(path).catch(() => {});
      setCargandoPath(null);
      Alert.alert('Archivo Corrupto o Incompleto', 'El modelo no superó la prueba de integridad GGUF y fue eliminado. Por favor vuelve a descargarlo.');
      escanearModelos();
      return false;
    }

    setCargandoPath(path);
    try {
      await releaseAllLlama().catch(() => {});

      const initPromise = initLlama({
        model: path,
        use_mlock: false,
        n_ctx: 512,
        n_threads: 2,
        n_batch: 128,
        n_gpu_layers: 0,
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Pausado por superar 5s.')), 5000)
      );

      const ctx = await Promise.race([initPromise, timeoutPromise]);

      store.setLlamaContext(ctx);
      store.setModelPath(path);
      const finalNombre = nombre || path.split('/').pop();
      store.setModelName(finalNombre);
      setModelNombre(finalNombre);
      const cfg = await store.getConfig();
      await store.saveConfig({...cfg, lastModel: path, lastTemplate: tpl});
      setCargandoPath(null);
      return true;
    } catch (e) {
      setCargandoPath(null);
      setDescargandoId(null);
      await releaseAllLlama().catch(() => {});
      store.setLlamaContext(null);
      store.setModelName('');
      setModelNombre('');

      const cfg = await store.getConfig();
      await store.saveConfig({...cfg, lastModel: null});

      Alert.alert(
        '⏱ Carga pausada automáticamente',
        'La carga se detuvo por superar los 5 segundos de espera.\n\nTe sugerimos usar "Qwen 2.5 (390 MB)" que carga instantáneamente.',
      );
      return false;
    }
  }, [escanearModelos, verificarIntegridadGGUF]);

  // Descargar modelo
  const descargarModelo = useCallback(async (m) => {
    const destino = modelDir + '/' + m.archivo;
    setDescargandoId(m.id);
    setProgresoDescarga(0);
    try {
      const existe = await RNFS.exists(destino);
      if (existe) {
        const esBueno = await verificarIntegridadGGUF(destino);
        if (esBueno) {
          setDescargandoId(null);
          await cargarModelo(destino, m.template, m.nombre);
          await escanearModelos();
          return;
        } else {
          await RNFS.unlink(destino).catch(() => {});
        }
      }
      const dl = RNFS.downloadFile({
        fromUrl: m.url,
        toFile: destino,
        progress: r => setProgresoDescarga(r.bytesWritten / r.contentLength),
        progressDivider: 1,
        background: true,
      });
      const res = await dl.promise;
      setDescargandoId(null);

      // Comprobación rigurosa post-descarga
      const integro = await verificarIntegridadGGUF(destino);
      if (!integro || res.statusCode !== 200) {
        await RNFS.unlink(destino).catch(() => {});
        Alert.alert('Descarga Corrupta', 'El modelo descargado no superó la verificación de cabecera GGUF. Inténtalo de nuevo.');
        await escanearModelos();
        return;
      }

      await escanearModelos();
      await cargarModelo(destino, m.template, m.nombre);
    } catch (e) {
      setDescargandoId(null);
      await RNFS.unlink(destino).catch(() => {});
      Alert.alert('Error de descarga', 'Verifica tu conexión a internet.\n\n' + String(e));
    }
  }, [modelDir, cargarModelo, escanearModelos, verificarIntegridadGGUF]);

  // Eliminar modelo con modal emergente personalizado
  const pedirEliminarModelo = useCallback((path, nombre) => {
    setModeloParaEliminar({path, nombre});
  }, []);

  const confirmarEliminarModelo = useCallback(async () => {
    if (!modeloParaEliminar) return;
    const {path} = modeloParaEliminar;
    setModeloParaEliminar(null);
    await RNFS.unlink(path).catch(() => {});
    const lista = await escanearModelos();
    if (store.getModelPath() === path) {
      await releaseAllLlama().catch(() => {});
      store.setLlamaContext(null);
      store.setModelName('');
      setModelNombre('');
      if (lista.length > 0) {
        const listaSegura = lista.filter(f => !f.nombre.toLowerCase().includes('deepseek'));
        if (listaSegura.length > 0) {
          cargarModelo(listaSegura[0].path, 'chatml', listaSegura[0].nombre);
        }
      } else {
        setShowOnboarding(true);
      }
    }
  }, [modeloParaEliminar, escanearModelos, cargarModelo]);

  // Cancelar la carga actual manualmente
  const cancelarCarga = useCallback(async () => {
    setCargandoPath(null);
    setDescargandoId(null);
    await releaseAllLlama().catch(() => {});
    store.setLlamaContext(null);
    store.setModelPath(null);
    store.setModelName('');
    setModelNombre('');
    const cfg = await store.getConfig();
    await store.saveConfig({...cfg, lastModel: null});
  }, []);

  // Inicialización limpia al abrir la app (Sin auto-carga pesada para máxima fluidez)
  useEffect(() => {
    (async () => {
      cfgRef.current = await store.getConfig();
      setModoReasoning(getModoActual(cfgRef.current));
      await escanearModelos();
      const ctxActual = store.getLlamaContext();
      if (ctxActual) {
        setModelNombre(store.getModelName() || '');
      } else {
        setModelNombre('Conectar IA');
      }
    })();

    store.onChatsCleared = () => {
      setMensajes([]);
      setTokSeg(null);
    };

    return () => {
      store.onChatsCleared = null;
    };
  }, [escanearModelos, cargarModelo]);

  const scrollFin = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({animated: true}), 60);
  }, []);

  const parar = useCallback(async () => {
    stopRef.current = true;
    setGenerando(false);
    const ctx = store.getLlamaContext();
    if (ctx && typeof ctx.stopCompletion === 'function') {
      try {
        await ctx.stopCompletion();
      } catch {}
    }
  }, []);

  const enviar = useCallback(async () => {
    const texto = input.trim();
    if (!texto || generando) return;
    Keyboard.dismiss();

    const ctx = store.getLlamaContext();
    if (!ctx) {
      if (instalados.length === 0) {
        setShowOnboarding(true);
      } else {
        setShowModelSelector(true);
      }
      return;
    }

    const cfg = cfgRef.current || {};
    const msgUser = {id: uid(), role: 'user', text: texto};
    const msgAI = {id: uid(), role: 'assistant', text: '', loading: true};

    setInput('');
    setMensajes(prev => [...prev, msgUser, msgAI]);
    setGenerando(true);
    stopRef.current = false;
    scrollFin();

    const intent = detectarIntent(texto);
    let sysExtra = '';
    if (intent === 'resolver_matematica') sysExtra = ' Cuando hagas cálculos, muestra el proceso paso a paso.';
    if (intent === 'analizar_codigo') sysExtra = ' Cuando analices código, identifica exactamente el error y propón la corrección.';

    // Búsqueda Web en tiempo real (RAG)
    if (busquedaWebActiva || searchService.necesitaBusquedaWeb(texto)) {
      const resWeb = await searchService.buscarWeb(texto);
      if (resWeb) {
        sysExtra += `\n\nInformación Web Reciente:\n- ${resWeb}\n\nSintetiza la información web anterior para responder la consulta del usuario de forma precisa y clara.`;
      }
    }

    const histPrev = mensajes.filter(m => !m.loading);
    const baseSystemPrompt = gemActiva ? gemActiva.systemPrompt : (cfg.systemPrompt || 'Eres Vrubi, asistente IA.');
    const sysPrompt = baseSystemPrompt + sysExtra;
    const prompt = construirPrompt(template, sysPrompt, histPrev, texto);
    const stops = stopTokens(template);

    let acumulado = '';
    let toks = 0;
    const t0 = Date.now();

    try {
      await ctx.completion(
        {
          prompt,
          n_predict: cfg.maxTokens || 512,
          temperature: cfg.temperature || 0.7,
          stop: stops,
          penalty_repeat: 1.18,
          penalty_frequency: 0.08,
          penalty_present: 0.08,
          repeat_last_n: 64,
          top_k: 40,
          top_p: 0.95,
          emit_partial_completion: true,
        },
        data => {
          if (stopRef.current) {
            ctx.stopCompletion?.().catch(() => {});
            return;
          }
          acumulado += data.token;
          toks++;
          setMensajes(prev =>
            prev.map(m => m.id === msgAI.id ? {...m, text: acumulado, loading: false} : m)
          );
          scrollFin();
        },
      );
    } catch {
      setMensajes(prev =>
        prev.map(m => m.id === msgAI.id ? {...m, text: 'Error al generar respuesta.', loading: false} : m)
      );
    }

    const secs = (Date.now() - t0) / 1000;
    if (toks > 0 && secs > 0) setTokSeg(Math.round(toks / secs));
    setGenerando(false);

    store.saveChat(chatId, [...mensajes, msgUser, {id: msgAI.id, role: 'assistant', text: acumulado}]);
  }, [input, generando, mensajes, chatId, scrollFin, template, instalados.length]);

  const renderItem = useCallback(({item}) => {
    const esUser = item.role === 'user';
    return (
      <View style={[styles.fila, esUser && styles.filaUser]}>
        {!esUser && (
          <Image source={LOGO} style={styles.avatar} />
        )}
        <View style={[styles.burbuja, esUser ? styles.burbujaUser : styles.burbujaAI]}>
          {item.loading ? (
            <View style={styles.dots}>
              <Text style={styles.dot}>●</Text>
              <Text style={[styles.dot, {opacity: 0.6}]}>●</Text>
              <Text style={[styles.dot, {opacity: 0.3}]}>●</Text>
            </View>
          ) : (
            <Text style={[styles.texto, esUser && styles.textoUser]}>{item.text}</Text>
          )}
        </View>
      </View>
    );
  }, []);

  const handleContinuarOnboarding = useCallback(async () => {
    if (instalados.length === 0) return;
    setShowOnboarding(false);
    const ctx = store.getLlamaContext();
    if (!ctx && instalados.length > 0) {
      cargarModelo(instalados[0].path, 'chatml', instalados[0].nombre);
    }
  }, [instalados, cargarModelo]);

  return (
    <View style={styles.root}>
      {/* 1. Header (Fijo en la parte superior) */}
      <ChatHeader
        insets={insets}
        modelNombre={modelNombre}
        modoReasoning={modoReasoning}
        gemActiva={gemActiva}
        onOpenSideMenu={() => setShowSideMenu(true)}
        onOpenModelSelector={() => setShowModelSelector(true)}
        onOpenReasoningModal={() => setShowReasoningModal(true)}
      />

      {/* 2. Banner de Publicidad AdMob (Fijo arriba, debajo del Header) */}
      <AdBanner />

      {/* 3. Área de Conversación e Input con Teclado Dinámico */}
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'android' ? 18 : 0}>

        {/* Mensajes o Bienvenida Estilo Gemini */}
        <MessageList
          mensajes={mensajes}
          renderItem={renderItem}
          listRef={listRef}
          scrollFin={scrollFin}
          onSelectSugerencia={setInput}
        />

        {/* Tokens por segundo */}
        {tokSeg !== null && !generando && (
          <Text style={styles.tokInfo}>{tokSeg} tok/s</Text>
        )}

        {/* Entrada de texto */}
        <ChatInput
          input={input}
          setInput={setInput}
          generando={generando}
          busquedaWebActiva={busquedaWebActiva}
          onToggleBusquedaWeb={() => setBusquedaWebActiva(prev => !prev)}
          onEnviar={enviar}
          onParar={parar}
          insets={insets}
        />
      </KeyboardAvoidingView>

      {/* Modal Onboarding */}
      <OnboardingModal
        visible={showOnboarding}
        instalados={instalados}
        descargandoId={descargandoId}
        progresoDescarga={progresoDescarga}
        onDescargar={descargarModelo}
        onContinuar={handleContinuarOnboarding}
        modelDir={modelDir}
      />

      {/* Modal Selector Gemini */}
      <GeminiModelSelector
        visible={showModelSelector}
        onClose={() => setShowModelSelector(false)}
        insets={insets}
        instalados={instalados}
        modelNombre={modelNombre}
        descargandoId={descargandoId}
        progresoDescarga={progresoDescarga}
        cargandoPath={cargandoPath}
        modoReasoning={modoReasoning}
        onGuardarModoReasoning={guardarModoReasoning}
        onCargarModelo={cargarModelo}
        onDescargarModelo={descargarModelo}
        onEliminarModelo={pedirEliminarModelo}
        onCancelarCarga={cancelarCarga}
        onNavigateToCatalog={() => navigation.navigate('Model')}
        modelDir={modelDir}
      />

      {/* Modal Emergente de Confirmación de Eliminación */}
      <DeleteConfirmationModal
        visible={!!modeloParaEliminar}
        modeloNombre={modeloParaEliminar?.nombre || ''}
        onCancelar={() => setModeloParaEliminar(null)}
        onConfirmar={confirmarEliminarModelo}
      />

      {/* Modal Emergente de Modo de Razonamiento */}
      <ReasoningModal
        visible={showReasoningModal}
        onClose={() => setShowReasoningModal(false)}
        modoActual={modoReasoning}
        onSeleccionarModo={guardarModoReasoning}
        insets={insets}
      />

      {/* Menú Desplegable Lateral ☰ */}
      <SideMenuDrawer
        visible={showSideMenu}
        onClose={() => setShowSideMenu(false)}
        onNuevoChat={handleNuevoChat}
        onCargarChat={handleCargarChat}
        onOpenGemsCatalog={() => setShowGemsCatalog(true)}
        onOpenSettings={() => navigation.navigate('Settings')}
        chatIdActual={chatId}
        gemActiva={gemActiva}
        insets={insets}
      />

      {/* Catálogo de Gems a Pantalla Completa 💎 */}
      <GemsCatalogModal
        visible={showGemsCatalog}
        onClose={() => setShowGemsCatalog(false)}
        gemActiva={gemActiva}
        onSeleccionarGem={gem => {
          setGemActiva(gem);
          if (gem && gem.webSearchDefault !== undefined) {
            setBusquedaWebActiva(gem.webSearchDefault);
          }
        }}
        insets={insets}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.bg},
  fila: {flexDirection: 'row', alignItems: 'flex-start', gap: 10},
  filaUser: {justifyContent: 'flex-end'},
  avatar: {width: 30, height: 30, borderRadius: 8, marginTop: 2},
  burbuja: {maxWidth: '80%', borderRadius: radius.lg, padding: 13},
  burbujaUser: {
    backgroundColor: colors.userBubble, borderBottomRightRadius: 4,
    borderWidth: 1, borderColor: colors.accentDim,
  },
  burbujaAI: {
    backgroundColor: colors.bgCard, borderWidth: 1,
    borderColor: colors.border, borderBottomLeftRadius: 4,
  },
  texto: {fontSize: 15, color: colors.textPrimary, lineHeight: 22},
  textoUser: {color: '#E8DDD8'},
  dots: {flexDirection: 'row', gap: 4, padding: 2},
  dot: {fontSize: 9, color: colors.accent},
  tokInfo: {textAlign: 'center', fontSize: 11, color: colors.textMuted, paddingVertical: 3},
});
