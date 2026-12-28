import { useState } from 'react'
import FaceTest from './FaceTest'
import HappyChallenge from './HappyChallenge'
import PuzzleLevel from './PuzzleLevel'
import { levels } from './levels'

export default function App() {
  const [testing, setTesting] = useState(false)
  const [index, setIndex] = useState(0)
  const [challenge, setChallenge] = useState(false)
  const done = index >= levels.length

  return (
    <main>
      <button onClick={() => setTesting(!testing)}>
        {testing ? '回到遊戲' : '前往表情測試'}
      </button>

      {testing ? (
        <FaceTest />
      ) : challenge ? (
        <HappyChallenge onDone={() => setChallenge(false)} />
      ) : done ? (
        <section style={{ padding: 16 }}>
          <h2>全部完成！</h2>
          <p style={{ fontSize: 32 }}>{'⭐'.repeat(levels.length)}</p>
          <button onClick={() => setChallenge(true)} style={{ fontSize: 20, padding: '12px 40px', margin: 8 }}>
            挑戰關：笑一個
          </button>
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
