import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  ScrollView,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';
import {store} from '../../../services/storage';
import DeleteChatModal from './DeleteChatModal';

const LOGO = require('../../../assets/logo2.jpg');

export default function SideMenuDrawer({
  visible,
  onClose,
  onNuevoChat,
  onCargarChat,
  onOpenGemsCatalog,
  onOpenSettings,
  chatIdActual,
  gemActiva,
  insets,
}) {
  const [chats, setChats] = useState([]);
  const [chatParaEliminar, setChatParaEliminar] = useState(null);

  useEffect(() => {
    if (visible) {
      cargarHistorial();
    }
  }, [visible]);

  const cargarHistorial = async () => {
    const data = await store.getChats();
    setChats(data);
  };

  const handleConfirmarEliminar = async () => {
    if (chatParaEliminar) {
      await store.deleteChat(chatParaEliminar.id);
      setChatParaEliminar(null);
      await cargarHistorial();
    }
  };

  const formatearFecha = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);
    const ahora = new Date();
    if (d.toDateString() === ahora.toDateString()) return 'Hoy';
    const ayer = new Date(ahora);
    ayer.setDate(ahora.getDate() - 1);
    if (d.toDateString() === ayer.toDateString()) return 'Ayer';
    return `${d.getDate()}/${d.getMonth() + 1}`;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={s.overlay}>
        {/* Fondo oscuro traslúcido para cerrar al presionar afuera */}
        <TouchableOpacity style={s.backdrop} activeOpacity={1} onPress={onClose} />

        {/* Panel Lateral Desplegable (Izquierda a Derecha) */}
        <View style={[s.drawer, {paddingTop: (insets?.top || 20) + 12, paddingBottom: (insets?.bottom || 10) + 12}]}>
          
          {/* 1. SECCIÓN FIJA SUPERIOR */}
          <View style={s.fixedHeader}>
            <View style={s.header}>
              <Image source={LOGO} style={s.logo} />
              <View style={{flex: 1}}>
                <Text style={s.appName}>Vrubi IA</Text>
                <Text style={s.appSub}>Inteligencia Local Privada</Text>
              </View>
            </View>

            {/* Badge de Gem Activa */}
            {gemActiva && (
              <View style={[s.activeGemPill, {borderColor: gemActiva.color + '60'}]}>
                <Text style={s.activeGemIcon}>{gemActiva.icono}</Text>
                <Text style={[s.activeGemName, {color: gemActiva.color}]} numberOfLines={1}>
                  {gemActiva.nombre}
                </Text>
              </View>
            )}

            <View style={s.divider} />

            {/* Acciones Rápidas */}
            <View style={s.quickActions}>
              {/* Nuevo Chat */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  onClose();
                  onNuevoChat();
                }}>
                <View style={[s.itemIconWrap, {backgroundColor: colors.accent + '20'}]}>
                  <Text style={s.itemIcon}>➕</Text>
                </View>
                <View style={{flex: 1}}>
                  <Text style={s.itemTitle}>Nuevo Chat</Text>
                  <Text style={s.itemSub}>Limpia la pantalla e inicia un chat</Text>
                </View>
              </TouchableOpacity>

              {/* Vrubi Gems */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  onClose();
                  onOpenGemsCatalog();
                }}>
                <View style={[s.itemIconWrap, {backgroundColor: '#8B5CF620'}]}>
                  <Text style={s.itemIcon}>💎</Text>
                </View>
                <View style={{flex: 1}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
                    <Text style={s.itemTitle}>Vrubi Gems</Text>
                    <View style={s.newBadge}>
                      <Text style={s.newBadgeText}>NUEVO</Text>
                    </View>
                  </View>
                  <Text style={s.itemSub}>Asistentes y plugins de IA</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={s.divider} />
          </View>

          {/* 2. SECCIÓN CENTRAL SCROLLABLE: HISTORIAL DE CHATS */}
          <View style={s.scrollContainer}>
            <View style={s.sectionTitleRow}>
              <Text style={s.sectionTitle}>HISTORIAL RECIENTE</Text>
              {chats.length > 0 && <Text style={s.sectionHint}>Mantén presionado</Text>}
            </View>
            
            <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
              {chats.length === 0 ? (
                <View style={s.emptyState}>
                  <Text style={s.emptyIcon}>💬</Text>
                  <Text style={s.emptyText}>No hay chats guardados aún</Text>
                </View>
              ) : (
                chats.map(chat => {
                  const isSelected = chatIdActual === chat.id;
                  return (
                    <TouchableOpacity
                      key={chat.id}
                      style={[s.chatRow, isSelected && s.chatRowActive]}
                      onPress={() => {
                        onClose();
                        onCargarChat(chat);
                      }}
                      onLongPress={() => setChatParaEliminar(chat)}
                      activeOpacity={0.7}>
                      <Text style={s.chatIcon}>💬</Text>
                      <View style={{flex: 1}}>
                        <Text style={[s.chatTitle, isSelected && s.chatTitleActive]} numberOfLines={1}>
                          {chat.titulo || 'Chat guardado'}
                        </Text>
                        <Text style={s.chatDate}>{formatearFecha(chat.ts)} · {chat.mensajes?.length || 0} msgs</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>

          {/* 3. SECCIÓN FIJA INFERIOR: CONFIGURACIÓN (SIEMPRE PEGADO ABAJO) */}
          <View style={s.fixedFooter}>
            <View style={s.divider} />
            <TouchableOpacity
              style={s.settingsItem}
              onPress={() => {
                onClose();
                onOpenSettings();
              }}>
              <Text style={s.settingsIcon}>⚙️</Text>
              <Text style={s.settingsText}>Configuración del Sistema</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>

      {/* Modal Emergente de Confirmación de Eliminación por Presión Prolongada */}
      <DeleteChatModal
        visible={!!chatParaEliminar}
        chatTitulo={chatParaEliminar?.titulo}
        onCancelar={() => setChatParaEliminar(null)}
        onConfirmar={handleConfirmarEliminar}
      />
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  drawer: {
    width: '78%',
    maxWidth: 310,
    height: '100%',
    backgroundColor: colors.bgCard,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: 14,
    elevation: 16,
    flexDirection: 'column',
  },
  fixedHeader: {
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  appName: {
    fontSize: 16,
    color: colors.textPrimary,
    ...fonts.bold,
  },
  appSub: {
    fontSize: 11,
    color: colors.textMuted,
  },
  activeGemPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 6,
  },
  activeGemIcon: {
    fontSize: 14,
  },
  activeGemName: {
    fontSize: 12,
    ...fonts.semibold,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  quickActions: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.bgInput,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
  },
  itemIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIcon: {
    fontSize: 16,
  },
  itemTitle: {
    fontSize: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  itemSub: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
  newBadge: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radius.xs,
  },
  newBadgeText: {
    fontSize: 8,
    color: '#fff',
    ...fonts.bold,
  },

  // Sección central de historial (Scrollable)
  scrollContainer: {
    flex: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  sectionTitle: {
    fontSize: 11,
    color: colors.textMuted,
    ...fonts.bold,
    letterSpacing: 0.6,
  },
  sectionHint: {
    fontSize: 9,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  scrollContent: {
    gap: 6,
    paddingBottom: 8,
  },
  emptyState: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyIcon: {
    fontSize: 24,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: radius.md,
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chatRowActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  chatIcon: {
    fontSize: 14,
  },
  chatTitle: {
    fontSize: 12,
    color: colors.textPrimary,
    ...fonts.medium,
  },
  chatTitleActive: {
    color: colors.accent,
    ...fonts.bold,
  },
  chatDate: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },

  // Sección fija inferior
  fixedFooter: {
    marginTop: 'auto',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  settingsIcon: {
    fontSize: 18,
  },
  settingsText: {
    fontSize: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
});
