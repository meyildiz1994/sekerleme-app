"""Yeni App Store sürümünü hazırlar ve incelemeye gönderir (App Store Connect API).

GitHub Actions'taki "Sürüm gönder" iş akışı çalıştırır. Anahtar ASC_API_KEY_P8'den gelir.
Metinler docs/magaza/app-store.md dosyasından okunur (tek kaynak).

  python scripts/asc_surum.py durum   SURUM        # sadece durumu ve gönderilecek metinleri yazar
  python scripts/asc_surum.py hazirla SURUM        # sürümü oluşturur, ad/alt başlık/açıklama/yenilikleri yazar
  python scripts/asc_surum.py gonder  SURUM BUILD  # build'i bağlar, inceleme notlarını yazar, incelemeye gönderir
"""

import os
import re
import sys
import time

import jwt
import requests

API = "https://api.appstoreconnect.apple.com/v1"
APP_ID = os.environ.get("ASC_APP_ID", "6840787403")
KEY_ID = os.environ["ASC_KEY_ID"]
ISSUER = os.environ["ASC_ISSUER_ID"]
KEY = open(os.environ["ASC_KEY_PATH"]).read()
DOC = os.path.join(os.path.dirname(__file__), "..", "docs", "magaza", "app-store.md")
LOCALE = "tr"


def token():
    now = int(time.time())
    return jwt.encode({"iss": ISSUER, "iat": now, "exp": now + 900, "aud": "appstoreconnect-v1"},
                      KEY, algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})


def call(method, path, **kw):
    r = requests.request(method, API + path, headers={"Authorization": f"Bearer {token()}"}, timeout=60, **kw)
    if r.status_code >= 400:
        print(method, path, r.status_code, r.text[:1500])
        r.raise_for_status()
    return r.json() if r.content else {}


# ---- docs/magaza/app-store.md ----

def section(text, heading):
    """Başlıktan sonraki, aynı ya da üst düzey bir sonraki başlığa kadar olan metin."""
    level = heading.split(" ")[0]
    start = text.index(heading + "\n") + len(heading) + 1
    stop = re.compile(r"^#{1,%d} " % len(level), re.M).search(text, start)
    return text[start: stop.start() if stop else len(text)].strip()


def texts():
    md = open(DOC, encoding="utf-8").read()
    table = dict(re.findall(r"^\| (Ad|Alt başlık|Anahtar kelimeler|Destek URL|Gizlilik URL|Telif) \| (.+?) \|", md, re.M))
    promo = section(md, "### Tanıtım metni (170)").split("\n\n")[-1].strip()
    t = {
        "name": table["Ad"].strip(),
        "subtitle": table["Alt başlık"].strip(),
        "keywords": table["Anahtar kelimeler"].strip(),
        "supportUrl": table["Destek URL"].strip(),
        "privacyPolicyUrl": table["Gizlilik URL"].strip(),
        "copyright": table["Telif"].strip(),
        "promotionalText": promo,
        "description": section(md, "### Açıklama"),
        "whatsNew": section(md, "### Bu sürümde yenilikler (1.1)"),
        "notes": section(md, "## İnceleme notları (App Review)"),
    }
    limits = {"name": 30, "subtitle": 30, "keywords": 100, "promotionalText": 170, "description": 4000,
              "whatsNew": 4000, "notes": 4000}
    for k, n in limits.items():
        if len(t[k]) > n:
            sys.exit(f"{k} çok uzun: {len(t[k])}/{n}")
    return t


# ---- App Store Connect ----

def version(vs, create=False):
    vers = call("GET", f"/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10")["data"]
    for v in vers:
        if v["attributes"]["versionString"] == vs:
            return v
    if not create:
        return None
    t = texts()
    v = call("POST", "/appStoreVersions", json={"data": {
        "type": "appStoreVersions",
        "attributes": {"platform": "IOS", "versionString": vs, "copyright": t["copyright"], "releaseType": "AFTER_APPROVAL"},
        "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}},
    }})["data"]
    print("Sürüm oluşturuldu:", vs)
    return v


def editable_app_info():
    infos = call("GET", f"/apps/{APP_ID}/appInfos")["data"]
    live = {"READY_FOR_DISTRIBUTION", "READY_FOR_SALE", "REPLACED_WITH_NEW_INFO"}
    for i in infos:
        state = i["attributes"].get("state") or i["attributes"].get("appStoreState")
        if state not in live:
            return i
    sys.exit("Düzenlenebilir uygulama bilgisi yok: " + str([i["attributes"] for i in infos]))


def loc_of(path):
    locs = call("GET", path)["data"]
    return next((l for l in locs if l["attributes"]["locale"] == LOCALE), None) or (locs[0] if locs else None)


def review_detail(v):
    d = call("GET", f"/appStoreVersions/{v['id']}/appStoreReviewDetail").get("data")
    if d:
        return d
    # Yeni sürümde yoksa iletişim bilgileri önceki sürümden kopyalanır
    prev = None
    for o in call("GET", f"/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10")["data"]:
        if o["id"] != v["id"]:
            prev = call("GET", f"/appStoreVersions/{o['id']}/appStoreReviewDetail").get("data")
            if prev:
                break
    keys = ("contactFirstName", "contactLastName", "contactPhone", "contactEmail", "demoAccountRequired")
    attrs = {k: prev["attributes"].get(k) for k in keys} if prev else {"demoAccountRequired": False}
    return call("POST", "/appStoreReviewDetails", json={"data": {
        "type": "appStoreReviewDetails", "attributes": attrs,
        "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}},
    }})["data"]


def show(vs):
    t = texts()
    for k, val in t.items():
        print(f"[{k}] ({len(val)})\n{val}\n")
    v = version(vs)
    if not v:
        print("Sürüm", vs, "henüz yok")
    else:
        a = v["attributes"]
        print("Sürüm:", a["versionString"], a["appStoreState"], a.get("releaseType"), a.get("copyright"))
        b = call("GET", f"/appStoreVersions/{v['id']}/build").get("data")
        print("Bağlı build:", b and b["attributes"]["version"])
        loc = loc_of(f"/appStoreVersions/{v['id']}/appStoreVersionLocalizations")
        if loc:
            la = loc["attributes"]
            for k in ("keywords", "promotionalText", "supportUrl", "whatsNew"):
                print("ASC", k, "=", (la.get(k) or "")[:120].replace("\n", " / "))
            print("ASC açıklama eşleşiyor:", la.get("description") == t["description"])
            for st in call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]:
                shots = call("GET", f"/appScreenshotSets/{st['id']}/appScreenshots")["data"]
                print("Görsel seti:", st["attributes"]["screenshotDisplayType"], len(shots),
                      [(s["attributes"]["fileName"], (s["attributes"].get("assetDeliveryState") or {}).get("state")) for s in shots])
        d = call("GET", f"/appStoreVersions/{v['id']}/appStoreReviewDetail").get("data")
        print("İnceleme notu eşleşiyor:", bool(d) and (d["attributes"].get("notes") or "") == t["notes"])
    info = editable_app_info()
    il = loc_of(f"/appInfos/{info['id']}/appInfoLocalizations")
    print("Uygulama bilgisi:", info["attributes"].get("state"), il and {k: il["attributes"].get(k) for k in ("name", "subtitle", "privacyPolicyUrl")})
    for b in call("GET", f"/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=4&include=preReleaseVersion")["data"]:
        print("Build", b["attributes"]["version"], b["attributes"]["processingState"], b["attributes"].get("usesNonExemptEncryption"))
    for s in call("GET", f"/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS")["data"]:
        print("İnceleme gönderimi:", s["id"], s["attributes"]["state"], s["attributes"].get("submittedDate"))


def prepare(vs):
    t = texts()
    v = version(vs, create=True)
    if v["attributes"]["appStoreState"] not in {"PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"}:
        sys.exit("Sürüm düzenlenemez: " + v["attributes"]["appStoreState"])
    call("PATCH", f"/appStoreVersions/{v['id']}", json={"data": {"type": "appStoreVersions", "id": v["id"], "attributes": {
        "copyright": t["copyright"], "releaseType": "AFTER_APPROVAL"}}})
    loc = loc_of(f"/appStoreVersions/{v['id']}/appStoreVersionLocalizations")
    attrs = {k: t[k] for k in ("description", "keywords", "promotionalText", "supportUrl", "whatsNew")}
    if loc:
        call("PATCH", f"/appStoreVersionLocalizations/{loc['id']}", json={"data": {
            "type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": attrs}})
    else:
        call("POST", "/appStoreVersionLocalizations", json={"data": {
            "type": "appStoreVersionLocalizations", "attributes": {"locale": LOCALE, **attrs},
            "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
    print("Sürüm metinleri yazıldı")
    info = editable_app_info()
    il = loc_of(f"/appInfos/{info['id']}/appInfoLocalizations")
    call("PATCH", f"/appInfoLocalizations/{il['id']}", json={"data": {"type": "appInfoLocalizations", "id": il["id"], "attributes": {
        "name": t["name"], "subtitle": t["subtitle"], "privacyPolicyUrl": t["privacyPolicyUrl"]}}})
    print("Ad ve alt başlık yazıldı:", t["name"], "/", t["subtitle"])
    d = review_detail(v)
    call("PATCH", f"/appStoreReviewDetails/{d['id']}", json={"data": {
        "type": "appStoreReviewDetails", "id": d["id"], "attributes": {"notes": t["notes"]}}})
    print("İnceleme notları yazıldı")
    show(vs)


def send(vs, build_number):
    v = version(vs)
    if not v or v["attributes"]["appStoreState"] not in {"PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"}:
        sys.exit("Sürüm gönderilebilir durumda değil")
    builds = call("GET", f"/builds?filter[app]={APP_ID}&filter[version]={build_number}&include=preReleaseVersion")["data"]
    if not builds:
        sys.exit(f"Build {build_number} bulunamadı")
    b = builds[0]
    if b["attributes"]["processingState"] != "VALID":
        sys.exit(f"Build hazır değil: {b['attributes']['processingState']}")
    if b["attributes"].get("usesNonExemptEncryption") is None:
        call("PATCH", f"/builds/{b['id']}", json={"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}})
    call("PATCH", f"/appStoreVersions/{v['id']}/relationships/build", json={"data": {"type": "builds", "id": b["id"]}})
    print("Build bağlandı:", build_number)
    t = texts()
    d = review_detail(v)
    call("PATCH", f"/appStoreReviewDetails/{d['id']}", json={"data": {
        "type": "appStoreReviewDetails", "id": d["id"], "attributes": {"notes": t["notes"]}}})
    subs = call("GET", f"/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS")["data"]
    sub = next((s for s in subs if s["attributes"]["state"] == "READY_FOR_REVIEW"), None)
    if sub is None:
        sub = call("POST", "/reviewSubmissions", json={"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
                   "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    items = call("GET", f"/reviewSubmissions/{sub['id']}/items?include=appStoreVersion")["data"]
    has = any(((i.get("relationships") or {}).get("appStoreVersion") or {}).get("data", {}) and
              i["relationships"]["appStoreVersion"]["data"]["id"] == v["id"] for i in items)
    if not has:
        call("POST", "/reviewSubmissionItems", json={"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub["id"]}},
            "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
    call("PATCH", f"/reviewSubmissions/{sub['id']}", json={"data": {
        "type": "reviewSubmissions", "id": sub["id"], "attributes": {"submitted": True}}})
    print("İncelemeye gönderildi")
    time.sleep(5)
    show(vs)


if __name__ == "__main__":
    cmd, vs = sys.argv[1], sys.argv[2]
    if cmd == "hazirla":
        prepare(vs)
    elif cmd == "gonder":
        send(vs, sys.argv[3])
    else:
        show(vs)
