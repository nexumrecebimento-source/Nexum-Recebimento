/* Ficha FP-01 Rev.03 em Excel: uma aba por ficha, com a mesma formatação da planilha modelo
   "447.OPE.FP-01 Rev.03" (larguras, alturas, fontes Arial, mesclas, logos, área de impressão A4 paisagem).
   Só para fichas criadas a partir da Rev.03 (f.rev === "03"); as anteriores usam ficha-xlsx.js (Rev.02).
   Nenhum texto é cortado: a linha do item cresce até caber a descrição inteira. */
(function () {
  const REV03 = "447.OPE.FP-01 Rev.03";
  /* larguras das colunas do modelo (caracteres do Excel); G e L não têm largura própria no modelo (padrão ~13) */
  const LARG = { A: 0.6, B: 5.9, C: 15.2, D: 33.8, E: 33.2, F: 11.9, G: 13, H: 14.9, I: 11.9, J: 10.2, K: 11.9, L: 13, M: 15.2, N: 14.2, O: 10.1, P: 11.8, Q: 9.9 };
  const TAB = [["ITEM ", "B", "B", "c"], ["DESCRIÇÃO ", "C", "E", "l"], ["TAG", "F", "F", "c"], ["NOTA FISCAL", "G", "G", "c"], ["Nº PEDIDO DE COMPRA/ RM", "H", "H", "c"],
    ["CERTIFICADO", "I", "I", "c"], ["UND", "J", "J", "c"], ["QTD. RECEBIDA", "K", "K", "c"], ["DATA RECEBIMENTO", "L", "L", "c"],
    ["FORNECIMENTO", "M", "M", "c"], ["FORNECEDOR", "N", "N", "c"], ["LOCAL DE RECEBIMENTO ", "O", "P", "c"], ["STATUS", "Q", "Q", "c"]];
  const MIN_LINHAS = 15, FONTE = "Arial", CINZA = "FFD9D9D9", VERMELHO = "FFB23A2E";
  const fino = { style: "thin", color: { argb: "FF000000" } }, BORDA = { top: fino, left: fino, bottom: fino, right: fino };
  const ASS = [["B", "D", "producao", "PRODUÇÃO MILPLAN"], ["E", "G", "qualidade", "INSPETOR QUALIDADE MILPLAN "], ["H", "L", "engenharia", "ENGENHEIRO QUALIDADE MILPLAN "], ["M", "Q", "fiscalizacao", "FISCALIZAÇÃO ANGLO"]];

  function bloco(ws, r1, c1, r2, c2, valor, o) {
    o = o || {};
    if (r1 !== r2 || c1 !== c2) ws.mergeCells(`${c1}${r1}:${c2}${r2}`);
    const cel = ws.getCell(`${c1}${r1}`);
    if (valor !== undefined && valor !== null && valor !== "") cel.value = valor;
    cel.font = { name: FONTE, size: o.fs || 10, bold: !!o.b, color: o.cor ? { argb: o.cor } : undefined };
    cel.alignment = { horizontal: o.al === "c" ? "center" : o.al === "r" ? "right" : "left", vertical: o.top ? "top" : o.bottom ? "bottom" : "middle", wrapText: true };
    if (o.fill) cel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: o.fill } };
    const cs = ws.getColumn(c1).number, ce = ws.getColumn(c2).number;
    for (let r = r1; r <= r2; r++) for (let c = cs; c <= ce; c++) ws.getRow(r).getCell(c).border = BORDA;
    return cel;
  }
  const rotulo = (r, v, fs) => ({ richText: [{ text: r + (String(v ?? "").trim() ? " " : ""), font: { name: FONTE, size: fs || 10, bold: true } }, { text: String(v ?? "").trim(), font: { name: FONTE, size: fs || 10 } }] });
  /* altura (pt) que um texto pede numa largura de colunas, com quebra de linha */
  function alturaTexto(txt, largChars, fs) {
    const porLinha = Math.max(8, Math.floor(largChars * 1.15 * 10 / fs));
    const linhas = String(txt || "").split("\n").reduce((n, p) => n + Math.max(1, Math.ceil(p.length / porLinha)), 0);
    return linhas * fs * 1.3 + 6;
  }

  function aba(wb, A, f, cfg, logos, nome) {
    const ws = wb.addWorksheet(nome, {
      pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true,
        margins: { left: 0.2, right: 0.2, top: 0.3, bottom: 0.3, header: 0.1, footer: 0.1 } },
      views: [{ showGridLines: false }]
    });
    Object.entries(LARG).forEach(([c, w]) => { ws.getColumn(c).width = w; });
    const ctr = cfg.ctr || {};
    ws.getRow(1).height = 3.75;
    /* cabeçalho: logo B:D | título E:N (linhas 2-3) + código E4:N4 | logo O:Q */
    ws.getRow(2).height = 35.25; ws.getRow(3).height = 36.75; ws.getRow(4).height = 20.25;
    bloco(ws, 2, "B", 4, "D", "");
    bloco(ws, 2, "E", 3, "N", "FICHA DE INSPEÇÃO E RECEBIMENTO DE MATERIAIS", { al: "c", b: true, fs: 32 });
    ws.getCell("E2").alignment = { horizontal: "center", vertical: "middle", wrapText: false, shrinkToFit: true };
    bloco(ws, 4, "E", 4, "N", "CÓDIGO DO DOCUMENTO: " + REV03, { al: "c", fs: 12 });
    bloco(ws, 2, "O", 4, "Q", "");
    if (logos) {
      const px = c => LARG[c] * 7.2, todas = Object.keys(LARG);
      const larg = cs => cs.reduce((s, c) => s + px(c), 0);
      const pos = (cols, lg) => { let resto = Math.max(0, (larg(cols) - lg.w) / 2), i = todas.indexOf(cols[0]);
        while (resto > px(todas[i]) && i < todas.length - 1) { resto -= px(todas[i]); i++; }
        return { tl: { col: i + resto / px(todas[i]), row: 1 + Math.max(0, (122 - lg.h) / 2) / 40 }, ext: { width: lg.w, height: lg.h } }; };
      /* logos no tamanho do modelo (cabeçalho mais alto que o da Rev.02) */
      const maior = (lg, h) => ({ ...lg, w: lg.w * h / lg.h, h });
      if (logos.anglo) ws.addImage(logos.anglo.id, pos(["B", "C", "D"], maior(logos.anglo, 76)));
      if (logos.milplan) ws.addImage(logos.milplan.id, pos(["O", "P", "Q"], maior(logos.milplan, 110)));
    }
    /* escopo | ficha / cliente | contrato | obra / procedimento | responsável | folha */
    [5, 6, 7].forEach(r => { ws.getRow(r).height = 26.25; });
    bloco(ws, 5, "B", 5, "M", rotulo("Escopo:", ctr.escopoFicha || ctr.escopo || A.ESCOPO || "", 12), { b: true, fs: 12 });
    bloco(ws, 5, "N", 5, "Q", rotulo("FICHA Nº:", f.numero || "", 14), { b: true, fs: 14 });
    bloco(ws, 6, "B", 6, "H", rotulo("CLIENTE:", A.CLIENTE || "ANGLO AMERICAN"));
    bloco(ws, 6, "I", 6, "M", rotulo("CONTRATO Nº:", ctr.numero ?? A.CONTRATO ?? ""));
    bloco(ws, 6, "N", 6, "Q", rotulo("OBRA:", ctr.codObra || ""));
    bloco(ws, 7, "B", 7, "H", rotulo("PROCEDIMENTO DE REFERÊNCIA:", "447.OPE.IT-01 Recebimento, Armazenamento, Controle e Preservação de Materiais"));
    bloco(ws, 7, "I", 7, "M", rotulo("RESPONSÁVEL POR ESTE DOCUMENTO:", cfg.responsavel || ""));
    bloco(ws, 7, "N", 7, "O", "FOLHA:", { b: true }); bloco(ws, 7, "P", 7, "Q", "1/1", { al: "c" });
    /* tabela */
    let r = 8;
    ws.getRow(r).height = 32.25;
    TAB.forEach(([h, c1, c2]) => bloco(ws, r, c1, r, c2, h, { al: "c", b: true, fs: 8, fill: CINZA }));
    const linhas = window.FICHA_PDF_R03.linhas(A, f);
    const total = Math.max(MIN_LINHAS, linhas.length);
    const largDesc = LARG.C + LARG.D + LARG.E;
    for (let k = 0; k < total; k++) {
      r++;
      const lin = linhas[k];
      let h = 35.25;
      if (lin) TAB.forEach(([, c1, c2], i) => { if (i === 0) return; const lg = ["C", "D", "E"].includes(c1) && c2 === "E" ? largDesc : c2 === "P" ? LARG.O + LARG.P : LARG[c1]; h = Math.max(h, alturaTexto(lin[i], lg, i === 1 ? 9 : 8)); });
      ws.getRow(r).height = Math.min(409, h);
      TAB.forEach(([, c1, c2, al], i) => {
        let v = i === 0 ? k + 1 : lin ? String(lin[i] ?? "").trim() : "";
        if (lin && i === 7 && v !== "" && !isNaN(+String(v).replace(/\./g, "").replace(",", "."))) v = +String(v).replace(/\./g, "").replace(",", ".");
        const destaque = lin && ((i === 5 && /^PENDENTE/.test(v)) || (i === 12 && v === "NC"));
        bloco(ws, r, c1, r, c2, v, { al, fs: i === 0 ? 10 : i === 1 ? 9 : 8, b: i <= 1 || destaque, cor: destaque ? VERMELHO : undefined });
      });
    }
    /* observação (2 linhas do modelo, crescendo se o texto pedir), legenda e assinaturas */
    const obs = window.FICHA_PDF.observacao(A, f);
    r++; ws.getRow(r).height = 17.1; ws.getRow(r + 1).height = Math.max(68.25, alturaTexto(obs, 230, 11) + 4);
    bloco(ws, r, "B", r + 1, "Q", { richText: [{ text: "Observação:\n", font: { name: FONTE, size: 11, bold: true } }, { text: obs, font: { name: FONTE, size: 11 } }] }, { top: true, fs: 11 });
    r += 2; ws.getRow(r).height = 28.5;
    bloco(ws, r, "B", r, "Q", "LEGENDA: C= CONFORME                     NC= NÃO CONFORME                    N/A= NÃO SE APLICA", { b: true, fs: 11, top: true });
    r++; ws.getRow(r).height = 21;
    ASS.forEach(([a, b, , t]) => bloco(ws, r, a, r, b, t, { al: "c", b: true, fs: 11 }));
    r++; [0, 1, 2].forEach(k => { ws.getRow(r + k).height = 21; });
    ASS.forEach(([a, b, k]) => {
      const s = f.assinaturas && f.assinaturas[k];
      bloco(ws, r, a, r + 2, b, rotulo("Data:", s && s.em ? A.fmtData(s.em) : "", 11), { bottom: true, fs: 11 });
    });
    ws.pageSetup.printArea = `B2:Q${r + 2}`;
    return ws;
  }
  window.FICHA_XLSX_R03 = { aba };
})();
