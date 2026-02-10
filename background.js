// LinkedIn Semantic Finder - Background Service Worker
// Uses OpenRouter API with free Llama 3.3 70B model

console.log('[Background] Service worker loaded');

// Primary and backup models (using Llama 3.3 70B as recommended)
const PRIMARY_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';
const BACKUP_MODEL = 'meta-llama/llama-3.1-8b-instruct:free';  // Working backup

/**
 * Helper function to call OpenRouter API with a specific model
 */
async function callOpenRouter(modelId, messages, apiKey) {
  console.log(`[Background] Calling OpenRouter with model: ${modelId}`);
  
  const url = 'https://openrouter.ai/api/v1/chat/completions';
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://linkedin-semantic-finder.com',
      'X-Title': 'LinkedIn Semantic Finder'
    },
    body: JSON.stringify({
      model: modelId,
      messages: messages,
      temperature: 0.3,
      max_tokens: 500
    })
  });

  return response;
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Analyze posts using OpenRouter API with retry logic
 */
async function analyzePosts(query, posts, apiKey) {
  console.log('[Background] Analyzing posts...', { query, postCount: posts.length });

  const systemPrompt = `You are a search assistant that analyzes LinkedIn posts. You will receive a user query and a list of posts (each with an ID and Text content). Your job is to find the post that BEST matches the user's semantic intent.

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

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ];

  try {
    // Attempt 1: Try primary model
    console.log('[Background] Attempt 1: Primary model');
    let response = await callOpenRouter(PRIMARY_MODEL, messages, apiKey);
    
    // Check for rate limit or server errors
    if (response.status === 429 || response.status >= 500) {
      const errorData = await response.json().catch(() => ({}));
      console.warn(`[Background] Primary model error (${response.status}):`, errorData);
      console.warn('[Background] Waiting 3 seconds before retry...');
      await sleep(3000);
      
      // Attempt 2: Retry primary model
      console.log('[Background] Attempt 2: Retry primary model');
      response = await callOpenRouter(PRIMARY_MODEL, messages, apiKey);
      
      // If still failing, try backup model
      if (response.status === 429 || response.status >= 500) {
        const errorData2 = await response.json().catch(() => ({}));
        console.warn(`[Background] Primary model still failing (${response.status}):`, errorData2);
        console.warn('[Background] Switching to backup Llama 3.1 8B model...');
        await sleep(3000);
        
        // Attempt 3: Try backup model
        console.log('[Background] Attempt 3: Backup model (Llama 3.1 8B)');
        response = await callOpenRouter(BACKUP_MODEL, messages, apiKey);
      }
    }

    // Final check: Did we succeed?
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[Background] All attempts failed:', {
        status: response.status,
        error: errorData
      });
      
      if (response.status === 429) {
        throw new Error('AI models are busy. Please wait 10 seconds and try again.');
      }
      
      throw new Error(`OpenRouter API error (${response.status}): ${errorData.error?.message || response.statusText}`);
    }

    // Parse successful response
    const data = await response.json();
    console.log('[Background] Full OpenRouter response:', data);
    console.log('[Background] Response structure check:', {
      hasChoices: !!data.choices,
      choicesLength: data.choices?.length,
      firstChoice: data.choices?.[0],
      hasMessage: !!data.choices?.[0]?.message,
      messageKeys: data.choices?.[0]?.message ? Object.keys(data.choices[0].message) : []
    });

    // Try multiple possible response structures
    let content = data.choices?.[0]?.message?.content;
    
    // Fallback: Check if content is in delta (streaming format)
    if (!content) {
      content = data.choices?.[0]?.delta?.content;
      console.log('[Background] Found content in delta:', !!content);
    }
    
    // Fallback: Check if there's a text field
    if (!content) {
      content = data.choices?.[0]?.text;
      console.log('[Background] Found content in text:', !!content);
    }

    if (!content) {
      console.error('[Background] Could not find content in response. Full data:', JSON.stringify(data, null, 2));
      throw new Error('Empty response from OpenRouter. Check console for full response data.');
    }

    console.log('[Background] OpenRouter raw text response:', content);

    // Parse JSON response - remove markdown code blocks if present
    let result;
    try {
      let cleanedContent = content.trim();
      // Remove markdown JSON code blocks (```json ... ``` or ``` ... ```)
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
      throw new Error(`Failed to parse OpenRouter response: ${parseError.message}`);
    }

    console.log('[Background] Parsed result:', result);

    return {
      success: true,
      result: result
    };

  } catch (error) {
    console.error('[Background] Error calling OpenRouter:', error);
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
        const storage = await chrome.storage.local.get(['openrouterApiKey']);
        const apiKey = storage.openrouterApiKey;

        if (!apiKey) {
          sendResponse({
            success: false,
            error: 'OpenRouter API Key missing. Please set it in the extension popup.'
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

        // Call OpenRouter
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
