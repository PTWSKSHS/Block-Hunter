# 題目建構小工具（各科題庫檔共用）
from fractions import Fraction as F

def C(q, opts, ans, ex, d=1):  return dict(type='choice', question=q, options=opts, answer=ans, explain=ex, difficulty=d)
def TF(q, ans, ex, d=1):        return dict(type='truefalse', question=q, answer=ans, explain=ex, difficulty=d)
def FL(q, ans, ex, d=1):        return dict(type='fill', question=q, answer=ans, explain=ex, difficulty=d)
def OR(q, items, ex, d=2):      return dict(type='order', question=q, items=items, explain=ex, difficulty=d)
def MA(q, pairs, ex, d=2):      return dict(type='match', question=q, pairs=pairs, explain=ex, difficulty=d)

def n(x):
    """數字 → 字串：去掉多餘的 0（例：12.50 → 12.5、3.0 → 3）"""
    x = round(float(x), 6)
    return str(int(x)) if x == int(x) else ('%.6f' % x).rstrip('0').rstrip('.')

def fr(x):
    """分數 → 字串（帶分數用「又」）"""
    x = F(x)
    if x.denominator == 1: return str(x.numerator)
    if x > 1:
        w = x.numerator // x.denominator
        r = x - w
        return f'{w}又{r.numerator}/{r.denominator}'
    return f'{x.numerator}/{x.denominator}'

PI = F(314, 100)
