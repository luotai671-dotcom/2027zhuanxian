import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const tools = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/ai-tools.json'), 'utf8'));
const OUT_BASE = path.join(ROOT, 'public/images/ai-tools');

const CATEGORY_COLORS = {
  'ai-chat': { accent: '#0d9488', dark: '#0f2942', soft: '#f0fdfa' },
  'ai-search': { accent: '#1d4ed8', dark: '#0f2942', soft: '#eff6ff' },
  'ai-coding': { accent: '#4338ca', dark: '#1e1b4b', soft: '#eef2ff' },
  'ai-image': { accent: '#b45309', dark: '#451a03', soft: '#fffbeb' },
  'ai-video': { accent: '#be123c', dark: '#4c0519', soft: '#fff1f2' },
  'ai-office': { accent: '#047857', dark: '#064e3b', soft: '#ecfdf5' },
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildStepSvg(tool, stepNum, title, subtitle, blocks) {
  const pal = CATEGORY_COLORS[tool.category] || CATEGORY_COLORS['ai-chat'];
  const domain = tool.officialUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 460" width="880" height="460" role="img" aria-label="${esc(tool.name)} ${esc(title)} 操作示意图">
  <rect width="880" height="460" rx="16" fill="#faf7f2"/>
  <rect x="16" y="16" width="848" height="428" rx="12" fill="#ffffff" stroke="#d6d0c4" stroke-width="1.5"/>
  <!-- Top Bar -->
  <rect x="16" y="16" width="848" height="52" rx="12" fill="${pal.dark}"/>
  <rect x="16" y="54" width="848" height="14" fill="${pal.dark}"/>
  <circle cx="42" cy="42" r="6" fill="#ef4444"/>
  <circle cx="62" cy="42" r="6" fill="#f59e0b"/>
  <circle cx="82" cy="42" r="6" fill="#10b981"/>
  <rect x="112" y="28" width="430" height="28" rx="6" fill="#1e3a5f"/>
  <text x="128" y="47" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="13" fill="#e2e8f0">${esc(domain)} — ${esc(tool.name)}</text>
  <rect x="708" y="28" width="136" height="28" rx="14" fill="${pal.accent}"/>
  <text x="776" y="46" text-anchor="middle" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" font-weight="700" fill="#ffffff">操作示意图 · 步骤 ${stepNum}</text>

  <!-- Title Area -->
  <text x="44" y="106" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="22" font-weight="800" fill="${pal.dark}">${esc(tool.name)}：${esc(title)}</text>
  <text x="44" y="132" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="14" fill="#57534e">${esc(subtitle)}</text>
  <line x1="44" y1="150" x2="836" y2="150" stroke="#e7e2d8" stroke-width="1.5"/>

  <!-- 3 Flow Cards -->
  ${blocks
    .map((b, i) => {
      const x = 44 + i * 270;
      return `
  <rect x="${x}" y="172" width="252" height="214" rx="10" fill="${pal.soft}" stroke="${pal.accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect x="${x + 16}" y="190" width="64" height="24" rx="6" fill="${pal.accent}"/>
  <text x="${x + 48}" y="206" text-anchor="middle" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" font-weight="700" fill="#ffffff">${esc(b.badge)}</text>
  <text x="${x + 16}" y="240" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="16" font-weight="700" fill="${pal.dark}">${esc(b.heading)}</text>
  <text x="${x + 16}" y="268" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="13" fill="#44403c">${esc(b.line1)}</text>
  <text x="${x + 16}" y="292" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="13" fill="#44403c">${esc(b.line2)}</text>
  <rect x="${x + 16}" y="324" width="220" height="44" rx="8" fill="#ffffff" stroke="#e7e2d8"/>
  <text x="${x + 28}" y="350" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" font-weight="600" fill="${pal.accent}">${esc(b.cta)}</text>`;
    })
    .join('')}

  <!-- Footer Note -->
  <text x="44" y="422" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" fill="#78716c">所属分类：${esc(tool.categoryName)} | 提供方：${esc(tool.provider)} | 2027专线机场研究站原创操作示意图（非真实界面截屏）</text>
</svg>`;
}

let totalFiles = 0;
for (const tool of tools) {
  const dir = path.join(OUT_BASE, tool.slug);
  fs.mkdirSync(dir, { recursive: true });
  const domain = tool.officialUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const f0 = (tool.features[0] || '核心交互功能').slice(0, 16);
  const f1 = (tool.features[1] || '进阶工作流能力').slice(0, 16);
  const f2 = (tool.features[2] || '多端同步与扩展').slice(0, 16);

  const steps = [
    {
      num: 1,
      title: '核对官方入口与访问环境',
      subtitle: `确认唯一官方域名 ${domain}，避免进入仿冒镜像或钓鱼广告站`,
      blocks: [
        { badge: '入口核验', heading: '访问官方网站', line1: `核对地址：${domain}`, line2: `提供方：${tool.provider.slice(0, 16)}`, cta: '确认 HTTPS 安全锁标识' },
        { badge: '平台支持', heading: '选择对应端侧', line1: `${tool.supportedPlatforms[0] || 'Web 网页端'}`, line2: `${tool.supportedPlatforms[1] || '多端协同适配'}`, cta: '按设备下载或网页直达' },
        { badge: '可用边界', heading: '核查地区状态', line1: '核对当前所在网络环境', line2: '避免频繁更换出口区域', cta: '准备进入注册与登录' },
      ],
    },
    {
      num: 2,
      title: '账号注册与安全登录流程',
      subtitle: '推荐使用常用邮箱或主流第三方 OAuth 授权，并开启双因素认证',
      blocks: [
        { badge: '第一步', heading: '创建或登录账号', line1: '点击 Sign up / 登录入口', line2: '输入独立常用电子邮箱', cta: '完成邮箱/手机验证码校验' },
        { badge: '第二步', heading: '权益档位确认', line1: '免费体验基础可用额度', line2: '按需对比付费升级条款', cta: '查看当前账号配额状态' },
        { badge: '第三步', heading: '账号安全加固', line1: '启用 2FA 双因素认证', line2: '妥善保存密码与恢复码', cta: '正式进入主工作界面' },
      ],
    },
    {
      num: 3,
      title: '认识主界面核心功能分区',
      subtitle: `快速熟悉 ${tool.name} 的导航栏、工作区与参数切换控制面板`,
      blocks: [
        { badge: '左侧栏', heading: '历史与项目管理', line1: '新建会话 / 项目工作区', line2: '检索过往记录与归档', cta: '保持任务上下文有序' },
        { badge: '中央区', heading: '核心交互画布', line1: `主力能力：${f0}`, line2: '输入指令与查看实时结果', cta: '支持多轮连续追问微调' },
        { badge: '顶部栏', heading: '模型与模式切换', line1: '选择标准或深度推理模式', line2: '查看可用功能扩展开关', cta: '按任务难度灵活调配' },
      ],
    },
    {
      num: 4,
      title: '完成第一次核心实操任务',
      subtitle: '以清晰的目标、背景约束与输出格式要求发起首次实战执行',
      blocks: [
        { badge: '输入阶段', heading: '明确任务背景', line1: '说明角色与目标受众', line2: '必要时上传参考资料/代码', cta: '结构化描述需求更精准' },
        { badge: '执行过程', heading: '观察生成与推理', line1: `调用：${f1}`, line2: '等待核心结果流式返回', cta: '必要时中途暂停或微调' },
        { badge: '输出验收', heading: '核对并二次迭代', line1: '检查关键事实与格式细节', line2: '复制、导出或局部继续修改', cta: '保存成果至本地工作流' },
      ],
    },
    {
      num: 5,
      title: '进阶功能与高效工作流',
      subtitle: `深度解锁 ${tool.name} 的高阶协同特性，提升复杂任务交付效率`,
      blocks: [
        { badge: '高阶特性', heading: '启用进阶模块', line1: `${f2}`, line2: '固化常用工作规范模板', cta: '减少重复性提示词输入' },
        { badge: '协同导出', heading: '多格式结果流转', line1: '支持导出文档/代码/媒体', line2: '衔接团队已有办公软件', cta: '形成完整生产力闭环' },
        { badge: '配额管理', heading: '合理控制资源消耗', line1: '区分轻量试错与重度运行', line2: '关注官网实时用量统计', cta: '避免高峰期无谓触发限流' },
      ],
    },
    {
      num: 6,
      title: '常见问题排查与避坑清单',
      subtitle: '遇到加载异常、区域提示或输出偏差时的标准自检处理顺序',
      blocks: [
        { badge: '连接排查', heading: '检查网络与缓存', line1: '清理浏览器陈旧 Cookie', line2: '确认出口区域保持一致', cta: '避免短时间内跨洲切节点' },
        { badge: '结果校准', heading: '防范模型幻觉偏差', line1: '核心事实务必交叉核验', line2: '切勿盲信未查证的引文', cta: '结合原始信源最终拍板' },
        { badge: '隐私合规', heading: '脱敏与权限控制', line1: '不上传未脱敏机密/密钥', line2: '定期检查数据训练退出选项', cta: '安全合规使用每一款工具' },
      ],
    },
  ];

  for (const st of steps) {
    const svg = buildStepSvg(tool, st.num, st.title, st.subtitle, st.blocks);
    fs.writeFileSync(path.join(dir, `step-${st.num}.svg`), svg, 'utf8');
    totalFiles += 1;
  }
}

console.log(`Generated ${totalFiles} SVG operation diagrams for ${tools.length} AI tools.`);
