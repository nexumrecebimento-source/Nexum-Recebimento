/* Ficha de Inspeção e Recebimento de Materiais — 447.OPE.FP-01 Rev.03, gerada em PDF (A4 paisagem).
   Reproduz o layout da planilha modelo Rev.03: cabeçalho com logos e código, escopo, cliente/contrato/obra,
   procedimento de referência, 15 itens por folha, observação, legenda e as quatro assinaturas. Mais de 15 itens gera folhas adicionais (FOLHA 1/2, 2/2…). */
(function () {
  const ITENS_POR_FOLHA = 15;
  const W = 297, H = 210, M = 8;               /* página e margem (mm) */
  const CW = W - 2 * M;                        /* largura útil */
  /* Colunas na mesma proporção da planilha (B..Q, com C:E e O:P mescladas) */
  const COLS = [
    ["ITEM", 5.9, "c"], ["DESCRIÇÃO", 76, "l"], ["TAG", 11.9, "c"], ["NOTA FISCAL", 11.9, "c"], ["Nº PEDIDO DE\nCOMPRA/ RM", 14.9, "c"],
    ["CERTIFICADO", 11.9, "c"], ["UND", 10.2, "c"], ["QTD.\nRECEBIDA", 11.9, "c"], ["DATA\nRECEBIMENTO", 14.1, "c"],
    ["FORNECIMENTO", 15.2, "c"], ["FORNECEDOR", 18.2, "c"], ["LOCAL DE\nRECEBIMENTO", 21.9, "c"], ["STATUS", 9.9, "c"]
  ];
  const soma = COLS.reduce((s, c) => s + c[1], 0);
  const LARG = COLS.map(c => c[1] * CW / soma);
  /* Larguras das colunas B..Q da planilha, para reproduzir as células mescladas do cabeçalho */
  const XL = { B: 5.9, C: 15.2, D: 33.8, E: 33.2, F: 11.9, G: 11.9, H: 14.9, I: 11.9, J: 10.2, K: 11.9, L: 11.9, M: 15.2, N: 14.2, O: 10.1, P: 11.8, Q: 9.9 };
  const LET = Object.keys(XL), XLS = LET.reduce((s, k) => s + XL[k], 0);
  const xDe = c => M + LET.slice(0, LET.indexOf(c)).reduce((s, k) => s + XL[k], 0) * CW / XLS;
  const span = (a, b) => [xDe(a), LET.slice(LET.indexOf(a), LET.indexOf(b) + 1).reduce((s, k) => s + XL[k], 0) * CW / XLS];

  /* Tipografia padronizada: Helvetica, tamanhos fixos por tipo de campo (sem encolher célula a célula),
     altura de linha única e alinhamento vertical pela altura das maiúsculas. */
  const PT = 0.3528, LH = 1.2, CAP = 0.72;
  const FS = { titulo: 15, campo: 7, codigo: 8.5, th: 6.2, obs: 7, legenda: 7.5, ass: 7.5 };
  function quebrar(doc, txt, w, fs, b) {
    doc.setFont("helvetica", b ? "bold" : "normal"); doc.setFontSize(fs);
    /* palavra mais larga que a coluna (ex.: 4166-REV-00) quebra no hífen, nunca no meio */
    return String(txt ?? "").split("\n").flatMap(p => {
      const pp = p.split(" ").map(t => doc.getTextWidth(t) > w && t.includes("-") ? t.replace(/-/g, "-\u0001 ") : t).join(" ");
      return doc.splitTextToSize(pp, w).map(l => l.replace(/\u0001 ?/g, "").trim());
    });
  }
  function cabe(doc, txt, w, h, fs, b, pad) { const l = quebrar(doc, txt, w - 2 * pad - 0.6, fs, b); return l.length * fs * PT * LH <= h - 0.9; }
  function texto(doc, txt, x, y, w, h, opt) {
    opt = opt || {};
    const pad = opt.pad ?? 1.2, fs = opt.fs || 7, b = !!opt.b;
    let linhas = quebrar(doc, txt, w - 2 * pad - 0.6, fs, b);
    const lh = fs * PT * LH, max = Math.max(1, Math.floor((h - (opt.top ? 1.2 : 0.9)) / lh));
    if (linhas.length > max) { linhas = linhas.slice(0, max); let u = linhas[max - 1]; while (u && doc.getTextWidth(u + "…") > w - 2 * pad) u = u.slice(0, -1); linhas[max - 1] = u.trimEnd() + "…"; }
    const bloco = (linhas.length - 1) * lh + fs * PT * CAP;
    const y0 = opt.top ? y + 1.2 + fs * PT * CAP : y + (h - bloco) / 2 + fs * PT * CAP;
    const al = opt.al || "l", tx = al === "c" ? x + w / 2 : al === "r" ? x + w - pad : x + pad;
    linhas.forEach((l, i) => doc.text(l, tx, y0 + i * lh, { align: al === "c" ? "center" : al === "r" ? "right" : "left" }));
    return doc.getTextWidth(linhas[linhas.length - 1] || "");
  }
  /* Rótulo + valor; se o valor estiver vazio, anula o espaço depois do rótulo */
  function campo(doc, rotulo, valor, x, y, w, h, fs) {
    const v = String(valor ?? "").trim();
    const t = rotulo + (v ? " " + v : ""), f0 = fs || FS.campo;
    const fsC = [f0, f0 - 0.5, f0 - 1].find(z => cabe(doc, t, w, h, z, true, 1.2)) || f0 - 1;
    const lw = texto(doc, t, x, y, w, h, { fs: fsC, b: true });
  }
  const caixa = (doc, x, y, w, h, fill) => { if (fill) { doc.setFillColor(fill); doc.rect(x, y, w, h, "FD"); } else doc.rect(x, y, w, h); };

  function linhasDaFicha(A, f) {
    const its = A.itensValidos(f);
    return its.map((i, n) => {
      const cert = /^PENDENTE/i.test(A.textoCert(f, i)) ? "PENDENTE" : A.textoCert(f, i);
      /* Rev.03 não tem coluna de romaneio: no recebimento por romaneio, ele vai na coluna da nota */
      const doc = f.tipo === "ROM" ? (f.romaneio ? "ROM " + f.romaneio : "N/A") : (f.nf || "");
      const ped = i.pc ? i.pc + (i.itemPc ? "/" + i.itemPc : "") : (f.pedido || "");
      return [String(n + 1), i.descricao, i.tag || "", doc, ped, cert, (A.normUnd ? A.normUnd(i.und) : i.und) || "",
        A.fmtQtd(i.qtd), A.fmtData(f.dataRecebimento), f.fornecimento || "", f.fornecedor || "", i.local || "", A.confRec(i)];
    });
  }
  function observacao(A, f) {
    const partes = [];
    if (f.observacao) partes.push(f.observacao);
    if (f.tipo === "NF") {
      const pend = A.itensValidos(f).map((i, n) => (A.exigeCert(f, i) && !A.temCert(i)) ? n + 1 : 0).filter(Boolean);
      if (pend.length) partes.push(`Pendente – Certificado: item(ns) ${pend.join(", ")} recebido(s) sem certificado de qualidade (material crítico conforme CMC). Cobrança enviada ao fornecedor.`);
      const nc = A.itensValidos(f).map((i, n) => i.conf === "NC" ? n + 1 : 0).filter(Boolean);
      if (nc.length) partes.push(`Item(ns) não conforme(s): ${nc.join(", ")}. Emitir RNC, segregar e identificar.`);
    }
    const val = A.itensValidos(f).map((i, n) => i.validade ? `item ${n + 1} até ${A.fmtData(i.validade)}` : "").filter(Boolean);
    if (val.length) partes.push(`Validade do produto: ${val.join("; ")}.`);
    return partes.join("\n");
  }

  const ASSINATURAS = [["producao", "PRODUÇÃO MILPLAN"], ["qualidade", "INSPETOR QUALIDADE MILPLAN"], ["engenharia", "ENGENHEIRO QUALIDADE MILPLAN"], ["fiscalizacao", "FISCALIZAÇÃO ANGLO"]];
  function folha(doc, A, f, linhas, nFolha, totFolhas, cfg) {
    const L = window.AMR_LOGOS || {};
    doc.setDrawColor(0); doc.setLineWidth(0.25); doc.setTextColor(0);
    let y = M;
    /* Cabeçalho: logo Anglo B:D | título E:N (com o código embaixo) | logo Milplan O:Q */
    const hCab = 24, hCod = 6;
    const [xL, wL] = span("B", "D"), [xT, wT] = span("E", "N"), [xR, wR] = span("O", "Q");
    caixa(doc, xL, y, wL, hCab); caixa(doc, xT, y, wT, hCab); caixa(doc, xR, y, wR, hCab);
    if (L.anglo) { const lw = Math.min(wL - 10, 46), lh = lw * 76 / 192; doc.addImage(L.anglo, "PNG", xL + (wL - lw) / 2, y + (hCab - lh) / 2, lw, lh); }
    if (L.milplan) { const lh = hCab - 5, lw = lh * 221 / 172; doc.addImage(L.milplan, "PNG", xR + (wR - lw) / 2, y + 2.5, lw, lh); }
    texto(doc, "FICHA DE INSPEÇÃO E RECEBIMENTO DE MATERIAIS", xT, y, wT, hCab - hCod, { al: "c", fs: FS.titulo, b: true });
    texto(doc, "CÓDIGO DO DOCUMENTO: " + A.DOC_FICHA, xT, y + hCab - hCod, wT, hCod, { al: "c", fs: FS.campo });
    y += hCab;
    const ctr = cfg.ctr || {};
    /* Escopo B:M | Ficha N:Q */
    const r1 = 6.5, r2 = 6, r3 = 6;
    let [xa, wa] = span("B", "M"), [xb, wb] = span("N", "Q");
    caixa(doc, xa, y, wa, r1); caixa(doc, xb, y, wb, r1);
    campo(doc, "Escopo:", ctr.escopoFicha || ctr.escopo || A.ESCOPO, xa, y, wa, r1, 7.5);
    campo(doc, "FICHA Nº:", f.numero, xb, y, wb, r1, 7.5);
    y += r1;
    /* Cliente B:H | Contrato I:M | Obra N:Q */
    const [xc, wc] = span("B", "H"), [xd, wd] = span("I", "M"), [xe, we] = span("N", "Q");
    caixa(doc, xc, y, wc, r2); caixa(doc, xd, y, wd, r2); caixa(doc, xe, y, we, r2);
    campo(doc, "CLIENTE:", A.CLIENTE || "ANGLO AMERICAN", xc, y, wc, r2);
    campo(doc, "CONTRATO Nº:", ctr.numero ?? A.CONTRATO, xd, y, wd, r2);
    campo(doc, "OBRA:", ctr.codObra || "", xe, y, we, r2);
    y += r2;
    /* Procedimento B:H | Responsável I:M | Folha N:Q */
    caixa(doc, xc, y, wc, r3); caixa(doc, xd, y, wd, r3); caixa(doc, xe, y, we, r3);
    campo(doc, "PROCEDIMENTO DE REFERÊNCIA:", A.PROCEDIMENTO_FICHA || "447.OPE.IT-01 Recebimento, Armazenamento, Controle e Preservação de Materiais", xc, y, wc, r3);
    campo(doc, "RESPONSÁVEL POR ESTE DOCUMENTO:", cfg.responsavel, xd, y, wd, r3);
    campo(doc, "FOLHA:", `${nFolha}/${totFolhas}`, xe, y, we, r3);
    y += r3;
    /* Tabela */
    const hTit = 8, hLin = 7.0;
    let x = M;
    /* cabeçalho da tabela: o mesmo tamanho em todas as colunas, sem quebrar palavras no meio */
    const fsTh = [6.2, 5.9, 5.6, 5.3, 5.0].find(fs => { doc.setFont("helvetica", "bold"); doc.setFontSize(fs); return COLS.every((c, i) => c[0].split(/\s+/).every(p => doc.getTextWidth(p) <= LARG[i] - 1.8)); }) || 5.0;
    COLS.forEach((c, i) => { caixa(doc, x, y, LARG[i], hTit, "#d9d9d9"); texto(doc, c[0], x, y, LARG[i], hTit, { fs: fsTh, b: true, al: "c", pad: 0.5 }); x += LARG[i]; });
    y += hTit;
    /* um único tamanho de fonte para todo o corpo da tabela (o maior que faz todas as células caberem) */
    const fsTab = cfg._fsTab || 6.5;
    const pads = COLS.map((c, i) => i === 1 ? 1.2 : 0.7);
    const yVazio = y + linhas.length * hLin;
    for (let r = 0; r < ITENS_POR_FOLHA; r++) {
      const lin = linhas[r];
      x = M;
      COLS.forEach((c, i) => {
        caixa(doc, x, y, LARG[i], hLin);
        if (i === 0) texto(doc, String((nFolha - 1) * ITENS_POR_FOLHA + r + 1), x, y, LARG[i], hLin, { fs: fsTab, al: "c", pad: 0.4 });
        else if (lin) {
          const v = String(lin[i] ?? "").trim();
          if (v) {
            const destaque = (i === 5 && /^PENDENTE/.test(v)) || (i === 12 && v === "NC");
            if (destaque) doc.setTextColor(178, 58, 46);
            /* nome que não cabe no tamanho padrão: só essa célula usa uma letra um pouco menor, em vez de cortar */
            const fsC = [fsTab, fsTab - 0.5, fsTab - 1, 4.4].find(z => cabe(doc, v, LARG[i], hLin, z, false, pads[i])) || 4.4;
            texto(doc, v, x, y, LARG[i], hLin, { fs: fsC, al: c[2], pad: pads[i] });
            if (destaque) doc.setTextColor(0);
          }
        }
        x += LARG[i];
      });
      y += hLin;
    }
    /* linhas sem item: um traço diagonal único anulando todo o espaço em branco da tabela */
    /* linhas sem item: um único traço diagonal, do canto superior esquerdo ao inferior direito do espaço em branco */
    if (linhas.length < ITENS_POR_FOLHA) { doc.setLineWidth(0.3); doc.line(M, yVazio, M + CW, y); doc.setLineWidth(0.25); }
    /* Observação */
    /* a caixa cresce até caber o texto inteiro (sem "…"), tirando espaço das assinaturas (mínimo 12 mm);
       se ainda não couber, a letra diminui um pouco */
    const obs = observacao(A, f);
    const livreObs = H - M - y - 5.5 - 5 - 12;
    let fsObs = FS.obs, hObs = 12;
    if (obs) for (const z of [FS.obs, 6.5, 6, 5.5, 5]) {
      fsObs = z;
      const n = quebrar(doc, obs, CW - 2 * 1.2 - 0.6, z, false).length;
      hObs = Math.max(12, 4 + 1.2 + n * z * PT * LH + 1);
      if (hObs <= livreObs) break;
    }
    hObs = Math.min(hObs, Math.max(12, livreObs));
    caixa(doc, M, y, CW, hObs);
    texto(doc, "Observação:", M, y, CW, 5, { fs: FS.campo, b: true, top: true });
    if (obs) texto(doc, obs, M, y + 4, CW, hObs - 4, { fs: fsObs, top: true });

    y += hObs;
    /* Legenda */
    const hLeg = 5.5;
    caixa(doc, M, y, CW, hLeg);
    texto(doc, "LEGENDA:  C = CONFORME          NC = NÃO CONFORME          N/A = NÃO SE APLICA", M, y, CW, hLeg, { fs: FS.legenda, b: true });
    y += hLeg;
    /* Assinaturas */
    const hAssT = 5, hAss = H - M - y - hAssT;
    const SP = [span("B", "D"), span("E", "G"), span("H", "L"), span("M", "Q")], wS = SP.map(z => z[1]);
    const nomes = ASSINATURAS;
    x = M;
    nomes.forEach(([k, t], i) => {
      caixa(doc, x, y, wS[i], hAssT); texto(doc, t, x, y, wS[i], hAssT, { fs: FS.ass, b: true, al: "c" });
      caixa(doc, x, y + hAssT, wS[i], hAss);
      const d = f.assinaturas && f.assinaturas[k] && f.assinaturas[k].em ? A.fmtData(f.assinaturas[k].em) : "";
      doc.setFont("helvetica", "bold"); doc.setFontSize(FS.ass); doc.text("Data: " + d, x + 1.2, y + hAssT + hAss - 2);
      x += wS[i];
    });
    doc.setTextColor(0);
  }

  function gerar(A, f, cfg, docExistente) {
    if (!window.jspdf) throw new Error("O gerador de PDF não carregou. Verifique a internet e recarregue a página.");
    const doc = docExistente || new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    if (docExistente) doc.addPage("a4", "landscape");
    const linhas = linhasDaFicha(A, f);
    const tot = Math.max(1, Math.ceil(linhas.length / ITENS_POR_FOLHA));
    cfg = { ...(cfg || {}) };
    const tmp = docExistente || doc;
    cfg._fsTab = [6.5, 6.2, 5.9, 5.6].find(fs => linhas.every(l => l.every((v, i) => i === 0 || !String(v ?? "").trim() || cabe(tmp, String(v).trim(), LARG[i], 7.0, fs, false, i === 1 ? 1.2 : 0.7)))) || 5.6;
    for (let p = 0; p < tot; p++) {
      if (p) doc.addPage("a4", "landscape");
      folha(doc, A, f, linhas.slice(p * ITENS_POR_FOLHA, (p + 1) * ITENS_POR_FOLHA), p + 1, tot, cfg);
    }
    if (!docExistente) doc.setProperties({ title: `Ficha ${f.numero} - ${A.DOC_FICHA}`, subject: "Ficha de Inspeção e Recebimento de Materiais", creator: "Nexum" });
    return doc;
  }
  function nomeArquivo(A, f) {
    const limpo = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim();
    const doc = f.tipo === "ROM" ? "Romaneio " + f.romaneio : "NF " + f.nf + " - " + f.fornecedor;
    return limpo(`447.OPE.FP-01 - Ficha ${f.numero} - ${doc}`).slice(0, 150) + ".pdf";
  }
  window.FICHA_PDF = { gerar, nomeArquivo, linhas: linhasDaFicha, observacao, ASSINATURAS, ITENS_POR_FOLHA };
})();
