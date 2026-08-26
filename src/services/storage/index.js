import AsyncStorage from '@react-native-async-storage/async-storage';

const CONFIG_KEY = 'vrubi_config';
const CHATS_KEY = 'vrubi_chats';

let _llamaContext = null;
let _modelPath = null;
let _modelName = null;

const DEFAULT_CONFIG = {
  systemPrompt: 'Eres Vrubi, un asistente de IA inteligente y conciso. Responde siempre en español de forma directa, sin repetir información ni agregar texto innecesario al finalizar.',
  temperature: 0.7,
  maxTokens: 512,
  contextSize: 2048,
  lastModel: null,
  lastTemplate: 'chatml',
};

export const store = {
  // Contexto llama.rn en memoria
  getLlamaContext: () => _llamaContext,
  setLlamaContext: (ctx) => { _llamaContext = ctx; },
  getModelPath: () => _modelPath,
  setModelPath: (path) => { _modelPath = path; },
  getModelName: () => _modelName,
  setModelName: (name) => { _modelName = name; },

  // Configuración persistida
  getConfig: async () => {
    try {
      const raw = await AsyncStorage.getItem(CONFIG_KEY);
      if (!raw) return {...DEFAULT_CONFIG};
      return {...DEFAULT_CONFIG, ...JSON.parse(raw)};
    } catch {
      return {...DEFAULT_CONFIG};
    }
  },
  saveConfig: async (cfg) => {
    try {
      await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    } catch {}
  },

  // Historial de chats
  getChats: async () => {
    try {
      const raw = await AsyncStorage.getItem(CHATS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },
  saveChat: async (chatId, mensajes) => {
    try {
      const chats = await store.getChats();
      const idx = chats.findIndex(c => c.id === chatId);
      const entry = {
        id: chatId,
        titulo: mensajes.find(m => m.role === 'user')?.text?.slice(0, 40) || 'Chat',
        ts: Date.now(),
        mensajes,
      };
      if (idx >= 0) chats[idx] = entry;
      else chats.unshift(entry);
      await AsyncStorage.setItem(CHATS_KEY, JSON.stringify(chats.slice(0, 30)));
    } catch {}
  },
  deleteChat: async (chatId) => {
    try {
      const chats = await store.getChats();
      await AsyncStorage.setItem(CHATS_KEY, JSON.stringify(chats.filter(c => c.id !== chatId)));
    } catch {}
  },
  clearAllChats: async () => {
    try {
      await AsyncStorage.removeItem(CHATS_KEY);
      if (typeof store.onChatsCleared === 'function') {
        store.onChatsCleared();
      }
    } catch {}
  },
};
