# Kerigma_WA 🚀

> **Agendador Ético, Local e Gratuito de Mensagens para WhatsApp Web**  
> *Focado em comunicação responsável, uso eclesiástico, pastoral, e de utilidade pública sem fins lucrativos.*

O **Kerigma_WA** é uma extensão para Google Chrome (Manifest V3) desenvolvida para permitir o agendamento local de mensagens diretamente na interface do WhatsApp Web. Com foco em privacidade absoluta e integridade, a extensão funciona 100% no navegador do usuário, sem qualquer dependência de servidores externos ou APIs pagas.

---

## 🧭 Propósito e Diretrizes Éticas (Anti-Spam)

Este projeto nasceu com uma filosofia estritamente **não-comercial** e de **utilidade voluntária / eclesiástica** (como envio de avisos de cultos, escalas de voluntários, mensagens de acolhimento e suporte pastoral). Por isso, ele possui travas e regras de negócio para assegurar o uso ético:

1. **Uso Não-Lucrativo e Gratuito:** O código é aberto e livre para que comunidades, igrejas e pequenos projetos sociais possam se comunicar de forma organizada.
2. **Prevenção ao Abuso (Anti-Spam):** Inclui regras e recomendações de limite de mensagens diárias para evitar práticas abusivas de disparo em massa (spam).
3. **Privacidade Absoluta (100% Client-Side):** Nenhum dado de seus contatos, grupos ou mensagens sai do seu computador. Tudo é armazenado de forma segura no banco de dados local do seu próprio navegador (**IndexedDB**).

---

## 🛠️ Recursos Tecnológicos & Algoritmo Anti-Ban

Para proteger o número do usuário contra suspensões temporárias ou definitivas do WhatsApp, o Kerigma_WA adota práticas rigorosas de simulação humana:

* **Fila com Delay Randômico e Seguro:** Cada disparo agendado aplica um atraso dinâmico de **5 a 11 segundos** antes de digitar e enviar, quebrando qualquer padrão heurístico de automação robótica.
* **Simulação de Digitação Real:** Em vez de inserções bruscas, o texto é injetado simulando as propriedades de entrada reais do teclado no DOM do WhatsApp Web (`insertText`), preservando o ciclo de eventos do React interno do WhatsApp.
* **Processamento Retroativo Ativo (Fila Offline):** Se você agendar uma mensagem e o seu notebook for desligado, o Kerigma_WA detecta essas mensagens pendentes atrasadas assim que você ligar o computador e abrir a aba do WhatsApp Web, realizando a entrega automática e sequencial de forma transparente.
* **Keep-Alive (Heartbeat):** Sistema de batimento cardíaco periódico que impede o Service Worker do Chrome de entrar em suspensão profunda enquanto houver disparos aguardando na fila.
* **Coleta Ética de Contatos (Scraper Local):** Captura automaticamente apenas os nomes/números dos chats e grupos que já aparecem ativamente na sua barra lateral para que você os selecione com apenas um clique no painel, sem varrer listas ocultas de forma intrusiva.

---

## 📁 Estrutura de Pastas do Projeto

Se você exportou o projeto como ZIP ou clonou o repositório, você encontrará a seguinte arquitetura de arquivos na sua pasta local do ramal da extensão:

```text
kerigma_wa/
├── assets/                  # Ícones visuais da extensão (icon16, icon48, icon128)
├── background/
│   └── background.js        # O orquestrador em segundo plano. Agenda alarmes e despacha envios
├── content/
│   └── injector.js          # Script injetado no WhatsApp Web que digita e clica em enviar
├── popup/
│   ├── popup.html           # Interface visual (Popup Compacto e Painel Dashboard Dual)
│   └── popup.js             # Código que gerencia os formulários e interage com o IndexedDB
├── utils/
│   └── storage.js           # Camada de persistência local unificada usando IndexedDB
├── manifest.json            # Manifesto de configuração da Extensão Chrome (Manifest V3)
└── README.md                # Esta documentação do projeto
```

---

## 🚀 Como Testar e Instalar Localmente (Passo a Passo)

Como a extensão opera através de injeção direta no navegador, ela precisa ser carregada em modo de desenvolvedor:

1. **Baixe o Código:** 
   * Baixe o arquivo `.zip` da extensão através do menu de exportação do AI Studio e extraia todo o conteúdo em uma pasta em seu computador (por exemplo, em uma pasta chamada `kerigma_wa`).
2. **Abra a Página de Extensões:**
   * No Google Chrome, acesse o endereço `chrome://extensions/`.
3. **Ative o Modo do Desenvolvedor:**
   * No canto superior direito da página de extensões, ative a chave **"Modo do desenvolvedor"**.
4. **Carregue a Extensão:**
   * No canto superior esquerdo, clique no botão **"Carregar sem compactação"** (Load Unpacked).
   * Selecione a pasta raiz `kerigma_wa` (a pasta que contém o arquivo `manifest.json`).
5. **Acesse o WhatsApp Web:**
   * Abra a aba do [WhatsApp Web](https://web.whatsapp.com) e conecte seu celular.
   * Clique no ícone de "Quebra-cabeça" no Chrome, selecione **Kerigma_WA** e clique em **Painel em Tela Cheia ↗** para agendar e administrar seus envios!

---

## 🌐 Como Subir para o GitHub (Passo a Passo)

Para guardar o seu projeto de forma segura em sua conta pessoal do GitHub e compartilhá-lo com outros líderes e voluntários, siga estas etapas simples:

### Passo 1: Criar o Repositório no GitHub
1. Acesse o [GitHub](https://github.com) e entre na sua conta (ou crie uma se não tiver).
2. No canto superior direito, clique no botão **`+`** e selecione **New repository** (Novo repositório).
3. Dê o nome exatamente de `kerigma_wa` (ou outro nome de sua escolha).
4. Defina como **Public** (Público) se desejar que outros possam ver e colaborar, ou **Private** (Privado) se for de uso pessoal.
5. **⚠️ IMPORTANTE:** Deixe as opções *"Add a README file"*, *"Add .gitignore"* e *"Choose a license"* **desmarcadas** (pois nós já criamos esses arquivos para você no seu pacote).
6. Clique no botão verde **Create repository**.

### Passo 2: Subir os arquivos do seu Computador (Terminal Git)
Abra o prompt de comando ou terminal dentro da pasta `kerigma_wa` que você extraiu no seu computador e execute os seguintes comandos sequenciais:

```bash
# 1. Inicializa o repositório Git local
git init

# 2. Adiciona todos os arquivos do Kerigma_WA para envio
git add .

# 3. Cria o primeiro commit da sua extensão estável
git commit -m "feat: versão inicial estável do agendador Kerigma_WA"

# 4. Define a ramificação principal como 'main'
git branch -M main

# 5. Vincula a pasta do seu computador ao repositório do GitHub criado
# (Substitua "SEU-USUARIO" pelo seu nome de usuário real no GitHub)
git remote add origin https://github.com/SEU-USUARIO/kerigma_wa.git

# 6. Sobe os códigos em definitivo para o GitHub!
git push -u origin main
```

*(Se você preferir não usar o terminal, você também pode usar a ferramenta visual **GitHub Desktop** ou simplesmente arrastar e soltar a pasta de arquivos diretamente na página do repositório no seu navegador).*

---

## 📜 Licença e Responsabilidade

Este software é fornecido sob a licença **Apache 2.0**.
O uso desta ferramenta é de inteira responsabilidade do usuário. O Kerigma_WA promove a automação local de tarefas administrativas legítimas e de utilidade pública. Não nos responsabilizamos pelo envio de mensagens indesejadas, SPAM comercial, violações dos termos de serviço do WhatsApp ou bloqueios decorrentes de condutas abusivas. Use com discernimento, sabedoria e ética! 😉
