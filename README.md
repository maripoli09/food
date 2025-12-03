# Food Dispensador — Mobile App (React Native / Expo)

Este repositório contém a App para Android que comunica com um Raspberry Pi (HTTP) para ler um sensor (distância) e comandar uma dispensa.  
Abaixo tens tudo o que pedes: requisitos, organização mínima, instruções para abrir/packaging (ZIP), gerar APK, descrição da API usada, fluxos principais e um diagrama simples de arquitetura.

Índice
- Requisitos do ambiente
- Organização do código (pacotes / pastas)
- Como abrir o projeto
- Como definir IP/porta do Raspberry Pi
- Como compilar / gerar APK (opções: Expo / Android Studio / EAS)
- Como criar o ZIP do projeto (Snack / Android Studio)
- Endpoints da API do Raspberry Pi (exemplos GET/POST e formatos JSON)
- Principais ficheiros / classes e fluxo de dados
- Diagrama simples de arquitetura
- Demonstração (checklist para apresentação)
- Notas e contactos

---

## 1) Requisitos do ambiente

Requisitos mínimos sugeridos:
- Node.js (>= 16) e npm ou yarn  
- Expo CLI (se usas o projeto Expo): `npm install -g expo-cli` (ou usa o Expo web/Snack)  
- (opcional, recomendado) EAS CLI para builds: `npm install -g eas-cli`  
- Android Studio (versão recente). SDK Android (API 31+ recomendado).  
- Java JDK 11+ (se usas Android Studio)  
- adb (Android platform-tools) para instalar APK em dispositivos/emu.  
- Git (para clonagem/zip).  

Se usas Snack (https://expo.dev/snack) não precisas do Android Studio para desenvolvimento — basta Expo Go no telemóvel.

---

## 2) Organização mínima por pacotes / pastas

Estrutura sugerida (já presente no projecto):
- /screens — UI por ecrã (Dashboard.js, Settings.js, History.js)
- /components — componentes reutilizáveis (StatusCard.js, ActuatorControl.js, AssetExample.js se necessário)
- /services — network e armazenamento (api.js, storage.js)
- /assets — imagens e icon.png
- App.js — navegação / entrada da app
- package.json, app.json, README.md

Mapeamento sugerido para um projecto Android Studio nativo (se converteres):
- ui → screens + components
- network → services/api.js (seria a camada retrofit/okhttp em Android)
- model → services/storage.js e os tipos de dados (POJOs)

---

## 3) Como abrir o projeto

A) Usando Expo (recomendado para desenvolvimento rápido)
1. Clona o repositório:
   git clone <repo-url>
2. Instala dependências:
   npm install
3. Inicia o servidor Expo:
   expo start
4. Abre com Expo Go (telemóvel) scaneando o QR ou usa um emulador Android (clicar "Run on Android device/emulator").

B) Abrir em Android Studio (após eject/prebuild)
1. Se partiste de um projecto Expo gerido, podes gerar um projecto Android nativo:
   - Usando Expo prebuild: `expo prebuild` (gera a pasta android/).
   - Depois abre a pasta no Android Studio: File → Open → selecciona a pasta `android/`.
2. Build/Run no emulador ou dispositivo conectado.

---

## 4) Como definir IP/porta do Raspberry Pi

- Na App -> Ecrã "Configurações" (Settings) há campos "IP do Raspberry Pi" e "Porta".  
- Insere o IP (ex.: `10.239.138.56`) e a porta (`8080`) e toca em "Guardar".  
- Usa "Testar Ligação" para verificar se o servidor responde.

Nota: Para builds standalone/Apk, configura IP depois de instalar a App (Settings dentro da App) — a App não embute IP por build.

---

## 5) Compilar e gerar APK

Opções:

A) Build rápido (debug) com Expo + Android Studio (após `expo prebuild`):
1. `expo prebuild` → cria `android/`
2. Abra `android/` no Android Studio.
3. Build → Build Bundle(s) / APK(s) → Build APK(s).
4. O APK aparecerá em `android/app/build/outputs/apk/debug/app-debug.apk`.

Instalar:
- `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`

B) Usar EAS (recomendado para apps Expo recentes):
1. Regista-te no Expo e configura EAS: `eas login`, `eas init`
2. Configura `eas.json` se necessário (profiles).
3. `eas build -p android --profile preview`  (gera um .apk/.aab na nuvem)
4. Faz o download do ficheiro do build (APK/AAB) e instala com adb ou distribui.

C) Para release/assinatura:
- No Android Studio: Build → Generate Signed Bundle / APK → segue processo para assinar.
- Ou usa EAS Submit/credentials para builds assinados.

---

## 6) Como criar o ZIP do projeto

A) Se usas git:
- `git archive --format zip --output project.zip HEAD`

B) Manual (Windows / macOS / Linux):
- Compacta toda a pasta do projeto (exclui `node_modules/` e pastas nativas se preferir).

C) Snack:
- Se o projecto estiver no Snack, usa "Download" para obter ZIP.

Entrega final (conforme pedido):
- project.zip — contém o código-fonte completo.
- app-debug.apk / app-release.apk — gerados com passos acima.

---

## 7) API do Raspberry Pi (endpoints usados pela App)

A base da App assume endpoints HTTP em:
Base URL: `http://<rp_ip>:<port>`

1) GET /api/status
- Descrição: devolve estado do dispensador e leituras.
- Exemplo (formato que a App aceita/normaliza):
  - ideal (recomendado):
    {
      "timestamp": "2025-11-30T22:38:57Z",
      "sensors": { "distance_cm": 6.1 },
      "actuators": { "servo": "closed" },
      "numero_dispensas": 48,
      "last_log": "2025-11-30 22:38:57.061037,Dispensa 1x 1.0s"
    }
  - o teu servidor atual devolve:
    {
      "config": { "intervalo_horas": 8, "modo_operacao": "manual", "quantidade_vezes": 3 },
      "last_distance": "6.1 cm",
      "last_log": "2025-11-30 22:38:57.061037,Dispensa 1x 1.0s",
      "numero_dispensas": 48,
      "ultima_dispensa": "2025-11-30 22:38:57.061037"
    }
  A App faz o *mapping* automaticamente (last_distance -> sensors.distance_cm; ultima_dispensa -> timestamp local).

2) POST /api/dispense
- Descrição: comando para dispensar.
- Exemplo de requisição:
  POST http://<rp_ip>:8080/api/dispense
  Body (JSON):
  {
    "qtd": 1,
    "tempo": 1.0
  }
- Exemplo de resposta:
  { "status": "ok", "message": "Dispensa iniciada" }
  ou
  { "status": "error", "message": "Sensor unavailable" }

3) POST /api/actuator/servo  (opcional, se o servidor suportar)
- Descrição: controlar servo. Nem sempre usado — na App atual só usamos dispense.
- Exemplo:
  POST http://<rp_ip>:8080/api/actuator/servo
  Body:
  { "state": "open" }
- Resposta:
  { "servo": "open" }

Observações:
- Tipos: envia números para sensores (não strings com unidade). Se não houver leitura válida, devolve `null` ou omite o valor.
- Timestamp preferível em ISO (YYYY-MM-DDTHH:MM:SSZ) — a App gera timestamp local se o servidor não fornecer.

---

## 8) Principais ficheiros / fluxo de dados (explicação breve)

- App.js
  - Inicializa navegação e escolhe rota inicial (Settings se IP não estiver configurado).

- screens/Dashboard.js
  - Lê IP/porta de Storage, chama `api.getStatus()` periodicamente (5–10s).
  - Faz mapping do JSON do servidor quando necessário (ex.: last_distance → sensors.distance_cm).
  - Atualiza `status` no state e chama `Storage.addReading(status)` para histórico.

- components/StatusCard.js
  - Apresenta Timestamp, sensor principal (prefer `distance_cm`) e info adicional (n.º dispensas, last_log).
  - Formatador do timestamp para formato local legível.

- components/ActuatorControl.js
  - Botão `Dispensar (remoto)` envia POST /api/dispense.
  - Mostra feedback via Alert.

- services/api.js
  - Factory `create(ip, port)` que expõe `getStatus()`, `dispense()` e `setServo()` (com timeout e parsing seguro).

- services/storage.js
  - Guarda config (IP/porta) e histórico (últimas N leituras) em AsyncStorage.

Fluxo simplificado
1. User abre App → App.js → navega Dashboard (ou Settings)
2. Dashboard lê config → chama api.getStatus()
3. api.getStatus() faz fetch → retorna JSON → Dashboard normaliza e atualiza state
4. StatusCard renderiza estado atual
5. Ao clicar "Dispensar", ActuatorControl chama api.dispense() → servidor executa e responde → Dashboard pode atualizar estado

---

## 9) Diagrama simples de arquitetura (texto)

Dispositivo Android (App)
  ├─ UI: screens (Dashboard, Settings, History)
  └─ Network: services/api.js (HTTP client)
       ↕ (HTTP)
Raspberry Pi (Flask server)
  ├─ Endpoints: /api/status (GET), /api/dispense (POST), /api/actuator/servo (POST optional)
  └─ Controla: sensores (distância) + atuadores (servo, motor)

Fluxo:
Android → (Wi-Fi/LAN, HTTP) → Raspberry Pi → Sensores/Atuadores

Indicação endpoints:
- leitura: GET /api/status
- atuação: POST /api/dispense  (body: {qtd, tempo})

---

## 10) Demonstração / apresentação (checklist)

- Pré-condições:
  - Raspberry Pi ligado à mesma rede Wi‑Fi/LAN do telemóvel.
  - Servidor Flask em execução: verifica com `curl http://<rp_ip>:8080/api/status`.
  - IP/porta configurados na App (Settings) e "Testar Ligação" OK.

- Demonstração:
  1. Abrir App (Dashboard) — verificar leitura atual aparece (distância, timestamp).
  2. Mostrar Histórico (últimas leituras válidas).
  3. Pressionar "Dispensar (remoto)" — o mecanismo do Pi deve executar a dispensa.
  4. Mostrar no servidor que recebeu o POST (logs) e que o contador `numero_dispensas` incrementou.
  5. Fechar/abrir app e provar que histórico persiste.

---

## 11) Notas finais e ajuda para os ficheiros pedidos

- Código-fonte completo:
  - Gera `project.zip` (zip da raiz do repositório). Incluir `package.json`, `App.js`, `screens/`, `components/`, `services/`, `assets/`, `app.json`.
- APK instalável:
  - Usa EAS ou Android Studio conforme secção 5.
- README.md:
  - Este ficheiro serve como README final. Inclui exemplos de endpoints e instruções.
- Diagrama:
  - Incluído acima em texto. Se precisares de PNG/SVG, posso gerar um SVG ASCII ou instruir como desenhar rápido (draw.io).
- Demonstração:
  - Segue o checklist em secção 10.

---

Se quiseres, faço já:
- 1) Gerar um script shell/batch para criar o zip (por exemplo, `package_project.sh` / `package_project.bat`) para facilitar.
- 2) Gerar um arquivo `eas.json` e instruções passo a passo para `eas build` (se preferires usar EAS).
- 3) Gerar um pequeno diagrama SVG para incluir no README.

Qual preferes que eu gere agora (script ZIP / eas.json / diagrama SVG)?