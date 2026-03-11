/**
 * routes/chatbot.js – Chatbot API Route
 *
 * POST /api/chat   → accepts { message }, returns { reply }
 * GET  /api/history → returns recent query history from DB
 * DELETE /api/history → clears all history
 */

const express = require('express');
const router  = express.Router();
const OpenAI  = require('openai');
const Query   = require('../models/query');

// ── Initialize OpenAI Client ──
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ── System Prompt ──
// This tells the AI how to behave as a healthcare assistant.
const SYSTEM_PROMPT = `You are MediAI, a friendly and knowledgeable AI health assistant.

Your role is to:
- Answer general health and wellness questions clearly and helpfully
- Explain medical terms in simple, everyday language
- Provide lifestyle, nutrition, and preventive health tips
- Help users understand symptoms and when to seek medical care
- Give first-aid guidance for non-emergency situations

Rules you MUST always follow:
1. Always remind users that you are NOT a doctor and cannot diagnose conditions
2. For serious symptoms (chest pain, stroke signs, severe bleeding), ALWAYS direct the user to call emergency services immediately
3. Never prescribe specific medications or dosages
4. Be empathetic, warm, and encouraging
5. Keep responses concise but complete (aim for 100-200 words)
6. Use simple formatting: short paragraphs, bullet points for lists
7. End with a helpful follow-up suggestion when appropriate

You are a helpful supplement to – never a replacement for – professional medical advice.`;

// ─────────────────────────────────────────────
// POST /api/chat
// Body: { message: string, sessionId?: string }
// ─────────────────────────────────────────────
router.post('/chat', async (req, res) => {
  try {
    const { message, sessionId = 'anonymous' } = req.body;

    // Validate input
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    if (message.length > 2000) {
      return res.status(400).json({ error: 'Message too long (max 2000 characters)' });
    }

    let reply;

    // ── Call OpenAI API ──
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',           // Affordable, fast model
          messages: [
            { role: 'system',  content: SYSTEM_PROMPT },
            { role: 'user',    content: message },
          ],
          max_tokens: 400,
          temperature: 0.7,                  // Balanced creativity & accuracy
        });

        reply = completion.choices[0].message.content.trim();

      } catch (openaiError) {
        console.error('OpenAI API error:', openaiError.message);
        // Fall back to local response if API fails
        reply = getLocalFallback(message);
      }
    } else {
      // ── Fallback: Local responses (no API key needed) ──
      console.log('ℹ️  No OpenAI API key set – using local fallback responses');
      reply = getLocalFallback(message);
    }

    // ── Save to Database (if connected) ──
    try {
      await Query.create({ userMessage: message, aiReply: reply, sessionId });
    } catch (dbError) {
      // Database save failure should not break the chat
      console.warn('DB save failed (non-critical):', dbError.message);
    }

    // ── Send Response ──
    res.json({ reply, timestamp: new Date().toISOString() });

  } catch (error) {
    console.error('Chat route error:', error);
    res.status(500).json({ error: 'Internal server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────
// GET /api/history
// Returns the last 20 queries from the database
// ─────────────────────────────────────────────
router.get('/history', async (req, res) => {
  try {
    const queries = await Query.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .select('userMessage aiReply createdAt -_id');

    res.json({ queries });
  } catch (error) {
    res.status(500).json({ error: 'Could not fetch history' });
  }
});

// ─────────────────────────────────────────────
// DELETE /api/history
// Clears all saved queries
// ─────────────────────────────────────────────
router.delete('/history', async (req, res) => {
  try {
    await Query.deleteMany({});
    res.json({ message: 'History cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Could not clear history' });
  }
});

// ─────────────────────────────────────────────
// LOCAL FALLBACK RESPONSES
// Used when no API key is configured.
// ─────────────────────────────────────────────
function getLocalFallback(message) {
  const msg = message.toLowerCase();

  // Emergency detection
  if (/(chest pain|heart attack|stroke|can't breathe|unconscious|seizure|severe bleeding)/i.test(msg)) {
    return '🚨 This sounds like a possible emergency. Please call emergency services (112 or 911) immediately.\n\nDo not wait — emergency medical help is the safest option for these symptoms. Time is critical.\n\nIf you are in a safe location, unlock your door and stay on the phone with the dispatcher.';
  }

  if (/(fever|temperature|hot|chills)/i.test(msg)) {
    return '🌡️ For fever management:\n• Stay well hydrated (water, clear broths)\n• Rest as much as possible\n• Paracetamol or ibuprofen can help reduce fever (follow package instructions)\n• A cool (not cold) damp cloth on the forehead can help\n\n⚠️ See a doctor if: fever exceeds 39.4°C (103°F), lasts more than 3 days, or is accompanied by a stiff neck or severe headache.\n\n*Always consult a healthcare professional for personalized advice.*';
  }

  if (/(cough|cold|runny nose|sneezing)/i.test(msg)) {
    return '🤧 For cold and cough:\n• Rest and stay hydrated\n• Honey in warm water or tea can soothe a sore throat\n• Over-the-counter decongestants may help\n• Steam inhalation can ease congestion\n• Most colds resolve in 7–10 days\n\n⚠️ See a doctor if: you have a high fever, difficulty breathing, or symptoms worsen after day 7.\n\n*This is general information only — not medical advice.*';
  }

  if (/(headache|migraine|head pain)/i.test(msg)) {
    return '🤕 For headaches:\n• Rest in a quiet, dark room\n• Apply a cold or warm compress to your forehead or neck\n• Stay hydrated — dehydration is a common cause\n• Over-the-counter pain relievers (paracetamol/ibuprofen) may help\n• Reduce screen time and manage stress\n\n⚠️ Seek immediate care for: sudden severe headache ("thunderclap"), headache with fever & stiff neck, or headache after head injury.\n\n*Consult your doctor for frequent or severe headaches.*';
  }

  if (/(stomach|belly|abdominal|nausea|vomiting|diarrhea|diarrhoea)/i.test(msg)) {
    return '🤢 For stomach issues:\n• Eat bland foods: rice, toast, bananas, boiled potatoes\n• Stay hydrated with small frequent sips of water or oral rehydration solution\n• Avoid dairy, spicy, and fatty foods temporarily\n• Ginger tea may ease nausea\n• Rest and avoid strenuous activity\n\n⚠️ See a doctor if: pain is severe or persistent, there is blood in stool or vomit, or symptoms last more than 48 hours.\n\n*Not a substitute for professional medical advice.*';
  }

  if (/(blood pressure|hypertension|bp)/i.test(msg)) {
    return '❤️ For healthy blood pressure:\n• Reduce salt intake (aim for <5g/day)\n• Exercise regularly (30 min most days)\n• Maintain a healthy weight\n• Limit alcohol and quit smoking\n• Manage stress through relaxation techniques\n• Eat more fruits, vegetables, and whole grains (DASH diet)\n\nRegularly monitor your blood pressure at home with a validated device.\n\n⚠️ Medication for hypertension must be prescribed by a doctor. Never stop prescribed medication without consulting your doctor.\n\n*Always work with your healthcare provider for blood pressure management.*';
  }

  if (/(diabetes|blood sugar|glucose)/i.test(msg)) {
    return '🩸 General diabetes wellness tips:\n• Monitor blood sugar regularly as advised by your doctor\n• Follow a balanced diet low in refined sugars and processed foods\n• Exercise regularly to improve insulin sensitivity\n• Stay hydrated with water (avoid sugary drinks)\n• Never skip meals\n• Take medications as prescribed\n\n⚠️ Signs of low blood sugar: shaking, sweating, confusion. Treat with 15g fast-acting carbs and recheck after 15 minutes.\n\n*Diabetes management must be supervised by a qualified healthcare professional.*';
  }

  if (/(sleep|insomnia|tired|fatigue)/i.test(msg)) {
    return '😴 For better sleep and energy:\n• Stick to a consistent sleep schedule (same bedtime/wake time)\n• Avoid screens 1 hour before bed\n• Keep your bedroom cool, dark, and quiet\n• Limit caffeine after 2pm\n• Regular physical activity improves sleep quality\n• Practice relaxation: deep breathing or meditation before bed\n\nAdults need 7–9 hours of sleep per night.\n\n*If fatigue persists despite good sleep, see a doctor to rule out underlying conditions.*';
  }

  if (/(diet|nutrition|healthy eating|food|weight)/i.test(msg)) {
    return '🥗 General healthy eating tips:\n• Fill half your plate with vegetables and fruits\n• Choose whole grains over refined carbohydrates\n• Include lean protein: fish, chicken, legumes, tofu\n• Healthy fats: avocado, nuts, olive oil\n• Limit ultra-processed foods, sugary drinks, and excess salt\n• Stay hydrated: aim for 8 glasses of water daily\n• Eat regular meals and avoid skipping breakfast\n\n*For a personalized nutrition plan, consult a registered dietitian.*';
  }

  // Default response
  return `Thank you for your question! 👋\n\nI'm MediAI, your AI health assistant. I'm here to provide general health information and wellness guidance.\n\nTo give you the most helpful response, could you provide a bit more detail about your concern? For example:\n• What specific symptoms are you experiencing?\n• How long have you had this concern?\n• What have you tried so far?\n\n⚠️ Remember: For accurate diagnosis and treatment, always consult a qualified healthcare professional. If this is an emergency, call 112 or 911 immediately.\n\n*I'm here to help with general health information only.*`;
}

module.exports = router;
