import React, {useState, useRef, useCallback, useEffect} from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform, Keyboard, Image, Alert,
  ActivityIndicator,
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
  const [isAIConnected, setIsAIConnected] = useState(false);
  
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

  // Escanear modelos instalados
  const escanearModelos = useCallback(async () => {
    try {
      await RNFS.mkdir(modelDir);
      const files = await RNFS.readDir(modelDir);
      const validos = files
        .filter(f => f.name.endsWith('.gguf'))
        .map(f => ({
          nombre: f.name,
          path: f.path,
          size: (f.size / 1073741824).toFixed(2) + ' GB',
        }));
      setInstalados(validos);
      return validos;
    } catch {
      setInstalados([]);
      return [];
    }
  }, [modelDir]);

  // Cargar modelo en memoria RAM (Ejecución estrictamente secuencial y con telemetría)
  const cargarModelo = useCallback(async (path, tpl = 'chatml', nombre = '') => {
    console.log('[VRUBI_LOG] 1. Iniciando carga de modelo:', path);
    setCargandoPath(path);
    setIsAIConnected(false);

    try {
      // 2. Liberar memoria anterior de forma segura y no bloqueante
      const ctxPrevio = store.getLlamaContext();
      if (ctxPrevio) {
        console.log('[VRUBI_LOG] 2. Liberando contexto previo en RAM...');
        try {
          if (typeof ctxPrevio.release === 'function') {
            await ctxPrevio.release();
          } else {
            await releaseAllLlama();
          }
        } catch (errRel) {
          console.log('[VRUBI_LOG] Warning al liberar contexto previo:', errRel);
        }
        store.setLlamaContext(null);
      } else {
        console.log('[VRUBI_LOG] 2. No había contexto previo cargado. Omitiendo releaseAllLlama.');
      }

      const cfg = await store.getConfig();
      const finalCtxSize = cfg.contextSize || 2048;
      console.log('[VRUBI_LOG] 3. Parámetros initLlama:', {
        model: path,
        n_ctx: finalCtxSize,
        n_threads: 4,
        n_batch: 512,
      });

      console.log('[VRUBI_LOG] 4. Llamando a initLlama nativo C++...');
      const ctx = await initLlama({
        model: path,
        use_mlock: false,
        n_ctx: finalCtxSize,
        n_threads: 4,
        n_batch: 512,
        n_gpu_layers: 0,
      });

      console.log('[VRUBI_LOG] 5. Resultado initLlama ctx recibido:', !!ctx);
      if (!ctx) {
        throw new Error('initLlama devolvió un contexto nulo o no instanciado.');
      }

      store.setLlamaContext(ctx);
      store.setModelPath(path);
      const finalNombre = nombre || path.split('/').pop();
      store.setModelName(finalNombre);
      setModelNombre(finalNombre);

      await store.saveConfig({...cfg, lastModel: path, lastTemplate: tpl});

      console.log('[VRUBI_LOG] 6. ¡Modelo cargado exitosamente en RAM!', finalNombre);
      setIsAIConnected(true);
      setCargandoPath(null);
      return true;
    } catch (e) {
      console.error('[VRUBI_LOG] ERROR CRÍTICO al cargar modelo:', e);
      setCargandoPath(null);
      setDescargandoId(null);
      setIsAIConnected(false);
      store.setLlamaContext(null);
      Alert.alert(
        'Diagnóstico de Carga (Error Nativo)',
        `Ruta: ${path}\n\nDetalle del error:\n${e?.message || String(e)}`,
      );
      return false;
    }
  }, []);

  // Descargar modelo
  const descargarModelo = useCallback(async (m) => {
    const destino = modelDir + '/' + m.archivo;
    setDescargandoId(m.id);
    setProgresoDescarga(0);
    try {
      const existe = await RNFS.exists(destino);
      if (existe) {
        setDescargandoId(null);
        await cargarModelo(destino, m.template, m.nombre);
        await escanearModelos();
        return;
      }
      const dl = RNFS.downloadFile({
        fromUrl: m.url,
        toFile: destino,
        progress: r => setProgresoDescarga(r.bytesWritten / r.contentLength),
        progressDivider: 1,
        background: true,
      });
      await dl.promise;
      setDescargandoId(null);
      await escanearModelos();
      await cargarModelo(destino, m.template, m.nombre);
    } catch (e) {
      setDescargandoId(null);
      await RNFS.unlink(destino).catch(() => {});
      Alert.alert('Error de descarga', 'Verifica tu conexión a internet.\n\n' + String(e));
    }
  }, [modelDir, cargarModelo, escanearModelos]);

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
    setIsAIConnected(false);
    const cfg = await store.getConfig();
    await store.saveConfig({...cfg, lastModel: null});
  }, []);

  // Inicialización al abrir la app (Carga automática del último modelo)
  useEffect(() => {
    (async () => {
      console.log('[VRUBI_LOG] -> Arranque de aplicación iniciado');
      cfgRef.current = await store.getConfig();
      setModoReasoning(getModoActual(cfgRef.current));
      
      const lista = await escanearModelos();
      console.log('[VRUBI_LOG] -> Modelos encontrados en disco:', lista.map(f => f.nombre));
      const ctxActual = store.getLlamaContext();
      
      if (ctxActual) {
        console.log('[VRUBI_LOG] -> Ya existe contexto en memoria:', store.getModelName());
        setModelNombre(store.getModelName() || '');
        setIsAIConnected(true);
      } else {
        // Cargar automáticamente el último modelo guardado si existe
        if (cfgRef.current?.lastModel) {
          console.log('[VRUBI_LOG] -> Intentando auto-cargar lastModel:', cfgRef.current.lastModel);
          const existe = await RNFS.exists(cfgRef.current.lastModel);
          if (existe) {
            await cargarModelo(cfgRef.current.lastModel, cfgRef.current.lastTemplate || 'chatml');
          } else {
            console.log('[VRUBI_LOG] -> lastModel guardado ya no existe físicamente en disco');
            setModelNombre('Conectar IA');
            setIsAIConnected(false);
          }
        } else if (lista && lista.length > 0) {
          console.log('[VRUBI_LOG] -> Auto-cargando primer modelo de la lista:', lista[0].nombre);
          const listaSegura = lista.filter(f => !f.nombre.toLowerCase().includes('deepseek'));
          if (listaSegura.length > 0) {
            await cargarModelo(listaSegura[0].path, 'chatml', listaSegura[0].nombre);
          } else {
            setModelNombre('Conectar IA');
            setIsAIConnected(false);
          }
        } else {
          console.log('[VRUBI_LOG] -> No hay modelos en disco. Mostrando Onboarding');
          setModelNombre('Conectar IA');
          setIsAIConnected(false);
          setShowOnboarding(true);
        }
      }
    })();

    store.onChatsCleared = () => {
      setMensajes([]);
      setTokSeg(null);
    };

    return () => {
      store.onChatsCleared = null;
    };
  }, []);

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
    const msgAI = {
      id: uid(),
      role: 'assistant',
      text: '',
      loading: true,
      statusMsg: 'Pensando…',
    };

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
    const requiereWeb = busquedaWebActiva || searchService.necesitaBusquedaWeb(texto);
    if (requiereWeb) {
      setMensajes(prev =>
        prev.map(m => m.id === msgAI.id ? {...m, statusMsg: '🌐 Buscando en la web…'} : m)
      );
      const resWeb = await searchService.buscarWeb(texto);
      if (resWeb) {
        sysExtra += `\n\nInformación Web Reciente:\n- ${resWeb}\n\nSintetiza la información web anterior para responder la consulta del usuario de forma precisa y clara.`;
      }
    }

    // Fase de preparación e inferencia del modelo
    setMensajes(prev =>
      prev.map(m => m.id === msgAI.id ? {...m, statusMsg: '🧠 Pensando…'} : m)
    );

    const histPrev = mensajes.filter(m => !m.loading);
    const baseSystemPrompt = gemActiva ? gemActiva.systemPrompt : (cfg.systemPrompt || 'Eres Vrubi, asistente IA.');
    const sysPrompt = baseSystemPrompt + sysExtra;
    const prompt = construirPrompt(template, sysPrompt, histPrev, texto);
    const stops = stopTokens(template);

    let acumulado = '';
    let toks = 0;
    const t0 = Date.now();
    let ultimoRender = 0;

    try {
      const tempActual = modoReasoning?.temperature ?? (cfg.temperature || 0.35);
      const topPActual = modoReasoning?.top_p ?? 0.9;
      const maxToksActual = modoReasoning?.maxTokens ?? (cfg.maxTokens || 512);

      await ctx.completion(
        {
          prompt,
          n_predict: maxToksActual,
          temperature: tempActual,
          top_p: topPActual,
          stop: stops,
          penalty_repeat: 1.25,
          penalty_frequency: 0.15,
          penalty_present: 0.1,
          repeat_last_n: 96,
          top_k: 40,
          emit_partial_completion: true,
        },
        data => {
          if (stopRef.current) {
            ctx.stopCompletion?.().catch(() => {});
            return;
          }
          acumulado += data.token;
          toks++;

          // Actualización de tokens por segundo y texto en streaming fluido
          const ahora = Date.now();
          if (ahora - ultimoRender > 40 || data.token.includes('\n') || data.token.includes(' ')) {
            ultimoRender = ahora;
            setMensajes(prev =>
              prev.map(m => m.id === msgAI.id ? {...m, text: acumulado, loading: false} : m)
            );
            scrollFin();
          }
        },
      );
    } catch {
      if (!stopRef.current) {
        setMensajes(prev =>
          prev.map(m => m.id === msgAI.id ? {...m, text: 'Error al generar respuesta.', loading: false} : m)
        );
      }
    }

    // Render final garantizado
    setMensajes(prev =>
      prev.map(m => m.id === msgAI.id ? {...m, text: acumulado, loading: false} : m)
    );
    scrollFin();

    const secs = (Date.now() - t0) / 1000;
    if (toks > 0 && secs > 0) setTokSeg(Math.round(toks / secs));
    setGenerando(false);

    store.saveChat(chatId, [...mensajes, msgUser, {id: msgAI.id, role: 'assistant', text: acumulado}]);
  }, [input, generando, mensajes, chatId, scrollFin, template, instalados.length, busquedaWebActiva, gemActiva]);

  const renderItem = useCallback(({item}) => {
    const esUser = item.role === 'user';
    return (
      <View style={[styles.fila, esUser && styles.filaUser]}>
        {!esUser && (
          <Image source={LOGO} style={styles.avatar} />
        )}
        <View style={[styles.burbuja, esUser ? styles.burbujaUser : styles.burbujaAI]}>
          {item.loading ? (
            <View style={styles.loadingStatusWrap}>
              <ActivityIndicator color={colors.accent} size="small" style={{transform: [{scale: 0.8}]}} />
              <Text style={styles.statusMsgText}>{item.statusMsg || 'Pensando…'}</Text>
            </View>
          ) : (
            <Text style={[styles.texto, esUser && styles.textoUser]}>{item.text}</Text>
          )}
        </View>
      </View>
    );
  }, []);

  const handleContinuarOnboarding = useCallback(async () => {
    setShowOnboarding(false);
    const lista = await escanearModelos();
    const ctx = store.getLlamaContext();
    if (!ctx && lista.length > 0) {
      await cargarModelo(lista[0].path, 'chatml', lista[0].nombre);
    }
  }, [escanearModelos, cargarModelo]);

  return (
    <View style={styles.root}>
      {/* 1. Header (Fijo en la parte superior) */}
      <ChatHeader
        insets={insets}
        modelNombre={modelNombre}
        isAIConnected={isAIConnected || (!!modelNombre && !modelNombre.includes('Conectar'))}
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
        keyboardVerticalOffset={0}>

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
        isAIConnected={isAIConnected}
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
  loadingStatusWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  statusMsgText: {
    fontSize: 13,
    color: '#818CF8',
    ...fonts.semibold,
  },
});
