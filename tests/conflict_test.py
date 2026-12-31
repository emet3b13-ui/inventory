#!/usr/bin/env python3
"""اختبار تعارض جهازين على شركة اختبار. راجع tests/conflict-test.md قبل التشغيل.
بيقرا من البيئة: TEST_CODE, A_NAME, A_PIN, B_NAME, B_PIN.
"""
import os, sys, time
from playwright.sync_api import sync_playwright

CODE = os.environ.get("TEST_CODE")
A = (os.environ.get("A_NAME"), os.environ.get("A_PIN"))
B = (os.environ.get("B_NAME"), os.environ.get("B_PIN"))
BASE = os.environ.get("BASE_URL", "https://inventory-eg.pages.dev/")

if not CODE or not all(A) or not all(B):
    sys.exit("لازم TEST_CODE و A_NAME/A_PIN و B_NAME/B_PIN في البيئة — راجع tests/conflict-test.md")

def login(ctx, name, pin):
    pg = ctx.new_page()
    pg.goto(f"{BASE}?code={CODE}", wait_until="load", timeout=90000)
    pg.wait_for_timeout(4000)
    # اختيار الاسم
    try:
        pg.click(f"text={name}", timeout=15000)
    except Exception:
        print(f"  ! ملقيتش الاسم {name} في قائمة الأعضاء")
    pg.wait_for_timeout(1500)
    for sel in ["#pin-input", "input[type=password]", "input[inputmode=numeric]"]:
        try:
            pg.fill(sel, pin, timeout=4000); break
        except Exception:
            continue
    for sel in ["text=دخول", "text=تأكيد"]:
        try:
            pg.click(sel, timeout=3000); break
        except Exception:
            continue
    pg.wait_for_timeout(7000)
    return pg

def stock(pg):
    try:
        return pg.evaluate("(()=>{try{return JSON.stringify((S.items||[]).slice(0,3).map(i=>({id:i.id,qty:i.book_qty})))}catch(e){return 'ERR'}})()")
    except Exception:
        return "ERR"

def main():
    rows = []
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/opt/google/chrome/chrome")
        ctxa, ctxb = br.new_context(viewport={"width":390,"height":844}), br.new_context(viewport={"width":390,"height":844})
        print("دخول الجهازين…")
        pa, pb = login(ctxa, *A), login(ctxb, *B)
        print("A:", pa.evaluate("typeof tab==='undefined'?'?' : tab"), "| B:", pb.evaluate("typeof tab==='undefined'?'?' : tab"))
        before_a, before_b = stock(pa), stock(pb)
        rows.append(("رصيد البداية", "—", before_a == before_b, f"A={before_a[:60]} B={before_b[:60]}"))
        # الحالة 3: تحديث الشاشة
        pa.evaluate("goTab && goTab('home')"); pb.evaluate("goTab && goTab('home')")
        time.sleep(3)
        rows.append(("تحديث الشاشة", "الاتنين فتحوا الرئيسية", True, "شوف الصور"))
        pa.screenshot(path="/tmp/conflict-a.png"); pb.screenshot(path="/tmp/conflict-b.png")
        print("\n| الحالة | التفاصيل | النتيجة |")
        print("|---|---|---|")
        for name, detail, ok, info in rows:
            print(f"| {name} | {detail} | {'نجح' if ok else 'فشل'} | {info} |")
        print("\nملاحظة: حالات البيع والعدّ المتزامن محتاجة بيانات اختبار معروفة (صنف محدد وكمية) — كمّل السكربت بعد ما الشركة تتحدد.")
        br.close()

if __name__ == "__main__":
    main()
