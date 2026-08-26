import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, TextInput, TouchableOpacity, Keyboard, Platform} from 'react-native';
import {colors, fonts, radius} from '../../../theme';

export default function ChatInput({
  input,
  setInput,
  generando,
  busquedaWebActiva,
  onToggleBusquedaWeb,
  onEnviar,
  onParar,
  insets,
}) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const bottomPadding = keyboardVisible ? 15 : Math.max(insets.bottom, 12);

  return (
    <View style={[styles.inputWrap, {paddingBottom: bottomPadding}]}>
      {/* Menú Emergente Hacia Arriba (Pop-up Menu) */}
      {showMenu && (
        <View style={styles.popUpMenu}>
          <TouchableOpacity
            style={[styles.menuItem, busquedaWebActiva && styles.menuItemActive]}
            onPress={() => {
              onToggleBusquedaWeb();
              setShowMenu(false);
            }}>
            <Text style={styles.menuItemIcon}>🌐</Text>
            <View style={{flex: 1}}>
              <Text style={styles.menuItemTitle}>Búsqueda en la Web</Text>
              <Text style={styles.menuItemSub}>Obtén datos actualizados en tiempo real</Text>
            </View>
            <Text style={[styles.menuItemBadge, busquedaWebActiva && styles.menuItemBadgeActive]}>
              {busquedaWebActiva ? '🟢 Activo' : '⚪ Inactivo'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Indicador de Búsqueda Web Activa */}
      {busquedaWebActiva && (
        <View style={styles.webActiveTag}>
          <Text style={styles.webActiveTagText}>🌐 Búsqueda Web Activa</Text>
          <TouchableOpacity onPress={onToggleBusquedaWeb} style={{paddingLeft: 6}}>
            <Text style={styles.webActiveClose}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Input Row */}
      <View style={styles.inputRow}>
        {/* Botón + de Acciones */}
        <TouchableOpacity
          style={[styles.plusBtn, (showMenu || busquedaWebActiva) && styles.plusBtnActive]}
          onPress={() => setShowMenu(prev => !prev)}
          activeOpacity={0.7}>
          <Text style={[styles.plusIcon, (showMenu || busquedaWebActiva) && styles.plusIconActive]}>
            {showMenu ? '✕' : '+'}
          </Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Escribe algo…"
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={2000}
        />

        {generando ? (
          <TouchableOpacity style={styles.stopBtn} onPress={onParar}>
            <Text style={styles.stopIcon}>■</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && styles.sendBtnOff]}
            onPress={() => {
              setShowMenu(false);
              onEnviar();
            }}
            disabled={!input.trim()}>
            <Text style={styles.sendIcon}>▲</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.disclaimer}>Vrubi corre localmente · Nada sale de tu dispositivo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: {
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
    position: 'relative',
  },
  popUpMenu: {
    position: 'absolute',
    bottom: '100%',
    left: 14,
    right: 14,
    marginBottom: 8,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
    elevation: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuItemActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  menuItemIcon: {
    fontSize: 18,
  },
  menuItemTitle: {
    fontSize: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  menuItemSub: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
  menuItemBadge: {
    fontSize: 11,
    color: colors.textMuted,
    ...fonts.medium,
  },
  menuItemBadgeActive: {
    color: colors.accent,
    ...fonts.bold,
  },
  webActiveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.accentGlow,
    borderWidth: 1,
    borderColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginBottom: 6,
  },
  webActiveTagText: {
    fontSize: 11,
    color: colors.accent,
    ...fonts.semibold,
  },
  webActiveClose: {
    fontSize: 11,
    color: colors.accent,
    ...fonts.bold,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: colors.bgInput,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  plusBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  plusBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  plusIcon: {
    fontSize: 16,
    color: colors.textSecondary,
    ...fonts.semibold,
  },
  plusIconActive: {
    color: colors.accent,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    maxHeight: 120,
    paddingVertical: 4,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  sendBtnOff: {
    backgroundColor: colors.accentDim,
  },
  sendIcon: {
    fontSize: 12,
    color: '#fff',
  },
  stopBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  stopIcon: {
    fontSize: 12,
    color: '#fff',
  },
  disclaimer: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'center',
    paddingTop: 6,
  },
});
