export type Choice = {
  id: string
  symbol: string // 素材還沒好時顯示的符號
  image?: string // 素材好了填路徑，例如 '/images/eyes_happy.png'
}

export type Level = {
  id: number
  story: string
  sceneImage?: string
  faceImage?: string
  hint: string
  eyes: Choice[]
  mouths: Choice[]
  answer: { eyes: string; mouth: string }
}

export const levels: Level[] = [
  {
    id: 1,
    story: '老師在全班面前稱讚我，我覺得很開心。',
    hint: '開心的時候，嘴角會往上喔！',
    eyes: [
      { id: 'sad', symbol: '╥ ╥' },
      { id: 'happy', symbol: '^ ^' },
      { id: 'angry', symbol: '＼ ／' },
    ],
    mouths: [
      { id: 'angry', symbol: '皿' },
      { id: 'sad', symbol: '︵' },
      { id: 'happy', symbol: '‿' },
    ],
    answer: { eyes: 'happy', mouth: 'happy' },
  },
]
