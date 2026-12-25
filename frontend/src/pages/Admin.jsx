import { useState } from "react";
import { Users, ListChecks, ArrowLeftRight, Sparkles, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { request, useResource } from "../services/workspace";
import "./Admin.css";

const stamp = value => value ? new Date(value).toLocaleString("en-IN", {
  day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"
}) : "Not recorded";

function Metrics({data}) {
  const {stats:s, days, changes} = data;
  const sum = key => days.reduce((total,d)=>total+d[key],0);
  const max = Math.max(1,...days.flatMap(d=>[d.logins,d.joined]));
  const cards = [
    [Users,"Accounts",s.accounts,s.enabled+" enabled"],
    [ListChecks,"Watchlists",s.lists,s.alerts+" price alerts"],
    [ArrowLeftRight,"Trades",s.trades,"Portfolio and paper"],
    [Sparkles,"AI replies",sum("answers"),sum("failures")+" provider errors · 7d"],
  ];
  return <>
    <div className="ad-cards">
      {cards.map(([Icon,label,value,hint])=><article key={label}>
        <div className="ad-row">{label}<Icon size={17} color="var(--accent)"/></div>
        <strong>{value.toLocaleString()}</strong><small>{hint}</small>
      </article>)}
    </div>
    <div className="ad-split">
      <article>
        <div className="ad-row"><h2>Account activity</h2><small>7 days · UTC</small></div>
        <div className="ad-key"><span>● {sum("logins")} sign-ins</span><span>● {sum("joined")} registrations</span></div>
        <div className="ad-chart">
          {days.map(d=><div key={d.day} title={d.day+" · "+d.visitors+" distinct accounts signed in"}>
            <div className="ad-bars">{["logins","joined"].map(k=>
              <div key={k} style={{height:Math.max(2,d[k]*85/max)+"%"}}><span>{d[k]}</span></div>)}</div>
            <small>{new Date(d.day+"T00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"})}</small>
          </div>)}
        </div>
      </article>
      <article><h2>Platform details</h2>
        {[["Database size",(s.bytes/1048576).toFixed(1)+" MB"],["Stock records",s.stocks],
          ["Disabled accounts",s.accounts-s.enabled],["AI provider",data.configured?"Configured":"Not set up"]].map(([label,v])=>
          <div className="ad-row ad-line" key={label}><small>{label}</small>{v}</div>)}
      </article>
    </div>
    <small>Sign-ins and AI counts begin at installation. AI counts exclude blocked requests.</small>
    {changes.length>0 && <details><summary>Recent access changes</summary>
      {changes.map(c=><p key={c.id}>{stamp(c.occurred)} · Admin #{c.actor} {c.kind} account #{c.target}</p>)}
    </details>}
  </>;
}

export default function Admin({owner}) {
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(1);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const overview=useResource("/admin/overview");
  const directory=useResource("/admin/users?page="+page+"&q="+encodeURIComponent(query));
  const refresh=()=>Promise.all([overview.refresh(),directory.refresh()]);
  async function change(u) {
    const action=u.is_active?"Deactivate":"Activate";
    if(!window.confirm(action+" "+u.email+"? "+(u.is_active?"This will end access on all devices. Their data will be kept.":"They can sign in again."))) return;
    setBusy(true);
    try {
      await request("/admin/users/"+u.id,"PATCH",{active:!u.is_active});
      setNotice("Account #"+u.id+" "+action.toLowerCase()+"d.");
      await refresh();
    } catch(e) { setNotice(e.message); }
    finally { setBusy(false); }
  }
  const error=overview.error || directory.error;
  const rows=directory.data;
  return <section className="mp-admin">
    <div className="ad-row"><div><div className="ad-tag"><ShieldCheck size={15}/> ADMIN ONLY</div>
      <h1>Platform overview</h1></div>
      <button onClick={refresh} disabled={busy}><RefreshCw size={14}/> Refresh</button></div>
    {error ? <article role="alert">{error}</article> : <>
      {overview.data ? <Metrics data={overview.data}/> : <p>Loading platform data…</p>}
      <article>
        <div className="ad-row"><h2>User accounts {rows && <small>({rows.total})</small>}</h2>
          <label><Search size={16}/><input type="search" aria-label="Search accounts" maxLength={100} placeholder="Search name or email" value={query}
            onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label></div>
        <p role="status">{notice}</p>
        {!rows ? <p>Loading accounts…</p> : <>
          {!rows.users.length && <p>No matching accounts.</p>}
          {rows.users.map(u=><div className="ad-user" key={u.id}>
            <div><b>{u.full_name}</b> <small>#{u.id}</small><small style={{display:"block"}}>{u.email}</small></div>
            <div><small>Joined {stamp(u.created_at)}</small><br/><small>Last login · {stamp(u.last_login)}</small></div>
            <span className={u.is_active?"ad-on":"ad-off"}>{u.is_active?"Active":"Disabled"}</span>
            {u.id===owner.id ? <small>Administrator</small> :
              <button disabled={busy} onClick={()=>change(u)}>{u.is_active?"Deactivate":"Activate"}</button>}
          </div>)}
          {rows.total>10 && <div className="ad-row">
            <button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
            Page {page} of {Math.ceil(rows.total/10)}
            <button disabled={page*10>=rows.total} onClick={()=>setPage(page+1)}>Next</button></div>}
        </>}
      </article>
    </>}
  </section>;
}
