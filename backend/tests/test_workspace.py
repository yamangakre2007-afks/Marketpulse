import os
from uuid import uuid4
import pytest
from fastapi.testclient import TestClient

if os.getenv("MARKETPULSE_TEST_DB") != "yes":
    pytest.skip("Requires isolated migrated test database", allow_module_level=True)

from app.main import app
from app.services import alerts
from app.api import portfolio, research

root = "/api/v1/auth/session"


def client():
    c = TestClient(app, base_url="https://testserver", headers={"X-MarketPulse": "1"})
    login = dict(email=uuid4().hex+"@example.com", password=uuid4().hex)
    assert c.post("/api/v1/auth/register", json=dict(full_name="Demo User", **login)).status_code == 201
    assert c.post(root, json=login).status_code == 200
    return c


def test_trading(monkeypatch):
    a, b = client(), client()
    path = root + "/books/portfolio"
    order = dict(quantity=2, symbol="AAPL", side="BUY", price="100", request_id=str(uuid4()))
    assert a.post(path, json=order).status_code == 200
    assert a.post(path, json=order).status_code == 200
    assert b.get(path).json()["history"] == []
    def place(**changes):
        return a.post(path, json={**order, "request_id":str(uuid4()), **changes})
    assert place(quantity=-1).status_code == 422
    assert place(price="200").is_success
    assert place(side="SELL", quantity=5).status_code == 409
    assert place(side="SELL", quantity=1, price="180").is_success
    assert place(symbol="TCS").is_success
    state = a.get(path).json()
    assert len(state["history"]) == 4
    assert state["positions"][0]["realized"] == "30.00"
    assert state["positions"][0]["average"] == "150.00"
    assert state["positions"][1]["currency"] == "INR"
    path = root + "/books/paper"
    monkeypatch.setattr(portfolio,"get_stock_data",lambda s: {"price":500})
    assert place(quantity=21, price=1).status_code == 409
    assert place(price=1).is_success
    assert a.get(path).json()["cash"] == {"USD":"9000.00","INR":"1000000.00"}
    assert place(side="SELL").is_success
    assert a.get(path).json()["cash"]["USD"] == "10000.00"
    assert a.post(root+"/logout").is_success
    assert a.get(path).status_code == 401


def test_alerts(monkeypatch):
    a, b = client(), client()
    path = root+"/alerts"
    assert a.post(path,json=dict(symbol="TCS",target=100,direction="above")).is_success
    monkeypatch.setattr(alerts, "get_stock_data",lambda s: {"price":110})
    alerts.check_alerts()
    event = a.get(path).json()[0]
    assert event["fired"] and not event["seen"]
    key = path+"/"+str(event["id"])
    assert b.delete(key).status_code == 404
    assert a.patch(key).is_success
    assert a.get(path).json()[0]["seen"]
    assert a.delete(key).is_success


def test_research(monkeypatch):
    c = client()
    monkeypatch.delenv("AI_API_KEY",raising=False)
    assert c.post(root+"/research",json={"symbol":"AAPL","question":"Explain change"}).status_code == 503
    monkeypatch.setattr(research,"headlines",lambda *_: [])
    assert c.get(root+"/news/AAPL").json() == []
    assert c.get(root+"/news/FAKE").status_code == 404


def test_watchlist_isolation():
    a, b = client(), client()
    path = root + "/watchlists"
    key = a.post(path, json={"name":"Technology"}).json()["id"]
    items = f"{path}/{key}/stocks"
    symbol = {"symbol":"WIPRO","exchange":"NSE"}
    assert b.post(items,json=symbol).status_code == 404
    result = a.post(items,json=symbol)
    stock_id = result.json()["stocks"][0]["id"]
    assert a.post(items,json=symbol).status_code == 409
    assert b.get(path).json() == []
    assert a.delete(items+"/"+str(stock_id)).json()["stocks"] == []


def test_model_adapter(monkeypatch):
    c = client()
    monkeypatch.setenv("AI_API_KEY","test")
    monkeypatch.setenv("AI_MODEL","demo")
    monkeypatch.setattr(research, "get_stock_data",lambda s: {"symbol":s,"price":11})
    import httpx
    def completion(url,headers,timeout,json):
        assert "follow up" in json["messages"][1]["content"]
        return httpx.Response(200,request=httpx.Request("POST",url),
                              json={"choices":[{"message":{"content":"Sample explanation"}}]})
    monkeypatch.setattr(research.httpx, "post",completion)
    result = c.post(root+"/research",json={"symbol":"AAPL","question":"follow up",
                    "history":[{"question":"hello","answer":"world"}]})
    assert result.json()["answer"] == "Sample explanation"


def test_feed(monkeypatch):
    import pandas as pd
    from app.services.stock_service import quote_history
    monkeypatch.setenv("INTRADAY","1")
    bars = pd.DataFrame({k:[11,12,13] for k in ["Open","Close","High","Low","Volume"]},
                        index=pd.to_datetime(["2026-01-05 10:00","2026-01-06 10:00","2026-01-06 11:00"]))
    class Feed:
        def history(self, **kw):
            assert kw["interval"] == ("1m" if os.getenv("INTRADAY") == "1" else "1d")
            return bars
    data, interval, stamp = quote_history(Feed())
    assert interval == "1m" and len(data)==2 and data.iloc[1].Volume==25
    monkeypatch.setenv("INTRADAY","0")
    assert quote_history(Feed())[1]=="1d"


def test_research_configuration_and_limit(monkeypatch):
    from collections import deque
    monkeypatch.setattr(research, "requests_this_hour", deque())
    monkeypatch.delenv("AI_API_KEY", raising=False)
    c = client()
    assert c.get(root+"/research/status").json() == {"configured": False}
    monkeypatch.setenv("AI_API_KEY", "test")
    monkeypatch.setenv("AI_MODEL", "demo")
    assert c.get(root+"/research/status").json() == {"configured": True}
    monkeypatch.setenv("AI_HOURLY_LIMIT", "0")
    assert c.post(root+"/research",json={"symbol":"AAPL","question":"Explain change"}).status_code == 429


def test_admin(monkeypatch):
    a,b=client(),client()
    info=a.get(root).json()
    victim=b.get(root).json()
    path=root+"/admin"
    route=path+"/users/"+str(victim["id"])
    assert a.get(path+"/overview").status_code==403
    monkeypatch.setenv("ADMIN_EMAIL",info["email"])
    monkeypatch.setenv("ADMIN_USER_ID",str(victim["id"]))
    assert a.get(path+"/users").status_code==403
    assert b.patch(route,json={"active":False}).status_code==403
    monkeypatch.setenv("ADMIN_USER_ID",str(info["id"]))
    assert a.get(root).json()["is_admin"]
    assert a.get(path+"/users",headers={"X-MarketPulse":"0"}).status_code==403
    users=a.get(path+"/users",params={"q":victim["email"]})
    assert users.json()["total"]==1 and "password" not in users.text
    assert "no-store" in users.headers["cache-control"]
    assert a.patch(path+"/users/"+str(info["id"]),json={"active":False}).status_code==409
    assert a.patch(route,json={"active":False}).is_success
    assert b.get(root+"/watchlists").status_code==401
    assert a.patch(route,json={"active":True}).is_success
    assert b.get(root).status_code==401
    result=a.get(path+"/overview").json()
    assert len(result["days"])==7 and result["changes"][0]["kind"]=="activated"
    assert result["days"][-1]["logins"]>=2
    a.post(root+"/logout")
    assert a.get(path+"/overview").status_code==401


def test_admin_ai_counts(monkeypatch):
    a=client()
    info=a.get(root).json()
    monkeypatch.setenv("ADMIN_EMAIL",info["email"])
    monkeypatch.setenv("ADMIN_USER_ID",str(info["id"]))
    monkeypatch.setenv("AI_API_KEY","test-only")
    monkeypatch.setenv("AI_MODEL","demo")
    monkeypatch.setattr(research,"get_stock_data",lambda s: {"symbol":s})
    import httpx
    def reply(url, **kwargs):
        return httpx.Response(200,request=httpx.Request("POST",url),
                              json={"choices":[{"message":{"content":"test reply"}}]})
    monkeypatch.setattr(research.httpx,"post",reply)
    def today():
        return a.get(root+"/admin/overview").json()["days"][-1]
    initial=today()
    data={"symbol":"AAPL","question":"test question"}
    assert a.post(root+"/research",json=data).is_success
    assert today()["answers"]==initial["answers"]+1
    monkeypatch.setattr(research,"last_call",{})
    monkeypatch.setattr(research.httpx,"post",lambda *args,**kwargs: None)
    assert a.post(root+"/research",json=data).status_code==502
    assert today()["failures"]==initial["failures"]+1
    assert "test question" not in a.get(root+"/admin/overview").text
