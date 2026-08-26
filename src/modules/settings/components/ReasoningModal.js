import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';
import {REASONING_MODES} from '../services/reasoning.service';

export default function ReasoningModal({
  visible,
  onClose,
  modoActual,
  onSeleccionarModo,
  insets,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableOpacity
        style={s.overlay}
        activeOpacity={1}
        onPress={onClose}>
        <View style={s.card}>
          {/* Cabecera compacta */}
          <View style={s.header}>
            <Text style={s.title}>🧠 Modo de Razonamiento</Text>
            <TouchableOpacity onPress={onClose} style={s.closeBtn}>
              <Text style={s.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.subtitle}>Ajusta la profundidad de respuesta de la IA</Text>

          {/* Opciones Minimalistas */}
          <View style={s.modesList}>
            {REASONING_MODES.map(modo => {
              const isSelected = modoActual?.id === modo.id;
              return (
                <TouchableOpacity
                  key={modo.id}
                  style={[s.modeOption, isSelected && s.modeOptionSelected]}
                  onPress={() => {
                    onSeleccionarModo(modo);
                    onClose();
                  }}>
                  <View style={s.modeRow}>
                    <Text style={[s.modeName, isSelected && s.modeNameSelected]}>
                      {modo.nombre}
                    </Text>
                    {isSelected && <Text style={s.checkMark}>✓</Text>}
                  </View>
                  <Text style={s.modeSub}>{modo.subtitulo}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  title: {
    fontSize: 14,
    color: colors.textPrimary,
    ...fonts.bold,
  },
  closeBtn: {
    padding: 4,
  },
  closeText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  subtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  modesList: {
    gap: 6,
  },
  modeOption: {
    backgroundColor: colors.bgInput,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeOptionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  modeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeName: {
    fontSize: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  modeNameSelected: {
    color: colors.accent,
  },
  checkMark: {
    fontSize: 12,
    color: colors.accent,
    ...fonts.bold,
  },
  modeSub: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
});
