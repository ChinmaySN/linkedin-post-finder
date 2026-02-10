// LinkedIn Semantic Finder - Background Service Worker
// Supports both Google Gemini 1.5 Flash and OpenAI GPT-4o-mini

console.log('[Background] Service worker loaded');

/**
 * Analyze posts using Google Gemini 1.5 Flash API
 */
async function analyzePosts(query, posts, apiKey) {
  console.log('[Background] Analyzing with Gemini 1.5 Flash...', { query, postCount: posts.length });

  // Combine system instructions and user query into single prompt
  const fullPrompt = `You are a helpful assistant that analyzes LinkedIn posts. You will receive a user query and a list of posts (each with an ID and Text content). Your job is to find the post that BEST matches the user's semantic intent.

Rules:
1. Consider semantic similarity, not just keyword matching
2. Understand the user's intent and context
3. Return the ID of the BEST matching post
4. If no post matches well (confidence < 50%), return null for bestMatchId
5. Return ONLY valid JSON without any markdown formatting or code blocks

Output format (raw JSON only, no markdown):
{
  "bestMatchId": "urn:li:activity:..." or null,
  "confidence": 0-100,
  "reasoning": "brief explanation of why this post matches"
}

User Query: "${query}"

Posts:
${posts.map((post, idx) => `${idx + 1}. ID: ${post.id}
   Text: ${post.text.substring(0, 500)}${post.text.length > 500 ? '...' : ''}
`).join('\n')}

Find the best matching post for the user's query. Return ONLY the JSON object, no markdown or code blocks.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: fullPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 500
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Gemini API error (${response.status}): ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    console.log('[Background] Full Gemini response:', data);

    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      throw new Error('Empty response from Gemini');
    }

    console.log('[Background] Gemini raw text response:', content);

    // Parse JSON response - remove markdown code blocks if present
    let result;
    try {
      // Remove markdown JSON code blocks (```json ... ``` or ``` ... ```)
      let cleanedContent = content.trim();
      cleanedContent = cleanedContent.replace(/```json\s*/gi, '');
      cleanedContent = cleanedContent.replace(/```\s*/g, '');
      cleanedContent = cleanedContent.trim();

      console.log('[Background] Cleaned content:', cleanedContent);

      // Try to extract JSON if there's still extra text
      const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(cleanedContent);
      }
    } catch (parseError) {
      console.error('[Background] Parse error:', parseError);
      console.error('[Background] Failed content:', content);
      throw new Error(`Failed to parse Gemini response: ${parseError.message}`);
    }

    console.log('[Background] Parsed result:', result);

    return {
      success: true,
      result: result
    };

  } catch (error) {
    console.error('[Background] Error calling Gemini:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Analyze posts using OpenAI GPT-4o-mini API
 */
async function analyzeWithOpenAI(query, posts, apiKey) {
  console.log('[Background] Analyzing with OpenAI GPT-4o-mini...', { query, postCount: posts.length });

  try {
    const url = 'https://api.openai.com/v1/chat/completions';
    
    const systemPrompt = `You are a helpful assistant that analyzes LinkedIn posts. You will receive a user query and a list of posts (each with an ID and Text content). Your job is to find the post that BEST matches the user's semantic intent.

Rules:
1. Consider semantic similarity, not just keyword matching
2. Understand the user's intent and context
3. Return the ID of the BEST matching post
4. If no post matches well (confidence < 50%), return null for bestMatchId
5. Return ONLY valid JSON without any markdown formatting or code blocks

Output format (raw JSON only, no markdown):
{
  "bestMatchId": "urn:li:activity:..." or null,
  "confidence": 0-100,
  "reasoning": "brief explanation of why this post matches"
}`;

    const userPrompt = `User Query: "${query}"

Posts:
${posts.map((post, idx) => `${idx + 1}. ID: ${post.id}
   Text: ${post.text.substring(0, 500)}${post.text.length > 500 ? '...' : ''}
`).join('\n')}

Find the best matching post for the user's query. Return ONLY the JSON object, no markdown or code blocks.`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`OpenAI API error (${response.status}): ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    console.log('[Background] Full OpenAI response:', data);

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    console.log('[Background] OpenAI raw text response:', content);

    // Parse JSON response - remove markdown code blocks if present
    let result;
    try {
      let cleanedContent = content.trim();
      cleanedContent = cleanedContent.replace(/```json\s*/gi, '');
      cleanedContent = cleanedContent.replace(/```\s*/g, '');
      cleanedContent = cleanedContent.trim();

      console.log('[Background] Cleaned content:', cleanedContent);

      const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(cleanedContent);
      }
    } catch (parseError) {
      console.error('[Background] Parse error:', parseError);
      console.error('[Background] Failed content:', content);
      throw new Error(`Failed to parse OpenAI response: ${parseError.message}`);
    }

    console.log('[Background] Parsed result:', result);

    return {
      success: true,
      result: result
    };

  } catch (error) {
    console.error('[Background] Error calling OpenAI:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Message listener
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Background] Received message:', request.action);

  if (request.action === 'ANALYZE_POSTS') {
    // Handle async response
    (async () => {
      try {
        // Get settings from storage
        const storage = await chrome.storage.local.get(['geminiApiKey', 'openaiApiKey', 'aiProvider']);
        const provider = storage.aiProvider || 'gemini';
        
        let apiKey;
        if (provider === 'openai') {
          apiKey = storage.openaiApiKey;
          if (!apiKey) {
            sendResponse({
              success: false,
              error: 'OpenAI API Key missing. Please set it in the extension popup.'
            });
            return;
          }
        } else {
          apiKey = storage.geminiApiKey;
          if (!apiKey) {
            sendResponse({
              success: false,
              error: 'Gemini API Key missing. Please set it in the extension popup.'
            });
            return;
          }
        }

        const { query, posts } = request.payload;

        if (!query || !posts || posts.length === 0) {
          sendResponse({
            success: false,
            error: 'Invalid request: missing query or posts'
          });
          return;
        }

        // Call appropriate API based on provider
        let result;
        if (provider === 'openai') {
          console.log('[Background] Using OpenAI provider');
          result = await analyzeWithOpenAI(query, posts, apiKey);
        } else {
          console.log('[Background] Using Gemini provider');
          result = await analyzePosts(query, posts, apiKey);
        }
        
        sendResponse(result);

      } catch (error) {
        console.error('[Background] Error processing message:', error);
        sendResponse({
          success: false,
          error: error.message
        });
      }
    })();

    // Return true to indicate async response
    return true;
  }
});
