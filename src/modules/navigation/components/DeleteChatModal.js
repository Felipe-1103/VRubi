import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Modal} from 'react-native';
import {colors, fonts, radius} from '../../../theme';

export default function DeleteChatModal({
  visible,
  chatTitulo,
  onCancelar,
  onConfirmar,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancelar}>
      <View style={s.modalOverlay}>
        <View style={s.modalCard}>
          {/* Ícono de Advertencia con Resplandor Rojo */}
          <View style={s.iconWrap}>
            <Text style={s.iconText}>🗑️</Text>
          </View>

          {/* Título y Mensaje */}
          <Text style={s.title}>¿Eliminar chat?</Text>
          <Text style={s.message}>
            ¿Estás seguro de que deseas borrar{'\n'}
            <Text style={s.chatTitle}>"{chatTitulo || 'esta conversación'}"</Text>?{'\n\n'}
            Esta acción eliminará el historial de este chat de tu dispositivo.
          </Text>

          {/* Botones de Acción */}
          <View style={s.buttonsRow}>
            <TouchableOpacity style={s.cancelBtn} onPress={onCancelar}>
              <Text style={s.cancelText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.deleteBtn} onPress={onConfirmar}>
              <Text style={s.deleteText}>Sí, Eliminar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
    alignItems: 'center',
    elevation: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconText: {
    fontSize: 24,
  },
  title: {
    fontSize: 18,
    color: colors.textPrimary,
    ...fonts.bold,
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  chatTitle: {
    color: colors.accent,
    ...fonts.semibold,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgInput,
    alignItems: 'center',
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 14,
    ...fonts.semibold,
  },
  deleteBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.error,
    alignItems: 'center',
  },
  deleteText: {
    color: '#FFFFFF',
    fontSize: 14,
    ...fonts.bold,
  },
});
