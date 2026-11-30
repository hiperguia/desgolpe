import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import { TriageInput, TriageResult, getMethodLabel, formatCentsToBrl } from '../domain/triageRules';
import { ACADEMIC_INFO } from '../config/academic';

/**
 * Maps Unicode characters that cannot be encoded by standard WinAnsi fonts
 * (Helvetica / TimesRoman) in pdf-lib to clean ASCII / Latin-1 equivalents.
 * Drops emojis and unmappable symbols safely to prevent "WinAnsi cannot encode" errors.
 */
export function sanitizeTextForPdf(text: string | null | undefined): string {
  if (!text) return '';

  return (
    text
      // Normalize common typographic characters
      .replace(/[\u2018\u2019]/g, "'") // Single curly quotes
      .replace(/[\u201C\u201D]/g, '"') // Double curly quotes
      .replace(/[\u2013\u2014]/g, '-') // En-dash, Em-dash
      .replace(/\u2026/g, '...') // Ellipsis
      .replace(/\u2022/g, '*') // Bullet
      .replace(/[\u00A0\u200B\uFEFF]/g, ' ') // Non-breaking spaces and zero-width spaces
      .replace(/[⚠️🚨🛑🔴❌]/g, '[!]') // Common alert emojis
      .replace(/[✅✔️]/g, '[OK]') // Check emojis
      .replace(/[🔒🔐]/g, '[Segurança]')
      .replace(/[💳💰💵]/g, '[Financeiro]')
      // Strip remaining emojis and surrogate pairs (Unicode > 0xFFFF)
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')
      // Strip any non-Latin1 characters that WinAnsi rejects (keep 0x20 to 0x7E and 0xA0 to 0xFF)
      .replace(/[^\x20-\x7E\xA0-\xFF\n\r\t]/g, '')
  );
}

/**
 * Splits text into lines respecting word-wrapping and forces wrapping on long tokens
 * without whitespace (e.g., long URLs, transaction hashes, continuous strings).
 */
function splitTextIntoSafeLines(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const sanitized = sanitizeTextForPdf(text);
  const clean = sanitized.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }

    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      // Check if a single word itself is wider than maxWidth (e.g. continuous URL or key)
      const wordWidth = font.widthOfTextAtSize(word, size);
      if (wordWidth > maxWidth) {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = '';
        }
        // Force chunk the long word
        let chunk = '';
        for (const char of word) {
          const testChunk = chunk + char;
          if (font.widthOfTextAtSize(testChunk, size) > maxWidth) {
            lines.push(chunk);
            chunk = char;
          } else {
            chunk = testChunk;
          }
        }
        if (chunk) {
          currentLine = chunk;
        }
        continue;
      }

      const candidate = currentLine ? `${currentLine} ${word}` : word;
      const candWidth = font.widthOfTextAtSize(candidate, size);

      if (candWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = candidate;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

export interface PdfReportOptions {
  completedActionIndexes?: number[];
}

/**
 * Generates an educational PDF report in-memory using pdf-lib.
 * Runs 100% in the client browser with zero network requests.
 * Fully protects against emoji/encoding crashes.
 */
export async function generatePdfReportBytes(
  input: TriageInput,
  result: TriageResult,
  options: PdfReportOptions = {}
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const primaryNavy = rgb(0.08, 0.18, 0.36);
  const textDark = rgb(0.12, 0.15, 0.18);
  const textMuted = rgb(0.4, 0.45, 0.5);
  const lineGray = rgb(0.85, 0.88, 0.92);

  const margin = 45;
  const contentWidth = 595.28 - margin * 2;
  let page: PDFPage = pdfDoc.addPage([595.28, 841.89]); // A4
  let y = 800;

  function checkPageBreak(neededHeight: number) {
    if (y - neededHeight < 50) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = 800;
      page.drawText(
        'DESGOLPE | UCAM Direito Penal - Relatorio dos fatos informados pelo usuario',
        {
          x: margin,
          y,
          size: 8,
          font: helvetica,
          color: textMuted,
        }
      );
      y -= 25;
    }
  }

  // Header Banner
  page.drawRectangle({
    x: margin,
    y: y - 55,
    width: contentWidth,
    height: 55,
    color: rgb(0.94, 0.96, 1.0),
    borderColor: rgb(0.8, 0.86, 0.96),
    borderWidth: 1,
  });

  page.drawText('UNIVERSIDADE CANDIDO MENDES - FACULDADE DE DIREITO', {
    x: margin + 12,
    y: y - 18,
    size: 9,
    font: helveticaBold,
    color: primaryNavy,
  });

  page.drawText('Trabalho Academico em Direito Penal e Ciberseguranca | Desgolpe', {
    x: margin + 12,
    y: y - 32,
    size: 8,
    font: helvetica,
    color: textDark,
  });

  page.drawText('RELATORIO DOS FATOS INFORMADOS PELO USUARIO', {
    x: margin + 12,
    y: y - 47,
    size: 11,
    font: helveticaBold,
    color: primaryNavy,
  });

  y -= 75;

  // Disclaimer Box (Legal Notice)
  page.drawRectangle({
    x: margin,
    y: y - 50,
    width: contentWidth,
    height: 50,
    color: rgb(0.99, 0.98, 0.95),
    borderColor: rgb(0.92, 0.85, 0.65),
    borderWidth: 1,
  });

  const disclaimerText =
    'AVISO LEGAL: Documento gerado no dispositivo da pessoa usuaria exclusivamente para fins educativos e organizacao pessoal dos fatos. Nao substitui o Boletim de Ocorrencia oficial perante a Policia Civil, nao constitui peca processual e nao configura consultoria advocaticia.';

  const discLines = splitTextIntoSafeLines(disclaimerText, helvetica, 7.5, contentWidth - 24);
  let discY = y - 14;
  for (const dl of discLines) {
    page.drawText(dl, { x: margin + 12, y: discY, size: 7.5, font: helvetica, color: rgb(0.45, 0.35, 0.1) });
    discY -= 11;
  }
  y -= 65;

  // Section 1: Identification & Basic Info
  checkPageBreak(85);
  page.drawText('1. DADOS BASICOS E IDENTIFICACAO', {
    x: margin,
    y,
    size: 10,
    font: helveticaBold,
    color: primaryNavy,
  });
  y -= 16;

  const dateFormatted = new Date().toLocaleString('pt-BR');
  const userDisplay = input.userNameOptional?.trim() || 'Consulta Anonima (Nome nao informado)';

  page.drawText(`Declarante: ${sanitizeTextForPdf(userDisplay)}`, { x: margin, y, size: 9, font: helvetica, color: textDark });
  y -= 14;
  page.drawText(`Data de emissao deste documento: ${dateFormatted}`, { x: margin, y, size: 9, font: helvetica, color: textDark });
  y -= 14;
  page.drawText(`Modalidade relatada: ${sanitizeTextForPdf(result.categoryTitle)}`, { x: margin, y, size: 9, font: helveticaBold, color: textDark });
  y -= 14;
  page.drawText(`Natureza indicada: ${getDisputeNatureLabel(result.disputeNature)}`, { x: margin, y, size: 9, font: helvetica, color: textDark });
  y -= 14;
  page.drawText(`Canal inicial de contato: ${sanitizeTextForPdf(input.contactChannel.toUpperCase())}`, { x: margin, y, size: 9, font: helvetica, color: textDark });
  y -= 22;

  // Section 2: Financial Transactions
  checkPageBreak(120);
  page.drawText('2. INFORMACOES FINANCEIRAS DECLARADAS', {
    x: margin,
    y,
    size: 10,
    font: helveticaBold,
    color: primaryNavy,
  });
  y -= 16;

  const totalDisplay = result.hasUnknownLoss
    ? `${result.formattedTotalLoss} (alem de transacoes com valor nao informado)`
    : result.formattedTotalLoss;

  page.drawText(`Prejuizo financeiro estimado: ${sanitizeTextForPdf(totalDisplay)}`, {
    x: margin,
    y,
    size: 9.5,
    font: helveticaBold,
    color: result.totalLossCents > 0 ? rgb(0.7, 0.1, 0.1) : textDark,
  });
  y -= 16;

  if (result.evaluatedTransactions.length > 0) {
    page.drawText('Detalhamento das transacoes informadas:', { x: margin, y, size: 8.5, font: helveticaBold, color: textDark });
    y -= 14;

    for (let i = 0; i < result.evaluatedTransactions.length; i++) {
      const tx = result.evaluatedTransactions[i];
      checkPageBreak(40);

      const recipientInfo = [
        tx.recipientName ? `Destinatario: ${tx.recipientName}` : '',
        tx.recipientKeyOrAgency ? `Chave/Conta: ${tx.recipientKeyOrAgency}` : '',
        tx.recipientBank ? `Banco: ${tx.recipientBank}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const lineHeader = `• Transacao #${i + 1}: ${tx.methodLabel} | Valor: ${tx.formattedAmount} | Data: ${tx.formattedDate}`;
      page.drawText(sanitizeTextForPdf(lineHeader), { x: margin + 8, y, size: 8.5, font: helveticaBold, color: textDark });
      y -= 13;

      if (recipientInfo) {
        const safeRecipLines = splitTextIntoSafeLines(recipientInfo, helvetica, 8, contentWidth - 20);
        for (const rLine of safeRecipLines) {
          checkPageBreak(13);
          page.drawText(rLine, { x: margin + 16, y, size: 8, font: helvetica, color: textDark });
          y -= 12;
        }
      }

      // Individual MED or contestation note
      const safeExpLines = splitTextIntoSafeLines(tx.explanation, helvetica, 7.5, contentWidth - 20);
      for (const eLine of safeExpLines) {
        checkPageBreak(12);
        page.drawText(eLine, { x: margin + 16, y, size: 7.5, font: helvetica, color: textMuted });
        y -= 11;
      }
      y -= 4;
    }
  } else {
    page.drawText('Nenhum pagamento ou transferencia direta de valores foi informado.', {
      x: margin + 8,
      y,
      size: 8.5,
      font: helvetica,
      color: textMuted,
    });
    y -= 14;
  }
  y -= 10;

  // Section 3: Narrative of Facts
  checkPageBreak(100);
  page.drawText('3. RELATO CRONOLOGICO DOS FATOS DECLARADOS', {
    x: margin,
    y,
    size: 10,
    font: helveticaBold,
    color: primaryNavy,
  });
  y -= 16;

  const narrativeText = input.incidentNarrative.trim() || 'Nenhum relato descritivo detalhado foi informado.';
  const narrativeLines = splitTextIntoSafeLines(narrativeText, timesRoman, 9, contentWidth - 10);
  for (const nl of narrativeLines) {
    checkPageBreak(14);
    page.drawText(nl, { x: margin + 6, y, size: 9, font: timesRoman, color: textDark });
    y -= 13;
  }
  y -= 14;

  // Section 4: Providencias ja informadas como realizadas (Checklist da interface)
  const completedIdxs = options.completedActionIndexes || [];
  if (completedIdxs.length > 0) {
    checkPageBreak(80);
    page.drawText('4. PROVIDENCIAS QUE O USUARIO DECLARA JA TER REALIZADO', {
      x: margin,
      y,
      size: 10,
      font: helveticaBold,
      color: primaryNavy,
    });
    y -= 16;

    for (const idx of completedIdxs) {
      if (result.priorityActions[idx]) {
        const lines = splitTextIntoSafeLines(`[x] ${result.priorityActions[idx]}`, helvetica, 8, contentWidth - 14);
        for (const l of lines) {
          checkPageBreak(13);
          page.drawText(l, { x: margin + 6, y, size: 8, font: helvetica, color: rgb(0.1, 0.4, 0.2) });
          y -= 12;
        }
      }
    }
    y -= 10;
  }

  // Section 5: Recomendacoes e Medidas Sugeridas
  checkPageBreak(120);
  const secNumber = completedIdxs.length > 0 ? '5' : '4';
  page.drawText(`${secNumber}. RECOMENDACOES E MEDIDAS SUGERIDAS`, {
    x: margin,
    y,
    size: 10,
    font: helveticaBold,
    color: primaryNavy,
  });
  y -= 16;

  for (let i = 0; i < result.priorityActions.length; i++) {
    const isCompleted = completedIdxs.includes(i);
    const prefix = isCompleted ? '[Ja realizado] ' : '[Pendente] ';
    const act = `${prefix}${result.priorityActions[i]}`;
    const lines = splitTextIntoSafeLines(act, helvetica, 8.5, contentWidth - 14);
    for (const l of lines) {
      checkPageBreak(14);
      page.drawText(l, { x: margin + 6, y, size: 8.5, font: helvetica, color: isCompleted ? textMuted : textDark });
      y -= 12;
    }
    y -= 3;
  }

  // Security instructions if any
  if (result.securityInstructions.length > 0) {
    y -= 6;
    checkPageBreak(50);
    page.drawText('Medidas de Seguranca Cibernetica e Protecao de Contas:', { x: margin + 6, y, size: 8.5, font: helveticaBold, color: primaryNavy });
    y -= 13;
    for (const sec of result.securityInstructions) {
      const lines = splitTextIntoSafeLines(`• ${sec}`, helvetica, 8, contentWidth - 14);
      for (const l of lines) {
        checkPageBreak(13);
        page.drawText(l, { x: margin + 12, y, size: 8, font: helvetica, color: textDark });
        y -= 11;
      }
    }
  }
  y -= 10;

  // Section 6: Provas sugeridas para anexar ao Boletim de Ocorrencia
  checkPageBreak(100);
  const secNumberEvid = completedIdxs.length > 0 ? '6' : '5';
  page.drawText(`${secNumberEvid}. ELEMENTOS DE PROVA SUGERIDOS PARA REGISTRO OFICIAL`, {
    x: margin,
    y,
    size: 10,
    font: helveticaBold,
    color: primaryNavy,
  });
  y -= 16;

  for (const item of result.evidenceChecklist) {
    checkPageBreak(14);
    page.drawText(`[ ]  ${sanitizeTextForPdf(item)}`, { x: margin + 8, y, size: 8.5, font: helvetica, color: textDark });
    y -= 13;
  }
  y -= 14;

  // Section 7: Referencial Juridico e Doutrinario Educativo
  checkPageBreak(90);
  const secNumberRef = completedIdxs.length > 0 ? '7' : '6';
  page.drawText(`${secNumberRef}. REFERENCIAL TEORICO DE DIREITO PENAL (EDUCATIVO)`, {
    x: margin,
    y,
    size: 10,
    font: helveticaBold,
    color: primaryNavy,
  });
  y -= 16;

  const legalLines = [
    `Tipificacao em tese: ${result.legalContext.crimeTypification}`,
    `Enquadramento: ${result.legalContext.framework}`,
    `Jurisprudencia: ${result.legalContext.jurisprudenceNote}`,
    `Observacao: ${result.legalContext.warningNote}`,
  ];

  for (const leg of legalLines) {
    const lines = splitTextIntoSafeLines(leg, helvetica, 8, contentWidth - 12);
    for (const l of lines) {
      checkPageBreak(13);
      page.drawText(l, { x: margin + 6, y, size: 8, font: helvetica, color: textDark });
      y -= 11;
    }
    y -= 3;
  }

  // Dynamic Page Numbering and Footer across all pages
  const totalPages = pdfDoc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const p = pdfDoc.getPage(i);
    p.drawText(
      `Pagina ${i + 1} de ${totalPages} • Desgolpe (Direito Penal - UCAM)`,
      {
        x: margin,
        y: 22,
        size: 7.5,
        font: helvetica,
        color: textMuted,
      }
    );
  }

  return await pdfDoc.save();
}

function getDisputeNatureLabel(nature: string): string {
  const map: Record<string, string> = {
    fraude_golpe: 'Suspeita de Fraude / Golpe Digital',
    desacordo_comercial: 'Desacordo Comercial / Relacao de Consumo',
    erro_transferencia: 'Transferencia por Engano / Erro do Pagador',
    duvida_razoavel: 'Duvida entre Falha de Entrega e Fraude',
  };
  return map[nature] || nature;
}
