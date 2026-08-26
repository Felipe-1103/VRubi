import React, {useState, useEffect, useCallback} from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, TextInput, Image,
} from 'react-native';
import {initLlama, releaseAllLlama} from 'llama.rn';
import RNFS from 'react-native-fs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {colors, fonts, radius} from '../../../theme';
import {store} from '../../../services/storage';
import AdBanner from '../../ads/components/AdBanner';

const LOGO = require('../../../assets/logo2.jpg');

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
  const [modeloParaEliminar, setModeloParaEliminar] = useState(null);
  const modelDir = RNFS.DocumentDirectoryPath + '/vrubi_models';

  // Comprobación de integridad GGUF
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

  const escanear = useCallback(async () => {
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
    } catch {}
  }, [modelDir, verificarIntegridadGGUF]);

  useEffect(() => { escanear(); }, [escanear]);

  const cargar = useCallback(async (path, template = 'chatml', nombre = '') => {
    if (path.toLowerCase().includes('deepseek')) {
      setCargando(null);
      setDescargando(null);
      Alert.alert(
        '⚠️ Modelo de Razonamiento Pesado',
        'DeepSeek R1 requiere compilación Release para ejecutarse de forma fluida.\n\nEn modo Debug puede congelar la memoria RAM. Te recomendamos usar Qwen 2.5 (390 MB) o Qwen 1.5B.',
      );
      return false;
    }

    const integro = await verificarIntegridadGGUF(path);
    if (!integro) {
      await RNFS.unlink(path).catch(() => {});
      setCargando(null);
      Alert.alert('Archivo Corrupto o Incompleto', 'El modelo no superó la prueba de integridad GGUF y fue eliminado. Por favor vuelve a descargarlo.');
      escanear();
      return false;
    }

    setCargando(path);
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
      store.setModelName(nombre || path.split('/').pop());
      const cfg = await store.getConfig();
      await store.saveConfig({...cfg, lastModel: path, lastTemplate: template});
      setCargando(null);
      navigation.replace('Chat', {template});
    } catch (e) {
      setCargando(null);
      await releaseAllLlama().catch(() => {});
      store.setLlamaContext(null);
      store.setModelName('');

      const cfg = await store.getConfig();
      await store.saveConfig({...cfg, lastModel: null});

      Alert.alert('⏱ Carga pausada automáticamente', 'La carga se detuvo por superar los 5 segundos de espera.\n\nTe sugerimos probar "Qwen 2.5 (390 MB)".');
    }
  }, [navigation, escanear, verificarIntegridadGGUF]);

  const descargar = useCallback(async (modelo) => {
    const destino = modelDir + '/' + modelo.archivo;
    setDescargando(modelo.id);
    setProgreso(0);
    try {
      const existe = await RNFS.exists(destino);
      if (existe) {
        const esBueno = await verificarIntegridadGGUF(destino);
        if (esBueno) {
          setDescargando(null);
          await cargar(destino, modelo.template, modelo.nombre);
          return;
        } else {
          await RNFS.unlink(destino).catch(() => {});
        }
      }
      const dl = RNFS.downloadFile({
        fromUrl: modelo.url,
        toFile: destino,
        progress: r => setProgreso(r.bytesWritten / r.contentLength),
        progressDivider: 1,
        background: true,
      });
      const res = await dl.promise;
      setDescargando(null);

      const integro = await verificarIntegridadGGUF(destino);
      if (!integro || res.statusCode !== 200) {
        await RNFS.unlink(destino).catch(() => {});
        Alert.alert('Descarga Corrupta', 'El modelo descargado no superó la verificación de cabecera GGUF. Inténtalo de nuevo.');
        escanear();
        return;
      }

      escanear();
      await cargar(destino, modelo.template, modelo.nombre);
    } catch (e) {
      setDescargando(null);
      await RNFS.unlink(destino).catch(() => {});
      Alert.alert('Error de descarga', 'Verifica tu WiFi.\n\n' + String(e));
    }
  }, [modelDir, cargar, escanear, verificarIntegridadGGUF]);

  const pedirEliminar = useCallback((path, nombre) => {
    setModeloParaEliminar({path, nombre});
  }, []);

  const confirmarEliminar = useCallback(async () => {
    if (!modeloParaEliminar) return;
    const {path} = modeloParaEliminar;
    setModeloParaEliminar(null);
    await RNFS.unlink(path).catch(() => {});
    escanear();
  }, [modeloParaEliminar, escanear]);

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
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>‹ Atrás</Text>
        </TouchableOpacity>
        <Image source={LOGO} style={s.logo} resizeMode="contain" />
        <View style={{flex: 1}}>
          <Text style={s.titulo}>Catálogo GGUF</Text>
          <Text style={s.subtitulo}>Gestor avanzado de modelos</Text>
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
                onLongPress={() => pedirEliminar(m.path, m.nombre)}
                disabled={!!descargando || !!cargando}>
                <View style={s.instaladoRow}>
                  <View style={{flex: 1}}>
                    <Text style={s.instaladoNombre} numberOfLines={1}>{m.nombre}</Text>
                    <Text style={s.instaladoSub}>{m.size} · Modelo instalado</Text>
                  </View>
                  {cargando === m.path ? (
                    <ActivityIndicator color={colors.accent} size="small" />
                  ) : (
                    <TouchableOpacity
                      style={s.deleteBtn}
                      onPress={() => pedirEliminar(m.path, m.nombre)}>
                      <Text style={s.deleteBtnIcon}>🗑</Text>
                      <Text style={s.deleteBtnText}>Borrar</Text>
                    </TouchableOpacity>
                  )}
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
                      <ActivityIndicator color={colors.accent} style={{marginTop: 8}} />
                    ) : null}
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

      {/* Banner fijo en la parte inferior */}
      <View style={[s.fixedAdWrap, {paddingBottom: Math.max(insets.bottom, 6)}]}>
        <AdBanner />
      </View>

      {/* Modal Emergente de Confirmación de Eliminación */}
      <DeleteConfirmationModal
        visible={!!modeloParaEliminar}
        modeloNombre={modeloParaEliminar?.nombre || ''}
        onCancelar={() => setModeloParaEliminar(null)}
        onConfirmar={confirmarEliminar}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.bg},
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: {paddingRight: 6},
  backText: {color: colors.accent, fontSize: 16, ...fonts.semibold},
  logo: {width: 36, height: 36, borderRadius: 8},
  titulo: {fontSize: 18, color: colors.textPrimary, ...fonts.bold},
  subtitulo: {fontSize: 12, color: colors.textSecondary},

  seccion: {paddingHorizontal: 16, marginTop: 20},
  secTitulo: {fontSize: 10, color: colors.textMuted, letterSpacing: 2, ...fonts.semibold, marginBottom: 8},
  hint: {fontSize: 12, color: colors.textMuted, marginBottom: 12},

  instaladoCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  instaladoRow: {flexDirection: 'row', alignItems: 'center'},
  instaladoNombre: {fontSize: 14, color: colors.textPrimary, ...fonts.semibold},
  instaladoSub: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  deleteBtnIcon: {fontSize: 12, color: colors.error},
  deleteBtnText: {fontSize: 11, color: colors.error, ...fonts.semibold},
  cargandoText: {fontSize: 11, color: colors.accent, marginTop: 6},

  catBloque: {marginBottom: 10, borderRadius: radius.md, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border, overflow: 'hidden'},
  catHeader: {flexDirection: 'row', alignItems: 'center', padding: 14},
  catHeaderOpen: {borderBottomWidth: 1, borderBottomColor: colors.border},
  catLabel: {fontSize: 15, color: colors.textPrimary, ...fonts.semibold},
  catDesc: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  catChev: {fontSize: 11, color: colors.textMuted, paddingLeft: 8},

  modelCard: {padding: 14, borderBottomWidth: 1, borderBottomColor: colors.border},
  modelCardLast: {borderBottomWidth: 0},
  modelRow: {flexDirection: 'row', alignItems: 'flex-start'},
  modelTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  modelNombre: {fontSize: 14, color: colors.textPrimary, ...fonts.medium},
  recBadge: {backgroundColor: colors.accentGlow, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4},
  recText: {fontSize: 10, color: colors.accentSoft, ...fonts.semibold},
  modelDesc: {fontSize: 12, color: colors.textSecondary, marginTop: 2},
  modelMeta: {alignItems: 'flex-end', paddingLeft: 10, minWidth: 60},
  ramText: {fontSize: 12, color: colors.accent, ...fonts.medium},
  velText: {fontSize: 13, marginTop: 2},

  progWrap: {marginTop: 10},
  progTrack: {height: 3, backgroundColor: colors.border, borderRadius: 2, marginBottom: 5},
  progFill: {height: 3, backgroundColor: colors.accent, borderRadius: 2},
  progText: {fontSize: 11, color: colors.textSecondary},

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
    textAlign: 'center', paddingTop: 16,
    lineHeight: 18,
  },
  fixedAdWrap: {
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 4,
  },
});
