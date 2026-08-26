import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Switch,
  SafeAreaView,
  Alert,
} from 'react-native';
import {colors, fonts, radius} from '../../../theme';

const EMOJIS = ['🤖', '👨‍💻', '⚡', '🎨', '🚀', '📚', '✍️', '🧠', '🔬', '🔮', '💡', '🎓', '⚖️', '🩺', '💼'];
const COLORES = ['#8B5CF6', '#3B82F6', '#10B981', '#EC4899', '#F59E0B', '#EF4444'];

export default function CreateGemModal({
  visible,
  onClose,
  onGemCreada,
  insets,
}) {
  const [nombre, setNombre] = useState('');
  const [icono, setIcono] = useState('🤖');
  const [color, setColor] = useState('#8B5CF6');
  const [descripcion, setDescripcion] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [webSearchDefault, setWebSearchDefault] = useState(false);

  const handleCrear = () => {
    if (!nombre.trim()) {
      Alert.alert('Nombre requerido', 'Por favor ingresa un nombre para tu Gem.');
      return;
    }
    if (!systemPrompt.trim()) {
      Alert.alert('Instrucciones requeridas', 'Por favor define las instrucciones / prompt del sistema de tu Gem.');
      return;
    }

    onGemCreada({
      nombre,
      icono,
      color,
      descripcion,
      systemPrompt,
      webSearchDefault,
    });

    // Resetear formulario
    setNombre('');
    setIcono('🤖');
    setColor('#8B5CF6');
    setDescripcion('');
    setSystemPrompt('');
    setWebSearchDefault(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <SafeAreaView style={[s.container, {paddingTop: insets?.top || 20}]}>
        {/* Cabecera del Creador */}
        <View style={s.header}>
          <TouchableOpacity onPress={onClose} style={s.cancelBtn}>
            <Text style={s.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Crear mi Gem</Text>
          <TouchableOpacity onPress={handleCrear} style={s.saveBtn}>
            <Text style={s.saveText}>Guardar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.formContent} showsVerticalScrollIndicator={false}>
          {/* Vista Previa de la Gem */}
          <View style={s.previewCard}>
            <View style={[s.previewIconWrap, {backgroundColor: color + '25'}]}>
              <Text style={s.previewIcon}>{icono}</Text>
            </View>
            <View style={{flex: 1}}>
              <Text style={s.previewTitle}>{nombre || 'Nombre de tu Gem'}</Text>
              <Text style={s.previewDesc}>
                {descripcion || 'Escribe una breve descripción de lo que hace tu asistente.'}
              </Text>
            </View>
          </View>

          {/* Campo 1: Nombre */}
          <View style={s.fieldGroup}>
            <Text style={s.label}>Nombre de la Gem *</Text>
            <TextInput
              style={s.input}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej. Tutor de Inglés, Generador de Memes..."
              placeholderTextColor={colors.textMuted}
              maxLength={40}
            />
          </View>

          {/* Campo 2: Selector de Emoji / Ícono */}
          <View style={s.fieldGroup}>
            <Text style={s.label}>Elige un Ícono</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.emojiRow}>
              {EMOJIS.map(item => (
                <TouchableOpacity
                  key={item}
                  style={[s.emojiBtn, icono === item && s.emojiBtnActive]}
                  onPress={() => setIcono(item)}>
                  <Text style={s.emojiText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Campo 3: Color Distintivo */}
          <View style={s.fieldGroup}>
            <Text style={s.label}>Color Temático</Text>
            <View style={s.colorRow}>
              {COLORES.map(item => (
                <TouchableOpacity
                  key={item}
                  style={[s.colorCircle, {backgroundColor: item}, color === item && s.colorCircleActive]}
                  onPress={() => setColor(item)}
                />
              ))}
            </View>
          </View>

          {/* Campo 4: Descripción */}
          <View style={s.fieldGroup}>
            <Text style={s.label}>Descripción Breve</Text>
            <TextInput
              style={s.input}
              value={descripcion}
              onChangeText={setDescripcion}
              placeholder="Ej. Ayuda a practicar conversaciones en inglés corregiendo errores."
              placeholderTextColor={colors.textMuted}
              maxLength={120}
            />
          </View>

          {/* Campo 5: Prompt del Sistema / Instrucciones */}
          <View style={s.fieldGroup}>
            <Text style={s.label}>Instrucciones del Sistema (Prompt) *</Text>
            <Text style={s.subLabel}>
              Define cómo debe comportarse la IA, su tono, su rol y qué reglas seguir.
            </Text>
            <TextInput
              style={[s.input, s.textArea]}
              value={systemPrompt}
              onChangeText={setSystemPrompt}
              placeholder="Ej. Eres un profesor de inglés paciente. Responde en inglés simple y corrige amablemente mis errores gramaticales en español al final."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Campo 6: Búsqueda Web Automática */}
          <View style={s.switchRow}>
            <View style={{flex: 1}}>
              <Text style={s.switchTitle}>🌐 Búsqueda Web Automática</Text>
              <Text style={s.switchSub}>
                Busca en internet en tiempo real antes de responder cuando esta Gem esté activa.
              </Text>
            </View>
            <Switch
              value={webSearchDefault}
              onValueChange={setWebSearchDefault}
              trackColor={{false: colors.border, true: colors.accent}}
              thumbColor="#fff"
            />
          </View>
        </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 17,
    color: colors.textPrimary,
    ...fonts.bold,
  },
  cancelBtn: {
    padding: 6,
  },
  cancelText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.md,
  },
  saveText: {
    fontSize: 14,
    color: '#fff',
    ...fonts.bold,
  },
  formContent: {
    padding: 16,
    gap: 16,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 4,
  },
  previewIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIcon: {
    fontSize: 22,
  },
  previewTitle: {
    fontSize: 15,
    color: colors.textPrimary,
    ...fonts.bold,
  },
  previewDesc: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  subLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  input: {
    backgroundColor: colors.bgInput,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
  },
  textArea: {
    minHeight: 110,
    paddingTop: 12,
  },
  emojiRow: {
    gap: 8,
    paddingVertical: 4,
  },
  emojiBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentGlow,
  },
  emojiText: {
    fontSize: 20,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 4,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  colorCircleActive: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginTop: 6,
  },
  switchTitle: {
    fontSize: 13,
    color: colors.textPrimary,
    ...fonts.semibold,
  },
  switchSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    paddingRight: 10,
  },
});
