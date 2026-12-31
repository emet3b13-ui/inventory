# رجوع V568 — استرجاع عدّات من IndexedDB

**اللي اتغير (سطر واحد في `app-core-v459.js`):**
شرط الاسترجاع في `idbHydrateQueueS()` كان:
```js
if(snap&&Array.isArray(snap.queue)&&(!queueLocalValidS||Number(snap.revision||0)>localRevision)){
```
وبقى:
```js
if(snap&&Array.isArray(snap.queue)&&(!queueLocalValidS||Number(snap.revision||0)>localRevision||(!(queue||[]).length&&snap.queue.length))){try{window.__Q_RESTORED__=(snap.queue||[]).filter(function(c){return c&&!c.deleted}).length}catch(e){}
```
الزيادة: لو الطابور في الذاكرة فاضي والنسخة الاحتياطية فيها عدّات → استرجعها. والباقي زي ما هو.

**ملفات جديدة (مش بتلمس الكور):** `app-queue-restore-v568.js` / `.css` (شريط الإشعار بس).

**الرجوع:**
1. رجّع `app-core-v459.js` للنسخة السابقة: `git revert <commit-V568>` أو `git checkout <commit~1> -- app-core-v459.js`.
2. اشيل وسمين الملفين من `index.html` وsw.js (أو ارفع `?v=` لرقم جديد).
3. ارجع `version.json` و`meta inventory-version` لـV567.

**أثر الرجوع:** الاسترجاع من IndexedDB يتوقف ويرجع السلوك القديم (طابور فاضي لو localStorage ضاع). مفيش أي تغيير في شكل الداتا أو السيرفر.
