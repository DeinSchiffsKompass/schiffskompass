#!/usr/bin/env python3
"""Tägliche Ab-Preis-Liste (MeinSchiff_Abpreise_JJJJ-MM-TT.txt) in data/preise.json übernehmen.

Aufruf:  python3 tools/preise_liste.py <Liste.txt>

Datum = „Stand: TT.MM.JJJJ“ aus Zeile 2. Spalten: Reisenummer;Schiff;Abfahrt;Rückkehr;Reise;
Innenkabine;Außenkabine;Balkonkabine;Suite;Junior Suite;Familienkabine;Verandakabine;Einzelkabine;…
Gespeichert werden nur Preisänderungen ([Datum, Preis]) plus das Prüfdatum "ls" je Kabine;
die Liste ist für ihren Tag maßgeblich (ein schon vorhandener Wert dieses Tages wird ersetzt).
"""
import json, sys, os, re, datetime as D
COLS = {5: "Innen", 6: "Außen", 7: "Balkon", 8: "Suite", 9: "Junior Suite", 10: "Familie", 11: "Veranda", 12: "Einzel"}
def main():
    L = open(sys.argv[1], encoding="utf-8").read().splitlines()
    m = re.search(r"Stand:\s*(\d{2})\.(\d{2})\.(\d{4})", "\n".join(L[:4]))
    if not m: sys.exit("Kein „Stand: TT.MM.JJJJ“ gefunden")
    T = "%s-%s-%s" % (m.group(3), m.group(2), m.group(1))
    P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "preise.json")
    d = json.load(open(P, encoding="utf-8")); H = d.setdefault("h", {})
    for k in [k for k in H if k.split("|")[1] <= T]: del H[k]
    seen = {c: 0 for c in COLS.values()}; down = up = new = 0; big = []
    for ln in L:
        r = [x.strip() for x in ln.split(";")]
        if len(r) < 13 or not re.match(r"\d{2}\.\d{2}\.\d{4}$", r[2]): continue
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
            v = r[i].replace(".", "")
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
