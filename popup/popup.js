/**
 * Kerigma_WA - Script do Popup e Dashboard Dual (popup.js)
 * Licença Apache 2.0 - 100% Client-Side
 */

// --- INSTANCIAÇÃO NATIVA DO INDEXEDDB PARA O DASHBOARD ---
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("KerigmaWADB", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains("scheduled")) {
        db.createObjectStore("scheduled", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("history")) {
        db.createObjectStore("history", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("tags")) {
        db.createObjectStore("tags", { keyPath: "id" });
      }
    };
  });
}

// --- OPERAÇÕES DA TABELA "scheduled" (AGENDAMENTOS) ---
async function saveScheduledMessage(message) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readwrite");
    const store = transaction.objectStore("scheduled");
    const request = store.put(message);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

async function getScheduledMessages() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readonly");
    const store = transaction.objectStore("scheduled");
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function deleteScheduledMessage(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readwrite");
    const store = transaction.objectStore("scheduled");
    const request = store.delete(id);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// --- OPERAÇÕES DA TABELA "tags" (ETIQUETAS) ---
async function saveTag(tag) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readwrite");
    const store = transaction.objectStore("tags");
    const request = store.put(tag);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

async function getTags() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readonly");
    const store = transaction.objectStore("tags");
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function deleteTag(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readwrite");
    const store = transaction.objectStore("tags");
    const request = store.delete(id);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// --- OPERAÇÕES DA TABELA "history" (HISTÓRICO) ---
async function getHistory() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("history", "readonly");
    const store = transaction.objectStore("history");
    const request = store.getAll();
    request.onsuccess = () => {
      const sorted = (request.result || []).sort((a, b) => new Date(b.horarioEnvio) - new Date(a.horarioEnvio));
      resolve(sorted);
    };
    request.onerror = () => reject(request.error);
  });
}

// --- GARANTE ETIQUETAS PADRÃO ---
async function checkDefaultTags() {
  const list = await getTags();
  if (!list || list.length === 0) {
    const defaults = [
      { id: "tag_aviso", nome: "Aviso", cor: "#2563eb" },
      { id: "tag_urgente", nome: "Urgente", cor: "#ef4444" },
      { id: "tag_cobranca", nome: "Cobrança", cor: "#f59e0b" }
    ];
    for (const tag of defaults) {
      await saveTag(tag);
    }
  }
}

// --- DIRECIONAMENTO DE CARREGAMENTO (POPUP VS DASHBOARD) ---
document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const isDashboard = urlParams.get('view') === 'dashboard' || window.innerWidth > 500;
  
  if (isDashboard) {
    document.getElementById("popup-view").style.display = "none";
    document.getElementById("dashboard-view").style.display = "block";
    document.body.style.width = "100%";
    initDashboard();
  } else {
    document.getElementById("popup-view").style.display = "block";
    document.getElementById("dashboard-view").style.display = "none";
    initPopup();
  }
});

// --- INICIALIZAÇÃO COMO POPUP COMPACTO ---
function initPopup() {
  const btnFullScreen = document.getElementById("btn-full-screen");
  if (btnFullScreen) {
    btnFullScreen.addEventListener("click", () => {
      chrome.tabs.create({ url: chrome.runtime.getURL("popup/popup.html?view=dashboard") });
    });
  }

  const btnOpenWA = document.getElementById("btn-open-wa");
  if (btnOpenWA) {
    btnOpenWA.addEventListener("click", () => {
      chrome.tabs.create({ url: "https://web.whatsapp.com" });
    });
  }

  updateStats();
  setInterval(updateStats, 4000);
}

// --- INICIALIZAÇÃO COMO DASHBOARD TELA CHEIA ---
function initDashboard() {
  const btnDashOpenWA = document.getElementById("btn-dash-open-wa");
  if (btnDashOpenWA) {
    btnDashOpenWA.addEventListener("click", () => {
      chrome.tabs.create({ url: "https://web.whatsapp.com" });
    });
  }

  // Seletor visual de contatos
  const recipientInput = document.getElementById("dash-recipient");
  const selectorContainer = document.getElementById("scraped-selector-container");
  
  if (recipientInput && selectorContainer) {
    recipientInput.addEventListener("focus", () => {
      selectorContainer.style.display = "block";
      loadScrapedContacts();
    });
    
    // Fecha o seletor se clicar fora
    document.addEventListener("click", (e) => {
      if (!recipientInput.contains(e.target) && !selectorContainer.contains(e.target)) {
        selectorContainer.style.display = "none";
      }
    });
    
    // Filtro em tempo real
    recipientInput.addEventListener("input", () => {
      const query = recipientInput.value.toLowerCase();
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(["scrapedContacts"], (result) => {
          const contacts = result.scrapedContacts || [];
          const filtered = contacts.filter(c => c.nome.toLowerCase().includes(query));
          renderScrapedContactsSelector(filtered);
        });
      }
    });
  }

  // Formulário de Agendamento
  const formSchedule = document.getElementById("form-schedule");
  if (formSchedule) {
    formSchedule.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const recipient = document.getElementById("dash-recipient").value.trim();
      const message = document.getElementById("dash-message").value.trim();
      const timeVal = document.getElementById("dash-time").value;
      const tagId = document.getElementById("dash-tag").value;
      
      if (!recipient || !message || !timeVal) {
        alert("Preencha todos os campos obrigatórios!");
        return;
      }
      
      const initials = recipient.substring(0, 2).toUpperCase();
      const randomColors = ["bg-emerald-600", "bg-blue-600", "bg-amber-600", "bg-purple-600", "bg-red-600"];
      const avatarColor = randomColors[Math.floor(Math.random() * randomColors.length)];
      
      const newMessage = {
        id: "msg_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        destinatario: recipient,
        mensagem: message,
        horario: new Date(timeVal).toISOString(),
        tagId: tagId || null,
        avatarInitials: initials,
        avatarColor: avatarColor,
        status: "pending"
      };
      
      try {
        await saveScheduledMessage(newMessage);
        formSchedule.reset();
        
        renderDashboardData();
        updateStats();
        
        // Dispara uma notificação para o background processar imediatamente
        if (typeof chrome !== "undefined" && chrome.runtime) {
          chrome.runtime.sendMessage({ action: "HEARTBEAT" });
        }
        
        alert("Mensagem programada localmente! Se o WhatsApp Web estiver aberto, ela será disparada no horário.");
      } catch (err) {
        console.error(err);
        alert("Erro ao gravar agendamento no banco de dados local.");
      }
    });
  }

  // Formulário de Etiquetas
  const formTag = document.getElementById("form-tag");
  if (formTag) {
    formTag.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("tag-name").value.trim();
      const color = document.getElementById("tag-color").value;
      
      if (!name) return;
      
      const newTag = {
        id: "tag_" + Date.now(),
        nome: name,
        cor: color
      };
      
      await saveTag(newTag);
      document.getElementById("tag-name").value = "";
      renderDashboardData();
    });
  }

  renderDashboardData();
  setInterval(renderDashboardData, 4000);
}

// --- ATUALIZA ESTATÍSTICAS DO MINI-POPUP ---
function updateStats() {
  const request = indexedDB.open("KerigmaWADB", 1);
  request.onsuccess = (event) => {
    const db = event.target.result;
    try {
      const transactionSched = db.transaction("scheduled", "readonly");
      const storeSched = transactionSched.objectStore("scheduled");
      const countSched = storeSched.count();
      countSched.onsuccess = () => {
        const el = document.getElementById("stat-scheduled");
        if (el) el.textContent = countSched.result;
      };
      
      const transactionHist = db.transaction("history", "readonly");
      const storeHist = transactionHist.objectStore("history");
      const countHist = storeHist.count();
      countHist.onsuccess = () => {
        const el = document.getElementById("stat-sent");
        if (el) el.textContent = countHist.result;
      };
    } catch (e) {
      console.warn("Tabelas não criadas.");
    }
  };
}

// --- ATUALIZA DADOS DO PAINEL EM TELA CHEIA ---
async function renderDashboardData() {
  await checkDefaultTags();
  
  const scheduled = await getScheduledMessages();
  const history = await getHistory();
  const tagsList = await getTags();
  
  // 1. Dropdown do Formulário
  const tagSelect = document.getElementById("dash-tag");
  if (tagSelect) {
    tagSelect.innerHTML = '<option value="">Sem etiqueta</option>';
    tagsList.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.nome;
      tagSelect.appendChild(opt);
    });
  }
  
  // 2. Lista de Etiquetas
  const tagListContainer = document.getElementById("tag-list-container");
  if (tagListContainer) {
    if (tagsList.length === 0) {
      tagListContainer.innerHTML = '<div class="empty-state">Nenhuma etiqueta.</div>';
    } else {
      tagListContainer.innerHTML = "";
      tagsList.forEach(t => {
        const item = document.createElement("div");
        item.className = "tag-item";
        item.innerHTML = '<div>' +
          '  <span class="tag-dot" style="background-color: ' + t.cor + '"></span>' +
          '  <span style="color:#ffffff; font-weight:500;">' + t.nome + '</span>' +
          '</div>' +
          '<button class="btn-delete" data-id="' + t.id + '" style="padding: 2px 6px;">Excluir</button>';
        item.querySelector(".btn-delete").addEventListener("click", async () => {
          await deleteTag(t.id);
          renderDashboardData();
        });
        tagListContainer.appendChild(item);
      });
    }
  }
  
  // 3. Calendário da Fila Local
  const queueContainer = document.getElementById("queue-container");
  const queueCountEl = document.getElementById("dash-queue-count");
  if (queueCountEl) queueCountEl.textContent = scheduled.length + ' pendentes';
  
  if (queueContainer) {
    if (scheduled.length === 0) {
      queueContainer.innerHTML = '<div class="empty-state">Nenhum disparo agendado na fila local.</div>';
    } else {
      queueContainer.innerHTML = "";
      scheduled.forEach(msg => {
        const associatedTag = tagsList.find(t => t.id === msg.tagId);
        const tagBadgeHtml = associatedTag 
          ? '<span class="tag-badge" style="background-color: ' + associatedTag.cor + '">' + associatedTag.nome + '</span>' 
          : "";
        
        const dateStr = new Date(msg.horario).toLocaleString();
        const row = document.createElement("div");
        row.className = "table-row";
        row.innerHTML = '<div class="row-main">' +
          '  <div class="avatar-circle">' + (msg.avatarInitials || msg.destinatario.substring(0,2).toUpperCase()) + '</div>' +
          '  <div class="row-info">' +
          '    <h4>' + msg.destinatario + ' ' + tagBadgeHtml + '</h4>' +
          '    <p>"' + msg.mensagem + '"</p>' +
          '  </div>' +
          '</div>' +
          '<div class="row-right">' +
          '  <div class="row-time">Agendado:<br><strong>' + dateStr + '</strong></div>' +
          '  <button class="btn-delete" data-id="' + msg.id + '">' +
          '    <svg style="width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2;" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' +
          '  </button>' +
          '</div>';
        row.querySelector(".btn-delete").addEventListener("click", async () => {
          if (confirm("Cancelar este disparo agendado?")) {
            await deleteScheduledMessage(msg.id);
            renderDashboardData();
            updateStats();
          }
        });
        queueContainer.appendChild(row);
      });
    }
  }
  
  // 4. Histórico de Envios
  const historyContainer = document.getElementById("history-container");
  const historyCountEl = document.getElementById("dash-history-count");
  if (historyCountEl) historyCountEl.textContent = history.length + ' enviados';
  
  if (historyContainer) {
    if (history.length === 0) {
      historyContainer.innerHTML = '<div class="empty-state">Nenhum envio registrado no histórico local.</div>';
    } else {
      historyContainer.innerHTML = "";
      history.forEach(item => {
        const dateStr = new Date(item.horarioEnvio).toLocaleString();
        const row = document.createElement("div");
        row.className = "table-row";
        row.style.borderLeft = "4px solid #10b981";
        row.innerHTML = '<div class="row-main">' +
          '  <div class="avatar-circle" style="background-color: #1e293b; color: #10b981;">✔</div>' +
          '  <div class="row-info">' +
          '    <h4>' + item.destinatario + '</h4>' +
          '    <p>"' + item.mensagem + '"</p>' +
          '  </div>' +
          '</div>' +
          '<div class="row-right">' +
          '  <div class="row-time" style="color: #10b981;">Disparado em:<br><strong>' + dateStr + '</strong></div>' +
          '  <span style="font-size: 10px; font-family: monospace; color: #94a3b8; background-color: #1e293b; padding: 2px 5px; border-radius: 4px;">+' + item.delayAplicado + 's delay</span>' +
          '</div>';
        historyContainer.appendChild(row);
      });
    }
  }
}

// --- CARREGA CONTATOS RASPADOS DO WHATSAPP WEB ---
function loadScrapedContacts() {
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(["scrapedContacts"], (result) => {
      const contacts = result.scrapedContacts || [];
      renderScrapedContactsSelector(contacts);
    });
  } else {
    renderScrapedContactsSelector([
      { nome: "Grupo de Comunicação Kerigma_WA", tipo: "grupo" },
      { nome: "+55 11 99999-9999", tipo: "contato" },
      { nome: "Avisos Gerais", tipo: "grupo" }
    ]);
  }
}

function renderScrapedContactsSelector(contacts) {
  const container = document.getElementById("scraped-selector-container");
  if (!container) return;
  
  if (contacts.length === 0) {
    container.innerHTML = '<div style="padding:10px; font-size:11px; color:#64748b; text-align:center;">Abra o WhatsApp Web com a extensão instalada para coletar seus contatos de forma automatizada e ética...</div>';
    return;
  }
  
  container.innerHTML = "";
  contacts.forEach(contact => {
    const option = document.createElement("div");
    option.className = "scraped-option";
    option.innerHTML = '<span>' + contact.nome + '</span>' +
      ' <span class="scraped-type ' + contact.tipo + '">' + (contact.tipo === "grupo" ? "Grupo" : "Contato") + '</span>';
    option.addEventListener("click", () => {
      document.getElementById("dash-recipient").value = contact.nome;
      container.style.display = "none";
    });
    container.appendChild(option);
  });
}
