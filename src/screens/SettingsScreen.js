import React, {useState, useEffect, useCallback} from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts, radius} from '../utils/theme';
import {store} from '../store';

export default function SettingsScreen({navigation}) {
  const insets = useSafeAreaInsets();
  const [cfg, setCfg] = useState(null);

  useEffect(() => {
    store.getConfig().then(setCfg);
  }, []);

  const guardar = useCallback(async (campo, valor) => {
    const nuevo = {...cfg, [campo]: valor};
    setCfg(nuevo);
    await store.saveConfig(nuevo);
  }, [cfg]);

  const limpiarHistorial = useCallback(() => {
    Alert.alert('Limpiar historial', '¿Borrar todos los chats guardados?', [
      {text: 'Cancelar', style: 'cancel'},
      {text: 'Limpiar', style: 'destructive', onPress: async () => {
        const {AsyncStorage} = await import('@react-native-async-storage/async-storage');
        await AsyncStorage.default?.removeItem('vrubi_chats').catch(() => {});
        Alert.alert('Historial limpiado');
      }},
    ]);
  }, []);

  if (!cfg) return <View style={[s.root, {paddingTop: insets.top}]} />;

  return (
    <View style={[s.root, {paddingTop: insets.top}]}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.back}>
          <Text style={s.backText}>‹ Atrás</Text>
        </TouchableOpacity>
        <Text style={s.titulo}>Ajustes</Text>
        <View style={{width: 70}} />
      </View>

      <ScrollView contentContainerStyle={{paddingBottom: insets.bottom + 32}}>

        <View style={s.seccion}>
          <Text style={s.secTitulo}>PERSONALIDAD</Text>

          <Text style={s.label}>Prompt de sistema</Text>
          <TextInput
            style={s.textArea}
            value={cfg.systemPrompt}
            onChangeText={v => guardar('systemPrompt', v)}
            multiline
            numberOfLines={4}
            placeholderTextColor={colors.textMuted}
            placeholder="Eres Vrubi, un asistente de IA…"
          />
        </View>

        <View style={s.seccion}>
          <Text style={s.secTitulo}>GENERACIÓN</Text>

          <Text style={s.label}>Temperatura: {cfg.temperature?.toFixed(1)}</Text>
          <Text style={s.sublabel}>Más alto = más creativo · Más bajo = más preciso</Text>
          <View style={s.sliderRow}>
            {[0.1, 0.3, 0.5, 0.7, 1.0, 1.2, 1.5].map(v => (
              <TouchableOpacity
                key={v}
                style={[s.chip, cfg.temperature === v && s.chipOn]}
                onPress={() => guardar('temperature', v)}>
                <Text style={[s.chipText, cfg.temperature === v && s.chipTextOn]}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[s.label, {marginTop: 16}]}>Tokens máximos: {cfg.maxTokens}</Text>
          <Text style={s.sublabel}>Largo máximo de cada respuesta</Text>
          <View style={s.sliderRow}>
            {[128, 256, 512, 1024, 2048].map(v => (
              <TouchableOpacity
                key={v}
                style={[s.chip, cfg.maxTokens === v && s.chipOn]}
                onPress={() => guardar('maxTokens', v)}>
                <Text style={[s.chipText, cfg.maxTokens === v && s.chipTextOn]}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[s.label, {marginTop: 16}]}>Tamaño de contexto: {cfg.contextSize}</Text>
          <Text style={s.sublabel}>Cuánto recuerda de la conversación (consume RAM)</Text>
          <View style={s.sliderRow}>
            {[1024, 2048, 4096].map(v => (
              <TouchableOpacity
                key={v}
                style={[s.chip, cfg.contextSize === v && s.chipOn]}
                onPress={() => guardar('contextSize', v)}>
                <Text style={[s.chipText, cfg.contextSize === v && s.chipTextOn]}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.seccion}>
          <Text style={s.secTitulo}>DATOS</Text>

          <TouchableOpacity style={s.btnPeligro} onPress={limpiarHistorial}>
            <Text style={s.btnPeligroText}>Limpiar historial de chats</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.btnSecundario}
            onPress={() => navigation.navigate('Model')}>
            <Text style={s.btnSecText}>Cambiar o descargar modelo</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.footer}>Vrubi 1.0 · Todo corre en tu dispositivo</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.bg},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  back: {padding: 4, minWidth: 70},
  backText: {fontSize: 15, color: colors.accent},
  titulo: {fontSize: 16, color: colors.textPrimary, ...fonts.semibold},

  seccion: {paddingHorizontal: 16, marginTop: 24},
  secTitulo: {fontSize: 10, color: colors.textMuted, letterSpacing: 2, ...fonts.semibold, marginBottom: 14},

  label: {fontSize: 14, color: colors.textPrimary, ...fonts.medium, marginBottom: 4},
  sublabel: {fontSize: 12, color: colors.textSecondary, marginBottom: 10},

  textArea: {
    backgroundColor: colors.bgInput, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    color: colors.textPrimary, fontSize: 14, padding: 12,
    minHeight: 100, textAlignVertical: 'top',
  },

  sliderRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.sm, backgroundColor: colors.bgCard,
    borderWidth: 1, borderColor: colors.border,
  },
  chipOn: {backgroundColor: colors.accentGlow, borderColor: colors.accent},
  chipText: {fontSize: 13, color: colors.textSecondary},
  chipTextOn: {color: colors.accent, ...fonts.semibold},

  btnPeligro: {
    borderWidth: 1, borderColor: colors.error + '60',
    borderRadius: radius.md, padding: 14, alignItems: 'center', marginBottom: 10,
  },
  btnPeligroText: {color: colors.error, fontSize: 14},
  btnSecundario: {
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: 14, alignItems: 'center',
  },
  btnSecText: {color: colors.textSecondary, fontSize: 14},

  footer: {
    fontSize: 11, color: colors.textMuted,
    textAlign: 'center', marginTop: 24,
  },
});
