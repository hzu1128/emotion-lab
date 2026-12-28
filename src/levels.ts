export type Choice = {
  id: string
  symbol: string // 素材還沒好時顯示的符號
  image?: string // 素材好了填路徑，例如 '/images/eyes_happy.png'
}

export type Level = {
  id: number
  emotion: string
  story: string
  sceneImage?: string
  faceImage?: string
  hint: string
  eyes: Choice[]
  mouths: Choice[]
  answer: { eyes: string; mouth: string }
}

// 素材路徑只要在這裡改一次，每一關都會套用
const eyes: Record<string, Choice> = {
  happy: { id: 'happy', symbol: '^ ^', image: '/images/eyes_happy.png' },
  sad: { id: 'sad', symbol: '╥ ╥', image: '/images/eyes_sad.png' },
  angry: { id: 'angry', symbol: '＼ ／', image: '/images/eyes_angry.png' },
  disgust: { id: 'disgust', symbol: '－ －', image: '/images/eyes_disgust.png' },
  fear: { id: 'fear', symbol: '◎ ◎', image: '/images/eyes_fear.png' },
}

const mouths: Record<string, Choice> = {
  happy: { id: 'happy', symbol: '‿', image: '/images/mouth_happy.png' },
  sad: { id: 'sad', symbol: '︵', image: '/images/mouth_sad.png' },
  angry: { id: 'angry', symbol: '皿', image: '/images/mouth_angry.png' },
  disgust: { id: 'disgust', symbol: '～', image: '/images/mouth_disgust.png' },
  fear: { id: 'fear', symbol: '○', image: '/images/mouth_fear.png' },
}

// order 是選項由左到右的順序
function make(
  id: number, answer: string, emotion: string, story: string, hint: string,
  eyeOrder: string[], mouthOrder: string[],
): Level {
  return {
    id, emotion, story, hint,
    faceImage: '/images/face.png',
    sceneImage: `/images/scene_0${id}.png`,
    eyes: eyeOrder.map((k) => eyes[k]),
    mouths: mouthOrder.map((k) => mouths[k]),
    answer: { eyes: answer, mouth: answer },
  }
}

export const levels: Level[] = [
  make(1, 'happy', '開心', '老師在全班面前稱讚我。', '開心的時候，嘴角會往上喔！',
    ['sad', 'happy', 'angry'], ['angry', 'sad', 'happy']),
  make(2, 'sad', '難過', '我弄丟了最喜歡的玩具。', '難過的時候，嘴角會往下喔！',
    ['sad', 'happy', 'fear'], ['happy', 'sad', 'fear']),
  make(3, 'disgust', '討厭', '晚餐是我最討厭的青菜。', '討厭的時候，眼睛會瞇起來、嘴巴扭扭的。',
    ['happy', 'fear', 'disgust'], ['disgust', 'happy', 'angry']),
  make(4, 'angry', '生氣', '排隊的時候，同學插隊了。', '生氣的時候，眉毛會往中間壓喔！',
    ['angry', 'happy', 'sad'], ['sad', 'angry', 'happy']),
  make(5, 'fear', '害怕', '晚上突然停電了。', '害怕的時候，眼睛會睜得大大的！',
    ['angry', 'fear', 'happy'], ['happy', 'angry', 'fear']),
]
