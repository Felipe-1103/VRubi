import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, fonts, radius} from '../../../theme';
import reasoningService, {REASONING_MODES} from '../services/reasoning.service';
import {updateService} from '../../../services/updater';

export default function SettingsScreen({navigation}) {
  const insets = useSafeAreaInsets();
  const [activeReasoning, setActiveReasoning] = useState('normal');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const mode = await reasoningService.getMode();
    setActiveReasoning(mode);
  };

  const handleReasoningChange = async modeId => {
    await reasoningService.setMode(modeId);
    setActiveReasoning(modeId);
  };

  const handleCheckUpdates = async () => {
    const hasUpdate = await updateService.checkForUpdates(true);
    if (!hasUpdate) {
      Alert.alert('VRubi', 'Tu aplicación está actualizada a la última versión (v1.0.0).');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, {paddingTop: insets.top + 10}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Text style={styles.backText}>‹ Volver</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Configuración</Text>
        <View style={{width: 60}} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, {paddingBottom: insets.bottom + 30}]}>
        {/* Reasoning Modes */}
        <Text style={styles.sectionTitle}>Modo de Razonamiento</Text>
        {REASONING_MODES.map(mode => {
          const isActive = activeReasoning === mode.id;
          return (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.card,
                isActive && styles.activeCard,
              ]}
              onPress={() => handleReasoningChange(mode.id)}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, isActive && {color: colors.accent}]}>{mode.nombre}</Text>
                {isActive && (
                  <View style={styles.badgeTag}>
                    <Text style={styles.selectedBadge}>✓ Activo</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardDescription}>{mode.description}</Text>
              <Text style={styles.cardConsumo}>📌 {mode.consumo}</Text>
            </TouchableOpacity>
          );
        })}

        {/* System Settings */}
        <Text style={styles.sectionTitle}>Sistema y Actualizaciones</Text>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={handleCheckUpdates}>
          <Text style={styles.actionTitle}>Buscar Actualizaciones</Text>
          <Text style={styles.actionSub}>Verifica nuevos APKs en GitHub automáticamente</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>VRubi App v1.0.0</Text>
          <Text style={styles.infoSub}>
            Arquitectura Modular Enterprise • React Native 0.76
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    paddingRight: 8,
  },
  backText: {
    color: colors.accent,
    fontSize: 16,
    ...fonts.semibold,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    ...fonts.bold,
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 11,
    ...fonts.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginTop: 16,
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeCard: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    ...fonts.bold,
  },
  badgeTag: {
    backgroundColor: colors.accentGlow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  selectedBadge: {
    color: colors.accent,
    fontSize: 11,
    ...fonts.bold,
  },
  cardDescription: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  cardConsumo: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 6,
    fontStyle: 'italic',
  },
  actionCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionTitle: {
    color: colors.accent,
    fontSize: 15,
    ...fonts.semibold,
  },
  actionSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  infoCard: {
    alignItems: 'center',
    marginTop: 24,
    padding: 16,
  },
  infoTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    ...fonts.bold,
  },
  infoSub: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
});
