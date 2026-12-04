/* Nexum — etiquetas de status do material (PDF A4, 8 por folha: 2 colunas x 4 linhas, ~97 x 68 mm).
   Uma etiqueta por item da ficha, com o status em destaque para fixar no material em campo.
   Uso: NXETIQ.gerar(A, [fichas], cfg) → baixa o PDF */
(function () {
  const COLS = 2, LINS = 4, MX = 8, MY = 8, GAP = 4;
  const STATUS = {
    C: { txt: "CONFORME", sub: "Material liberado para uso", cor: [22, 128, 74] },
    NC: { txt: "NÃO CONFORME", sub: "Segregar – não utilizar", cor: [190, 40, 40] },
    CERT: { txt: "AGUARDANDO CERTIFICADO", sub: "Uso só após liberação da Qualidade", cor: [196, 120, 0] }
  };
  function statusItem(A, f, i) {
    if (i.conf === "NC") return STATUS.NC;
    if (f.tipo === "NF" && A.exigeCert(f, i) && !A.temCert(i)) return STATUS.CERT;
    return STATUS.C;
  }
  const corta = (doc, t, w, max) => { const l = doc.splitTextToSize(String(t || "—"), w); if (l.length > max) { l.length = max; l[max - 1] = l[max - 1].replace(/.{0,3}$/, "…"); } return l; };

  function etiqueta(doc, A, f, i, n, tot, x, y, w, h, cfg) {
    const st = statusItem(A, f, i), p = 3.5, iw = w - 2 * p;
    doc.setDrawColor(40); doc.setLineWidth(0.4); doc.roundedRect(x, y, w, h, 2, 2);
    /* faixa do status */
    doc.setFillColor(...st.cor); doc.roundedRect(x, y, w, 15, 2, 2, "F"); doc.rect(x, y + 10, w, 5, "F");
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(st.txt.length > 14 ? 13 : 17);
    doc.text(st.txt, x + w / 2, y + 7.4, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.text(st.sub.toUpperCase(), x + w / 2, y + 12.3, { align: "center" });
    doc.setTextColor(20);
    let cy = y + 19.5;
    doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.text(`FICHA Nº ${f.numero || "—"}`, x + p, cy);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
    doc.text(`Item ${n} de ${tot} - ${cfg.doc || "447.OPE.FP-01"}`, x + w - p, cy, { align: "right" });
    cy += 4.6;
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.6);
    const desc = corta(doc, i.descricao || i.tag, iw, 2); doc.text(desc, x + p, cy); cy += desc.length * 3.7 + 1.4;
    /* linha com 1 a 3 campos lado a lado */
    const linha = campos => {
      const cw = iw / campos.length;
      campos.forEach(([rot, val], k) => { const cx = x + p + k * cw;
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.2); doc.setTextColor(110); doc.text(rot, cx, cy);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor(20); doc.text(corta(doc, val, cw - 2, 1)[0], cx, cy + 3.4); });
      cy += 7.3;
    };
    linha([["TAG / CÓDIGO", i.tag], ["QUANTIDADE", `${A.fmtQtd(i.qtd)} ${i.und || ""}`.trim()]]);
    linha([[f.tipo === "ROM" ? "ROMANEIO" : "NOTA FISCAL", f.tipo === "ROM" ? f.romaneio : f.nf], ["PEDIDO", i.pc ? `${i.pc}${i.itemPc ? "/" + i.itemPc : ""}` : "—"], ["RECEBIDO EM", A.fmtData(f.dataRecebimento)]]);
    linha([["FORNECEDOR", f.fornecedor]]);
    const ult = [["LOCAL DE ARMAZENAMENTO", i.local || f.localPadrao]];
    if (i.validade) ult.push(["VALIDADE", A.fmtData(i.validade)]);
    if (i.certificado) ult.push(["CERTIFICADO", i.certificado]);
    if (ult.length > 1) ult[0][0] = "LOCAL";
    linha(ult);
    /* rodapé */
    doc.setDrawColor(200); doc.setLineWidth(0.2); doc.line(x + p, y + h - 6, x + w - p, y + h - 6);
    doc.setFont("helvetica", "normal"); doc.setFontSize(6); doc.setTextColor(120);
    doc.text(`Milplan Engenharia · ${cfg.obra || "Projeto Flotação Recleaner"}`, x + p, y + h - 2.6);
    doc.text("Nexum – Recebimento inteligente", x + w - p, y + h - 2.6, { align: "right" });
    doc.setTextColor(0);
  }

  function gerar(A, fichas, cfg, nomeArquivo) {
    cfg = cfg || {};
    const doc = new window.jspdf.jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = 210, H = 297, w = (W - 2 * MX - (COLS - 1) * GAP) / COLS, h = (H - 2 * MY - (LINS - 1) * GAP) / LINS;
    let k = 0;
    fichas.forEach(f => {
      const its = A.itensValidos(f);
      its.forEach((i, n) => {
        const pos = k % (COLS * LINS);
        if (k && !pos) doc.addPage();
        const c = pos % COLS, l = Math.floor(pos / COLS);
        etiqueta(doc, A, f, i, n + 1, its.length, MX + c * (w + GAP), MY + l * (h + GAP), w, h, cfg);
        k++;
      });
    });
    if (!k) throw new Error("A ficha não tem itens para etiquetar.");
    doc.save(nomeArquivo || "Etiquetas.pdf");
    return k;
  }
  window.NXETIQ = { gerar, statusItem };
})();
