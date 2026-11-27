# Automatikus 10%-os kupon + nyilvántartó táblázat

Aki a weboldalon feliratkozik és bepipálja a „Kérem a 10%-os kupont” mezőt, automatikusan kap:

- egy **egyedi sorszámot** (№ 0001, № 0002, …) és hozzá tartozó **kuponkódot** (HN10-0001, HN10-0002, …),
- egy e-mailt a kuponnal **PDF mellékletben**.

Minden kiadott kupon bekerül egy Google Táblázatba: sorszám, kód, név, e-mail, kiadás dátuma, érvényesség (60 nap),
**Beváltva: igen/nem** legördülő, beváltás dátuma, megjegyzés. Az **Összesítő** lapon látszik, hány kupont adtál ki,
hányat váltottak be, mi a beváltási arány, és melyik volt az utolsó sorszám. Ugyanarra az e-mail címre nem megy ki új
kupon, a szkript a korábbit küldi el újra. Kézzel semmit nem kell átállítani.

## Beállítás (egyszer, kb. 10 perc)

1. Lépj be abba a Google fiókba, amelyikből a leveleket küldeni szeretnéd (ideálisan az info@honiedzo.hu, ha az Google Workspace fiók).
2. Hozz létre egy új Google Táblázatot, pl. „HN kupon nyilvántartás” néven.
3. Menü: **Bővítmények → Apps Script**. Töröld ki a benne lévő kódot, és másold be a [`Code.gs`](Code.gs) teljes tartalmát. Mentés.
4. Felül a függvényválasztóban válaszd a **`setup`** függvényt, majd kattints a **Futtatás** gombra. Engedélyt kér
   (táblázat, levélküldés, Drive): engedélyezd. Ekkor létrejön a „Kuponok” és az „Összesítő” lap.
5. Próba: futtasd a **`testCoupon`** függvényt. Az `OWNER_EMAIL` címre (info@honiedzo.hu) megérkezik egy tesztkupon.
   Ha jó, töröld a tesztsort a táblázatból (a következő kupon újra 0001 lesz).
6. **Telepítés → Új telepítés → Típus: Webalkalmazás**
   - Végrehajtás mint: **Én**
   - Hozzáférés: **Bárki**
   - Telepítés → másold ki a webalkalmazás URL-jét (`https://script.google.com/macros/s/…/exec`).
7. Ezt az URL-t kell beírni a weboldal [`src/lib/leads.js`](../src/lib/leads.js) fájljában a `LEAD_ENDPOINT` értékéhez,
   majd újra kirakni az oldalt. Ettől kezdve a kapcsolatfelvételi űrlap üzenetei is e-mailben érkeznek (nem a látogató levelezője nyílik meg).

## Saját kupondizájn (opcionális)

Alapból a szkript egy neon pink/fekete kupont készít a sorszámmal és a kóddal. Ha a saját kupondizájnodat szeretnéd:

1. Készíts egy Google Diák (Slides) fájlt egyetlen diával: háttérnek tedd be a kupon képét (sorszám és kód nélkül).
2. Ahova a sorszám kerül, írd be: `{{SORSZAM}}`, ahova a kód: `{{KOD}}`. Opcionálisan: `{{NEV}}`, `{{ERVENYES}}`.
3. A Diák fájl URL-jéből másold ki az azonosítót (a `/d/` és `/edit` közötti rész), és írd be a `Code.gs` elején a
   `SLIDES_TEMPLATE_ID` mezőbe. Mentés, majd **Telepítés → Telepítések kezelése → Szerkesztés → Új verzió**.

## Beváltáskor

A vendég bemondja a kódot (pl. HN10-0007) → a táblázatban a 7. sorszámnál a „Beváltva” oszlopot átállítod **igen**-re,
és beírod a dátumot. Az Összesítő automatikusan frissül.

## Jó tudni

- Egy ingyenes Google fiók napi kb. 100, egy Workspace fiók kb. 1500 levelet küldhet – ez bőven elég.
- Ha a küldő fiók nem az info@honiedzo.hu, a levelek válaszcíme akkor is az info@honiedzo.hu lesz. Ha az info@ címet
  „Küldés másként” címként beállítod a Gmailben, írd be a `FROM_ALIAS` mezőbe, és a kupon arról a címről megy ki.
- Ha a `Code.gs`-t módosítod, mindig új verziót kell telepíteni (Telepítések kezelése → Szerkesztés → Új verzió); az URL nem változik.
