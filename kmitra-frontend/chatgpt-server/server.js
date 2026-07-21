const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = 'AIzaSyAJkWKpwhduZ8vYkJVqWROrn4kaFmPc-1Q';

app.post('/gemini', async (req, res) => {
  const userMessage = req.body.message;

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: userMessage }],
            role: 'user'
          }
        ]
      }
    );

    const reply = response.data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response.';
    res.json({ reply });

  } catch (error) {
    console.error('Gemini Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to connect to Gemini API.' });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Gemini chatbot server running at http://localhost:${PORT}`);
});
