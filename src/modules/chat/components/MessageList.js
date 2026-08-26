import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Keyboard,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';

const LOGO = require('../../../assets/logo2.jpg');

const SUGERENCIAS = [
  'Explícame qué es la fotosíntesis',
  'Escribe un poema breve sobre el mar',
  'Crea una función en Python para ordenar una lista',
  '¿Cuáles son los planetas del sistema solar?',
];

export default function MessageList({
  mensajes,
  renderItem,
  listRef,
  scrollFin,
  onSelectSugerencia,
}) {
  // 1. Pantalla de Bienvenida Estilo Gemini / ChatGPT (Desaparece al enviar el primer mensaje)
  if (mensajes.length === 0) {
    return (
      <ScrollView
        contentContainerStyle={styles.bienvenidaScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.bienvenidaContent}>
          <Image source={LOGO} style={styles.bienvenidaLogo} />
          <Text style={styles.bienvenidaTitulo}>Hola, soy Vrubi</Text>
          <Text style={styles.bienvenidaSub}>
            Tu IA local. Sin internet. Sin nubes.{'\n'}Todo corre en tu dispositivo.
          </Text>
          <View style={styles.sugerencias}>
            {SUGERENCIAS.map(s => (
              <TouchableOpacity
                key={s}
                style={styles.sugerencia}
                onPress={() => {
                  Keyboard.dismiss();
                  onSelectSugerencia(s);
                }}>
                <Text style={styles.sugerenciaText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  }

  // 2. Flujo de Mensajes Activo
  return (
    <FlatList
      ref={listRef}
      data={mensajes}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.lista}
      onContentSizeChange={scrollFin}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="none"
    />
  );
}

const styles = StyleSheet.create({
  lista: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 14,
  },
  bienvenidaScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  bienvenidaContent: {
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  bienvenidaLogo: {
    width: 68,
    height: 68,
    borderRadius: 18,
    marginBottom: 16,
  },
  bienvenidaTitulo: {
    fontSize: 22,
    color: colors.textPrimary,
    ...fonts.bold,
    marginBottom: 6,
  },
  bienvenidaSub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 24,
  },
  sugerencias: {
    width: '100%',
    gap: 8,
  },
  sugerencia: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
  },
  sugerenciaText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});
