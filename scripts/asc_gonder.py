"""Reddedilen sürümü yeniden incelemeye gönderir (App Store Connect API).

GitHub Actions'taki "App Review gönder" iş akışı çalıştırır. Anahtar ASC_API_KEY_P8'den gelir.

  python scripts/asc_gonder.py durum               # sadece durumu yazar, hiçbir şey değiştirmez
  python scripts/asc_gonder.py gonder BUILD VIDEO  # build'i sürüme bağlar, notları yazar, gönderir
VIDEO bir link ya da depodaki bir dosya yolu olabilir; dosyaysa App Review eki olarak yüklenir.
"""

import hashlib
import os
import sys
import time

import jwt
import requests

API = "https://api.appstoreconnect.apple.com/v1"
APP_ID = os.environ.get("ASC_APP_ID", "6840787403")
KEY_ID = os.environ["ASC_KEY_ID"]
ISSUER = os.environ["ASC_ISSUER_ID"]
KEY = open(os.environ["ASC_KEY_PATH"]).read()

NOTES = """Thank you for the review. Both issues are fixed in this build.

Guideline 2.3.10: All iPhone screenshots were replaced. The placeholder status bar was removed and replaced with a standard iOS status bar. The app is iPhone-only (no iPad support declared).

Guideline 2.1 (App Tracking Transparency): In build 8 the ATT request was shown only 24 hours after first launch, together with ad loading, so it did not appear during review. In this build the ATT request is shown right after the first setup screens are completed (and on launch for existing users), while the app is active and before the ad SDK is initialized or any data that could be used for tracking is collected. Users who decline can use the whole app; ads are then non-personalized.

Screen recording on a physical iPhone (fresh install, ATT request, flow after the request): {video}

Steps: install the app > "Başlayalım" > accept the two privacy checkboxes > "Devam" > enter a name > "Devam" > enter a birth date > "Kaydet ve başla". The ATT request appears right after."""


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


def version():
    versions = call("GET", f"/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&include=build")
    v = versions["data"][0]
    build = next((i for i in versions.get("included", []) if i["type"] == "builds"), None)
    return v, build


def submissions():
    return call("GET", f"/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&include=items")


def show():
    v, build = version()
    print("Sürüm:", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    print("Bağlı build:", build and build["attributes"]["version"])
    detail = call("GET", f"/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]
    print("Notlar:", (detail["attributes"].get("notes") or "")[:200])
    for s in submissions()["data"]:
        print("İnceleme gönderimi:", s["id"], s["attributes"]["state"], s["attributes"].get("submittedDate"))
    for loc in call("GET", f"/appStoreVersions/{v['id']}/appStoreVersionLocalizations")["data"]:
        a = loc["attributes"]
        print("Dil:", a["locale"], "açıklama", bool(a.get("description")), "anahtar", bool(a.get("keywords")),
              "destek", a.get("supportUrl"), "yenilikler", a.get("whatsNew"))
        for st in call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]:
            for shot in call("GET", f"/appScreenshotSets/{st['id']}/appScreenshots")["data"]:
                ds = shot["attributes"].get("assetDeliveryState") or {}
                print("  ", st["attributes"]["screenshotDisplayType"], shot["attributes"]["fileName"], ds.get("state"), ds.get("errors") or "")
    for att in call("GET", f"/appStoreReviewDetails/{detail['id']}/appStoreReviewAttachments")["data"]:
        print("Ek:", att["attributes"]["fileName"], (att["attributes"].get("assetDeliveryState") or {}).get("state"))
    print("Sürüm özellikleri:", {k: v["attributes"].get(k) for k in ("releaseType", "copyright", "usesIdfa", "downloadable")})
    for b in call("GET", f"/builds?filter[app]={APP_ID}&sort=-uploadedDate&limit=3")["data"]:
        print("Build", b["attributes"]["version"], b["attributes"]["processingState"])


def attach(detail_id, path):
    """Ekran kaydını App Review bilgilerine ek olarak yükler (eski ekleri kaldırır)."""
    for old in call("GET", f"/appStoreReviewDetails/{detail_id}/appStoreReviewAttachments")["data"]:
        same = old["attributes"]["fileName"] == os.path.basename(path)
        if same and (old["attributes"].get("assetDeliveryState") or {}).get("state") == "COMPLETE":
            print("Video eki zaten yüklü")
            return
        call("DELETE", f"/appStoreReviewAttachments/{old['id']}")
    data = open(path, "rb").read()
    att = call("POST", "/appStoreReviewAttachments", json={"data": {
        "type": "appStoreReviewAttachments",
        "attributes": {"fileName": os.path.basename(path), "fileSize": len(data)},
        "relationships": {"appStoreReviewDetail": {"data": {"type": "appStoreReviewDetails", "id": detail_id}}},
    }})["data"]
    for op in att["attributes"]["uploadOperations"]:
        headers = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        r = requests.request(op["method"], op["url"], headers=headers,
                             data=data[op["offset"]: op["offset"] + op["length"]], timeout=300)
        r.raise_for_status()
    call("PATCH", f"/appStoreReviewAttachments/{att['id']}", json={"data": {
        "type": "appStoreReviewAttachments", "id": att["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    for _ in range(30):
        time.sleep(10)
        state = (call("GET", f"/appStoreReviewAttachments/{att['id']}")["data"]["attributes"].get("assetDeliveryState") or {})
        print("Ek durumu:", state.get("state"), state.get("errors") or "")
        if state.get("state") == "COMPLETE":
            print("Video eki yüklendi")
            return
        if state.get("state") == "FAILED":
            sys.exit("Video eki işlenemedi")
    sys.exit("Video eki zamanında işlenmedi")


def send(build_number, video):
    v, _ = version()
    state = v["attributes"]["appStoreState"]
    if state not in {"REJECTED", "METADATA_REJECTED", "DEVELOPER_REJECTED", "PREPARE_FOR_SUBMISSION"}:
        sys.exit(f"Sürüm gönderilebilir durumda değil: {state}")
    builds = call("GET", f"/builds?filter[app]={APP_ID}&filter[version]={build_number}")["data"]
    if not builds:
        sys.exit(f"Build {build_number} bulunamadı")
    build = builds[0]
    if build["attributes"]["processingState"] != "VALID":
        sys.exit(f"Build {build_number} henüz hazır değil: {build['attributes']['processingState']}")

    call("PATCH", f"/appStoreVersions/{v['id']}/relationships/build", json={"data": {"type": "builds", "id": build["id"]}})
    print("Build bağlandı:", build_number)

    detail = call("GET", f"/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]
    if os.path.isfile(video):
        attach(detail["id"], video)
        video = "attached to App Review Information (attachment)."
    # Mevcut notlar (giriş talimatları) korunur, cevap metni altına eklenir
    old = (detail["attributes"].get("notes") or "").split("\n\n---\n\n")[0].strip()
    notes = (old + "\n\n---\n\n" if old else "") + NOTES.format(video=video)
    call("PATCH", f"/appStoreReviewDetails/{detail['id']}", json={"data": {
        "type": "appStoreReviewDetails", "id": detail["id"], "attributes": {"notes": notes[:4000]}}})
    print("İnceleme notları yazıldı")

    subs = submissions()["data"]
    open_sub = next((s for s in subs if s["attributes"]["state"] in {"UNRESOLVED_ISSUES", "READY_FOR_REVIEW"}), None)
    if open_sub is None:
        sys.exit("Açık inceleme gönderimi yok: " + str([s["attributes"]["state"] for s in subs]))
    items = call("GET", f"/reviewSubmissions/{open_sub['id']}/items?include=appStoreVersion")["data"]
    print("Gönderimdeki öğeler:", [(i["id"], i["attributes"].get("state"),
                                   ((i.get("relationships") or {}).get("appStoreVersion") or {}).get("data")) for i in items])
    # Reddedilen öğeler "çözüldü" olarak işaretlenir (App Store Connect'teki "Yeniden gönder" ile aynı)
    for i in items:
        if i["attributes"].get("state") == "REJECTED":
            call("PATCH", f"/reviewSubmissionItems/{i['id']}", json={"data": {
                "type": "reviewSubmissionItems", "id": i["id"], "attributes": {"resolved": True}}})
            print("Reddedilen öğe çözüldü olarak işaretlendi")
    call("PATCH", f"/reviewSubmissions/{open_sub['id']}", json={"data": {
        "type": "reviewSubmissions", "id": open_sub["id"], "attributes": {"submitted": True}}})
    print("Yeniden incelemeye gönderildi")
    time.sleep(5)
    show()


if __name__ == "__main__":
    if sys.argv[1:2] == ["gonder"]:
        send(sys.argv[2], sys.argv[3])
    else:
        show()
