import { NextRequest } from 'next/server';
import { z } from 'zod';
import { webSearch, xai} from '@ai-sdk/xai';
import { ADVERSE_MEDIA_PROMPT } from '@/lib/prompt';

const schema = z.object({
  names: z.array(z.string().min(1)).max(20)
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { names } = schema.parse(body);

  const results = [];

  for (const rawName of names) {
    const match = rawName.match(/^(.+?)\s*(?:\((.+)\))?$/);
    const primary = (match?.[1] || rawName).trim();
    const alias = match?.[2]?.trim();
    const namesToCheck = alias ? [primary, alias] : [primary];

    let hasBadPress = false;
    let hasRecent = false;
    let totalSources = 0;
    let allSources: any[] = [];

    for (const name of namesToCheck) {
      const prompt = ADVERSE_MEDIA_PROMPT.replace('{name}', name);

      const res = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.XAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'grok-4-1-fast-reasoning',
          messages: [
            { role: 'system', content: 'Always respond with valid JSON only.' },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0,
          max_tokens: 1500,
        }),
      });

      if (!res.ok) continue;

      const data = await res.json();
      let parsed;
      try {
        parsed = JSON.parse(data.choices[0].message.content);
      } catch {
        continue;
      }

      if (parsed.assessment === 'Yes') hasBadPress = true;
      if (parsed.recent_5y === 'Yes') hasRecent = true;
      totalSources += parsed.sources.length;
      allSources = allSources.concat(parsed.sources);
    }

    results.push({
      name: rawName,
      badPress: hasBadPress ? 'Yes' : hasRecent ? 'Unclear' : 'No',
      sources: totalSources,
      recent5y: hasRecent ? 'Yes' : 'No',
      details: allSources.slice(0, 10),
    });
  }

  return Response.json({ results });
}