"""Replay ordered events. Never combine currencies or paper and manual books."""
from decimal import Decimal, ROUND_HALF_UP

START = {"INR": Decimal("1000000"), "USD": Decimal("10000")}


def money(value):
    return str(value.quantize(Decimal(".01"), rounding=ROUND_HALF_UP))


def replay(rows, currency):
    cash = START.copy()
    positions, history = {}, []
    for trade in rows:
        symbol = trade.symbol
        unit = currency(symbol)
        qty, cost, realized = positions.get(symbol, (0, Decimal(0), Decimal(0)))
        amount = trade.price * trade.quantity
        profit = Decimal(0)
        if trade.side == "BUY":
            if trade.book == "paper" and amount > cash[unit]:
                raise ValueError("Insufficient virtual cash")
            cash[unit] -= amount
            qty += trade.quantity
            cost += amount
        else:
            if trade.quantity > qty:
                raise ValueError("Cannot sell more shares than you hold")
            basis = cost if qty == trade.quantity else cost * trade.quantity / qty
            profit = amount - basis
            realized += profit
            qty -= trade.quantity
            cost -= basis
            cash[unit] += amount
        positions[symbol] = qty, cost, realized
        history.append(dict(id=trade.id, date=trade.created, symbol=symbol, currency=unit,
                            side=trade.side, quantity=trade.quantity, price=str(trade.price),
                            realized=money(profit)))
    return dict(cash={unit: money(value) for unit, value in cash.items()},
                positions=[dict(symbol=s, currency=currency(s), quantity=q, cost=money(c),
                                average=money(c / q) if q else None, realized=money(r))
                           for s, (q, c, r) in positions.items()], history=history[::-1])
