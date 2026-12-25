from collections import deque
from app.core.activity import record
from app.core.database import get_db
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree
from curl_cffi import requests
from app.services.watchlist_service import CATALOG
from app.services.stock_service import INDIAN_STOCKS
import os
import json
import time
from urllib.parse import urlparse
from functools import lru_cache
from threading import Lock
import httpx
import yfinance as yf
from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field, BaseModel
from typing import List
from app.api.browser_session import PATH, browser_request, restore_session
from app.api.portfolio import Instrument
from app.services.stock_service import get_yahoo_symbol, get_stock_data

router = APIRouter(prefix=PATH, tags=["Research"], dependencies=[Depends(browser_request)])


@lru_cache(maxsize=64)
def headlines(symbol, bucket):
    # Only a catalogue name and market are sent to the news provider.
    try:
        name = next(name for (_, code), name in CATALOG.items() if code == symbol)
        region = "IN" if symbol in INDIAN_STOCKS else "US"
        res = requests.get("https://news.google.com/rss/search",
            params={"q": name + " stock", "hl": "en-" + region,
                    "gl": region, "ceid": region + ":en"}, timeout=9)
        res.raise_for_status()
        if len(res.content) > 1500000 or b"<!DOCTYPE" in res.content.upper():
            raise ValueError("Unexpected RSS document")
        articles = []
        for node in ElementTree.fromstring(res.content).findall("./channel/item"):
            url = node.findtext("link", "")
            title = node.findtext("title")
            if not title or urlparse(url).scheme != "https":
                continue
            published = node.findtext("pubDate")
            articles.append(dict(title=title, url=url,
                date=parsedate_to_datetime(published).isoformat() if published else None,
                publisher=node.findtext("source") or "Google News"))
        if articles:
            return sorted(articles, key=lambda a: a["date"] or "", reverse=True)[:10]
    except Exception:
        pass  # A second provider is available for missing or malformed feeds.
    result = []
    for row in yf.Ticker(get_yahoo_symbol(symbol)).news or []:
        item = row.get("content") or row
        url = (item.get("canonicalUrl") or {}).get("url") or item.get("link") or ""
        if urlparse(url).scheme != "https" or not item.get("title"):
            continue
        result.append(dict(title=item["title"], url=url, date=item.get("pubDate"),
                           publisher=(item.get("provider") or {}).get("displayName") or "Yahoo Finance"))
    return result[:10]


@router.get("/news/{symbol}")
def news(symbol: str, user=Depends(restore_session)):
    get_yahoo_symbol(symbol)
    try:
        return headlines(symbol, int(time.time() // 300))
    except Exception as exc:
        raise HTTPException(503, "News feed unavailable. Try again later.") from exc


class Exchange(BaseModel):
    question: str = Field(max_length=600)
    answer: str = Field(max_length=2000)


class Question(Instrument):
    history: List[Exchange] = Field(default_factory=list, max_length=3)
    question: str = Field(min_length=1, max_length=600)



# Bound requests across accounts in this single-worker deployment.
requests_this_hour = deque()
last_call = {}
guard = Lock()


@router.get("/research/status")
def research_status(user=Depends(restore_session)):
    return {"configured": bool(os.getenv("AI_API_KEY") and os.getenv("AI_MODEL"))}


@router.post("/research")
def research(data: Question, user=Depends(restore_session), db=Depends(get_db)):
    key = os.getenv("AI_API_KEY")
    model = os.getenv("AI_MODEL")
    if not key or not model:
        raise HTTPException(503, "AI is off. Configure AI_API_KEY and AI_MODEL on the server.")
    with guard:
        now = time.monotonic()
        if now - last_call.get(user.id, -10) < 5:
            raise HTTPException(429, "Wait five seconds between questions.")
        while requests_this_hour and requests_this_hour[0] <= now - 3600:
            requests_this_hour.popleft()
        if len(requests_this_hour) >= int(os.getenv("AI_HOURLY_LIMIT", "20")):
            raise HTTPException(429, "Hourly research limit reached. Try again later.")
        requests_this_hour.append(now)
        last_call[user.id] = now
    try:
        quote = get_stock_data(data.symbol)
    except HTTPException:
        quote = {"symbol": data.symbol, "status": "No quote available"}
    try:
        res = httpx.post(os.getenv("AI_CHAT_URL", "https://api.openai.com/v1/chat/completions"),
                         headers={"Authorization": "Bearer " + key}, timeout=15,
                         json={"model": model, "messages": [
                             {"role": "system", "content": "Explain equities for education in plain text under 150 words. No investment recommendations, price predictions or trade instructions. Use only supplied market figures. State date, delay and missing facts. Never invent prices or sources."},
                             {"role": "user", "content": json.dumps({"market": quote, "history":[x.model_dump() for x in data.history], "question": data.question})}]})
        res.raise_for_status()
        answer = res.json()["choices"][0]["message"]["content"].strip()
        if not answer:
            raise ValueError()
    except Exception as exc:
        record(db, "failed", user.id)
        db.commit()
        raise HTTPException(502, "AI provider unavailable. Check server configuration or quota.") from exc

    record(db, "answer", user.id)
    db.commit()
    return {"answer": answer}
