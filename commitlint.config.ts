import { spawnSync } from 'node:child_process';
import { defineConfig } from 'cz-git';

// commitlint 和 czg 共用长度限制
const LENGTH_CONFIG = {
  minSubjectLength: 5,
  maxSubjectLength: 80,
  maxHeaderLength: 100,
};

const TYPE_CONFIG = [
  { value: 'feat', name: '✨ feat:      新增功能' },
  { value: 'fix', name: '🐛 fix:       修复问题' },
  { value: 'wip', name: '🚧 wip:       开发中（临时提交）' },
  { value: 'docs', name: '📚 docs:      文档更新' },
  { value: 'style', name: '🎨 style:     代码格式调整' },
  { value: 'refactor', name: '♻️ refactor:  代码重构（不改变功能）' },
  { value: 'perf', name: '⚡ perf:      性能优化' },
  { value: 'test', name: '✅ test:      测试相关' },
  { value: 'build', name: '🔧 build:     构建系统或依赖' },
  { value: 'ci', name: '👷 ci:        CI/CD 配置' },
  { value: 'chore', name: '🔨 chore:     日常维护及其他杂项' },
  { value: 'revert', name: '⏪ revert:    撤销提交' },
];

const SCOPE_CONFIG = [
  { value: 'pages', name: '📄 pages       - 页面相关' },
  { value: 'components', name: '🧩 components  - 公共组件' },
  { value: 'layouts', name: '📐 layouts     - 布局系统' },
  { value: 'utils', name: '🔧 utils       - 工具函数' },
  { value: 'hooks', name: '🪝 hooks       - Vue 组合式函数' },
  { value: 'directives', name: '🎯 directives  - 自定义指令' },
  { value: 'stores', name: '📦 stores      - 状态管理' },
  { value: 'router', name: '🛣️ router     - 路由配置' },
  { value: 'api', name: '🌐 api         - 接口层' },
  { value: 'types', name: '📝 types       - TypeScript 类型' },
  { value: 'constants', name: '📌 constants   - 常量定义' },
  { value: 'enums', name: '🔢 enums       - 枚举定义' },
  { value: 'styles', name: '🎨 styles      - 样式文件' },
  { value: 'assets', name: '🖼️ assets     - 静态资源' },
  { value: 'locales', name: '🌍 locales     - 国际化语言包' },
  { value: 'config', name: '⚙️ config      - 配置文件' },
  { value: 'build', name: '🏗️ build      - 构建配置' },
  { value: 'deps', name: '📋 deps        - 依赖管理' },
  { value: 'docs', name: '📚 docs        - 文档' },
];

function getModulePath(file: string) {
  if (!file.startsWith('src/views/'))
    return file.split('/', 3).join('/');

  // 页面子组件归入所属页面，独立的 404.vue 等页面沿用文件名
  const [pagePath] = file.split('/components/');
  if (pagePath !== file)
    return pagePath;
  if (file.endsWith('.vue') && !file.endsWith('/index.vue'))
    return file;

  return file.slice(0, file.lastIndexOf('/'));
}

// 仅在暂存文件属于同一模块时提供简述前缀，按 Tab 或 → 补全
function getDefaultSubject() {
  const args = [
    'diff',
    '--cached',
    '--name-only',
    '-z',
  ];
  const { status, stdout } = spawnSync('git', args, { encoding: 'utf8' });
  if (status !== 0 || !stdout)
    return;

  const files = stdout.split('\0').filter(Boolean);
  const modules = new Set(files.map(getModulePath));
  if (modules.size !== 1)
    return;

  const [modulePath] = modules;
  const parts = modulePath.split('/');
  const [root, scope] = parts;
  if (!scope && root.endsWith('.config.ts'))
    return `[${root.split('.')[0]}] `;

  const name = parts.at(-1)?.split('.')[0];
  if (root !== 'src' || parts.length < 3 || !name || name === 'index')
    return;

  // AppTable → app-table，保留 useECharts 等文件的原始命名
  const prefix = scope === 'components'
    ? name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
    : name;
  return `[${prefix}] `;
}

export default defineConfig({
  extends: ['@commitlint/config-conventional'],

  rules: {
    'type-enum': [
      2,
      'always',
      TYPE_CONFIG.map(type => type.value),
    ],
    'scope-enum': [
      2,
      'always',
      SCOPE_CONFIG.map(scope => scope.value),
    ],
    // 允许简述以 Vue、API 等技术名词开头
    'subject-case': [0],
    'subject-min-length': [2, 'always', LENGTH_CONFIG.minSubjectLength],
    'subject-max-length': [2, 'always', LENGTH_CONFIG.maxSubjectLength],
    'header-max-length': [2, 'always', LENGTH_CONFIG.maxHeaderLength],
  },

  prompt: {
    messages: {
      type: '选择提交类型：',
      scope: '选择影响范围（可选）：',
      subject: '填写变更简述：',
      body: '填写详细描述（可选，使用 | 换行）：',
      breaking: '列举破坏性变更（可选，使用 | 换行）：',
      footerPrefixesSelect: '选择关联 issue 的前缀（可选）：',
      customFooterPrefix: '输入自定义 issue 前缀：',
      footer: '填写关联的 issue（可选，如 #31, #I3244）：',
      confirmCommit: '确认提交以上信息？',
    },

    types: TYPE_CONFIG,
    useEmoji: false,
    scopes: SCOPE_CONFIG,
    allowCustomScopes: false,
    allowEmptyScopes: true,
    defaultSubject: getDefaultSubject(),

    // 仅控制 czg 在哪些提交类型下提示填写破坏性变更
    allowBreakingChanges: ['feat', 'fix', 'refactor', 'perf'],

    ...LENGTH_CONFIG,
  },
});
