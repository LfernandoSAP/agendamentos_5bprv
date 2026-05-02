const PLANILHA_ID = "1ZTEsy8YPH2jW1n7OXYIyR77Geltx4N6bpE2DlkMpTOs";

// FUNÇÃO AUXILIAR: Busca a aba sem se preocupar com maiúsculas/minúsculas
function getAba(nome) {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  const abas = ss.getSheets();
  const aba = abas.find(s => s.getName().toUpperCase() === nome.toUpperCase());
  if (!aba) throw new Error("Aba '" + nome + "' não encontrada! Verifique o nome na sua planilha.");
  return aba;
}

function doGet(e) {
  const page = e.parameter.page || "login";
  // Importante: createTemplateFromFile para que o include() funcione
  return HtmlService.createTemplateFromFile(page).evaluate()
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setTitle("Agenda 5º BPRv");
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getScriptUrl() {
  return ScriptApp.getService().getUrl();
}

function login(email, senha) {
  const aba = getAba("USUARIOS");
  const dados = aba.getDataRange().getValues();
  for (let i = 1; i < dados.length; i++) {
    // Verifica email (coluna C) e senha (coluna D)
    if (dados[i][2] == email && dados[i][3] == senha) {
      return { ok: true };
    }
  }
  return { ok: false };
}

function listar() {
  const aba = getAba("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();
  if (dados.length <= 1) return [];
  return dados.slice(1); // Retorna tudo menos o cabeçalho
}

function salvar(d) {
  const aba = getAba("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();
  
  // Validação de conflito de horário
  for (let i = 1; i < dados.length; i++) {
    if (
      dados[i][2] === d.local &&
      dados[i][3] === d.data &&
      dados[i][10] !== "CANCELADO" &&
      (
        (d.inicio >= dados[i][4] && d.inicio < dados[i][5]) ||
        (d.fim > dados[i][4] && d.fim <= dados[i][5]) ||
        (d.inicio <= dados[i][4] && d.fim >= dados[i][5])
      )
    ) {
      throw new Error("Conflito de horário! Já existe um agendamento para este local e horário.");
    }
  }

  const id = new Date().getTime();
  aba.appendRow([
    id,
    new Date(), // Data do cadastro
    d.local,
    d.data,
    d.inicio,
    d.fim,
    d.nome,
    d.telefone,
    d.email,
    d.finalidade,
    "PENDENTE", 
    "NAO", 
    d.obs || "",
    "NAO",
    ""
  ]);
  return "OK";
}

function cancelar(id, motivo) {
  const aba = getAba("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();
  for (let i = 1; i < dados.length; i++) {
    if (dados[i][0] == id) {
      aba.getRange(i+1, 11).setValue("CANCELADO");
      aba.getRange(i+1, 15).setValue(motivo);
      try {
        MailApp.sendEmail({
          to: dados[i][8],
          subject: "Agendamento Cancelado - 5º BPRv",
          htmlBody: `Olá, seu agendamento foi cancelado.<br>Local: ${dados[i][2]}<br>Data: ${dados[i][3]}<br>Motivo: ${motivo}`
        });
      } catch(e) {
        console.log("Erro ao enviar email: " + e.message);
      }
      return "OK";
    }
  }
}

function enviarAlertas() {
  const aba = getAba("AGENDAMENTOS");
  const dados = aba.getDataRange().getValues();
  const hoje = new Date();
  hoje.setHours(0,0,0,0);

  dados.forEach((row, i) => {
    if(i === 0) return;
    let dataEventoStr = row[3].toString();
    // Tenta converter a data da planilha
    let dataEvento = new Date(dataEventoStr);
    
    if(!isNaN(dataEvento.getTime())) {
      dataEvento.setHours(0,0,0,0);
      let diff = Math.ceil((dataEvento - hoje)/(1000*60*60*24));
      
      // Alerta de 3 dias para agendamentos autorizados
      if (diff === 3 && row[10] === "AUTORIZADO" && row[13] !== "SIM") {
        try {
          MailApp.sendEmail({
            to: row[8],
            subject: "Lembrete de Agendamento - 5º BPRv",
            htmlBody: `Olá, este é um lembrete que seu agendamento no ${row[2]} está confirmado para daqui a 3 dias!`
          });
          aba.getRange(i+1, 14).setValue("SIM");
        } catch(e) {
          console.log("Erro ao enviar alerta: " + e.message);
        }
      }
    }
  });
}
