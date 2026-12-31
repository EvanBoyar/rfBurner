#!/usr/bin/env python3
"""Works out the menu definitions of an FTDX1200 MAIN firmware by running its own menu code.

    python3 tools/menus.py AH058_V0114.SFL out.json [--compare src/menus.json]

For every menu, every possible CAT value is sent to the firmware's EX command handler inside a small
processor emulator. The values it accepts, the text it would show for each, and its factory setting
become the definition. The dial is then turned through the whole menu, and has to stop at the same values.
Tables are found by the shape of the code around them, so they may move between versions.
Needs only Python 3. Takes about 20 minutes. Contains no Yaesu firmware."""
import json, re, struct, sys, pathlib
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from h8 import CPU, Stop

KEY = [30,39,27,18,17,22,25,23,36,37,41,28,13,11,6,4,3,1,2,5,7,12,14,15,24,29,32,34,42,43,8,9,10,16,19,20,21,26,31,33,40,35,38]

def load(path):
    """The scrambled S-record file as (image, version). A plain binary image also works."""
    raw = pathlib.Path(path).read_bytes()
    if b"\nVS" not in raw: return raw, ""
    image, k, on, last, version = bytearray(b"\xff" * 0x60000), 0, False, 0, ""
    for line in raw.decode("latin1").split("\r\n"):
        m = re.search(r"\[\s*FIRM VERSION\s*\]\W*V(\d\d)(\d\d)", line, re.I)
        if m: version = m[1] + "-" + m[2]
        if not line or line[0] == ";": continue
        s, e = "", line
        if line.startswith("VS") and not on: on, s, e = True, "S0", line[2:]
        if not on: continue
        for ch in e: s += chr(ord(ch) - KEY[k] & 255); k = (k + 1) % 43
        r = bytes.fromhex(s[2:]); t = int(s[1])
        if r[0] != len(r) - 1 or sum(r) & 255 != 255: sys.exit("This file is damaged.")
        if 1 <= t <= 3:
            a = int.from_bytes(r[1:t + 2], "big"); d = r[t + 2:-1]; image[a:a + len(d)] = d; last = max(last, a + len(d))
    return bytes(image[:last]), version

class Radio:
    """The menu code of one firmware image."""
    def __init__(s, rom):
        s.rom = rom; b32 = lambda a: struct.unpack(">I", rom[a:a + 4])[0]
        def one(pattern, what):
            m = list(re.finditer(pattern, rom, re.S))
            if len(m) != 1: sys.exit(f"Could not find {what} ({len(m)} candidates). This firmware is built too differently.")
            return m[0]
        m = one(rb"\x17\x70\x78\x00\x6a\x29(....)\x89\x03\x1c\x9b", "the CAT digit table")
        setter = m.start(); digits = struct.unpack(">I", m[1])[0]
        # "jsr dispatch; .word count-1; table": the setter ends in one, and the menus' other tables have the same count
        j = re.compile(rb"\x5e(...)(..)", re.S).search(rom, setter + 0x20)
        jump, last = j[1], j[2]; s.count = struct.unpack(">H", last)[0] + 1
        t = [m.start() for m in re.finditer(re.escape(b"\x5e" + jump + last), rom)]
        if len(t) != 7: sys.exit(f"Expected 7 menu tables and found {len(t)}. This firmware is built too differently.")
        up, down, _, reset, s.show, _, _ = t      # in the order the firmware keeps them
        s.digits = list(rom[digits:digits + s.count])
        fail = one(rb"\xf8\x3f\x6a\xa8(....)\xf8\x3b", "the CAT error answer"); s.fail = fail.start(); s.buf = struct.unpack(">I", fail[1])[0]
        call = one(rb"\x5e" + re.escape(setter.to_bytes(3, "big")) + rb"\x58\x40..\x5e(...)", "the EX command"); save = int.from_bytes(call[1], "big")
        names = one(rb"AB(?:[A-Z]{2}){20,60}?EX(?:[A-Z]{2})+", "the command names")[0]; at = next(i for i in range(0, len(names), 2) if names[i:i + 2] == b"EX") // 2
        d = one(rb"\x6a\x2b(....)\x5e" + re.escape(jump) + rb"\x00[\x40-\xa0]\x00", "the command table"); s.len = struct.unpack(">I", d[1])[0]
        s.ex = b32(d.end() - 1 + 4 * at)
        s.cur = struct.unpack(">I", rom[up - 4:up])[0]
        s.up = rom.rindex(b"\x54\x70", 0, up) + 2           # start of the routine that ends in this table
        same = rom[s.up:s.up + 4]; s.down, s.reset = rom.rindex(same, 0, down), rom.rindex(same, 0, reset)     # these begin alike
        s.text = one(rb"001 [A-Z][A-Z /]{19}[A-Z]", "the menu names").start()
        s.c = CPU(rom); s.bad = False
        def failed(_): s.bad = True; return "run"
        s.c.hooks = {s.fail: failed, save: lambda _: None}
    def name(s, n): t = s.rom[s.text + 48 * (n - 1):][:48].decode("latin1"); return t[4:24].strip(), t[24:48].strip()
    def send(s, n, v=""):
        t = f"EX{n:03d}{v};"; s.bad = False
        for i in range(60): s.c.wb(s.buf + i, ord(t[i]) if i < len(t) else 0)
        s.c.wb(s.len, len(t) - 3); s.c.r = [0] * 8; s.c.r[3] = len(t) - 3; s.c.call(s.ex); return not s.bad
    def get(s, n):
        if not s.send(n): return None
        t = "".join(chr(s.c.rb(s.buf + i)) for i in range(40)); return t[5:t.index(";")]
    def label(s, n):
        for i in range(40): s.c.wb(0xff5000 + i, 32)
        s.c.r = [0] * 8; s.c.r[0] = n - 1; s.c.r[3] = 0xff5000; s.c.call(s.show)
        return "".join(chr(s.c.rb(0xff5000 + i)) for i in range(20)).strip()
    def turn(s, n, how): s.c.wb(s.cur, n - 1); s.c.r = [0] * 8; s.c.call(how)

R = None
def start(rom): global R; R = Radio(rom)
def study(n):
    d = R.digits[n - 1]; R.turn(n, R.reset); factory = R.get(n); group, name = R.name(n); o = dict(n=n, digits=d, group=group, name=name, default=factory)
    if d > 5: return {**o, "text": d}
    tries = [chr(i) for i in range(33, 127) if i != 59] if d == 1 else [f"{i:0{d}d}" for i in range(10 ** d)]
    if factory[0] in "+-": tries = [s + f"{i:0{d - 1}d}" for s in "+-" for i in range(10 ** (d - 1))]
    ok = {}
    for v in tries:
        if R.send(n, v) and R.get(n) == v: ok[v] = R.label(n)
    dial = {factory}; R.turn(n, R.reset)
    if d < 4:
        for how in (R.up, R.down):
            R.turn(n, R.reset)
            for _ in range(2 * len(ok) + 2): R.turn(n, how); dial.add(R.get(n))
        if dial != set(ok): o["odd"] = sorted(dial ^ set(ok))
    return {**o, "ok": ok}

def define(r):
    o = {"group": r["group"], "name": r["name"], "default": r["default"]}
    if "text" in r: return {**o, "text": r["text"]}
    ok = {k: v.replace("~", "µ") for k, v in r["ok"].items()}
    if re.search(r"EQ\d FREQ", r["name"]): ok = {k: v + " Hz" if v.isdigit() else v for k, v in ok.items()}
    nums, rest, unit = [], {}, None
    for k, v in ok.items():
        m = re.match(r"^([+-]?\d+)(\D*)$", v)
        if m and int(m[1]) == int(k) and (unit is None or m[2] == unit): nums.append(int(k)); unit = m[2]
        else: rest[k] = v
    nums.sort(); steps = {b - a for a, b in zip(nums, nums[1:])}
    if len(nums) > 8 and len(steps) == 1 and not rest:
        o["range"] = [nums[0], nums[-1], steps.pop()]; o["digits"] = r["digits"]
        if r["default"][0] in "+-": o["signed"] = True
        if unit: o["unit"] = unit
    else: o["list"] = ok
    return o

def main():
    args = sys.argv[1:]; ref = None
    if "--compare" in args: i = args.index("--compare"); ref = json.loads(pathlib.Path(args[i + 1]).read_text("utf-8")); del args[i:i + 2]
    if len(args) != 2: sys.exit(__doc__)
    rom, version = load(args[0]); start(rom); count = R.count; print(f"MAIN {version or '(unknown version)'}: {count} menus")
    with Pool(None, start, (rom,)) as p:
        got = []
        for r in p.imap_unordered(study, sorted(range(1, count + 1), key=lambda n: -R.digits[n - 1])):
            got.append(r); print(f"\r{len(got)} of {count}", end="", flush=True)
    print(); got.sort(key=lambda r: r["n"]); menus = {f"{r['n']:03d}": define(r) for r in got}
    for r in got:
        if "odd" in r: print(f"{r['n']:03d} {r['name']}: the dial and CAT don't agree on {r['odd'][:6]}")
    lists, use = {}, {}                             # lists that several menus share are written once
    for k, m in menus.items():
        if len(m.get("list", {})) > 8: use.setdefault(json.dumps(m["list"]), []).append(k)
    for text, ks in use.items():
        if len(ks) > 1:
            name = "list" + ks[0]; lists[name] = json.loads(text)
            for k in ks: menus[k]["list"] = name
    out = {"kind": "rfBurner menus", "format": 1, "name": f"MAIN {version}" if version else "Custom", "main": [version] if version else [], "lists": lists, "menus": menus}
    if ref:                                         # keep hand-written notes, and say what is different
        full = lambda d, m: {**{k: v for k, v in m.items() if k not in ("note", "moved", "find")}, **({"list": d["lists"].get(m["list"])} if isinstance(m.get("list"), str) else {})}
        same = 0
        for k, m in menus.items():
            q = ref["menus"].get(k)
            if q and full(ref, q) == full(out, m): same += 1; m.update({x: q[x] for x in ("note", "moved", "find") if x in q})
            else: print("Different:", k, m["name"])
        print(f"{same} menus are the same as in the other file")
    rows = ",\n".join(f'  "{k}": {json.dumps(m, ensure_ascii=False)}' for k, m in menus.items())
    ls = ",\n".join(f'  "{k}": {json.dumps(m, ensure_ascii=False)}' for k, m in lists.items())
    top = json.dumps({k: v for k, v in out.items() if k not in ("lists", "menus")}, ensure_ascii=False)[:-1]
    pathlib.Path(args[1]).write_text(f'{top},\n"lists": {{\n{ls}\n}},\n"menus": {{\n{rows}\n}}}}\n', "utf-8"); json.loads(pathlib.Path(args[1]).read_text("utf-8")); print("Wrote", args[1])
if __name__ == "__main__": main()
