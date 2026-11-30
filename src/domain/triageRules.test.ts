import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  validateBrlAmount,
  parseBrlToCents,
  formatCentsToBrl,
  evaluateTransactionMed,
  evaluateTriage,
  TriageInput,
  TransactionRecord,
} from './triageRules';
import { sanitizeTextForPdf, generatePdfReportBytes } from '../utils/generatePdfReport';

// Fixed reference date for deterministic testing: 2026-03-15T12:00:00Z
const FIXED_REF_DATE = new Date('2026-03-15T12:00:00Z');

test('validateBrlAmount: accurately parses valid Brazilian currency formats', () => {
  // Plain integers
  assert.deepEqual(validateBrlAmount('1000'), { status: 'valid', cents: 100000, formattedBrl: 'R$ 1.000,00' });
  assert.deepEqual(validateBrlAmount('50'), { status: 'valid', cents: 5000, formattedBrl: 'R$ 50,00' });
  assert.deepEqual(validateBrlAmount(100), { status: 'valid', cents: 10000, formattedBrl: 'R$ 100,00' });

  // Thousands separator with dot
  assert.deepEqual(validateBrlAmount('1.000'), { status: 'valid', cents: 100000, formattedBrl: 'R$ 1.000,00' });
  assert.deepEqual(validateBrlAmount('15.000'), { status: 'valid', cents: 1500000, formattedBrl: 'R$ 15.000,00' });

  // Comma decimals
  assert.deepEqual(validateBrlAmount('1000,50'), { status: 'valid', cents: 100050, formattedBrl: 'R$ 1.000,50' });
  assert.deepEqual(validateBrlAmount('0,25'), { status: 'valid', cents: 25, formattedBrl: 'R$ 0,25' });

  // Standard BR format: 1.000,00
  assert.deepEqual(validateBrlAmount('1.000,00'), { status: 'valid', cents: 100000, formattedBrl: 'R$ 1.000,00' });

  // Dot decimal
  assert.deepEqual(validateBrlAmount('1000.50'), { status: 'valid', cents: 100050, formattedBrl: 'R$ 1.000,50' });

  // R$ prefix
  assert.deepEqual(validateBrlAmount('R$ 1.000,00'), { status: 'valid', cents: 100000, formattedBrl: 'R$ 1.000,00' });
  assert.deepEqual(validateBrlAmount('R$500'), { status: 'valid', cents: 50000, formattedBrl: 'R$ 500,00' });
});

test('validateBrlAmount: rejects negatives, embedded letters, and malformed separators', () => {
  // Negative numbers
  assert.equal(validateBrlAmount('-100').status, 'invalid');
  assert.equal(validateBrlAmount('-1000,00').status, 'invalid');

  // Letters embedded
  assert.equal(validateBrlAmount('12abc34').status, 'invalid');
  assert.equal(validateBrlAmount('mil reais').status, 'invalid');

  // Malformed separators
  assert.equal(validateBrlAmount('1,2,3').status, 'invalid');
  assert.equal(validateBrlAmount('1.00.00').status, 'invalid');
  assert.equal(validateBrlAmount('1.000,500').status, 'invalid'); // 3 decimal digits
});

test('validateBrlAmount: correctly handles empty and unknown amount inputs', () => {
  assert.equal(validateBrlAmount('').status, 'empty');
  assert.equal(validateBrlAmount(null).status, 'empty');
  assert.equal(validateBrlAmount(undefined).status, 'empty');
  assert.equal(validateBrlAmount('   ').status, 'empty');
  assert.equal(validateBrlAmount('não sei').status, 'unknown');
  assert.equal(validateBrlAmount('desconhecido').status, 'unknown');
});

test('MED eligibility: Pix in commercial disagreement does NOT receive fraud MED', () => {
  const tx: TransactionRecord = {
    id: 'tx-1',
    method: 'pix',
    amountRaw: '1.000,00',
    amountCents: 100000,
    date: '2026-03-10',
  };

  const res = evaluateTransactionMed(tx, 'desacordo_comercial', FIXED_REF_DATE);
  assert.equal(res.medStatus, 'commercial_disagreement');
  assert.equal(res.daysRemaining, null);
  assert.match(res.explanation, /PROCON|Consumidor\.gov\.br/);
  assert.doesNotMatch(res.explanation, /comunicar golpe|comunicar fraude/i);
});

test('MED eligibility: Pix sent by error receives distinct civil guidance', () => {
  const tx: TransactionRecord = {
    id: 'tx-1',
    method: 'pix',
    amountRaw: '500,00',
    amountCents: 50000,
    date: '2026-03-10',
  };

  const res = evaluateTransactionMed(tx, 'erro_transferencia', FIXED_REF_DATE);
  assert.equal(res.medStatus, 'transfer_error');
  assert.equal(res.daysRemaining, null);
  assert.match(res.explanation, /artigo 884 do Código Civil|enriquecimento sem causa/i);
  assert.match(res.explanation, /sem garantia de estorno automático/i);
});

test('MED eligibility: Non-Pix transactions (Card, Boleto, TED, Crypto) never receive MED', () => {
  const methods: TransactionRecord['method'][] = ['cartao_credito', 'cartao_debito', 'boleto', 'ted_doc', 'cripto'];

  for (const method of methods) {
    const tx: TransactionRecord = {
      id: 'tx-test',
      method,
      amountRaw: '1.000,00',
      amountCents: 100000,
      date: '2026-03-10',
    };
    const res = evaluateTransactionMed(tx, 'fraude_golpe', FIXED_REF_DATE);
    assert.equal(res.medStatus, 'not_pix');
    assert.equal(res.daysRemaining, null);
  }
});

test('MED timeline: Days remaining never exceeds 80 and calculates exact 79, 80, 81 day boundaries', () => {
  // Reference date: 2026-03-15
  // Day 0 (today): 2026-03-15 -> daysRemaining must be strictly 80 (never 81)
  const txToday: TransactionRecord = { id: '1', method: 'pix', amountRaw: '100', amountCents: 10000, date: '2026-03-15' };
  const resToday = evaluateTransactionMed(txToday, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(resToday.medStatus, 'eligible_open');
  assert.equal(resToday.daysRemaining, 80);

  // 1 day ago: 2026-03-14 -> 79 days remaining
  const tx1Day: TransactionRecord = { id: '2', method: 'pix', amountRaw: '100', amountCents: 10000, date: '2026-03-14' };
  const res1Day = evaluateTransactionMed(tx1Day, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(res1Day.daysRemaining, 79);

  // 79 days ago: 2026-03-15 minus 79 days -> 2025-12-26 -> 1 day remaining
  const tx79: TransactionRecord = { id: '3', method: 'pix', amountRaw: '100', amountCents: 10000, date: '2025-12-26' };
  const res79 = evaluateTransactionMed(tx79, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(res79.medStatus, 'eligible_open');
  assert.equal(res79.daysRemaining, 1);

  // 80 days ago: 2025-12-25 -> 0 days remaining, open (last day)
  const tx80: TransactionRecord = { id: '4', method: 'pix', amountRaw: '100', amountCents: 10000, date: '2025-12-25' };
  const res80 = evaluateTransactionMed(tx80, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(res80.medStatus, 'eligible_open');
  assert.equal(res80.daysRemaining, 0);

  // 81 days ago: 2025-12-24 -> expired (>80 days)
  const tx81: TransactionRecord = { id: '5', method: 'pix', amountRaw: '100', amountCents: 10000, date: '2025-12-24' };
  const res81 = evaluateTransactionMed(tx81, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(res81.medStatus, 'eligible_expired');
  assert.equal(res81.daysRemaining, 0);
});

test('MED timeline: Unknown or future dates do not generate fictitious open deadlines', () => {
  // Unknown date
  const txUnknown: TransactionRecord = { id: '1', method: 'pix', amountRaw: '100', amountCents: 10000, date: null, isDateUnknown: true };
  const resUnknown = evaluateTransactionMed(txUnknown, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(resUnknown.medStatus, 'date_unknown');
  assert.equal(resUnknown.daysRemaining, null);

  // Future date (e.g. 2026-04-01 vs ref 2026-03-15)
  const txFuture: TransactionRecord = { id: '2', method: 'pix', amountRaw: '100', amountCents: 10000, date: '2026-04-01' };
  const resFuture = evaluateTransactionMed(txFuture, 'fraude_golpe', FIXED_REF_DATE);
  assert.equal(resFuture.medStatus, 'date_unknown');
  assert.match(resFuture.explanation, /futura/i);
});

test('Multiple transactions: Recent Pix does NOT extend the deadline of an older Pix', () => {
  const input: TriageInput = {
    category: 'falso_parente',
    disputeNature: 'fraude_golpe',
    contactChannel: 'whatsapp',
    transactions: [
      // Old Pix: 85 days ago (2025-12-20 vs 2026-03-15) -> Expired
      { id: 'tx-old', method: 'pix', amountRaw: '2.000,00', amountCents: 200000, date: '2025-12-20' },
      // Recent Pix: 5 days ago (2026-03-10 vs 2026-03-15) -> Open (75 days)
      { id: 'tx-recent', method: 'pix', amountRaw: '500,00', amountCents: 50000, date: '2026-03-10' },
    ],
    sensitiveData: {},
    threatType: 'nenhuma',
    incidentNarrative: 'Enviei dois Pix em datas separadas.',
  };

  const res = evaluateTriage(input, FIXED_REF_DATE);
  assert.equal(res.evaluatedTransactions.length, 2);
  assert.equal(res.evaluatedTransactions[0].medStatus, 'eligible_expired');
  assert.equal(res.evaluatedTransactions[1].medStatus, 'eligible_open');
  assert.equal(res.evaluatedTransactions[1].daysRemaining, 75);
  assert.equal(res.medSummary.openCount, 1);
  assert.equal(res.medSummary.expiredCount, 1);
  assert.equal(res.totalLossCents, 250000);
});

test('Unknown transaction amount is preserved and guided without being deleted', () => {
  const input: TriageInput = {
    category: 'falso_leilao_loja',
    disputeNature: 'fraude_golpe',
    contactChannel: 'site',
    transactions: [
      { id: 'tx-1', method: 'pix', amountRaw: '', amountCents: null, isAmountUnknown: true, date: '2026-03-10' },
    ],
    sensitiveData: {},
    threatType: 'nenhuma',
    incidentNarrative: 'Paguei o lance do leilão mas não me lembro do valor exato.',
  };

  const res = evaluateTriage(input, FIXED_REF_DATE);
  assert.equal(res.evaluatedTransactions.length, 1);
  assert.equal(res.evaluatedTransactions[0].isAmountUnknown, true);
  assert.equal(res.hasUnknownLoss, true);
  assert.equal(res.evaluatedTransactions[0].formattedAmount, 'Valor não informado');
  assert.ok(res.priorityActions.some((a) => a.includes('MED')));
});

test('Sensitive data leaks: Remote access app, password, token, or selfie change output recommendations', () => {
  const input: TriageInput = {
    category: 'falso_funcionario',
    disputeNature: 'fraude_golpe',
    contactChannel: 'ligacao',
    transactions: [],
    sensitiveData: {
      installedRemoteAccessApp: true,
      sharedPassword: true,
      sharedTokenOrSms: true,
      sentDocumentOrSelfie: true,
    },
    threatType: 'nenhuma',
    incidentNarrative: 'Instalei o AnyDesk e passei senhas e token para o atendente falso.',
  };

  const res = evaluateTriage(input, FIXED_REF_DATE);
  assert.equal(res.urgencyLevel, 'alta');
  assert.ok(res.securityInstructions.some((s) => s.includes('remoto')));
  assert.ok(res.securityInstructions.some((s) => s.includes('senhas')));
  assert.ok(res.securityInstructions.some((s) => s.includes('Registrato')));
});

test('Physical threat: Immediately activates physical risk alert and 190 emergency', () => {
  const input: TriageInput = {
    category: 'ameaca_extorsao',
    disputeNature: 'fraude_golpe',
    contactChannel: 'whatsapp',
    transactions: [],
    sensitiveData: {},
    threatType: 'risco_fisico_imediato',
    incidentNarrative: 'Criminoso disse estar na porta de casa armado exigindo dinheiro.',
  };

  const res = evaluateTriage(input, FIXED_REF_DATE);
  assert.equal(res.urgencyLevel, 'alta');
  assert.ok(res.immediateThreatAlert);
  assert.equal(res.immediateThreatAlert?.level, 'imediata');
  assert.ok(res.priorityActions.some((a) => a.includes('190')));
});

test('PDF generation: Sanitizes emojis and Unicode without WinAnsi encoding crash', async () => {
  const textWithEmojisAndUnicode =
    'Golpe com alerta ⚠️🚨🛑! Vítima enviou Pix de R$ 1.000,00 “com aspas curvas” e travessão — e emoji 💳.';
  const sanitized = sanitizeTextForPdf(textWithEmojisAndUnicode);

  // Emojis mapped to text tags or dropped
  assert.doesNotMatch(sanitized, /[⚠️🚨🛑💳]/);
  assert.match(sanitized, /\[!\]/);
  assert.match(sanitized, /com aspas curvas/);

  // Run full generatePdfReportBytes with extreme Unicode, long URLs, and emojis
  const input: TriageInput = {
    category: 'falso_advogado',
    disputeNature: 'fraude_golpe',
    contactChannel: 'whatsapp',
    userNameOptional: 'João da Silva & Cia ⚠️',
    transactions: [
      {
        id: '1',
        method: 'pix',
        amountRaw: '1.250,50',
        amountCents: 125050,
        date: '2026-03-10',
        recipientName: 'Falso Advogado Associados Ltda ⚠️',
        recipientKeyOrAgency: 'chave-longa-sem-espaco-0123456789abcdef0123456789abcdef0123456789abcdef',
      },
    ],
    sensitiveData: { sharedPassword: true },
    threatType: 'chantagem_financeira',
    incidentNarrative: 'Narrativa com emojis ⚠️🚨🛑 e link longo: https://site-fraudulento-muito-longo-para-testar-quebra-de-linha-sem-espacos-no-relatorio-do-usuario.com/pagamento?id=1234567890abcdef.',
  };

  const triageRes = evaluateTriage(input, FIXED_REF_DATE);
  const pdfBytes = await generatePdfReportBytes(input, triageRes, { completedActionIndexes: [0] });

  assert.ok(pdfBytes instanceof Uint8Array);
  assert.ok(pdfBytes.length > 1000);
  // Verify PDF header magic bytes %PDF-
  const header = String.fromCharCode(...pdfBytes.slice(0, 5));
  assert.equal(header, '%PDF-');
});

test('Forbidden words check: strictly absent from all source files and rules', () => {
  const filesToCheck = [
    'src/domain/triageRules.ts',
    'src/utils/generatePdfReport.ts',
    'src/config/academic.ts',
    'src/config/officialChannels.ts',
    'src/pages/ClientFlow.tsx',
    'src/pages/LandingPage.tsx',
    'src/pages/GuiaDireitos.tsx',
    'src/pages/SobreProjeto.tsx',
    'src/pages/EducacaoPenal.tsx',
    'src/pages/NotFound.tsx',
  ];

  for (const relPath of filesToCheck) {
    const fullPath = path.resolve(process.cwd(), relPath);
    if (!fs.existsSync(fullPath)) continue;
    const content = fs.readFileSync(fullPath, 'utf-8');
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Skip comments that state the rule itself
      if (line.includes('CRITICAL LEGAL CONSTRAINTS') || line.includes('Do NOT use the words')) {
        continue;
      }
      const forbiddenMatch = line.match(
        /\b(expressamente|próprio|própria|próprios|próprias|expressa|expressos|expressas)\b/i
      );
      assert.equal(
        forbiddenMatch,
        null,
        `Forbidden word found in ${relPath} line ${i + 1}: "${forbiddenMatch?.[0]}" in "${line.trim()}"`
      );
    }
  }
});
