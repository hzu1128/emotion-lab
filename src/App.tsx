import { useEffect, useRef, useState } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

// 想觀察的表情數值
const WATCH = [
  'mouthSmileLeft', 'mouthSmileRight',
  'mouthFrownLeft', 'mouthFrownRight',
  'browDownLeft', 'browDownRight',
  'browInnerUp', 'mouthShrugLower', 
  'mouthPucker',
]

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef(0)
  const streamRef = useRef<MediaStream | null>(null)
  const landmarkerRef = useRef<FaceLandmarker | null>(null)
  const [status, setStatus] = useState('按按鈕開啟相機')
  const [started, setStarted] = useState(false)
  const [scores, setScores] = useState<Record<string, number>>({})

  // 離開頁面時關閉相機和模型
  useEffect(() => () => {
    cancelAnimationFrame(frameRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    landmarkerRef.current?.close()
  }, [])

  async function start() {
    setStarted(true)
    try {
      setStatus('開啟相機中')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      const video = videoRef.current!
      video.srcObject = stream
      await video.play()

      setStatus('載入模型中')
      const fileset = await FilesetResolver.forVisionTasks('/wasm')
      const landmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: '/face_landmarker.task' },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true, // 沒開就拿不到表情分數
      })
      landmarkerRef.current = landmarker

      let lastTime = -1
      const loop = () => {
        if (video.currentTime !== lastTime) {
          lastTime = video.currentTime
          const result = landmarker.detectForVideo(video, performance.now())
          const shapes = result.faceBlendshapes?.[0]?.categories
          if (shapes) {
            setScores(Object.fromEntries(shapes.map((c) => [c.categoryName, c.score])))
            setStatus('偵測中')
          } else {
            setScores({})
            setStatus('沒有看到臉')
          }
        }
        frameRef.current = requestAnimationFrame(loop)
      }
      loop()
    } catch (error) {
      console.error(error)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      setStatus(`發生錯誤：${error instanceof Error ? error.message : String(error)}`)
      setStarted(false)
    }
  }

  return (
    <main style={{ padding: 16 }}>
      <h1>表情測試</h1>
      <button onClick={start} disabled={started} style={{ fontSize: 18, padding: '12px 24px' }}>
        開啟相機
      </button>
      <p>{status}</p>
      <video
        ref={videoRef}
        playsInline
        muted
        style={{ width: '100%', maxWidth: 360, transform: 'scaleX(-1)' }}
      />
      {WATCH.map((name) => (
        <p key={name}>
          {name}：{(scores[name] ?? 0).toFixed(2)}
        </p>
      ))}
    </main>
  )
}
