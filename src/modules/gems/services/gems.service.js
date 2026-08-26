import AsyncStorage from '@react-native-async-storage/async-storage';

const CUSTOM_GEMS_KEY = '@vrubi_custom_gems';

export const gemsService = {
  // Obtener la lista de Gems personalizadas creadas por el usuario
  getCustomGems: async () => {
    try {
      const raw = await AsyncStorage.getItem(CUSTOM_GEMS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  // Guardar una nueva Gem personalizada
  guardarCustomGem: async (gemData) => {
    try {
      const actuales = await gemsService.getCustomGems();
      const nuevaGem = {
        id: 'custom_gem_' + Date.now(),
        nombre: gemData.nombre.trim(),
        icono: gemData.icono || '🤖',
        color: gemData.color || '#8B5CF6',
        badge: 'Personalizada',
        descripcion: gemData.descripcion.trim() || 'Gem creada a medida por el usuario.',
        systemPrompt: gemData.systemPrompt.trim(),
        webSearchDefault: !!gemData.webSearchDefault,
        esCustom: true,
        fechaCreacion: Date.now(),
      };
      const actualizadas = [nuevaGem, ...actuales];
      await AsyncStorage.setItem(CUSTOM_GEMS_KEY, JSON.stringify(actualizadas));
      return nuevaGem;
    } catch (e) {
      console.error('Error al guardar Gem:', e);
      return null;
    }
  },

  // Eliminar una Gem personalizada por ID
  eliminarCustomGem: async (gemId) => {
    try {
      const actuales = await gemsService.getCustomGems();
      const filtradas = actuales.filter(g => g.id !== gemId);
      await AsyncStorage.setItem(CUSTOM_GEMS_KEY, JSON.stringify(filtradas));
      return true;
    } catch {
      return false;
    }
  },
};
