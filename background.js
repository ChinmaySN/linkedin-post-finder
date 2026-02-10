// LinkedIn Semantic Finder - Background Service Worker
// Handles Gemini API calls to avoid CORS issues

console.log('[Background] Service worker loaded');

/**
 * Analyze posts using Google Gemini API
 */
async function analyzePosts(query, posts, apiKey) {
  console.log('[Background] Analyzing with Gemini...', { query, postCount: posts.length });

  const systemPrompt = `You are a helpful assistant that analyzes LinkedIn posts. You will receive a user query and a list of posts (each with an ID and Text content). Your job is to find the post that BEST matches the user's semantic intent.

Rules:
1. Consider semantic similarity, not just keyword matching
2. Understand the user's intent and context
3. Return the ID of the BEST matching post
4. If no post matches well (confidence < 50%), return null for bestMatchId
5. Return ONLY valid JSON, no additional text

Output format:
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

Find the best matching post for the user's query.`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\n${userPrompt}`
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 500
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      throw new Error('Empty response from Gemini');
    }

    console.log('[Background] Gemini raw response:', content);

    // Parse JSON response
    let result;
    try {
      // Try to extract JSON if there's extra text
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(content);
      }
    } catch (parseError) {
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
 * Message listener
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Background] Received message:', request.action);

  if (request.action === 'ANALYZE_POSTS') {
    // Handle async response
    (async () => {
      try {
        // Get API key from storage
        const storage = await chrome.storage.local.get(['gemini_api_key']);
        const apiKey = storage.gemini_api_key;

        if (!apiKey) {
          sendResponse({
            success: false,
            error: 'API Key missing. Please set it in the extension popup.'
          });
          return;
        }

        const { query, posts } = request.payload;

        if (!query || !posts || posts.length === 0) {
          sendResponse({
            success: false,
            error: 'Invalid request: missing query or posts'
          });
          return;
        }

        // Call OpenAI
        const result = await analyzePosts(query, posts, apiKey);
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
