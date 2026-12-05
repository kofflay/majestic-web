import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataModuleCache = new Map();

// The application uses extensionless imports for Next.js. Load the shared builder
// through data URLs so the same source can be tested by the Node test runner.
async function createDataModuleUrl(filePath) {
  const absolutePath = path.resolve(filePath);
  if (dataModuleCache.has(absolutePath)) return dataModuleCache.get(absolutePath);

  const modulePromise = (async () => {
    let source = await readFile(absolutePath, 'utf8');
    const imports = [...source.matchAll(/from ['"]([.][^'"]+)['"]/g)];

    for (const match of imports) {
      const specifier = match[1];
      const dependencyPath = path.resolve(
        path.dirname(absolutePath),
        path.extname(specifier) ? specifier : specifier + '.js'
      );
      const dependencyUrl = await createDataModuleUrl(dependencyPath);
      source = source.replace(match[0], 'from ' + JSON.stringify(dependencyUrl));
    }

    return 'data:text/javascript;charset=utf-8,' + encodeURIComponent(source);
  })();

  dataModuleCache.set(absolutePath, modulePromise);
  return modulePromise;
}

const discordModule = await import(
  await createDataModuleUrl(path.join(projectRoot, 'lib/hr-audit-discord.js'))
);

const {
  PROMOTION_ROLE_MENTION,
  buildAuditDecisionEmbed,
  buildAutomaticPromotionPayload,
  buildPromotionDecisionEmbed,
  buildSubmissionEmbed,
  validateEmbed
} = discordModule;

const APPLICANT_ID = '123456789012345678';
const REVIEWER_ID = '223456789012345678';
const user = { id: APPLICANT_ID, username: 'Test User', avatar: 'avatar' };

function getFieldNames(embed) {
  return embed.fields.map(field => field.name);
}

function buildDecision(type, data, accepted = true, reason = '') {
  return buildAuditDecisionEmbed({
    item: {
      id: '63',
      number: 63,
      type,
      title: 'Тестовая заявка',
      data
    },
    originalEmbed: {},
    accepted,
    applicantId: APPLICANT_ID,
    reviewerId: REVIEWER_ID,
    reason
  });
}

test('builds titles for every supported submission type', () => {
  const expectedTitles = [
    ['report', 'Отчёт о повышении'],
    ['transfer', 'Запрос на перевод в Special Weapons And Tactics'],
    ['highrank', 'Отчёт на повышение (Хай Ранги)'],
    ['resignation', 'Заявление на увольнение'],
    ['reinstatement', 'Восстановление в LSPD'],
    ['transfer-to-lspd', 'Перевод в LSPD'],
    ['hiring', 'Трудоустройство в LSPD'],
    ['weapon-request', 'Запрос на спец вооружение'],
    ['premium', 'Премия'],
    ['complaint', 'ЖАЛОБА НА СОТРУДНИКА'],
    ['leave', 'OOC Отпуск'],
    ['promotion', 'Запрос на повышение']
  ];

  for (const [type, expectedTitle] of expectedTitles) {
    const embed = buildSubmissionEmbed({
      type,
      department: 'cpd',
      targetDepartment: 'swat',
      leaveType: 'ooc',
      user,
      formData: {},
      weaponOptions: []
    });
    assert.equal(embed.title.includes(expectedTitle), true, type + ' title');
  }
});

test('keeps decision evidence in one field instead of duplicating it in description', () => {
  const cases = [
    {
      type: 'report',
      data: {
        department: 'cpd',
        currentRank: '4',
        targetRank: '5',
        isInstructor: 'no',
        workLinks: 'work-evidence'
      },
      fieldName: 'Ссылки на проделанную работу',
      marker: 'work-evidence'
    },
    {
      type: 'transfer',
      data: {
        rank: '4',
        currentDepartment: 'cpd',
        targetDepartment: 'pai',
        reason: 'transfer-reason'
      },
      fieldName: 'Причина',
      marker: 'transfer-reason'
    },
    {
      type: 'hiring',
      data: {
        age: '25',
        experience: 'Есть',
        lawKnowledge: '8',
        passport: 'passport-proof',
        militaryId: 'military-proof',
        medical: 'medical-proof'
      },
      fieldName: 'Паспорт',
      marker: 'passport-proof'
    },
    {
      type: 'reinstatement',
      data: {
        rankAtDismissal: '6',
        rankProof: 'rank-proof',
        wasWarned: 'no'
      },
      fieldName: 'Подтверждение ранга',
      marker: 'rank-proof'
    }
  ];

  for (const item of cases) {
    const embed = buildDecision(item.type, item.data);
    const matchingFields = embed.fields.filter(field => field.name === item.fieldName);
    assert.equal(matchingFields.length, 1, item.type + ' field count');
    assert.equal(matchingFields[0].value, item.marker, item.type + ' field value');
    assert.equal(JSON.stringify(embed).split(item.marker).length - 1, 1, item.type + ' marker count');
    assert.equal(embed.description.includes(item.marker), false, item.type + ' description');
  }
});

test('includes only the conditional fields for the selected transfer department', () => {
  const transferData = {
    rank: '4',
    currentDepartment: 'cpd',
    targetDepartment: 'db',
    reason: 'Перевод по служебной необходимости',
    dbWhatIs: 'Описание DB',
    dbExperience: 'Опыт DB',
    dbExamples: 'Примеры DB',
    dbServers: 'Серверы DB',
    dbKnowledge: '9',
    dbLawKnowledge: '8',
    swatShooting: '10',
    swatRollback: 'Откат SWAT'
  };

  const dbNames = getFieldNames(buildDecision('transfer', transferData));
  for (const name of ['Вопросы DB', 'Опыт DB', 'Примеры DB', 'Серверы DB', 'Знания DB', 'Знание законов DB']) {
    assert.equal(dbNames.includes(name), true, name + ' should be included');
  }
  for (const name of ['Стрельба SWAT', 'Откат SWAT']) {
    assert.equal(dbNames.includes(name), false, name + ' should be excluded for DB');
  }

  const swatNames = getFieldNames(buildDecision('transfer', { ...transferData, targetDepartment: 'swat' }));
  for (const name of ['Стрельба SWAT', 'Откат SWAT']) {
    assert.equal(swatNames.includes(name), true, name + ' should be included');
  }
  for (const name of ['Вопросы DB', 'Опыт DB', 'Примеры DB', 'Серверы DB', 'Знания DB', 'Знание законов DB']) {
    assert.equal(swatNames.includes(name), false, name + ' should be excluded for SWAT');
  }
});

test('adds a single refusal reason to a rejected promotion request', () => {
  const reason = 'Недостаточно доказательств';
  const embed = buildPromotionDecisionEmbed({
    item: {
      id: '63',
      number: 63,
      data: {
        fullName: 'Иван Иванов | 12345',
        rankRange: '4 → 5',
        reportLink: 'https://discord.com/channels/example'
      }
    },
    original: { embeds: [] },
    accepted: false,
    applicantId: APPLICANT_ID,
    reviewerId: REVIEWER_ID,
    reason
  });

  const reasonFields = embed.fields.filter(field => field.name === 'Причина отказа');
  assert.equal(reasonFields.length, 1);
  assert.equal(reasonFields[0].value, reason);
  assert.equal(JSON.stringify(embed).split(reason).length - 1, 1);
  assert.equal(embed.description.includes(reason), false);
});

test('mentions the кадровая роль in an automatic promotion request', () => {
  const payload = buildAutomaticPromotionPayload({
    id: '63',
    number: 63,
    submittedAt: '2026-12-05T12:00:00.000Z',
    data: {
      fullName: 'Иван Иванов | 12345',
      rankRange: '4 → 5',
      reportLink: 'https://discord.com/channels/example'
    }
  }, APPLICANT_ID);

  assert.equal(payload.content, PROMOTION_ROLE_MENTION + ' <@' + APPLICANT_ID + '>');
  assert.equal(payload.content.split(PROMOTION_ROLE_MENTION).length - 1, 1);
  assert.equal(payload.embeds.length, 1);
  assert.equal(payload.embeds[0].fields.find(field => field.name === 'Имя Фамилия + Статик').value, 'Иван Иванов | 12345');
});

test('enforces Discord embed field limits used by the builders', () => {
  assert.equal(validateEmbed({ title: 'ok', fields: [{ name: 'name', value: 'value' }] }), null);
  assert.match(
    validateEmbed({ fields: Array.from({ length: 26 }, (_, index) => ({ name: 'field-' + index, value: 'value' })) }),
    /Слишком много полей/
  );
});
