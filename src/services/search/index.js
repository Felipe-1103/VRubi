/**
 * Servicio de Búsqueda Web en Tiempo Real (RAG) para Vrubi
 * Utiliza DuckDuckGo API / SearXNG sin necesidad de API Key para obtener
 * información fresca en tiempo real y sintetizarla con el modelo local.
 */

export const searchService = {
  // Detectar si la pregunta del usuario requiere búsqueda web
  necesitaBusquedaWeb: (texto) => {
    const t = texto.toLowerCase();
    const patrones = [
      /noticia/i, /hoy/i, /actual/i, /precio/i, /clima/i, /resultado/i,
      /dólar/i, /euro/i, /campeón/i, /quién es/i, /dónde está/i, /cuándo/i,
      /buscar en internet/i, /google/i, /web/i, /último/i, /2026/i, /2025/i,
    ];
    return patrones.some(p => p.test(t));
  },

  // Realizar búsqueda en DuckDuckGo API (Gratuito, Rápido y sin API key)
  buscarWeb: async (query) => {
    try {
      const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });
      const html = await response.text();

      // Extraer snippets de resultados en texto plano
      const matches = [...html.matchAll(/<a class="result__snippet[^>]*>(.*?)<\/a>/g)];
      const resultados = matches
        .slice(0, 4)
        .map(m => m[1].replace(/<[^>]+>/g, '').trim())
        .filter(t => t.length > 10);

      if (resultados.length === 0) return null;
      return resultados.join('\n- ');
    } catch {
      return null;
    }
  },
};
