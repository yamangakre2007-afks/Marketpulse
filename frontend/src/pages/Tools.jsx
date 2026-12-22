import {useState} from "react";
import {request,useResource,money} from "../services/workspace";
import {useMarket} from "../context/MarketContext";
import {SymbolPicker} from "./Books";

export function Alerts({feed}){
  const [symbol,setSymbol]=useState("RELIANCE");
  const [target,setTarget]=useState("");
  const [direction,setDirection]=useState("above");
  const [pending,setPending]=useState(false);
  const [message,setMessage]=useState("");
  const {data,error,refresh}=feed;

  async function change(path,method,body){
    if(pending) return;
    setPending(true);
    setMessage("");
    try{
      await request("/alerts"+path,method,body);
      if(body) setTarget("");
      await refresh();
    } catch(err){setMessage(err.message);}
    finally{setPending(false);}
  }

  return <div className="desk">
    <form className="desk-card" onSubmit={e=>{e.preventDefault();change("","POST",{symbol,direction,target});}}>
      <h2>New price alert</h2>
      <fieldset className="desk-row mt-4" disabled={pending}>
        <label>Stock<SymbolPicker symbol={symbol} setSymbol={s=>{setSymbol(s);setTarget("");}}/></label>
        <label>Trigger<select value={direction} onChange={e=>setDirection(e.target.value)}>
          <option value="above">At or above</option><option value="below">At or below</option>
        </select></label>
        <label>Target in listing currency<input required type="number" min="0.0001" step="0.0001" value={target} onChange={e=>setTarget(e.target.value)}/></label>
        <button className="primary">Create alert</button>
      </fieldset>
      <p className="hint mt-3">One notification per rule. The server checks delayed quotes about every minute while running. A threshold already met can trigger immediately at the next check.</p>
      {(message||error)&&<p role="alert">{message||error}</p>}
    </form>
    <div className="desk-card">
      <div className="desk-row"><h2>Alert centre</h2><button onClick={refresh}>Refresh</button></div>
      {!data && !error && <p>Checking alerts…</p>}
      {data?.length===0 && <p className="hint mt-4">No saved alerts.</p>}
      {data?.map(a=><div key={a.id} className="desk-row border-t border-slate-500/20 mt-4 pt-4">
        <div className="flex-1"><strong>{a.symbol} {a.direction==="above"?"≥":"≤"} {a.currency} {a.target}</strong>
          <p className={a.fired?"gain":"hint"}>{a.fired ? money(a.price,a.currency)+" · "+new Date(a.fired).toLocaleString():"Monitoring"}</p>
        </div>
        {a.fired&&!a.seen&&<button disabled={pending} onClick={()=>change("/"+a.id,"PATCH")}>Mark read</button>}
        <button disabled={pending} onClick={()=>change("/"+a.id,"DELETE")}>Delete</button>
      </div>)}
    </div>
  </div>;
}

export function Research({stock}){
  const [symbol,setSymbol]=useState(stock.symbol);
  const [prompt,setPrompt]=useState("");
  const [messages,setMessages]=useState([]);
  const [busy,setBusy]=useState(false);
  const {availableStocks}=useMarket();
  const status=useResource("/research/status");
  const quote=availableStocks.find(q=>q.symbol===symbol);
  async function ask(question){
    if(!question.trim()||busy) return;
    setBusy(true);setPrompt("");
    try{
      const history = messages.filter(m => m.ok && m.symbol === symbol).slice(0,3).reverse()
        .map(m=>({question:m.question, answer:m.answer.slice(0,2000)}));
      const {answer}=await request("/research","POST",{symbol,question,history});
      setMessages(old=>[{symbol,question,answer,ok:true},...old].slice(0,12));
    }catch(err){setMessages(old=>[{symbol,question,answer:err.message},...old].slice(0,12));}
    finally{setBusy(false);}
  }
  return <div className="desk mb-5">
    <section className="desk-card">
      <div className="desk-row"><h2>Equity research</h2><SymbolPicker symbol={symbol} setSymbol={setSymbol}/></div>
      {quote ? <div className="desk-metrics">
        {[["Last",money(quote.price,quote.currency)],["Daily change",quote.change.toFixed(2)+"%"],["Low",money(quote.low,quote.currency)],["High",money(quote.high,quote.currency)]].map(([k,v])=><div key={k}><span className="hint">{k}</span><strong>{v}</strong></div>)}
      </div>:<p className="hint mt-3">No current quote. Market figures may be delayed.</p>}
      {!status.data?.configured ? <p className="hint mt-4" role="status">
        {status.error || (status.data ? "AI research is off. The server owner can enable it with AI_MODEL and AI_API_KEY." : "Checking AI configuration…")}
      </p> : <>
      <p className="hint">Your question, quote and up to three previous exchanges on this symbol go to the configured AI provider. Avoid personal details. Responses may be inaccurate.</p>
      <form className="desk-row mt-4" onSubmit={e=>{e.preventDefault();ask(prompt);}}>
        <input className="grow" value={prompt} maxLength={600} onChange={e=>setPrompt(e.target.value)} aria-label="Research question" placeholder="Ask about this stock…" required/>
        <button className="primary" disabled={busy}>Ask AI</button>
        <button type="button" disabled={busy} onClick={()=>ask("Explain the daily move, trading range and gaps in this snapshot.")}>Analyse {symbol}</button>
      </form>
      </>}
      <div aria-live="polite">{busy&&<p>Checking…</p>}
        {messages.map((m,i)=><div key={i} className="mt-4 break-words"><b>{m.symbol} · {m.question}</b><p className="whitespace-pre-wrap mt-2">{m.answer}</p></div>)}
      </div>
    </section>
  </div>;
}

export function News({stock,compact=false}){
  const [symbol,setSymbol]=useState(stock.symbol);
  const {data,error,refresh}=useResource("/news/"+symbol,300000);
  return <div className="desk"><section className="desk-card">
    <div className="desk-row"><h2>Company news</h2><SymbolPicker symbol={symbol} setSymbol={setSymbol}/><button onClick={refresh}>Refresh</button></div>
    <p className="hint mt-3">Google News / Yahoo Finance · Publisher links open in a new tab</p>
    {error&&<p role="alert">{error}</p>}
    {!data&&!error&&<p>Getting headlines…</p>}
    {data?.length===0&&<p>No headlines available for {symbol}.</p>}
    {data?.slice(0,compact?3:10).map((n,i)=><a className="block py-4 border-b border-slate-500/20 hover:underline" key={i} href={n.url} target="_blank" rel="noopener noreferrer">
      <span className="hint block">{n.publisher} {n.date&&new Date(n.date).toLocaleString()}</span>{n.title} ↗
    </a>)}
  </section></div>;
}
