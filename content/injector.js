/**
 * Kerigma_WA - Content Script (Injetor DOM + Scraper Automático)
 * Licença Apache 2.0 - 100% Client-Side
 * Injetado exclusivamente em web.whatsapp.com
 */

console.log("[Kerigma_WA] Content script carregado no WhatsApp Web e pronto para receber comandos.");

// Notifica o background imediatamente que o WhatsApp Web foi aberto
// Isso processa mensagens retroativas instantaneamente assim que ele abre o navegador!
chrome.runtime.sendMessage({ action: "WHATSAPP_WEB_READY" }, (response) => {
  // Ignora erros se o Service Worker não puder responder de imediato
  const err = chrome.runtime.lastError;
});

// Escuta os comandos do Background Service Worker
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "SEND_MESSAGE") {
    console.log(`[Kerigma_WA] Comando de disparo recebido para: ${request.destinatario}`);
    
    try {
      injectAndSendAsync(request.destinatario, request.texto, (result) => {
        sendResponse({ success: result });
      });
    } catch (error) {
      console.error("[Kerigma_WA] Erro catastrófico ao injetar mensagem:", error);
      sendResponse({ success: false, error: error.message });
    }
  }
  return true; // Mantém canal aberto para resposta assíncrona
});

/**
 * Função de injeção cirúrgica de texto e disparo no WhatsApp Web (Assíncrona para garantir abertura de chat)
 */
function injectAndSendAsync(destinatario, text, callback) {
  // 1. Tenta localizar o chat correto na barra lateral se ele não estiver atualmente ativo
  const activeChatHeader = document.querySelector('#main header span[dir="auto"][title]');
  const currentActiveChatName = activeChatHeader ? activeChatHeader.getAttribute('title') : null;
  
  const proceed = () => {
    // Localiza a caixa de texto ativa no WhatsApp Web
    const inputSelectors = [
      'div[contenteditable="true"][data-tab="10"]', // Seletor padrão mais recente
      'div[contenteditable="true"]',               // Fallback universal de caixa editável
      'footer div[role="textbox"]',                // Fallback de acessibilidade do rodapé
      '#main .copyable-area [contenteditable="true"]'
    ];
    
    let chatInput = null;
    for (const selector of inputSelectors) {
      chatInput = document.querySelector(selector);
      if (chatInput) break;
    }
    
    if (!chatInput) {
      console.error("[Kerigma_WA] Erro: Não foi possível localizar a caixa de entrada de texto.");
      callback(false);
      return;
    }
    
    // Foca na caixa de entrada
    chatInput.focus();
    
    // Injeta o texto simulando eventos reais de escrita para burlar detecções heurísticas
    document.execCommand('insertText', false, text);
    
    // Dispara eventos auxiliares de input para garantir que o React interno reconheça o texto
    const inputEvent = new Event('input', { bubbles: true });
    chatInput.dispatchEvent(inputEvent);
    
    console.log("[Kerigma_WA] Texto injetado com sucesso na caixa ativa.");
    
    // Aguarda breves milissegundos para o DOM atualizar e exibe botão de envio
    setTimeout(() => {
      const sendButtonSelectors = [
        'button span[data-icon="send"]',              // Ícone dentro do botão
        'span[data-icon="send"]',                     // Elemento direto do ícone
        'footer button[aria-label="Enviar"]',          // Botão via etiqueta ARIA (Português)
        'footer button[aria-label="Send"]',            // Botão via etiqueta ARIA (Inglês)
        'button[type="submit"]'                        // Fallback genérico
      ];
      
      let sendButton = null;
      for (const selector of sendButtonSelectors) {
        const element = document.querySelector(selector);
        if (element) {
          sendButton = element.tagName === 'BUTTON' ? element : element.closest('button');
          if (sendButton) break;
        }
      }
      
      if (!sendButton) {
        console.error("[Kerigma_WA] Erro: Texto injetado, mas botão de envio não foi localizado.");
        callback(false);
        return;
      }
      
      // Dispara o clique no botão de envio
      sendButton.click();
      console.log("[Kerigma_WA] Botão de envio acionado com sucesso!");
      callback(true);
      
    }, 250);
  };

  // Se o destinatário não for o chat ativo no momento, clica na barra lateral para abrir
  if (!currentActiveChatName || currentActiveChatName.toLowerCase() !== destinatario.toLowerCase()) {
    console.log(`[Kerigma_WA] Buscando "${destinatario}" na barra lateral...`);
    const sidebarContacts = document.querySelectorAll('span[dir="auto"][title]');
    let foundAndClicked = false;
    for (const el of sidebarContacts) {
      if (el.getAttribute('title').toLowerCase() === destinatario.toLowerCase()) {
        const row = el.closest('[role="listitem"]') || el.closest('div[style*="translateY"]');
        if (row) {
          row.click();
          foundAndClicked = true;
          console.log(`[Kerigma_WA] Chat de "${destinatario}" aberto via clique.`);
          break;
        }
      }
    }
    
    if (foundAndClicked) {
      // Aguarda 1.5 segundos para o chat ser renderizado completamente antes de digitar
      setTimeout(proceed, 1500);
    } else {
      console.warn(`[Kerigma_WA] Destinatário "${destinatario}" não visível na barra lateral. Injetando no chat atual.`);
      proceed();
    }
  } else {
    proceed();
  }
}

/**
 * Raspa de forma automática e ética a lista lateral de chats ativos no WhatsApp Web
 */
function scrapeWhatsAppChats() {
  const titles = document.querySelectorAll('span[dir="auto"][title]');
  const contacts = [];
  const seen = new Set();

  titles.forEach(el => {
    const nome = el.getAttribute('title');
    if (!nome || nome === "WhatsApp" || nome === "Status" || nome === "Canais" || seen.has(nome)) {
      return;
    }
    if (nome.length > 60) {
      return;
    }

    seen.add(nome);

    let tipo = 'contato';
    const cell = el.closest('[role="listitem"]');
    if (cell) {
      const hasGroupIcon = cell.querySelector('[data-icon="default-group"]') || 
                           cell.querySelector('[data-icon="community"]') || 
                           cell.querySelector('[data-testid="default-group"]');
      if (hasGroupIcon) {
        tipo = 'grupo';
      }
    }

    contacts.push({ nome, tipo });
  });

  if (contacts.length > 0) {
    chrome.runtime.sendMessage({
      action: "SYNC_SCRAPED_CONTACTS",
      contacts: contacts
    });
  }
}

// Inicia varredura automática a cada 4 segundos
// Se o WhatsApp Web estiver aberto, raspa os contatos abertos na tela e alimenta o painel
setInterval(scrapeWhatsAppChats, 4000);

// Heartbeat a cada 15 segundos para manter o Service Worker acordado e focado no envio
setInterval(() => {
  chrome.runtime.sendMessage({ action: "HEARTBEAT" }, (response) => {
    // Silencia qualquer erro decorrente do background em repouso temporário
    const err = chrome.runtime.lastError;
  });
}, 15000);
