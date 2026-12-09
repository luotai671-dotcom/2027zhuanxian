import fs from 'node:fs';
import path from 'node:path';

const OUT_ROOT = path.resolve('public/images/topics');

const DIAGRAMS = {
  'network-security': [
    { slug: 'network-transport-security-https-tls', title: 'HTTPS 与 TLS 加密传输握手流程', boxes: [['1. TCP 建连', 'ClientHello 协商协议版本', '提交支持的密码套件'], ['2. 证书校验', '验证服务器数字证书链', '核对域名与有效期'], ['3. 密钥协商', '生成对称会话密钥', '开启端到端密文传输']] },
    { slug: 'public-wifi-security-and-privacy-guide', title: '公共 Wi-Fi 连接风险与防护边界', boxes: [['开放热点风险', '明文流量易被同网窃听', '警惕同名钓鱼 SSID'], ['协议与认证防护', '强制 HTTPS 访问站点', '重要账号启用 2FA 验证'], ['系统隔离检查', '关闭局域网文件共享', '断开后清理自动连接']] },
    { slug: 'dns-security-and-privacy-protection', title: '加密 DNS 解析与防泄漏路径', boxes: [['传统明文 DNS', 'UDP 53 明文传输查询', '中间节点可记录或篡改'], ['DoH / DoT 加密', 'TLS 加密通道封装查询', '验证解析服务端证书'], ['防泄漏核验', '拦截系统直连 UDP 53', '防止 WebRTC 与回退泄漏']] },
    { slug: 'network-account-security-and-passkeys', title: '现代账号多因子防护与 Passkeys 架构', boxes: [['密码管理器', '每个站点独立高强随机密码', '防止撞库连锁失陷'], ['双因素认证 2FA', '优先硬件密钥或 TOTP', '减少短信拦截风险'], ['Passkeys 通行密钥', '非对称公钥绑定官方域名', '天然抵御仿冒钓鱼页']] },
    { slug: 'personal-network-privacy-and-fingerprinting', title: '浏览器指纹与个人网络隐私暴露维度', boxes: [['网络层暴露面', '出口 IP 与 ASN 归属', 'DNS 查询记录与时间戳'], ['浏览器指纹维度', 'UA/分辨率/字体/Canvas', 'WebGL 与硬件并发参数'], ['日常减曝策略', '隔离工作与社交容器', '定期清理第三方 Cookie']] },
  ],
  'ip-address': [
    { slug: 'ip-address-ipv4-ipv6-fundamentals', title: 'IPv4 与 IPv6 地址结构及子网划分', boxes: [['IPv4 (32 位)', '点分十进制四段表示', '地址空间约 42.9 亿个'], ['子网与网关', '子网掩码划分网段边界', '默认网关负责跨网转发'], ['IPv6 (128 位)', '八组十六进制冒号分隔', '海量公网地址免 NAT']] },
    { slug: 'asn-autonomous-system-and-bgp-basics', title: 'ASN 自治系统编号与 BGP 路由广播关系', boxes: [['ASN 自治系统', '独立路由策略的网络域', '由区域注册机构分配'], ['IP 前缀宣告', 'ASN 向邻接网络广播网段', '形成全球 BGP 路由表'], ['排障与归属识别', '通过 ASN 判断所属运营商', '区分家庭宽带与机房网络']] },
    { slug: 'datacenter-ip-vs-residential-ip-differences', title: '数据中心 IP 与住宅宽带 IP 特征对比', boxes: [['数据中心 IP', '隶属云服务器与机房 ASN', '带宽充足但风控标记率高'], ['住宅宽带 IP', '分配给家庭 ISP 宽带用户', '动态轮换且归属家庭 ASN'], ['识别局限提示', '反向 DNS 与库记录会滞后', 'IP 类型不直接等同链路质量']] },
    { slug: 'public-ip-private-ip-nat-and-cgnat', title: '公网 IP、RFC1918 内网与 CGNAT 转换机制', boxes: [['内网私有地址', '192.168 / 10 / 172.16 段', '仅在局域网内部有效'], ['家庭 NAT 转换', '路由器将多台设备复用出口', '映射端口与连接状态表'], ['运营商级 CGNAT', '100.64.0.0/10 共享地址池', '多层 NAT 下无法直接入站']] },
    { slug: 'ip-geolocation-lookup-and-accuracy', title: 'IP 归属地数据库原理与定位误差来源', boxes: [['数据采集来源', 'Whois 注册与路由测量数据', '运营商广播位置估算'], ['常见误差原因', '跨区调度与动态 IP 回收', '代理/VPN 出口改变显示地'], ['正确判读原则', '归属地仅作粗粒度参考', '不代表精确物理门牌位置']] },
  ],
  'configuration': [
    { slug: 'proxy-client-rule-configuration-basics', title: '代理客户端 Rule、策略组与节点匹配流程', boxes: [['1. 流量捕获', '接收浏览器或系统连接请求', '提取目标域名/IP/端口'], ['2. 规则自上而下', '匹配 DOMAIN/GEOIP/RULE-SET', '命中即停止并执行动作'], ['3. 策略组路由', '进入 DIRECT / REJECT / 代理组', '支持手动或延迟自动切换']] },
    { slug: 'client-dns-configuration-and-fakeip-tuning', title: '客户端 Fake-IP 与 Redir-Host 分流机制', boxes: [['Redir-Host 模式', '向真实 DNS 请求真实 IP', '便于调试但首包等待略长'], ['Fake-IP 模式', '立即返回 198.18.0.0/16 假 IP', '零 DNS 等待并附带域名转发'], ['防泄漏兜底规则', '区分直连与代理 DNS 组', '避免国内域名绕远路解析']] },
    { slug: 'yaml-and-json-client-profile-structure', title: '客户端 YAML 与 JSON 配置文件核心区块', boxes: [['基础运行参数', 'mixed-port / allow-lan / mode', '定义本地监听与 TUN 开关'], ['DNS 与节点列表', 'proxies 与 dns nameserver', '严格校验缩进与引号语法'], ['规则与策略组', 'proxy-groups 与 rules 区块', 'FINAL/MATCH 必须置于末尾']] },
    { slug: 'rule-provider-and-override-automation', title: '远程规则集与本地 Override 覆写机制', boxes: [['Rule Provider', '按 interval 定期拉取规则', '无需整份重写主订阅配置'], ['本地 Override', '在订阅更新后自动注入脚本', '保留自定义分流与 DNS 调优'], ['变更安全策略', '更新前备份上一版可用配置', '校验语法后再热重载生效']] },
    { slug: 'multi-platform-client-config-sync-and-backup', title: '多端客户端配置同步与版本备份架构', boxes: [['核心配置抽离', '分离节点订阅与个人规则模板', '避免密钥随公开模板外泄'], ['跨端结构对齐', '统一桌面端与移动端组名命名', '降低多端行为差异排查成本'], ['版本回滚机制', '保留已验证稳定的基线快照', '异常更新后一分钟恢复连接']] },
  ],
  'iplc': [
    { slug: 'iplc-dedicated-line-architecture-principles', title: 'IPLC 国际私有租用线路物理与逻辑架构', boxes: [['国内接入端点', '用户端连接至境内入口节点', '无需经过公网跨境拥塞口'], ['点对点私有专线', '运营商物理/时隙隔离专网', '不暴露于公共 BGP 路由表'], ['境外落地出口', '直达香港/新加坡/日本等端点', '在目标机房接入当地互联网']] },
    { slug: 'iplc-vs-public-internet-and-bgp-transit', title: 'IPLC 专线与普通公网及 BGP 中转对比', boxes: [['普通公网直连', '经公共国际出口排队转发', '晚高峰易受跨境丢包影响'], ['公网 BGP 中转', '国内机房优质入口转接海外', '性价比高但仍依赖跨境带宽'], ['IPLC 私有专线', '独立跨境承载通道', '绕开公共国际出口拥塞']] },
    { slug: 'iplc-latency-stability-and-sla-metrics', title: 'IPLC 专线延迟、抖动与 SLA 核验维度', boxes: [['端到端 RTT 延迟', '受物理光纤距离与入口位置决定', '不可违背光速传输物理下限'], ['抖动与丢包率', '观察晚高峰连续测试波动度', '区分突发抖动与长期丢包'], ['SLA 服务协议', '商用专线具备可用率条款', '普通个人套餐多无硬性赔偿']] },
    { slug: 'iplc-bandwidth-cost-and-billing-structure', title: 'IPLC 专线成本构成与套餐流量定价逻辑', boxes: [['高昂专线租金', '跨境点对点电路按 Mbps 计费', '远高于同容量普通公网带宽'], ['入口与落地成本', '国内三线接入 + 海外机房带宽', '叠加机柜与运维固定支出'], ['流量与倍率机制', '通过月流量配额与倍率控载', '防止少数用户长期占满专线']] },
    { slug: 'iplc-use-cases-and-selection-checklist', title: 'IPLC 专线适用场景与购前核实检查表', boxes: [['高适配场景', '跨境实时会议与低抖动 SSH', '对晚高峰稳定性敏感的办公'], ['非必要场景', '普通离线大文件缓存下载', '对百毫秒延迟不敏感的浏览'], ['防踩坑核实', '要求说明入口城市与落地地区', '警惕低价“伪专线”虚标宣传']] },
  ],
};

const PALETTE = {
  'network-security': { dark: '#0f2942', accent: '#0d9488', tint: '#f0fdfa' },
  'ip-address': { dark: '#1e3a8a', accent: '#0284c7', tint: '#f0f9ff' },
  'configuration': { dark: '#0f172a', accent: '#10b981', tint: '#ecfdf5' },
  'iplc': { dark: '#312e81', accent: '#4f46e5', tint: '#eef2ff' },
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function makeSvg(topic, item, stepNum) {
  const pal = PALETTE[topic];
  const [b1, b2, b3] = item.boxes;
  const focus = item.boxes[stepNum - 1];
  const stepTitles = ['核心原理流程概览', '关键节点与对比拆解', '日常核验与实操要点'];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 440" width="880" height="440" role="img" aria-label="${esc(item.title)} - ${stepTitles[stepNum - 1]}">
  <rect width="880" height="440" rx="16" fill="#faf7f2"/>
  <rect x="16" y="16" width="848" height="408" rx="12" fill="#ffffff" stroke="#d6d0c4" stroke-width="1.5"/>
  <rect x="16" y="16" width="848" height="50" rx="12" fill="${pal.dark}"/>
  <rect x="16" y="52" width="848" height="14" fill="${pal.dark}"/>
  <text x="36" y="47" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="16" font-weight="800" fill="#ffffff">${esc(item.title)}</text>
  <rect x="692" y="27" width="152" height="28" rx="14" fill="${pal.accent}"/>
  <text x="768" y="45" text-anchor="middle" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" font-weight="700" fill="#ffffff">技术原理图解 · ${stepNum}/3</text>

  <text x="36" y="96" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="14" font-weight="700" fill="${pal.dark}">当前聚焦视角：${esc(stepTitles[stepNum - 1])}（${esc(focus[0])}）</text>
  <line x1="36" y1="112" x2="844" y2="112" stroke="#e7e2d8" stroke-width="1.5"/>

  ${[b1, b2, b3].map((box, idx) => {
    const x = 36 + idx * 274;
    const isActive = idx === stepNum - 1;
    const strokeW = isActive ? '2.5' : '1.2';
    const fill = isActive ? pal.tint : '#fafaf9';
    const stroke = isActive ? pal.accent : '#d6d0c4';
    return `
  <rect x="${x}" y="134" width="256" height="222" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>
  <rect x="${x + 16}" y="152" width="224" height="32" rx="6" fill="${isActive ? pal.accent : pal.dark}"/>
  <text x="${x + 128}" y="173" text-anchor="middle" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="13" font-weight="700" fill="#ffffff">${esc(box[0])}</text>
  <text x="${x + 18}" y="218" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="13" fill="#292524">• ${esc(box[1])}</text>
  <text x="${x + 18}" y="252" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="13" fill="#44403c">• ${esc(box[2])}</text>
  <rect x="${x + 16}" y="294" width="224" height="44" rx="8" fill="#ffffff" stroke="#e7e2d8"/>
  <text x="${x + 128}" y="321" text-anchor="middle" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" font-weight="600" fill="${isActive ? pal.accent : '#57534e'}">${isActive ? '当前步骤核心要点' : '协同关联环节'}</text>`;
  }).join('')}

  <text x="36" y="396" font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-size="12" fill="#78716c">2027专线机场研究站原创技术原理示意图（非实测数据） | 所属专题：${esc(topic)}</text>
</svg>`;
}

let total = 0;
for (const [topic, items] of Object.entries(DIAGRAMS)) {
  const dir = path.join(OUT_ROOT, topic);
  fs.mkdirSync(dir, { recursive: true });
  for (const item of items) {
    for (let s = 1; s <= 3; s++) {
      fs.writeFileSync(path.join(dir, `${item.slug}-${s}.svg`), makeSvg(topic, item, s), 'utf8');
      total++;
    }
  }
}
console.log(`Generated ${total} topic SVG diagrams.`);
