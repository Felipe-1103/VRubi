// Lógica de intents portada de router.py y vrubi.py

const INTENTS = {
  buscar_web: ['busca en internet', 'buscar en internet', 'busca en la web', 'investiga', 'busca info'],
  resolver_matematica: ['resuelve', 'calcula', 'cuánto es', 'cuanto es', 'derivada', 'integral', 'ecuación', 'ecuacion'],
  analizar_codigo: ['error en este código', 'error en el codigo', 'que falla', 'bug en', 'corrige este', 'revisa este código'],
};

export function detectarIntent(texto) {
  const t = texto.toLowerCase();
  for (const [intent, kws] of Object.entries(INTENTS)) {
    if (kws.some(k => t.includes(k))) return intent;
  }
  return null;
}

export function construirPromptChatML(systemPrompt, historial, nuevaPregunta) {
  let prompt = `<|im_start|>system\n${systemPrompt}<|im_end|>\n`;
  for (const msg of historial.slice(-6)) {
    const role = msg.role === 'user' ? 'user' : 'assistant';
    prompt += `<|im_start|>${role}\n${msg.text}<|im_end|>\n`;
  }
  prompt += `<|im_start|>user\n${nuevaPregunta}<|im_end|>\n<|im_start|>assistant\n`;
  return prompt;
}

export function construirPromptGemma(systemPrompt, historial, nuevaPregunta) {
  let prompt = `<start_of_turn>user\n${systemPrompt}\n\n`;
  for (const msg of historial.slice(-6)) {
    const role = msg.role === 'user' ? 'user' : 'model';
    prompt += `<start_of_turn>${role}\n${msg.text}<end_of_turn>\n`;
  }
  prompt += `${nuevaPregunta}<end_of_turn>\n<start_of_turn>model\n`;
  return prompt;
}

export function construirPromptLlama3(systemPrompt, historial, nuevaPregunta) {
  let prompt = `<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n${systemPrompt}<|eot_id|>`;
  for (const msg of historial.slice(-6)) {
    const role = msg.role === 'user' ? 'user' : 'assistant';
    prompt += `<|start_header_id|>${role}<|end_header_id|>\n${msg.text}<|eot_id|>`;
  }
  prompt += `<|start_header_id|>user<|end_header_id|>\n${nuevaPregunta}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n`;
  return prompt;
}

export function construirPrompt(template, systemPrompt, historial, pregunta) {
  switch (template) {
    case 'gemma': return construirPromptGemma(systemPrompt, historial, pregunta);
    case 'llama3': return construirPromptLlama3(systemPrompt, historial, pregunta);
    default: return construirPromptChatML(systemPrompt, historial, pregunta);
  }
}

export function stopTokens(template) {
  switch (template) {
    case 'gemma': return ['<end_of_turn>', '<start_of_turn>'];
    case 'llama3': return ['<|eot_id|>', '<|end_of_text|>'];
    default: return ['<|im_end|>', '<|end|>', '</s>'];
  }
}
