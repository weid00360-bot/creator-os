import { Composition } from 'remotion';
import { TypewriterSlide } from './Typewriter.jsx';
import { DemoXuanti } from './DemoXuanti.jsx';

// 注:旧 TalkingHead 口播自动剪辑管线(TalkingHead/TalkingHeadH + components/)已废弃并删除,
// 现役口播图形浮层走 HyperFrames(见 ../../hyperframes/透明涂层工作流.md)。
// 此 Remotion 工程仅保留:打字机 PPT 幻灯片渲染器(Typewriter,由 scripts/render_slides.mjs 驱动)+ DemoXuanti 演示。

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="DemoXuanti"
        component={DemoXuanti}
        fps={30}
        width={1920}
        height={1080}
        durationInFrames={1800}
      />
      <Composition
        id="Typewriter"
        component={TypewriterSlide}
        defaultProps={{
          title: '① 分工定型了',
          subtitle: '人管「做什么」· AI 管「怎么做」',
          cps: 5,
          lines: [
            { text: '人做 70% 规划 · AI 做 80% 执行', color: 'cobalt' },
            { text: '越懂行，AI 每条指令干的活越多越准', color: 'black' },
            { text: '专家 12 动作 vs 小白 5 个 = 2.4 倍', color: 'red' },
            { text: '洞察：判断力，就是 AI 的乘数', color: 'cobalt' },
          ],
        }}
        calculateMetadata={({ props }) => {
          const fps = 30;
          const cps = props.cps ?? 5;
          const chars = (props.lines ?? []).reduce((n, l) => n + (l.text?.length ?? 0), 0);
          const START = 6, HOLD = 72; // 标题瞬显延迟 + 打完停留2.4s
          return { fps, width: 1280, height: 720, durationInFrames: Math.ceil(START + (chars / cps) * fps + HOLD) };
        }}
        fps={30}
        width={1280}
        height={720}
        durationInFrames={300}
      />
    </>
  );
};
