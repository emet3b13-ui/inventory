# رجوع V569 — منع كتابة طابور فاضي فوق طابور مش متحمّل

**المشكلة المقيسة:** وقت إقلاع التطبيق، كود الطابور كان بيحفظ مصفوفة فاضية على مفتاح الشركة قبل ما يحمّله، فبيمسح فواتير الأوفلاين (الفاتورة كانت بتضيع لو الصفحة اتعملها reload قبل رجوع النت). الشاهد من المتصفح:
`2 @ at offSave (app-modules-v427.js:811:42)`

## 1) `app-modules-v427.js`
- اتضاف متغير `offLoadedKey`.
- `offLoad()` بقى بيسجّل المفتاح اللي اتحمّل: `offLoadedKey = offKey();`
- `offSave()` بقى بيمنع الكتابة الفاضية على مفتاح مش متحمّل:
```js
function offSave(){
  var k = offKey();
  try { if (offLoadedKey !== k && !offQ.length) { var raw = localStorage.getItem(k); if (raw && raw !== "[]") return; } } catch(e){}
  try { localStorage.setItem(offKey(), JSON.stringify(offQ)); } catch(e){}
}
```

## 2) `app-core-v459.js` (طابور العدّ — نفس النمط)
- اتضاف `queueLoadedKeyS`.
- `loadQueue()` بقى بيسجّل `queueLoadedKeyS=queueKey()`.
- `saveQueue()` بقى بيمنع الكتابة الفاضية على مفتاح مش متحمّل (نفس المنطق).

## الرجوع
1. `git revert <commit-V569>` (بيرجّع الملفين + index.html + sw.js + version.json).
2. أو يدويًا: شيل `offLoadedKey`/`queueLoadedKeyS` وحراسة الحفظ من الملفين، وارجع `?v=` لـ569 السابق.
3. ارجع `version.json` و`meta inventory-version` لـV568.

**أثر الرجوع:** الفواتير الأوفلاين والعدّات بترجع قابلة للضياع لو الصفحة اتعملها reload قبل تحميل الشركة (السلوك القديم). مفيش تغيير في شكل الداتا ولا في السيرفر.
