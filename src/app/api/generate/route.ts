import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { imageBase64, subject, count } = await request.json();

    if (!imageBase64 || !subject || !count) {
      return NextResponse.json({ error: '필수 정보가 누락되었습니다.' }, { status: 400 });
    }

    const prompt = `당신은 한국 중학교 ${subject} 과목 전문 교사입니다. 업로드된 문제 이미지를 분석하여 아래 지침을 따르세요.

[분석 지침]
1. 문제의 주제와 단원명을 정확히 파악하세요.
2. 관련 핵심 개념 5~8개를 추출하세요.
3. 핵심 개념 전체를 2~3문장으로 요약하세요.
4. 업로드된 문제와 유사한 새로운 문제를 ${count}개 생성하세요. 반드시 4지선다 또는 5지선다 객관식으로 만드세요.
5. 해당 단원의 핵심 개념에 관한 빈칸 채우기 문제를 정확히 10개 만드세요. 빈칸은 ___로 표시하세요.

반드시 아래 JSON 형식으로만 응답하세요. JSON 외 다른 텍스트는 절대 포함하지 마세요:
{
  "topic": "문제 주제",
  "unit": "단원명",
  "concepts": ["핵심개념1", "핵심개념2", "핵심개념3"],
  "conceptSummary": "핵심 개념 요약 (2~3문장)",
  "problems": [
    {
      "question": "문제 내용",
      "options": ["보기1", "보기2", "보기3", "보기4"],
      "answer": "정답 보기 내용 (options 중 하나)",
      "explanation": "해설"
    }
  ],
  "fillInBlanks": [
    {
      "sentence": "___ 을(를) 포함한 문장",
      "answer": "빈칸 정답"
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
                detail: 'high',
              },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    });

    const content = response.choices[0].message.content || '';

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('응답에서 JSON을 찾을 수 없습니다.');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);

  } catch (error) {
    console.error('Generate error:', error);
    return NextResponse.json(
      { error: '문제 생성 중 오류가 발생했습니다. API 키를 확인해주세요.' },
      { status: 500 }
    );
  }
}
