import { useState, useRef, useEffect } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Welcome to Sunshine Therapy Clinic! Ask about Speech, OT, or PT services.'}
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}); }, [messages, loading]);

  async function sendMessage(e){
    e?.preventDefault();
    if(!input.trim()) return;
    const userMsg = { role: 'user', content: input.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    setLoading(true);

    try{
      const res = await fetch('/api/chat', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ messages: next })
      });
      const data = await res.json();
      const botMsg = { role: 'assistant', content: data.reply || 'Sorry, no response.' };
      setMessages(prev => [...prev, botMsg]);
    }catch(err){
      setMessages(prev => [...prev, { role:'assistant', content: 'Error contacting API.' }]);
    }finally{
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth:720, margin:'40px auto', padding:20, fontFamily:'Inter, Arial, sans-serif' }}>
      <h1>TheraBot — Demo (Sunshine Therapy Clinic)</h1>
      <p style={{ marginTop:0 }}>Try the chat below. This demo intentionally does not collect PHI.</p>

      <div style={{ border:'1px solid #eee', borderRadius:8, height:420, padding:12, overflowY:'auto', background:'#fff' }}>
        {messages.map((m,i)=>(
          <div key={i} style={{ marginBottom:12 }}>
            <div style={{ fontSize:12, color:'#666' }}>{m.role === 'user' ? 'You' : 'TheraBot'}</div>
            <div style={{ padding:8, borderRadius:6, background: m.role === 'user' ? '#f0f4f8' : '#e6ffef' }}>{m.content}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form onSubmit={sendMessage} style={{ marginTop:12, display:'flex', gap:8 }}>
        <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Type a question (e.g. Do you accept Aetna?)" style={{ flex:1, padding:10, borderRadius:6, border:'1px solid #ddd' }}/>
        <button type="submit" disabled={loading} style={{ padding:'10px 16px', borderRadius:6, background:'#2f855a', color:'#fff', border:'none' }}>{loading ? '...' : 'Send'}</button>
      </form>

      <p style={{ marginTop:14, fontSize:13, color:'#666' }}><strong>Note:</strong> Set the OPENAI_API_KEY environment variable in Vercel before deploying.</p>
    </main>
  );
}
