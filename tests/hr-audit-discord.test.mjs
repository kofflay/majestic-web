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

test('decision embeds show only sender and reviewer fields', () => {
  const embed = buildDecision(buildDecisionType('resignation'), { screenshot: 'proof' }, false, 'Причина отказа');
  const names = getFieldNames(embed);
  assert.deepEqual(names, ['Отправитель', 'Проверяющий', 'Причина отказа']);
});

function buildDecisionType(type) { return type; }
