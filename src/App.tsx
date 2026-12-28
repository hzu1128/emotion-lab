import { useState } from 'react'
import FaceTest from './FaceTest'
import PuzzleLevel from './PuzzleLevel'
import { levels } from './levels'

export default function App() {
  const [page, setPage] = useState<'level' | 'test'>('level')

  return (
    <main>
      <button onClick={() => setPage(page === 'level' ? 'test' : 'level')}>
        {page === 'level' ? '前往表情測試' : '回到第 1 關'}
      </button>
      {page === 'level' ? <PuzzleLevel level={levels[0]} /> : <FaceTest />}
    </main>
  )
}
