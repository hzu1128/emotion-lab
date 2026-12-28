import { useEffect, useRef, useState } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

const BASELINE_MS = 2000 // 記錄沒表情的時間
const THRESHOLD = 0.3 // 比沒表情時高多少算微笑
const HOLD_MS = 500 // 要維持多久才過關

type Phase = 'ready' | 'loading' | 'baseline' | 'smile' | 'passed'

const big = { fontSize: 20, padding: '12px 32px', margin: 8 } as const

export default function HappyChallenge({ onDone }: { onDone: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef(0)
  const streamRef = useRef<MediaStream | null>(null)
  const landmarkerRef = useRef<FaceLandmarker | null>(null)
  const aliveRef = useRef(true)
  const resetRef = useRef(false)
  const [phase, setPhase] = useState<Phase>('ready')
  const [hasFace, setHasFace] = useState(true)
  const [error, setError] = useState('')

  function stop() {
    cancelAnimationFrame(frameRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    landmarkerRef.current?.close()
    landmarkerRef.current = null
  }

  // 離開這一關時關閉相機
  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
      stop()
    }
  }, [])

  async function start() {
    setError('')
    setPhase('loading')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      if (!aliveRef.current) return stream.getTracks().forEach((t) => t.stop())
      streamRef.current = stream
      const video = videoRef.current!
      video.srcObject = stream
      await video.play()

      const fileset = await FilesetResolver.forVisionTasks('/wasm')
      const landmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: '/face_landmarker.task' },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true,
      })
      if (!aliveRef.current) return landmarker.close()
      landmarkerRef.current = landmarker
      setPhase('baseline')

      let baseline: number | null = null
      let sum = 0
      let count = 0
      let collected = 0 // 有看到臉的累積時間
      let held = 0
      let last = performance.now()
      let lastVideoTime = -1

      const loop = () => {
        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime
          const now = performance.now()
          const dt = Math.min(now - last, 100)
          last = now

          if (resetRef.current) {
            resetRef.current = false
            baseline = null
            sum = count = collected = held = 0
            setPhase('baseline')
          }

          const shapes = landmarker.detectForVideo(video, now).faceBlendshapes?.[0]?.categories
          setHasFace(!!shapes)

          if (shapes) {
            const score = (name: string) => shapes.find((c) => c.categoryName === name)?.score ?? 0
            const smile = (score('mouthSmileLeft') + score('mouthSmileRight')) / 2

            if (baseline === null) {
              sum += smile
              count += 1
              collected += dt
              if (collected >= BASELINE_MS) {
                baseline = sum / count
                setPhase('smile')
              }
            } else {
              held = smile - baseline >= THRESHOLD ? held + dt : 0
              if (held >= HOLD_MS) {
                setPhase('passed')
                stop()
                return
              }
            }
          } else {
            held = 0
          }
        }
        frameRef.current = requestAnimationFrame(loop)
      }
      loop()
    } catch (e) {
      console.error(e)
      stop()
      setError('相機打不開，請確認有允許權限，或按「跳過」。')
      setPhase('ready')
    }
  }

  const message = {
    ready: '老師稱讚你了！準備好就開啟相機',
    loading: '準備中，請等一下',
    baseline: '先看著鏡頭，臉放輕鬆',
    smile: '現在笑一個，像很開心的時候！',
    passed: '⭐ 太棒了！你做出開心的表情了',
  }[phase]

  return (
    <section style={{ padding: 16 }}>
      <h2>挑戰關：開心</h2>
      <p role="status" style={{ fontSize: 22 }}>{message}</p>
      {!hasFace && (phase === 'baseline' || phase === 'smile') && <p>看不到你的臉，靠近鏡頭一點</p>}
      {error && <p>{error}</p>}

      <video
        ref={videoRef}
        playsInline
        muted
        style={{
          display: phase === 'ready' || phase === 'passed' ? 'none' : 'block',
          width: '100%', maxWidth: 320, margin: '0 auto', transform: 'scaleX(-1)',
        }}
      />

      {phase === 'ready' && <button onClick={start} style={big}>開啟相機</button>}
      {phase === 'smile' && <button onClick={() => (resetRef.current = true)} style={big}>重新開始</button>}
      <button onClick={onDone} style={big}>{phase === 'passed' ? '完成' : '跳過'}</button>
    </section>
  )
}
