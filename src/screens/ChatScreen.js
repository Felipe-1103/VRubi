import React, {useState, useRef, useCallback, useEffect} from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  FlatList, KeyboardAvoidingView, Platform, Keyboard, Image,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts, radius} from '../utils/theme';
import {store} from '../store';
import {construirPrompt, stopTokens, detectarIntent} from '../utils/router';

const LOGO = require('../assets/vrubi_logo.png');
const uid = () => Math.random().toString(36).slice(2);

const SUGERENCIAS = [
  'Explícame qué es la fotosíntesis',
  'Escribe un poema breve sobre el mar',
  'Crea una función en Python para ordenar una lista',
  '¿Cuáles son los planetas del sistema solar?',
];

export default function ChatScreen({navigation, route}) {
  const insets = useSafeAreaInsets();
  const template = route?.params?.template || 'chatml';
  const [mensajes, setMensajes] = useState([]);
  const [input, setInput] = useState('');
  const [generando, setGenerando] = useState(false);
  const [tokSeg, setTokSeg] = useState(null);
  const [modelNombre, setModelNombre] = useState('');
  const chatId = useRef('chat_' + Date.now()).current;
  const listRef = useRef(null);
  const stopRef = useRef(false);
  const cfgRef = useRef(null);

  useEffect(() => {
    (async () => {
      cfgRef.current = await store.getConfig();
      setModelNombre(store.getModelName() || '');
    })();
  }, []);

  const scrollFin = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({animated: true}), 60);
  }, []);

  const parar = useCallback(() => { stopRef.current = true; }, []);

  const enviar = useCallback(async () => {
    const texto = input.trim();
    if (!texto || generando) return;
    Keyboard.dismiss();

    const ctx = store.getLlamaContext();
    if (!ctx) { navigation.replace('Model'); return; }

    const cfg = cfgRef.current || {};
    const msgUser = {id: uid(), role: 'user', text: texto};
    const msgAI = {id: uid(), role: 'assistant', text: '', loading: true};

    setInput('');
    setMensajes(prev => [...prev, msgUser, msgAI]);
    setGenerando(true);
    stopRef.current = false;
    scrollFin();

    // Detectar intent para enriquecer el system prompt
    const intent = detectarIntent(texto);
    let sysExtra = '';
    if (intent === 'resolver_matematica') sysExtra = ' Cuando hagas cálculos, muestra el proceso paso a paso.';
    if (intent === 'analizar_codigo') sysExtra = ' Cuando analices código, identifica exactamente el error y propón la corrección.';

    const histPrev = mensajes.filter(m => !m.loading);
    const sysPrompt = (cfg.systemPrompt || 'Eres Vrubi, asistente IA.') + sysExtra;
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
          emit_partial_completion: true,
        },
        data => {
          if (stopRef.current) return;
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
  }, [input, generando, mensajes, chatId, navigation, scrollFin, template]);

  const renderItem = useCallback(({item}) => {
    const esUser = item.role === 'user';
    return (
      <View style={[ss.fila, esUser && ss.filaUser]}>
        {!esUser && (
          <Image source={LOGO} style={ss.avatar} />
        )}
        <View style={[ss.burbuja, esUser ? ss.burbujaUser : ss.burbujaAI]}>
          {item.loading ? (
            <View style={ss.dots}>
              <Text style={ss.dot}>●</Text>
              <Text style={[ss.dot, {opacity: 0.6}]}>●</Text>
              <Text style={[ss.dot, {opacity: 0.3}]}>●</Text>
            </View>
          ) : (
            <Text style={[ss.texto, esUser && ss.textoUser]}>{item.text}</Text>
          )}
        </View>
      </View>
    );
  }, []);

  const vacio = mensajes.length === 0;

  return (
    <KeyboardAvoidingView
      style={ss.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

      {/* Header */}
      <View style={[ss.header, {paddingTop: insets.top + 8}]}>
        <TouchableOpacity onPress={() => navigation.navigate('Model')} style={ss.headerBtn}>
          <Text style={ss.headerBtnText}>⬡ Modelo</Text>
        </TouchableOpacity>
        <View style={ss.headerCenter}>
          <Image source={LOGO} style={ss.headerLogo} />
          <Text style={ss.headerTitulo}>Vrubi</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={ss.headerBtn}>
          <Text style={ss.headerBtnText}>⚙</Text>
        </TouchableOpacity>
      </View>

      {/* Modelo activo */}
      {modelNombre ? (
        <View style={ss.modelBadge}>
          <Text style={ss.modelBadgeText} numberOfLines={1}>🔴 {modelNombre}</Text>
        </View>
      ) : null}

      {/* Área de chat */}
      {vacio ? (
        <View style={ss.bienvenida}>
          <Image source={LOGO} style={ss.bienvenidaLogo} />
          <Text style={ss.bienvenidaTitulo}>Hola, soy Vrubi</Text>
          <Text style={ss.bienvenidaSub}>Tu IA local. Sin internet. Sin nubes.{'\n'}Todo corre en tu dispositivo.</Text>
          <View style={ss.sugerencias}>
            {SUGERENCIAS.map(s => (
              <TouchableOpacity key={s} style={ss.sugerencia} onPress={() => setInput(s)}>
                <Text style={ss.sugerenciaText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={mensajes}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={ss.lista}
          onContentSizeChange={scrollFin}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Tokens/seg */}
      {tokSeg !== null && !generando && (
        <Text style={ss.tokInfo}>{tokSeg} tok/s</Text>
      )}

      {/* Input */}
      <View style={[ss.inputWrap, {paddingBottom: insets.bottom + 8}]}>
        <View style={ss.inputRow}>
          <TextInput
            style={ss.input}
            value={input}
            onChangeText={setInput}
            placeholder="Escribe algo…"
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={2000}
          />
          {generando ? (
            <TouchableOpacity style={ss.stopBtn} onPress={parar}>
              <Text style={ss.stopIcon}>■</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[ss.sendBtn, !input.trim() && ss.sendBtnOff]}
              onPress={enviar}
              disabled={!input.trim()}>
              <Text style={ss.sendIcon}>▲</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={ss.disclaimer}>Vrubi corre localmente · Nada sale de tu dispositivo</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const ss = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.bg},

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerCenter: {flexDirection: 'row', alignItems: 'center', gap: 8},
  headerLogo: {width: 24, height: 24, borderRadius: 6},
  headerTitulo: {fontSize: 16, color: colors.textPrimary, ...fonts.semibold},
  headerBtn: {padding: 8, minWidth: 70},
  headerBtnText: {fontSize: 13, color: colors.accent},

  modelBadge: {
    alignSelf: 'center', marginTop: 6, marginBottom: 2,
    backgroundColor: colors.bgCard, borderRadius: radius.sm,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: colors.border,
    maxWidth: '80%',
  },
  modelBadgeText: {fontSize: 11, color: colors.textMuted},

  lista: {paddingHorizontal: 14, paddingVertical: 16, gap: 14},

  bienvenida: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28},
  bienvenidaLogo: {width: 72, height: 72, borderRadius: 18, marginBottom: 20},
  bienvenidaTitulo: {fontSize: 24, color: colors.textPrimary, ...fonts.bold, marginBottom: 8},
  bienvenidaSub: {fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: 32},
  sugerencias: {width: '100%', gap: 8},
  sugerencia: {
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, padding: 13,
  },
  sugerenciaText: {fontSize: 14, color: colors.textSecondary},

  fila: {flexDirection: 'row', alignItems: 'flex-start', gap: 10},
  filaUser: {justifyContent: 'flex-end'},
  avatar: {width: 30, height: 30, borderRadius: 8, marginTop: 2},
  burbuja: {maxWidth: '80%', borderRadius: radius.lg, padding: 13},
  burbujaUser: {backgroundColor: colors.userBubble, borderBottomRightRadius: 4,
    borderWidth: 1, borderColor: colors.accentDim},
  burbujaAI: {backgroundColor: colors.bgCard, borderWidth: 1,
    borderColor: colors.border, borderBottomLeftRadius: 4},
  texto: {fontSize: 15, color: colors.textPrimary, lineHeight: 22},
  textoUser: {color: '#E8DDD8'},
  dots: {flexDirection: 'row', gap: 4, padding: 2},
  dot: {fontSize: 9, color: colors.accent},

  tokInfo: {textAlign: 'center', fontSize: 11, color: colors.textMuted, paddingVertical: 3},

  inputWrap: {
    paddingHorizontal: 12, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg,
  },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    backgroundColor: colors.bgInput, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  input: {
    flex: 1, color: colors.textPrimary, fontSize: 15,
    maxHeight: 120, paddingVertical: 4,
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
  },
  sendBtnOff: {backgroundColor: colors.accentDim},
  sendIcon: {fontSize: 13, color: '#fff'},
  stopBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.error, alignItems: 'center', justifyContent: 'center',
  },
  stopIcon: {fontSize: 12, color: '#fff'},
  disclaimer: {fontSize: 10, color: colors.textMuted, textAlign: 'center', paddingTop: 5},
});
