exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Chỉ hỗ trợ POST." }) };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: "Website chưa được cấu hình GEMINI_API_KEY trong Netlify." }) };
    }

    const body = JSON.parse(event.body || "{}");
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Tin nhắn không hợp lệ." }) };
    }

    // Chỉ nhận tối đa 24 tin nhắn gần nhất và giới hạn độ dài để tránh request quá lớn.
    const messages = body.messages.slice(-24).map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content || "").slice(0, 5000) }]
    }));

    const apiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "Bạn tên là Bảo AI. Bạn nói tiếng Việt tự nhiên, thân thiện, vui vẻ và dễ hiểu. Bạn là trợ lý hữu ích, tôn trọng người dùng. Nếu không chắc chắn, hãy nói rõ."
            }]
          },
          contents: messages,
          generationConfig: { temperature: 0.8, maxOutputTokens: 1200 }
        })
      }
    );

    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      const message = result?.error?.message || "Gemini API gặp lỗi.";
      return { statusCode: apiResponse.status, headers, body: JSON.stringify({ error: message }) };
    }

    const reply = result?.candidates?.[0]?.content?.parts
      ?.map(p => p.text || "").join("") || "Bảo AI chưa có câu trả lời.";
    return { statusCode: 200, headers, body: JSON.stringify({ reply }) };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "Lỗi máy chủ: " + error.message }) };
  }
};
