import { useState } from 'react'
import FaceTest from './FaceTest'
import PuzzleLevel from './PuzzleLevel'
import { levels } from './levels'

export default function App() {
  const [testing, setTesting] = useState(false)
  const [index, setIndex] = useState(0)
  const done = index >= levels.length

  return (
    <main>
      <button onClick={() => setTesting(!testing)}>
        {testing ? '回到遊戲' : '前往表情測試'}
      </button>

      {testing ? (
        <FaceTest />
      ) : done ? (
        <section style={{ padding: 16 }}>
          <h2>全部完成！</h2>
          <p style={{ fontSize: 32 }}>{'⭐'.repeat(levels.length)}</p>
          <button onClick={() => setIndex(0)} style={{ fontSize: 20, padding: '12px 40px' }}>
            再玩一次
          </button>
        </section>
      ) : (
        <PuzzleLevel
          key={index} // 換關時清掉上一關的選擇
          level={levels[index]}
          isLast={index === levels.length - 1}
          onNext={() => setIndex(index + 1)}
        />
      )}
    </main>
  )
}
