/**
 * Kerigma_WA - Background Script (Service Worker - Manifest V3)
 * Licença Apache 2.0 - 100% Client-Side
 */

import { getScheduledMessages, saveToHistory, deleteScheduledMessage } from "../utils/storage.js";

// Controle em memória para evitar que a mesma mensagem seja disparada em duplicidade
// por batimentos simultâneos de alarmes, heartbeats ou abertura de aba.
const activeSendingIds = new Set();

// Inicializa alarmes no Chrome
chrome.runtime.onInstalled.addListener(() => {
  console.log("Kerigma_WA instalado. Inicializando alarmes periódicos...");
  // Alarme de verificação de backup (minuto a minuto)
  chrome.alarms.create("checkScheduledMessages", { periodInMinutes: 1 });
  
  // Executa verificação de recuperação imediatamente
  recoverAndProcessActiveQueue();
});

// Listener que escuta quando o computador inicia ou o Chrome abre
chrome.runtime.onStartup.addListener(() => {
  console.log("Chrome inicializado. Executando varredura de recuperação...");
  recoverAndProcessActiveQueue();
});

// Responde ao Alarme
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "checkScheduledMessages") {
    recoverAndProcessActiveQueue();
  }
});

// Escuta mensagens recebidas (como a raspagem de contatos e gatilhos de reatividade)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "SYNC_SCRAPED_CONTACTS") {
    chrome.storage.local.get(["scrapedContacts"], (result) => {
      const existing = result.scrapedContacts || [];
      const contactMap = new Map();
      
      existing.forEach(c => contactMap.set(c.nome.toLowerCase(), c));
      request.contacts.forEach(c => contactMap.set(c.nome.toLowerCase(), c));
      
      const merged = Array.from(contactMap.values());
      chrome.storage.local.set({ scrapedContacts: merged }, () => {
        console.log(`[Kerigma_WA] Sincronizados ${merged.length} contatos.`);
      });
    });
    sendResponse({ success: true });
  } else if (request.action === "WHATSAPP_WEB_READY" || request.action === "HEARTBEAT") {
    console.log(`[Kerigma_WA] Sinal "${request.action}" recebido da aba do WhatsApp. Processando fila ativamente.`);
    recoverAndProcessActiveQueue();
    sendResponse({ success: true });
  }
  return true;
});

/**
 * REGRA DE NEGÓCIO: Processamento de Fila Ativa e Recuperação Pós-Offline
 * Varre o IndexedDB, localiza mensagens que estão pendentes e cujo horário já chegou ou passou,
 * ordena-as cronologicamente e faz o envio sequencial e seguro com delays anti-banimento.
 */
async function recoverAndProcessActiveQueue() {
  try {
    const messages = await getScheduledMessages();
    const now = new Date();
    
    // Procura mensagens cujo horário de envio já passou ou é o momento atual e que ainda não estão sendo enviadas
    const dueMessages = messages.filter(msg => {
      if (msg.status !== "pending" && msg.status !== "sending") return false;
      const isTimePassed = new Date(msg.horario) <= now;
      const isNotAlreadyActive = !activeSendingIds.has(msg.id);
      return isTimePassed && isNotAlreadyActive;
    });

    if (dueMessages.length > 0) {
      console.log(`[Kerigma_WA] Fila de disparos detectou ${dueMessages.length} mensagens prontas/atrasadas.`);
      
      // Ordena de forma cronológica (mais antiga primeiro) para preservar a sequência dos envios retroativos
      dueMessages.sort((a, b) => new Date(a.horario).getTime() - new Date(b.horario).getTime());
      
      for (const msg of dueMessages) {
        activeSendingIds.add(msg.id);
        await dispatchMessageSafely(msg);
        activeSendingIds.delete(msg.id);
      }
    }
  } catch (error) {
    console.error("[Kerigma_WA] Erro ao processar fila ativa:", error);
  }
}

/**
 * Função de Disparo com REGRA DE NEGÓCIO ANTI-BAN:
 * - Calcula um atraso randômico entre 5 e 11 segundos.
 * - Aguarda o atraso de segurança.
 * - Localiza a aba ativa do WhatsApp Web.
 * - Envia o comando de injeção via Message Passing.
 */
function dispatchMessageSafely(msg) {
  return new Promise((resolve) => {
    // ANTI-BAN: Intervalo aleatório entre 5 e 11 segundos
    const minDelay = 5;
    const maxDelay = 11;
    const randomDelaySeconds = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
    
    console.log(`[Kerigma_WA] Preparando envio para ${msg.destinatario}. Aguardando delay de segurança: ${randomDelaySeconds}s...`);
    
    setTimeout(async () => {
      // Encontra a aba do WhatsApp Web ativa
      const tabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
      
      if (tabs.length === 0) {
        console.error("[Kerigma_WA] WhatsApp Web não está aberto. Abortando envio de:", msg.destinatario);
        resolve(false);
        return;
      }
      
      // Envia para a primeira aba encontrada do WhatsApp Web
      const targetTabId = tabs[0].id;
      
      chrome.tabs.sendMessage(targetTabId, {
        action: "SEND_MESSAGE",
        destinatario: msg.destinatario,
        texto: msg.mensagem
      }, async (response) => {
        if (chrome.runtime.lastError) {
          console.error("[Kerigma_WA] Erro ao comunicar com a aba do WhatsApp:", chrome.runtime.lastError.message);
          resolve(false);
          return;
        }
        
        if (response && response.success) {
          console.log(`[Kerigma_WA] Mensagem entregue ao injetor para ${msg.destinatario}.`);
          
          // Move do agendado para o histórico local
          await saveToHistory({
            id: msg.id,
            destinatario: msg.destinatario,
            mensagem: msg.mensagem,
            horarioEnvio: new Date().toISOString(),
            delayAplicado: randomDelaySeconds,
            status: "success"
          });
          
          // Exclui da fila de pendentes
          await deleteScheduledMessage(msg.id);
        } else {
          console.error("[Kerigma_WA] Injetor reportou falha ao simular envio.");
        }
        resolve(true);
      });
      
    }, randomDelaySeconds * 1000);
  });
}
