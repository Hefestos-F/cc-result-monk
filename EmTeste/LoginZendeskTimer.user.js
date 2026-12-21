// ==UserScript==
// @name         LoginZendeskTimerChat\EmTeste
// @namespace    https://github.com/Hefestos-F/cc-result-monk
// @version      0.0.0.0
// @description  that's all folks!
// @author       almaviva.fpsilva
// @match        https://smileshelp.zendesk.com/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @updateURL    https://raw.githubusercontent.com/Hefestos-F/cc-result-monk/main/EmTeste/LoginZendeskTimer.user.js
// @downloadURL  https://raw.githubusercontent.com/Hefestos-F/cc-result-monk/main/EmTeste/LoginZendeskTimer.user.js
// @grant        GM_openInTab
// @run-at       document-idle

// ==/UserScript==

(function () {
  let configUser = {};

  const configUserPadrao = {
    TempoEscaladoHoras: "08:12:00", // Horário alvo do escalonado (HH:MM:SS)
    LogueManual: 0,
    SomEstouro: 1,
    notiEstouro: 1,
    OBS_ATIVO: 1,
    logueSalvo: 1,
    tempoLanche: "01:00:00",
    tempoDescanso: "00:10:00",
    tempoAlmoco: "01:00:00",
  };

  const config = {
    logueEntreDatas: 0,
    pausalimitada: 0,
    TesteHora: 0,
    valorTeste: "-03:00",
    VoltarPad: 0,
    NomeAt: "",
    DEBOUNCE_MS: 300,
    versionSalva: 0,
  };

  const configPadrao = {
    logueEntreDatas: 0,
    pausalimitada: 0,
    TesteHora: 0,
    valorTeste: "-03:00",
    VoltarPad: 0,
    NomeAt: "",
    DEBOUNCE_MS: 300,
    versionSalva: GM_info.script.version,
  };

  const stt = {
    observa: 1,
    Status: "",
    andament: 1,
    ocultarValor: 0,
    Estouro: 0,
    AbaPausas: 0,
    AbaConfig: 0,
    AbaOutros: 0,
    tempoCumprido: 0,
    temHorasExtras: 0,
    bipando: 0,
    BeepRet: 0,
    Encontrado: 0,
    apausaAnt: "",
    Atencao: 0,
    AtencaoAnt: 0,
    ForceSalv: 0,
    idSelecionado: {},
    StatusTk: {},
    tentativaNome: 0,
    seFalharAnt: 0,
    seFalhar: 0,
    GetInicial: 0,
    eMeuIg: 0,
    PrimeiroEnc: 0,
    BuscaAg: 0,
    maximoDeSom: null,
    InicioCodigo: 1,
  };

  const TempoPausas = {
    Logou: 0,
    LogouA: 0,
    Logado: 0,
    LogadoSomas: 0,
    Saida: 0,
    SaidaA: 0,
    Falta: 0,
    Online: 0,
    Time: 0,
    Estouro: 0,
  };

  const DDPausa = {
    oDispo: "",
    statusAtual: "",
    inicioDispo: 0,
    numero: 1,
    inicioUltimaP: 0,
    inicioUltimaPa: 0,
    StatusANT: "",
    apausaAnt: "",
    NdeIdAtivo: 0,
  };

  /**
   * Ccor - Cores usadas na interface (valores em hex)
   */
  const Ccor = {
    Alerta: "#992e2e",
    Aviso: "#c97123ff",
    Contagem: "darkcyan",
    MetaTMA: "#229b8d",
    destaque: "#1b81ff",
    Principal: "#4c95bd",
    AreaAr: "#337091",
    Config: "#96a8bb",
    Varian: "",
    TVarian: "",
  };

  /**
   * PCcor - Cores padrão (backup)
   */
  const CorPad = {
    Alerta: "#992e2e",
    Aviso: "#c97123ff",
    Contagem: "darkcyan",
    MetaTMA: "#229b8d",
    destaque: "#1b81ff",
    Principal: "#4c95bd",
    AreaAr: "#337091",
    Config: "#96a8bb",
    Varian: "",
    TVarian: "",
  };

  const statusPermit = [
    "Online",
    "Ausente",
    "Apenas",
    "Offline",
    "Almoço",
    "Descanso",
    "Lanche",
    "Pausa",
    "Pré",
    "Treinamento",
  ];

  const outrav = ["RESOLVIDO", "FECHADO", "NOVO"];

  const asAbas = [
    { id: "CaixaConfig", chave: "AbaConfig" },
    { id: "CaiDPa", chave: "AbaPausas" },
    { id: "CaiOutro", chave: "AbaOutros" },
  ];

  const AsMud = {};

  // Chaves usadas no IndexedDB/local storage
  const ChavePausas = "DadosDePausas";
  const ChaveConfig = "Configuções";
  const ChavelogueManu = "LogueManual";
  const ChavePrimLogue = "PrimeiroLogue";
  const ChavePrimLogueOntem = "PrimeiroLogueOntem";

  // Variáveis que receberão dados recuperados do banco local (indexedDB)
  let dadosdePausas;
  let dadosSalvosConfi;
  let dadosPrimLogue;
  let dadosPrimLogueOnt;
  let dadosLogueManu;

  // Configuração do IndexedDB
  const nomeBD = "MeuBDZen";
  const StoreBD = "LogueMonk";

  // ========= LOG UTILS =========

  const PreFixo = "Zend Hefesto Log:";

  function Hlog(...args) {
    console.log(PreFixo, ...args);
  }
  function Hwarn(...args) {
    console.warn(PreFixo, ...args);
  }
  function Herror(...args) {
    console.error(PreFixo, ...args);
  }
  function Hdebug(...args) {
    console.debug(PreFixo, ...args);
  }
  function Hinfo(...args) {
    console.info(PreFixo, ...args);
  }

  function verConfig() {
    function combinar(padrao, usuario) {
      const resultado = { ...padrao };

      for (const chave of Object.keys(usuario)) {
        if (
          resultado[chave] !== null &&
          usuario[chave] !== null &&
          typeof resultado[chave] === "object" &&
          typeof usuario[chave] === "object" &&
          !Array.isArray(resultado[chave]) &&
          !Array.isArray(usuario[chave])
        ) {
          resultado[chave] = combinar(resultado[chave], usuario[chave]);
        } else {
          resultado[chave] = usuario[chave];
        }
      }

      return resultado;
    }

    return combinar(configUserPadrao, configUser);
  }

  RecuperarTVariaveis();

  /**
   * RecuperarTVariaveis - recupera as variáveis persistidas do indexedDB
   * - Tenta recuperar vários conjuntos de dados e registra erros quando ocorrerem
   */
  async function RecuperarTVariaveis() {
    try {
      dadosdePausas = await RecDadosindexdb(ChavePausas);
      Hdebug("Encontrados em dadosdePausas:", dadosdePausas);
    } catch (e) {
      Herror("Erro ao recuperar dadosdePausas:", e);
    }

    try {
      dadosSalvosConfi = await RecDadosindexdb(ChaveConfig);
      Hdebug("Encontrados em dadosSalvosConfi:", dadosSalvosConfi);
    } catch (e) {
      Herror("Erro ao recuperar dadosSalvosConfi:", e);
    }

    try {
      dadosPrimLogue = await RecDadosindexdb(ChavePrimLogue);
      Hdebug("Encontrados em dadosPrimLogue:", dadosPrimLogue);
    } catch (e) {
      Herror("Erro ao recuperar dadosPrimLogue:", e);
    }

    try {
      dadosLogueManu = await RecDadosindexdb(ChavelogueManu);
      Hdebug("Encontrados em dadosLogueManu:", dadosLogueManu);
    } catch (e) {
      Herror("Erro ao recuperar dadosLogueManu:", e);
    }

    try {
      dadosPrimLogueOnt = await RecDadosindexdb(ChavePrimLogueOntem);
      Hdebug("Encontrados em dadosPrimLogueOnt:", dadosPrimLogueOnt);
    } catch (e) {
      Herror("Erro ao recuperar dadosPrimLogueOnt:", e);
    }
    await SalvandoVariConfig(0);
    await verifiDataLogue();
    await verifLogueManual();
    criarObjetoFlutuante();
  }

  function observarItem(aoMudar, target = document.body) {
    const observer = new MutationObserver(() => {
      if (stt.andament) {
        stt.andament = 0;

        const BOTAO_SELECTOR = '[data-test-id="toolbar-profile-menu-button"]';
        const OBtao = document.querySelector(BOTAO_SELECTOR);

        if (OBtao) {
          aoMudar();
        } else {
          (async () => {
            Hlog(`Mais 3s`);
            await sleep(3000);
            stt.andament = 1;
          })();
        }
      }
      if (stt.observa === 0) observer.disconnect();
    });

    observer.observe(target, { childList: true, subtree: true });
    return observer;
  }

  async function getNomeDUsuario() {
    const SELECTOR_CONTAINER =
      '[data-garden-id="navigation.profile-menu-item-group-content-detail"] div';

    const BOTAO_SELECTOR = '[data-test-id="toolbar-profile-menu-button"]';

    // Tenta buscar o texto
    const getTexto = () => {
      const container = document.querySelector(SELECTOR_CONTAINER);
      return container?.textContent?.trim() || "";
    };

    // Primeira tentativa
    let texto = getTexto();
    if (texto) return texto;

    // Se não encontrou texto, tenta clicar no botão
    const oBotao = document.querySelector(BOTAO_SELECTOR);
    if (!oBotao) return null;

    oBotao.click();

    // Clica 3 vezes, com 1 segundo entre cada clique
    for (let i = 0; i < 3; i++) {
      await sleep(1000);
      texto = getTexto();
      if (texto) {
        oBotao.click();
        return texto;
      }
    }

    // Se depois de tudo ainda não encontrou
    return texto || null;
  }

  function getAltFromToolbarProfile() {
    const container = document.querySelector(
      '[data-test-id="toolbar-profile-menu-button"]',
    );

    const iconDois = document.querySelector(
      '[data-garden-id="avatars.status_indicator"]',
    );

    if (!container || !iconDois) return null;

    const elComAlt = container.querySelector("[alt]");

    if (elComAlt) return elComAlt.getAttribute("alt");

    const opai = iconDois.parentElement;

    const outroNome = opai.querySelector("[aria-label]");

    return outroNome ? outroNome.getAttribute("aria-label") : null;
  }

  function getTypographySpanByProfileAlt() {
    const alt = config.NomeAt;
    if (!alt) return null;

    // Encontra elementos cujo texto seja exatamente igual ao alt
    const itens = [...document.querySelectorAll("*")].filter(
      (el) => el.textContent?.trim() === alt,
    );

    if (!itens.length) return null;

    let ocorreto = null;
    itens.forEach((s) => {
      // spans no mesmo container
      const noPai = s.parentElement?.querySelector(
        'span[data-garden-id="typography.font"]',
      );
      if (noPai) ocorreto = noPai;
    });

    //Hlog(ocorreto);

    return ocorreto;
  }

  observarItem(() => {
    const el = getTypographySpanByProfileAlt();

    if (!el) {
      Hlog("Alteração aconteceu, mas ainda sem status");
      DDPausa.statusAtual = "---";

      return (async () => {
        if (!config.NomeAt && stt.BuscaAg < 10) {
          stt.BuscaAg++;
          const a = await getNomeDUsuario();
          if (a) {
            config.NomeAt = a;
            SalvandoVariConfig(1);
          }
          Hlog(
            a ? `Nome encontrado: ${a}` : `Nome não encontrado ${stt.BuscaAg}`,
          );
          await sleep(1000);
        }
        return (stt.andament = 1);
      })();
    }

    const dsaTT = formatPrimeiroNome(el.textContent.trim());

    let oiteme = 0;
    statusPermit.forEach((s) => {
      if (normalizeNome(s) === normalizeNome(dsaTT)) oiteme = 1;
    });

    if (!oiteme) return (stt.andament = 1);

    //Hlog(`DDPausa.statusAtual: "${dsaTT}"`);
    DDPausa.statusAtual = dsaTT;

    if (DDPausa.statusAtual === "Pausa") DDPausa.statusAtual = "Particular";
    //Hlog(`Status: ${statusAtual}`);

    // Se não mudou, não faz nada

    if (DDPausa.StatusANT === DDPausa.statusAtual) {
      return (stt.andament = 1);
    }

    // ==========================================================
    // 3) Atualiza status anterior
    // ==========================================================

    Hlog(`Troca de Status: ${DDPausa.statusAtual} / ant: ${DDPausa.StatusANT}`);
    DDPausa.StatusANT = DDPausa.statusAtual;

    // Helpers
    const duracaoPrevistaPorStatus = (s) => {
      //verConfig().tempoLanche /  verConfig().tempoAlmoco / verConfig().tempoDescanso
      if (s.includes("Lanche")) return verConfig().tempoLanche;
      if (s.includes("Almoço")) return verConfig().tempoAlmoco;
      if (s.includes("Descanso")) return verConfig().tempoDescanso;
      //if (s.includes("Disponivel")) return "00:00:30";
      return null;
    };

    // Executa sem estourar "Uncaught (in promise)"
    (async () => {
      // ==========================================================
      // 1) FECHAR pausa atual (registro do DDPausa.numero atual)
      //    - Faz sentido quando:
      //      a) houve uma pausa aberta antes (existe "inicio")
      //      b) e estamos mudando de status (já garantimos que mudou)
      // ==========================================================
      // Tentamos fechar o registro atual (se tiver inicio salvo)
      // OBS: isso mantém seu comportamento de "fecha pausa atual" a cada mudança
      // (desde que exista início registrado).
      const inicioObj = await getValorDadosPausa(DDPausa.numero, "inicio"); // {data,hora} ou undefined

      const duracaoObj = await getValorDadosPausa(DDPausa.numero, "duracao"); // {data,hora} ou undefined

      //Hlog(`fimObj: ${JSON.stringify(fimObj)}`);
      const agora = gerarDataHora(); // { data, hora }

      Hlog(`id:${DDPausa.numero}, inicioObj: ${JSON.stringify(inicioObj)}`);
      if (inicioObj && duracaoObj === "---" && DDPausa.numero !== 0) {
        // Salva fim (objeto)
        await atualizarCampos(DDPausa.numero, "fim", agora);

        config.pausalimitada = 0;
        stt.Estouro = 0;

        SalvandoVariConfig(1);
        // Calcula duração real (string HH:MM:SS)
        const duracaoReal = calcularDuracao(inicioObj, agora);
        await atualizarCampos(DDPausa.numero, "duracao", duracaoReal);

        Hlog(`fim: ${JSON.stringify(agora)}`);
        TempoPausas.Online = somarDuracoes().totalSegundos;
      }

      // Só executa lógica se NÃO estiver Offline e se houve mudança
      if (DDPausa.statusAtual.includes("Offline")) {
        Hlog(`Inclui Off ${DDPausa.statusAtual}`);
        return (stt.andament = 1);
      }

      // Seu comentário original: "Se for abrir nova pausa, incremente o id"
      DDPausa.numero += 1;
      if (DDPausa.numero > 100) DDPausa.numero = 1;

      const duracaoPrevista = duracaoPrevistaPorStatus(DDPausa.statusAtual);
      let fimPrevistoObj = null;

      if (duracaoPrevista) {
        config.pausalimitada = 1;
        // exibirHora soma duracaoPrevista ao "agora"
        fimPrevistoObj = exibirHora(agora, 1, duracaoPrevista); // retorna {data,hora}
        TempoPausas.Estouro = exibirHora(fimPrevistoObj, 0, "00:00:20");
      }

      DDPausa.inicioUltimaP = agora;

      SalvandoVariConfig(1);

      //Hlog(`TempoPausas: ${JSON.stringify(TempoPausas)}`);
      // Cria/atualiza pausa no array + IndexedDB
      await AddouAtualizarPausas(
        DDPausa.numero,
        DDPausa.statusAtual,
        agora, // inicio: {data,hora}
        fimPrevistoObj || "---", // fim previsto: {data,hora} ou null
        "---", // duracao prevista: "HH:MM:SS" ou "---"
      );
    })().catch((err) => Herror("erro no observer async:", err));
    stt.andament = 1;
  });

  async function verifiDataLogue(x = 0) {
    const as = gerarDataHora();
    const is = "23:59:59";
    //as.hora = is;
    const e = exibirHora(as, 0, is);

    let y = 0;
    if (
      !dadosPrimLogue ||
      (dadosPrimLogue.data !== as.data && dadosPrimLogue.data !== e.data)
    ) {
      y = 1;
    }

    const b = exibirHora(dadosPrimLogue, 1, verConfig().TempoEscaladoHoras);

    config.logueEntreDatas = dadosPrimLogue.data !== b.data ? 1 : 0;
    if (!config.logueEntreDatas && dadosPrimLogue.data !== as.data) {
      y = 1;
    }
    if (y) {
      ApagarChaveIndexDB(ChavePausas);
      dadosPrimLogue = "-?-";
      dadosdePausas = [];
      config.NomeAt = "";
      for (const chave in TempoPausas) {
        TempoPausas[chave] = 0;
      }
      for (const chave in DDPausa) {
        DDPausa[chave] = 0;
      }

      await SalvandoVariConfig(1);
      x = 1;
    }

    Hlog(`
      config.logueEntreDatas = ${config.logueEntreDatas} /
      dadosPrimLogue.data = ${dadosPrimLogue.data} /
      b.data = ${b.data}
      `);

    if (x) await AddOuAtuIindexdb(ChavePrimLogue, dadosPrimLogue);
  }

  async function verifLogueManual() {
    const hoje = new Date();
    const hojeFormatado = hoje.toISOString().split("T")[0];
    const ontem = new Date(hoje);
    ontem.setDate(hoje.getDate() - 1);
    const ontemFormatado = ontem.toISOString().split("T")[0];
    const agora = gerarDataHora();

    if (
      !dadosLogueManu ||
      (dadosLogueManu.data !== hojeFormatado &&
        dadosLogueManu.data !== ontemFormatado)
    ) {
      dadosLogueManu = agora;
      AddOuAtuIindexdb(ChavelogueManu, dadosLogueManu);
      configUser.LogueManual = 0;
      SalvandoVariConfig(1);
      Hlog(`verConfig().LogueManual 0`);
    }
  }

  //Funçoes genericas de assitencia >>>

  function isoParaDataHora(iso) {
    if (!iso) return { data: "", hora: "" };

    // Detecta R ou A no final
    let sufixo = "";
    if (/[RA]$/.test(iso)) {
      sufixo = iso.slice(-1); // "R" ou "A"
      iso = iso.slice(0, -1); // remove a letra
    }

    const dois = (n) => String(n).padStart(2, "0");

    let d;

    if (sufixo === "A") {
      // ⇨ ABSOLUTE = usar o horário exatamente como está
      // criar Date, mas depois ignorar a conversão
      const raw = iso.split("T");
      const [ano, mes, dia] = raw[0].split("-");
      const [h, m, s] = raw[1].split(":");

      const data = `${ano}-${mes}-${dia}`;
      const hora = `${h}:${m}:${s.slice(0, 2)}`;

      return { data, hora };
    } else {
      // ⇨ RELATIVE ou genérico = converter para local
      d = new Date(iso);

      const data = `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
      const hora = `${dois(d.getHours())}:${dois(d.getMinutes())}:${dois(d.getSeconds())}`;

      return { data, hora };
    }
  }

  function converterParaSegundos(tempo) {
    // Mais tolerante: aceita "HH:MM:SS", "MM:SS" e números; retorna segundos inteiros.
    if (tempo == null || tempo === "") return 0;
    if (typeof tempo === "number") return Math.floor(tempo);
    if (typeof tempo === "string") {
      const parts = tempo
        .trim()
        .split(":")
        .map((p) => Number(p.trim()));
      if (parts.length === 3) {
        const [h, m, s] = parts;
        return (
          (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0)
        );
      }
      if (parts.length === 2) {
        const [m, s] = parts;
        return (Number(m) || 0) * 60 + (Number(s) || 0);
      }
      if (/^\d+$/.test(tempo.trim())) {
        return Number(tempo.trim());
      }
    }
    return 0;
  }

  function converterParaTempo(input) {
    if (input == null) return "00:00:00";

    // aceita número (segundos) ou string ("HH:MM:SS" / "MM:SS" / "SS")
    let total = Number(input);

    if (Number.isNaN(total)) {
      if (typeof input === "string" && input.includes(":")) {
        const parts = input.split(":").map((p) => Number(p.trim()));
        if (parts.length === 3) {
          total = parts[0] * 3600 + parts[1] * 60 + parts[2];
        } else if (parts.length === 2) {
          total = parts[0] * 60 + parts[1];
        } else {
          total = 0;
        }
      } else {
        // caso seja string só com segundos ("15", "90") ou inválida
        const onlyNum = Number(String(input).trim());
        total = Number.isFinite(onlyNum) ? onlyNum : 0;
      }
    }

    // normaliza para inteiro e evita negativo
    total = Math.max(0, Math.floor(total));

    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const segundos = total % 60;

    return (
      String(horas).padStart(2, "0") +
      ":" +
      String(minutos).padStart(2, "0") +
      ":" +
      String(segundos).padStart(2, "0")
    );
  }

  /**
   * Retorna a primeira parte do texto até o primeiro delimitador:
   * - espaço(s)
   * - pipe: |
   * - hífen: -
   *
   * Depois normaliza para: PrimeiraLetraMaiúscula + restante minúsculo.
   * Exemplos:
   *  - "Abobora|abacaxi" -> "Abobora"
   *  - "Abobora-abacaxi" -> "Abobora"
   *  - "  MARIA-joana  " -> "Maria"
   *  - "José Silva"      -> "José"
   */
  const formatPrimeiroNome = (txt) => {
    const t = (txt ?? "").trim();
    if (!t) return "";

    // Divide no primeiro espaço, pipe (|) ou hífen (-)
    // O modificador 'u' garante suporte Unicode
    const first = t.split(/[|\-\s]+/u)[0];

    // Normaliza: primeira letra maiúscula, restante minúsculo
    const lower = first.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * exibirHora(a, op, b)
   * a: {hora:"HH:MM:SS", data:"YYYY-MM-DD" | "DD/MM/YYYY"}
   * b: {hora:"HH:MM:SS", data:"YYYY-MM-DD" | "DD/MM/YYYY"}
   * op: 1 para soma (a + b), 0 para subtração (a - b)
   * Retorna: {hora:"HH:MM:SS", data:"(mesmo formato de a)"}
   */
  function exibirAHora(a, op, b) {
    const pad2 = (n) => String(n).padStart(2, "0");

    const isISO = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);
    const isBR = (d) => /^\d{2}\/\d{2}\/\d{4}$/.test(d);

    function parseDate(d) {
      if (isISO(d)) {
        const [Y, M, D] = d.split("-").map(Number);
        return new Date(Y, M - 1, D);
      }
      if (isBR(d)) {
        const [D, M, Y] = d.split("/").map(Number);
        return new Date(Y, M - 1, D);
      }
      throw new Error(
        `Formato de data inválido "${d}". Use YYYY-MM-DD ou DD/MM/YYYY .`,
      );
    }

    function formatDate(date, keepISO) {
      const Y = date.getFullYear();
      const M = pad2(date.getMonth() + 1);
      const D = pad2(date.getDate());
      return keepISO ? `${Y}-${M}-${D}` : `${D}/${M}/${Y}`;
    }

    function parseTime(h) {
      if (!/^\d{2}:\d{2}:\d{2}$/.test(h)) {
        throw new Error(`Formato de hora inválido "${h}". Use HH:MM:SS.`);
      }
      const [HH, MM, SS] = h.split(":").map(Number);
      if (HH < 0 || HH > 23 || MM < 0 || MM > 59 || SS < 0 || SS > 59) {
        throw new Error("Hora fora do intervalo válido.");
      }
      return { HH, MM, SS };
    }

    function toEpochMs(obj) {
      const dt = parseDate(obj.data);
      const { HH, MM, SS } = parseTime(obj.hora);
      dt.setHours(HH, MM, SS, 0); // local time
      return dt.getTime();
    }

    if (typeof op !== "number" || (op !== 0 && op !== 1)) {
      throw new Error(
        "Operação inválida. Use 1 para soma ou 0 para subtração.",
      );
    }

    const keepISO = isISO(a.data);
    const epochA = toEpochMs(a);
    const epochB = toEpochMs(b);

    let outHora, outData;

    if (op === 1) {
      // Soma: adiciona o "tempo" de b como delta a 'a'
      const midnightB = new Date(parseDate(b.data));
      midnightB.setHours(0, 0, 0, 0);
      const deltaB = toEpochMs(b) - midnightB.getTime(); // ms desde meia-noite
      const resultDate = new Date(epochA + deltaB);
      outHora = `${pad2(resultDate.getHours())}:${pad2(
        resultDate.getMinutes(),
      )}:${pad2(resultDate.getSeconds())}`;
      outData = formatDate(resultDate, keepISO);
    } else {
      // Subtração (delta de tempo): usa UTC para evitar offset do fuso
      let diffMs = epochA - epochB;
      const sign = diffMs < 0 ? -1 : 1;
      diffMs = Math.abs(diffMs);

      const h = Math.floor(diffMs / 3600000);
      const m = Math.floor((diffMs % 3600000) / 60000);
      const s = Math.floor((diffMs % 60000) / 1000);

      // Se quiser sinal, pode incorporar ao formato. Aqui retornamos só o valor absoluto.
      outHora = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;

      // Para delta, manter a data de 'a' (ou escolha outra regra, se preferir)
      outData = a.data;
    }

    return { hora: outHora, data: outData };
  }

  function exibirHora(horaedataparacalculo, maisoumenos, valordeacrecimo) {
    // --- Parsers de data/hora flexíveis ---
    function parseDateFlexible(dateStr) {
      const s = String(dateStr || "").trim();

      // YYYY-MM-DD
      let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) return { year: +m[1], month: +m[2], day: +m[3] };

      // DD/MM/YYYY
      m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (m) return { year: +m[3], month: +m[2], day: +m[1] };

      return null;
    }

    function parseTimeFlexible(timeStr) {
      const m = String(timeStr || "")
        .trim()
        .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
      if (!m) return { hh: 0, mm: 0, ss: 0 };
      return { hh: +m[1], mm: +m[2], ss: m[3] ? +m[3] : 0 };
    }

    // --- Constrói Date a partir de {data, hora} ---
    function buildDateTime(obj) {
      const d = parseDateFlexible(obj?.data || "");
      const t = parseTimeFlexible(obj?.hora || "00:00:00");
      if (!d) return new Date(); // fallback: agora

      let { year, month, day } = d;
      let { hh, mm, ss } = t;

      // Trate "24:00:00" como 00:00:00 do dia seguinte
      if (hh === 24) {
        hh = 0;
        const tmp = new Date(year, month - 1, day);
        tmp.setDate(tmp.getDate() + 1);
        year = tmp.getFullYear();
        month = tmp.getMonth() + 1;
        day = tmp.getDate();
      }

      return new Date(year, month - 1, day, hh, mm, ss);
    }

    // --- Offset string "+HH:MM[:SS]" | "-HH:MM[:SS]" => segundos ---
    function parseOffset(offsetStr) {
      const m = String(offsetStr || "").match(
        /^([+-])(\d{1,2}):(\d{2})(?::(\d{2}))?$/,
      );
      if (!m) return 0;
      const sign = m[1] === "-" ? -1 : 1;
      const h = +m[2],
        mi = +m[3],
        s = m[4] ? +m[4] : 0;
      return sign * (h * 3600 + mi * 60 + s);
    }

    // --- Duração em segundos a partir de string ou objeto absoluto ---
    // String "HH:MM[:SS]" => duração direta
    // Objeto {data, hora} => usa a diferença ABS entre val e base (1º parâmetro)
    function durationFromAbsoluteOrString(val, baseObj) {
      if (typeof val === "string") {
        const t = parseTimeFlexible(val);
        return t.hh * 3600 + t.mm * 60 + t.ss;
      }
      if (typeof val === "object" && val) {
        const dVal = buildDateTime(val);
        const dBase = buildDateTime(
          baseObj || { data: "1970-01-01", hora: "00:00:00" },
        );
        return Math.abs(Math.floor((dVal.getTime() - dBase.getTime()) / 1000));
      }
      return 0;
    }

    // --- Formata retorno {data:'YYYY-MM-DD', hora:'HH:MM:SS'} em fuso local ---
    function formatObj(date) {
      const data = `${date.getFullYear()}-${String(
        date.getMonth() + 1,
      ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      const hora = `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes(),
      ).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
      return { data, hora };
    }

    // --- Determina offset em segundos ---
    let offsetSec = 0;

    // Caso 1: maisoumenos é uma offset string e não há 3º parâmetro
    if (typeof maisoumenos === "string" && valordeacrecimo === undefined) {
      offsetSec = parseOffset(maisoumenos);
    } else {
      // Caso 2: sinal via maisoumenos (false/0/"0" => negativo; demais => positivo)
      const dur = durationFromAbsoluteOrString(
        valordeacrecimo || "00:00:00",
        horaedataparacalculo,
      );
      const isNegative =
        maisoumenos === false ||
        (typeof maisoumenos === "number" && Number(maisoumenos) === 0) ||
        (typeof maisoumenos === "string" && maisoumenos === "0");
      const sign = isNegative ? -1 : 1;
      offsetSec = sign * dur;
    }

    const base = buildDateTime(horaedataparacalculo);
    const adjusted = new Date(base.getTime() + offsetSec * 1000);
    return formatObj(adjusted);
  }

  /**
   * Encurta um tempo para o menor formato possível.
   * Entrada: "HH:MM:SS" | "MM:SS" | "SS" (string) OU número de segundos (inteiro).
   * Saída: "HH:MM:SS" | "MM:SS" | "SS"
   */
  function tempoEncurtado(input) {
    // --- Normaliza entrada para total de segundos (inteiro) ---
    let totalSeg;

    if (typeof input === "number" && Number.isFinite(input)) {
      totalSeg = Math.trunc(input);
    } else if (typeof input === "string") {
      const str = input.trim();
      // Detecta sinal
      const negativo = str.startsWith("-");
      const limpo = negativo ? str.slice(1) : str;

      const partes = limpo.split(":").map((p) => p.trim());
      if (partes.some((p) => p === "" || isNaN(Number(p)))) {
        throw new Error(`Formato inválido: "${input}"`);
      }

      let h = 0,
        m = 0,
        s = 0;
      if (partes.length === 3) {
        [h, m, s] = partes.map(Number);
      } else if (partes.length === 2) {
        [m, s] = partes.map(Number);
      } else if (partes.length === 1) {
        [s] = partes.map(Number);
      } else {
        throw new Error(`Formato inválido: "${input}"`);
      }

      if (m < 0 || s < 0 || h < 0)
        throw new Error(
          `Valores negativos não são permitidos nas partes: "${input}"`,
        );
      if (m >= 60 || s >= 60) {
        // Aceitamos mm/ss >= 60? Se preferir, pode normalizar; aqui vamos rejeitar:
        // para normalizar, comente o throw e deixe passar (iremos somar abaixo).
        // throw new Error(`Minutos/segundos devem ser < 60: "${input}"`);
      }

      totalSeg = h * 3600 + m * 60 + s;
      if (negativo) totalSeg = -totalSeg;
    } else {
      throw new Error(
        'Entrada deve ser string "HH:MM:SS" | "MM:SS" | "SS" ou número de segundos.',
      );
    }

    // --- Constrói saída no menor formato possível ---
    const negativo = totalSeg < 0;
    const abs = Math.abs(totalSeg);

    const horas = Math.floor(abs / 3600);
    const minutos = Math.floor((abs % 3600) / 60);
    const segundos = abs % 60;

    const pad2 = (n) => String(n).padStart(2, "0");

    let corpo;
    if (horas > 0) {
      corpo = `${horas}:${pad2(minutos)}:${pad2(segundos)}`;
    } else if (minutos > 0) {
      corpo = `${minutos}:${pad2(segundos)}`;
    } else {
      corpo = `${segundos}`; // sem zero-padding em SS puro
    }

    return negativo ? `-${corpo}` : corpo;
  }

  function gerarDataHoraAtual() {
    const agora = new Date();

    const hora = agora.toLocaleTimeString("pt-BR", { hour12: false });
    const data = agora.toISOString().split("T")[0];

    return {
      hora: hora,
      data: data,
    };
  }

  /**
   * Escurece uma cor (hex, rgb, rgba) reduzindo cada canal por uma fração.
   * @param {string} color - Ex: "#229b8d", "#2a9", "rgb(34,155,141)", "rgba(34,155,141,0.8)"
   * @param {number} intensidade - Valor entre 0 e 1 (0.15 = 15% mais escuro)
   * @returns {string} - Cor no mesmo formato de entrada (hex volta como #rrggbb)
   */
  function escurecer(color, intensidade = 0.3) {
    if (typeof color !== "string") throw new TypeError("Cor deve ser string");
    const amt = clamp(intensidade, 0, 1);

    // Normaliza e detecta formato
    const c = color.trim();
    if (c.startsWith("#")) {
      const { r, g, b } = hexToRgb(c);
      const { r: nr, g: ng, b: nb } = darkenRgb({ r, g, b }, amt);
      return rgbToHex(nr, ng, nb);
    }

    if (c.toLowerCase().startsWith("rgb(")) {
      const { r, g, b } = parseRgb(c);
      const { r: nr, g: ng, b: nb } = darkenRgb({ r, g, b }, amt);
      return `rgb(${nr}, ${ng}, ${nb})`;
    }

    if (c.toLowerCase().startsWith("rgba(")) {
      const { r, g, b, a } = parseRgba(c);
      const { r: nr, g: ng, b: nb } = darkenRgb({ r, g, b }, amt);
      return `rgba(${nr}, ${ng}, ${nb}, ${a})`;
    }

    throw new Error(
      "Formato de cor não suportado. Use hex (#rrggbb, #rgb), rgb() ou rgba().",
    );

    // === Helpers ===

    function clamp(v, min, max) {
      return Math.min(Math.max(v, min), max);
    }

    function hexToRgb(hex) {
      let h = hex.replace("#", "").trim();
      if (h.length === 3) {
        // #abc -> #aabbcc
        h = h
          .split("")
          .map((ch) => ch + ch)
          .join("");
      }
      if (!/^[0-9a-f]{6}$/i.test(h)) {
        throw new Error("Hex inválido.");
      }
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      return { r, g, b };
    }

    function rgbToHex(r, g, b) {
      const toHex = (n) => n.toString(16).padStart(2, "0");
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function parseRgb(str) {
      // rgb(34, 155, 141)
      const m = str.match(
        /rgb\s*\(\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*\)/i,
      );
      if (!m) throw new Error("rgb() inválido.");
      const r = clamp(parseInt(m[1], 10), 0, 255);
      const g = clamp(parseInt(m[2], 10), 0, 255);
      const b = clamp(parseInt(m[3], 10), 0, 255);
      return { r, g, b };
    }

    function parseRgba(str) {
      // rgba(34, 155, 141, 0.8)
      const m = str.match(
        /rgba\s*\(\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*,\s*(\d*\.?\d+)\s*\)/i,
      );
      if (!m) throw new Error("rgba() inválido.");
      const r = clamp(parseInt(m[1], 10), 0, 255);
      const g = clamp(parseInt(m[2], 10), 0, 255);
      const b = clamp(parseInt(m[3], 10), 0, 255);
      const a = clamp(parseFloat(m[4]), 0, 1);
      return { r, g, b, a };
    }

    function darkenRgb({ r, g, b }, frac) {
      // Estrategia simples: multiplicar cada canal por (1 - frac)
      // Mantém o tom geral e reduz brilho de forma previsível.
      const f = 1 - frac;
      const dr = Math.round(r * f);
      const dg = Math.round(g * f);
      const db = Math.round(b * f);
      return {
        r: clamp(dr, 0, 255),
        g: clamp(dg, 0, 255),
        b: clamp(db, 0, 255),
      };
    }
  }

  //Funçoes genericas de assitencia <<<

  // Soma as durações do array (campo "duracao")
  function somarDuracoes() {
    // Se não é array ou está vazio, retorna zero direto
    if (!Array.isArray(dadosdePausas) || dadosdePausas.length === 0) {
      return {
        totalSegundos: 1,
        totalFormatado: "00:00:00",
      };
    }

    const totalSegundos = dadosdePausas.reduce((acc, item) => {
      // tenta pegar o campo; qualquer coisa inválida vira 0
      if (item?.id === 0) return acc;
      const s = converterParaSegundos(item?.duracao);
      return acc + (Number.isFinite(s) ? s : 0);
    }, 0);

    return {
      totalSegundos,
      totalFormatado: converterParaTempo(totalSegundos),
    };
  }

  function criarObjetoFlutuante() {
    if (document.getElementById("FlutOB")) return;

    const div = document.createElement("div");
    div.id = "FlutOB";
    // Estilo do container principal
    div.style.cssText = `
     position: fixed;
     bottom: 1px;
     left: 1px;
     border-radius: 8px;
     z-index: 16;
     box-sizing: border-box;
     user-select: none;
     transform: translate(0px, 0px);
     will-change: transform;
     display: flex;
     flex-direction: column;
     align-items: center;
     background-color: ${Ccor.Principal};
     padding: 3px;
     box-sizing: border-box;
    `;
    const handle = document.createElement("div"); // Área para arrastar
    handle.id = "AreaArrast";
    // Estilo da área de arrasto
    handle.style.cssText = `
    width: 100%;
    height: 5px;
    background-color: ${Ccor.AreaAr};
    cursor: grab;
    border-radius: 4px;
    margin-bottom: 5px;
    `;

    let offsetX = 0,
      offsetY = 0,
      dragging = false,
      startX = 0,
      startY = 0;

    function onPointerDown(e) {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      handle.style.cursor = "grabbing";
      div.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    }

    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      div.style.transform = `translate(${offsetX + dx}px, ${offsetY + dy}px)`;
    }

    function onPointerUp(e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      offsetX += dx;
      offsetY += dy;
      dragging = false;
      handle.style.cursor = "grab";
      div.releasePointerCapture?.(e.pointerId);
    }

    // Eventos apenas na área de arrasto
    handle.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    div.ondragstart = () => false;

    // Monta estrutura
    div.appendChild(handle);
    div.appendChild(AdicionarCaixaAtualizada());

    const aDivAlert = document.createElement("div");
    aDivAlert.id = "aDivAlert";
    aDivAlert.style.cssText = `
      width: 100%;
      border-radius: 4px;
      
      `;

    div.appendChild(aDivAlert);
    document.body.appendChild(div);
  }

  // Data/hora local coerente (YYYY-MM-DD + HH:MM:SS)
  function gerarDataHora() {
    const agora = new Date();
    const offsetStr = config.TesteHora ? config.valorTeste : "-03:00";

    // --- parse do offset para minutos ---
    function parseOffsetToMinutes(s) {
      if (!s) return null; // vazio -> poderia usar offset local, se quiser
      if (s === "Z" || s === "z") return 0; // UTC

      const m = s.trim().match(/^([+-])(\d{2})(?::?(\d{2}))?$/); // ±HH ou ±HH:MM (":" opcional)
      if (!m) {
        throw new Error(
          `Offset inválido "${m}". Use "Z" ou formatos ±HH ou ±HH:MM, ex.: "-03:00", "+05:30"`,
        );
      }
      const sign = m[1] === "-" ? -1 : 1;
      const hh = parseInt(m[2], 10);
      const mm = m[3] ? parseInt(m[3], 10) : 0;
      if (hh > 23 || mm > 59) {
        throw new Error(
          "Offset fora do intervalo. HH deve ser 00..23 e MM 00..59.",
        );
      }
      return sign * (hh * 60 + mm);
    }

    const offsetMin = parseOffsetToMinutes(offsetStr);

    // Converte "agora" (UTC) para horário no offset desejado:
    // localAlvo = UTC + offset
    const tsAlvo = agora.getTime() + offsetMin * 60_000;
    const alvo = new Date(tsAlvo);

    // IMPORTANTE: após aplicar o offset no timestamp, usamos getters UTC
    // para não aplicar offset novamente.
    const ano = alvo.getUTCFullYear();
    const mes = String(alvo.getUTCMonth() + 1).padStart(2, "0");
    const dia = String(alvo.getUTCDate()).padStart(2, "0");
    const hh = String(alvo.getUTCHours()).padStart(2, "0");
    const mi = String(alvo.getUTCMinutes()).padStart(2, "0");
    const ss = String(alvo.getUTCSeconds()).padStart(2, "0");

    const data = `${ano}-${mes}-${dia}`; // YYYY-MM-DD
    const hora = `${hh}:${mi}:${ss}`; // HH:MM:SS

    return { hora, data };
  }

  function verificarMouse(ids, mostrar) {
    const exibir = !!mostrar; // garante booleano

    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue; // se não existir, apenas pulaa

      el.style.display = exibir ? "block" : "none";
    }
  }

  async function ContDisp(z) {
    const agora = gerarDataHora();
    if (z) {
      DDPausa.oDispo = agora;
    } else if (DDPausa.oDispo) {
      const duracaoReal = calcularDuracao(DDPausa.oDispo, agora);
      await AddouAtualizarPausas(
        0,
        "Disponivel",
        DDPausa.oDispo, // inicio: {data,hora}
        agora, // fim previsto: {data,hora} ou null
        duracaoReal, // duracao prevista: "HH:MM:SS" ou "---"
      );
    }
  }

  function horarios(logou, logado) {
    const agora = gerarDataHora();

    //Hlog(`logado:${JSON.stringify(logado)}`);

    let LogouCalc = logou ? logou : exibirHora(agora, 0, logado);
    let LogadoCalc = !logou ? logado : exibirAHora(agora, 0, LogouCalc).hora;

    //Hlog(`Logou:${JSON.stringify(Logou)}`);

    const Saida = exibirHora(LogouCalc, 1, verConfig().TempoEscaladoHoras);

    //Hlog(`Saida:${JSON.stringify(Saida)}`);
    //Hlog(`agora:${JSON.stringify(agora)}`);

    const Falta = exibirAHora(Saida, 0, agora).hora;

    //Hlog(`Falta:${JSON.stringify(Falta)}`);

    return {
      Logou: LogouCalc,
      Saida: Saida,
      Logado: LogadoCalc,
      Falta: Falta,
    };
  }

  // Atualiza o timer a cada segundo
  setInterval(oLoop, 1000);

  function oLoop() {
    if (verConfig().OBS_ATIVO) AtualizarTimerChat();
    const time = document.getElementById("vTMA");
    const titulo = document.getElementById("tTMA");
    const tLogou = document.getElementById("tLogou");
    const vLogou = document.getElementById("vLogou");
    const vSaida = document.getElementById("vSaida");
    const vLogado = document.getElementById("vLogado");
    const tFalta = document.getElementById("tFalta");
    const vFalta = document.getElementById("vFalta");
    const InfoV = document.getElementById("InfoV");
    const ContPaCo = document.getElementById("ContPaCo");
    const Estlogado = document.querySelector('[aria-label="Principal"]');

    Preenc();
    asFalhas();

    if (stt.bipando) {
      if (
        !config.pausalimitada ||
        !stt.Estouro ||
        !verConfig().SomEstouro ||
        !verConfig().notiEstouro ||
        (!stt.Encontrado && !verConfig().LogueManual) ||
        !Estlogado
      ) {
        Hwarn(
          "Estouro de pausa finalizado" +
            (!stt.Encontrado && !verConfig().LogueManual)
            ? " status Perdido"
            : "",
        );
        stt.Estouro = 0;
        stt.bipando = 0;
        atualizarComoff(0, "cTMA", Ccor.Alerta);
        pararMusica();
      }
    }

    if (!time || !titulo || !vLogou || !vSaida || !vLogado || !vFalta) return;

    if (verConfig().LogueManual !== stt.LogueManual) {
      tLogou.textContent = verConfig().LogueManual ? "logou:M" : "logou:";
      stt.LogueManual = verConfig().LogueManual;
    }

    const agora = gerarDataHora();
    if (config.TesteHora) {
      const tDataX = document.getElementById("tDataX");
      const vDataX = document.getElementById("vDataX");
      tDataX.textContent = agora.data;
      vDataX.textContent = agora.hora;
    }

    stt.Encontrado = DDPausa.statusAtual === "---" ? 0 : 1;

    let ContAtual = 0;

    [
      ["BConfig", "Config", "C"],
      ["BPausa", "Pausas", "P"],
    ].forEach(([a, b, c]) => {
      const d = document.getElementById(a);
      if (
        d &&
        ((stt.Encontrado && d.textContent !== b) ||
          (!stt.Encontrado && d.textContent !== c))
      ) {
        d.textContent = stt.Encontrado ? b : c;
        d.style.height = stt.Encontrado ? "" : "23px";
      }
    });

    titulo.textContent = stt.Encontrado
      ? dadosPrimLogue === "-?-" && !verConfig().LogueManual
        ? "Sem login"
        : DDPausa.NdeIdAtivo === 0 && DDPausa.statusAtual === "Online"
          ? "Disponivel"
          : DDPausa.statusAtual
      : "Não";
    const OStt = titulo.textContent;

    stt.Atencao =
      OStt === "Particular" || (OStt === "Pré" && DDPausa.NdeIdAtivo === 0)
        ? 1
        : 0;

    if (
      stt.Atencao !== stt.AtencaoAnt ||
      (stt.Atencao && document.getElementById("cTMA").style.background === "")
    ) {
      atualizarComoff(stt.Atencao, "cTMA", Ccor.Aviso);
      stt.AtencaoAnt = stt.Atencao;
    }

    /*Hlog(
      `DDPausa.apausaAnt:${DDPausa.apausaAnt} / OStt:${OStt} / DDPausa.apausaAnt:${DDPausa.apausaAnt}`,
    );*/

    if (OStt !== "" && stt.Encontrado && OStt !== DDPausa.apausaAnt) {
      if (OStt === "Disponivel" || DDPausa.apausaAnt === "Disponivel") {
        ContDisp(OStt === "Disponivel" ? 1 : 0);
      }
      DDPausa.apausaAnt = OStt;
      SalvandoVariConfig(1);
      Hlog(`Comparação disponivel`);
    }

    if (!InfoV) {
    } else if (
      stt.Encontrado ||
      verConfig().LogueManual ||
      stt.AbaPausas ||
      stt.AbaConfig
    ) {
      ContPaCo.style.minHeight = "164px";
      InfoV.style.display = "";
    } else {
      InfoV.style.display = "none";
      ContPaCo.style.minHeight = "";
    }

    verificarMouse(
      [
        "cLogou",
        "SepCVal1",
        "cSaida",
        "SepCVal3",
        "cLogado",
        "SepCVal4",
        "cFalta",
      ],
      stt.Encontrado || verConfig().LogueManual,
    );
    verificarMouse(
      ["SepCVal2"],
      verConfig().LogueManual && stt.Encontrado ? 1 : stt.Encontrado ? 1 : 0,
    );
    verificarMouse(["cTMA"], !verConfig().LogueManual || stt.Encontrado);

    verificarMouse(["SepCVal5", "cDataX"], config.TesteHora);

    ContAtual =
      !DDPausa.inicioUltimaP || !DDPausa.inicioUltimaP.data
        ? 0
        : exibirAHora(agora, 0, DDPausa.inicioUltimaP).hora;

    let arme = 0;
    if (OStt === "Disponivel") {
      arme = exibirAHora(agora, 0, DDPausa.oDispo).hora;
    }

    time.textContent = !stt.Encontrado
      ? "Encontrado"
      : dadosPrimLogue === "-?-" && !verConfig().LogueManual
        ? "Inicial"
        : arme
          ? tempoEncurtado(arme)
          : tempoEncurtado(ContAtual);

    const duracaoAg = document.getElementById("duracaoAg");
    if (duracaoAg) duracaoAg.textContent = tempoEncurtado(ContAtual);

    let DadosAlterPrimLogue = dadosPrimLogue !== "-?-" ? dadosPrimLogue : agora;

    const Logou = verConfig().LogueManual
      ? dadosLogueManu
      : verConfig().logueSalvo
        ? DadosAlterPrimLogue
        : 0;

    TempoPausas.LogadoSomas = converterParaTempo(
      TempoPausas.Online + converterParaSegundos(ContAtual),
    );

    //Hlog(`TempoPausas.Online: ${TempoPausas.Online}/ ContAtual: ${ContAtual}`);

    const oshorarios = horarios(Logou, TempoPausas.LogadoSomas);

    TempoPausas.Logou = oshorarios.Logou.hora;

    if (!TempoPausas.Online) TempoPausas.Online = somarDuracoes().totalSegundos;

    TempoPausas.Logado = oshorarios.Logado;

    if (TempoPausas.LogadoSomas) {
      const newlog = exibirHora(agora, 0, TempoPausas.LogadoSomas);

      //Hlog(`Newlog:${JSON.stringify(newlog)}`);
      //Hlog(`TempoPausas.LogadoSomas:${JSON.stringify(TempoPausas.LogadoSomas)}`,);
      //Hlog(`DadosAlterPrimLogue:${JSON.stringify(DadosAlterPrimLogue)}`);

      if (
        (!verConfig().LogueManual &&
          compararDatas(DadosAlterPrimLogue, newlog) &&
          DDPausa.statusAtual &&
          !["Offline", "---", ""].includes(DDPausa.statusAtual)) ||
        stt.ForceSalv
      ) {
        dadosPrimLogue = newlog;
        verifiDataLogue(1);
        Hlog(`Novo logue 1`);
        TempoPausas.Online = somarDuracoes().totalSegundos;
        if (stt.ForceSalv) {
          stt.ForceSalv = 0;
          atualizarVisual();
        }
      }
    }

    TempoPausas.Saida = oshorarios.Saida.hora;

    if (
      TempoPausas.Logou !== AsMud.Logou ||
      TempoPausas.Saida !== AsMud.Saida
    ) {
      const oLogou = document.getElementById("oLogou");
      const oSaida = document.getElementById("oSaida");

      oLogou.textContent = config.TesteHora ? oshorarios.Logou.data : "";
      oSaida.textContent = config.TesteHora ? oshorarios.Saida.data : "";

      vLogou.textContent = TempoPausas.Logou;
      vSaida.textContent = TempoPausas.Saida;

      AsMud.Logou = TempoPausas.Logou;
      AsMud.Saida = TempoPausas.Saida;
    }

    if (!verConfig().LogueManual) {
      if (
        !DDPausa.inicioUltimaP ||
        !DDPausa.inicioUltimaP.data ||
        //DDPausa.statusAtual.includes("Offline") ||
        !stt.Encontrado
      ) {
        return;
      }
    }

    if (stt.InicioCodigo) {
      seDeveResetar();
      stt.InicioCodigo = 0;
    }

    TempoPausas.Falta = oshorarios.Falta;

    vLogado.textContent = !TempoPausas.Logado
      ? 0
      : tempoEncurtado(TempoPausas.Logado);
    //Hlog(`TempoPausas.Logado: ${TempoPausas.Logado}`);

    if (compararDatas(agora, exibirHora(oshorarios.Saida, 1, "00:10:00"))) {
      stt.temHorasExtras = 1;
      stt.tempoCumprido = 0;
    } else if (compararDatas(agora, oshorarios.Saida)) {
      stt.tempoCumprido = 1;
      stt.temHorasExtras = 0;
    } else {
      stt.tempoCumprido = 0;
      stt.temHorasExtras = 0;
    }

    tFalta.textContent = stt.temHorasExtras
      ? "HE"
      : stt.tempoCumprido
        ? "Tempo"
        : "Falta:";

    vFalta.textContent = stt.tempoCumprido
      ? "Cumprido"
      : tempoEncurtado(TempoPausas.Falta);

    const elimi = ["Descanso", "Lanche", "Almoço"].includes(OStt) ? 1 : 0;

    if ((config.pausalimitada && !elimi) || (!config.pausalimitada && elimi))
      config.pausalimitada = elimi;

    //Hlog(`elimi: ${elimi}`);

    if (config.pausalimitada && verConfig().notiEstouro) {
      stt.Estouro = compararDatas(agora, TempoPausas.Estouro);
      atualizarComoff(stt.Estouro, "cTMA", Ccor.Alerta);

      if (!stt.bipando && stt.Estouro && verConfig().SomEstouro && Estlogado) {
        stt.bipando = 1;
        const [aano, mmes, ddia] = agora.data.split("-");

        tocarMusica(
          mmes === "12" && Number(ddia) >= 10 && Number(ddia) <= 30
            ? jingleBellsSinoPequeno
            : alarmeBipsIntercalados,
        );
        iniciarTemporizador();
      }
    }
  }

  function iniciarTemporizador() {
    // 2. Cancela o timer anterior se ele ainda estiver rodando
    if (stt.maximoDeSom) {
      clearTimeout(stt.maximoDeSom);
    }

    // 3. Inicia o novo timer
    stt.maximoDeSom = setTimeout(() => {
      pararMusica();
      Hlog("Som Parado!");
      stt.maximoDeSom = null; // Apenas limpa a referência na memória
    }, 300000);
  }

  function asFalhas() {
    const aDivAlert = document.getElementById("aDivAlert");

    if (!aDivAlert) return null;

    let os = !config.NomeAt ? 1 : 0;

    if (
      (aDivAlert.style.height === "" && os) ||
      (aDivAlert.style.marginTop === "" && os) ||
      (aDivAlert.style.height !== "" && !os) ||
      (aDivAlert.style.marginTop !== "" && !os)
    ) {
      aDivAlert.style.height = os ? "5px" : "";
      aDivAlert.style.marginTop = os ? "5px" : "";
      aDivAlert.style.background = Ccor.Alerta;
    }
  }

  function atualizarComoff(ar, caixa, cor) {
    var x = document.getElementById(caixa);
    if (x) {
      x.style.background = ar ? cor : "";
      x.style.borderRadius = ar ? "6px" : "";
      x.style.padding = ar ? "0px 4px" : "";
      x.style.margin = ar ? "0px -4px" : "";
    }
  }

  function compararDatas(a, b) {
    // Validação básica
    if (!a?.data || !a?.hora || !b?.data || !b?.hora) {
      throw new Error(
        "Objetos precisam ter {data: 'YYYY-MM-DD', hora: 'HH:MM:SS'}",
      );
    }

    // Usa horário local (interpretação padrão do JS para strings ISO sem timezone)
    const da = new Date(`${a.data}T${a.hora}`);
    const db = new Date(`${b.data}T${b.hora}`);

    // Verifica se datas são válidas
    if (isNaN(da) || isNaN(db)) {
      throw new Error(
        "Data/hora inválidas. Formato esperado: 'YYYY-MM-DD' e 'HH:MM:SS'.",
      );
    }

    return da.getTime() > db.getTime();
  }

  async function AddouAtualizarPausas(id, pausa, inicio, fim, duracao) {
    const novoItem = { id, pausa, inicio, fim, duracao };

    if (!Array.isArray(dadosdePausas)) dadosdePausas = [];

    const index = dadosdePausas.findIndex(
      (item) => String(item?.id) === String(id),
    );

    if (index !== -1) {
      dadosdePausas[index] = { ...dadosdePausas[index], ...novoItem };
    } else {
      dadosdePausas.push(novoItem);
    }

    await AddOuAtuIindexdb(ChavePausas, dadosdePausas);
  }

  function normalizarCampo(campo) {
    // remove acentos e padroniza
    const c = String(campo || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove acentos
      .trim()
      .toLowerCase();

    // mapeia para o padrão final
    if (c === "inicio") return "inicio";
    if (c === "fim") return "fim";
    if (c === "duracao" || c === "duracao") return "duracao";
    if (c === "pausa") return "pausa";

    // se vier outro campo qualquer, usa como está (sem acento e lower)
    return c;
  }

  function buildDateTime(obj) {
    const [y, m, d] = String(obj?.data || "")
      .split("-")
      .map(Number);
    const [hh = 0, mm = 0, ss = 0] = String(obj?.hora || "00:00:00")
      .split(":")
      .map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d, hh, mm, ss);
  }

  function formatHHMMSS(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hh = String(Math.floor(s / 3600)).padStart(2, "0");
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  function calcularDuracao(inicioObj, fimObj) {
    const inicio = buildDateTime(inicioObj);
    const fim = buildDateTime(fimObj);
    const diffSec = Math.round((fim.getTime() - inicio.getTime()) / 1000);
    return formatHHMMSS(diffSec);
  }

  function normalizarArrayPausas(valor) {
    if (Array.isArray(valor)) return valor;
    if (valor === false || valor == null) return [];
    if (typeof valor === "object") return Object.values(valor);
    return [];
  }

  async function atualizarCampos(id, campo, valor) {
    dadosdePausas = normalizarArrayPausas(dadosdePausas);

    const c = normalizarCampo(campo); // "inicio" | "fim" | "duracao" | ...
    const idKey = String(id);

    const index = dadosdePausas.findIndex((item) => String(item?.id) === idKey);

    if (index !== -1) {
      dadosdePausas[index][c] = valor;
    } else {
      const novoItem = { id };
      novoItem[c] = valor;
      dadosdePausas.push(novoItem);
    }

    try {
      await AddOuAtuIindexdb(ChavePausas, dadosdePausas);
    } catch (err) {
      Herror("Erro ao atualizar campos no IndexedDB:", err);
    }

    if (c === "duracao") {
      Hdebug("Tabela salva:", ChavePausas);
    }
  }

  function getValorDadosPausa(id, campo) {
    if (!dadosdePausas) return null;
    const item = dadosdePausas.find((obj) => String(obj?.id) === String(id));
    // Usa indexação dinâmica e retorna null se não existir
    return item ? (item?.[campo] ?? null) : null;
  }

  /**
   * abrirDB - abre ou cria IndexedDB para persistência de dados
   * @param {Function} callback - função a executar com banco de dados aberto
   */
  function abrirDB(callback) {
    const requisicao_bd = indexedDB.open(nomeBD, 1);

    requisicao_bd.onupgradeneeded = function (event) {
      const banco_dados = event.target.result;
      if (!banco_dados.objectStoreNames.contains(StoreBD)) {
        banco_dados.createObjectStore(StoreBD);
      }
    };

    requisicao_bd.onsuccess = function (event) {
      const banco_dados = event.target.result;
      callback(banco_dados);
    };

    requisicao_bd.onerror = function (event) {
      Herror("Erro ao abrir o banco de dados:", event.target.errorCode);
    };
  }

  /**
   * AddOuAtuIindexdb - salva ou atualiza dados no IndexedDB
   * @param {string} nomechave - chave de armazenamento
   * @param {*} dados - dados a salvar (qualquer tipo)
   * @returns {Promise<boolean>} true se salvo com sucesso
   */
  function AddOuAtuIindexdb(nomechave, dados) {
    return new Promise((resolve, reject) => {
      try {
        abrirDB(function (db) {
          const transacao = db.transaction([StoreBD], "readwrite");
          const store = transacao.objectStore(StoreBD);
          const request = store.put(dados, nomechave);

          request.onsuccess = function () {
            Hdebug(`Dados salvos com sucesso na chave "${nomechave}"`);
            resolve(true);
          };

          request.onerror = function (event) {
            Herror(
              "Erro ao salvar os dados:",
              event.target?.errorCode || event,
            );
            reject(event);
          };
        });
      } catch (err) {
        Herror("AddOuAtuIindexdb erro:", err);
        reject(err);
      }
    });
  }

  /**
   * RecDadosindexdb - recupera dados do IndexedDB por chave
   * @param {string} nomechave - chave de armazenamento
   * @returns {Promise<*>} dados armazenados ou false se não encontrado
   */
  function RecDadosindexdb(nomechave) {
    return new Promise((resolve, reject) => {
      abrirDB(function (db) {
        const transacao = db.transaction([StoreBD], "readonly");
        const store = transacao.objectStore(StoreBD);
        const request = store.get(nomechave);

        request.onsuccess = function (event) {
          const resultado = event.target.result;
          resolve(resultado !== undefined ? resultado : false);
        };

        request.onerror = function (event) {
          reject(event.target.errorCode);
        };
      });
    });
  }

  /**
   * ApagarChaveIndexDB - deleta uma chave do IndexedDB
   * @param {string} nomechave - chave a deletar
   */
  function ApagarChaveIndexDB(nomechave) {
    abrirDB(function (db) {
      const transacao = db.transaction([StoreBD], "readwrite");
      const store = transacao.objectStore(StoreBD);
      const request = store.delete(nomechave);

      request.onsuccess = function () {
        Hlog(`Chave "${nomechave}" apagada com sucesso.`);
      };

      request.onerror = function (event) {
        Herror("Erro ao apagar a chave:", event.target.errorCode);
      };
    });
  }

  /**
   * criarSeparadorCV - cria um separador visual entre os valores
   * @param {number} x - índice usado para id do elemento
   * @returns {HTMLElement}
   */
  function criarSeparadorCV(x) {
    const separador = document.createElement("div");
    separador.id = `SepCVal${x}`;
    separador.classList.add("separadorC");
    separador.style.display = "none";
    return separador;
  }

  /**
   * ADDBotPa - cria botão para mostrar/ocultar painel de pausas
   * Exibe "Pausas"/"Fechar" ou "P"/"F" dependendo do espaço
   * @returns {HTMLElement} botão de pausas
   */
  function ADDBotPa() {
    const caixa = document.createElement("div");
    caixa.id = "BPausa";
    caixa.textContent = "P";
    caixa.style.cssText = `
      border: 1px solid white;
      width: 23px;
      border-radius: 15px;
      display: flex;
      transition: 0.5s;
      cursor: pointer;
      padding: 5px 0px;
      align-items: center;
      justify-content: center;
    `;

    caixa.addEventListener("click", function () {
      const a = document.getElementById("minhaCaixa");
      if (!a) {
        Hwarn("minhaCaixa não encontrada");
        return;
      }

      const minhaAba = "CaiDPa";

      const b = document.getElementById(minhaAba);
      if (b) {
        b.remove();
        stt.AbaPausas = 0;
      } else {
        asAbas.forEach(({ id, chave }) => {
          if (minhaAba === id) return;
          const oid = document.getElementById(id);
          if (oid) {
            oid.remove();
            stt[chave] = 0;
          }
        });

        const novoElemento = ADDCaiPausas();
        if (!novoElemento) {
          Herror("criarC() não retornou um elemento válido");
          return;
        }
        if (a.children.length >= 2) {
          a.insertBefore(novoElemento, a.children[1]);
        } else {
          a.appendChild(novoElemento);
        }
        stt.AbaPausas = 1;
      }
    });

    return caixa;
  }

  function ADDBotOut() {
    const caixa = document.createElement("div");
    caixa.id = "BOutro";
    caixa.textContent = "O";
    caixa.style.cssText = `
      border: 1px solid white;
      width: 23px;
      border-radius: 15px;
      display: flex;
      transition: 0.5s;
      cursor: pointer;
      padding: 5px 0px;
      align-items: center;
      justify-content: center;
    `;

    caixa.addEventListener("click", function () {
      const a = document.getElementById("minhaCaixa");
      if (!a) {
        Hwarn("minhaCaixa não encontrada");
        return;
      }

      const minhaAba = "CaiOutro";

      const b = document.getElementById(minhaAba);
      if (b) {
        b.remove();
        stt.AbaPausas = 0;
      } else {
        asAbas.forEach(({ id, chave }) => {
          if (minhaAba === id) return;
          const oid = document.getElementById(id);
          if (oid) {
            oid.remove();
            stt[chave] = 0;
          }
        });

        const novoElemento = ADDCaiOutros();
        if (!novoElemento) {
          Herror("criarC() não retornou um elemento válido");
          return;
        }
        if (a.children.length >= 2) {
          a.insertBefore(novoElemento, a.children[1]);
        } else {
          a.appendChild(novoElemento);
        }
        stt.AbaPausas = 1;
      }
    });

    return caixa;
  }

  function ADDBotConfig() {
    const caixa = document.createElement("div");
    caixa.id = "BConfig";
    caixa.textContent = "C";
    caixa.style.cssText = `
      border: 1px solid white;
      width: 23px;
      border-radius: 15px;
      display: flex;
      transition: 0.5s;
      cursor: pointer;
      padding: 5px 0px;
      align-items: center;
      justify-content: center;
    `;

    caixa.addEventListener("click", function () {
      Hlog("BConfig clicado");
      const a = document.getElementById("minhaCaixa");
      if (!a) {
        Hwarn("minhaCaixa não encontrada");
        return;
      }
      const minhaAba = "CaixaConfig";

      const b = document.getElementById(minhaAba);
      if (b) {
        b.remove();
        stt.AbaConfig = 0;
      } else {
        asAbas.forEach(({ id, chave }) => {
          if (minhaAba === id) return;
          const oid = document.getElementById(id);
          if (oid) {
            oid.remove();
            stt[chave] = 0;
          }
        });
        const novoElemento = criarC();
        if (!novoElemento) {
          Herror("criarC() não retornou um elemento válido");
          return;
        }
        if (a.children.length >= 2) {
          a.insertBefore(novoElemento, a.children[1]);
        } else {
          a.appendChild(novoElemento);
        }
        stt.AbaConfig = 1;
        //Hlog("CaixaConfig adicionada");
      }
    });

    return caixa;
  }

  /**
   * StyleSlide - injeta CSS para buttons sliders na página (executa uma única vez)
   * Define estilos para:
   * - .slider-button27: dimensões e transição da barra
   * - .slider-circle: círculo que se move ao clicar
   * - .slider-button27.active: cor ativa
   */
  function StyleSlide() {
    if (!document.getElementById("estilo-slide")) {
      const elementoEstilo = document.createElement("style");
      elementoEstilo.id = "estilo-slide";
      elementoEstilo.textContent = `

          .slider-button27 {
            position: relative;
            width: 26px;
            height: 14px;
            background-color: #ccc;
            border-radius: 15px;
            cursor: pointer;
            transition: background-color 0.3s ease;
          }

          .slider-circle {
            position: absolute;
            top: 1px;
            left: 1px;
            width: 12px;
            height: 12px;
            background-color: white;
            border-radius: 50%;
            transition: transform 0.3s ease;
          }

          .slider-button27.active {
            background-color: ${Ccor.Principal};
          }

          .slider-button27.active .slider-circle {
            transform: translateX(12px);
          }

          .status {
            margin-left: 10px;
            font-size: 16px;
          }

          .toggle-container {
            display: flex;
            align-items: center;
          }
        `;
      const elementoHead = document.getElementsByTagName("head")[0];
      elementoHead.appendChild(elementoEstilo);
    }
  }

  /**
   * criarBotaoSlide - cria um botão slider que dispara modo de AtualizarConf
   * @param {number} IdBot - id único do slider (modo a chamar em AtualizarConf)
   * @returns {HTMLElement} container do toggle criado
   */
  function criarBotaoSlide(IdBot) {
    // Adiciona estilos apenas uma vez
    StyleSlide();

    const toggleContainer = document.createElement("div");
    toggleContainer.className = "toggle-container";

    const slider = document.createElement("div");
    slider.className = "slider-button27";
    slider.id = `Bot${IdBot}`;

    const circle = document.createElement("div");
    circle.className = "slider-circle";

    slider.appendChild(circle);
    toggleContainer.appendChild(slider);

    slider.addEventListener("click", () => {
      AtualizarConf(IdBot);
    });

    return toggleContainer;
  }

  /**
   * criarCaixaDCv - cria um elemento de exibição de valor com título
   * @param {string} n - prefixo/id do elemento
   * @param {string} titulo - texto do título exibido
   * @returns {HTMLElement} div formatada
   */
  function criarCaixaDCv(n, titulo) {
    const caixa = document.createElement("div");
    caixa.classList.add("info-caixa");
    caixa.style.transition = "all 0.5s ease";
    caixa.id = `${n}${titulo}`;
    if (titulo !== "TMA") {
      caixa.style.display = "none";
    }
    caixa.innerHTML = `
        <div id="t${titulo}">${titulo}:</div>
        <div id="o${titulo}"></div>
        <div id="v${titulo}">...</div>
        `;

    return caixa;
  }

  function AdicionarCaixaAtualizada() {
    // Função para criar a classe dinamicamente
    function criarClasse() {
      const style = document.createElement("style");
      style.type = "text/css";
      style.innerHTML = `
      #FlutOB,
      #FlutOB * {
         box-sizing: border-box;
      }
            .info-caixa {
                text-align: center;
            }
                .BackGroundBot {
            
    }
            .separadorC {
                width: 100%;
                height: 1px;
                background: #ffffffff;
                margin: 2px;
                transition: all 0.5s ease;
            }

            @keyframes rotate {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            .iconec {
                background: white;
            }
        `;
      document.getElementsByTagName("head")[0].appendChild(style);
    }

    // Cria a classe
    criarClasse();

    // Cria as caixas com as informações
    const logou = criarCaixaDCv("c", "Logou");
    const logado = criarCaixaDCv("c", "Logado");
    const tma = criarCaixaDCv("c", "TMA");
    const falta = criarCaixaDCv("c", "Falta");
    const saida = criarCaixaDCv("c", "Saida");
    const data = criarCaixaDCv("c", "DataX");

    // Cria um contêiner para agrupar as caixas
    const container = document.createElement("div");
    container.id = "contValores";
    container.style.cssText = `
        display: flex;
        opacity: 1;
        padding: 6px;
        align-items: center;
        justify-content: space-evenly;
        transition: all 0.5s ease;
        border-radius: 15px;
        visibility: visible;
        flex-direction: column;
        overflow: hidden;
        border: 1px solid white;
        `;

    // Adiciona as caixas e separadores ao contêiner
    container.appendChild(logou);
    container.appendChild(criarSeparadorCV(1));
    container.appendChild(saida);
    container.appendChild(criarSeparadorCV(2));
    container.appendChild(tma);
    container.appendChild(criarSeparadorCV(3));
    container.appendChild(logado);
    container.appendChild(criarSeparadorCV(4));
    container.appendChild(falta);
    container.appendChild(criarSeparadorCV(5));
    container.appendChild(data);

    // Cria um contêiner principal para agrupar tudo
    const minhaCaixa = document.createElement("div");
    minhaCaixa.setAttribute("id", "minhaCaixa");
    minhaCaixa.style.cssText = `
        display: flex;
        color: white;
        flex-direction: row;
        z-index: 16;
        font-size: 12px;
        transition: all 0.5s ease;
        `;

    // Adiciona o contêiner ao contêiner principal

    // Adiciona o evento de mouseover ao botão
    minhaCaixa.addEventListener("mouseover", function () {
      BotPacontrole(1, "ContPaCo");
    });

    // Adiciona o evento de mouseout ao botão
    minhaCaixa.addEventListener("mouseout", function () {
      BotPacontrole(0, "ContPaCo");
    });
    function BotPacontrole(b, z) {
      let x = stt.AbaPausas || stt.AbaConfig ? 1 : b;

      const a = document.getElementById(z);
      if (a) {
        a.style.opacity = x ? "1" : "0";
        a.style.visibility = x ? "visible" : "hidden";
        a.style.marginLeft = x ? "5px" : "-23px";
      }
    }

    minhaCaixa.appendChild(container);

    const Divbot = document.createElement("div");
    Divbot.id = "ContPaCo";
    Divbot.style.cssText = `
      margin-left: -23px;
      opacity: 0;
      visibility: hidden;
      transition: 0.5s;
      display: flex;
      gap: 5px;
      writing-mode: vertical-lr;
    `;

    Divbot.appendChild(ADDBotConfig());
    Divbot.appendChild(ADDBotPa());
    minhaCaixa.appendChild(Divbot);

    const DadosOc = document.createElement("div");
    DadosOc.style.cssText = `
    display: none;
    `;
    const Dad1 = document.createElement("div");
    Dad1.id = "NomeOcAtivo";
    const Dad2 = document.createElement("div");
    Dad2.id = "IdOcAtivo";

    DadosOc.appendChild(Dad1);
    DadosOc.appendChild(Dad2);
    minhaCaixa.appendChild(DadosOc);

    return minhaCaixa;
  }

  function seDeveResetar() {
    let vaiResetar = 0;

    if (config.versionSalva == undefined) {
      Hlog("seDeveResetar versionSalva undefined");
      vaiResetar = 1;
    } else if (config.versionSalva) {
      const [nu, nd, nt, nq] = GM_info.script.version.split(".");

      const [onu, ond, ont, onq] = config.versionSalva.split(".");

      if (nu > onu) {
        Hlog("seDeveResetar Nova versão exige reset");
        vaiResetar = 1;
      }
    } else {
      Hlog("seDeveResetar config.versionSalva false");
      vaiResetar = 1;
    }

    Hlog("seDeveResetar Versão atual: ", GM_info.script.version);

    if (vaiResetar) {
      config.VoltarPad = 1;
      SalvandoVariConfig(1);
      Hlog("seDeveResetar reset realizado");
    }
  }

  async function SalvandoVariConfig(modo) {
    if (config.VoltarPad) {
      configUser = {};

      for (const chave in CorPad) {
        Ccor[chave] = CorPad[chave];
      }

      for (const chave in configPadrao) {
        config[chave] = configPadrao[chave];
      }

      atualizarVisual();
      const c = document.getElementById("CaixaConfig");
      if (c) {
        c.remove();
        stt.AbaConfig = 0;
      }
    }

    /**
     * aplicarConfiguracao - aplica dados de configuração aos objetos globais
     * @param {Object} dados - objeto com config e Ccor
     */
    function aplicarConfiguracao(dados) {
      if (dados.DDPausa) {
        Object.assign(DDPausa, dados.DDPausa);
        a("dados.DDPausa", dados.DDPausa);
      }
      if (dados.Ccor) {
        Object.assign(Ccor, dados.Ccor);
        a("dados.Ccor", dados.Ccor);
      }
      if (dados.TempoPausas) {
        Object.assign(TempoPausas, dados.TempoPausas);
        a("dados.TempoPausas", dados.TempoPausas);
      }
      if (dados.config) {
        Object.assign(config, dados.config);
        a("dados.config", dados.config);
      }

      if (dados.configUser) {
        Object.assign(configUser, dados.configUser);
        a("dados.configUser", dados.configUser);
      }

      function a(b, c) {
        Hlog(`Recuperado ${b}: ${JSON.stringify(c)}`);
      }
    }

    if (modo) {
      const AsVari = {
        DDPausa: { ...DDPausa },
        Ccor: { ...Ccor },
        TempoPausas: { ...TempoPausas },
        config: { ...config },
        configUser: { ...configUser },
      };

      await AddOuAtuIindexdb(ChaveConfig, AsVari);

      Hlog(`Salvo ${ChaveConfig}: ${JSON.stringify(AsVari)}`);
    } else {
      aplicarConfiguracao(dadosSalvosConfi);
      stt.GetInicial = 1;
    }
  }

  function corTextoInversa(corFundo) {
    // aceita rgb() ou hex
    let r, g, b;

    if (corFundo.startsWith("rgb")) {
      [r, g, b] = corFundo.match(/\d+/g).map(Number);
    } else {
      const hex = corFundo.replace("#", "");
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    }

    // luminância relativa (WCAG)
    const luminancia = 0.299 * r + 0.587 * g + 0.114 * b;

    // fundo escuro → texto claro | fundo claro → texto escuro
    return luminancia < 150 ? "#fff" : "#000";
  }

  function criarC() {
    const oPEmCstyle = document.getElementById("PEmCstyle");

    if (!oPEmCstyle) {
      const PEmCstyle = document.createElement("style");
      PEmCstyle.id = "PEmCstyle";
      atualizarplac(PEmCstyle);
      document.head.appendChild(PEmCstyle);
    } else {
      atualizarplac(oPEmCstyle);
    }
    function atualizarplac(oItem) {
      oItem.textContent = `
        .placeholderPerso::placeholder {
        color: ${corTextoInversa(Ccor.Config)};
        opacity: 1;
        font-size: 12px;
        }
    `;
    }

    const caixa = document.createElement("div");
    caixa.id = "CaixaConfig";
    caixa.style.cssText = `
        height: 170px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        background: ${Ccor.Config};
        transition: all 0.5s ease;
        flex-direction: column;
        padding: 6px;
        overflow: auto;
        width: max-content;
        border: 1px solid white;
        margin-left: 5px;
    `;

    function criarCaixaSeg() {
      const caixa = document.createElement("div");
      caixa.style.cssText = `
            display: flex;
            flex-direction: column;
            width: 100%;
            `;
      return caixa;
    }

    function CaixaDeOcultar(titulo, objeto) {
      const Titulofeito = titulo;
      const CaixaPrincipal = criarCaixaSeg();
      Titulofeito.classList.add("BackGroundBot");
      Titulofeito.style.cssText = `
            padding: 2px 4px;
            border-radius: 8px;
            border: 1px solid;
            cursor: pointer;
            background-color: ${escurecer(Ccor.Config, 0.2)};
            color: white;
            font-size: 12px;
            height: 22px;
            display: flex;
            align-items: center;
            justify-content: center;
            `;
      Titulofeito.addEventListener("click", function () {
        const a = document.getElementById(objeto.id);
        const b = document.getElementById(Titulofeito.id);
        if (!a) {
          CaixaPrincipal.append(objeto);
        } else {
          a.remove();
        }
        b.style.marginBottom = a ? "0px" : "6px";
      });
      CaixaPrincipal.append(Titulofeito);
      return CaixaPrincipal;
    }

    function entradatempo(idV, houm, placeholderV) {
      const input = document.createElement("input");
      input.className = "placeholderPerso";
      input.id = `Input${idV}`;
      input.type = "number";
      input.placeholder = placeholderV;
      input.min = 0;
      input.max = houm ? 23 : 59;
      input.style.cssText = `
                width: 35px;
                background: #ffffff00;
                border: solid 1px white;
                color: white;
                border-radius: 8px;
            `;
      return input;
    }

    // Criar separador visual ":"
    function doispontos() {
      const DoisP = document.createElement("span");
      DoisP.textContent = ":";
      DoisP.style.cssText = `
                color: white;
                padding: 0 5px;
                font-size: 20px;
            `;
      return DoisP;
    }

    function ContTempEsc() {
      const horaInputCai = document.createElement("div");
      horaInputCai.style.cssText = `
        display: flex;
        justify-content: center;
        align-items: center;
        `;
      horaInputCai.id = "inputEscala";
      const SalvarHora = criarBotSalv(13, "Salvar");
      SalvarHora.style.marginLeft = "5px";
      SalvarHora.addEventListener("click", function () {
        salvarHorario();
        SalvandoVariConfig(1);
      });
      const horaInputCaiHM = document.createElement("div");
      horaInputCaiHM.style.cssText = `display: flex; align-items: center;`;
      const [horasS, minutosS, segundosS] = verConfig()
        .TempoEscaladoHoras.split(":")
        .map(Number);
      const horaInputTE = entradatempo(
        "HoraEsc",
        1,
        String(horasS).padStart(2, "0"),
      );
      const minuInputTE = entradatempo(
        "MinuEsc",
        0,
        String(minutosS).padStart(2, "0"),
      );

      function salvarHorario() {
        const hora = parseInt(horaInputTE.value) || horaInputTE.placeholder;
        const minuto = parseInt(minuInputTE.value) || minuInputTE.placeholder;

        const horaFormatada = String(hora).padStart(2, "0");
        const minutoFormatado = String(minuto).padStart(2, "0");
        const segundos = "00";

        const horarioFormatado = `${horaFormatada}:${minutoFormatado}:${segundos}`;

        // Salva na variável
        configUser.TempoEscaladoHoras = horarioFormatado;

        Hlog("configUser.TempoEscaladoHoras Mudou");
        SalvandoVariConfig(1);

        horaInputTE.value = "";
        minuInputTE.value = "";
        horaInputTE.placeholder = horaFormatada;
        minuInputTE.placeholder = minutoFormatado;
      }
      horaInputCaiHM.append(horaInputTE, doispontos(), minuInputTE);
      horaInputCai.append(horaInputCaiHM, SalvarHora);

      const a = CaixaDeOcultar(
        criarBotSalv(28, "Tempo Escalado"),
        horaInputCai,
      );
      return a;
    }

    function ContlogueManual() {
      function salvarHorariologueManual() {
        const hora = parseInt(
          horaInputlogueManual.value == ""
            ? horaInputlogueManual.placeholder
            : horaInputlogueManual.value,
        );
        const minuto = parseInt(
          minuInputlogueManual.value == ""
            ? minuInputlogueManual.placeholder
            : minuInputlogueManual.value,
        );

        const horaFormatada = String(hora).padStart(2, "0");
        const minutoFormatado = String(minuto).padStart(2, "0");
        const segundos = "00";
        const horarioFormatado = `${horaFormatada}:${minutoFormatado}:${segundos}`;

        // Data do input ou atual
        const dataSelecionada =
          dataInputlogueManual.value || new Date().toISOString().split("T")[0];

        // Atualiza placeholders
        horaInputlogueManual.placeholder = horaFormatada;
        minuInputlogueManual.placeholder = minutoFormatado;

        // Objeto completo
        dadosLogueManu = {
          hora: horarioFormatado,
          data: dataSelecionada,
        };

        AddOuAtuIindexdb(ChavelogueManu, dadosLogueManu);
        Hlog("Dados salvos:", dadosLogueManu);
      }

      // Container principal
      const InputCailogueManual = document.createElement("div");
      InputCailogueManual.style.cssText = `display: flex; align-items: center; gap: 6px;`;

      // Input de data
      const dataInputlogueManual = document.createElement("input");
      dataInputlogueManual.type = "date";
      dataInputlogueManual.value = new Date().toISOString().split("T")[0];
      dataInputlogueManual.addEventListener("change", salvarHorariologueManual);
      dataInputlogueManual.id = "dataInputlogueManual";
      dataInputlogueManual.style.cssText = `
      background: #fffefe00;
      border: solid 1px white;
      border-radius: 8px;
      color: ${corTextoInversa(Ccor.Config)};
      `;

      const [hor, min] =
        !dadosLogueManu || !dadosLogueManu.hora
          ? [0, 0]
          : dadosLogueManu.hora.split(":").map(Number);
      // Inputs de hora e minuto
      const horaInputlogueManual = entradatempo(
        "HLManual",
        1,
        String(hor).padStart(2, "0"),
      );
      horaInputlogueManual.addEventListener("input", salvarHorariologueManual);

      const minuInputlogueManual = entradatempo(
        "MLManual",
        0,
        String(min).padStart(2, "0"),
      );
      minuInputlogueManual.addEventListener("input", salvarHorariologueManual);

      // Monta os inputs
      InputCailogueManual.append(
        horaInputlogueManual,
        doispontos(),
        minuInputlogueManual,
      );

      // Botão slide
      const horaInputCailogueManual = document.createElement("div");
      horaInputCailogueManual.style.cssText = `display: flex; justify-content: center; align-items: center;`;
      horaInputCailogueManual.id = "CinputLogueManual";

      const logueManualC = criarBotaoSlide2(
        "LogManu",
        verConfig().LogueManual,
        () => {
          configUser.LogueManual = !verConfig().LogueManual;
          if (verConfig().LogueManual) {
            const [horasIm, minutosIm] =
              TempoPausas.Logou.split(":").map(Number);
            if (horaInputlogueManual.value === "")
              horaInputlogueManual.value = String(horasIm).padStart(2, "0");
            if (minuInputlogueManual.value === "")
              minuInputlogueManual.value = String(minutosIm).padStart(2, "0");
            dataInputlogueManual.value = new Date().toISOString().split("T")[0];
          }
          atualizarVisual();
        },
      );

      logueManualC.style.cssText = `margin-left: 6px;`;

      const ContDataHoralogueManual = document.createElement("div");

      ContDataHoralogueManual.style.cssText = `
      display: flex;
      align-items: center;
      flex-direction: column;
      `;

      ContDataHoralogueManual.append(dataInputlogueManual, InputCailogueManual);

      horaInputCailogueManual.append(ContDataHoralogueManual, logueManualC);
      const a = CaixaDeOcultar(
        criarBotSalv(27, "Logue Manual"),
        horaInputCailogueManual,
      );
      return a;
    }

    function ContModoTeste() {
      const horaInputCai = document.createElement("div");
      horaInputCai.style.cssText = `
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        `;
      horaInputCai.id = "testefuso";
      const SalvarHora = criarBotSalv("A13", "Salvar");

      SalvarHora.style.marginLeft = "5px";
      SalvarHora.addEventListener("click", function () {
        salvarHorario();
        SalvandoVariConfig(1);
      });
      // Select de sinal (+/-)
      const selSign = document.createElement("select");
      selSign.id = "tzSign";
      selSign.style.cssText = `
       width: 30px;
       background: rgba(255, 255, 255, 0);
       border: 1px solid white;
       color: white;
       border-radius: 8px;
       margin-right: 5px;`;

      ["+", "-"].forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        selSign.appendChild(opt);
      });

      const horaInputCaiHM = document.createElement("div");
      horaInputCaiHM.style.cssText = `display: flex;`;

      const m = String(config.valorTeste)
        .trim()
        .match(/^([+-]?)(\d{2}):(\d{2})$/);
      if (!m) {
        // trate o erro, lance exceção, ou defina valores padrão
        Herror(
          `valorTeste inválido "${config.valorTeste}"/"${m}. Esperado: [+|-]HH:MM`,
        );
        config.valorTeste = "-03:00";
        return;
      }
      const [, SinalT, HoraT, MinutosT] = m;

      const horaInputTE = entradatempo(
        "HoraEsc",
        1,
        String(HoraT).padStart(2, "0"),
      );
      const minuInputTE = entradatempo(
        "MinuEsc",
        0,
        String(MinutosT).padStart(2, "0"),
      );
      selSign.value = SinalT;

      function salvarHorario() {
        const hora = parseInt(
          horaInputTE.value == "" ? horaInputTE.placeholder : horaInputTE.value,
        );
        const minuto = parseInt(
          minuInputTE.value == "" ? minuInputTE.placeholder : minuInputTE.value,
        );

        const horaFormatada = String(hora).padStart(2, "0");
        const minutoFormatado = String(minuto).padStart(2, "0");

        const horarioFormatado = `${selSign.value}${horaFormatada}:${minutoFormatado}`;

        // Salva na variável
        config.valorTeste = horarioFormatado;

        horaInputTE.value = "";
        minuInputTE.value = "";
        horaInputTE.placeholder = horaFormatada;
        minuInputTE.placeholder = minutoFormatado;
      }
      const ModoTesteAtivo = criarBotaoSlide2("TFuso", config.TesteHora, () => {
        config.TesteHora = !config.TesteHora;

        if (!config.TesteHora) config.valorTeste = "-03:00";

        atualizarVisual();
      });
      horaInputCaiHM.append(selSign, horaInputTE, doispontos(), minuInputTE);

      const salvEMod = document.createElement("div");
      salvEMod.style.cssText = `display: flex;
      align-items: center;
      gap: 5px;
      margin-top: 5px;`;
      salvEMod.append(SalvarHora, ModoTesteAtivo);

      horaInputCai.append(horaInputCaiHM, salvEMod);

      const a = CaixaDeOcultar(criarBotSalv("A28", "Teste"), horaInputCai);

      return a;
    }

    function criarSeparador() {
      const separador = document.createElement("div");
      separador.style.cssText = `
            width: 100%;
            margin: 8px 0px;
            outline: 1px dashed white;
            `;
      return separador;
    }

    function caixaDeCor() {
      const c1aixaDeCor = criarCaixaSeg();
      c1aixaDeCor.id = "c1aixaDeCor";
      c1aixaDeCor.append(
        LinhaSelCor(7, "Principal", Ccor.Principal),
        LinhaSelCor(8, "Alerta", Ccor.Alerta),
        LinhaSelCor(9, "Aviso", Ccor.Aviso),
        LinhaSelCor(10, "Contagem", Ccor.Contagem),
        LinhaSelCor(11, "Dest. aba", Ccor.destaque),
        LinhaSelCor(12, "Config", Ccor.Config),
      );

      const a = CaixaDeOcultar(criarBotSalv(25, "Cores"), c1aixaDeCor);
      return a;
    }

    const CTimerCh = criarCaixaSeg();
    const TimerCh = criarLinhaTextoComBot2(
      "TimerCh",
      "Timer No Chat",
      verConfig().OBS_ATIVO,
      () => {
        if (verConfig().OBS_ATIVO) {
          desligarBootstrapEMonitoramento();
        } else {
          retomarObservacao();
        }
        SalvandoVariConfig(1);
        atualizarVisual();
      },
    );
    CTimerCh.append(TimerCh);

    const IgEst = criarLinhaTextoComBot2(
      "NotEst",
      "Notificar Estouro",
      verConfig().notiEstouro,
      () => {
        configUser.notiEstouro = !verConfig().notiEstouro;
        atualizarVisual();

        if (!verConfig().notiEstouro) atualizarComoff(0, "cTMA", Ccor.Alerta);
      },
    );
    const IgEstSom = criarLinhaTextoComBot2(
      "SomEst",
      "Som",
      verConfig().SomEstouro,
      () => {
        configUser.SomEstouro = !verConfig().SomEstouro;
        atualizarVisual();
      },
    );

    const CigEstDep = criarCaixaSeg();

    CigEstDep.id = "idcaixaEstouro";

    CigEstDep.append(IgEst, IgEstSom);

    const CIgEst = CaixaDeOcultar(
      criarBotSalv("CIgEst", "Estouro de Pausa"),
      CigEstDep,
    );

    function c1riarBotSalv(a, b) {
      const c = criarBotSalv(a, b);
      c.style.cssText = `
            padding: 2px;
            border-radius: 8px;
            border: 1px solid;
            cursor: pointer;
            background-color: transparent;
            color: white;
            font-size: 12px;
            `;
      return c;
    }

    function modoCalculo() {
      const CaixaModos = criarCaixaSeg();

      CaixaModos.id = "idCaixaModos";
      const item1Modos = criarLinhaTextoComBot2(
        "logueSalvo",
        "Primeiro Logue",
        verConfig().logueSalvo,
        () => {
          configUser.logueSalvo = !verConfig().logueSalvo;
          atualizarVisual();
        },
      );

      const item2Modos = criarLinhaTextoComBot2(
        "Recalc",
        "Recalcular",
        !verConfig().logueSalvo,
        () => {
          configUser.logueSalvo = !verConfig().logueSalvo;
          atualizarVisual();
        },
      );

      CaixaModos.append(item1Modos, item2Modos);

      const a = CaixaDeOcultar(
        criarBotSalv("ModCal", "Modo de Calculo"),
        CaixaModos,
      );
      return a;
    }

    function Cbotavan() {
      const CBancDa = criarCaixaSeg();
      CBancDa.id = "CBancDa";

      const BBancDa = c1riarBotSalv("BBancDa", "Banco de Dados");
      BBancDa.addEventListener("click", function () {
        if (CBancDa.innerHTML === "") {
          listarChavesEConteudos(); // Preenche o conteúdo
        } else {
          CBancDa.innerHTML = ""; // Limpa o conteúdo
        }
      });

      const CBBancDa = criarCaixaSeg();
      CBBancDa.append(BBancDa);
      CBBancDa.append(CBancDa);

      const BotaoResetT = c1riarBotSalv("BotaoResetT", "Restaurar Config");
      BotaoResetT.addEventListener("click", function () {
        caixa.appendChild(
          ADDCaixaDAviso("Restaurar Config", () => {
            config.VoltarPad = 1;
            stt.BuscaAg = 0;
            SalvandoVariConfig(1);
          }),
        );
      });

      const caixaDeBotres = criarCaixaSeg();
      caixaDeBotres.append(BotaoResetT);

      function funForcSalv() {
        const CForcSalv = criarCaixaSeg();
        const IForcSalv = criarLinhaTextoComBot2(
          "IdIForcSalv",
          "Forçar Novo Primeiro logue",
          stt.ForceSalv,
          () => {
            stt.ForceSalv = !stt.ForceSalv;

            atualizarVisual();
            //SalvandoVariConfig(1);
          },
        );
        CForcSalv.append(IForcSalv);
        return CForcSalv;
      }

      function TimerEmTodos() {
        const caixa = criarCaixaSeg();
        const Linha = criarLinhaTextoComBot2(
          "idIgMeu",
          "Timer em todos",
          stt.eMeuIg,
          () => {
            stt.eMeuIg = !stt.eMeuIg;

            atualizarVisual();
            SalvandoVariConfig(1);
          },
        );
        caixa.append(Linha);
        return caixa;
      }

      const Cavancado = criarCaixaSeg();
      Cavancado.id = "Cavancado";
      Cavancado.style.padding = "0px 8px";
      Cavancado.append(
        criarSeparador(),
        CBBancDa,
        criarSeparador(),
        funForcSalv(),
        criarSeparador(),
        TimerEmTodos(),
        criarSeparador(),
        ContModoTeste(),
        criarSeparador(),
        caixaDeBotres,
      );

      const a = CaixaDeOcultar(criarBotSalv("Avanc", "Avançado"), Cavancado);

      a.style.cssText = `
      display: flex;
      flex-direction: column;
      width: 90%;
      background: #ff000a3d;
      border-radius: 10px;
      `;
      return a;
    }

    caixa.append(
      CTimerCh,
      criarSeparador(),
      caixaDeCor(),
      criarSeparador(),
      ContTempEsc(),
      criarSeparador(),
      ContlogueManual(),
      criarSeparador(),
      modoCalculo(),
      criarSeparador(),
      CIgEst,
      criarSeparador(),
      Cbotavan(),
    );

    // Função auxiliar para criar linha com texto e bolinha
    function criarLinhaTextoComBot(idbola, texto) {
      const linha = document.createElement("div");
      linha.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            margin: 3px 0px;
            `;

      const textoDiv = document.createElement("div");
      textoDiv.textContent = texto;

      const botao = criarBotaoSlide(idbola);

      linha.append(textoDiv, botao);
      return linha;
    }

    // Função auxiliar para criar linha com texto e bolinha
    function criarLinhaTextoComBot2(idbola, texto, estaAtivo, funcao) {
      const linha = document.createElement("div");
      linha.style.cssText = `
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin: 3px 0px;
      `;

      const textoDiv = document.createElement("div");
      textoDiv.style.cssText = `
          margin-right: 5px;
      `;
      textoDiv.textContent = texto;

      const botao = criarBotaoSlide2(idbola, estaAtivo, funcao);

      linha.append(textoDiv, botao);
      return linha;
    }

    function LinhaSelCor(a, b, c) {
      const div1 = document.createElement("div");
      div1.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            margin-bottom: 5px;
            `;

      const inputCor = document.createElement("input");
      inputCor.id = `cor${a}`;
      inputCor.type = "color";
      inputCor.value = c; // Corrigido aqui

      inputCor.style.cssText = `
            height: 20px;
            width: 20px;
            padding: 0px;
            border: none;
            background: none;
            cursor: pointer;
             `;

      const textoDiv = document.createElement("div");
      textoDiv.textContent = b;

      const botao = criarBotSalv(a, "Aplicar");

      botao.addEventListener("click", function () {
        Ccor.Varian = inputCor.value;
        copiarTexto(Ccor.Varian);
        atualizarVisual(inputCor.id);
        SalvandoVariConfig(1);
      });

      div1.append(inputCor, textoDiv, botao);
      return div1;
    }

    return caixa;
  }

  /**
   * listarChavesEConteudos - lista todas as chaves e conteúdos do IndexedDB
   * Exibe painel interativo com visualização e exclusão de registros
   */
  function listarChavesEConteudos() {
    abrirDB(function (db) {
      const transacao = db.transaction([StoreBD], "readonly");
      const store = transacao.objectStore(StoreBD);
      const request = store.getAllKeys();

      request.onsuccess = function (event) {
        const chaves = event.target.result;

        let contador = 0;
        chaves.forEach((nomeChave) => {
          const requisicaoConteudo = store.get(nomeChave);

          requisicaoConteudo.onsuccess = function (e) {
            const conteudoChave = e.target.result;

            const CaixaConfig = document.getElementById("CaixaConfig");
            const CBancDa = document.getElementById("CBancDa");

            // Criar estrutura HTML
            const divPai = document.createElement("div");
            divPai.style.cssText = `max-width: 200px;`;
            const TituloEBot = document.createElement("div");
            TituloEBot.style.cssText = `
                        display: flex;
                        width: 100%;
                        justify-content: space-between;
                        margin: 6px 0px;
                        `;

            const divChave = document.createElement("div");
            divChave.textContent = nomeChave;
            divChave.style.cssText = `
                        cursor: pointer;
                        text-decoration: underline;
                        font-size: 13px;
                        `;

            const divConteudo = document.createElement("div");
            divConteudo.style.cssText = `
                        display: none;
                        justify-content: center;
                        `;

            divConteudo.textContent = JSON.stringify(conteudoChave, null, 2);

            divChave.addEventListener("click", function () {
              if (
                divConteudo.style.display === "none" ||
                divConteudo.style.display === ""
              ) {
                divConteudo.style.display = "flex";
              } else {
                divConteudo.style.display = "none";
              }
            });

            contador = contador + 1;
            const botaoExcluir = document.createElement("div");
            botaoExcluir.id = `Chave${contador}`;
            botaoExcluir.style.cssText = `
                        cursor: pointer;
                        `;
            botaoExcluir.textContent = "❌";
            botaoExcluir.addEventListener("click", function () {
              CaixaConfig.appendChild(
                ADDCaixaDAviso("Excluir", () => {
                  ApagarChaveIndexDB(nomeChave);
                  CBancDa.innerHTML = "";
                  listarChavesEConteudos();
                }),
              );
            });

            TituloEBot.appendChild(divChave);
            TituloEBot.appendChild(botaoExcluir);
            divPai.appendChild(TituloEBot);
            divPai.appendChild(divConteudo);

            CBancDa.appendChild(divPai);
          };
        });
      };

      request.onerror = function (event) {
        Herror("Erro ao listar as chaves:", event.target.errorCode);
      };
    });
  }

  /**
   * atualizarSlidePosi - atualiza estado visual de um botão slide
   * @param {string} idBotao - id do botão (ex: "Bot14")
   * @param {boolean} estaAtivo - se botão deve estar ativo/não ativo
   */
  function atualizarSlidePosi(idBotao, estaAtivo) {
    const elemento = document.getElementById("Bot" + idBotao);
    if (!elemento) {
      return;
    }
    if (estaAtivo) {
      if (!elemento.classList.contains("active")) {
        elemento.classList.add("active");
        elemento.style.backgroundColor = Ccor.Principal;
      } else if (elemento.style.backgroundColor !== Ccor.Principal) {
        elemento.style.backgroundColor = Ccor.Principal;
      }
    } else {
      if (elemento.classList.contains("active")) {
        elemento.classList.remove("active");
        elemento.style.backgroundColor = "#ccc";
      }
    }
  }

  function atualizarVisual(qq = "---") {
    const FlutOB = document.getElementById("FlutOB");
    const AreaArrast = document.getElementById("AreaArrast");
    const CaixaConfig = document.getElementById("CaixaConfig");
    const CaiDPa = document.getElementById("CaiDPa");

    if (qq === "cor8") Ccor.Alerta = Ccor.Varian;
    if (qq === "cor9") Ccor.Aviso = Ccor.Varian;
    if (qq === "cor10") Ccor.Contagem = Ccor.Varian;
    if (qq === "cor11") Ccor.destaque = Ccor.Varian;
    if (qq === "cor12") Ccor.Config = Ccor.Varian;
    if (qq === "cor7") {
      Ccor.Principal = Ccor.Varian;
      Ccor.AreaAr = escurecer(Ccor.Principal);
    }

    document.querySelectorAll(".BackGroundBot").forEach((bot) => {
      bot.style.backgroundColor = escurecer(Ccor.Config);
    });

    if (FlutOB) FlutOB.style.backgroundColor = Ccor.Principal;
    if (AreaArrast) AreaArrast.style.backgroundColor = Ccor.AreaAr;
    if (CaixaConfig) CaixaConfig.style.backgroundColor = Ccor.Config;
    if (CaiDPa) CaiDPa.style.backgroundColor = Ccor.Config;

    [
      ["TimerCh", verConfig().OBS_ATIVO],
      ["LogManu", verConfig().LogueManual],
      ["TFuso", config.TesteHora],
      ["NotEst", verConfig().notiEstouro],
      ["logueSalvo", verConfig().logueSalvo],
      ["Recalc", !verConfig().logueSalvo],
      ["SomEst", verConfig().SomEstouro],
      ["IdIForcSalv", stt.ForceSalv],
      ["idIgMeu", stt.eMeuIg],
    ].forEach(([g, t]) => {
      atualizarSlidePosi(g, t);
    });
  }

  /**
   * criarBotaoSlide2 - cria um botão slider/toggle estilizado
   * @param {number} IdBot - id único do slider
   * @param {Function} funcao - callback a executar ao clicar
   * @returns {HTMLElement} container do toggle criado
   */
  function criarBotaoSlide2(IdBot, estaAtivo, funcao) {
    // Adiciona estilos apenas uma vez
    StyleSlide();

    const toggleContainer = document.createElement("div");
    toggleContainer.className = "toggle-container";

    const slider = document.createElement("div");
    slider.className = "slider-button27";
    slider.id = `Bot${IdBot}`;
    if (estaAtivo) {
      if (!slider.classList.contains("active")) {
        slider.classList.add("active");
        slider.style.backgroundColor = Ccor.Principal;
      }
    } else {
      if (slider.classList.contains("active")) {
        slider.classList.remove("active");
        slider.style.backgroundColor = "#ccc";
      }
    }

    const circle = document.createElement("div");
    circle.className = "slider-circle";

    slider.appendChild(circle);
    toggleContainer.appendChild(slider);

    slider.addEventListener("click", () => {
      funcao();
    });

    return toggleContainer;
  }

  /**
   * criarBotSalv - cria um botão estilizado simples
   * @param {number} idBot - id único do botão
   * @param {string} texto - texto a exibir
   * @returns {HTMLElement} botão criado
   */
  function criarBotSalv(idBot, texto) {
    const Botao = document.createElement("button");
    Botao.id = `Botao${idBot}`;
    Botao.style.cssText = `
            padding: 2px 4px;
            border-radius: 8px;
            border: 1px solid;
            cursor: pointer;
            background-color: transparent;
            color: white;
            font-size: 10px;
            height: 22px;
            display: flex;
            align-items: center;
            `;
    Botao.textContent = `${texto}`;
    return Botao;
  }

  /**
   * copiarTexto - copia texto para clipboard
   * @param {string} texto - texto a copiar
   */
  async function copiarTexto(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      Hlog("Texto copiado com sucesso!");
    } catch (err) {
      Herror("Erro ao copiar texto: ", err);
    }
  }

  /**
   * ADDCaiPausas - cria container para exibir tabela de pausas
   * Define 5 colunas: Excluir, Pausa, Início, Fim, Duração
   * @returns {HTMLElement} caixa container das pausas
   */
  function ADDCaiPausas() {
    const caixa = document.createElement("div");
    caixa.id = "CaiDPa";
    caixa.style.cssText = `
      background: ${Ccor.Config};
      margin-left: 5px;
      border-radius: 8px;
      padding: 5px;
      max-height: 178px;
      height: max-content;
      border: 1px solid white;
      transition: 0.5s;
      overflow: auto;
      display: grid;
      grid-template-columns: repeat(4, auto);
      grid-auto-flow: row;
      gap: 2px 6px;
    `;

    /**
     * AddTituloCp - cria um elemento título para seção na configuração
     * @param {string} titulo - texto do título
     * @returns {HTMLElement} div formatada com título
     */
    function AddTituloCp(titulo) {
      const title = document.createElement("div");
      title.textContent = titulo;
      title.style.cssText = `
        font-size: 14px;
        border-bottom: 1px dashed;
        display: flex;
        align-items: center;
        justify-content: center;
      `;
      return title;
    }

    ["Pausa", "Duração", "Início", "Fim"].forEach((f) => {
      caixa.append(AddTituloCp(f));
    });

    function itemdetab(id, pausa, inicio, fim, duracao) {
      caixa.append(
        criarItemTabela(id, "pausa", pausa),
        criarItemTabela(
          id,
          "duracao",
          duracao === "---" ? duracao : tempoEncurtado(duracao),
        ),
        criarItemTabela(id, "inicio", inicio),
        criarItemTabela(id, "fim", fim),
      );
    }

    /**
     * criarItemTabela - cria célula de tabela com ícone ou texto
     * @param {number} id - id da pausa
     * @param {string} campo - tipo de campo (id, pausa, etc)
     * @param {string} textoExibicao - texto a exibir
     * @returns {HTMLElement} célula formatada
     */
    function criarItemTabela(id, campo, textoExibicao) {
      const caixa = document.createElement("div");
      caixa.id = `${campo}${id}`;
      caixa.innerHTML = textoExibicao;
      caixa.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        `;

      return caixa;
    }

    if (Array.isArray(dadosdePausas) && dadosdePausas.length > 0) {
      const ordenado = [...dadosdePausas].sort(
        (a, b) => Number(a.id) - Number(b.id),
      );

      ordenado.forEach((item) => {
        // Usa as chaves em minúsculas conforme seu objeto atual
        const inicioHora = item?.inicio?.hora ?? "<--->";
        const fimHora = item?.fim?.hora ?? "<--->";
        const duracao = item?.duracao ?? "<--->";
        const pausa = item?.pausa ?? "";

        let oId = fimHora === "<--->" ? "Ag" : item.id;

        itemdetab(oId, pausa, inicioHora, fimHora, duracao);
      });
    }

    //Hlog(`Pausas ${JSON.stringify(dadosdePausas)}`);

    return caixa;
  }

  // =====================================
  // PREMIUM WEB AUDIO PLAYER
  // =====================================
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  const asCofMus = {
    stopMusic: false,
    repetirMusic: true,
    osciladoresAtivos: [],
  };

  // =====================================
  // REVERB
  // =====================================
  function criarReverb(segundos = 2.5) {
    const sampleRate = audioCtx.sampleRate;
    const length = sampleRate * segundos;
    const impulse = audioCtx.createBuffer(2, length, sampleRate);

    for (let c = 0; c < 2; c++) {
      const data = impulse.getChannelData(c);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
      }
    }
    return impulse;
  }

  const reverb = audioCtx.createConvolver();
  reverb.buffer = criarReverb(2.8);
  reverb.connect(audioCtx.destination);

  // =====================================
  // BPM
  // =====================================
  function notaParaMs(valor, bpm) {
    return (60000 / bpm) * valor;
  }

  // =====================================
  // TOCAR MÚSICA
  // =====================================
  async function tocarMusica(musica) {
    asCofMus.stopMusic = false;
    await audioCtx.resume();

    const bpm = musica.config.bpm || 120;

    for (const [notaTexto, valor] of musica.notas) {
      if (asCofMus.stopMusic) {
        console.log("Música interrompida");
        return;
      }

      const duracao = notaParaMs(valor, bpm);

      if (notaTexto === "PAUSA") {
        await new Promise((r) => setTimeout(r, duracao));
        continue;
      }

      const notas = notaTexto.split("+");
      notas.forEach((nota) => {
        const freq = musica.config.frequencias[nota];
        if (!freq) return;
        tocarNotaPremium(freq, duracao, musica.config);
      });

      await new Promise((r) => setTimeout(r, duracao));
    }

    if (asCofMus.repetirMusic && !asCofMus.stopMusic) {
      return tocarMusica(musica);
    }
    console.log("Fim da música");
  }

  // =====================================
  // NOTA PREMIUM (CORRIGIDA)
  // =====================================
  function tocarNotaPremium(freqFundamental, duracao, config) {
    const now = audioCtx.currentTime;
    const duracaoSegundos = duracao / 1000;
    const parciais = config.parciais || [{ mult: 1, vol: 1, dec: 1 }];

    parciais.forEach((parcial) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const pan = audioCtx.createStereoPanner();
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();

      osc.type = config.oscType || "sine";
      osc.frequency.setValueAtTime(freqFundamental * parcial.mult, now);

      // Vibrato
      lfo.frequency.setValueAtTime(config.vibratoSpeed || 5, now);
      lfoGain.gain.setValueAtTime(config.vibratoDepth || 0, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      // Stereo Pan
      pan.pan.setValueAtTime(Math.random() * 0.5 - 0.25, now);

      // Configurações do Envelope ADSR
      const volumeMaximo = (config.volume || 0.2) * parcial.vol;
      const attack = config.attack || 0.01;
      const decay = config.decay || 0.1;
      const sustain = config.sustain || 0.4;
      const release = (config.release || 1.5) * parcial.dec;

      const tempoAttack = now + attack;
      let tempoFimDoSom;

      if (config.percussivo) {
        // Modo Sino: Bate e já começa a morrer imediatamente
        tempoFimDoSom = tempoAttack + release;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volumeMaximo, tempoAttack);
        gain.gain.exponentialRampToValueAtTime(0.0001, tempoFimDoSom);
      } else {
        // Modo Normal (Alarme)
        const tempoDecay = tempoAttack + decay;
        const tempoSustain = now + duracaoSegundos;
        tempoFimDoSom = tempoSustain + release;

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(volumeMaximo, tempoAttack);
        gain.gain.linearRampToValueAtTime(volumeMaximo * sustain, tempoDecay);
        gain.gain.setValueAtTime(volumeMaximo * sustain, tempoSustain);
        gain.gain.exponentialRampToValueAtTime(0.0001, tempoFimDoSom);
      }

      // Conexões de Áudio
      osc.connect(gain);
      gain.connect(pan);
      gain.connect(reverb);
      pan.connect(audioCtx.destination);

      // Início e parada programada
      osc.start(now);
      lfo.start(now);
      osc.stop(tempoFimDoSom);
      lfo.stop(tempoFimDoSom);

      asCofMus.osciladoresAtivos.push(osc);

      // Faxina de memória
      osc.onended = () => {
        asCofMus.osciladoresAtivos = asCofMus.osciladoresAtivos.filter(
          (o) => o !== osc,
        );
        osc.disconnect();
        lfo.disconnect();
        lfoGain.disconnect();
        gain.disconnect();
        pan.disconnect();
      };
    });
  }

  // =====================================
  // PARAR
  // =====================================
  function pararMusica() {
    asCofMus.stopMusic = true;

    asCofMus.osciladoresAtivos.forEach((osc) => {
      try {
        osc.stop();
      } catch {}
    });

    asCofMus.osciladoresAtivos = [];

    console.log("Parado");
  }

  // =====================================
  // MUSIC
  // =====================================

  const jingleBellsSinoPequeno = {
    config: {
      percussivo: true,
      bpm: 180,
      oscType: "sine",
      volume: 0.2, // Volume um pouco menor porque agudos soam mais altos ao ouvido
      vibratoDepth: 0,
      vibratoSpeed: 0,

      // Envelope rápido e estalado de sino pequeno
      attack: 0.001, // 1ms: toque instantâneo de metal leve
      release: 1.1, // Cauda curta e limpa (não embola as notas rápidas)

      // Parciais de metal leve/cristalino (sem graves pesados)
      parciais: [
        { mult: 1.0, vol: 1.0, dec: 1.0 }, // Nota principal (cristalina)
        { mult: 2.0, vol: 0.6, dec: 0.7 }, // Oitava acima (brilho doce)
        { mult: 2.76, vol: 0.45, dec: 0.35 }, // Toque metálico agudo
        { mult: 4.0, vol: 0.3, dec: 0.2 }, // Cintilância de sininho
        { mult: 5.8, vol: 0.2, dec: 0.08 }, // Estalo inicial da batida ("tlim")
      ],

      // Frequências duas oitavas acima (Região C6 - bem agudo e delicado)
      frequencias: {
        C6: 1046.5,
        D6: 1174.66,
        E6: 1318.51,
        F6: 1396.91,
        G6: 1567.98,
        A6: 1760.0,
        B6: 1975.53,
        C7: 2093.0,
      },
    },
    notas: [
      ["E6", 1],
      ["E6", 1],
      ["E6", 2],
      ["E6", 1],
      ["E6", 1],
      ["E6", 2],
      ["E6", 1],
      ["G6", 1],
      ["C6", 1],
      ["D6", 1],
      ["E6", 4],
      ["F6", 1],
      ["F6", 1],
      ["F6", 1.5],
      ["F6", 0.5],
      ["F6", 1],
      ["E6", 1],
      ["E6", 1],
      ["E6", 0.5],
      ["E6", 0.5],
      ["E6", 1],
      ["D6", 1],
      ["D6", 1],
      ["E6", 1],
      ["D6", 2],
      ["G6", 2],
    ],
  };

  const alarmeBipsIntercalados = {
    config: {
      bpm: 120, // Ritmo compassado de 2 bipes por segundo
      oscType: "square", // Onda senoidal pura para som de bipe eletrônico limpo
      volume: 0.16, // Volume ligeiramente maior por ser uma frequência pura
      vibratoDepth: 0,
      vibratoSpeed: 0,
      attack: 0.001, // Ataque instantâneo para estalar o início do bipe
      decay: 0.05,
      sustain: 0.8, // Mantém o bipe firme até o corte
      release: 0.01, // Corte abrupto sem eco
      parciais: [
        { mult: 1.0, vol: 1.0, dec: 1.0 }, // Apenas a frequência fundamental para pureza
      ],
      frequencias: {
        BipeAlto: 500.0, // Tom agudo clássico de despertador de pulso
        BipeBaixo: 500.0, // Tom secundário para o efeito intercalado
      },
    },
    notas: [
      // Primeiro par de bipes rápidos
      ["BipeAlto", 0.25],
      ["PAUSA", 0.25],
      ["BipeAlto", 0.25],
      ["PAUSA", 0.25],

      // Pausa longa de respiro entre os blocos
      ["PAUSA", 1.0],

      // Segundo par de bipes com tom intercalado (mais grave)
      ["BipeBaixo", 0.25],
      ["PAUSA", 0.25],
      ["BipeBaixo", 0.25],
      ["PAUSA", 0.25],

      // Pausa longa para reiniciar o ciclo do alarme
      ["PAUSA", 1.0],
    ],
  };

  /**
   * ADDCaixaDAviso - cria caixa de diálogo confirmação (Sim/Não)
   * @param {string} titulo - título do diálogo
   * @param {Function} funcao - callback ao clicar em "Sim"
   * @returns {HTMLElement} caixa de aviso posicionada
   */
  function ADDCaixaDAviso(titulo, funcao) {
    const caixa = document.createElement("div");
    caixa.id = "CaiDeAvi";
    caixa.style.cssText = `
        background: ${Ccor.Principal};
        position: absolute;
        padding: 6px 10px;
        border-radius: 12px;
       display: flex;
        flex-direction: column;
        align-items: center;
        `;

    const elementoTitulo = document.createElement("div");
    elementoTitulo.innerHTML = titulo;
    elementoTitulo.style.cssText = `
            font-size: 14px;
            border-bottom-style: dashed;
            border-width: 1px;
            margin-bottom: 6px;
        `;

    const elementoPergunta = document.createElement("div");
    elementoPergunta.style.cssText = `
        margin-bottom: 8px;
        `;
    elementoPergunta.innerHTML = "Tem Certeza ?";

    const caixaBotoes = document.createElement("div");
    caixaBotoes.style.cssText = `
        display: flex;
        justify-content: space-between;
        width: 100%;
        `;

    /**
     * criarBotaoOpcao - cria botão de opção (Sim/Não)
     * @param {string} texto - texto do botão (Sim ou Não)
     * @returns {HTMLElement} botão formatado
     */
    function criarBotaoOpcao(texto) {
      const botao = document.createElement("div");
      botao.innerHTML = texto;
      botao.style.cssText = `
            cursor: pointer;
            border: white 1px solid;
            border-radius: 15px;
            padding: 2px 4px;
           `;
      botao.addEventListener("mouseover", function () {
        botao.style.background = "white";
        botao.style.color = Ccor.Principal;
      });

      botao.addEventListener("mouseout", function () {
        botao.style.background = "";
        botao.style.color = "";
      });
      botao.addEventListener("click", function () {
        if (texto === "Sim") {
          funcao();
          caixa.remove();
        } else {
          caixa.remove();
        }
      });
      return botao;
    }

    caixaBotoes.appendChild(criarBotaoOpcao("Sim"));
    caixaBotoes.appendChild(criarBotaoOpcao("Não"));

    caixa.appendChild(elementoTitulo);
    caixa.appendChild(elementoPergunta);
    caixa.appendChild(caixaBotoes);

    return caixa;
  }

  //partes do times >>>

  // ========= ESTADO =========

  // Referências globais para que possamos desconectar depois
  let lifecycleObs = null; // observer que monitora sumiço/volta do tablist
  let docObs = null; // observer temporário usado até o tablist aparecer
  let tablistRef = null; // referência atual do [data-test-id="header-tablist"]

  /** @typedef {{ id: string, datatime: string|null, nome: string|null }} TicketInfo */

  let ticketsObservados = [];

  /** @type {Map<string, Function>} */
  const ticketDebouncers = new Map();

  let tooltipObserver = null;

  let listaTicketCabecalho = [];

  // ========= HELPERS =========
  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /**
   * Aguarda o aparecimento de um elemento no DOM.
   * @param {string|Function} selector - seletor CSS ou função que retorna o elemento.
   * @param {Element|Document} root - raiz da observação.
   * @param {number} timeout - ms
   * @returns {Promise<Element|null>}
   */
  function waitForElement(selector, root = document, timeout = 15000) {
    const getEl = () =>
      typeof selector === "function"
        ? selector()
        : (root || document).querySelector(selector);

    return new Promise((resolve) => {
      const el = getEl();
      if (el) return resolve(el);

      const obsRoot = root && root.nodeType ? root : document;
      const obs = new MutationObserver(() => {
        const e = getEl();
        if (e) {
          obs.disconnect();
          resolve(e);
        }
      });
      obs.observe(obsRoot, { childList: true, subtree: true });

      const to = setTimeout(() => {
        obs.disconnect();
        resolve(null);
      }, timeout);

      window.addEventListener(
        "beforeunload",
        () => {
          clearTimeout(to);
          obs.disconnect();
        },
        { once: true },
      );
    });
  }

  // ========= COLETA DE IDS =========
  function ObterEntityId() {
    const container =
      tablistRef || document.querySelector('[data-test-id="header-tablist"]');

    // ✅ não existe ou já foi removido
    if (!container || !container.isConnected) {
      return { total: 0, elementos: [], ids: [] };
    }

    // ✅ DOM ainda em reconstrução (tabs não prontas)
    if (
      !container.querySelector('[data-test-id="header-tab"], [data-entity-id]')
    ) {
      return { total: 0, elementos: [], ids: [] };
    }

    const itens = [...container.querySelectorAll("[data-entity-id]")];
    return {
      total: itens.length,
      elementos: itens,
      ids: itens.map((el) => el.getAttribute("data-entity-id")).filter(Boolean),
    };
  }

  // Helper: root do ticket (mesmo seletor usado em observarTicket)
  function pegarConteinerChat(id) {
    return document.querySelector(
      `[data-ticket-id="${CSS.escape(id)}"] [data-test-id="omni-log-container"]`,
    );
  }

  // ========= SYNC DE IDS =========
  function SincronizarTicketsObservados() {
    Hlog("Sincronizando tickets observados...");

    const idsAtual = ObterEntityId().ids.map(String); // garante string

    const idsAtualLimpo = [];
    const idsNaLista = [];
    const idsRemovidos = [];
    const idsNovos = [];

    idsAtual.forEach((ids) => {
      const temLetra = /[a-zA-Z]/.test(ids);
      if (!temLetra) {
        idsAtualLimpo.push(ids);
      }
    });

    listaTicketCabecalho.forEach((linhas) => {
      if (!idsNaLista.includes(linhas.id)) {
        idsNaLista.push(linhas.id);
      }

      if (!idsAtualLimpo.includes(linhas.id)) {
        idsRemovidos.push(linhas.id);
      }
    });

    Hlog(`idsRemovidos: ${idsRemovidos}`);

    Hlog(`idsNaLista: ${idsNaLista}`);

    idsAtualLimpo.forEach((id) => {
      if (!idsNaLista.includes(id)) {
        idsNovos.push(id);
      }
    });

    Hlog(`idsNovos: ${idsNovos}`);

    //gfg
    //alistaNova.filter(item => item.id !== 13);

    // --- Verificar/reconectar os já existentes (anteriores) ---
    // Para todos os IDs que ainda estão na aba agora
    idsAtualLimpo.forEach((id) => {
      const observerExiste = ticketsObservados.includes(id);

      if (!observerExiste) {
        // Não há observer para um ID que está visível → adicionar
        observarTicket(id);
        Hlog(`Observer faltando para ID existente; adicionado: ${id}`);
        return;
      }

      // Há observer, mas o root pode ter sido recriado/desconectado
      // Se não houver root ou não estiver conectado, reconecta
      const ConteinerChat = pegarConteinerChat(id);
      if (!ConteinerChat || !ConteinerChat.isConnected) {
        try {
          pararObservacaoTicket(id); // desconecta o antigo com segurança
        } catch {
          /* noop */
        }
        observarTicket(id);
        Hlog(`Observer reconectado (root foi recriado) para: ${id}`);
      }
    });

    // --- Remover os que saíram ---
    if (idsRemovidos.length) {
      idsRemovidos.forEach((id) => {
        pararObservacaoTicket(id);
        const listaLimpa = listaTicketCabecalho.filter(
          (item) => item.id !== id,
        );
        listaTicketCabecalho = listaLimpa;
        Hlog(`ID removido e observador limpo: ${id}`);
      });
    }
  }

  // ========= OBSERVAÇÃO DE TICKET =========
  async function observarTicket(id) {
    // Evita criar mais de um observer para o mesmo ticket
    if (ticketsObservados.includes(id)) return;

    // Função que localiza o container de logs do ticket pelo data-ticket-id
    const selector = () =>
      document.querySelector(
        `[data-ticket-id="${CSS.escape(id)}"] [data-test-id="omni-log-container"]`,
      );

    // Tenta encontrar o elemento imediatamente
    let root = selector();

    // Se não encontrar, aguarda o elemento aparecer no DOM (até 20s)
    if (!root) {
      root = await waitForElement(selector, document, 20000);
    }

    // Se mesmo após aguardar o elemento não existir, registra um aviso e sai
    if (!root) {
      Hwarn(
        `Não foi possível localizar o omni-log-container para o ticket ${id} (timeout).`,
      );
      return;
    }

    // Cria um debounce para o ticket caso ainda não exista
    if (!ticketDebouncers.has(id)) {
      ticketDebouncers.set(
        id,
        debounce(() => atualizarMudancaTicket(id), config.DEBOUNCE_MS),
      );
    }

    // Recupera a função debounced associada ao ticket
    const debounced = ticketDebouncers.get(id);

    // Cria um MutationObserver para reagir a mudanças no DOM
    const obs = new MutationObserver(() => {
      // Ao detectar alterações, chama o handler de forma debounced
      debounced();
    });

    // 👉 Executa imediatamente para capturar o estado inicial (ex.: datetime atual)
    await atualizarMudancaTicket(id);
    addContagem(id);
    //Hlog("atualizarMudancaTicket Chamado");

    // Observa adições/remoções de nós dentro do container, inclusive em subárvores
    obs.observe(root, { childList: true, subtree: true });

    // Armazena o observer para evitar duplicações e permitir controle futuro
    const item = { id: id, obs: obs };

    ticketsObservados.push(item);
  }

  function removeTicket(id) {
    const index = ticketsObservados.findIndex((item) => item.id === id);
    if (index !== -1) ticketsObservados.splice(index, 1);
  }

  function pararObservacaoTicket(id) {
    let ticket;

    ticketsObservados.forEach((item) => {
      if (item.id == id) ticket = item.obs;
    });

    if (ticket) {
      try {
        ticket.disconnect();
      } catch {
        /* noop */
      }

      removeTicket(id);
    }
    if (ticketDebouncers.has(id)) {
      ticketDebouncers.delete(id);
    }
    const ContadorId = `Contador${id}`;
    const Contador = document.getElementById(ContadorId);
    if (Contador) Contador.remove();
  }

  // ========= ENCONTRAR ÚLTIMO TIMESTAMP =========
  function varrerChat(id) {
    try {
      const cssEscape =
        window.CSS && typeof CSS.escape === "function"
          ? CSS.escape
          : (s) => String(s).replace(/["\\]/g, "\\$&");

      const root = document.querySelector(
        `[data-ticket-id="${cssEscape(String(id))}"] [data-test-id="omni-log-container"]`,
      );
      if (!root) return null;

      const items = root.querySelectorAll(
        '[data-test-id="omni-log-comment-item"]',
      );
      if (!items.length) return null;

      // =============================================================
      // 1) --- IDENTIFICAR O ÚLTIMO ITEM COM DATETIME OU NOME ---
      // =============================================================
      let ultimo = null;

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];

        // --- datetime ---
        let datatime = null;
        const rel = it.querySelector(
          'time[data-test-id="timestamp-relative"][datetime]',
        );
        const abs = it.querySelector(
          'time[data-test-id="timestamp-absolute"][datetime]',
        );
        const any = it.querySelector("time[datetime]");

        const timeEl = rel || abs || any;
        const suffix = rel ? "R" : abs ? "A" : "";

        if (timeEl) {
          const dt = timeEl.getAttribute("datetime");
          if (dt && dt.trim()) {
            datatime = dt.trim() + suffix;
          }
        }

        // --- nome (sender) ---
        let nome = "";
        const senderEl = it.querySelector(
          '[data-test-id="omni-log-item-sender"]',
        );
        if (senderEl) {
          nome = (senderEl.textContent || "").trim();
        }

        if (!nome) {
          const userLink = it.querySelector(
            '[data-test-id="omni-log-comment-user-link"]',
          );
          if (userLink) {
            nome = (userLink.textContent || "").trim();
          }
        }

        if (!nome) {
          const article =
            it.closest('[data-test-id="omni-log-comment-item"]') || it;
          const aria = article?.getAttribute?.("aria-label") || "";
          const m = aria.match(/Mensagem de\s*(.+?)\s*,\s*por\s/i);
          if (m && m[1]) {
            nome = m[1].trim();
          }
        }

        const itemTextoMensagem = it.querySelector(
          '[data-test-id="omni-log-omni-to-ag-comment"]',
        );

        const textoMensagem = itemTextoMensagem
          ? itemTextoMensagem.textContent
          : null;

        if (datatime || nome) {
          ultimo = { index: i, datatime, nome, elemento: it, textoMensagem };
          break;
        }
      }

      if (!ultimo) return null;

      // =============================================================
      // 2) --- NOVA AÇÃO ---
      // Encontrar sequência consecutiva do mesmo nome
      // =============================================================

      const nomeAlvo = ultimo.nome;
      let count = 1;
      let primeiroDatetimeDaSequencia = ultimo.datatime;

      // varrer para trás até quebrar a sequência
      for (let j = ultimo.index - 1; j >= 0; j--) {
        const it = items[j];

        // extrair nome novamente
        let nomeTemp = "";
        const senderEl = it.querySelector(
          '[data-test-id="omni-log-item-sender"]',
        );
        if (senderEl) {
          nomeTemp = (senderEl.textContent || "").trim();
        }

        if (!nomeTemp) {
          const userLink = it.querySelector(
            '[data-test-id="omni-log-comment-user-link"]',
          );
          if (userLink) nomeTemp = (userLink.textContent || "").trim();
        }

        if (!nomeTemp) {
          const article =
            it.closest('[data-test-id="omni-log-comment-item"]') || it;
          const aria = article?.getAttribute?.("aria-label") || "";
          const m = aria.match(/Mensagem de\s*(.+?)\s*,\s*por\s/i);
          if (m && m[1]) {
            nomeTemp = m[1].trim();
          }
        }

        // se mudou o nome → para
        if (nomeTemp !== nomeAlvo) break;

        // ler datetime
        const rel = it.querySelector(
          'time[data-test-id="timestamp-relative"][datetime]',
        );
        const abs = it.querySelector(
          'time[data-test-id="timestamp-absolute"][datetime]',
        );
        const any = it.querySelector("time[datetime]");

        const timeEl = rel || abs || any;
        const suffix = rel ? "R" : abs ? "A" : "";

        if (timeEl) {
          const dt = timeEl.getAttribute("datetime");
          if (dt && dt.trim()) {
            primeiroDatetimeDaSequencia = dt.trim() + suffix;
          }
        }

        count++;
      }

      // =============================================================
      // 3) --- RETORNO COMPLETO ---
      // =============================================================
      return {
        ultimoDatetime: ultimo.datatime,
        ultimoNome: ultimo.nome,
        elemento: ultimo.elemento,
        quantidade: count,
        primeiroDatetime: primeiroDatetimeDaSequencia,
        ultimoTextoMensagem: ultimo.textoMensagem,
      };
    } catch (err) {
      console.error("Erro em varrerChat:", err);
      return null;
    }
  }

  // ========= CALLBACK DE MUDANÇA DO TICKET =========
  function atualizarMudancaTicket(id) {
    const chat = varrerChat(id);

    if (!chat) {
      Hlog(`(sem dados) ticket ${id}, mantendo anterior`);
      return;
    }

    let itemdaLista = {};

    itemdaLista.id = id;
    itemdaLista.setor = null;
    itemdaLista.status = null;
    itemdaLista.agente = null;
    itemdaLista.UltimoTime = chat.ultimoDatetime || null;
    itemdaLista.nomeCliente = null;
    itemdaLista.nomeUltimaMens = chat.ultimoNome || null;
    itemdaLista.ultimoTextoMensagem = chat.ultimoTextoMensagem || null;
    itemdaLista.NumeroMensagensSequencia = chat.quantidade || null;
    itemdaLista.PrimeiroDateTimeSequencia = chat.primeiroDatetime || null;

    let itemdaListaAnterior = {};

    if (!listaTicketCabecalho.length) {
      listaTicketCabecalho.push(itemdaLista);
      Hlog(`Adicionado a listaTicketCabecalho ${id}`);
    } else {
      const listaNTicket = [];
      listaTicketCabecalho.forEach((itemLista) => {
        listaNTicket.push(itemLista.id);
        if (itemLista.id == id) {
          if (itemdaLista != itemLista) {
            Object.keys(itemLista).forEach((chave) => {
              if (
                chave == "nomeCliente" &&
                chat.ultimoNome &&
                itemLista.agente &&
                chat.ultimoNome != itemLista.agente
              ) {
                itemdaLista[chave] = chat.ultimoNome;
              }

              if (itemdaLista[chave] !== itemLista[chave]) {
                itemLista[chave] = itemdaLista[chave];

                Hlog(`Atualizado ${id}: ${chave} = ${itemLista[chave]}`);
              }
            });
          } else {
            Hlog(`(sem mudança) ticket ${id}`);
          }
        }
      });

      if (!listaNTicket.includes(id)) {
        listaTicketCabecalho.push(itemdaLista);
        Hlog(`Adicionado a lista: ${id}`);
      }
    }

    Hlog(`listaTicketCabecalho: `);
    Hlog(listaTicketCabecalho);
  }

  // ========= BOOTSTRAP =========
  (async function bootstrap() {
    const SELECTOR = '[data-test-id="header-tablist"]';
    let tablist = document.querySelector(SELECTOR);

    function conectarNoTablist(el) {
      if (!el) return null;
      iniciarObservacaoTooltip(el); // sua função existente
      tablistRef = el; // <<< guarde referência global
      return el;
    }

    if (!tablist) {
      tablist = await waitForElement(SELECTOR, document, 20000);
    }

    if (!tablist) {
      Hwarn(
        'Elemento [data-test-id="header-tablist"] não encontrado (timeout). Observando o documento até aparecer.',
      );

      // <<< GUARDE no docObs
      docObs = new MutationObserver(() => {
        const t = document.querySelector(SELECTOR);
        if (t) {
          try {
            docObs.disconnect();
          } catch {}
          docObs = null;
          tablist = conectarNoTablist(t);
          try {
            SincronizarTicketsObservados();
          } catch (e) {
            Hwarn("Erro ao sincronizar tickets (inicial):", e);
          }
        }
      });

      docObs.observe(document.documentElement || document, {
        childList: true,
        subtree: true,
      });

      try {
        SincronizarTicketsObservados();
      } catch (e) {
        Hwarn("Erro ao sincronizar tickets (fallback):", e);
      }
      return;
    }

    tablist = conectarNoTablist(tablist);
    try {
      SincronizarTicketsObservados();
    } catch (e) {
      Hwarn("Erro ao sincronizar tickets (pós-conexão inicial):", e);
    }

    // <<< GUARDE no lifecycleObs
    lifecycleObs = new MutationObserver(() => {
      if (tablist && !document.contains(tablist)) {
        tablist = null;
        tablistRef = null;
      }
      if (!tablist) {
        const t = document.querySelector(SELECTOR);
        if (t && verConfig().OBS_ATIVO) {
          // respeite a flag
          tablist = conectarNoTablist(t);
          try {
            SincronizarTicketsObservados();
          } catch (e) {
            Hwarn("Erro ao sincronizar tickets (reconexão):", e);
          }
        }
      }
    });

    lifecycleObs.observe(document.documentElement || document, {
      childList: true,
      subtree: true,
    });
  })();

  function iniciarObservacaoTooltip(headerTablist) {
    if (tooltipObserver) {
      try {
        tooltipObserver.disconnect();
      } catch {}
      tooltipObserver = null;
    }

    // Debounce do sync (evita tempestade de eventos)
    const syncDebounced = debounce(() => {
      if (!verConfig().OBS_ATIVO) return;
      try {
        SincronizarTicketsObservados();
      } catch (e) {
        Hwarn("Erro ao sincronizar tickets (tablist observer):", e);
      }
    }, 120);

    // Checa se a mutation realmente envolve tabs/tickets
    function mutationTemEntity(m) {
      const nodes = [
        ...(m.addedNodes ? Array.from(m.addedNodes) : []),
        ...(m.removedNodes ? Array.from(m.removedNodes) : []),
      ];

      for (const n of nodes) {
        if (!n || n.nodeType !== 1) continue;

        // o próprio nó é uma aba?
        if (n.matches?.('[data-entity-id],[data-test-id="header-tab"]'))
          return true;

        // ou contém alguma aba dentro?
        if (n.querySelector?.('[data-entity-id],[data-test-id="header-tab"]'))
          return true;
      }
      return false;
    }

    tooltipObserver = new MutationObserver((mutations) => {
      if (!verConfig().OBS_ATIVO) return;

      for (const m of mutations) {
        if (m.type !== "childList") continue;
        if (mutationTemEntity(m)) {
          // Debug opcional:
          Hlog("[tablist] mudança relevante detectada → syncDebounced()");
          syncDebounced();
          break;
        }
      }
    });

    // ✅ Aqui está o ponto chave: subtree: true
    tooltipObserver.observe(headerTablist, {
      childList: true,
      subtree: true,
    });

    Hlog('Observando [data-test-id="header-tablist"] (childList + subtree).');
  }

  function getStatusAntesDoTicket(numeroTicket) {
    if (!numeroTicket) return { resolvido: false, status: "DESCONHECIDO" };

    const ticketSpan = [
      ...document.querySelectorAll(
        '[data-test-id="tabs-section-nav-item-ticket"]',
      ),
    ].find((el) => el.textContent.includes(`Ticket #${numeroTicket}`));

    if (!ticketSpan) {
      return { resolvido: false, status: "NÃO ENCONTRADO" };
    }

    const statusEl = ticketSpan.querySelector(".ticket_status_label");

    const oId = document.querySelector(
      `[data-entity-id="${CSS.escape(numeroTicket)}"][data-test-id="header-tab"]`,
    );

    const Alterado = oId.querySelector(
      '[data-test-id="omnitab-dirty-notification"]',
    );

    if (!statusEl) {
      return { resolvido: false, status: "EM ANDAMENTO" };
    }

    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim();

    const statusTxt = normalize(statusEl.textContent).toUpperCase();

    return {
      resolvido: /RESOLVIDO|SOLVED|ENCERRADO/.test(statusTxt),
      status: statusTxt,
    };
  }

  //desligamento e pausa
  function __safeDisconnect(obs) {
    if (!obs) return;
    try {
      obs.disconnect();
    } catch {}
  }

  function desligarBootstrapEMonitoramento(motivo = "desligado manualmente") {
    // 1) Bloqueia novas conexões durante a limpeza
    configUser.OBS_ATIVO = false;

    // 2) Desconecta observers "globais"
    __safeDisconnect(tooltipObserver); // criado em iniciarObservacaoTooltip
    tooltipObserver = null;

    __safeDisconnect(lifecycleObs); // criado no bootstrap
    lifecycleObs = null;

    __safeDisconnect(docObs); // criado no bootstrap quando tablist não existe
    docObs = null;

    tablistRef = null; // solta referência

    if (listaTicketCabecalho.length) {
      for (const linha of listaTicketCabecalho) {
        try {
          pararObservacaoTicket(linha.id);
        } catch (e) {
          Hwarn(`Erro ao pararObservacaoTicket(${linha.id}):`, e);
        }
      }
    }

    Hlog(`Monitoramento desligado: ${motivo}`);
  }

  function retomarObservacao(motivo = "retomado") {
    configUser.OBS_ATIVO = true;

    // Recria o observer do tablist se o elemento existir
    const t = document.querySelector('[data-test-id="header-tablist"]');
    if (t) {
      iniciarObservacaoTooltip(t);
      tablistRef = t;
    } else {
      // sem tablist agora, recrie o docObs para aguardar
      docObs = new MutationObserver(() => {
        const tt = document.querySelector('[data-test-id="header-tablist"]');
        if (tt) {
          try {
            docObs.disconnect();
          } catch {}
          docObs = null;
          iniciarObservacaoTooltip(tt);
          tablistRef = tt;
          try {
            SincronizarTicketsObservados();
          } catch (e) {
            Hwarn("Erro ao sincronizar tickets (retomada):", e);
          }
        }
      });
      docObs.observe(document.documentElement || document, {
        childList: true,
        subtree: true,
      });
    }

    // Sincroniza os IDs atuais das abas e recria observers por ticket
    try {
      SincronizarTicketsObservados();
    } catch (e) {
      Hwarn("Erro ao sincronizar tickets (retomada):", e);
    }

    Hlog(`Observação retomada: ${motivo}`);
  }

  function addContagem(id) {
    const e = `Contador${id}`;
    const c = document.getElementById(e);

    if (c) {
      Hlog(`${e} ja existe`);
      return;
    }

    const ab = document.querySelector('[data-test-id="header-tablist"]');

    const a = ab.querySelector(`[data-entity-id="${CSS.escape(id)}"]`);

    const b = document.createElement("div");
    b.id = e;
    b.style.cssText = `
      box-sizing: border-box;
      justify-self: center;
      background: darkcyan;
      border-radius: 6px;
      padding: 0px 3px;
      margin-bottom: -2px;
      font-size: 12px;
      position: relative;
      z-index: 1;
      color: white;
    `;
    b.textContent = "...";

    if (a && ab) {
      const d = a.querySelectorAll("div")[0];
      d.style.flexDirection = "column";

      d.prepend(b);

      Hlog(`Adicionado em data-entity-id="${id}"`);
    } else {
      Hlog(`data-entity-id="${id}" não encontrado`);
    }
  }

  function EncontrarAgenteESetor(id) {
    const conteinerDoTicket = document.querySelector(
      `[data-test-id="ticket-${id}-standard-layout"]`,
    );

    if (!conteinerDoTicket) return { agente: null, setor: null };

    const linhaAtribuido = conteinerDoTicket.querySelector(
      '[data-test-id="assignee-field-selected-agent-tag"]',
    );

    if (!linhaAtribuido) return { agente: null, setor: null };

    const elementosComTitle = linhaAtribuido.querySelectorAll("[title]");
    if (elementosComTitle.length < 2) return { agente: null, setor: null };

    return {
      agente: elementosComTitle[1].getAttribute("title"),
      setor: elementosComTitle[0].getAttribute("title"),
    };
  }

  function marcarFaltaPreencher(id) {
    const conteinerId = document.querySelector(
      `[data-test-id="ticket-${CSS.escape(id)}-standard-layout"]`,
    );
    if (!conteinerId) return null;

    const caixaErro = conteinerId?.querySelector(
      '[data-test-id="ticket_saving_error_notification"]',
    );
    const erroNaTela = caixaErro ? 1 : 0;

    // 🔴 CSS de erro (injetado uma vez)
    const STYLE_ID = "estilo-ErroOb";
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        .erro-obrigatorio {
          border: 1px solid red;
          border-radius: 15px;
          padding: 0px 2px;
        }
      `;
      document.head.appendChild(style);
    }

    const oSidebar = conteinerId.querySelector("#ticket_sidebar");
    if (!oSidebar) return null;

    // 🧹 limpa erros antigos
    oSidebar
      .querySelectorAll(".erro-obrigatorio")
      .forEach((el) => el.classList.remove("erro-obrigatorio"));

    if (!caixaErro) return erroNaTela;

    // ✅ lê corretamente os spans do erro
    const osObrig = Array.from(caixaErro.querySelectorAll("li span")).map(
      (span) =>
        span.textContent.replace(" é obrigatório", "").replace(/"/g, "").trim(),
    );

    // 🔎 normalização segura
    const normalizar = (txt = "") =>
      txt
        .replace("*", "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .trim();

    if (osObrig.length === 0) return null;

    const obrigNorm = osObrig.map(normalizar);

    // ✅ agora buscamos os LABELS (não "*")
    const labels = oSidebar.querySelectorAll(
      'label[data-garden-id="forms.input_label"]',
    );

    labels.forEach((label) => {
      const textoLabel = normalizar(label.textContent);

      if (obrigNorm.includes(textoLabel)) {
        label.classList.add("erro-obrigatorio");
      }
    });

    return erroNaTela;
  }

  function AtualizarTimerChat() {
    if (!listaTicketCabecalho) return;

    let atendimentosAtivos = 0;

    for (const linha of listaTicketCabecalho) {
      if (!linha) continue; // precisa ter datatime

      //Hlog(`linha true`);
      if (!linha.status) linha.status = getStatusAntesDoTicket(linha.id).status;

      if (!linha.setor || !linha.agente) {
        const AgenteESetor = EncontrarAgenteESetor(linha.id);
        linha.setor = AgenteESetor.setor;
        linha.agente = AgenteESetor.agente;
      }

      const abaTicket = document.querySelector(
        `[data-entity-id="${CSS.escape(linha.id)}"][data-test-id="header-tab"]`,
      );

      const elementoContador = document.getElementById(`Contador${linha.id}`);

      const normalize = (s) =>
        (s || "").replace(/\s+/g, " ").trim().toUpperCase();

      const estaResolvido =
        ["RESOLVIDO", "FECHADO"].includes(normalize(linha.status)) &&
        !marcarFaltaPreencher(linha.id);

      const eMeu = config.NomeAt == linha.agente || stt.eMeuIg;

      let eWwp = 1;
      if (linha.setor) {
        eWwp = normalize(linha.setor).includes(normalize("whatsapp"));
      }
      //Hlog(`eWwp ${linha.id}:  ${eWwp}/linha.setor: ${linha.setor}`);

      //Hdebug(`Linha: `);

      //Hdebug(linha);

      if (!elementoContador) {
        if (eMeu && !estaResolvido && eWwp) {
          addContagem(linha.id); // cria contador se não existir
        }
        continue;
      }

      const agora = gerarDataHoraAtual(); // { data: "YYYY-MM-DD", hora: "HH:mm:ss" }
      const datetimeConvertido = isoParaDataHora(
        linha.PrimeiroDateTimeSequencia,
      ); // idem, vindo do ISO salvo

      //Hdebug(`datetimeConvertido: `);
      //Hdebug(datetimeConvertido);

      const diferencaUltimaMensAgora = exibirAHora(
        agora,
        0,
        datetimeConvertido,
      );
      const diferencaSegundos = converterParaSegundos(
        diferencaUltimaMensAgora.hora,
      );

      // --- COR DO FUNDO ---
      const SeisM = converterParaSegundos("00:06:00");
      const CincM = converterParaSegundos("00:05:00");
      const TresM = converterParaSegundos("00:03:00");
      //const CincS = converterParaSegundos("00:00:05");

      const maiorDeSeis = diferencaSegundos > SeisM;
      const maiorDeTres = diferencaSegundos > TresM;

      elementoContador.style.backgroundColor =
        diferencaSegundos > CincM
          ? Ccor.Alerta
          : maiorDeTres
            ? Ccor.Aviso
            : Ccor.Contagem;

      if (abaTicket)
        abaTicket.style.borderBottom = maiorDeSeis
          ? `6px solid ${Ccor.Alerta}`
          : "";

      // --- TEXTO DO CONTADOR ---
      elementoContador.textContent = tempoEncurtado(
        diferencaUltimaMensAgora.hora,
      );

      if (
        !eMeu ||
        !eWwp ||
        estaResolvido ||
        agora.data !== datetimeConvertido.data
      ) {
        if (abaTicket && abaTicket.style.borderBottom !== "")
          abaTicket.style.borderBottom = "";
        elementoContador.remove();
        Hlog(`Contador removido ${linha.id}`);
      }

      if (eMeu && !estaResolvido) {
        atendimentosAtivos++;
      }
    }
    if (atendimentosAtivos !== stt.NdeIdAtivo) {
      stt.NdeIdAtivo = atendimentosAtivos;
      Hlog(`Mudança stt.NdeIdAtivo: ${stt.NdeIdAtivo}`);
    }
  }

  //partes do times <<<

  //atualizar nome ===>>
  function obterEntityIdSelecionado() {
    //const item = document.querySelector('[data-selected="true"]');
    const item = document.querySelector('[data-entity-is-selected="true"]');
    if (!item) return null; // ou "", ou false — como preferir

    return item.getAttribute("data-entity-id");
  }

  const normalizeNome = (s) => (s || "").replace(/\s+/g, " ").trim();
  // Utilitário: formata "fulano" -> "Fulano"
  const formatPrimeiroNomeDIF = (txt) => {
    const t = (txt || "").trim();
    if (!t) return "";
    // Extrai a primeira "palavra" (até espaço)
    const first = t.split(/\s+/)[0];
    const lower = first.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  };

  function getNomeAntesDoTicket(numeroTicket) {
    if (!numeroTicket) return "-X";

    // span do ticket
    const ticketSpan = document.querySelectorAll(
      '[data-test-id="tabs-section-nav-item-ticket"]',
    );

    if (ticketSpan.length === 0) {
      return "X-X";
    }
    let onomecer = "XZX";

    ticketSpan.forEach((s) => {
      if (s.textContent.includes(`Ticket #${numeroTicket}`)) {
        const gg = s.parentElement.querySelector(
          '[data-test-id="tabs-nav-item-users"]',
        );

        if (gg) onomecer = gg.textContent;
      }
    });

    const nomeCompleto = normalizeNome(onomecer);

    return {
      primeiroNome: formatPrimeiroNomeDIF(nomeCompleto),
      nomeCompleto: nomeCompleto,
    };
  }

  function nomeETicket() {
    const numero = obterEntityIdSelecionado();
    const ticket = numero || "000000";

    let contato = "X-";
    try {
      const res = getNomeAntesDoTicket(ticket);
      contato = res && res.primeiroNome ? res.primeiroNome : "XX-XX";
    } catch (e) {
      Hwarn("Falha ao obter contato via encontrarNome():", e);
    }

    return {
      contato,
      ticket,
    };
  }

  function Preenc() {
    const oSNom = nomeETicket();

    const NomeOcAtivo = document.getElementById("NomeOcAtivo");
    const IdOcAtivo = document.getElementById("IdOcAtivo");

    if (NomeOcAtivo && NomeOcAtivo.textContent !== oSNom.contato)
      NomeOcAtivo.textContent = oSNom.contato;
    if (IdOcAtivo && IdOcAtivo.textContent !== oSNom.ticket)
      IdOcAtivo.textContent = oSNom.ticket;

    const nome = NomeOcAtivo ? "NomeOcAtivo true" : "NomeOcAtivo False";

    const tick = IdOcAtivo ? "IdOcAtivo true" : "IdOcAtivo False";

    return {
      nome: nome,
      tick: tick,
    };
  }

  //>> ==== atualizar nome Fim
})();
