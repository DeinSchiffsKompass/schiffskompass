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
CABRX = [("Junior Suite", r"junior"), ("Suite", r"suite"), ("Innen", r"innen"), ("Außen", r"au(ß|ss)en"), ("Balkon", r"balkon"),
         ("Veranda", r"veranda"), ("Familie", r"familie"), ("Einzel", r"einzelkabine")]
def colmap(hdr):
    """Spalte -> Schlüssel in "k": Kabine, bei anderer Belegung mit Zusatz |1 (allein), |2+1, |2+2."""
    M = {}
    for i, h in enumerate(hdr):
        if i < 5: continue
        t = h.lower()
        if "– art" in t or "- art" in t or t.endswith(" art"): continue
        cab = next((c for c, rx in CABRX if re.search(rx, t)), None)
        if not cab: continue
        occ = ""
        if cab != "Einzel":
            if re.search(r"2\s*kinder|\+\s*2\s*k", t): occ = "2+2"
            elif re.search(r"1\s*kind|\+\s*1\s*k", t): occ = "2+1"
            elif re.search(r"allein|einzelbeleg|1\s*(person|erw)", t): occ = "1"
        M[i] = cab + ("|" + occ if occ else "")
    return M
def main():
    L = open(sys.argv[1], encoding="utf-8").read().splitlines()
    m = re.search(r"Stand:\s*(\d{2})\.(\d{2})\.(\d{4})", "\n".join(L[:4]))
    if not m: sys.exit("Kein „Stand: TT.MM.JJJJ“ gefunden")
    T = "%s-%s-%s" % (m.group(3), m.group(2), m.group(1))
    P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "preise.json")
    d = json.load(open(P, encoding="utf-8")); H = d.setdefault("h", {})
    for k in [k for k in H if k.split("|")[1] <= T]: del H[k]
    hi = next(i for i, l in enumerate(L) if l.startswith("Reisenummer;"))
    COLS = colmap([x.strip() for x in L[hi].split(";")])
    seen = {c: 0 for c in COLS.values()}; down = up = new = 0; big = []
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
        for i, cab in COLS.items():
            if i >= len(r): continue
            v = r[i].replace(".", "").replace("€", "").strip()
            if not v.isdigit() or not 200 <= int(v) <= 50000: continue
            pr = int(v); K = e.setdefault("k", {}).setdefault(cab, {"p": []})
            pts = [x for x in K["p"] if x[0] != T and x[0] < T] + [x for x in K["p"] if x[0] > T]
            pts.sort(); before = [x for x in pts if x[0] < T]
            last = before[-1][1] if before else None
            if last != pr:
                pts.append([T, pr]); pts.sort()
                if last is not None:
                    if pr < last: down += 1; big.append((pr - last, k, cab, last, pr))
                    else: up += 1
            K["p"] = pts; K["ls"] = max(K.get("ls", T), T); seen[cab] += 1
    d["stand"] = max(d.get("stand", T), T)
    json.dump(d, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("Stand %s: %s" % (T, ", ".join("%s %d" % x for x in seen.items())))
    print("neue Reisen %d, gesunken %d, gestiegen %d" % (new, down, up))
    for x in sorted(big)[:5]: print("  %s · %s: %d → %d €" % (x[1], x[2], x[3], x[4]))
if __name__ == "__main__": main()
