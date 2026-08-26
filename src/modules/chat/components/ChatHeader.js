import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import {colors, fonts, radius} from '../../../theme';

const LOGO = require('../../../assets/logo2.jpg');

export default function ChatHeader({
  insets,
  modelNombre,
  modoReasoning,
  gemActiva,
  onOpenSideMenu,
  onOpenModelSelector,
  onOpenReasoningModal,
}) {
  return (
    <View style={[styles.header, {paddingTop: insets.top + 8}]}>
      {/* Lado Izquierdo: Botón Menú Lateral ☰ + Selector de Modelo */}
      <View style={styles.headerLeftGroup}>
        <TouchableOpacity
          onPress={onOpenSideMenu}
          style={styles.hamburgerBtn}
          activeOpacity={0.7}>
          <Text style={styles.hamburgerIcon}>☰</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onOpenModelSelector}
          style={styles.headerModelBtn}
          activeOpacity={0.7}>
          <View style={styles.headerModelPill}>
            <Text style={styles.headerModelStatus}>
              {modelNombre && !modelNombre.includes('Conectar') ? '🟢' : '🔴'}
            </Text>
            {!gemActiva && (
              <Text style={styles.headerModelName} numberOfLines={2}>
                {modelNombre || 'Conectar IA'}
              </Text>
            )}
            <Text style={styles.headerModelArrow}>▾</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Centro: Logo Vrubi (Centrado Absoluto) */}
      <View style={[styles.headerCenter, {paddingTop: insets.top + 4}]}>
        <Image source={LOGO} style={styles.headerLogo} />
        <Text style={styles.headerTitulo}>
          {gemActiva ? gemActiva.nombre : 'Vrubi'}
        </Text>
      </View>

      {/* Lado Derecho: Modo de Razonamiento */}
      <View style={styles.headerRightActions}>
        <TouchableOpacity
          onPress={onOpenReasoningModal}
          style={styles.headerReasoningPill}
          activeOpacity={0.7}>
          <Text style={styles.headerReasoningText}>
            {modoReasoning?.nombre?.replace(' Razonamiento', '') || '🧠 Normal'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: '46%',
  },
  hamburgerBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hamburgerIcon: {
    fontSize: 20,
    color: colors.textPrimary,
    ...fonts.bold,
  },
  headerCenter: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    pointerEvents: 'none',
  },
  headerLogo: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  headerTitulo: {
    fontSize: 15,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerReasoningPill: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  headerReasoningText: {
    fontSize: 11,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  headerModelBtn: {
    flexShrink: 1,
  },
  headerModelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  headerModelStatus: {
    fontSize: 8,
  },
  headerModelName: {
    fontSize: 10.5,
    lineHeight: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
    flexShrink: 1,
  },
  headerModelArrow: {
    fontSize: 10,
    color: colors.textMuted,
  },
});
