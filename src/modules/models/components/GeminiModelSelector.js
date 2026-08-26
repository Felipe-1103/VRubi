import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, ScrollView, ActivityIndicator,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';
import {CURATED_MODELS} from '../services/models.service';
import {store} from '../../../services/storage';

export default function GeminiModelSelector({
  visible,
  onClose,
  insets,
  instalados,
  modelNombre,
  isAIConnected,
  descargandoId,
  progresoDescarga,
  cargandoPath,
  modoReasoning,
  onGuardarModoReasoning,
  onCargarModelo,
  onDescargarModelo,
  onEliminarModelo,
  onCancelarCarga,
  onNavigateToCatalog,
  modelDir,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <TouchableOpacity
        style={s.modalOverlay}
        activeOpacity={1}
        onPress={onClose}>
        <View style={[s.geminiCard, {marginTop: insets.top + 50}]}>
          <View style={s.geminiHeader}>
            <Text style={s.geminiTitle}>Seleccionar Modelo de IA</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={s.geminiClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.geminiSub}>Elige la IA activa para tus conversaciones</Text>
          <View style={s.sectionDivider} />
          <Text style={s.sectionLabel}>MODELOS DISPONIBLES</Text>

          <ScrollView style={{maxHeight: 340}} showsVerticalScrollIndicator={false}>
            {CURATED_MODELS.map(m => {
              const archivoPath = modelDir + '/' + m.archivo;
              const inst = instalados.find(f => f.path === archivoPath || f.nombre === m.archivo);
              const ctxExiste = isAIConnected || !!store.getLlamaContext();
              const esActivo = ctxExiste && (
                (inst && store.getModelPath() === inst.path) ||
                (modelNombre && modelNombre.toLowerCase().includes(m.id.toLowerCase())) ||
                (modelNombre && modelNombre.toLowerCase().includes(m.archivo.toLowerCase()))
              );
              const bajando = descargandoId === m.id;
              const cargando = cargandoPath && (cargandoPath === inst?.path || cargandoPath === archivoPath);

              return (
                <View key={m.id} style={[s.geminiItem, esActivo && s.geminiItemActive]}>
                  <TouchableOpacity
                    style={{flex: 1}}
                    onPress={async () => {
                      if (inst) {
                        onClose();
                        await onCargarModelo(inst.path, m.template, m.nombre);
                      } else {
                        onDescargarModelo(m);
                      }
                    }}
                    disabled={bajando || cargando}>
                    <View style={s.geminiItemTitleRow}>
                      {esActivo && <Text style={s.checkIcon}>✓</Text>}
                      <Text style={[s.geminiItemTitle, esActivo && s.geminiItemTitleActive]}>
                        {m.nombre}
                      </Text>
                      <View style={[s.badgeTag, {backgroundColor: m.color + '20'}]}>
                        <Text style={[s.badgeTagText, {color: m.color}]}>{m.badge}</Text>
                      </View>
                    </View>
                    <Text style={s.geminiItemDesc}>{m.desc}</Text>
                    <Text style={s.geminiItemMeta}>💾 {m.peso} · {m.ram} · {m.vel}</Text>

                    {bajando && (
                      <View style={s.downloadProgressWrap}>
                        <View style={s.downloadTrack}>
                          <View style={[s.downloadFill, {width: `${Math.round(progresoDescarga * 100)}%`}]} />
                        </View>
                        <Text style={s.downloadPercentText}>{Math.round(progresoDescarga * 100)}% descargando…</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Acciones laterales */}
                  <View style={s.geminiItemActions}>
                    {cargando ? (
                      <TouchableOpacity style={s.cancelLoadBtn} onPress={onCancelarCarga}>
                        <ActivityIndicator color={colors.accent} size="small" />
                        <Text style={s.cancelLoadText}>Cancelar</Text>
                      </TouchableOpacity>
                    ) : inst ? (
                      <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        {esActivo ? (
                          <Text style={s.activeText}>Activo</Text>
                        ) : (
                          <TouchableOpacity
                            style={s.useBtn}
                            onPress={async () => {
                              onClose();
                              await onCargarModelo(inst.path, m.template, m.nombre);
                            }}>
                            <Text style={s.useBtnText}>Usar</Text>
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          style={s.deleteBtn}
                          onPress={() => onEliminarModelo(inst.path, m.nombre)}>
                          <Text style={s.deleteBtnIcon}>🗑</Text>
                          <Text style={s.deleteBtnText}>Borrar</Text>
                        </TouchableOpacity>
                      </View>
                    ) : !bajando ? (
                      <TouchableOpacity
                        style={s.downloadMiniBtn}
                        onPress={() => onDescargarModelo(m)}>
                        <Text style={s.downloadMiniText}>Descargar</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              );
            })}

            {/* Modelos personalizados */}
            {instalados
              .filter(f => !CURATED_MODELS.some(cm => f.nombre === cm.archivo))
              .map(f => {
                const esActivo = !!store.getLlamaContext() && store.getModelPath() === f.path;
                return (
                  <View key={f.path} style={[s.geminiItem, esActivo && s.geminiItemActive]}>
                    <TouchableOpacity
                      style={{flex: 1}}
                      onPress={async () => {
                        onClose();
                        await onCargarModelo(f.path, 'chatml', f.nombre);
                      }}>
                      <View style={s.geminiItemTitleRow}>
                        {esActivo && <Text style={s.checkIcon}>✓</Text>}
                        <Text style={s.geminiItemTitle}>{f.nombre}</Text>
                      </View>
                      <Text style={s.geminiItemDesc}>{f.size} · Personalizado</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={s.deleteBtn}
                      onPress={() => onEliminarModelo(f.path, f.nombre)}>
                      <Text style={s.deleteBtnIcon}>🗑</Text>
                      <Text style={s.deleteBtnText}>Borrar</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
          </ScrollView>

          <TouchableOpacity
            style={s.moreModelsBtn}
            onPress={() => {
              onClose();
              onNavigateToCatalog();
            }}>
            <Text style={s.moreModelsText}>+ Ver catálogo completo o URL personalizada</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18,
  },
  geminiCard: {
    width: '100%', backgroundColor: colors.bgCard,
    borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border,
    padding: 18, elevation: 12,
  },
  geminiHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  geminiTitle: {fontSize: 18, color: colors.textPrimary, ...fonts.bold},
  geminiClose: {fontSize: 18, color: colors.textMuted, padding: 4},
  geminiSub: {fontSize: 12, color: colors.textSecondary, marginBottom: 12, marginTop: 2},

  reasoningSection: {
    marginBottom: 12,
    backgroundColor: colors.bgInput,
    padding: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionLabel: {
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 1.5,
    ...fonts.semibold,
    marginBottom: 8,
  },
  reasoningChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  reasoningChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.sm,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reasoningChipActive: {
    backgroundColor: colors.accentGlow,
    borderColor: colors.accent,
  },
  reasoningChipText: {
    fontSize: 12,
    color: colors.textSecondary,
    ...fonts.medium,
  },
  reasoningChipTextActive: {
    color: colors.accent,
    ...fonts.bold,
  },
  reasoningConsumoHint: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
    fontStyle: 'italic',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 10,
  },

  geminiItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    marginBottom: 8, backgroundColor: colors.bgInput,
  },
  geminiItemActive: {
    borderColor: colors.accent, backgroundColor: colors.accentGlow,
  },
  geminiItemTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  checkIcon: {color: colors.accent, fontSize: 14, ...fonts.bold},
  geminiItemTitle: {fontSize: 14, color: colors.textPrimary, ...fonts.semibold},
  geminiItemTitleActive: {color: colors.accent},
  geminiItemDesc: {fontSize: 11, color: colors.textSecondary, marginTop: 2},
  geminiItemMeta: {fontSize: 10, color: colors.accent, ...fonts.medium, marginTop: 3},
  geminiItemActions: {paddingLeft: 8},

  badgeTag: {paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.sm},
  badgeTagText: {fontSize: 11, ...fonts.semibold},

  downloadProgressWrap: {marginTop: 6},
  downloadTrack: {height: 3, backgroundColor: colors.border, borderRadius: 2, marginBottom: 3},
  downloadFill: {height: 3, backgroundColor: colors.accent, borderRadius: 2},
  downloadPercentText: {fontSize: 10, color: colors.accent, textAlign: 'right'},

  activeText: {fontSize: 11, color: colors.accent, ...fonts.semibold},
  useBtn: {backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.sm},
  useBtnText: {color: '#fff', fontSize: 12, ...fonts.medium},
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
  cancelLoadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.error,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  cancelLoadText: {fontSize: 11, color: colors.error, ...fonts.semibold},
  downloadMiniBtn: {borderWidth: 1, borderColor: colors.accent, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.sm},
  downloadMiniText: {color: colors.accent, fontSize: 11, ...fonts.medium},

  moreModelsBtn: {
    marginTop: 12, paddingVertical: 10, alignItems: 'center',
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  moreModelsText: {fontSize: 12, color: colors.accent, ...fonts.medium},
});
