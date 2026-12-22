const CONFIG = {
  whatsapp: "5541998924551", // DDI + DDD + número
  rotas: [], // {nome:"Segunda-feira", bairros:["..."]}
  horario: "",
  depoimentos: [], // {nome:"", texto:"", fonte:"https://...", autorizada:true, verificada:true}
  // Estimativas de planejamento. Ajuste com a equipe antes da divulgação.
  porPessoa: [0.1, 4, 6, 1],
  produtos: ["Bolo personalizado", "Docinhos personalizados", "Coxinhas", "Doces no pote"],
  unidades: ["kg", "un.", "un.", "un."],
  kits: { Essencial:[0], Completo:[0,1], Premium:[0,1,2], Livre:[] },
  // Valores em reais por kg ou unidade, somente se confirmados.
  precos: [null,null,null,null],
  // Desconto percentual aprovado por combinação.
  desconto: {},
  medir: null // callback opcional, ativar apenas após consentimento
};

