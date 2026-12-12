#!/usr/bin/env python3
"""Допълва липсващите IPA и кирилска транскрипция в data/*.json (европейски португалски).
Изисква espeak-ng. Ползване: python tools/enrich.py
Резултатът е приблизителен — поправяй ръчно в JSON файловете, попълнените записи не се пипат."""
import json, glob, os, subprocess
R = [('\u028a\u0303', 'w\u0303'), ('e\u026a', '\u0250j'), ('a\u026a', 'aj'), ('\u0254\u026a', '\u0254j'), ('\u0279', '\u027e'), ('\u028a', 'u'), ('\u026a', 'i'), ('\u02cc', ''), (':', '')]
V = {'a': 'а', 'e': 'е', 'i': 'и', 'o': 'о', 'u': 'у', 'ɐ': 'а', 'ɑ': 'а', 'ɛ': 'е', 'ɨ': 'ъ', 'ə': 'ъ', 'ɔ': 'о'}
C = {'p': 'п', 'b': 'б', 't': 'т', 'd': 'д', 'k': 'к', 'ɡ': 'г', 'g': 'г', 'f': 'ф', 'v': 'в', 's': 'с', 'z': 'з', 'ʃ': 'ш', 'ʒ': 'ж', 'm': 'м', 'n': 'н', 'ɲ': 'нь', 'ŋ': 'н', 'ʎ': 'ль', 'l': 'л', 'ɫ': 'л', 'ɾ': 'р', 'ʁ': 'р', 'r': 'р', 'ɣ': 'г', 'ð': 'д', 'β': 'в', 'x': 'х', 'j': 'й', 'w': 'у', 'h': ''}
def ipa(w):
    s = subprocess.run(['espeak-ng', '-v', 'pt-pt', '--ipa', '-q', w], capture_output=True, text=True).stdout.strip().replace('\n', ' ')
    for a, b in R: s = s.replace(a, b)
    return s
def cyr(s):
    o, st, prev = '', False, ''
    for ch in s:
        if ch == 'ˈ': st = True
        elif ch == '\u0303':
            if o and prev != 'w': o += ch
        elif ch in V:
            o += V[ch] + ('\u0301' if st and V[ch] != 'ъ' else ''); st = False
        else: o += C.get(ch, ch)
        prev = ch
    return o
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', '*.json'))):
    if f.endswith('index.json'): continue
    d = json.load(open(f, encoding='utf-8')); n = 0
    for it in d['items']:
        if len(it) < 4 or not it[2]:
            i = ipa(it[0]); it[:] = [it[0], it[1], i, cyr(i)] + it[4:]; n += 1
    head = json.dumps({k: v for k, v in d.items() if k != 'items'}, ensure_ascii=False)[:-1]
    open(f, 'w', encoding='utf-8').write(head + ',"items":[\n' + ',\n'.join(json.dumps(i, ensure_ascii=False) for i in d['items']) + '\n]}\n')
    print(os.path.basename(f), len(d['items']), 'записа,', n, 'допълнени')
