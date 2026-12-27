#!/usr/bin/env python3
"""Kabinenpreise in data/preise.json eintragen.

Aufruf:  python3 tools/preise_kabine.py <Innen|Außen|Balkon|Suite|Junior Suite|Veranda|Familie|Einzel> <Rohdatei>

Rohdatei: eine Reise pro Zeile
  Schiff|Reisename|Abreise TT.MM.JJ|Nächte|ab-Preis p. P. in Euro|inkl. Flug j/n

Speichert je Reise und Kabine nur Preisänderungen ([Datum, Preis]) und das
Datum der letzten Prüfung ("ls"). Ist idempotent: mehrfach ausführen schadet nicht.
Reisen mit Abreise vor heute werden entfernt.
"""
import json, sys, datetime, os
try:
    from zoneinfo import ZoneInfo
    TODAY = datetime.datetime.now(ZoneInfo("Europe/Berlin")).date().isoformat()
except Exception:
    TODAY = (datetime.datetime.utcnow() + datetime.timedelta(hours=1)).date().isoformat()
TODAY = os.environ.get("PREIS_HEUTE", TODAY)
CABS = ("Innen", "Außen", "Balkon", "Suite", "Junior Suite", "Veranda", "Familie", "Einzel")
SHIPS = {"Mein Schiff %s" % x for x in ("1", "2", "3", "4", "5", "6", "7", "Relax", "Flow")}

def main():
    cab, raw = sys.argv[1], sys.argv[2]
    if cab not in CABS:
        sys.exit("Kabine muss eine von %s sein" % ", ".join(CABS))
    here = os.path.dirname(os.path.abspath(__file__))
    P = os.path.join(here, "..", "data", "preise.json")
    d = json.load(open(P, encoding="utf-8"))
    R, bad = {}, 0
    for ln in open(raw, encoding="utf-8"):
        p = [x.strip() for x in ln.strip().split("|")]
        if len(p) < 6:
            continue
        s, name, dt, n, pr, fl = p[:6]
        try:
            dd, mm, yy = dt.split(".")
            iso = "%04d-%02d-%02d" % (2000 + int(yy) if len(yy) == 2 else int(yy), int(mm), int(dd))
            n = int(n); pr = int(str(pr).replace(".", "").replace("€", "").strip())
        except Exception:
            bad += 1; continue
        if s not in SHIPS or iso <= TODAY or not 200 <= pr <= 50000:
            bad += 1; continue
        fl = fl.lower().startswith("j")
        k = "%s|%s|%d" % (s, iso, n)
        a = R.get(k)
        if a is None or (a["fl"] and not fl) or (a["fl"] == fl and pr < a["p"]):
            R[k] = {"p": pr, "fl": fl, "t": name}
    H = d.setdefault("h", {})
    for k in [k for k in H if k.split("|")[1] < TODAY]:
        del H[k]
    new = down = up = 0; big = []
    for k, v in R.items():
        e = H.get(k)
        if e is None:
            e = H[k] = {"t": v["t"], "p": []}; new += 1
        elif not e.get("t"):
            e["t"] = v["t"]
        K = e.setdefault("k", {}).setdefault(cab, {"p": []})
        pts = [x for x in K["p"] if x[0] != TODAY]
        last = pts[-1][1] if pts else None
        if last is None or last != v["p"]:
            pts.append([TODAY, v["p"]])
            if last is not None:
                if v["p"] < last: down += 1; big.append((v["p"] - last, k, last, v["p"]))
                else: up += 1
        K["p"] = pts; K["ls"] = TODAY
        if v["fl"]: K["fl"] = 1
        else: K.pop("fl", None)
    d["stand"] = TODAY
    d.setdefault("kst", {})[cab] = TODAY
    json.dump(d, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    big.sort()
    print("%s: %d Reisen eingetragen, %d neu angelegt, %d gesunken, %d gestiegen, %d Zeilen verworfen" % (cab, len(R), new, down, up, bad))
    for x in big[:3]:
        print("  größte Senkung: %s  %d → %d €" % (x[1], x[2], x[3]))

if __name__ == "__main__":
    main()
