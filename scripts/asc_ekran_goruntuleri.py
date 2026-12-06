"""App Store ekran görüntülerini App Store Connect API ile yükler.

GitHub Actions'taki "Mağaza ekran görüntüleri" iş akışı çalıştırır. Anahtar
ASC_API_KEY_P8 gizli değişkeninden gelir; bu dosyada anahtar yok.

Hazırlanan (PREPARE_FOR_SUBMISSION) iOS sürümünün her dilinde 6,9 inç
(APP_IPHONE_67) setini docs/magaza/ekran-goruntuleri/*.png ile değiştirir.
"""

import glob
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
DISPLAY = "APP_IPHONE_67"
FILES = sorted(glob.glob(os.path.join(os.path.dirname(__file__), "..", "docs", "magaza", "ekran-goruntuleri", "*.png")))


def token():
    now = int(time.time())
    return jwt.encode(
        {"iss": ISSUER, "iat": now, "exp": now + 900, "aud": "appstoreconnect-v1"},
        KEY,
        algorithm="ES256",
        headers={"kid": KEY_ID, "typ": "JWT"},
    )


def call(method, path, **kw):
    url = path if path.startswith("http") else API + path
    r = requests.request(method, url, headers={"Authorization": f"Bearer {token()}"}, timeout=60, **kw)
    if r.status_code >= 400:
        print(method, path, r.status_code, r.text[:800])
        r.raise_for_status()
    return r.json() if r.content else {}


IAP_ID = os.environ.get("ASC_IAP_ID", "6840787472")
IAP_FILE = os.path.join(os.path.dirname(__file__), "..", "docs", "magaza", "iap", "premium-inceleme.png")


def upload(path, ops):
    data = open(path, "rb").read()
    for op in ops:
        headers = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        chunk = data[op["offset"]: op["offset"] + op["length"]]
        r = requests.request(op["method"], op["url"], headers=headers, data=chunk, timeout=120)
        r.raise_for_status()
    return hashlib.md5(data).hexdigest()


def iap_review_screenshot():
    """Uygulama içi satın almanın inceleme görselini (Premium ekranı) yükler."""
    old = call("GET", f"https://api.appstoreconnect.apple.com/v2/inAppPurchases/{IAP_ID}/appStoreReviewScreenshot").get("data")
    if old:
        call("DELETE", f"/inAppPurchaseAppStoreReviewScreenshots/{old['id']}")
    size = os.path.getsize(IAP_FILE)
    shot = call("POST", "/inAppPurchaseAppStoreReviewScreenshots", json={"data": {
        "type": "inAppPurchaseAppStoreReviewScreenshots",
        "attributes": {"fileName": "sekerleme-premium.png", "fileSize": size},
        "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IAP_ID}}},
    }})["data"]
    checksum = upload(IAP_FILE, shot["attributes"]["uploadOperations"])
    call("PATCH", f"/inAppPurchaseAppStoreReviewScreenshots/{shot['id']}", json={"data": {
        "type": "inAppPurchaseAppStoreReviewScreenshots", "id": shot["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": checksum},
    }})
    time.sleep(15)
    state = call("GET", f"/inAppPurchaseAppStoreReviewScreenshots/{shot['id']}")["data"]["attributes"].get("assetDeliveryState") or {}
    print("IAP inceleme görseli:", state.get("state"), state.get("errors") or "")
    if state.get("state") == "FAILED":
        sys.exit("IAP görseli işlenemedi")


def main():
    if "iap" in sys.argv[1:]:
        iap_review_screenshot()
        return
    if not FILES:
        sys.exit("Ekran görüntüsü bulunamadı")
    versions = call("GET", f"/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS")["data"]
    # Reddedilen sürümün görselleri de değiştirilebilir (yeniden gönderim için)
    editable_states = {"PREPARE_FOR_SUBMISSION", "REJECTED", "METADATA_REJECTED", "DEVELOPER_REJECTED"}
    editable = [v for v in versions if v["attributes"]["appStoreState"] in editable_states]
    if not editable:
        sys.exit("Düzenlenebilir sürüm yok: " + str([v["attributes"]["appStoreState"] for v in versions]))
    version = editable[0]
    print("Sürüm", version["attributes"]["versionString"])

    locs = call("GET", f"/appStoreVersions/{version['id']}/appStoreVersionLocalizations")["data"]
    for loc in locs:
        locale = loc["attributes"]["locale"]
        sets = call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]
        for other in sets:
            if other["attributes"]["screenshotDisplayType"] != DISPLAY:
                n = len(call("GET", f"/appScreenshotSets/{other['id']}/appScreenshots")["data"])
                print(locale, "diğer set:", other["attributes"]["screenshotDisplayType"], n, "görsel")
        target = next((s for s in sets if s["attributes"]["screenshotDisplayType"] == DISPLAY), None)
        if target is None:
            target = call("POST", "/appScreenshotSets", json={"data": {
                "type": "appScreenshotSets",
                "attributes": {"screenshotDisplayType": DISPLAY},
                "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}},
            }})["data"]
        # Setteki eski görüntüleri kaldır (yalnızca bu 6,9 inç seti).
        for old in call("GET", f"/appScreenshotSets/{target['id']}/appScreenshots")["data"]:
            call("DELETE", f"/appScreenshots/{old['id']}")

        for path in FILES:
            data = open(path, "rb").read()
            name = f"sekerleme-{os.path.basename(path)}"
            shot = call("POST", "/appScreenshots", json={"data": {
                "type": "appScreenshots",
                "attributes": {"fileName": name, "fileSize": len(data)},
                "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": target["id"]}}},
            }})["data"]
            for op in shot["attributes"]["uploadOperations"]:
                headers = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
                chunk = data[op["offset"]: op["offset"] + op["length"]]
                r = requests.request(op["method"], op["url"], headers=headers, data=chunk, timeout=120)
                r.raise_for_status()
            call("PATCH", f"/appScreenshots/{shot['id']}", json={"data": {
                "type": "appScreenshots", "id": shot["id"],
                "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()},
            }})
            print(locale, name, "yüklendi")

    # İşlenmeyi bekle ve sonucu yaz.
    time.sleep(20)
    bad = 0
    for loc in locs:
        for s in call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]:
            if s["attributes"]["screenshotDisplayType"] != DISPLAY:
                continue
            for shot in call("GET", f"/appScreenshotSets/{s['id']}/appScreenshots")["data"]:
                state = (shot["attributes"].get("assetDeliveryState") or {})
                print(loc["attributes"]["locale"], shot["attributes"]["fileName"], state.get("state"), state.get("errors") or "")
                bad += state.get("state") == "FAILED"
    if bad:
        sys.exit(f"{bad} görüntü işlenemedi")


if __name__ == "__main__":
    main()
