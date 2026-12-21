const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

const apiKey = process.env.OPENAI_API_KEY;
const client = apiKey ? new OpenAI({ apiKey }) : null;

let count = 0;
setInterval(() => { count = 0; }, 60 * 60 * 1000);
app.use("/api/chat", (req, res, next) => {
  if (++count > 30) {
    return res.status(429).json({ error: "थोड़ी देर बाद आना।" });
  }
  next();
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!client) {
      return res.status(503).json({ error: "AI API key is not configured on the server." });
    }
    const messages = req.body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Please send a message." });
    }
    if (messages.length > 40) {
      return res.status(400).json({ error: "Chat history is too long." });
    }
    const valid = messages.every(m =>
      m &&
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.length > 0 &&
      m.content.length <= 8000
    );
    if (!valid || messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ error: "Invalid chat messages." });
    }

    const result = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are the helper of ClipKamai, an app where users earn 10 paise per fully watched video and can withdraw from Rs 50 by UPI. You cannot change anyone's balance or approve payments. Reply in the language used by the user."
        },
        ...messages
      ],
      max_tokens: 1200
    });

    res.json({ reply: result.choices[0].message.content || "No response received." });
  } catch (error) {
    console.error("AI request failed:", error.message);
    res.status(500).json({ error: "The AI service is temporarily unavailable." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`AI Chat server running on port ${port}`);
});
