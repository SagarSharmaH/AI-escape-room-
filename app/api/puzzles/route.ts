import { GoogleGenAI } from '@google/genai'
import { NextResponse } from 'next/server'
import {
  getFallbackPuzzles,
  getDefaultStory,
  isPuzzlePayload,
  type DynamicPuzzle,
  type DynamicPuzzleType,
  type PuzzleDifficulty,
  type SessionNarrative,
} from '@/lib/puzzle-utils'

type PuzzleRequestBody = {
  difficulty?: PuzzleDifficulty
  seed?: number
  avoidTypes?: DynamicPuzzleType[]
  recentPuzzleHashes?: string[]
}

const MODEL = 'gemini-2.5-flash'

function buildPromptWithContext(difficulty: PuzzleDifficulty, avoidTypes: DynamicPuzzleType[], recentPuzzleHashes: string[]) {
  return `
You are generating cybersecurity-themed escape-room sessions.
Return STRICT JSON only (no markdown) in this shape:
{
  "story": {
    "facilityName": "...",
    "aiVillain": "...",
    "missionBriefing": "...",
    "systemCorruptionEvent": "...",
    "emergencyStatus": "..."
  },
  "puzzles": [
    {
      "type": "caesar_cipher|logic_riddle|number_sequence|pattern_recognition|terminal_challenge|password_decoding|binary_conversion|morse_code_decoding|memory_pattern|symbol_matching|ai_interrogation|cyber_maze_navigation|object_search_room|code_breaking|color_sequence",
      "title": "...",
      "question": "...",
      "hint": "...",
      "answer": "...",
      "difficulty": "${difficulty}",
      "visualData": {
        "objectSearch": {
          "roomTheme": "...",
          "requiredObjects": ["battery", "cd", "keycard"],
          "seed": 12345
        }
      }
    }
  ]
}

Requirements:
- Difficulty: ${difficulty}
- Generate exactly 3 puzzles
- All 3 must be unique and have different types
- Avoid these recent types if possible: ${avoidTypes.join(', ') || 'none'}
- Avoid these recent puzzle set hashes if possible: ${recentPuzzleHashes.join(', ') || 'none'}
- Keep question <= 140 chars, hint <= 90 chars, answer <= 40 chars
- Answers must be deterministic plain text
- Avoid ambiguous answers
- Cyberpunk / AI security flavor
- If type is object_search_room, answer must be a comma-separated list of exactly 3 objects chosen from:
  battery, cd, keycard, floppy disk, syringe, circuit chip, usb drive, access card, radio, helmet
- For object_search_room include visualData.objectSearch with requiredObjects matching answer and numeric seed.
`.trim()
}

function parseResponse(rawText: string): { puzzles: DynamicPuzzle[]; story?: SessionNarrative } | null {
  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '')
    const parsed = JSON.parse(cleaned) as { puzzles?: unknown[]; story?: SessionNarrative }
    if (!Array.isArray(parsed.puzzles)) return null

    const valid = parsed.puzzles.filter(isPuzzlePayload) as DynamicPuzzle[]
    if (valid.length < 3) return null
    return { puzzles: valid.slice(0, 3), story: parsed.story }
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as PuzzleRequestBody
  const difficulty: PuzzleDifficulty = body.difficulty ?? 'medium'
  const avoidTypes = body.avoidTypes ?? []
  const seed = body.seed ?? 0
  const recentPuzzleHashes = body.recentPuzzleHashes ?? []

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      {
        puzzles: getFallbackPuzzles(difficulty, avoidTypes),
        story: getDefaultStory(seed),
        source: 'fallback',
      },
      { status: 200 }
    )
  }

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildPromptWithContext(difficulty, avoidTypes, recentPuzzleHashes),
      config: {
        temperature: 0.7,
        maxOutputTokens: 900,
        responseMimeType: 'application/json',
      },
    })

    const rawText = response.text ?? ''
    const parsed = parseResponse(rawText)

    if (!parsed) {
      return NextResponse.json(
        {
          puzzles: getFallbackPuzzles(difficulty, avoidTypes),
          story: getDefaultStory(seed),
          source: 'fallback',
        },
        { status: 200 }
      )
    }

    return NextResponse.json(
      {
        puzzles: parsed.puzzles,
        story: parsed.story ?? getDefaultStory(seed),
        source: 'gemini',
      },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      {
        puzzles: getFallbackPuzzles(difficulty, avoidTypes),
        story: getDefaultStory(seed),
        source: 'fallback',
      },
      { status: 200 }
    )
  }
}
