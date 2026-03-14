/**
 * API Service Centrale
 * Mantiene la compatibilità con il mock stream visivo solo come ultimo fallback
 * ma punta di default al VERO endpoint FastAPI.
 */

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
    const token = localStorage.getItem('auth_token') || '';
    const tenantId = localStorage.getItem('tenant_id') || '';

    const headers = new Headers(options.headers || {});
    if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (tenantId) headers.set('X-Tenant-Id', tenantId);

    return fetch(url, { ...options, headers });
}

export async function generateChatResponseStream(
    history: { role: 'user' | 'assistant', content: string }[],
    message: string,
    model: 'gemini' | 'azure' = 'azure',
    thinkingLevel: 'off' | 'low' | 'high' = 'off',
    onChunk: (chunk: string) => void
  ): Promise<void> {
    const messages = [...history, { role: 'user', content: message }];

    try {
      // Connect to the real backend running on :8000
      const response = await fetchWithAuth('/api/chat/stream', {
        method: 'POST',
        body: JSON.stringify({
          messages,
          settings: { temperature: 0.7, max_tokens: 4096 }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunkString = decoder.decode(value, { stream: true });
        const lines = chunkString.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                onChunk(data.content);
              }
            } catch (e) {
              console.error("Error parsing SSE chunk", e);
            }
          }
        }
      }
    } catch (error) {
      console.log("Using simulated stream fallback for dev UI", error);
      const mockText = `This is a simulated streamed response for: "${message}" using the ${model} model.`;
      const words = mockText.split(" ");

      for (let i = 0; i < words.length; i++) {
        await new Promise(r => setTimeout(r, 50));
        onChunk(words[i] + (i < words.length - 1 ? " " : ""));
      }
    }
  }
