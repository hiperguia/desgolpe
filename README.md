# Desgolpe — Guia Educativo e Orientação à Vítima de Fraudes Digitais

Trabalho acadêmico de Direito Penal desenvolvido por estudantes da Faculdade de Direito da **Universidade Candido Mendes (UCAM)** para auxílio emergencial e orientação informativa e educacional a vítimas de golpes virtuais, fraudes eletrônicas, invasão de contas e vazamento de dados.

---

## 1. Princípios de Arquitetura e Privacidade

- **Retenção Zero:** A aplicação funciona sem necessidade de cadastro, login, coleta de CPF ou upload de documentos de identidade.
- **Processamento em Memória (Client-Side):** As respostas do usuário permanecem exclusivamente na memória volátil do navegador durante a sessão. Nenhum relato ou dado pessoal é transmitido ou gravado em banco de dados centralizado.
- **Geração de PDF no Dispositivo:** O documento *"Relatório dos fatos informados pelo usuário"* é gerado diretamente no navegador via `pdf-lib`, com sanitização automática de caracteres Unicode e emojis para evitar falhas de codificação (WinAnsi).
- **Sem Fins Comerciais:** A plataforma não cobra valores, não realiza captação de clientes para advocacia, não emite contratos de honorários e não emite procurações.

---

## 2. Requisitos de Ambiente

- **Node.js:** Versão 20.x ou 22.x LTS (verificado e testado no ambiente Node.js 22).
- **Gerenciador de Pacotes:** `npm` (com suporte a `package-lock.json`).

---

## 3. Variáveis de Ambiente

Crie ou configure o arquivo `.env` a partir do modelo `.env.example`:

```bash
# Porta onde o servidor Node.js escuta (padrão: 3000)
PORT=3000

# Ambiente de execução ('development' ou 'production')
NODE_ENV=production

# URL pública da aplicação (opcional)
APP_URL=http://localhost:3000
```

---

## 4. Instalação e Execução

### Instalação das Dependências
Utilize `npm ci` para garantir reprodutibilidade estrita a partir do lockfile:
```bash
npm ci
```

### Modo de Desenvolvimento
Inicia o servidor Express com middleware Vite HMR na porta 3000:
```bash
npm run dev
```

### Execução dos Testes Automatizados
Executa a suíte de testes com o runner nativo do Node.js:
```bash
npm test
```
Ou executando diretamente via `tsx`:
```bash
npx tsx --test server.test.ts src/domain/triageRules.test.ts
```

### Verificação de Tipos e Lint
```bash
npm run lint
```

### Compilação para Produção (Build)
Gera os assets estáticos do frontend em `dist/` e o bundle Node.js em `dist/server.cjs`:
```bash
npm run build
```

### Execução em Produção
```bash
npm start
```
O servidor atenderá em `http://0.0.0.0:${PORT:-3000}`.

---

## 5. Estrutura de Distribuição (`dist/`)

Após executar `npm run build`, a pasta `dist/` conterá:
```
dist/
├── index.html            # Ponto de entrada SPA (com cache-control no-cache)
├── assets/               # JS e CSS com hash imutável (cache-control max-age 1 ano)
├── server.cjs            # Servidor Express compilado para Node.js
└── server.cjs.map        # Source map do servidor
```

---

## 6. Endpoints do Servidor

- **`GET /api/health`**: Verificação técnica de disponibilidade (uptime, timestamp e status `ok` sem dados pessoais).
- **`ALL /api/checkout`**: Retorna `HTTP 410 Gone` (fluxo de cobrança desativado).
- **`ALL /api/webhook`**: Retorna `HTTP 410 Gone` (webhooks de pagamento desativados).
- **`ALL /api/upload-documents`**: Retorna `HTTP 410 Gone` (upload no servidor desativado).
- **`ALL /api/generate-dossier`**: Retorna `HTTP 410 Gone` (geração no servidor desativada; PDF agora é 100% client-side).
- **`ALL /api/*`**: Qualquer outra rota de API inexistente retorna `HTTP 404 Not Found` em formato JSON.
- **`GET /*`**: Servido como Single Page Application (SPA), direcionando para `index.html`.

---

## 7. Procedimentos de Operação e Segurança

### Configuração de Proxy Reverso e HTTPS
Para publicação em produção (Nginx, Caddy ou Cloud Run):
- Configurar terminação TLS/HTTPS obrigatória com redirecionamento de HTTP para HTTPS.
- Repassar os cabeçalhos:
  - `Host: $host`
  - `X-Real-IP: $remote_addr`
  - `X-Forwarded-For: $proxy_add_x_forwarded_for`
  - `X-Forwarded-Proto: https`

### Cabeçalhos de Segurança Embutidos no Servidor
O servidor Node.js injeta por padrão:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`

### Implantação e Bloqueio de Regras do Firestore
Caso o projeto Firebase legado ainda exista na infraestrutura da GCP, as regras do Firestore em `firestore.rules` aplicam negação estrita por padrão:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```
Para implantar as regras no ambiente Firebase, execute a ferramenta de deploy de regras correspondente.

### Tratamento de Documentos e Arquivos Antigos
Arquivos preexistentes na pasta `/client_documents` ou `/uploads` não são servidos estaticamente e não possuem rota de exposição web. Caso existam registros em instâncias remotas legadas, recomenda-se a avaliação jurídica de retenção/descarte conforme a LGPD, sem apagamento acidental antes da conferência dos períodos de guarda legal.

### Procedimento de Rollback
Em caso de anomalia durante uma publicação:
1. Retornar o tráfego do proxy reverso para o container/artefato anterior.
2. Em deploys baseados em Git, reverter para a tag/commit de versão estável prévia e rebuildar:
   ```bash
   git checkout <tag-estavel>
   npm ci
   npm run build
   pm2 restart desgolpe || systemctl restart desgolpe
   ```
3. Conferir a integridade do endpoint `GET /api/health`.

---

## 8. Ficha Técnica e Contato Acadêmico

- **Instituição:** Universidade Candido Mendes (UCAM).
- **Curso:** Faculdade de Direito.
- **Disciplina:** Direito Penal.
- **Natureza:** Trabalho acadêmico independente de graduação.
- **Aviso Legal:** Esta ferramenta destina-se ao esclarecimento público e não substitui a orientação formal de advogados, da Defensoria Pública ou das autoridades policiais.
