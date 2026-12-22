import { useRef, useState } from "react";
import { useMarket } from "../context/MarketContext";
import { stocks } from "../data/marketData";
import { request, useResource } from "../services/workspace";

import {money} from "../services/workspace";
const date = value => new Date(value).toLocaleString();
const tone = n => n > 0 ? "gain" : n < 0 ? "loss" : "";

export function SymbolPicker({symbol, setSymbol}) {
  return <select aria-label="Stock" value={symbol} onChange={e => setSymbol(e.target.value)}>
    {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} · {s.exchange}</option>)}
  </select>;
}

function exportCsv(rows, book) {
  const columns = ["date","symbol","currency","side","quantity","price","realized"];
  const text = [columns.join(","), ...rows.map(row => columns.map(col => row[col]).join(","))].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type:"text/csv;charset=utf-8" }));
  a.download = "MarketPulse-" + book + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Ticket({book, refresh}) {
  const [symbol, setSymbol] = useState("RELIANCE");
  const [side, setSide] = useState("BUY");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const retry = useRef({});
  const { availableStocks } = useMarket();
  const quote = availableStocks.find(s => s.symbol === symbol);
  const currency = stocks.find(s => s.symbol === symbol).exchange === "NSE" ? "INR" : "USD";
  const paper = book === "paper";
  async function submit(e) {
    e.preventDefault();
    if (pending) return;
    const order = {symbol, side, quantity:Number(quantity)};
    if (!paper) order.price = price;
    const signature = JSON.stringify(order);
    if (retry.current.signature !== signature) retry.current = {signature, id:crypto.randomUUID()};
    setPending(true);
    setFeedback("");
    try {
      await request("/books/" + book, "POST", {...order, request_id:retry.current.id});
      retry.current = {};
      setFeedback(side + " recorded for " + symbol);
      setQuantity("1");
      setPrice("");
      await refresh();
    } catch (err) {
      setFeedback(err.message);
    } finally { setPending(false); }
  }
  return <form onSubmit={submit} className="desk-card">
    <h2>{paper ? "Simulate a trade" : "Record a transaction"}</h2>
    <fieldset disabled={pending} className="desk-row mt-4">
      <label>Stock<SymbolPicker symbol={symbol} setSymbol={s => {setSymbol(s);setPrice("");}} /></label>
      <label>Side<select value={side} onChange={e=>setSide(e.target.value)}><option>BUY</option><option>SELL</option></select></label>
      <label>Shares<input type="number" min="1" max="1000000" value={quantity} onChange={e=>setQuantity(e.target.value)} required /></label>
      {!paper && <label>Price per share · {currency}<input placeholder="0.00" type="number" min="0.0001" step="0.0001" required value={price} onChange={e=>setPrice(e.target.value)} /></label>}
      <button className="primary">{pending ? "Saving…" : (paper ? "Simulate " : "Record ") + side.toLowerCase()}</button>
    </fieldset>
    <p className="hint mt-3">{paper ? "Virtual cash only. Simulated fills use the latest available server quote, including outside trading hours." : "Enter your own execution price. Entries are permanent and recorded in submission order."} No broker orders are sent.</p>
    <p className="hint mt-1">Reference quote · {money(quote?.price,currency)} {quote?.tradingDate} · May be delayed</p>
    <p role="status" className="mt-2">{feedback}</p>
  </form>;
}

function Summary({data, unit, compact}) {
  const {availableStocks} = useMarket();
  const all = data.positions.filter(p=>p.currency === unit);
  const holdings = all.filter(p=>p.quantity).map(p=>{
    const quote = availableStocks.find(s=>s.symbol === p.symbol);
    const value = quote ? p.quantity * quote.price : null;
    return {...p,value,price:quote?.price, gain:value == null ? null : value - Number(p.cost)};
  });
  const sum = key => holdings.reduce((n,p)=>n+Number(p[key]),0);
  const total = holdings.some(p=>p.value == null) ? null : sum("value");
  const realized = all.reduce((n,p)=>n+Number(p.realized),0);
  const cash = data.cash && Number(data.cash[unit]);
  const fmt = n=>money(n,unit);
  const metrics = [["Market value", total],["Cost basis",sum("cost")],["Unrealised",total == null ? null : total-sum("cost")],["Realised",realized]];
  if (data.cash) metrics.unshift(["Virtual cash",cash],["Equity",total == null ? null : total+cash]);
  if (compact) return <div className="mt-3"><span className="hint">{unit} · {holdings.length} positions</span>
    <h2>{fmt(total)}</h2><p className={tone(metrics[2][1])}>Open P&amp;L {fmt(metrics[2][1])}</p></div>;
  return <section className="desk-card">
    <h2>{unit} · {holdings.length} open positions</h2>
    <div className="desk-metrics">{metrics.map(([label,value])=><div key={label}><span className="hint">{label}</span>
      <strong className={["Realised","Unrealised"].includes(label) ? tone(value) : ""}>{fmt(value)}</strong></div>)}</div>
    {total == null && <p role="status">Waiting for missing quotes. Full valuation and allocation are unavailable.</p>}
    {!!holdings.length && <div className="overflow-x-auto"><table>
      <thead><tr>{["Stock","Shares","Average","Quote","Value","Open P&L","Allocation"].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{holdings.map(p=><tr key={p.symbol}>
        <td>{p.symbol}</td><td>{p.quantity}</td><td>{fmt(p.average)}</td><td>{fmt(p.price)}</td>
        <td>{fmt(p.value)}</td><td className={tone(p.gain)}>{fmt(p.gain)}</td>
        <td>{total ? <><meter aria-label={p.symbol+" allocation"} min="0" max={total} value={p.value}/> {(100*p.value/total).toFixed(1)}%</> : "—"}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}

export default function Books({book="portfolio", compact=false, report=false, open}) {
  const {data,error,refresh} = useResource("/books/" + book);
  const {lastUpdated, error:feedError} = useMarket();
  const title = book === "paper" ? "Paper trading" : "Portfolio";
  return <div className="desk">
    <div className={compact ? "desk-card" : "desk-head"}>
      <h2>{title}{report && " report"}</h2>
      {error && <p role="alert">{error} <button onClick={refresh}>Retry</button></p>}
      {!data && !error && <p role="status">Loading account…</p>}
      {compact && data && (data.positions.length ? ["INR","USD"].map(unit=><Summary key={unit} unit={unit} data={data} compact/>) : <p className="hint mt-3">Record your first purchase to track holdings.</p>)}
      {compact && <button className="mt-3" onClick={open}>Open portfolio →</button>}
      {!compact && <p className="hint">Weighted average cost · Prices may be delayed · {lastUpdated ? "Fetched "+date(lastUpdated) : "Waiting for quotes"} {feedError && " · Feed unavailable"}</p>}
    </div>
    {data && !compact && <>
      {!report && <Ticket book={book} refresh={refresh}/>}
      {["INR","USD"].map(unit=><Summary key={unit} unit={unit} data={data}/>)}
      <section className="desk-card">
        <div className="desk-row"><h2>Transaction history</h2>
          <button disabled={!data.history.length} onClick={()=>exportCsv(data.history,book)}>Export CSV</button>
          {report && <button className="primary" onClick={()=>window.print()}>Print / Save PDF</button>}
        </div>
        {!data.history.length ? <p className="hint mt-4">No transactions yet.</p> :
          <div className="overflow-x-auto"><table><thead><tr>{["Recorded","Stock","Side","Shares","Price","Realised"].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>{data.history.map(t=><tr key={t.id}><td>{date(t.date)}</td><td>{t.symbol}</td>
            <td className={t.side==="BUY"?"gain":"loss"}>{t.side}</td><td>{t.quantity}</td>
            <td>{t.currency} {t.price}</td><td>{money(t.realized,t.currency)}</td></tr>)}</tbody></table></div>}
        <p className="hint mt-4">Excludes fees, tax, dividends, FX and corporate actions. Allocation uses invested market value within each currency.</p>
      </section>
    </>}
  </div>;
}

export function Reports(){
  const [book,setBook] = useState("portfolio");
  return <div className="desk"><div className="desk-row no-print">
    {["portfolio","paper"].map(b=><button key={b} className={book===b?"primary":""} onClick={()=>setBook(b)}>{b==="paper"?"Paper trading":"Portfolio"}</button>)}
  </div><Books key={book} book={book} report/></div>;
}
