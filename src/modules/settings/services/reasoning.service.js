import {store} from '../../../services/storage';

export const REASONING_MODES = [
  {
    id: 'rapido',
    nombre: '⚡ Rápido',
    name: '⚡ Rápido',
    description: 'Respuestas breves y al grano. Consumo mínimo de RAM.',
    subtitulo: 'Respuestas breves y al grano',
    consumo: 'Bajo consumo de RAM y procesador · Súper veloz',
    temperature: 0.2,
    top_p: 0.85,
    maxTokens: 256,
    contextSize: 2048,
    badge: 'Veloz',
    color: '#10B981',
  },
  {
    id: 'normal',
    nombre: '🧠 Normal',
    name: '🧠 Normal (Recomendado)',
    description: 'Asistencia precisa, coherente y respuestas equilibradas.',
    subtitulo: 'Asistencia precisa, coherente y equilibrada',
    consumo: 'Consumo estándar de memoria · Recomendado',
    temperature: 0.35,
    top_p: 0.9,
    maxTokens: 512,
    contextSize: 2048,
    badge: 'Recomendado',
    color: '#3B82F6',
  },
  {
    id: 'extendido',
    nombre: '🔬 Razonamiento Extendido',
    name: '🔬 Razonamiento Extendido',
    description: 'Análisis profundo y solución de problemas paso a paso.',
    subtitulo: 'Análisis profundo y solución paso a paso',
    consumo: 'Mayor consumo de RAM y procesamiento de CPU',
    temperature: 0.5,
    top_p: 0.92,
    maxTokens: 1024,
    contextSize: 4096,
    badge: 'Profundo',
    color: '#8B5CF6',
  },
  {
    id: 'maximo',
    nombre: '🚀 Creativo / Máximo',
    name: '🚀 Creativo / Máximo',
    description: 'Explicaciones extensas, ideas creativas y desarrollo largo.',
    subtitulo: 'Explicaciones extensas y desarrollo largo',
    consumo: 'Alto consumo de RAM y procesador · Respuestas largas',
    temperature: 0.7,
    top_p: 0.95,
    maxTokens: 2048,
    contextSize: 4096,
    badge: 'Extenso',
    color: '#EC4899',
  },
];

export function getModoActual(cfg) {
  if (!cfg) return REASONING_MODES[1]; // Default Normal
  return (
    REASONING_MODES.find(
      m =>
        m.temperature === cfg.temperature &&
        m.maxTokens === cfg.maxTokens &&
        m.contextSize === cfg.contextSize,
    ) || REASONING_MODES[1]
  );
}

const reasoningService = {
  getAvailableModes: () => REASONING_MODES,
  getMode: async () => {
    const cfg = await store.getConfig();
    const actual = getModoActual(cfg);
    return actual.id;
  },
  setMode: async (modeId) => {
    const target = REASONING_MODES.find(m => m.id === modeId) || REASONING_MODES[1];
    const cfg = await store.getConfig();
    await store.saveConfig({
      ...cfg,
      temperature: target.temperature,
      maxTokens: target.maxTokens,
      contextSize: target.contextSize,
    });
  },
};

export default reasoningService;
