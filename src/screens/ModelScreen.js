import React, {useState, useEffect, useCallback} from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, TextInput, Image,
} from 'react-native';
import {initLlama, releaseAllLlama} from 'llama.rn';
import RNFS from 'react-native-fs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts, radius} from '../utils/theme';
import {store} from '../store';

const LOGO = require('../assets/vrubi_logo.png');

const CATALOGO = [
  {
    id: 'qwen',
    label: '🧠 Qwen 2.5',
    desc: 'General · Mejor en español',
    modelos: [
      {id: 'qwen-0.5b', nombre: 'Qwen 2.5 · 0.5B', ram: '0.6 GB', vel: '⚡⚡⚡', recomendado: false,
        desc: 'Ultra ligero, cualquier Android.',
        url: 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf',
        archivo: 'qwen2.5-0.5b-q4.gguf', template: 'chatml'},
      {id: 'qwen-1.5b', nombre: 'Qwen 2.5 · 1.5B', ram: '1.2 GB', vel: '⚡⚡⚡', recomendado: true,
        desc: 'Rápido y capaz. El más recomendado.',
        url: 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf',
        archivo: 'qwen2.5-1.5b-q4.gguf', template: 'chatml'},
      {id: 'qwen-3b', nombre: 'Qwen 2.5 · 3B', ram: '2.2 GB', vel: '⚡⚡',
        desc: 'Mejor calidad, necesita 4 GB RAM.',
        url: 'https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/resolve/main/qwen2.5-3b-instruct-q4_k_m.gguf',
        archivo: 'qwen2.5-3b-q4.gguf', template: 'chatml'},
      {id: 'qwen-7b', nombre: 'Qwen 2.5 · 7B', ram: '5.0 GB', vel: '⚡',
        desc: 'Potente. Solo flagships (8 GB RAM).',
        url: 'https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF/resolve/main/qwen2.5-7b-instruct-q4_k_m.gguf',
        archivo: 'qwen2.5-7b-q4.gguf', template: 'chatml'},
    ],
  },
  {
    id: 'coder',
    label: '💻 Qwen Coder',
    desc: 'Código · Especializado en programación',
    modelos: [
      {id: 'coder-1.5b', nombre: 'Qwen Coder · 1.5B', ram: '1.2 GB', vel: '⚡⚡⚡',
        desc: 'Código rápido, cualquier dispositivo.',
        url: 'https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/resolve/main/qwen2.5-coder-1.5b-instruct-q4_k_m.gguf',
        archivo: 'qwen-coder-1.5b-q4.gguf', template: 'chatml'},
      {id: 'coder-7b', nombre: 'Qwen Coder · 7B', ram: '5.0 GB', vel: '⚡',
        desc: 'Nivel profesional. Solo flagships.',
        url: 'https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct-GGUF/resolve/main/qwen2.5-coder-7b-instruct-q4_k_m.gguf',
        archivo: 'qwen-coder-7b-q4.gguf', template: 'chatml'},
    ],
  },
  {
    id: 'deepseek',
    label: '🔬 DeepSeek R1',
    desc: 'Razonamiento · Matemáticas y lógica',
    modelos: [
      {id: 'ds-1.5b', nombre: 'DeepSeek R1 · 1.5B', ram: '1.2 GB', vel: '⚡⚡⚡',
        desc: 'Razonamiento paso a paso ligero.',
        url: 'https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf',
        archivo: 'deepseek-r1-1.5b-q4.gguf', template: 'chatml'},
      {id: 'ds-7b', nombre: 'DeepSeek R1 · 7B', ram: '5.0 GB', vel: '⚡',
        desc: 'Razonamiento avanzado. Flagships.',
        url: 'https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-7B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-7B-Q4_K_M.gguf',
        archivo: 'deepseek-r1-7b-q4.gguf', template: 'chatml'},
    ],
  },
  {
    id: 'gemma',
    label: '💎 Gemma 3',
    desc: 'Google · Muy rápido en Android',
    modelos: [
      {id: 'gemma-1b', nombre: 'Gemma 3 · 1B', ram: '0.9 GB', vel: '⚡⚡⚡',
        desc: 'El más ligero. Cualquier Android moderno.',
        url: 'https://huggingface.co/google/gemma-3-1b-it-GGUF/resolve/main/gemma-3-1b-it-q4_k_m.gguf',
        archivo: 'gemma3-1b-q4.gguf', template: 'gemma'},
      {id: 'gemma-4b', nombre: 'Gemma 3 · 4B', ram: '3.0 GB', vel: '⚡⚡',
        desc: 'Buena calidad, necesita 5 GB RAM.',
        url: 'https://huggingface.co/google/gemma-3-4b-it-GGUF/resolve/main/gemma-3-4b-it-q4_k_m.gguf',
        archivo: 'gemma3-4b-q4.gguf', template: 'gemma'},
    ],
  },
  {
    id: 'llama',
    label: '🦙 Llama 3.2',
    desc: 'Meta · Modelos originales',
    modelos: [
      {id: 'llama-1b', nombre: 'Llama 3.2 · 1B', ram: '0.9 GB', vel: '⚡⚡⚡',
        desc: 'Ultra ligero de Meta.',
        url: 'https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf',
        archivo: 'llama3.2-1b-q4.gguf', template: 'llama3'},
      {id: 'llama-3b', nombre: 'Llama 3.2 · 3B', ram: '2.2 GB', vel: '⚡⚡',
        desc: 'Buena calidad general.',
        url: 'https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf',
        archivo: 'llama3.2-3b-q4.gguf', template: 'llama3'},
    ],
  },
  {
    id: 'phi',
    label: '🔷 Phi 3.5',
    desc: 'Microsoft · Código y razonamiento',
    modelos: [
      {id: 'phi-mini', nombre: 'Phi 3.5 Mini · 3.8B', ram: '2.8 GB', vel: '⚡⚡',
        desc: 'Excelente en código y lógica.',
        url: 'https://huggingface.co/bartowski/Phi-3.5-mini-instruct-GGUF/resolve/main/Phi-3.5-mini-instruct-Q4_K_M.gguf',
        archivo: 'phi3.5-mini-q4.gguf', template: 'chatml'},
    ],
  },
];

export default function ModelScreen({navigation}) {
  const insets = useSafeAreaInsets();
  const [instalados, setInstalados] = useState([]);
  const [catAbierta, setCatAbierta] = useState(null);
  const [descargando, setDescargando] = useState(null);
  const [progreso, setProgreso] = useState(0);
  const [cargando, setCargando] = useState(null);
  const [urlCustom, setUrlCustom] = useState('');
  const [mostrarCustom, setMostrarCustom] = useState(false);
  const modelDir = RNFS.DocumentDirectoryPath + '/vrubi_models';

  useEffect(() => { escanear(); }, []);

  const escanear = useCallback(async () => {
    try {
      await RNFS.mkdir(modelDir);
      const files = await RNFS.readDir(modelDir);
      setInstalados(files.filter(f => f.name.endsWith('.gguf')).map(f => ({
        nombre: f.name,
        path: f.path,
        size: (f.size / 1073741824).toFixed(2) + ' GB',
      })));
    } catch {}
  }, [modelDir]);

  const cargar = useCallback(async (path, template = 'chatml', nombre = '') => {
    setCargando(path);
    try {
      await releaseAllLlama();
      const cfg = await store.getConfig();
      const ctx = await initLlama({
        model: path,
        use_mlock: false,
        n_ctx: cfg.contextSize || 2048,
        n_threads: 4,
        n_batch: 512,
        n_gpu_layers: 0,
      });
      store.setLlamaContext(ctx);
      store.setModelPath(path);
      store.setModelName(nombre || path.split('/').pop());
      await store.saveConfig({...cfg, lastModel: path, lastTemplate: template});
      setCargando(null);
      navigation.replace('Chat', {template});
    } catch (e) {
      setCargando(null);
      Alert.alert('Error al cargar', 'Poca RAM o modelo incompatible.\n\n' + String(e));
    }
  }, [navigation]);

  const descargar = useCallback(async (modelo) => {
    const destino = modelDir + '/' + modelo.archivo;
    setDescargando(modelo.id);
    setProgreso(0);
    try {
      const existe = await RNFS.exists(destino);
      if (existe) {
        setDescargando(null);
        await cargar(destino, modelo.template, modelo.nombre);
        return;
      }
      const dl = RNFS.downloadFile({
        fromUrl: modelo.url,
        toFile: destino,
        progress: r => setProgreso(r.bytesWritten / r.contentLength),
        progressDivider: 1,
        background: true,
      });
      await dl.promise;
      setDescargando(null);
      escanear();
      await cargar(destino, modelo.template, modelo.nombre);
    } catch (e) {
      setDescargando(null);
      await RNFS.unlink(destino).catch(() => {});
      Alert.alert('Error de descarga', 'Verifica tu WiFi.\n\n' + String(e));
    }
  }, [modelDir, cargar, escanear]);

  const eliminar = useCallback((path, nombre) => {
    Alert.alert('Eliminar modelo', `¿Eliminar "${nombre}"?`, [
      {text: 'Cancelar', style: 'cancel'},
      {text: 'Eliminar', style: 'destructive', onPress: async () => {
        await RNFS.unlink(path).catch(() => {});
        escanear();
      }},
    ]);
  }, [escanear]);

  const agregarCustom = useCallback(async () => {
    const url = urlCustom.trim();
    if (!url.includes('.gguf')) {
      Alert.alert('URL inválida', 'La URL debe apuntar a un archivo .gguf');
      return;
    }
    const archivo = url.split('/').pop().split('?')[0];
    await descargar({id: 'custom_' + Date.now(), nombre: archivo, url, archivo, template: 'chatml'});
    setMostrarCustom(false);
    setUrlCustom('');
  }, [urlCustom, descargar]);

  return (
    <View style={[s.root, {paddingTop: insets.top}]}>
      {/* Header */}
      <View style={s.header}>
        <Image source={LOGO} style={s.logo} resizeMode="contain" />
        <View>
          <Text style={s.titulo}>Vrubi</Text>
          <Text style={s.subtitulo}>IA local · Sin internet · Sin nubes</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: insets.bottom + 32}}>

        {/* Instalados */}
        {instalados.length > 0 && (
          <View style={s.seccion}>
            <Text style={s.secTitulo}>INSTALADOS</Text>
            {instalados.map(m => (
              <TouchableOpacity
                key={m.path}
                style={s.instaladoCard}
                onPress={() => cargar(m.path, 'chatml', m.nombre)}
                onLongPress={() => eliminar(m.path, m.nombre)}
                disabled={!!descargando || !!cargando}>
                <View style={s.instaladoRow}>
                  <View style={{flex: 1}}>
                    <Text style={s.instaladoNombre} numberOfLines={1}>{m.nombre}</Text>
                    <Text style={s.instaladoSub}>{m.size} · Mantén para eliminar</Text>
                  </View>
                  {cargando === m.path
                    ? <ActivityIndicator color={colors.accent} size="small" />
                    : <Text style={s.chevron}>›</Text>}
                </View>
                {cargando === m.path && <Text style={s.cargandoText}>Cargando en memoria…</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Catálogo */}
        <View style={s.seccion}>
          <Text style={s.secTitulo}>DESCARGAR MODELO</Text>
          <Text style={s.hint}>Una descarga por WiFi, luego funciona sin internet.</Text>

          {CATALOGO.map(cat => (
            <View key={cat.id} style={s.catBloque}>
              <TouchableOpacity
                style={[s.catHeader, catAbierta === cat.id && s.catHeaderOpen]}
                onPress={() => setCatAbierta(catAbierta === cat.id ? null : cat.id)}>
                <View style={{flex: 1}}>
                  <Text style={s.catLabel}>{cat.label}</Text>
                  <Text style={s.catDesc}>{cat.desc}</Text>
                </View>
                <Text style={s.catChev}>{catAbierta === cat.id ? '▲' : '▼'}</Text>
              </TouchableOpacity>

              {catAbierta === cat.id && cat.modelos.map((m, i) => {
                const bajando = descargando === m.id;
                const carg = cargando === (modelDir + '/' + m.archivo);
                const esUltimo = i === cat.modelos.length - 1;
                return (
                  <TouchableOpacity
                    key={m.id}
                    style={[s.modelCard, esUltimo && s.modelCardLast]}
                    onPress={() => descargar(m)}
                    disabled={!!descargando || !!cargando}>
                    <View style={s.modelRow}>
                      <View style={{flex: 1}}>
                        <View style={s.modelTitleRow}>
                          <Text style={s.modelNombre}>{m.nombre}</Text>
                          {m.recomendado && <View style={s.recBadge}><Text style={s.recText}>★ Recomendado</Text></View>}
                        </View>
                        <Text style={s.modelDesc}>{m.desc}</Text>
                      </View>
                      <View style={s.modelMeta}>
                        <Text style={s.ramText}>{m.ram}</Text>
                        <Text style={s.velText}>{m.vel}</Text>
                      </View>
                    </View>

                    {bajando ? (
                      <View style={s.progWrap}>
                        <View style={s.progTrack}>
                          <View style={[s.progFill, {width: `${Math.round(progreso * 100)}%`}]} />
                        </View>
                        <Text style={s.progText}>{Math.round(progreso * 100)}% descargado…</Text>
                      </View>
                    ) : carg ? (
                      <View style={s.cargRow}>
                        <ActivityIndicator color={colors.accent} size="small" />
                        <Text style={s.cargandoText}> Cargando modelo…</Text>
                      </View>
                    ) : (
                      <Text style={s.accion}>Toca para descargar →</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* URL personalizada */}
        <View style={s.seccion}>
          <TouchableOpacity style={s.customBtn} onPress={() => setMostrarCustom(!mostrarCustom)}>
            <Text style={s.customBtnText}>+ Agregar modelo desde URL (.gguf)</Text>
          </TouchableOpacity>
          {mostrarCustom && (
            <View style={s.customWrap}>
              <Text style={s.hint}>URL directa de cualquier modelo GGUF en HuggingFace</Text>
              <TextInput
                style={s.urlInput}
                value={urlCustom}
                onChangeText={setUrlCustom}
                placeholder="https://huggingface.co/.../model.gguf"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity style={s.urlBtn} onPress={agregarCustom} disabled={!urlCustom.trim()}>
                <Text style={s.urlBtnText}>Descargar e instalar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={s.footer}>Compatible con cualquier GGUF (Q4, Q5, Q8){'\n'}Powered by llama.rn · llama.cpp</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.bg},
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 20, paddingVertical: 20,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  logo: {width: 44, height: 44, borderRadius: 10},
  titulo: {fontSize: 22, color: colors.textPrimary, ...fonts.bold, letterSpacing: 1},
  subtitulo: {fontSize: 12, color: colors.textSecondary, marginTop: 2},

  seccion: {paddingHorizontal: 16, marginTop: 20},
  secTitulo: {fontSize: 10, color: colors.textMuted, letterSpacing: 2, ...fonts.semibold, marginBottom: 10},
  hint: {fontSize: 12, color: colors.textSecondary, lineHeight: 18, marginBottom: 12},

  // Instalados
  instaladoCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.accent + '50',
    marginBottom: 8, overflow: 'hidden',
  },
  instaladoRow: {flexDirection: 'row', alignItems: 'center', padding: 14},
  instaladoNombre: {fontSize: 14, color: colors.textPrimary, ...fonts.medium},
  instaladoSub: {fontSize: 11, color: colors.textMuted, marginTop: 2},
  chevron: {fontSize: 24, color: colors.accent},
  cargandoText: {fontSize: 12, color: colors.textSecondary, paddingHorizontal: 14, paddingBottom: 10},

  // Catálogo
  catBloque: {marginBottom: 4},
  catHeader: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    padding: 14, marginBottom: 2,
  },
  catHeaderOpen: {borderColor: colors.accent, borderBottomLeftRadius: 0, borderBottomRightRadius: 0},
  catLabel: {fontSize: 15, color: colors.textPrimary, ...fonts.semibold},
  catDesc: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  catChev: {fontSize: 11, color: colors.textMuted},

  modelCard: {
    backgroundColor: colors.bgInput,
    borderWidth: 1, borderColor: colors.border, borderTopWidth: 0,
    padding: 14,
  },
  modelCardLast: {borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md},
  modelRow: {flexDirection: 'row', alignItems: 'flex-start'},
  modelTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 3},
  modelNombre: {fontSize: 14, color: colors.textPrimary, ...fonts.semibold},
  recBadge: {backgroundColor: colors.accentGlow, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2},
  recText: {fontSize: 10, color: colors.accentSoft},
  modelDesc: {fontSize: 12, color: colors.textSecondary},
  modelMeta: {alignItems: 'flex-end', paddingLeft: 10, minWidth: 60},
  ramText: {fontSize: 12, color: colors.accent, ...fonts.medium},
  velText: {fontSize: 13, marginTop: 2},
  accion: {fontSize: 11, color: colors.accent, marginTop: 8},

  progWrap: {marginTop: 10},
  progTrack: {height: 3, backgroundColor: colors.border, borderRadius: 2, marginBottom: 5},
  progFill: {height: 3, backgroundColor: colors.accent, borderRadius: 2},
  progText: {fontSize: 11, color: colors.textSecondary},
  cargRow: {flexDirection: 'row', alignItems: 'center', marginTop: 8},

  customBtn: {
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
    borderRadius: radius.md, padding: 14, alignItems: 'center',
  },
  customBtnText: {fontSize: 13, color: colors.textSecondary},
  customWrap: {marginTop: 12, gap: 8},
  urlInput: {
    backgroundColor: colors.bgInput, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    color: colors.textPrimary, fontSize: 13, padding: 12,
  },
  urlBtn: {
    backgroundColor: colors.accent, borderRadius: radius.md,
    padding: 13, alignItems: 'center',
  },
  urlBtnText: {color: '#fff', ...fonts.semibold, fontSize: 14},

  footer: {
    fontSize: 11, color: colors.textMuted,
    textAlign: 'center', paddingTop: 8,
    lineHeight: 18,
  },
});
