import { useState } from 'react'
import type { Choice, Level } from './levels'

const layer = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const

// 按鈕縮圖要放大的範圍（以 1024x1024 的圖為準）：中心點 x、y 和寬度 w
const CROP = {
  眼睛: { x: 508, y: 478, w: 480 },
  嘴巴: { x: 506, y: 752, w: 340 },
}

function Thumb({ src, part }: { src: string; part: keyof typeof CROP }) {
  const { x, y, w } = CROP[part]
  const scale = 92 / w
  return (
    <span style={{ display: 'block', position: 'relative', width: 92, height: 64, overflow: 'hidden', margin: '0 auto' }}>
      <img
        src={src}
        alt=""
        style={{
          position: 'absolute', maxWidth: 'none', width: 1024 * scale,
          left: 46 - x * scale, top: 32 - y * scale,
        }}
      />
    </span>
  )
}

type Props = { level: Level; onNext: () => void; isLast: boolean }

export default function PuzzleLevel({ level, onNext, isLast }: Props) {
  const [eyes, setEyes] = useState<Choice | null>(null)
  const [mouth, setMouth] = useState<Choice | null>(null)
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)

  function choose(set: (c: Choice) => void, choice: Choice) {
    set(choice)
    setResult(null)
  }

  function check() {
    const ok = eyes?.id === level.answer.eyes && mouth?.id === level.answer.mouth
    setResult(ok ? 'correct' : 'wrong')
  }

  function row(title: keyof typeof CROP, list: Choice[], selected: Choice | null, set: (c: Choice) => void) {
    return (
      <div>
        <p>{title}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {list.map((c, i) => (
            <button
              key={c.id}
              aria-label={`${title}選項 ${i + 1}`}
              aria-pressed={selected?.id === c.id}
              disabled={result === 'correct'}
              onClick={() => choose(set, c)}
              style={{
                width: 100, height: 72, padding: 0, fontSize: 24, borderRadius: 12,
                background: '#fff', color: '#222',
                border: selected?.id === c.id ? '4px solid #f59e0b' : '2px solid #ccc',
              }}
            >
              {c.image ? <Thumb src={c.image} part={title} /> : c.symbol}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <section style={{ padding: 16 }}>
      <h2>第 {level.id} 關</h2>
      {level.sceneImage && <img src={level.sceneImage} alt="" style={{ width: '100%', maxWidth: 360 }} />}
      <p style={{ fontSize: 20 }}>{level.story}</p>

      <div
        style={{
          position: 'relative', width: 240, height: 240, margin: '0 auto',
          background: level.faceImage ? 'none' : '#ffd9b3',
          borderRadius: level.faceImage ? 0 : '50%', color: '#222', fontSize: 48,
        }}
      >
        {level.faceImage && <img src={level.faceImage} alt="臉" style={layer} />}
        {eyes && (eyes.image
          ? <img src={eyes.image} alt="" style={layer} />
          : <span style={{ position: 'absolute', top: 82, left: 0, right: 0 }}>{eyes.symbol}</span>)}
        {mouth && (mouth.image
          ? <img src={mouth.image} alt="" style={layer} />
          : <span style={{ position: 'absolute', top: 145, left: 0, right: 0 }}>{mouth.symbol}</span>)}
      </div>

      {row('眼睛', level.eyes, eyes, setEyes)}
      {row('嘴巴', level.mouths, mouth, setMouth)}

      <button
        onClick={check}
        disabled={!eyes || !mouth || result === 'correct'}
        style={{ marginTop: 20, fontSize: 20, padding: '12px 40px' }}
      >
        確認
      </button>

      <p role="status" style={{ fontSize: 22 }}>
        {result === 'correct' && `⭐ 答對了！你拼出${level.emotion}的表情了`}
        {result === 'wrong' && `再試一次！${level.hint}`}
      </p>

      {result === 'correct' && (
        <button onClick={onNext} style={{ fontSize: 20, padding: '12px 40px' }}>
          {isLast ? '看成績' : '下一關'}
        </button>
      )}
    </section>
  )
}
