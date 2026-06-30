import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Load environment configurations
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Define directory paths for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Enable middleware
app.use(cors());
app.use(express.json());

// Language code-to-name mapping
const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  ja: 'Japanese',
  zh: 'Chinese',
  ar: 'Arabic'
};

// POST translation endpoint
app.post('/api/translate', async (req, res) => {
  const { q, source, target } = req.body;

  if (!q || !source || !target) {
    return res.status(400).json({ error: 'Missing required parameters: q, source, target' });
  }

  const sourceLanguage = LANGUAGE_NAMES[source] || source;
  const targetLanguage = LANGUAGE_NAMES[target] || target;

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('GROQ_API_KEY environment variable is not defined.');
    return res.status(500).json({ error: 'Translation service is temporarily misconfigured. Missing API key.' });
  }

  // Attempt translating using Llama 3.3 70B, with a fallback to Llama 3 8B
  const models = ['llama-3.3-70b-versatile', 'llama3-8b-8192'];
  let translationSuccess = false;
  let translatedText = '';
  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Attempting translation using Groq model: ${model}`);
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: 'system',
              content: 'You are a professional, accurate translator. You translate text directly and faithfully. Return ONLY the translated text. Do not include formatting wrappers, notes, quotes, or conversational explanations.'
            },
            {
              role: 'user',
              content: `Translate the following text from ${sourceLanguage} to ${targetLanguage}. Return only the translated text.`
            },
            {
              role: 'user',
              content: q
            }
          ],
          temperature: 0.1,
          max_tokens: 1024
        })
      });

      if (!response.ok) {
        const errDetails = await response.text();
        throw new Error(`Groq API responded with status ${response.status}: ${errDetails}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) {
        translatedText = content.trim();
        // Post-process to remove surrounding quotes if LLM added them
        if (translatedText.startsWith('"') && translatedText.endsWith('"')) {
          translatedText = translatedText.slice(1, -1);
        } else if (translatedText.startsWith("'") && translatedText.endsWith("'")) {
          translatedText = translatedText.slice(1, -1);
        }
        translationSuccess = true;
        break; // break out of the model retry loop
      }
      throw new Error('Empty response from Groq API');
    } catch (err) {
      console.warn(`Model ${model} failed:`, err);
      lastError = err;
    }
  }

  if (translationSuccess) {
    return res.json({ translatedText });
  } else {
    console.error('All Groq models failed. Last error:', lastError);
    return res.status(502).json({ error: 'Translation service is temporarily unavailable. Please try again later.' });
  }
});

// Serve frontend build in production
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.use((req, res) => {
  const indexHtmlPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    res.sendFile(indexHtmlPath);
  } else {
    res.status(404).send('Vite build static files not found. Please run npm run build first.');
  }
});

// Start listening
app.listen(PORT, () => {
  console.log(`Backend Server is listening on http://localhost:${PORT}`);
});
