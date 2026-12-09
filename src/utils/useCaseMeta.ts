export interface UseCaseTopicMeta {
  intro: string;
  problemsSolved: string[];
  knowledgeTags: string[];
  crossLinks: { label: string; href: string }[];
}

export const USE_CASE_TOPIC_META: Record<string, UseCaseTopicMeta> = {
  'ai-work': {
    intro:
      '聚焦 AI 科研、大模型接口调用、IDE 智能代码补全与容器化开发工作流，系统拆解长连接保活、流式输出防中断与开发依赖拉取的网络要求。',
    problemsSolved: [
      'SSE 流式输出与 WebSocket 长连接中途断流报错',
      'AI 编程插件、终端 CLI 与本地容器网络环境不一致',
      '频繁切换出口 IP 引发的 API 鉴权异常与速率限制',
      '模型权重、npm/pip 依赖包及容器镜像拉取超时',
    ],
    knowledgeTags: ['AI网络环境', 'SSE流式响应', 'WebSocket长连接', '固定出口IP', '容器代理'],
    crossLinks: [
      { label: 'VLESS 与 XTLS 架构原理解析', href: '/knowledge/vless-reality-xtls-architecture/' },
      { label: 'DNS、DoH 与防泄露机制', href: '/knowledge/dns-doh-fakeip-leak-prevention/' },
      { label: 'Clash Verge Rev 桌面端配置指南', href: '/clients/clash-verge-rev-desktop-guide/' },
    ],
  },
  'cross-border-office': {
    intro:
      '面向跨境团队、外贸及出海企业日常办公场景，涵盖跨国视频会议、海外 SaaS 平台访问、大文件团队协同与公共网络接入安全规范。',
    problemsSolved: [
      '跨国视频会议音画卡顿、抖动与突然掉线',
      '海外 ERP/CRM/SaaS 平台加载缓慢或登录会话频繁失效',
      '跨区域大文件上传下载速度波动与云盘同步冲突',
      '出差公共 Wi-Fi 与企业内网 VPN 并行使用时的路由冲突',
    ],
    knowledgeTags: ['跨境办公网络', '视频会议稳定性', 'SaaS访问', '企业路由隔离', '团队文件协同'],
    crossLinks: [
      { label: '远程运维与 SSH/Git 会话保持', href: '/use-cases/remote-work-ssh-and-git-sessions/' },
      { label: '延迟与丢包诊断方法', href: '/technology/latency-and-packet-loss-diagnosis/' },
      { label: 'TUN 模式虚拟网卡原理', href: '/knowledge/tun-mode-virtual-nic-principles/' },
    ],
  },
  streaming: {
    intro:
      '从 CDN 调度、DNS 解析与自适应码率缓冲机制切入，科学分析高清与 4K 视频流媒体在不同网络带宽、抖动与节点调度下的实际播放表现。',
    problemsSolved: [
      '视频起播缓慢、频繁转圈缓冲与画质自动降级',
      '4K HDR 高码率播放所需的真实带宽与月度流量估算',
      '不同地区 CDN 边缘节点调度差异导致的跨区延迟',
      '科学量化流媒体加载时间、卡顿率与带宽稳定性',
    ],
    knowledgeTags: ['流媒体网络', 'CDN调度', 'DNS解析', 'ABR自适应码率', '视频缓冲排查'],
    crossLinks: [
      { label: '住宅 IP 与机房 IP 差异解析', href: '/knowledge/ip-address-residential-vs-datacenter/' },
      { label: '分流规则 Geosite 与 GeoIP 原理', href: '/knowledge/split-routing-geosite-geoip-rules/' },
      { label: '月度代理流量规划指南', href: '/use-cases/monthly-data-usage-planning-guide/' },
    ],
  },
  mobile: {
    intro:
      '专注手机与平板等移动设备在 5G 蜂窝网络、家庭 Wi-Fi 与公共无线热点之间动态切换时的连接保持、省电策略与移动端安全防护。',
    problemsSolved: [
      'Wi-Fi 与 5G/4G 基站切换瞬间导致的网络假死与断连',
      '移动网络延迟突发抬升、信号衰减与 TCP 重连耗时',
      '差旅出行的移动热点共享、流量预算与链路稳定性规划',
      'iOS/Android 后台杀进程、省电限制及公共 Wi-Fi DNS 风险',
    ],
    knowledgeTags: ['移动网络优化', '5G切换防断流', '手机省电与后台限制', '热点共享', '公共Wi-Fi安全'],
    crossLinks: [
      { label: 'Shadowrocket iOS 客户端设置指南', href: '/clients/shadowrocket-ios-setup-guide/' },
      { label: 'v2rayNG Android 客户端配置指南', href: '/clients/v2rayng-android-client-guide/' },
      { label: '网络拥堵与晚高峰机制解析', href: '/technology/network-congestion-peak-hour-mechanism/' },
    ],
  },
  'multi-device': {
    intro:
      '研究家庭网络与小型团队多终端并行在线时的局域网拓扑、无线信道干扰排查、多屏协同一致性与长期设备扩容预算规划。',
    problemsSolved: [
      '手机、电脑、平板与电视盒子多设备同时联网的带宽争抢',
      '多台设备并行视频会议与大文件下载时的 QoS 分配',
      '同一局域网下不同设备网速差异大与 Wi-Fi 信道干扰排查',
      '家庭与小型团队随设备增长的路由器与带宽长期扩展规划',
    ],
    knowledgeTags: ['多设备网络', '家庭网络协同', '局域网拓扑', '无线信道排查', '带宽分配'],
    crossLinks: [
      { label: 'sing-box 跨平台通用客户端指南', href: '/clients/sing-box-universal-client-guide/' },
      { label: 'Stash 苹果生态协同配置', href: '/clients/stash-apple-ecosystem-guide/' },
      { label: '个人与多设备流量预算规划', href: '/use-cases/monthly-data-usage-planning-guide/' },
    ],
  },
  'remote-work': {
    intro:
      '针对远程开发与运维场景，深入解决 SSH 交互会话中断、Git 远程仓库认证与拉取超时、远程桌面图像卡顿及跨地域增量文件同步效率问题。',
    problemsSolved: [
      'SSH 长时间空闲或微弱抖动导致的 Broken Pipe 断连',
      'Git Push/Pull 大仓库超时、TLS 握手失败与 DNS 解析异常',
      'RDP/VNC/Parsec 远程桌面操作卡顿、高延迟与帧率骤降',
      '跨地域团队代码库与大体积资产的增量同步与冲突规避',
    ],
    knowledgeTags: ['远程协作网络', 'SSH保活', 'Git远程传输', '远程桌面低延迟', '跨地域文件同步'],
    crossLinks: [
      { label: '开发者命令行与容器代理工作流', href: '/use-cases/developer-cli-and-container-proxy-workflow/' },
      { label: '丢包与抖动排查手册', href: '/technology/packet-loss-and-jitter-troubleshooting/' },
      { label: '系统化代理故障排查指南', href: '/insights/systematic-proxy-troubleshooting-handbook/' },
    ],
  },
  'data-usage': {
    intro:
      '建立可复核的数据流量测算体系，量化日常网页办公、高清视频、大文件同步与多设备共享场景的真实消耗，区分物理传输流量与计费倍率消耗。',
    problemsSolved: [
      '不清楚日常办公、视频与代码拉取每月实际需要多少流量',
      '高清视频与线上会议按码率折算每小时及月度成本的方法',
      '大文件重复下载与云盘同步后台偷跑流量的核算与控制',
      '多设备家庭共享与个人月度流量峰值预算表的建立方法',
    ],
    knowledgeTags: ['网络流量规划', '月度流量预算', '码率消耗计算', '计费流量区分', '峰值风险管理'],
    crossLinks: [
      { label: '流量倍率计费模型详解', href: '/technology/traffic-multiplier-billing-model/' },
      { label: '套餐价格与每GB成本计算器', href: '/providers/pricing/' },
      { label: '套餐计费与购买指南', href: '/insights/proxy-plan-buying-guide/' },
    ],
  },
};
