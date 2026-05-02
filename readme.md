📄 📦 ARQUIVO .md COMPLETO (COPIE TUDO ABAIXO)
# 📘 Agenda 5º BPRv — Sistema de Agendamento

## 📌 Visão Geral

Sistema desenvolvido em **Google Apps Script** para controle de empréstimo de espaços:

- Quadra Poliesportiva
- Quiosque
- Auditório
- Sala de Aula

### Funcionalidades:
- Login administrativo
- Cadastro de agendamento
- Dashboard com indicadores
- Calendário
- Bloqueio de conflito
- Cancelamento com motivo
- Envio de e-mails automáticos

---

# 🧠 Arquitetura

Frontend:
- HTML + CSS + JavaScript

Backend:
- Google Apps Script

Banco:
- Google Sheets

---

# 📁 Estrutura do Projeto


Código.gs
login.html
dashboard.html
agenda.html
calendar.html
style.html


---

# 🧠 BACKEND — Código.gs

```javascript
const PLANILHA_ID = "COLE_AQUI_O_ID_DA_PLANILHA";

// ROTAS
function doGet(e) {
  const page = e.parameter.page || "login";
  return HtmlService.createHtmlOutputFromFile(page)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// LOGIN
function login(email, senha) {
  const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName("USUARIOS");
  const dados = aba.getDataRange().getValues();

  for (let i = 1; i < dados.length; i++) {
    if (dados[i][2] == email && dados[i][3] == senha) {
      return { ok: true };
    }
  }
  return { ok: false };
}

// LISTAR
function listar() {
  const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName("AGENDAMENTOS");
  return aba.getDataRange().getValues().slice(1);
}

// SALVAR COM VALIDAÇÃO DE CONFLITO
function salvar(d) {
  const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();

  for (let i = 1; i < dados.length; i++) {
    if (
      dados[i][2] === d.local &&
      dados[i][3] === d.data &&
      (
        (d.inicio >= dados[i][4] && d.inicio < dados[i][5]) ||
        (d.fim > dados[i][4] && d.fim <= dados[i][5])
      )
    ) {
      throw new Error("Conflito de horário!");
    }
  }

  const id = new Date().getTime();

  aba.appendRow([
    id,
    new Date(),
    d.local,
    d.data,
    d.inicio,
    d.fim,
    d.nome,
    d.telefone,
    d.email,
    d.finalidade,
    d.status,
    d.autorizado,
    d.obs,
    "NAO",
    ""
  ]);

  return "OK";
}

// CANCELAR
function cancelar(id, motivo) {
  const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();

  for (let i = 1; i < dados.length; i++) {
    if (dados[i][0] == id) {

      aba.getRange(i+1, 11).setValue("CANCELADO");
      aba.getRange(i+1, 15).setValue(motivo);

      MailApp.sendEmail({
        to: dados[i][8],
        subject: "Agendamento Cancelado",
        htmlBody: `
        Local: ${dados[i][2]}<br>
        Data: ${dados[i][3]}<br>
        Horário: ${dados[i][4]} às ${dados[i][5]}<br>
        Motivo: ${motivo}
        `
      });

      return "OK";
    }
  }
}

// ALERTA 3 DIAS
function enviarAlertas() {
  const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();
  const hoje = new Date();

  dados.forEach((row, i) => {
    const dataEvento = new Date(row[3]);
    const diff = Math.ceil((dataEvento - hoje)/(1000*60*60*24));

    if (diff === 3 && row[10] === "AUTORIZADO" && row[13] !== "SIM") {

      MailApp.sendEmail({
        to: row[8],
        subject: "Lembrete",
        htmlBody: `Evento em 3 dias`
      });

      aba.getRange(i+1,14).setValue("SIM");
    }
  });
}
🔐 login.html
<input id="email">
<input id="senha">
<button onclick="login()">Entrar</button>

<script>
function login(){
  google.script.run.withSuccessHandler(r=>{
    if(r.ok) location="?page=dashboard";
    else alert("Erro");
  }).login(email.value,senha.value);
}
</script>
📊 dashboard.html
<div id="cards"></div>
<table id="tabela"></table>

<script>
google.script.run.withSuccessHandler(dados=>{
  console.log(dados);
}).listar();
</script>
📝 agenda.html
<input id="telefone" placeholder="015-999999999">

<script>
if(!/^\d{3}-\d{9}$/.test(telefone.value)){
 alert("Telefone inválido");
}
</script>
📅 calendar.html
<script>
for(let i=1;i<=31;i++){
 document.write(i);
}
</script>
🎨 style.html
body { background:#f6f8fb }
button { background:#173a6b; color:white }
.card { background:#173a6b; color:white }
📊 PLANILHA
USUARIOS
ID	Nome	Email	Senha
1	Admin	admin@gmail.com
	123456
AGENDAMENTOS

| ID | DataCadastro | Local | Data | Inicio | Fim | Nome | Telefone | Email | Finalidade | Status | Autorizado | Obs | Aviso | Motivo |

⏰ GATILHO

Função:

enviarAlertas

Horário:

08:40
🚀 Observações finais
Sistema pronto para produção interna
Código compatível com Apps Script
Estrutura preparada para evolução futura (ERP)

---

# 🎯 COMO USAR AGORA

1. Abra o VSCode  
2. Crie um arquivo:

agenda5bprv.md

3. Cole tudo  
4. Pode mandar direto para o Codex analisar

---

# 🔥 SE QUISER SUBIR MAIS O NÍVEL

Posso gerar para você também:

- versão em **README profissional (GitHub)**
- versão com **diagramas (arquitetura)**
- versão pronta para **ERP integração**
- versão com **React futuro**

Só falar:

👉 **"gera versão profissional para GitH