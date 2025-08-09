export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { messages } = req.body || {};
    if (!messages) return res.status(400).json({ error: 'Missing messages' });

    const systemPrompt = `You are TheraBot, a friendly assistant for Sunshine Therapy Clinic.
Services: Speech Therapy (kids & adults), Occupational Therapy, Physical Therapy.
Location: 123 Main Street, Eagle Mountain, Utah.
Hours: Mon–Fri 8am–6pm.
Insurance: BlueCross, Aetna, Cigna.
DO NOT request personal medical info (PHI) such as precise diagnoses, DOB, or SSNs. If the user wants to book, ask for name/email/phone and say the clinic will contact them.`;

    const payload = {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        // include last conversation messages from client
        ...(Array.isArray(messages) ? messages.slice(-6) : [])
      ],
      max_tokens: 300
    };

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      const text = await r.text();
      console.error('OpenAI error', text);
      return res.status(500).json({ error: 'OpenAI error' });
    }

    const data = await r.json();
    const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || 'Sorry, I could not formulate a response.';
    return res.status(200).json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
