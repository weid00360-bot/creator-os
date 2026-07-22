import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, spring } from 'remotion';

// Demo（横版 1920×1080，1 分钟）：元素按【真实口播时间戳】飞进来 + 真人声音。
// 时间戳来自 words.json（钩子 3-13s / 选题 18-34s / gpt 43-60s）。液态玻璃 + GitHub 截图。
const COBALT = '#1F4ED8', RED = '#E23B2C', INK = '#1A1A1A', GRAY = '#8A8780', YEL = '#E0A100';
const F = "'Hiragino Sans GB','PingFang SC',sans-serif";
const MONO = "'Menlo','SF Mono',monospace";
const S = (sec) => Math.round(sec * 30); // 秒 → 帧

// LITE=true：预览轻量版（去 backdrop-blur，实时播放流畅）；定稿导出前改 false 切回重液态玻璃
const LITE = true;
const PANEL = LITE ? {
  background: 'linear-gradient(150deg, rgba(255,255,255,0.74), rgba(255,255,255,0.5) 55%, rgba(255,255,255,0.62))',
  border: '1.5px solid rgba(255,255,255,0.9)', borderRadius: 32,
  boxShadow: '0 24px 58px rgba(80,80,120,0.14), inset 0 1.5px 1px rgba(255,255,255,0.95)',
} : {
  background: 'linear-gradient(150deg, rgba(255,255,255,0.34), rgba(255,255,255,0.08) 55%, rgba(255,255,255,0.18))',
  border: '1.5px solid rgba(255,255,255,0.7)', borderRadius: 32,
  boxShadow: '0 30px 80px rgba(80,80,120,0.18), inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -20px 40px rgba(255,255,255,0.12)',
  backdropFilter: 'blur(32px) saturate(1.7)', WebkitBackdropFilter: 'blur(32px) saturate(1.7)',
};
const SHEEN = { position: 'absolute', inset: 0, borderRadius: 32, background: 'linear-gradient(120deg, rgba(255,255,255,0.5) 0%, transparent 22%, transparent 78%, rgba(255,255,255,0.18) 100%)', pointerEvents: 'none' };

const rise = (f, at, { dist = 44, dur = 12 } = {}) => ({
  opacity: interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  transform: `translateY(${interpolate(f, [at, at + dur], [dist, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })}px)`,
});
const pop = (f, at, fps) => {
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 170 } });
  return { opacity: interpolate(f, [at, at + 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: `scale(${0.72 + s * 0.28})` };
};
// 场景淡入淡出（按绝对帧窗口）
const scene = (f, a, b, fade = 14) => ({ opacity: interpolate(f, [a, a + fade, b - fade, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) });

function Chrome() {
  return (
    <div style={{ position: 'absolute', top: 48, left: 64, right: 64, display: 'flex', justifyContent: 'space-between', fontFamily: F, fontSize: 30, fontWeight: 800, color: INK, opacity: 0.85, zIndex: 5 }}>
      <span>迪迪 · 从 0 到 1</span><span style={{ color: GRAY }}>新媒体制作 · 工作流程</span>
    </div>
  );
}

// 段一 钩子（真实：3.34/4.16/5.96/13.02s）
function Hook({ f, fps }) {
  const uw = interpolate(f, [S(13.6), S(14.4)], [0, 300], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ ...scene(f, 0, S(17.6)), fontFamily: F, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ fontSize: 46, fontWeight: 700, color: GRAY, ...rise(f, S(1.2)) }}>如果现在让你，马上做一条视频</div>
      <div style={{ fontSize: 150, fontWeight: 900, color: COBALT, lineHeight: 1.08, marginTop: 18, ...rise(f, S(3.2)) }}>你的第一步，是什么？</div>
      <div style={{ fontSize: 52, fontWeight: 700, color: INK, marginTop: 34, ...rise(f, S(4.1)) }}>很多人，就卡在这。</div>
      <div style={{ marginTop: 40, ...pop(f, S(5.9), fps) }}>
        <span style={{ background: RED, color: '#fff', fontSize: 60, fontWeight: 900, padding: '22px 46px', borderRadius: 18 }}>不是不会做，是流程乱了</span>
      </div>
      <div style={{ fontSize: 54, fontWeight: 800, color: INK, marginTop: 48, ...rise(f, S(13.0)) }}>
        这一期，把流程摊开 —— <span style={{ color: COBALT, fontWeight: 900 }}>从 0 到 1</span>
        <div style={{ height: 12, width: uw, background: RED, borderRadius: 6, margin: '10px auto 0' }} />
      </div>
    </AbsoluteFill>
  );
}

function QCard({ f, at, n, text }) {
  return (
    <div style={{ ...PANEL, width: 500, padding: '38px 34px', ...rise(f, at, { dist: 34 }) }}>
      <div style={{ width: 74, height: 74, borderRadius: 18, background: COBALT, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      <div style={{ fontSize: 42, fontWeight: 800, color: INK, marginTop: 22, lineHeight: 1.3 }}>{text}</div>
    </div>
  );
}
// 段二 选题（真实：18.14 tab / 25.52 Q1 / 27.1 Q2 / 28.96 Q3 / 33.64 对撞）
function Xuanti({ f, fps }) {
  return (
    <AbsoluteFill style={{ ...scene(f, S(17.4), S(42.6)), fontFamily: F, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ ...rise(f, S(18.1)) }}>
        <span style={{ background: COBALT, color: '#fff', fontSize: 40, fontWeight: 900, padding: '14px 32px', borderRadius: 40 }}>第一步 · 选题</span>
      </div>
      <div style={{ fontSize: 58, fontWeight: 900, color: INK, marginTop: 30, ...rise(f, S(23.5)) }}>先回答三个问题：</div>
      <div style={{ display: 'flex', gap: 34, marginTop: 44 }}>
        <QCard f={f} at={S(25.4)} n="1" text="这题，有没有人要看？" />
        <QCard f={f} at={S(27.0)} n="2" text="同行，做到什么程度？" />
        <QCard f={f} at={S(28.9)} n="3" text="评论区，在追问什么？" />
      </div>
      <div style={{ marginTop: 54, ...pop(f, S(33.6), fps) }}>
        <span style={{ fontSize: 66, fontWeight: 900, color: GRAY, textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>空想＝赌</span>
        <span style={{ fontSize: 66, fontWeight: 900, color: INK, margin: '0 22px' }}>·</span>
        <span style={{ fontSize: 66, fontWeight: 900, color: COBALT }}>靠数据＝做</span>
      </div>
    </AbsoluteFill>
  );
}

function Chip({ f, at, text }) {
  return <span style={{ ...PANEL, display: 'inline-block', fontSize: 31, fontWeight: 800, color: INK, padding: '13px 20px', margin: '0 10px 0 0', whiteSpace: 'nowrap', ...rise(f, at, { dist: 22 }) }}>{text}</span>;
}
// 段三 gpt-researcher（真实：42.94 名字/星 / 48.1 深度调研 / 50-58 chips；入口在77s被切）
function GPT({ f, fps }) {
  const shot = rise(f, S(43.4), { dist: 60, dur: 16 });
  return (
    <AbsoluteFill style={{ ...scene(f, S(42.4), S(61)), fontFamily: F }}>
      <div style={{ position: 'absolute', right: 60, top: 150, width: 940, borderRadius: 22, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.8)', boxShadow: '0 40px 90px rgba(70,70,110,0.28)', transform: `${shot.transform} rotate(-1.6deg)`, opacity: shot.opacity }}>
        <div style={{ height: 44, background: '#161B22', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px' }}>
          {['#E5484D', '#E0A100', '#3FB950'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <span style={{ color: '#7D8590', fontFamily: MONO, fontSize: 20, marginLeft: 10 }}>github.com/assafelovic/gpt-researcher</span>
        </div>
        <Img src={staticFile('assets/gh_gpt-researcher.png')} style={{ width: '100%', display: 'block' }} />
      </div>
      <div style={{ position: 'absolute', left: 90, top: 176, width: 1040 }}>
        <div style={{ ...rise(f, S(42.9)) }}>
          <span style={{ ...PANEL, position: 'relative', display: 'inline-block', fontFamily: MONO, fontSize: 30, fontWeight: 800, color: RED, letterSpacing: 3, padding: '14px 30px', borderRadius: 40, overflow: 'hidden' }}>选题主力 · 其一 / SOURCE-01<div style={SHEEN} /></span>
        </div>
        <div style={{ ...PANEL, position: 'relative', overflow: 'hidden', padding: '44px 52px', marginTop: 22, ...rise(f, S(43.0)) }}>
          <div style={SHEEN} />
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 86, fontWeight: 900, color: INK, fontFamily: MONO }}>gpt-researcher</div>
            <div style={{ ...pop(f, S(43.0), fps) }}>
              <span style={{ background: INK, color: YEL, fontSize: 38, fontWeight: 900, padding: '14px 26px', borderRadius: 14, whiteSpace: 'nowrap' }}>★ GitHub 2.8万星</span>
            </div>
          </div>
          <div style={{ position: 'relative', fontSize: 46, fontWeight: 800, color: INK, marginTop: 24, ...rise(f, S(48.0)) }}>给 AI 装上<span style={{ color: COBALT, fontWeight: 900 }}> 深度调研 </span>能力</div>
        </div>
        <div style={{ marginTop: 22, whiteSpace: 'nowrap' }}>
          <Chip f={f} at={S(50.5)} text="派 agent 出去" />
          <Chip f={f} at={S(52.5)} text="几十个信息源" />
          <Chip f={f} at={S(56.4)} text="交叉验证" />
          <Chip f={f} at={S(58.5)} text="带引用报告" />
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const DemoXuanti = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(135deg, #FBE7D2 0%, #F1DCEC 34%, #DDE3F8 66%, #DBF0E6 100%)' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(55% 45% at 22% 12%, rgba(255,255,255,0.7), transparent 66%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(50% 50% at 88% 92%, rgba(120,150,240,0.20), transparent 70%)' }} />
      <Audio src={staticFile('assets/vo.wav')} />
      <Chrome />
      <Hook f={f} fps={fps} />
      <Xuanti f={f} fps={fps} />
      <GPT f={f} fps={fps} />
    </AbsoluteFill>
  );
};
