import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  Modal, ScrollView,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';
import {CURATED_MODELS} from '../services/models.service';

const LOGO = require('../../../assets/logo2.jpg');

export default function OnboardingModal({
  visible,
  instalados,
  descargandoId,
  progresoDescarga,
  onDescargar,
  onContinuar,
  modelDir,
}) {
  const hayModelos = Boolean(instalados && instalados.length > 0);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (instalados.length > 0) onContinuar();
      }}>
      <View style={s.modalOverlay}>
        <View style={s.onboardingCard}>
          {/* Logo e Icono */}
          <View style={s.onboardingHeader}>
            <Image source={LOGO} style={s.onboardingLogo} />
            <Text style={s.onboardingTitle}>¡Bienvenido a Vrubi!</Text>
            <Text style={s.onboardingSub}>
              Para comenzar, debes descargar al menos uno de los modelos de IA.
            </Text>
          </View>

          {/* Lista de los 3 Modelos Destacados */}
          <ScrollView style={s.onboardingList} showsVerticalScrollIndicator={false}>
            {CURATED_MODELS.map(m => {
              const archivoPath = modelDir + '/' + m.archivo;
              const estaInstalado = instalados.some(f => f.path === archivoPath || f.nombre === m.archivo);
              const estaBajando = descargandoId === m.id;

              return (
                <View key={m.id} style={s.modelCardOnboarding}>
                  <View style={s.modelCardHeader}>
                    <View style={[s.badgeTag, {backgroundColor: m.color + '25'}]}>
                      <Text style={[s.badgeTagText, {color: m.color}]}>{m.badge}</Text>
                    </View>
                    <Text style={s.modelSizeText}>{m.ram}</Text>
                  </View>

                  <Text style={s.modelCardTitle}>{m.nombre}</Text>
                  <Text style={s.modelCardDesc}>{m.desc}</Text>

                  {estaBajando ? (
                    <View style={s.downloadProgressWrap}>
                      <View style={s.downloadTrack}>
                        <View style={[s.downloadFill, {width: `${Math.round(progresoDescarga * 100)}%`}]} />
                      </View>
                      <Text style={s.downloadPercentText}>{Math.round(progresoDescarga * 100)}% descargando…</Text>
                    </View>
                  ) : estaInstalado ? (
                    <View style={s.installedBadge}>
                      <Text style={s.installedBadgeText}>✓ Modelo Listo e Instalado</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={s.downloadBtnOnboarding}
                      onPress={() => onDescargar(m)}
                      disabled={!!descargandoId}>
                      <Text style={s.downloadBtnText}>📥 Descargar modelo</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </ScrollView>

          {/* Botón Continuar (Inhabilitado hasta descargar al menos 1 modelo) */}
          <TouchableOpacity
            style={[
              s.continuarBtn,
              hayModelos ? s.continuarBtnActive : s.continuarBtnDisabled,
            ]}
            onPress={onContinuar}
            disabled={!hayModelos}>
            <Text style={[
              s.continuarBtnText,
              !hayModelos && s.continuarBtnTextDisabled,
            ]}>
              {hayModelos ? 'Continuar a la aplicación →' : 'Descarga para continuar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.84)',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18,
  },
  onboardingCard: {
    width: '100%', maxHeight: '85%', backgroundColor: colors.bgCard,
    borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border,
    padding: 20, elevation: 10,
  },
  onboardingHeader: {alignItems: 'center', marginBottom: 16},
  onboardingLogo: {width: 56, height: 56, borderRadius: 14, marginBottom: 12},
  onboardingTitle: {fontSize: 20, color: colors.textPrimary, ...fonts.bold, textAlign: 'center'},
  onboardingSub: {fontSize: 13, color: colors.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 18},
  onboardingList: {marginBottom: 16},

  modelCardOnboarding: {
    backgroundColor: colors.bgInput, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: 14, marginBottom: 12,
  },
  modelCardHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6},
  badgeTag: {paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.sm},
  badgeTagText: {fontSize: 11, ...fonts.semibold},
  modelSizeText: {fontSize: 12, color: colors.textMuted},
  modelCardTitle: {fontSize: 16, color: colors.textPrimary, ...fonts.bold},
  modelCardDesc: {fontSize: 12, color: colors.textSecondary, marginTop: 4, lineHeight: 16},

  downloadProgressWrap: {marginTop: 10},
  downloadTrack: {height: 4, backgroundColor: colors.border, borderRadius: 2, marginBottom: 4},
  downloadFill: {height: 4, backgroundColor: colors.accent, borderRadius: 2},
  downloadPercentText: {fontSize: 11, color: colors.accent, textAlign: 'right'},

  installedBadge: {
    marginTop: 10, backgroundColor: '#10B98120', padding: 8,
    borderRadius: radius.sm, alignItems: 'center',
  },
  installedBadgeText: {color: '#10B981', fontSize: 12, ...fonts.semibold},

  downloadBtnOnboarding: {
    marginTop: 10, backgroundColor: colors.accent, paddingVertical: 10,
    borderRadius: radius.md, alignItems: 'center',
  },
  downloadBtnText: {color: '#fff', fontSize: 13, ...fonts.semibold},

  continuarBtn: {
    backgroundColor: colors.accent, paddingVertical: 14,
    borderRadius: radius.lg, alignItems: 'center', marginTop: 4,
  },
  continuarBtnDisabled: {
    backgroundColor: '#2A2D34', opacity: 0.6,
  },
  continuarBtnText: {color: '#fff', fontSize: 15, ...fonts.bold},
  continuarBtnTextDisabled: {color: colors.textMuted},
});
