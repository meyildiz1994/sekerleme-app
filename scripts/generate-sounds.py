#!/usr/bin/env python3
"""
Şekerleme uyku seslerini sıfırdan üretir (sadece numpy + ffmpeg).

Hiçbir kayıt ya da örnek kullanılmaz: gürültüler matematiksel olarak sentezlenir, ninniler
telif süresi dolmuş (kamu malı) ezgilerin notalarından bu betikle çalınır. Bu yüzden seslerin
tek sahibi projedir; lisans bilgisi assets/sounds/LICENSES.json içindedir.

Çalıştırma:  python3 scripts/generate-sounds.py   (ffmpeg gerekir)
Aynı tohum (seed) ile her seferinde aynı dosyalar üretilir.
"""
import os
import subprocess
import tempfile
import wave

import numpy as np

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')
NOISE_RATE = 22050
MUSIC_RATE = 44100
LOOP_SECONDS = 120
rng = np.random.default_rng(20261130)


def normalize(x, peak=0.5):
    x = x - np.mean(x)
    return x * (peak / (np.max(np.abs(x)) + 1e-9))


def seamless(x, rate, fade_s=2.0):
    """Sonu başa çapraz geçişle bağlar: döngüde tık ya da boşluk duyulmaz."""
    n = int(fade_s * rate)
    head, body, tail = x[:n], x[n:-n], x[-n:]
    t = np.linspace(0, 1, n)
    # Eşit güçte çapraz geçiş (gürültüde ses seviyesi düşmesin)
    joined = tail * np.cos(t * np.pi / 2) + head * np.sin(t * np.pi / 2)
    return np.concatenate([body, joined])


def lowpass(x, rate, cutoff):
    """FFT ile yumuşak alçak geçiren süzgeç"""
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / rate)
    spec *= 1 / np.sqrt(1 + (f / cutoff) ** 4)
    return np.fft.irfft(spec, len(x))


def bandpass(x, rate, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / rate)
    spec *= (1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / np.sqrt(1 + (f / hi) ** 4))
    return np.fft.irfft(spec, len(x))


def colored(n, rate, exponent):
    """1/f^exponent gürültü: 0 beyaz, 1 pembe, 2 kahverengi"""
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / rate)
    f[0] = f[1]
    spec /= f ** (exponent / 2)
    return np.fft.irfft(spec, n)


def noise_len(rate):
    return int((LOOP_SECONDS + 2.0) * rate)


def white():
    n = noise_len(NOISE_RATE)
    # Kulağı yormasın diye en tizler biraz kısılır
    return normalize(lowpass(rng.standard_normal(n), NOISE_RATE, 8000), 0.35)


def pink():
    return normalize(colored(noise_len(NOISE_RATE), NOISE_RATE, 1.0), 0.45)


def brown():
    x = colored(noise_len(NOISE_RATE), NOISE_RATE, 2.0)
    return normalize(bandpass(x, NOISE_RATE, 25, 4000), 0.5)


def rain():
    """Pencereye vuran yağmur: zemin hafif, tek tek damlalar belirgin (gürültülerden ayrışsın)."""
    rate = NOISE_RATE
    n = noise_len(rate)
    bed = bandpass(colored(n, rate, 0.8), rate, 400, 5000)
    drops = np.zeros(n)
    # Küçük, keskin damlalar
    count = int(LOOP_SECONDS * 55)
    pos = rng.integers(0, n - 300, count)
    env = np.exp(-np.arange(300) / 18)
    for p in pos:
        drops[p:p + 300] += env * rng.standard_normal(300) * rng.uniform(0.3, 1.0)
    drops = bandpass(drops, rate, 2000, 9000)
    # Arada iri damlalar: oluktan düşen "tıp" sesleri
    plops = np.zeros(n)
    plen = int(0.06 * rate)
    tt = np.arange(plen) / rate
    for p in rng.integers(0, n - plen, int(LOOP_SECONDS * 3)):
        f = rng.uniform(700, 1400)
        plops[p:p + plen] += np.sin(2 * np.pi * f * tt * (1 + 2.5 * tt)) * np.exp(-tt / 0.012) * rng.uniform(0.4, 1.0)
    t = np.arange(n) / rate
    swell = 1 + 0.2 * np.sin(2 * np.pi * t / 23) + 0.1 * np.sin(2 * np.pi * t / 37)
    mix = 0.45 * normalize(bed, 1) + 0.8 * normalize(drops, 1) + 0.35 * normalize(plops, 1)
    return normalize(mix * swell, 0.45)


def waves():
    """Kıyıya vuran dalgalar: sessizce yaklaşır, köpükle kırılır, çekilirken hışırdar."""
    rate = NOISE_RATE
    n = noise_len(rate)
    t = np.arange(n) / rate
    period = 11.0
    phase = (t / period + 0.08 * np.sin(2 * np.pi * t / 53)) % 1.0
    # Yaklaşma (alçak uğultu yükselir), kırılma (~%45'te), çekilme (tiz köpük hışırtısı söner)
    rise = np.clip(phase / 0.45, 0, 1) ** 2
    crash = np.exp(-((phase - 0.47) / 0.05) ** 2)
    retreat = np.where(phase > 0.45, np.exp(-(phase - 0.45) / 0.18), 0.0)
    rumble = bandpass(colored(n, rate, 1.8), rate, 30, 600)
    surf = bandpass(colored(n, rate, 0.7), rate, 500, 5000)
    foam = bandpass(rng.standard_normal(n), rate, 2500, 8000)
    mix = (
        normalize(rumble, 1) * (0.08 + 0.6 * rise + 0.5 * crash)
        + normalize(surf, 1) * (0.9 * crash + 0.45 * retreat)
        + normalize(foam, 1) * (0.35 * retreat)
    )
    return normalize(lowpass(mix, rate, 7000), 0.5)


def shush():
    rate = NOISE_RATE
    n = noise_len(rate)
    x = bandpass(rng.standard_normal(n), rate, 1800, 6500)
    t = np.arange(n) / rate
    # "Şşşş... şşşş..." yaklaşık 1,6 saniyede bir, nefes gibi
    cycle = (t % 1.6) / 1.6
    env = np.where(cycle < 0.75, np.clip(np.sin(np.pi * cycle / 0.75), 0, None) ** 0.6, 0.0)
    env = lowpass(env, rate, 30)
    return normalize(x * (0.08 + env), 0.35)


def heartbeat():
    rate = NOISE_RATE
    n = noise_len(rate)
    t = np.arange(n) / rate
    out = np.zeros(n)
    beat = 60 / 68  # dakikada 68 atım
    thump_len = int(0.18 * rate)
    tt = np.arange(thump_len) / rate

    def thump(freq, amp):
        return amp * np.sin(2 * np.pi * freq * tt * (1 - 0.3 * tt / tt[-1])) * np.exp(-tt / 0.045)

    lub, dub = thump(55, 1.0), thump(70, 0.7)
    start = 0.0
    while start < t[-1] - 1:
        a = int(start * rate)
        b = int((start + 0.28) * rate)
        out[a:a + thump_len] += lub
        out[b:b + thump_len] += dub
        start += beat
    # Rahim içi gibi boğuk bir zemin
    bed = bandpass(colored(n, rate, 1.6), rate, 30, 500)
    return normalize(lowpass(out, rate, 300) + 0.25 * normalize(bed, 1), 0.6)


def _hum(t, f0, harmonics, wobble=0.004, wobble_hz=0.13):
    """Motor uğultusu: hafif dalgalanan temel frekans ve harmonikleri"""
    drift = 1 + wobble * np.sin(2 * np.pi * wobble_hz * t) + 0.5 * wobble * np.sin(2 * np.pi * 0.071 * t)
    phase = 2 * np.pi * f0 * np.cumsum(drift) / NOISE_RATE
    return sum(a * np.sin(k * phase) for k, a in harmonics)


def hair_dryer():
    """Saç kurutma makinesi: sıcak hava hışırtısı ve arkada motor vınlaması"""
    rate = NOISE_RATE
    n = noise_len(rate)
    t = np.arange(n) / rate
    air = bandpass(colored(n, rate, 0.6), rate, 250, 7000)
    motor = _hum(t, 185, [(1, 1), (2, 0.5), (3, 0.3), (5, 0.12)])
    return normalize(0.85 * normalize(air, 1) + 0.12 * normalize(motor, 1), 0.4)


def vacuum():
    """Elektrikli süpürge: emiş gürültüsü ve tiz motor sesi"""
    rate = NOISE_RATE
    n = noise_len(rate)
    t = np.arange(n) / rate
    suction = bandpass(colored(n, rate, 0.9), rate, 120, 5000)
    whine = _hum(t, 410, [(1, 0.6), (2, 1), (3, 0.35), (4, 0.2)], wobble=0.006)
    body = bandpass(rng.standard_normal(n), rate, 700, 1600)
    mix = normalize(suction, 1) + 0.14 * normalize(whine, 1) + 0.3 * normalize(body, 1)
    return normalize(lowpass(mix, rate, 6500), 0.4)


def washing_machine():
    """Çamaşır makinesi: dönen tamburda çalkalanan su, boğuk motor ve hafif tık tık"""
    rate = NOISE_RATE
    n = noise_len(rate)
    t = np.arange(n) / rate
    turn = 2.6  # tamburun bir turu (sn)
    phase = (t % turn) / turn
    slosh_env = np.exp(-((phase - 0.35) / 0.12) ** 2) + 0.6 * np.exp(-((phase - 0.8) / 0.1) ** 2)
    water = bandpass(colored(n, rate, 1.2), rate, 150, 2500) * (0.25 + slosh_env)
    motor = _hum(t, 48, [(1, 1), (2, 0.6), (3, 0.2)], wobble=0.01)
    rumble = bandpass(colored(n, rate, 2.0), rate, 25, 220) * (0.8 + 0.3 * np.sin(2 * np.pi * t / turn))
    clicks = np.zeros(n)
    clen = int(0.03 * rate)
    ct = np.arange(clen) / rate
    for start in np.arange(0.9, t[-1] - 1, turn):
        a = int(start * rate)
        clicks[a:a + clen] += np.sin(2 * np.pi * 320 * ct) * np.exp(-ct / 0.006)
    mix = normalize(water, 1) + 0.35 * normalize(motor, 1) + 0.6 * normalize(rumble, 1) + 0.12 * normalize(clicks, 1)
    return normalize(lowpass(mix, rate, 4000), 0.5)


def car():
    """Araba yolculuğu: motorun derin uğultusu ve asfaltın yumuşak hışırtısı"""
    rate = NOISE_RATE
    n = noise_len(rate)
    t = np.arange(n) / rate
    engine = _hum(t, 38, [(1, 1), (2, 0.7), (3, 0.3), (4, 0.15)], wobble=0.03, wobble_hz=0.05)
    road = bandpass(colored(n, rate, 1.4), rate, 60, 1400)
    road *= 1 + 0.12 * np.sin(2 * np.pi * t / 17) + 0.08 * np.sin(2 * np.pi * t / 29)
    wind = bandpass(colored(n, rate, 1.0), rate, 400, 3000) * (0.5 + 0.2 * np.sin(2 * np.pi * t / 41))
    mix = 0.35 * normalize(engine, 1) + normalize(road, 1) + 0.25 * normalize(wind, 1)
    return normalize(lowpass(mix, rate, 3500), 0.5)


# ---------------------------------------------------------------------------
# Ninniler: müzik kutusu tınısı
# ---------------------------------------------------------------------------

NOTES = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}


def freq(note):
    """'C4', 'G#4', 'C5' gibi nota adından frekans (A4 = 440 Hz)"""
    name, octave = note[:-1], int(note[-1])
    semis = NOTES[name[0]] + (1 if '#' in name else 0) + (octave - 4) * 12
    return 440 * 2 ** (semis / 12)


def music_box(f, dur, rate):
    length = dur + 1.8
    t = np.arange(int(length * rate)) / rate
    tone = (
        np.sin(2 * np.pi * f * t)
        + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4)
        + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.2)
    )
    env = np.minimum(1, t / 0.004) * np.exp(-t / 0.9)
    return tone * env


def render(melody, bpm, rate=MUSIC_RATE, repeats=3, gap_beats=3):
    beat = 60 / bpm
    total_beats = sum(d for _, d in melody)
    song_len = (total_beats + gap_beats) * beat
    out = np.zeros(int((song_len * repeats + 4) * rate))
    pos = 0.0
    for _ in range(repeats):
        for note, d in melody:
            if note != 'R':
                tone = music_box(freq(note), d * beat, rate)
                a = int(pos * rate)
                out[a:a + len(tone)] += tone[: len(out) - a]
            pos += d * beat
        pos += gap_beats * beat
    # Basit yankı: odada çalıyormuş gibi yumuşatır
    for delay, gain in ((0.11, 0.25), (0.23, 0.15), (0.37, 0.08)):
        d = int(delay * rate)
        out[d:] += gain * out[:-d].copy()
    out = lowpass(out, rate, 5000)
    fade = int(3 * rate)
    out[-fade:] *= np.linspace(1, 0, fade)
    return normalize(out, 0.45)


# Brahms, "Wiegenlied" Op. 49 No. 4 (1868). Besteci 1897'de öldü: kamu malı.
BRAHMS = [
    ('E4', .5), ('E4', .5), ('G4', 2), ('E4', .5), ('E4', .5), ('G4', 2),
    ('E4', .5), ('G4', .5), ('C5', 1), ('B4', 1.5), ('A4', .5), ('A4', 1), ('G4', 1),
    ('D4', .5), ('E4', .5), ('F4', 1), ('D4', 1), ('D4', .5), ('E4', .5), ('F4', 2),
    ('D4', .5), ('F4', .5), ('B4', .5), ('A4', .5), ('G4', 1), ('B4', 1), ('C5', 2),
    ('C4', .5), ('C4', .5), ('C5', 2), ('A4', .5), ('F4', .5), ('G4', 2),
    ('E4', .5), ('C4', .5), ('F4', 1), ('G4', 1), ('A4', 1), ('G4', 2),
    ('C4', .5), ('C4', .5), ('C5', 2), ('A4', .5), ('F4', .5), ('G4', 2),
    ('E4', .5), ('C4', .5), ('F4', 1), ('E4', 1), ('D4', 1), ('C4', 2),
]

# "Ah! vous dirai-je, maman" (18. yy Fransız halk ezgisi; "Twinkle, Twinkle, Little Star"): kamu malı.
TWINKLE = [
    (n, 1) if i % 7 != 6 else (n, 2)
    for i, n in enumerate(
        'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 '
        'G4 G4 F4 F4 E4 E4 D4 G4 G4 F4 F4 E4 E4 D4 '
        'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4'.split()
    )
]


def encode(samples, rate, name, bitrate):
    pcm = (np.clip(samples, -1, 1) * 32767).astype('<i2')
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
        path = tmp.name
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())
    target = os.path.join(OUT, f'{name}.m4a')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-c:a', 'aac', '-b:a', bitrate, '-map_metadata', '-1', target],
        check=True,
    )
    os.remove(path)
    print(f'{name}.m4a  {os.path.getsize(target) // 1024} KB')


NOISES = (
        ('beyaz-gurultu', white),
        ('pembe-gurultu', pink),
        ('kahverengi-gurultu', brown),
        ('yagmur', rain),
        ('dalgalar', waves),
        ('sss', shush),
        ('kalp-atisi', heartbeat),
        ('sac-kurutma', hair_dryer),
        ('supurge', vacuum),
        ('camasir-makinesi', washing_machine),
        ('araba', car),
)


def main(only=None):
    """Hepsini ya da sadece adı verilenleri üretir: python3 scripts/generate-sounds.py araba supurge"""
    os.makedirs(OUT, exist_ok=True)
    for name, make in NOISES:
        if not only or name in only:
            encode(seamless(make(), NOISE_RATE), NOISE_RATE, name, '64k')
    if not only or 'ninni-brahms' in only:
        encode(render(BRAHMS, 66), MUSIC_RATE, 'ninni-brahms', '96k')
    if not only or 'ninni-yildiz' in only:
        encode(render(TWINKLE, 80), MUSIC_RATE, 'ninni-yildiz', '96k')


if __name__ == '__main__':
    import sys

    main(set(sys.argv[1:]) or None)
