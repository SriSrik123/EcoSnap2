interface XAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface XAIResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
}

export interface SustainabilityNews {
  title: string;
  summary: string;
  source?: string;
  relevance: string;
  timestamp: string;
}

export async function getSustainabilityNews(userLocation?: string): Promise<SustainabilityNews[]> {
  const apiKey = process.env.XAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('XAI_API_KEY is not configured');
  }

  const locationContext = userLocation ? ` with focus on ${userLocation}` : '';
  const currentDate = new Date().toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  });

  const messages: XAIMessage[] = [
    {
      role: 'system',
      content: `You are a sustainability news curator for EcoSnap, an environmental reporting platform. Provide current, factual sustainability news${locationContext}. Return ONLY valid JSON array format with no additional text.`
    },
    {
      role: 'user',
      content: `Generate 5 recent sustainability news items for ${currentDate}${locationContext}. Focus on: environmental policy, climate action, pollution events, conservation efforts, and green technology. 

Return ONLY a JSON array with this exact structure (no markdown, no code blocks, just the JSON):
[
  {
    "title": "Brief headline",
    "summary": "2-3 sentence summary",
    "source": "News source or organization",
    "relevance": "Why this matters to EcoSnap users",
    "timestamp": "${currentDate}"
  }
]`
    }
  ];

  try {
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        messages,
        model: 'grok-3',
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('XAI API error:', response.status, errorText);
      throw new Error(`XAI API request failed: ${response.status}`);
    }

    const data: XAIResponse = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from XAI');
    }

    // Clean up the response - remove markdown code blocks if present
    let cleanContent = content.trim();
    if (cleanContent.startsWith('```json')) {
      cleanContent = cleanContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanContent.startsWith('```')) {
      cleanContent = cleanContent.replace(/```\n?/g, '');
    }

    const newsItems = JSON.parse(cleanContent);

    if (!Array.isArray(newsItems)) {
      throw new Error('Response is not an array');
    }

    return newsItems.map((item: any) => ({
      title: item.title || 'Untitled',
      summary: item.summary || '',
      source: item.source || 'Various Sources',
      relevance: item.relevance || 'Relevant to environmental awareness',
      timestamp: item.timestamp || currentDate
    }));

  } catch (error) {
    console.error('Error fetching sustainability news:', error);
    
    // Return fallback news if API fails
    return [
      {
        title: 'Global Renewable Energy Growth',
        summary: 'Renewable energy capacity continues to expand worldwide, with solar and wind leading the charge in clean energy adoption.',
        source: 'International Energy Agency',
        relevance: 'Shows progress in reducing carbon emissions through clean energy',
        timestamp: currentDate
      },
      {
        title: 'Cities Implement Zero-Waste Programs',
        summary: 'Major cities are launching zero-waste initiatives to reduce landfill dependency and promote circular economy practices.',
        source: 'Environmental News Network',
        relevance: 'Local action can inspire community-driven environmental reporting',
        timestamp: currentDate
      },
      {
        title: 'Ocean Cleanup Projects Show Results',
        summary: 'Large-scale ocean cleanup efforts report significant progress in removing plastic waste from marine ecosystems.',
        source: 'Ocean Conservation Coalition',
        relevance: 'Demonstrates impact of coordinated environmental action',
        timestamp: currentDate
      }
    ];
  }
}
