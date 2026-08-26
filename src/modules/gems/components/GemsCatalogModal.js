import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';
import {DEFAULT_GEMS} from '../data/defaultGems';
import {gemsService} from '../services/gems.service';
import CreateGemModal from './CreateGemModal';

export default function GemsCatalogModal({
  visible,
  onClose,
  gemActiva,
  onSeleccionarGem,
  insets,
}) {
  const [customGems, setCustomGems] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Cargar Gems personalizadas al abrir el modal
  useEffect(() => {
    if (visible) {
      cargarCustomGems();
    }
  }, [visible]);

  const cargarCustomGems = async () => {
    const data = await gemsService.getCustomGems();
    setCustomGems(data);
  };

  const handleGemCreada = async (novaData) => {
    const creada = await gemsService.guardarCustomGem(novaData);
    if (creada) {
      await cargarCustomGems();
      onSeleccionarGem(creada);
    }
  };

  const handleEliminarCustomGem = async (gemId) => {
    await gemsService.eliminarCustomGem(gemId);
    if (gemActiva?.id === gemId) {
      onSeleccionarGem(null);
    }
    await cargarCustomGems();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <SafeAreaView style={[s.container, {paddingTop: insets?.top || 20}]}>
        {/* Cabecera del Catálogo */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <Text style={s.headerTitle}>💎 Vrubi Gems</Text>
            <Text style={s.headerSub}>Asistentes y plugins de IA a tu medida</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={s.closeBtn}>
            <Text style={s.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de Gems */}
        <ScrollView contentContainerStyle={s.listContent} showsVerticalScrollIndicator={false}>
          {/* Opción Vrubi Estándar */}
          <TouchableOpacity
            style={[s.gemCard, !gemActiva && s.gemCardActive]}
            onPress={() => {
              onSeleccionarGem(null);
              onClose();
            }}>
            <View style={s.gemRow}>
              <View style={[s.gemIconWrap, {backgroundColor: colors.accent + '20'}]}>
                <Text style={s.gemIcon}>🤖</Text>
              </View>
              <View style={{flex: 1}}>
                <View style={s.gemTitleRow}>
                  <Text style={[s.gemTitle, !gemActiva && s.gemTitleActive]}>
                    Vrubi Estándar
                  </Text>
                  {!gemActiva && <Text style={s.activeBadge}>✓ Activo</Text>}
                </View>
                <Text style={s.gemDesc}>Asistente general para preguntas libres, resumen y chat conversacional.</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Botón Destacado: Crear mi propia Gem */}
          <TouchableOpacity
            style={s.createCardBtn}
            onPress={() => setShowCreateModal(true)}
            activeOpacity={0.8}>
            <Text style={s.createCardIcon}>✨</Text>
            <View style={{flex: 1}}>
              <Text style={s.createCardTitle}>Crear mi propia Gem</Text>
              <Text style={s.createCardSub}>Personaliza tu asistente con nombre, ícono, instrucciones y reglas</Text>
            </View>
            <Text style={s.createCardArrow}>＋</Text>
          </TouchableOpacity>

          {/* Sección: Mis Gems Creadas */}
          {customGems.length > 0 && (
            <>
              <Text style={s.sectionHeader}>Mis Gems Creadas</Text>
              {customGems.map(gem => {
                const isSelected = gemActiva?.id === gem.id;
                return (
                  <TouchableOpacity
                    key={gem.id}
                    style={[s.gemCard, isSelected && s.gemCardActive]}
                    onPress={() => {
                      onSeleccionarGem(gem);
                      onClose();
                    }}>
                    <View style={s.gemRow}>
                      <View style={[s.gemIconWrap, {backgroundColor: gem.color + '25'}]}>
                        <Text style={s.gemIcon}>{gem.icono}</Text>
                      </View>
                      <View style={{flex: 1}}>
                        <View style={s.gemTitleRow}>
                          <Text style={[s.gemTitle, isSelected && s.gemTitleActive]}>
                            {gem.nombre}
                          </Text>
                          <View style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
                            <View style={[s.badgeTag, {backgroundColor: gem.color + '20'}]}>
                              <Text style={[s.badgeText, {color: gem.color}]}>Tu Gem</Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => handleEliminarCustomGem(gem.id)}
                              style={s.deleteBtn}>
                              <Text style={s.deleteIcon}>🗑</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                        <Text style={s.gemDesc}>{gem.descripcion}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </>
          )}

          {/* Sección: Gems Especializadas de Fábrica */}
          <Text style={s.sectionHeader}>Gems Especializadas</Text>
          {DEFAULT_GEMS.map(gem => {
            const isSelected = gemActiva?.id === gem.id;
            return (
              <TouchableOpacity
                key={gem.id}
                style={[s.gemCard, isSelected && s.gemCardActive]}
                onPress={() => {
                  onSeleccionarGem(gem);
                  onClose();
                }}>
                <View style={s.gemRow}>
                  <View style={[s.gemIconWrap, {backgroundColor: gem.color + '20'}]}>
                    <Text style={s.gemIcon}>{gem.icono}</Text>
                  </View>
                  <View style={{flex: 1}}>
                    <View style={s.gemTitleRow}>
                      <Text style={[s.gemTitle, isSelected && s.gemTitleActive]}>
                        {gem.nombre}
                      </Text>
                      <View style={[s.badgeTag, {backgroundColor: gem.color + '20'}]}>
                        <Text style={[s.badgeText, {color: gem.color}]}>{gem.badge}</Text>
                      </View>
                    </View>
                    <Text style={s.gemDesc}>{gem.descripcion}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Modal Formulario Creador de Gems */}
        <CreateGemModal
          visible={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onGemCreada={handleGemCreada}
          insets={insets}
        />
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    color: colors.textPrimary,
    ...fonts.bold,
  },
  headerSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    color: colors.textMuted,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  createCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.accentGlow,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.xl,
    padding: 16,
    marginVertical: 4,
  },
  createCardIcon: {
    fontSize: 24,
  },
  createCardTitle: {
    fontSize: 15,
    color: colors.accent,
    ...fonts.bold,
  },
  createCardSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  createCardArrow: {
    fontSize: 20,
    color: colors.accent,
    ...fonts.bold,
  },
  sectionHeader: {
    fontSize: 13,
    color: colors.textMuted,
    ...fonts.semibold,
    marginTop: 8,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  gemCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  gemCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  gemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  gemIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gemIcon: {
    fontSize: 24,
  },
  gemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  gemTitle: {
    fontSize: 15,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  gemTitleActive: {
    color: colors.accent,
  },
  activeBadge: {
    fontSize: 11,
    color: colors.accent,
    ...fonts.bold,
  },
  badgeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontSize: 10,
    ...fonts.bold,
  },
  deleteBtn: {
    padding: 4,
  },
  deleteIcon: {
    fontSize: 14,
    color: colors.error,
  },
  gemDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
});
