import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Clock, 
  History, 
  Tag, 
  Send, 
  Terminal, 
  Settings, 
  FileCode, 
  Play, 
  RotateCcw, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Copy, 
  ExternalLink,
  Laptop,
  Check,
  Smartphone,
  MessageSquare,
  HelpCircle,
  AlertCircle,
  User,
  Users
} from "lucide-react";

// interface Definitions
interface ContactItem {
  nome: string;
  tipo: 'grupo' | 'contato';
  avatarColor: string;
  avatarInitials: string;
}

const SIMULATED_CONTACTS: ContactItem[] = [
  { nome: "festa caipira", tipo: "grupo", avatarColor: "bg-emerald-600", avatarInitials: "FC" },
  { nome: "INTERNET RAPIDA EM PR...", tipo: "grupo", avatarColor: "bg-blue-600", avatarInitials: "IR" },
  { nome: "Eu Mesmo (você)", tipo: "contato", avatarColor: "bg-teal-600", avatarInitials: "EM" },
  { nome: "Tatiana Sbardelotto Mulher Do ...", tipo: "contato", avatarColor: "bg-indigo-600", avatarInitials: "TS" },
  { nome: "Equipe ES - ASRS", tipo: "grupo", avatarColor: "bg-purple-600", avatarInitials: "EE" },
  { nome: "Pastor Thiago Machado lasd R...", tipo: "contato", avatarColor: "bg-orange-600", avatarInitials: "PT" },
  { nome: "Comissão IASD 2026 🙏", tipo: "grupo", avatarColor: "bg-pink-600", avatarInitials: "CI" }
];

interface ScheduledMessage {
  id: string;
  destinatario: string;
  mensagem: string;
  horario: string; // ISO String
  tagId: string;
  status: 'pending' | 'sending' | 'sent' | 'missed';
  avatarColor: string;
  avatarInitials: string;
}

interface HistoryItem {
  id: string;
  destinatario: string;
  mensagem: string;
  horarioEnvio: string;
  delayAplicado: number;
  status: 'success' | 'failed';
  avatarColor: string;
  avatarInitials: string;
}

interface CustomTag {
  id: string;
  nome: string;
  cor: string; // Tailwind class
}

export default function App() {
  // Tabs: 'simulator' | 'commands' | 'code' | 'guide'
  const [activeTab, setActiveTab] = useState<'simulator' | 'commands' | 'code' | 'guide'>('simulator');
  
  // Extension Files for Code Tab
  const [activeFileTab, setActiveFileTab] = useState<'manifest' | 'storage' | 'background' | 'injector' | 'popupHTML' | 'popupJS'>('manifest');

  // Copied alert state
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // --- SIMULATOR STATE ---
  const [tags, setTags] = useState<CustomTag[]>([
    { id: "1", nome: "Clientes VIP", cor: "bg-blue-600 border-blue-500" },
    { id: "2", nome: "Cobrança", cor: "bg-red-600 border-red-500" },
    { id: "3", nome: "Suporte", cor: "bg-emerald-600 border-emerald-500" },
    { id: "4", nome: "Lembretes", cor: "bg-amber-600 border-amber-500" }
  ]);

  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>([
    {
      id: "msg-1",
      destinatario: "Ana Clara (Suporte)",
      mensagem: "Olá Ana! Conforme combinado, aqui está o link do seu suporte semanal: https://zoom.us/j/123",
      horario: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes from now
      tagId: "3",
      status: "pending",
      avatarColor: "bg-[#128C7E]",
      avatarInitials: "AC"
    },
    {
      id: "msg-2",
      destinatario: "Roberto Vendas",
      mensagem: "Bom dia Roberto! Segue o catálogo atualizado dos produtos da Kerigma.",
      horario: new Date(Date.now() + 45 * 60 * 1000).toISOString(), // 45 minutes from now
      tagId: "1",
      status: "pending",
      avatarColor: "bg-[#075E54]",
      avatarInitials: "RV"
    }
  ]);

  const [history, setHistory] = useState<HistoryItem[]>([
    {
      id: "hist-1",
      destinatario: "Carlos Eduardo",
      mensagem: "Olá Carlos! Seu agendamento para segunda-feira foi confirmado com sucesso.",
      horarioEnvio: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      delayAplicado: 8,
      status: "success",
      avatarColor: "bg-purple-600",
      avatarInitials: "CE"
    },
    {
      id: "hist-2",
      destinatario: "Juliana Souza",
      mensagem: "Lembrete: Sua fatura vence amanhã. Utilize o PIX ou boleto anexo.",
      horarioEnvio: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
      delayAplicado: 11,
      status: "success",
      avatarColor: "bg-pink-600",
      avatarInitials: "JS"
    }
  ]);

  // Form states
  const [formDestinatario, setFormDestinatario] = useState("");
  const [formMensagem, setFormMensagem] = useState("");
  const [formHorario, setFormHorario] = useState("");
  const [formTag, setFormTag] = useState("1");
  const [isAutocompleteOpen, setIsAutocompleteOpen] = useState(false);

  // Tag Form state
  const [formTagName, setFormTagName] = useState("");
  const [formTagColor, setFormTagColor] = useState("bg-blue-600");

  // Active Sending Process State
  const [isSendingActive, setIsSendingActive] = useState(false);
  const [currentSendingMessage, setCurrentSendingMessage] = useState<ScheduledMessage | null>(null);
  const [sendingCountdown, setSendingCountdown] = useState<number | null>(null);
  const [sendingLogs, setSendingLogs] = useState<string[]>([]);

  // Simulation controls
  const [showToast, setShowToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => {
      setShowToast(null);
    }, 4000);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Create scheduled message
  const handleAddMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDestinatario || !formMensagem || !formHorario) {
      triggerToast("Preencha todos os campos para agendar a mensagem.");
      return;
    }

    const matchedContact = SIMULATED_CONTACTS.find(c => c.nome.toLowerCase() === formDestinatario.toLowerCase());

    const initials = matchedContact 
      ? matchedContact.avatarInitials 
      : formDestinatario
          .split(" ")
          .map(n => n[0])
          .join("")
          .substring(0, 2)
          .toUpperCase() || "WA";

    const colors = ["bg-red-600", "bg-orange-600", "bg-amber-600", "bg-emerald-600", "bg-teal-600", "bg-blue-600", "bg-indigo-600", "bg-violet-600", "bg-pink-600"];
    const randomColor = matchedContact ? matchedContact.avatarColor : colors[Math.floor(Math.random() * colors.length)];

    const newMessage: ScheduledMessage = {
      id: "msg-" + Date.now(),
      destinatario: formDestinatario,
      mensagem: formMensagem,
      horario: new Date(formHorario).toISOString(),
      tagId: formTag,
      status: "pending",
      avatarColor: randomColor,
      avatarInitials: initials
    };

    setScheduledMessages(prev => [...prev, newMessage].sort((a, b) => new Date(a.horario).getTime() - new Date(b.horario).getTime()));
    
    // Clear form
    setFormDestinatario("");
    setFormMensagem("");
    setFormHorario("");
    
    triggerToast("Mensagem agendada com sucesso!");
  };

  // Re-schedule from history
  const handleReschedule = (item: HistoryItem) => {
    setFormDestinatario(item.destinatario);
    setFormMensagem(item.mensagem);
    
    // Set default time to 15 minutes from now in local timezone
    const now = new Date();
    now.setMinutes(now.getMinutes() + 15);
    
    // Format to yyyy-MM-ddThh:mm for datetime-local input
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    setFormHorario(`${year}-${month}-${day}T${hours}:${minutes}`);
    
    // scroll to form
    const formElement = document.getElementById("agendar-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
    triggerToast("Dados do histórico copiados para o formulário de agendamento.");
  };

  // Delete message
  const handleDeleteMessage = (id: string) => {
    setScheduledMessages(prev => prev.filter(m => m.id !== id));
    triggerToast("Agendamento excluído.");
  };

  // Create Tag
  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTagName) return;
    
    const newTag: CustomTag = {
      id: "tag-" + Date.now(),
      nome: formTagName,
      cor: formTagColor + " border-opacity-40 border-white"
    };

    setTags(prev => [...prev, newTag]);
    setFormTagName("");
    triggerToast(`Etiqueta "${formTagName}" criada!`);
  };

  // Delete Tag
  const handleDeleteTag = (id: string) => {
    setTags(prev => prev.filter(t => t.id !== id));
    triggerToast("Etiqueta removida.");
  };

  // SIMULATOR: Computer was Off (Creates past-due messages for recovery test)
  const handleSimulateComputerOff = () => {
    const pastTime1 = new Date(Date.now() - 3 * 3600 * 1000).toISOString(); // 3 hours ago
    const pastTime2 = new Date(Date.now() - 1 * 3600 * 1000).toISOString(); // 1 hour ago

    const pastMsg1: ScheduledMessage = {
      id: "missed-1",
      destinatario: "Felipe Mendes (Vendas)",
      mensagem: "[ATRASADA] Olá Felipe! Me perdoe o atraso, meu computador estava desconectado. Aqui estão os dados solicitados.",
      horario: pastTime1,
      tagId: "1",
      status: "pending",
      avatarColor: "bg-indigo-600",
      avatarInitials: "FM"
    };

    const pastMsg2: ScheduledMessage = {
      id: "missed-2",
      destinatario: "Gerente Operacional",
      mensagem: "[ATRASADA] Relatório operacional consolidado. Desculpe o envio fora do horário padrão.",
      horario: pastTime2,
      tagId: "4",
      status: "pending",
      avatarColor: "bg-red-600",
      avatarInitials: "GO"
    };

    setScheduledMessages(prev => [...prev, pastMsg1, pastMsg2].sort((a, b) => new Date(a.horario).getTime() - new Date(b.horario).getTime()));
    triggerToast("2 Mensagens Agendadas no PASSADO foram criadas! Inicie o ciclo do background para testar o mecanismo de recuperação.");
  };

  // SIMULATOR: Trigger background process
  const handleStartBackgroundEngine = () => {
    if (isSendingActive) return;
    
    setIsSendingActive(true);
    setSendingLogs(["[SISTEMA] Motor Kerigma_WA inicializado.", "[SISTEMA] Varrendo IndexedDB local à procura de mensagens..."]);

    setTimeout(() => {
      // Step 1: Scan for past-due or pending messages
      const now = new Date();
      
      const allPending = scheduledMessages.filter(m => m.status === 'pending');
      if (allPending.length === 0) {
        setSendingLogs(prev => [...prev, "[RECONHECIMENTO] Nenhuma mensagem pendente encontrada no IndexedDB.", "[SISTEMA] Motor em modo de espera (Alarme ativo)."]);
        setIsSendingActive(false);
        return;
      }

      // Check for past-due (offline) messages
      const pastDue = allPending.filter(m => new Date(m.horario) < now);
      const regularPending = allPending.filter(m => new Date(m.horario) >= now);

      let logQueue = [...sendingLogs];
      if (pastDue.length > 0) {
        setSendingLogs(prev => [
          ...prev, 
          `[RECUPERAÇÃO] Alerta! Encontradas ${pastDue.length} mensagens com horário expirado (PC estava desligado).`,
          `[RECUPERAÇÃO] Reintroduzindo mensagens prioritárias no início da fila de disparos!`
        ]);
      } else {
        setSendingLogs(prev => [...prev, `[SISTEMA] Encontradas ${regularPending.length} mensagens programadas para o futuro.`]);
      }

      // We will now simulate sending the first available message in the queue (prioritizing past-due)
      const nextMessage = pastDue.length > 0 ? pastDue[0] : regularPending[0];
      
      // Let's execute the sending sequence
      executeSendingSequence(nextMessage);

    }, 1500);
  };

  // Execute random delay send sequence (5 to 11s)
  const executeSendingSequence = (msg: ScheduledMessage) => {
    setCurrentSendingMessage(msg);
    
    // Generate anti-ban delay (5 to 11 seconds)
    const randomDelay = Math.floor(Math.random() * 7) + 5; // 5 to 11 seconds
    
    setSendingLogs(prev => [
      ...prev,
      `----------------------------------------`,
      `[FILA] Próximo destinatário: ${msg.destinatario}`,
      `[ANTI-BAN] Aplicando atraso aleatório de segurança para evitar bloqueio.`,
      `[ANTI-BAN] Delay calculado: ${randomDelay} segundos.`
    ]);

    setSendingCountdown(randomDelay);

    let currentCountdown = randomDelay;
    const interval = setInterval(() => {
      currentCountdown -= 1;
      setSendingCountdown(currentCountdown);
      
      setSendingLogs(prev => {
        const copy = [...prev];
        // replace or add a countdown log
        return [...copy, `[AGUARDANDO] Disparando em ${currentCountdown}s...`];
      });

      if (currentCountdown <= 0) {
        clearInterval(interval);
        setSendingCountdown(null);
        
        // Simulating the Injector logic
        setSendingLogs(prev => [
          ...prev,
          `[CONTENT SCRIPT] Injetando no WhatsApp Web ativo...`,
          `[DOM] Localizada caixa de mensagem div[contenteditable="true"]`,
          `[DOM] Inserindo texto: "${msg.mensagem.substring(0, 35)}..."`,
          `[DOM] Disparando evento de Input e Focus.`,
          `[DOM] Simulando clique físico no botão de envio (span[data-icon="send"]).`,
          `[SUCESSO] Mensagem enviada via WhatsApp Web!`
        ]);

        // Move from scheduled to history
        setScheduledMessages(prev => prev.filter(m => m.id !== msg.id));
        
        const newHistoryItem: HistoryItem = {
          id: "hist-" + Date.now(),
          destinatario: msg.destinatario,
          mensagem: msg.mensagem,
          horarioEnvio: new Date().toISOString(),
          delayAplicado: randomDelay,
          status: "success",
          avatarColor: msg.avatarColor,
          avatarInitials: msg.avatarInitials
        };

        setHistory(prev => [newHistoryItem, ...prev]);
        setCurrentSendingMessage(null);
        setIsSendingActive(false);
        triggerToast("Mensagem disparada com sucesso pelo simulador!");
      }
    }, 1000);
  };

  // Monitoramento Automático de Mensagens Agendadas (Simulador do Alarme da Extensão no Navegador)
  useEffect(() => {
    const timer = setInterval(() => {
      if (isSendingActive) return;

      const now = new Date();
      // Procura se existe alguma mensagem pendente cujo horário já chegou ou passou
      const hasDueMessage = scheduledMessages.some(
        msg => msg.status === "pending" && new Date(msg.horario) <= now
      );

      if (hasDueMessage) {
        handleStartBackgroundEngine();
      }
    }, 2000); // Varredura a cada 2 segundos no simulador para máxima reatividade

    return () => clearInterval(timer);
  }, [scheduledMessages, isSendingActive]);

  // --- CODES STATIC CONTENT ---
  const codeFiles = {
    manifest: {
      title: "manifest.json",
      path: "manifest.json",
      description: "Arquivo de manifesto da extensão. Define que a extensão é Manifest V3, solicita permissões de storage local, alarms (para agendamento temporal preciso) e acesso ao WhatsApp Web.",
      code: `{
  "manifest_version": 3,
  "name": "Kerigma_WA",
  "version": "1.0.0",
  "description": "Agendamento local e ético de mensagens para WhatsApp Web (Anti-Ban).",
  "permissions": [
    "storage",
    "alarms",
    "tabs"
  ],
  "host_permissions": [
    "https://web.whatsapp.com/*"
  ],
  "background": {
    "service_worker": "background/background.js",
    "type": "module"
  },
  "content_scripts": [
    {
      "matches": ["https://web.whatsapp.com/*"],
      "js": ["content/injector.js"],
      "run_at": "document_idle"
    }
  ],
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": {
      "16": "assets/icon16.png",
      "48": "assets/icon48.png",
      "128": "assets/icon128.png"
    }
  },
  "icons": {
    "16": "assets/icon16.png",
    "48": "assets/icon48.png",
    "128": "assets/icon128.png"
  }
}`
    },
    storage: {
      title: "utils/storage.js",
      path: "utils/storage.js",
      description: "Abstração do IndexedDB nativo do navegador para armazenamento local seguro e robusto de agendamentos, histórico de envios e etiquetas. Não necessita de servidores externos.",
      code: `/**
 * Kerigma_WA - Utilitários de Persistência Local (IndexedDB)
 * Licença Apache 2.0 - 100% Client-Side
 */

const DB_NAME = "KerigmaWADB";
const DB_VERSION = 1;

export function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Store de mensagens agendadas
      if (!db.objectStoreNames.contains("scheduled")) {
        db.createObjectStore("scheduled", { keyPath: "id" });
      }
      
      // Store de histórico de enviados
      if (!db.objectStoreNames.contains("history")) {
        db.createObjectStore("history", { keyPath: "id" });
      }

      // Store de etiquetas personalizadas
      if (!db.objectStoreNames.contains("tags")) {
        db.createObjectStore("tags", { keyPath: "id" });
      }
    };
  });
}

// --- CRUD PARA MENSAGENS AGENDADAS ---

export async function saveScheduledMessage(message) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readwrite");
    const store = transaction.objectStore("scheduled");
    const request = store.put(message);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

export async function getScheduledMessages() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readonly");
    const store = transaction.objectStore("scheduled");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteScheduledMessage(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("scheduled", "readwrite");
    const store = transaction.objectStore("scheduled");
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// --- CRUD PARA HISTÓRICO ---

export async function saveToHistory(historyItem) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("history", "readwrite");
    const store = transaction.objectStore("history");
    const request = store.put(historyItem);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

export async function getHistory() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("history", "readonly");
    const store = transaction.objectStore("history");
    const request = store.getAll();

    request.onsuccess = () => {
      // Ordena do mais recente para o mais antigo
      const sorted = request.result.sort((a, b) => new Date(b.horarioEnvio) - new Date(a.horarioEnvio));
      resolve(sorted);
    };
    request.onerror = () => reject(request.error);
  });
}

// --- CRUD PARA ETIQUETAS ---

export async function getTags() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readonly");
    const store = transaction.objectStore("tags");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveTag(tag) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readwrite");
    const store = transaction.objectStore("tags");
    const request = store.put(tag);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteTag(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tags", "readwrite");
    const store = transaction.objectStore("tags");
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}`
    },
    background: {
      title: "background/background.js",
      path: "background/background.js",
      description: "O orquestrador em segundo plano. Ele agenda alarmes de verificação periódicos, gerencia a fila de envio, aplica o atraso de segurança anti-banimento (5 a 11 segundos) e implementa o algoritmo de recuperação pós-inicialização para computadores que estiveram desligados.",
      code: `/**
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
        console.log(\`[Kerigma_WA] Sincronizados \${merged.length} contatos.\`);
      });
    });
    sendResponse({ success: true });
  } else if (request.action === "WHATSAPP_WEB_READY" || request.action === "HEARTBEAT") {
    console.log(\`[Kerigma_WA] Sinal "\${request.action}" recebido da aba do WhatsApp. Processando fila ativamente.\`);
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
      console.log(\`[Kerigma_WA] Fila de disparos detectou \${dueMessages.length} mensagens prontas/atrasadas.\`);
      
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
    
    console.log(\`[Kerigma_WA] Preparando envio para \${msg.destinatario}. Aguardando delay de segurança: \${randomDelaySeconds}s...\`);
    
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
          console.log(\`[Kerigma_WA] Mensagem entregue ao injetor para \${msg.destinatario}.\`);
          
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
}`
    },
    injector: {
      title: "content/injector.js",
      path: "content/injector.js",
      description: "Script injetado que manipula o DOM do WhatsApp Web para disparar as mensagens agendadas e, adicionalmente, raspa a barra lateral de chats de forma automatizada e ética para atualizar e alimentar o seletor visual do painel.",
      code: `/**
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
    console.log(\`[Kerigma_WA] Comando de disparo recebido para: \${request.destinatario}\`);
    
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
    console.log(\`[Kerigma_WA] Buscando "\${destinatario}" na barra lateral...\`);
    const sidebarContacts = document.querySelectorAll('span[dir="auto"][title]');
    let foundAndClicked = false;
    for (const el of sidebarContacts) {
      if (el.getAttribute('title').toLowerCase() === destinatario.toLowerCase()) {
        const row = el.closest('[role="listitem"]') || el.closest('div[style*="translateY"]');
        if (row) {
          row.click();
          foundAndClicked = true;
          console.log(\`[Kerigma_WA] Chat de "\${destinatario}" aberto via clique.\`);
          break;
        }
      }
    }
    
    if (foundAndClicked) {
      // Aguarda 1.5 segundos para o chat ser renderizado completamente antes de digitar
      setTimeout(proceed, 1500);
    } else {
      console.warn(\`[Kerigma_WA] Destinatário "\${destinatario}" não visível na barra lateral. Injetando no chat atual.\`);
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
setInterval(scrapeWhatsAppChats, 4000);

// Heartbeat a cada 15 segundos para manter o Service Worker acordado e focado no envio
setInterval(() => {
  chrome.runtime.sendMessage({ action: "HEARTBEAT" }, (response) => {
    // Silencia qualquer erro decorrente do background em repouso temporário
    const err = chrome.runtime.lastError;
  });
}, 15000);`
    },
    popupHTML: {
      title: "popup/popup.html",
      path: "popup/popup.html",
      description: "A interface gráfica dual da extensão. Quando aberta no popup compacto (320px) exibe o painel flutuante de controle de status. Quando aberta em aba de tela cheia (?view=dashboard), se transforma em um dashboard completo integrado com agendador local, calendário de fila, gerenciador de etiquetas e seletor visual de chats.",
      code: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Kerigma_WA - Painel de Controle Integrado</title>
  <style>
    /* RESET E CONTEXTO */
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: #070d19;
      color: #e2e8f0;
      min-width: 320px;
    }
    
    /* ESTILOS DA TELA DO POPUP COMPACTO (320px) */
    #popup-view {
      width: 320px;
      padding: 16px;
      display: block;
    }
    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      border-bottom: 1px solid #1e293b;
      padding-bottom: 12px;
    }
    .logo-box {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: linear-gradient(135deg, #10b981 0%, #2563eb 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      color: #0b1329;
    }
    .title-area h1 {
      margin: 0;
      font-size: 16px;
      font-weight: bold;
      color: #ffffff;
    }
    .title-area p {
      margin: 0;
      font-size: 10px;
      color: #94a3b8;
    }
    .status-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      background-color: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: #10b981;
      padding: 6px 10px;
      border-radius: 8px;
      font-size: 12px;
      margin-bottom: 16px;
    }
    .status-dot {
      width: 8px;
      height: 8px;
      background-color: #10b981;
      border-radius: 50%;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 20px;
    }
    .stat-card {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      padding: 12px;
      border-radius: 12px;
      text-align: center;
    }
    .stat-val {
      font-size: 20px;
      font-weight: bold;
      color: #ffffff;
      margin-bottom: 4px;
    }
    .stat-lbl {
      font-size: 10px;
      color: #94a3b8;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 12px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      box-sizing: border-box;
    }
    .btn-primary {
      background-color: #10b981;
      color: #070d19;
      margin-bottom: 10px;
    }
    .btn-primary:hover {
      background-color: #34d399;
    }
    .btn-secondary {
      background-color: #1e293b;
      color: #ffffff;
      border: 1px solid #334155;
    }
    .btn-secondary:hover {
      background-color: #334155;
    }
    .footer {
      text-align: center;
      font-size: 9px;
      color: #475569;
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1px solid #1e293b;
    }

    /* ESTILOS DA TELA DO DASHBOARD EM TELA CHEIA */
    #dashboard-view {
      display: none;
      padding: 24px;
      max-width: 1280px;
      margin: 0 auto;
    }
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 20px;
      border-bottom: 1px solid #1e293b;
      margin-bottom: 24px;
    }
    .grid-container {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }
    @media (min-width: 992px) {
      .grid-container {
        grid-template-columns: 1fr 1.8fr;
      }
    }
    .card {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .card-title {
      font-size: 16px;
      font-weight: bold;
      color: #ffffff;
      margin-top: 0;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-title svg {
      color: #10b981;
    }
    .form-group {
      margin-bottom: 16px;
    }
    .form-group label {
      display: block;
      font-size: 12px;
      font-weight: 500;
      color: #94a3b8;
      margin-bottom: 6px;
    }
    .form-control {
      width: 100%;
      background-color: #070d19;
      border: 1px solid #1e293b;
      border-radius: 8px;
      padding: 10px 12px;
      color: #ffffff;
      font-size: 13px;
      outline: none;
      transition: border-color 0.2s;
    }
    .form-control:focus {
      border-color: #10b981;
    }
    
    /* SELETOR VISUAL DE CHATS RASPADOS */
    .scraped-selector-box {
      border: 1px solid #1e293b;
      border-radius: 8px;
      max-height: 160px;
      overflow-y: auto;
      margin-top: 6px;
      background-color: #070d19;
      display: none;
    }
    .scraped-option {
      padding: 10px 12px;
      font-size: 12.5px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #0f172a;
    }
    .scraped-option:hover {
      background-color: #1e293b;
      color: #10b981;
    }
    .scraped-type {
      font-size: 9px;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: bold;
      text-transform: uppercase;
    }
    .scraped-type.contato {
      background-color: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }
    .scraped-type.grupo {
      background-color: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
    }

    /* LISTAS E TABELAS NO DASHBOARD */
    .table-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .table-row {
      background-color: #070d19;
      border: 1px solid #1e293b;
      border-radius: 12px;
      padding: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: border-color 0.2s;
    }
    .table-row:hover {
      border-color: #334155;
    }
    .row-main {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
    }
    .avatar-circle {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #10b981 0%, #2563eb 100%);
      color: #070d19;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 13px;
      flex-shrink: 0;
    }
    .row-info {
      flex: 1;
    }
    .row-info h4 {
      margin: 0;
      font-size: 13.5px;
      color: #ffffff;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .row-info p {
      margin: 4px 0 0 0;
      font-size: 12px;
      color: #94a3b8;
      word-break: break-word;
    }
    .row-right {
      text-align: right;
      display: flex;
      align-items: center;
      gap: 16px;
      margin-left: 12px;
    }
    .row-time {
      font-family: monospace;
      font-size: 11px;
      color: #94a3b8;
      text-align: right;
    }
    .tag-badge {
      font-size: 9px;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: bold;
      text-transform: uppercase;
      color: #ffffff;
    }
    .tag-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      border-radius: 8px;
      background-color: #070d19;
      margin-bottom: 8px;
      font-size: 12px;
      border: 1px solid #1e293b;
    }
    .tag-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
      margin-right: 6px;
    }
    .empty-state {
      text-align: center;
      padding: 24px 12px;
      color: #64748b;
      font-size: 12px;
      font-style: italic;
    }
    .btn-delete {
      background: none;
      border: none;
      color: #ef4444;
      cursor: pointer;
      font-size: 11px;
      font-weight: 500;
      padding: 6px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-delete:hover {
      background-color: rgba(239, 68, 68, 0.1);
    }
  </style>
</head>
<body>
  
  <!-- VIEW POPUP POPUP COMPACTO (320px) -->
  <div id="popup-view">
    <div class="header">
      <div class="logo-box">K</div>
      <div class="title-area">
        <h1>Kerigma_WA</h1>
        <p>Automação Ética & Anti-Ban</p>
      </div>
    </div>

    <div class="status-badge">
      <div class="status-dot"></div>
      <span>Extensão Ativa localmente</span>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div id="stat-scheduled" class="stat-val">0</div>
        <div class="stat-lbl">Agendadas</div>
      </div>
      <div class="stat-card">
        <div id="stat-sent" class="stat-val font-bold" style="color: #10b981">0</div>
        <div class="stat-lbl">Enviadas com Sucesso</div>
      </div>
    </div>

    <!-- BOTÃO PARA ABRIR O PAINEL EM TELA CHEIA -->
    <button id="btn-full-screen" class="btn btn-primary">
      Painel em Tela Cheia ↗
    </button>

    <!-- BOTÃO PARA ABRIR O WHATSAPP WEB -->
    <button id="btn-open-wa" class="btn btn-secondary">
      Abrir WhatsApp Web
    </button>

    <div class="footer">
      100% Client-Side • Apache 2.0
    </div>
  </div>

  <!-- VIEW DASHBOARD EM TELA CHEIA -->
  <div id="dashboard-view">
    <div class="dashboard-header">
      <div style="display: flex; align-items: center; gap: 12px;">
        <div class="logo-box" style="width: 40px; height: 40px; font-size: 20px;">K</div>
        <div>
          <h1 style="margin: 0; font-size: 22px; font-weight: bold; color: #ffffff;">Kerigma_WA</h1>
          <p style="margin: 0; font-size: 11px; color: #94a3b8;">Painel de Controle Integrado & Agendador Local</p>
        </div>
      </div>
      <div style="display: flex; gap: 10px;">
        <button id="btn-dash-open-wa" class="btn btn-secondary" style="padding: 8px 16px; font-size: 12px; width: auto; border-radius: 8px; margin: 0;">
          Abrir WhatsApp Web
        </button>
      </div>
    </div>

    <div class="grid-container">
      
      <!-- COLUNA ESQUERDA: AGENDADOR & ETIQUETAS -->
      <div class="left-col">
        
        <!-- CARD: PROGRAMAR DISPARO -->
        <div class="card">
          <h2 class="card-title">
            <svg style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2;" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Agendar Novo Disparo
          </h2>
          
          <form id="form-schedule">
            <div class="form-group" style="position: relative;">
              <label for="dash-recipient">Seletor de Destinatário (Contatos Raspados do WhatsApp Web)</label>
              <input type="text" id="dash-recipient" class="form-control" placeholder="Selecione na lista ou digite o nome/número..." required autocomplete="off">
              
              <!-- Seletor Visual Integrado -->
              <div id="scraped-selector-container" class="scraped-selector-box">
                <!-- Injetado via Javascript -->
              </div>
            </div>

            <div class="form-group">
              <label for="dash-message">Conteúdo da Mensagem</label>
              <textarea id="dash-message" class="form-control" rows="4" placeholder="Escreva a mensagem que deseja programar..." required></textarea>
            </div>

            <div class="form-group" style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px;">
              <div>
                <label for="dash-time">Horário de Disparo</label>
                <input type="datetime-local" id="dash-time" class="form-control" required>
              </div>
              <div>
                <label for="dash-tag">Etiqueta de Classificação</label>
                <select id="dash-tag" class="form-control">
                  <option value="">Sem etiqueta</option>
                  <!-- Injetado via Javascript -->
                </select>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="margin-top: 10px; width: 100%;">
              Programar Agendamento Local
            </button>
          </form>
        </div>

        <!-- CARD: GERENCIAR ETIQUETAS -->
        <div class="card">
          <h2 class="card-title">
            <svg style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2;" viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
            Gerenciar Etiquetas
          </h2>
          
          <form id="form-tag" style="display: flex; gap: 8px; margin-bottom: 12px;">
            <input type="text" id="tag-name" class="form-control" placeholder="Ex: Urgente, Retorno..." required style="flex: 2; padding: 8px 10px;">
            <select id="tag-color" class="form-control" style="flex: 1.2; padding: 8px 10px;">
              <option value="#2563eb">Azul</option>
              <option value="#10b981">Verde</option>
              <option value="#f59e0b">Laranja</option>
              <option value="#ef4444">Vermelho</option>
              <option value="#8b5cf6">Roxo</option>
            </select>
            <button type="submit" class="btn btn-primary" style="width: auto; padding: 8px 16px; margin: 0;">
              Criar
            </button>
          </form>
          
          <div id="tag-list-container" style="max-height: 140px; overflow-y: auto; padding-right: 4px;">
            <!-- Injetado via Javascript -->
          </div>
        </div>

      </div>

      <!-- COLUNA DIREITA: CALENDÁRIO & HISTÓRICO -->
      <div class="right-col">
        
        <!-- CARD: CALENDÁRIO DA FILA -->
        <div class="card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid #1e293b; padding-bottom: 10px;">
            <h2 class="card-title" style="margin: 0; border: none; padding: 0;">
              <svg style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Calendário de Agendamentos (Fila Local)
            </h2>
            <span id="dash-queue-count" style="font-size: 11px; background-color: #1e293b; border: 1px solid #334155; color: #94a3b8; padding: 4px 10px; border-radius: 6px; font-family: monospace;">0 pendentes</span>
          </div>
          
          <div id="queue-container" class="table-list" style="max-height: 280px; overflow-y: auto; padding-right: 4px;">
            <!-- Injetado via Javascript -->
          </div>
        </div>

        <!-- CARD: HISTÓRICO DE DISPAROS -->
        <div class="card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid #1e293b; padding-bottom: 10px;">
            <h2 class="card-title" style="margin: 0; border: none; padding: 0;">
              <svg style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2;" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              Histórico de Envios Realizados (Sucesso)
            </h2>
            <span id="dash-history-count" style="font-size: 11px; background-color: rgba(16,185,129,0.1); color: #10b981; border: 1px solid rgba(16,185,129,0.2); padding: 4px 10px; border-radius: 6px; font-family: monospace;">0 enviados</span>
          </div>
          
          <div id="history-container" class="table-list" style="max-height: 280px; overflow-y: auto; padding-right: 4px;">
            <!-- Injetado via Javascript -->
          </div>
        </div>

      </div>

    </div>
  </div>

  <script src="popup.js"></script>
</body>
</html>`
    },
    popupJS: {
      title: "popup/popup.js",
      path: "popup/popup.js",
      description: "A lógica de controle dual do popup.js. Gerencia o IndexedDB nativo de forma isolada, renderiza dinamicamente as interfaces de popup e de painel completo, implementa o preenchimento do formulário com o seletor visual a partir dos contatos reais capturados do WhatsApp Web, e sincroniza os agendamentos e etiquetas sem interferências.",
      code: `/**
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
        avatarColor: avatarColor
      };
      
      try {
        await saveScheduledMessage(newMessage);
        formSchedule.reset();
        
        renderDashboardData();
        updateStats();
        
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
`
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-400">
      
      {/* Dynamic Toast Alert */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 border border-emerald-500/40 text-emerald-300 px-5 py-4 rounded-xl shadow-2xl shadow-emerald-950/30 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span className="text-sm font-medium">{showToast}</span>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Logo area */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                <Send className="w-5 h-5 text-slate-950 transform rotate-45 -translate-y-0.5 translate-x-0.5 font-bold" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xl tracking-tight text-white font-sans">Kerigma_WA</span>
                  <span className="text-[10px] uppercase font-mono tracking-widest bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 px-1.5 py-0.5 rounded-md">
                    v1.0.0
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-sans">Agendador Ético Local para WhatsApp Web</p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex space-x-1 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/60">
              <button
                id="nav-tab-simulator"
                onClick={() => setActiveTab('simulator')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'simulator'
                    ? 'bg-gradient-to-r from-emerald-500/10 to-blue-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Simulador da Extensão</span>
              </button>
              
              <button
                id="nav-tab-commands"
                onClick={() => setActiveTab('commands')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'commands'
                    ? 'bg-gradient-to-r from-emerald-500/10 to-blue-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <Terminal className="w-4 h-4" />
                <span>Terminar & Pastas</span>
              </button>

              <button
                id="nav-tab-code"
                onClick={() => setActiveTab('code')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'code'
                    ? 'bg-gradient-to-r from-emerald-500/10 to-blue-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <FileCode className="w-4 h-4" />
                <span>Códigos Fonte (6)</span>
              </button>

              <button
                id="nav-tab-guide"
                onClick={() => setActiveTab('guide')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'guide'
                    ? 'bg-gradient-to-r from-emerald-500/10 to-blue-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <ExternalLink className="w-4 h-4" />
                <span>Guia de Testes no Chrome</span>
              </button>
            </nav>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Simulator Intro Banner */}
            <div className="bg-gradient-to-r from-emerald-950/40 via-slate-900 to-blue-950/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -z-10"></div>
              <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Ambiente de Testes Interativo
                  </div>
                  <h1 className="text-2xl font-bold text-white tracking-tight">
                    Simulador Local do Motor Kerigma_WA
                  </h1>
                  <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
                    Experimente todas as regras de negócio da extensão diretamente no navegador! Agende mensagens, crie etiquetas de classificação, simule o desligamento do computador para testar o <strong>algoritmo de recuperação local</strong> e observe o <strong>disparo anti-banimento</strong> com delay randômico de 5 a 11 segundos.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-3 flex-shrink-0">
                  <button
                    id="btn-simulate-off"
                    onClick={handleSimulateComputerOff}
                    className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium px-4 py-2.5 rounded-xl border border-slate-700 transition-all cursor-pointer"
                  >
                    <Laptop className="w-4 h-4 text-slate-400" />
                    Simular Computador Desligado
                  </button>
                  
                  <button
                    id="btn-start-engine"
                    onClick={handleStartBackgroundEngine}
                    disabled={isSendingActive}
                    className={`flex items-center gap-2 text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-lg ${
                      isSendingActive
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/10 cursor-pointer'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Ligar Extensão / Processar Fila
                  </button>
                </div>
              </div>
            </div>

            {/* Simulated Live Queue Monitor & Delay Meter */}
            {isSendingActive && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-top-4 duration-300">
                
                {/* Active Sending Card */}
                <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden col-span-1">
                  <div className="absolute top-0 right-0 p-3">
                    <span className="flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 font-mono">
                      Disparo Anti-Ban Ativo
                    </h3>
                    
                    {currentSendingMessage ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                          <div className={`w-10 h-10 rounded-full ${currentSendingMessage.avatarColor} flex items-center justify-center font-bold text-white text-sm`}>
                            {currentSendingMessage.avatarInitials}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{currentSendingMessage.destinatario}</p>
                            <p className="text-xs text-slate-400">Pendente no IndexedDB</p>
                          </div>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800">
                          <p className="text-xs text-slate-400 line-clamp-2 italic">
                            "{currentSendingMessage.mensagem}"
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">Inicializando fila de envio...</p>
                    )}
                  </div>

                  {/* Delay Meter Visualizer */}
                  <div className="mt-6 pt-4 border-t border-slate-800/80">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-slate-400 font-mono">Cronômetro de Segurança (Anti-Ban)</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono">{sendingCountdown ? `${sendingCountdown}s` : 'Injetando...'}</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-emerald-500 to-blue-500 h-full transition-all duration-1000 ease-linear"
                        style={{ width: sendingCountdown ? `${(sendingCountdown / 11) * 100}%` : '100%' }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono mt-2 text-center">
                      Intervalo randômico regulado estritamente entre 5 e 11 segundos.
                    </p>
                  </div>
                </div>

                {/* Console Logs */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 col-span-2 flex flex-col">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono mb-3 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    Logs de Execução do Service Worker (Background)
                  </h3>
                  <div className="bg-slate-900/60 rounded-xl p-4 font-mono text-xs text-slate-400 h-44 overflow-y-auto space-y-1.5 border border-slate-800">
                    {sendingLogs.map((log, index) => (
                      <p 
                        key={index} 
                        className={
                          log.includes("[RECUPERAÇÃO]") ? "text-amber-400" : 
                          log.includes("[SUCESSO]") ? "text-emerald-400 font-bold" :
                          log.includes("[ANTI-BAN]") ? "text-blue-400" : 
                          log.includes("[SISTEMA]") ? "text-slate-300" : "text-slate-400"
                        }
                      >
                        {log}
                      </p>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* Dashboard Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* LEFT COLUMN: Agendar Mensagem FORM */}
              <div className="lg:col-span-1 space-y-6">
                
                {/* Form Card */}
                <div id="agendar-form" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800">
                    <Clock className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-lg font-bold text-white tracking-tight">Agendar Mensagem</h2>
                  </div>

                  <form onSubmit={handleAddMessage} className="space-y-4">
                    
                    {/* Destinatário com Autocomplete */}
                    <div className="space-y-1.5 relative">
                      <label className="text-xs font-medium text-slate-300">Nome ou Número do Destinatário</label>
                      <div className="relative">
                        <input 
                          id="input-destinatario"
                          type="text"
                          placeholder="Ex: festa caipira ou +55 11 99999-9999"
                          value={formDestinatario}
                          onChange={(e) => {
                            setFormDestinatario(e.target.value);
                            setIsAutocompleteOpen(true);
                          }}
                          onFocus={() => setIsAutocompleteOpen(true)}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all pr-16"
                        />
                        {formDestinatario && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormDestinatario("");
                              setIsAutocompleteOpen(true);
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-200 font-mono bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded cursor-pointer"
                          >
                            LIMPAR
                          </button>
                        )}
                      </div>

                      {/* Dropdown Autocomplete */}
                      {isAutocompleteOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsAutocompleteOpen(false)}
                          />
                          <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto z-50 divide-y divide-slate-900/60 animate-in fade-in slide-in-from-top-2 duration-150">
                            <div className="p-2 bg-slate-900/40 text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono flex justify-between items-center">
                              <span>Contatos detectados no WhatsApp Web</span>
                              <span className="text-emerald-400 text-[8px] bg-emerald-500/10 px-1 py-0.5 rounded font-bold">Scraped</span>
                            </div>
                            {SIMULATED_CONTACTS.filter(contact => 
                              contact.nome.toLowerCase().includes(formDestinatario.toLowerCase())
                            ).length === 0 ? (
                              <div className="p-3 text-center text-xs text-slate-500 italic">
                                Nenhum contato/grupo correspondente. Pressione Enter para agendar como texto livre.
                              </div>
                            ) : (
                              SIMULATED_CONTACTS.filter(contact => 
                                contact.nome.toLowerCase().includes(formDestinatario.toLowerCase())
                              ).map((contact) => (
                                <button
                                  key={contact.nome}
                                  type="button"
                                  onClick={() => {
                                    setFormDestinatario(contact.nome);
                                    setIsAutocompleteOpen(false);
                                  }}
                                  className="w-full text-left px-3 py-2.5 hover:bg-slate-900 flex items-center gap-3 transition-colors group cursor-pointer"
                                >
                                  {/* Avatar com ícone indicador */}
                                  <div className={`w-8 h-8 rounded-full ${contact.avatarColor} flex items-center justify-center text-white text-xs font-bold relative flex-shrink-0`}>
                                    {contact.avatarInitials}
                                    <span className="absolute -bottom-1 -right-1 bg-slate-950 p-0.5 rounded-full border border-slate-800 flex items-center justify-center">
                                      {contact.tipo === "grupo" ? (
                                        <Users className="w-2.5 h-2.5 text-blue-400" />
                                      ) : (
                                        <User className="w-2.5 h-2.5 text-emerald-400" />
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex-grow min-w-0">
                                    <p className="text-xs font-semibold text-slate-200 group-hover:text-emerald-400 truncate transition-colors">{contact.nome}</p>
                                    <p className="text-[10px] text-slate-500 font-mono">
                                      {contact.tipo === "grupo" ? "Grupo do WhatsApp" : "Conversa Individual"}
                                    </p>
                                  </div>
                                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold uppercase flex-shrink-0 ${
                                    contact.tipo === "grupo" ? "bg-blue-500/10 text-blue-400" : "bg-emerald-500/10 text-emerald-400"
                                  }`}>
                                    {contact.tipo === "grupo" ? "Grupo" : "Contato"}
                                  </span>
                                </button>
                              ))
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Mensagem */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Conteúdo da Mensagem</label>
                      <textarea 
                        id="input-mensagem"
                        rows={4}
                        placeholder="Escreva a mensagem que deseja programar..."
                        value={formMensagem}
                        onChange={(e) => setFormMensagem(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all resize-none"
                      />
                    </div>

                    {/* Horário */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Horário do Disparo</label>
                      <input 
                        id="input-horario"
                        type="datetime-local"
                        value={formHorario}
                        onChange={(e) => setFormHorario(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-slate-100 outline-none transition-all"
                      />
                    </div>

                    {/* Escolher Etiqueta */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-300">Etiqueta de Classificação</label>
                      <select 
                        id="input-tag"
                        value={formTag}
                        onChange={(e) => setFormTag(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-slate-300 outline-none transition-all"
                      >
                        {tags.map(t => (
                          <option key={t.id} value={t.id}>{t.nome}</option>
                        ))}
                      </select>
                    </div>

                    {/* Botão Agendar */}
                    <button
                      id="btn-submit-message"
                      type="submit"
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/5 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Calendar className="w-4 h-4" />
                      Agendar Disparo Local
                    </button>

                  </form>
                </div>

                {/* Etiquetas Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800 justify-between">
                    <div className="flex items-center gap-2">
                      <Tag className="w-5 h-5 text-blue-400" />
                      <h2 className="text-md font-bold text-white tracking-tight">Gerenciar Etiquetas</h2>
                    </div>
                    <span className="text-xs text-slate-500 font-mono">{tags.length} ativas</span>
                  </div>

                  {/* Tag Creator */}
                  <form onSubmit={handleAddTag} className="flex gap-2">
                    <input 
                      id="tag-name-input"
                      type="text"
                      placeholder="Nova Etiqueta..."
                      value={formTagName}
                      onChange={(e) => setFormTagName(e.target.value)}
                      className="flex-grow bg-slate-950 border border-slate-800 focus:border-blue-500/50 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 outline-none transition-all"
                    />
                    <select
                      id="tag-color-select"
                      value={formTagColor}
                      onChange={(e) => setFormTagColor(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-300 outline-none transition-all"
                    >
                      <option value="bg-blue-600">Azul</option>
                      <option value="bg-emerald-600">Verde</option>
                      <option value="bg-amber-600">Laranja</option>
                      <option value="bg-red-600">Vermelho</option>
                      <option value="bg-purple-600">Roxo</option>
                    </select>
                    <button
                      id="btn-add-tag"
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>

                  {/* Tag List */}
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {tags.map(t => (
                      <div key={t.id} className="flex items-center justify-between bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800/80">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${t.cor.split(' ')[0]}`}></span>
                          <span className="text-xs font-medium text-slate-300">{t.nome}</span>
                        </div>
                        <button
                          id={`btn-delete-tag-${t.id}`}
                          onClick={() => handleDeleteTag(t.id)}
                          className="text-slate-500 hover:text-red-400 p-1 rounded-md transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: LISTS (Agendamentos & Histórico) */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Calendário de Agendamentos / Fila */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-5 h-5 text-emerald-400" />
                      <h2 className="text-lg font-bold text-white tracking-tight">Calendário de Agendamentos (Fila)</h2>
                    </div>
                    <span className="text-xs font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-slate-400">
                      {scheduledMessages.length} pendentes
                    </span>
                  </div>

                  {scheduledMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-950/30 rounded-xl border border-dashed border-slate-800 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-slate-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-300">Fila vazia no momento</h3>
                        <p className="text-xs text-slate-500 max-w-sm mt-1">Agende novas mensagens no formulário lateral ou clique em "Simular Computador Desligado" para ver a recuperação em ação.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                      {scheduledMessages.map(msg => {
                        const tag = tags.find(t => t.id === msg.tagId);
                        const isExpired = new Date(msg.horario) < new Date();
                        
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border transition-all ${
                              isExpired 
                                ? 'bg-amber-950/20 border-amber-500/30' 
                                : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700/80'
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              {/* Discrete Avatar with Initials */}
                              <div className={`w-10 h-10 rounded-full ${msg.avatarColor} flex items-center justify-center font-bold text-white text-xs flex-shrink-0 shadow-inner`}>
                                {msg.avatarInitials}
                              </div>
                              
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-semibold text-sm text-white">{msg.destinatario}</h4>
                                  
                                  {/* Custom Tag */}
                                  {tag && (
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full text-white font-medium border ${tag.cor}`}>
                                      {tag.nome}
                                    </span>
                                  )}

                                  {/* Missed tag */}
                                  {isExpired && (
                                    <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/40 font-mono font-bold animate-pulse">
                                      <AlertTriangle className="w-2.5 h-2.5" />
                                      PASSOU DO HORÁRIO (PC DESLIGADO)
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed max-w-md line-clamp-2">
                                  {msg.mensagem}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-4 mt-4 md:mt-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800/40">
                              <div className="flex flex-col text-left md:text-right font-mono">
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Agendado para</span>
                                <span className={`text-xs font-semibold ${isExpired ? 'text-amber-400' : 'text-slate-300'}`}>
                                  {new Date(msg.horario).toLocaleDateString()} às {new Date(msg.horario).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                              </div>
                              
                              <button
                                id={`btn-delete-msg-${msg.id}`}
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="text-slate-500 hover:text-red-400 p-2 rounded-lg bg-slate-900/80 hover:bg-slate-900 border border-slate-800 transition-all cursor-pointer"
                                title="Excluir agendamento"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Histórico de Enviados com Reagendamento */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <History className="w-5 h-5 text-blue-400" />
                      <h2 className="text-lg font-bold text-white tracking-tight">Histórico de Mensagens Enviadas</h2>
                    </div>
                    <span className="text-xs font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-slate-400">
                      {history.length} registradas
                    </span>
                  </div>

                  {history.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">Nenhuma mensagem disparada ainda.</p>
                  ) : (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                      {history.map(item => (
                        <div key={item.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 hover:border-slate-800 transition-all">
                          
                          <div className="flex items-start gap-3.5">
                            {/* Avatar */}
                            <div className={`w-10 h-10 rounded-full ${item.avatarColor} flex items-center justify-center font-bold text-white text-xs flex-shrink-0 shadow-inner`}>
                              {item.avatarInitials}
                            </div>
                            
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-semibold text-sm text-slate-200">{item.destinatario}</h4>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 font-mono">
                                  Anti-Ban Delay: {item.delayAplicado}s
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-1 italic max-w-sm">
                                "{item.mensagem}"
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between md:justify-end gap-4 mt-3 md:mt-0 pt-2.5 md:pt-0 border-t md:border-t-0 border-slate-800/40">
                            <div className="text-left md:text-right font-mono text-xs text-slate-500">
                              <p className="text-[10px] uppercase">Disparado em</p>
                              <p className="font-semibold text-slate-400">
                                {new Date(item.horarioEnvio).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}
                              </p>
                            </div>

                            <button
                              id={`btn-reschedule-${item.id}`}
                              onClick={() => handleReschedule(item)}
                              className="flex items-center gap-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-blue-400 hover:text-blue-300 border border-slate-800 px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reagendar
                            </button>
                          </div>

                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* TAB 2: TERMINAL & COMMANDS */}
        {activeTab === 'commands' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                Estrutura de Pastas & Criação via Terminal (Pop!_OS Zsh)
              </h2>
              <p className="text-slate-400 text-sm max-w-4xl mb-6">
                Para iniciar o desenvolvimento local no seu <strong>Linux Pop!_OS</strong> utilizando o terminal <strong>Zsh</strong> e o editor <strong>Micro</strong>, execute os comandos abaixo. Eles criarão os diretórios, arquivos vazios do projeto e abrirão cada um para edição de maneira padronizada.
              </p>

              <div className="space-y-6">
                
                {/* Step 1: Directory initialization */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-mono font-bold">1</span>
                      Criar Estrutura de Pastas do Projeto
                    </h3>
                    <button
                      id="btn-copy-cmd-1"
                      onClick={() => handleCopy("mkdir -p kerigma_wa/{background,content,utils,popup,assets} && cd kerigma_wa", "cmd1")}
                      className="flex items-center gap-1 text-xs text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-800 cursor-pointer"
                    >
                      {copiedText === "cmd1" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedText === "cmd1" ? "Copiado!" : "Copiar"}</span>
                    </button>
                  </div>
                  
                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                    <pre className="font-mono text-xs text-emerald-400 overflow-x-auto">
                      {`# Cria o diretório principal do projeto com os subdiretórios e entra na pasta
mkdir -p kerigma_wa/{background,content,utils,popup,assets} && cd kerigma_wa`}
                    </pre>
                  </div>
                </div>

                {/* Step 2: Empty File Creation */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-mono font-bold">2</span>
                      Criar os Arquivos Vazios
                    </h3>
                    <button
                      id="btn-copy-cmd-2"
                      onClick={() => handleCopy("touch manifest.json utils/storage.js background/background.js content/injector.js popup/popup.html popup/popup.js", "cmd2")}
                      className="flex items-center gap-1 text-xs text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-800 cursor-pointer"
                    >
                      {copiedText === "cmd2" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedText === "cmd2" ? "Copiado!" : "Copiar"}</span>
                    </button>
                  </div>
                  
                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                    <pre className="font-mono text-xs text-emerald-400 overflow-x-auto">
                      {`# Cria os arquivos vazios correspondentes aos componentes da extensão
touch manifest.json utils/storage.js background/background.js content/injector.js popup/popup.html popup/popup.js`}
                    </pre>
                  </div>
                </div>

                {/* Step 3: Editor micro instruction */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-mono font-bold">3</span>
                      Comandos Sob Medida para o Editor 'Micro'
                    </h3>
                  </div>
                  
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Utilize o editor de terminal <code className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono">micro</code> para colar o código completo de cada arquivo fornecido na aba ao lado:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Manifesto</h4>
                      <pre className="text-xs text-slate-300 font-mono">micro manifest.json</pre>
                      <p className="text-[10px] text-slate-500">Abre o manifesto para colar as configurações da MV3.</p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Storage Local (IDB)</h4>
                      <pre className="text-xs text-slate-300 font-mono">micro utils/storage.js</pre>
                      <p className="text-[10px] text-slate-500">Cria o CRUD completo com persistência nativa.</p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Background Engine</h4>
                      <pre className="text-xs text-slate-300 font-mono">micro background/background.js</pre>
                      <p className="text-[10px] text-slate-500">Implementa a lógica de alarmes, fila e anti-ban.</p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Injetor de Mensagens</h4>
                      <pre className="text-xs text-slate-300 font-mono">micro content/injector.js</pre>
                      <p className="text-[10px] text-slate-500">Guarda a lógica cirúrgica de controle do DOM do WA.</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Folder Tree Diagram */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-md font-bold text-white mb-3">Diagrama da Estrutura Final do Projeto</h3>
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                <pre className="font-mono text-xs text-slate-300 leading-relaxed">
{`kerigma_wa/
├── assets/                  # Ícones da extensão (16px, 48px, 128px)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── background/              # Motor em segundo plano
│   └── background.js        # Service Worker (Alarmes, Fila e Anti-Ban)
├── content/                 # Injetor DOM do WhatsApp Web
│   └── injector.js          # Escuta mensagens e clica nos botões
├── popup/                   # Interface gráfica da extensão
│   ├── popup.html           # Tela principal do Dashboard
│   └── popup.js             # Lógica e renderização das abas
└── utils/                   # Módulos utilitários compartilhados
    └── storage.js           # Funções CRUD puras com IndexedDB`}
                </pre>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: CODES COMPONENT */}
        {activeTab === 'code' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* File selection rail */}
              <div className="lg:col-span-1 flex flex-col gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono px-3 mb-1">Arquivos Fonte</h3>
                
                {Object.entries(codeFiles).map(([key, file]) => (
                  <button
                    key={key}
                    id={`btn-file-tab-${key}`}
                    onClick={() => setActiveFileTab(key as any)}
                    className={`flex items-center gap-3 p-4 rounded-xl text-left border transition-all cursor-pointer ${
                      activeFileTab === key
                        ? 'bg-gradient-to-r from-blue-950/40 to-slate-900 border-blue-500/40 text-blue-400 font-medium'
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileCode className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-semibold text-white">{file.title}</h4>
                      <span className="text-[10px] font-mono text-slate-400">{file.path}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Editor visualizer */}
              <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col space-y-4">
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-lg font-bold text-white font-mono">{codeFiles[activeFileTab].title}</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-lg">{codeFiles[activeFileTab].description}</p>
                  </div>

                  <button
                    id="btn-copy-code"
                    onClick={() => handleCopy(codeFiles[activeFileTab].code, activeFileTab)}
                    className="flex items-center gap-1.5 text-xs text-white bg-blue-600 hover:bg-blue-500 font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-lg shadow-blue-500/10 transition-all self-end"
                  >
                    {copiedText === activeFileTab ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedText === activeFileTab ? "Código Copiado!" : "Copiar Código Completo"}</span>
                  </button>
                </div>

                {/* Pure Code Box */}
                <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 overflow-x-auto relative group">
                  <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre select-text">
                    {codeFiles[activeFileTab].code}
                  </pre>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* TAB 4: CHROME TESTING GUIDE */}
        {activeTab === 'guide' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-emerald-400" />
                  Guia Completo de Instalação e Testes (Chrome Developer Mode)
                </h2>
                <p className="text-slate-400 text-sm max-w-4xl leading-relaxed">
                  Extensões que realizam automações locais através de injeção de DOM no WhatsApp Web precisam ser testadas como extensões unpacked ("não empacotadas"). Siga o passo a passo seguro para carregar e testar o <strong>Kerigma_WA</strong> no seu Google Chrome.
                </p>
              </div>

              {/* Steps Layout */}
              <div className="space-y-6 border-t border-slate-800 pt-6">
                
                {/* Step 1 */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                    1
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-200 text-sm md:text-base">Habilitar Modo do Desenvolvedor no Google Chrome</h3>
                    <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                      Abra o navegador Google Chrome, acesse o endereço <code className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono text-xs">chrome://extensions</code> no campo de URL. No canto superior direito da tela, mude a chave seletora <strong>"Modo do desenvolvedor"</strong> (Developer Mode) para ativa (cor azul).
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                    2
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-200 text-sm md:text-base">Carregar a Pasta Unpacked</h3>
                    <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                      Clique no botão <strong>"Carregar sem compactação"</strong> (Load unpacked) que aparecerá no canto superior esquerdo da tela. No gerenciador de arquivos que se abre, selecione a pasta raiz <code className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono text-xs">kerigma_wa</code> onde salvou os arquivos do seu projeto. A extensão aparecerá imediatamente na listagem!
                    </p>
                    
                    <div className="space-y-4 max-w-4xl mt-3">
                      <div className="bg-amber-950/40 p-5 rounded-2xl border border-amber-500/30 space-y-3">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-bold text-amber-300 text-sm">Correção do Erro: "Could not load icon 'assets/icon16.png'"</h4>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                              Este erro ocorre porque o Google Chrome exige estritamente a presença física de todos os arquivos de imagem declarados em <code className="bg-slate-950 text-amber-300 px-1 rounded font-mono">manifest.json</code>. Se estiverem ausentes, o Chrome abortará o carregamento da extensão unpacked.
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-amber-500/10 pt-3 space-y-3">
                          <p className="text-xs font-bold text-slate-200">Escolha uma das 3 opções abaixo para corrigir imediatamente no seu Pop!_OS:</p>
                          
                          {/* Opção 1 */}
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold">Opção A (Recomendada - Rápida e Automática)</span>
                            <p className="text-[11px] text-slate-300">
                              Execute este script em Python no seu terminal Zsh. Ele criará três ícones PNG válidos na cor verde esmeralda usando bibliotecas padrão do Python (sem precisar instalar nada):
                            </p>
                            <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                              <pre className="font-mono text-[10px] text-emerald-400 overflow-x-auto max-w-[500px]">
{`python3 -c "import zlib, struct
def make_png(w, h, c):
    row = b'\\\\x00' + struct.pack('BBB', *c) * w
    compressed = zlib.compress(row * h)
    png = b'\\\\x89PNG\\\\r\\\\n\\\\x1a\\\\n'
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    png += struct.pack('>I', 13) + b'IHDR' + ihdr + struct.pack('>I', zlib.crc32(b'IHDR' + ihdr))
    png += struct.pack('>I', len(compressed)) + b'IDAT' + compressed + struct.pack('>I', zlib.crc32(b'IDAT' + compressed))
    png += struct.pack('>I', 0) + b'IEND' + struct.pack('>I', zlib.crc32(b'IEND'))
    return png
import os
os.makedirs('assets', exist_ok=True)
for s in [16, 48, 128]:
    with open(f'assets/icon{s}.png', 'wb') as f: f.write(make_png(s, s, (16, 185, 129)))
print('Ícones criados com sucesso!')" `}
                              </pre>
                              <button
                                type="button"
                                id="btn-copy-python-icon"
                                onClick={() => handleCopy(`python3 -c "import zlib, struct
def make_png(w, h, c):
    row = b'\\\\x00' + struct.pack('BBB', *c) * w
    compressed = zlib.compress(row * h)
    png = b'\\\\x89PNG\\\\r\\\\n\\\\x1a\\\\n'
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    png += struct.pack('>I', 13) + b'IHDR' + ihdr + struct.pack('>I', zlib.crc32(b'IHDR' + ihdr))
    png += struct.pack('>I', len(compressed)) + b'IDAT' + compressed + struct.pack('>I', zlib.crc32(b'IDAT' + compressed))
    png += struct.pack('>I', 0) + b'IEND' + struct.pack('>I', zlib.crc32(b'IEND'))
    return png
import os
os.makedirs('assets', exist_ok=True)
for s in [16, 48, 128]:
    with open(f'assets/icon{s}.png', 'wb') as f: f.write(make_png(s, s, (16, 185, 129)))
print('Ícones criados com sucesso!')"`, "py-icon")}
                                className="text-[10px] text-slate-400 hover:text-white bg-slate-950 px-2 py-1.5 rounded border border-slate-700 cursor-pointer flex items-center gap-1 flex-shrink-0"
                              >
                                {copiedText === "py-icon" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedText === "py-icon" ? "Copiado!" : "Copiar"}</span>
                              </button>
                            </div>
                          </div>

                          {/* Opção 2 */}
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                            <span className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold">Opção B (Bypass Temporário no Manifesto)</span>
                            <p className="text-[11px] text-slate-300">
                              Se você quiser testar a extensão imediatamente sem criar ícones, abra seu arquivo <code className="text-slate-300 font-mono">manifest.json</code> e remova temporariamente as referências a ícones:
                            </p>
                            <p className="text-[11px] text-slate-400 leading-relaxed pl-2 border-l border-slate-800">
                              Remova a chave <code className="text-slate-300 font-mono">"icons"</code> e a chave interna <code className="text-slate-300 font-mono">"default_icon"</code> de dentro de <code className="text-slate-300 font-mono">"action"</code>. Depois, salve e clique em "Tentar Novamente" no Chrome.
                            </p>
                          </div>

                          {/* Opção 3 */}
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                            <span className="text-[10px] bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold">Opção C (Geradores Online Gratuitos)</span>
                            <p className="text-[11px] text-slate-300">
                              Baixe ícones profissionais em PNG ou gere a partir de qualquer Emoji usando ferramentas web:
                            </p>
                            <ul className="text-[11px] text-slate-400 list-disc list-inside space-y-1">
                              <li><a href="https://favicon.io/emoji-to-favicon/" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">Favicon.io (Emoji para PNG) <ExternalLink className="w-2.5 h-2.5" /></a>: Escolha o emoji do "envelope" ou "avião de papel", baixe o arquivo ZIP, extraia e renomeie as imagens geradas como <code className="text-slate-300 font-mono">icon16.png</code>, <code className="text-slate-300 font-mono">icon48.png</code> e coloque-as na pasta <code className="text-slate-300 font-mono">assets/</code>.</li>
                              <li><a href="https://www.flaticon.com/" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">Flaticon <ExternalLink className="w-2.5 h-2.5" /></a>: Procure por "WhatsApp" ou "Calendar", e baixe as resoluções de 16px, 48px e 128px gratuitamente.</li>
                            </ul>
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                    3
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-200 text-sm md:text-base">Abrir e Fixar o WhatsApp Web</h3>
                    <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                      Acesse <a href="https://web.whatsapp.com" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1 font-medium">web.whatsapp.com <ExternalLink className="w-3 h-3" /></a> e faça o pareamento do seu aparelho celular. Mantenha essa aba aberta — ela é o palco de execução de onde o <code className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono text-xs">content/injector.js</code> vai ler e simular a injeção do botão de disparo.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                    4
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-200 text-sm md:text-base">Ciclo de Teste Seguro (Validando a Regra de Negócio)</h3>
                    <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                      Siga o seguinte roteiro de testes para validar o funcionamento ético de segurança:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                      
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                        <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider block">Teste de Delay</span>
                        <h4 className="font-bold text-white text-xs">Anti-Ban 5s - 11s</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Agende uma mensagem e acompanhe a saída do console em segundo plano. Verifique se o intervalo calculado oscila aleatoriamente a cada disparo, o que quebra a assinatura heurística de bots de spam.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                        <span className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider block">Teste de Recuperação</span>
                        <h4 className="font-bold text-white text-xs">Recuperação de Mensagens</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Desative o Chrome temporariamente ou desative a extensão. Insira dados de mensagens agendadas com horário do passado no IndexedDB. Reative a extensão e veja o background realizar a varredura corretiva imediata.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                        <span className="text-[10px] text-blue-400 font-mono font-bold uppercase tracking-wider block">Teste de DOM</span>
                        <h4 className="font-bold text-white text-xs">Simulação de Escrita</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Abra o console de depuração da aba do WhatsApp Web (<code className="bg-slate-900 px-1 rounded font-mono text-[10px]">F12 &gt; Console</code>). Verifique os logs de injeção cirúrgica emitidos pelo script content ao interagir com o campo editável.
                        </p>
                      </div>

                    </div>
                  </div>
                </div>

                {/* Step 5 */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 font-mono font-bold flex items-center justify-center text-sm flex-shrink-0">
                    5
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-slate-200 text-sm md:text-base">Como Abrir os Logs Reais de Depuração</h3>
                    <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
                      Para visualizar os logs emitidos pelo <code className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono text-xs">background.js</code> (Service Worker), acesse novamente <code className="bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono text-xs">chrome://extensions</code>, localize o card do <strong>Kerigma_WA</strong> e clique no link azul escrito <strong>"Service Worker"</strong> na seção "Inspecionar visualizações". Isso abrirá um DevTools exclusivo para acompanhar a fila de disparo em tempo real!
                    </p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-slate-500 text-xs font-mono">
            Kerigma_WA é uma ferramenta de automação ética open-source licenciada sob a Licença Apache 2.0.
          </p>
          <p className="text-slate-600 text-[11px]">
            Desenvolvido para Pop!_OS Linux utilizando Zsh, Micro Editor e APIs nativas do Google Chrome (MV3).
          </p>
        </div>
      </footer>

    </div>
  );
}
