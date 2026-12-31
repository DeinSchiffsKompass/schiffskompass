#!/usr/bin/env python3
"""Tägliche Ab-Preis-Liste (MeinSchiff_Abpreise_JJJJ-MM-TT.txt) in data/preise.json übernehmen.

Aufruf:  python3 tools/preise_liste.py <Liste.txt>

Datum = „Stand: TT.MM.JJJJ“ aus Zeile 2. Spalten: Reisenummer;Schiff;Abfahrt;Rückkehr;Reise; dann Preisspalten, erkannt am Kopf:
Kabinenart (Innen, Außen, Balkon, Veranda, Junior Suite, Suite, Familie, Einzelkabine) und Belegung
(„Alleinbelegung“/„1 Person“ → |1, „1 Kind“ → |2+1, „2 Kinder“ → |2+2, sonst 2 Erwachsene).
Gespeichert werden nur Preisänderungen ([Datum, Preis]) plus das Prüfdatum "ls" je Kabine;
die Liste ist für ihren Tag maßgeblich (ein schon vorhandener Wert dieses Tages wird ersetzt).
"""
import json, sys, os, re, datetime as D
# Echte Einzelkabinen erkennt der Import am verifizierten Kategoriecode (EZ…/EK…, 3. Buchstabe I/A/B = Innen/Außen/Balkon) –
# egal aus welchem Suchfilter der Preis stammt. Sie landen unter "Einzel Innen" / "Einzel Außen" / "Einzel Balkon",
# reguläre Kabinen zur Alleinbelegung unter "Innen|1" usw. Kommt dieselbe Einzelkabine aus zwei Filtern, zählt der niedrigere Preis.
EZART = {"I": "Innen", "A": "Außen", "B": "Balkon"}
def ezkey(code):
    m = re.match(r"^E[ZK]([IAB])", (code or "").strip().upper())
    return "Einzel " + EZART[m.group(1)] if m else None
def artkey(art):
    t = (art or "").lower()
    for c, rx in (("Innen", r"innen"), ("Außen", r"au(ß|ss)en"), ("Balkon", r"balkon")):
        if re.search(rx, t): return "Einzel " + c
    return "Einzel"
CABRX = [("Junior Suite", r"junior"), ("Suite", r"suite"), ("Innen", r"innen"), ("Außen", r"au(ß|ss)en"), ("Balkon", r"balkon"),
         ("Veranda", r"veranda"), ("Familie", r"familie"), ("Einzel", r"einzelkabine")]
def colmap(hdr):
    """Spalte -> Schlüssel in "k": Kabine, bei anderer Belegung mit Zusatz |1 (allein), |2+1, |2+2."""
    M = {}
    for i, h in enumerate(hdr):
        if i < 5: continue
        t = h.lower()
        if "– art" in t or "- art" in t or t.endswith(" art") or "kategoriecode" in t or "code" == t[-4:]: continue
        cab = next((c for c, rx in CABRX if re.search(rx, t)), None)
        if not cab: continue
        occ = ""
        if cab != "Einzel":
            if re.search(r"2\s*kinder|\+\s*2\s*k", t): occ = "2+2"
            elif re.search(r"1\s*kind|\+\s*1\s*k", t): occ = "2+1"
            elif re.search(r"allein|einzelbeleg|1\s*(person|erw)", t): occ = "1"
        M[i] = cab + ("|" + occ if occ else "")
    return M
S4 = {"Innen": "Innenkabine", "Außen": "Außenkabine", "Balkon": "Balkonkabine", "Suite": "Suite", "Junior_Suite": "Junior Suite",
      "Familien": "Familienkabine", "Veranda": "Verandakabine"}
S4R = {"Suite": "Suite", "Junior_Suite": "Junior_Suite", "Familien": "Familienkabine", "Veranda": "Verandakabine"}
def norm4(h0):
    """Teilliste ab 31.12.2026: kurze Spaltennamen (Innen_EUR, Suite_Alleinbelegung_EUR, 2E_1K_Innen_Gesamt_EUR, …_Mit_Flug_…)
    auf die Schema-v2/v3-Namen abbilden. pP-Familienspalten werden ignoriert (Gesamtpreis zählt)."""
    fl = "_Mit_Flug" in h0; h = h0.replace("_Mit_Flug", "")
    m = re.match(r"^(Innen|Außen|Balkon|Suite|Junior_Suite|Familien|Veranda)_EUR$", h)
    if m: h = S4[m.group(1)] + "_EUR"
    m = re.match(r"^(Suite|Junior_Suite|Familien|Veranda)_Alleinbelegung_EUR$", h)
    if m: h = "Reguläre_Kabine_" + S4R[m.group(1)] + "_Alleinbelegung_EUR"
    m = re.match(r"^2E_([12])K_(.+)_Gesamt_EUR$", h)
    if m and m.group(2) in S4: h = "2E+%sK_%s_Gesamt_EUR" % (m.group(1), S4[m.group(2)])
    if h == h0.replace("_Mit_Flug", "") and h == h0: return h0
    return h[:-4] + "_Mit_Flug_EUR" if fl else h

def main():
    L = open(sys.argv[1], encoding="utf-8").read().splitlines()
    m = re.search(r"(?:Stand:|GESAMTSTAND|Erhebung am)\s*(\d{2})\.(\d{2})\.(\d{4})", "\n".join(L[:4]))
    if not m: m = re.search(r"^Mein Schiff;[^\n]*;(\d{2})\.(\d{2})\.(\d{4})\s*$", L[0])  # Teilliste ab 31.12.2026
    if not m:
        mi = re.search(r"^Mein Schiff;[^\n]*;(\d{4})-(\d{2})-(\d{2})\s*$", L[0])  # historische Teilliste (ISO-Datum)
        if mi: m = re.search(r"(\d{2})\.(\d{2})\.(\d{4})", "%s.%s.%s" % (mi.group(3), mi.group(2), mi.group(1)))
    if not m: sys.exit("Kein „Stand: TT.MM.JJJJ“ gefunden")
    # ISO-Daten (JJJJ-MM-TT) in Tabellenzeilen auf TT.MM.JJJJ bringen
    L = [re.sub(r"(?<=;)(\d{4})-(\d{2})-(\d{2})(?=;)", lambda x: "%s.%s.%s" % (x.group(3), x.group(2), x.group(1)), l) for l in L]
    T = "%s-%s-%s" % (m.group(3), m.group(2), m.group(1))
    P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "preise.json")
    d = json.load(open(P, encoding="utf-8")); H = d.setdefault("h", {})
    for k in [k for k in H if k.split("|")[1] <= T]: del H[k]
    hi = next(i for i, l in enumerate(L) if l.startswith("Reisenummer;"))
    import csv
    HDR = [norm4(x.strip()) for x in next(csv.reader([L[hi]], delimiter=";"))]
    if any(h.startswith("Einzelinnenkabine_EUR") for h in HDR):
        return v2(L, hi, HDR, T, P, d, H)
    if "Belegung" in HDR and "Kabinenfilter" in HDR:
        return lang(L, hi, HDR, T, P, d, H)
    COLS = colmap(HDR); GES = {i for i in COLS if "gesamt" in HDR[i].lower()}
    # Begleitspalten: Kategoriecode nach einer Allein-Spalte, „Einzelkabine Art“ nach der Einzelkabinen-Spalte
    SIDE = {i: i + 1 for i in COLS if i + 1 < len(HDR) and re.search(r"kategoriecode|code$| art$|– art|- art", HDR[i + 1].lower())}
    seen = {}; down = up = new = 0; big = []
    for ln in L[hi + 1:]:
        r = [x.strip() for x in ln.split(";")]
        if len(r) < 6 or not re.match(r"\d{2}\.\d{2}\.\d{4}$", r[2]): continue
        a = D.date(*map(int, reversed(r[2].split(".")))); b = D.date(*map(int, reversed(r[3].split("."))))
        iso = a.isoformat()
        if iso <= T: continue
        k = "%s|%s|%d" % (r[1], iso, (b - a).days)
        nm = r[4].split(" - ", 1)[1].rsplit(" - ", 1)[0] if " - " in r[4] else r[4]
        e = H.get(k)
        if e is None: e = H[k] = {"t": nm, "p": []}; new += 1
        if not e.get("t"): e["t"] = nm
        if r[0]: e["c"] = r[0]
        VAL = {}
        for i, cab in COLS.items():
            if i >= len(r): continue
            v = r[i].replace("€", "").strip()
            if not re.match(r"^[\d.]+(,\d+)?$", v): continue
            pr = int(round(float(v.replace(".", "").replace(",", "."))))
            if not 200 <= pr <= 99999: continue
            side = r[SIDE[i]] if i in SIDE and SIDE[i] < len(r) else ""
            if cab == "Einzel": cab = ezkey(side) or artkey(side)
            elif cab.endswith("|1") and ezkey(side): cab = ezkey(side)
            if cab not in VAL or pr < VAL[cab][0]: VAL[cab] = (pr, i in GES)
        for cab, (pr, ges) in VAL.items():
            K = e.setdefault("k", {}).setdefault(cab, {"p": []})
            if ges: K["g"] = 1
            pts = [x for x in K["p"] if x[0] != T and x[0] < T] + [x for x in K["p"] if x[0] > T]
            pts.sort(); before = [x for x in pts if x[0] < T]
            last = before[-1][1] if before else None
            if last != pr:
                pts.append([T, pr]); pts.sort()
                if last is not None:
                    if pr < last: down += 1; big.append((pr - last, k, cab, last, pr))
                    else: up += 1
            K["p"] = pts; K["ls"] = max(K.get("ls", T), T); seen[cab] = seen.get(cab, 0) + 1
    d["stand"] = max(d.get("stand", T), T)
    json.dump(d, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("Stand %s: %s" % (T, ", ".join("%s %d" % x for x in seen.items())))
    print("neue Reisen %d, gesunken %d, gestiegen %d" % (new, down, up))
    for x in sorted(big)[:5]: print("  %s · %s: %d → %d €" % (x[1], x[2], x[3], x[4]))
OCCMAP = [(r"2\s*kinder", "2+2"), (r"1\s*kind", "2+1"), (r"1\s*erwachsene", "1"), (r"2\s*erwachsene", "")]
def lang(L, hi, HDR, T, P, d, H):
    """Langformat: Reisenummer;Schiff;Abfahrt;Rückkehr;Reise;Belegung;Kabinenfilter;angezeigter Kabinentyp;Abpreis_EUR;Preisart;…
    „Beliebig“-Zeilen werden übersprungen (das ist nur der günstigste Preis irgendeiner Kabine)."""
    ix = {h: i for i, h in enumerate(HDR)}
    seen = {}; down = up = new = 0; big = []
    for ln in L[hi + 1:]:
        r = [x.strip() for x in ln.split(";")]
        if len(r) < len(HDR) - 2 or not re.match(r"\d{2}\.\d{2}\.\d{4}$", r[2]): continue
        filt = r[ix["Kabinenfilter"]]
        if filt.lower() == "beliebig": continue
        cab = next((c for c, rx in CABRX if re.search(rx, filt.lower())), None)
        if not cab: continue
        occ = next((o for rx, o in OCCMAP if re.search(rx, r[ix["Belegung"]].lower())), None)
        if occ is None: continue
        key = cab if (cab == "Einzel" or not occ) else cab + "|" + occ
        if occ == "1":
            ez = next((ezkey(x) for x in r if ezkey(x)), None)
            if ez: key = ez
            elif cab == "Einzel": key = artkey(r[ix["angezeigter Kabinentyp"]] if "angezeigter Kabinentyp" in ix else "")
        try: pr = int(round(float(r[ix["Abpreis_EUR"]].replace(".", "").replace(",", "."))))
        except Exception: continue
        if not 200 <= pr <= 99999: continue
        a = D.date(*map(int, reversed(r[2].split(".")))); b = D.date(*map(int, reversed(r[3].split("."))))
        iso = a.isoformat()
        if iso <= T: continue
        k = "%s|%s|%d" % (r[1], iso, (b - a).days)
        nm = r[4].split(" - ", 1)[1].rsplit(" - ", 1)[0] if " - " in r[4] else r[4]
        e = H.get(k)
        if e is None: e = H[k] = {"t": nm, "p": []}; new += 1
        if r[0]: e["c"] = r[0]
        K = e.setdefault("k", {}).setdefault(key, {"p": []})
        if "Preisart" in ix and "gesamt" in r[ix["Preisart"]].lower(): K["g"] = 1
        pts = sorted([x for x in K["p"] if x[0] != T]); before = [x for x in pts if x[0] < T]
        last = before[-1][1] if before else None
        if last != pr:
            pts.append([T, pr]); pts.sort()
            if last is not None:
                if pr < last: down += 1; big.append((pr - last, k, key, last, pr))
                else: up += 1
        K["p"] = pts; K["ls"] = max(K.get("ls", T), T); seen[key.split("|")[1] if "|" in key else ("1" if key.startswith("Einzel") else "2")] = seen.get(key.split("|")[1] if "|" in key else ("1" if key.startswith("Einzel") else "2"), 0) + 1
    d["stand"] = max(d.get("stand", T), T)
    json.dump(d, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("Stand %s (Langformat): Preise je Belegung %s" % (T, ", ".join("%s: %d" % x for x in sorted(seen.items()))))
    print("neue Reisen %d, gesunken %d, gestiegen %d" % (new, down, up))
    for x in sorted(big)[:5]: print("  %s · %s: %d → %d €" % (x[1], x[2], x[3], x[4]))

V2CAB = {"Innenkabine": "Innen", "Außenkabine": "Außen", "Balkonkabine": "Balkon", "Suite": "Suite", "Junior Suite": "Junior Suite",
         "Familienkabine": "Familie", "Verandakabine": "Veranda"}
def v2(L, hi, HDR, T, P, d, H):
    """Schema v2 (ab 28.12.2026): feste Spaltennamen. Reisenummer;Schiff;Reisetitel;Abfahrt;Rückkehr; 2E-Kabinen;
    Einzelinnen/-außen/-balkonkabine_EUR (echte Einzelkabinen); Doppelkabine_X_Alleinbelegung_EUR (+ _Originalcode);
    2E+1K_/2E+2K_<Kabine>_Gesamt_EUR. „nicht erfasst“, „–“, NE, NV = kein Preis. Nur bis zum nächsten [ABSCHNITT]."""
    ix = {h: i for i, h in enumerate(HDR)}
    # Schema v3: dieselben Spalten zusätzlich „_Mit_Flug_EUR“ → Schlüssel mit Endung "@f" (Preis inkl. Flug)
    COLS = {}
    for h0, i in ix.items():
        fl = "_Mit_Flug_EUR" in h0
        h = (h0.replace("_Mit_Flug_EUR", "_EUR") if fl else h0)
        if h.endswith("kabine_EUR") and h[:-4] in V2CAB: h = h[:-4]
        if h == "Suite_EUR" or h == "Junior Suite_EUR": h = h[:-4]
        sfx = "@f" if fl else ""
        _cols(COLS, h, h0, i, ix, sfx)
    return v2b(L, hi, HDR, T, P, d, H, ix, COLS)

def _cols(COLS, h, h0, i, ix, sfx):
    if True:
        if h in V2CAB: COLS[i] = (V2CAB[h] + sfx, None, False)
        m = re.match(r"^Reguläre_Kabine_(Suite|Junior_Suite|Familienkabine|Verandakabine)_Alleinbelegung_EUR$", h)
        if m: COLS[i] = ({"Suite": "Suite", "Junior_Suite": "Junior Suite", "Familienkabine": "Familie", "Verandakabine": "Veranda"}[m.group(1)] + "|1" + sfx, ix.get(h0 + "_Originalcode"), False)
        m = re.match(r"^Einzel(innen|außen|balkon)kabine_EUR$", h)
        if m: COLS[i] = ("Einzel " + {"innen": "Innen", "außen": "Außen", "balkon": "Balkon"}[m.group(1)] + sfx, ix.get(h0 + "_Originalcode"), False)
        m = re.match(r"^Doppelkabine_(Innen|Außen|Balkon)_Alleinbelegung_EUR$", h)
        if m: COLS[i] = (m.group(1) + "|1" + sfx, ix.get(h0 + "_Originalcode"), False)
        m = re.match(r"^2E\+([12])K_(.+)_Gesamt_EUR$", h)
        if m and m.group(2) in V2CAB: COLS[i] = (V2CAB[m.group(2)] + "|2+" + m.group(1) + sfx, None, True)

def v2b(L, hi, HDR, T, P, d, H, ix, COLS):
    AGG = next((i for h, i in ix.items() if h.startswith("Einzelkabine (1 Person)")), None)
    AGA = next((i for h, i in ix.items() if h.startswith("Einzelkabine – Art")), None)
    def num(v):
        v = (v or "").replace("€", "").strip()
        if not re.match(r"^[\d.]+(,\d+)?$", v): return None
        pr = int(round(float(v.replace(".", "").replace(",", "."))))
        return pr if 200 <= pr <= 99999 else None
    seen = {}; down = up = new = 0; big = []
    # Zeilen als CSV lesen: Felder in Anführungszeichen dürfen Semikolons enthalten (ab Schema v3 z. B. „Metadatenstand“)
    import csv, io
    end = next((j for j in range(hi + 1, len(L)) if L[j].startswith("[")), len(L))
    ROWS = list(csv.reader(io.StringIO("\n".join(L[hi + 1:end])), delimiter=";"))
    for r in ROWS:
        r = [x.strip() for x in r]
        if len(r) < 8 or not re.match(r"\d{2}\.\d{2}\.\d{4}$", r[3]): continue
        a = D.date(*map(int, reversed(r[3].split(".")))); b = D.date(*map(int, reversed(r[4].split("."))))
        iso = a.isoformat()
        if iso <= T: continue
        k = "%s|%s|%d" % (r[1], iso, (b - a).days)
        nm = r[2].split(" - ", 1)[1].rsplit(" - ", 1)[0] if " - " in r[2] else r[2]
        VAL = {}
        for i, (cab, ci, ges) in COLS.items():
            pr = num(r[i]) if i < len(r) else None
            if pr is None: continue
            code = r[ci] if ci is not None and ci < len(r) else ""
            sf = "@f" if cab.endswith("@f") else ""
            if cab[:len(cab) - len(sf)].endswith("|1") and ezkey(code): cab = ezkey(code) + sf
            if cab not in VAL or pr < VAL[cab][0]: VAL[cab] = (pr, ges)
        if AGG is not None and AGG < len(r) and not any(c.startswith("Einzel") for c in VAL):
            pr = num(r[AGG])
            if pr is not None:
                side = r[AGA] if AGA is not None and AGA < len(r) else ""
                VAL[next((ezkey(x) for x in re.split(r"[\s/]+", side) if ezkey(x)), None) or artkey(side)] = (pr, False)
        if not VAL and k not in H: continue
        e = H.get(k)
        if e is None: e = H[k] = {"t": nm, "p": []}; new += 1
        if not e.get("t"): e["t"] = nm
        if r[0]: e["c"] = r[0]
        for cab, (pr, ges) in VAL.items():
            K = e.setdefault("k", {}).setdefault(cab, {"p": []})
            if ges: K["g"] = 1
            pts = sorted([x for x in K["p"] if x[0] != T]); before = [x for x in pts if x[0] < T]
            last = before[-1][1] if before else None
            if last != pr:
                pts.append([T, pr]); pts.sort()
                if last is not None:
                    if pr < last: down += 1; big.append((pr - last, k, cab, last, pr))
                    else: up += 1
            K["p"] = pts; K["ls"] = max(K.get("ls", T), T); seen[cab] = seen.get(cab, 0) + 1
    d["stand"] = max(d.get("stand", T), T)
    json.dump(d, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("Stand %s (Schema v2): %s" % (T, ", ".join("%s %d" % x for x in seen.items())))
    print("neue Reisen %d, gesunken %d, gestiegen %d" % (new, down, up))
    for x in sorted(big)[:8]: print("  %s · %s: %d → %d €" % (x[1], x[2], x[3], x[4]))

if __name__ == "__main__": main()
