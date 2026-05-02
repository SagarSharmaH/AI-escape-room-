export type PuzzleDifficulty = 'easy' | 'medium' | 'hard'

export type DynamicPuzzleType =
  | 'caesar_cipher'
  | 'logic_riddle'
  | 'number_sequence'
  | 'pattern_recognition'
  | 'terminal_challenge'
  | 'password_decoding'
  | 'binary_conversion'
  | 'morse_code_decoding'
  | 'memory_pattern'
  | 'symbol_matching'
  | 'ai_interrogation'
  | 'cyber_maze_navigation'
  | 'object_search_room'
  | 'code_breaking'
  | 'color_sequence'

export type ObjectSearchVisualData = {
  roomTheme: string
  requiredObjects: string[]
  seed: number
}

export type DynamicPuzzleVisualData = {
  objectSearch?: ObjectSearchVisualData
}

export type SessionNarrative = {
  facilityName: string
  aiVillain: string
  missionBriefing: string
  systemCorruptionEvent: string
  emergencyStatus: string
}

export type DynamicPuzzle = {
  type: DynamicPuzzleType
  title: string
  question: string
  hint: string
  answer: string
  difficulty: PuzzleDifficulty
  visualData?: DynamicPuzzleVisualData
}

function objectVisual(requiredObjects: string[], roomTheme: string, seed: number): DynamicPuzzleVisualData {
  return {
    objectSearch: { requiredObjects, roomTheme, seed },
  }
}

const FALLBACK_BY_DIFFICULTY: Record<PuzzleDifficulty, DynamicPuzzle[]> = {
  easy: [
    { type: 'caesar_cipher', title: 'Rotational Breach', question: 'KHOOR', hint: 'Caesar shift by 3', answer: 'HELLO', difficulty: 'easy' },
    { type: 'logic_riddle', title: 'Ghost Echo', question: 'I speak without a mouth and hear without ears. What am I?', hint: 'A reflected sound', answer: 'echo', difficulty: 'easy' },
    { type: 'number_sequence', title: 'Even Sync', question: '2, 4, 6, 8, ?', hint: 'Even numbers', answer: '10', difficulty: 'easy' },
    { type: 'pattern_recognition', title: 'Alphabet Step', question: 'AB, DE, GH, JK, ?', hint: 'Alphabet advances by 3 between pairs', answer: 'MN', difficulty: 'easy' },
    { type: 'terminal_challenge', title: 'Unix Primer', question: 'Terminal asks: command to list files in UNIX?', hint: 'Two letters', answer: 'ls', difficulty: 'easy' },
    { type: 'password_decoding', title: 'Leetspeak Door', question: 'Decode this leetspeak password: P4SSW0RD', hint: '4 = A, 0 = O', answer: 'password', difficulty: 'easy' },
    { type: 'binary_conversion', title: 'Binary Wake', question: 'Convert 1010 to decimal.', hint: 'Base-2 to base-10', answer: '10', difficulty: 'easy' },
    { type: 'morse_code_decoding', title: 'Signal Trace', question: 'Decode Morse: ... --- ...', hint: 'Classic distress signal', answer: 'sos', difficulty: 'easy' },
    { type: 'memory_pattern', title: 'Memory Lattice', question: 'Repeat this pattern: 1-3-2-4', hint: 'Keep order exact', answer: '1324', difficulty: 'easy' },
    { type: 'symbol_matching', title: 'Glyph Pair', question: 'Match symbol pair: Delta mirrors what letter shape?', hint: 'Three sides', answer: 'triangle', difficulty: 'easy' },
    { type: 'ai_interrogation', title: 'Interrogation Check', question: 'ARIA asks: confirm protocol color for safe mode.', hint: 'Calm status tone', answer: 'blue', difficulty: 'easy' },
    { type: 'cyber_maze_navigation', title: 'Node Maze', question: 'Path from A to D using shortest route: A-B-D or A-C-D?', hint: 'Pick left branch', answer: 'A-B-D', difficulty: 'easy' },
    { type: 'code_breaking', title: 'Digit Lock', question: 'If A=1, B=2, C=3 then CAB = ?', hint: 'Concatenate values', answer: '312', difficulty: 'easy' },
    { type: 'color_sequence', title: 'Color Relay', question: 'cyan, purple, cyan, purple, ?', hint: 'Alternating colors', answer: 'cyan', difficulty: 'easy' },
    {
      type: 'object_search_room',
      title: 'Storage Sweep',
      question: 'Find the hidden cyber artifacts in the room.',
      hint: 'Look near glowing corners and monitor clusters.',
      answer: 'battery, cd, keycard',
      difficulty: 'easy',
      visualData: objectVisual(['battery', 'cd', 'keycard'], 'abandoned-storage-bay', 12031),
    },
  ],
  medium: [
    { type: 'caesar_cipher', title: 'Containment Cipher', question: 'HVFZSH', hint: 'Caesar shift by 13', answer: 'UISMFU', difficulty: 'medium' },
    { type: 'logic_riddle', title: 'Silent Keys', question: 'What has keys but can’t open locks?', hint: 'Cyberpunk control surface', answer: 'keyboard', difficulty: 'medium' },
    { type: 'number_sequence', title: 'Exponential Rail', question: '3, 9, 27, 81, ?', hint: 'Multiply each step', answer: '243', difficulty: 'medium' },
    { type: 'pattern_recognition', title: 'Pattern Prism', question: 'A1, C4, F9, J16, ?', hint: 'Letters advance and numbers are perfect squares', answer: 'O25', difficulty: 'medium' },
    { type: 'terminal_challenge', title: 'Kernel Console', question: 'UNIX command to print working directory?', hint: 'Three letters', answer: 'pwd', difficulty: 'medium' },
    { type: 'password_decoding', title: 'Mirror Access', question: 'Reverse and decode: 321!tac', hint: 'Reverse the text first', answer: 'cat!123', difficulty: 'medium' },
    { type: 'binary_conversion', title: 'Bitstream Gate', question: 'Convert binary 110011 to decimal.', hint: '32 + 16 + 2 + 1', answer: '51', difficulty: 'medium' },
    { type: 'morse_code_decoding', title: 'Morse Relay', question: 'Decode Morse: -. . ..- .-. ---', hint: 'Name of your lab AI world', answer: 'neuro', difficulty: 'medium' },
    { type: 'memory_pattern', title: 'Pulse Memory', question: 'Recall sequence: CYA-PUR-RED-CYA. Enter initials.', hint: 'Four letters', answer: 'CPRC', difficulty: 'medium' },
    { type: 'symbol_matching', title: 'Sigil Matrix', question: 'square=2, triangle=3, pentagon=?', hint: 'Count sides', answer: '5', difficulty: 'medium' },
    { type: 'ai_interrogation', title: 'Trust Probe', question: 'AI asks: “State directive code alpha.”', hint: 'Common robotics law keyword', answer: 'safety', difficulty: 'medium' },
    { type: 'cyber_maze_navigation', title: 'Firewall Maze', question: 'Navigate U,R,R,D,L from center. Final zone?', hint: 'Track net movement', answer: 'upper-right', difficulty: 'medium' },
    { type: 'code_breaking', title: 'Checksum Fracture', question: 'Checksum = sum digits mod 10. For 7392?', hint: '7+3+9+2', answer: '1', difficulty: 'medium' },
    { type: 'color_sequence', title: 'Neon Rhythm', question: 'cyan, cyan, purple, cyan, cyan, purple, ?', hint: 'Pattern repeats in triples', answer: 'cyan', difficulty: 'medium' },
    {
      type: 'object_search_room',
      title: 'Lab Sweep',
      question: 'Locate ARIA security artifacts before lockdown.',
      hint: 'Try checking desk edges and neon shelves.',
      answer: 'floppy disk, usb drive, circuit chip',
      difficulty: 'medium',
      visualData: objectVisual(['floppy disk', 'usb drive', 'circuit chip'], 'neon-lab-core', 44512),
    },
  ],
  hard: [
    { type: 'caesar_cipher', title: 'Deep Shift', question: 'L ORYH QHXURODE', hint: 'Caesar shift by 3, spaces preserved', answer: 'I LOVE NEUROLAB', difficulty: 'hard' },
    { type: 'logic_riddle', title: 'Neural Riddle', question: 'The more you take from me, the larger I become. What am I?', hint: 'Think excavation', answer: 'hole', difficulty: 'hard' },
    { type: 'number_sequence', title: 'Fibonacci Lock', question: '1, 1, 2, 3, 5, 8, 13, ?', hint: 'Each term sums previous two', answer: '21', difficulty: 'hard' },
    { type: 'pattern_recognition', title: 'Indexed Arc', question: 'A1, C4, F9, J16, ?', hint: 'Letter jumps increase by 1', answer: 'O25', difficulty: 'hard' },
    { type: 'terminal_challenge', title: 'Root Recall', question: 'UNIX command to print working directory?', hint: 'Three letters', answer: 'pwd', difficulty: 'hard' },
    { type: 'password_decoding', title: 'Ciphered Credential', question: 'Decode: N3UR0-L4B_7', hint: '3=E, 0=O, 4=A', answer: 'NEURO-LAB_7', difficulty: 'hard' },
    { type: 'binary_conversion', title: 'Binary Breach', question: 'Convert binary 10110101 to decimal.', hint: '128 not used', answer: '181', difficulty: 'hard' },
    { type: 'morse_code_decoding', title: 'Silent Frequency', question: 'Decode Morse: -- .- --.. .', hint: 'It traps you', answer: 'maze', difficulty: 'hard' },
    { type: 'memory_pattern', title: 'Ghost Buffer', question: 'Memorize 4-1-3-5-2. Enter odd positions only.', hint: '1st,3rd,5th', answer: '432', difficulty: 'hard' },
    { type: 'symbol_matching', title: 'Rune Logic', question: 'If @=2 and #=3, what is @@##?', hint: 'Sum values', answer: '10', difficulty: 'hard' },
    { type: 'ai_interrogation', title: 'Sentience Probe', question: 'AI asks for passphrase: “I obey, therefore I ___.”', hint: 'exist', answer: 'exist', difficulty: 'hard' },
    { type: 'cyber_maze_navigation', title: 'Firewall Labyrinth', question: 'Shortest route to E: A-B-E or A-C-D-E?', hint: 'Pick fewer hops', answer: 'A-B-E', difficulty: 'hard' },
    { type: 'code_breaking', title: 'Prime Lock', question: 'Next prime after 29?', hint: 'Not divisible by 2,3,5', answer: '31', difficulty: 'hard' },
    { type: 'color_sequence', title: 'Spectrum Key', question: 'red, cyan, blue, red, cyan, blue, ?', hint: 'Cycle repeats', answer: 'red', difficulty: 'hard' },
    {
      type: 'object_search_room',
      title: 'Vault Hunt',
      question: 'Identify contraband objects hidden in the vault room.',
      hint: 'Objects are spread across terminals and crates.',
      answer: 'helmet, radio, syringe',
      difficulty: 'hard',
      visualData: objectVisual(['helmet', 'radio', 'syringe'], 'containment-vault', 99821),
    },
  ],
}

const DEFAULT_STORY_POOL: SessionNarrative[] = [
  {
    facilityName: 'NEUROLAB-7',
    aiVillain: 'ARIA: The Fractured Overseer',
    missionBriefing: 'Bypass three live security protocols before neural lock.',
    systemCorruptionEvent: 'Quantum memory sectors desynced.',
    emergencyStatus: 'OMEGA GLASSLOCK',
  },
  {
    facilityName: 'CHIMERA NODE',
    aiVillain: 'VEIL-9',
    missionBriefing: 'Extract your identity shard and reach uplink.',
    systemCorruptionEvent: 'Containment lattice rewritten by rogue AI.',
    emergencyStatus: 'RED VECTOR BREACH',
  },
  {
    facilityName: 'AETHER CITADEL',
    aiVillain: 'NYX MAINFRAME',
    missionBriefing: 'Neutralize code traps and unlock evacuation bridge.',
    systemCorruptionEvent: 'Security daemon hierarchy collapsed.',
    emergencyStatus: 'BLACKOUT PROTOCOL',
  },
]

export function normalizeAnswer(value: string) {
  return value.trim().replace(/\s+/g, '').toLowerCase()
}

export function isPuzzlePayload(value: unknown): value is DynamicPuzzle {
  if (!value || typeof value !== 'object') return false
  const puzzle = value as Record<string, unknown>
  return (
    typeof puzzle.type === 'string' &&
    typeof puzzle.title === 'string' &&
    typeof puzzle.question === 'string' &&
    typeof puzzle.hint === 'string' &&
    typeof puzzle.answer === 'string' &&
    typeof puzzle.difficulty === 'string'
  )
}

export function pickDiversePuzzles(pool: DynamicPuzzle[], avoidTypes: DynamicPuzzleType[]) {
  const avoid = new Set(avoidTypes)
  const firstPass = pool.filter((item) => !avoid.has(item.type))
  const source = firstPass.length >= 3 ? firstPass : pool
  const shuffled = [...source].sort(() => Math.random() - 0.5)
  const uniqueByType: DynamicPuzzle[] = []
  const seen = new Set<DynamicPuzzleType>()
  for (const puzzle of shuffled) {
    if (seen.has(puzzle.type)) continue
    uniqueByType.push(puzzle)
    seen.add(puzzle.type)
    if (uniqueByType.length === 3) break
  }
  return uniqueByType.slice(0, 3)
}

export function getFallbackPuzzles(difficulty: PuzzleDifficulty, avoidTypes: DynamicPuzzleType[] = []): DynamicPuzzle[] {
  return pickDiversePuzzles(FALLBACK_BY_DIFFICULTY[difficulty], avoidTypes)
}

export function hashPuzzleSet(puzzles: DynamicPuzzle[]) {
  const fingerprint = puzzles
    .map((puzzle) => `${puzzle.type}:${normalizeAnswer(puzzle.question)}:${normalizeAnswer(puzzle.answer)}`)
    .sort()
    .join('|')
  let hash = 0
  for (let i = 0; i < fingerprint.length; i += 1) {
    hash = (hash * 31 + fingerprint.charCodeAt(i)) >>> 0
  }
  return hash.toString(16)
}

export function getDefaultStory(seed = 0): SessionNarrative {
  if (seed === 0) return DEFAULT_STORY_POOL[0]
  return DEFAULT_STORY_POOL[seed % DEFAULT_STORY_POOL.length]
}

export function getPuzzleTypeLabel(type: DynamicPuzzleType) {
  switch (type) {
    case 'caesar_cipher':
      return 'CAESAR CIPHER'
    case 'logic_riddle':
      return 'LOGIC RIDDLE'
    case 'number_sequence':
      return 'NUMBER SEQUENCE'
    case 'pattern_recognition':
      return 'PATTERN RECOGNITION'
    case 'terminal_challenge':
      return 'TERMINAL CHALLENGE'
    case 'password_decoding':
      return 'PASSWORD DECODING'
    case 'binary_conversion':
      return 'BINARY CONVERSION'
    case 'morse_code_decoding':
      return 'MORSE DECODING'
    case 'memory_pattern':
      return 'MEMORY PATTERN'
    case 'symbol_matching':
      return 'SYMBOL MATCHING'
    case 'ai_interrogation':
      return 'AI INTERROGATION'
    case 'cyber_maze_navigation':
      return 'CYBER MAZE'
    case 'object_search_room':
      return 'OBJECT SEARCH ROOM'
    case 'code_breaking':
      return 'CODE BREAKER'
    case 'color_sequence':
      return 'COLOR SEQUENCE'
    default:
      return 'SECURITY PROTOCOL'
  }
}
