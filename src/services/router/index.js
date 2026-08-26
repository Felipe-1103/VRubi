export function detectarIntent(texto) {
  const t = texto.toLowerCase();
  if (/(\d+\s*[\+\-\*\/\^]\s*\d+|calcula|resuelve|cuanto es|matemátic|ecuación)/.test(t)) {
    return 'resolver_matematica';
  }
  if (/(código|función|script|python|javascript|java|bug|error|refactor|algoritmo)/.test(t)) {
    return 'analizar_codigo';
  }
  return 'general';
}

export function construirPrompt(template, systemPrompt, historial, textoActual) {
  // Fecha y hora exacta fijada en la zona horaria de Perú (America/Lima UTC-5)
  const ahoraPeru = new Date();
  const fechaPeru = ahoraPeru.toLocaleDateString('es-PE', {
    timeZone: 'America/Lima',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const horaPeru = ahoraPeru.toLocaleTimeString('es-PE', {
    timeZone: 'America/Lima',
    hour: '2-digit',
    minute: '2-digit',
  });

  const sysInstruccion = `${systemPrompt}\nFecha y hora actual (Perú): ${fechaPeru}, ${horaPeru}.\nResponde de manera precisa, coherente y directa a la última consulta del usuario, diferenciando claramente entre diferentes entidades o equipos deportivos sin mezclar su información.`;

  // Limitar el historial a los últimos 6 mensajes válidos para evitar desbordar o contaminar el contexto
  const histReciente = historial
    .filter(m => m.text && m.text.trim().length > 0 && !m.loading)
    .slice(-6);

  switch (template) {
    case 'chatml': {
      let out = `<|im_start|>system\n${sysInstruccion}<|im_end|>\n`;
      for (const m of histReciente) {
        out += `<|im_start|>${m.role}\n${m.text}<|im_end|>\n`;
      }
      out += `<|im_start|>user\n${textoActual}<|im_end|>\n<|im_start|>assistant\n`;
      return out;
    }
    case 'gemma': {
      let out = `<start_of_turn>user\n${sysInstruccion}\n\n`;
      for (const m of histReciente) {
        if (m.role === 'user') out += `${m.text}<end_of_turn>\n`;
        else out += `<start_of_turn>model\n${m.text}<end_of_turn>\n`;
      }
      out += `${textoActual}<end_of_turn>\n<start_of_turn>model\n`;
      return out;
    }
    case 'llama3': {
      let out = `<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n\n${sysInstruccion}<|eot_id|>`;
      for (const m of histReciente) {
        out += `<|start_header_id|>${m.role}<|end_header_id|>\n\n${m.text}<|eot_id|>`;
      }
      out += `<|start_header_id|>user<|end_header_id|>\n\n${textoActual}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n\n`;
      return out;
    }
    default:
      return `${sysInstruccion}\n\nUsuario: ${textoActual}\nAsistente:`;
  }
}

export function stopTokens(template) {
  switch (template) {
    case 'chatml':
      return ['<|im_end|>', '<|im_start|>', '\n<|im_start|>', '\nUsuario:', '\nUser:', 'User:'];
    case 'gemma':
      return ['<end_of_turn>', '<start_of_turn>', '\n<start_of_turn>', '\nUser:'];
    case 'llama3':
      return ['<|eot_id|>', '<|eom_id|>', '<|start_header_id|>', '\n<|start_header_id|>'];
    default:
      return ['\nUsuario:', '\nUser:', '<|im_end|>'];
  }
}
