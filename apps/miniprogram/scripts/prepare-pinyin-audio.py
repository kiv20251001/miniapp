# 整理「拼音听写」的音节录音：python3 scripts/prepare-pinyin-audio.py
#
# 主录音：davinfifield/mp3-chinese-pinyin-sound（The Unlicense，公有领域，一个人读的 ma1.mp3）。
# 这套里缺的、以及 shen4 / sheng4（原文件几乎是平的，却标成四声）改用 audio-cmn 里 Chen Wang 的录音补上。
# ong 不能单独成音节，两套录音都没有。用同一个人读的 dong，从韵母开始的地方切开，只给拼读时当韵母。
# 每个文件去掉首尾静音、统一响度，转成 22.05kHz 单声道 64kbps。轻声不制作，播放时用一声。
#
# 准备（只要做一次）：
#   cd apps/miniprogram/.cache
#   git clone --depth 1 https://github.com/davinfifield/mp3-chinese-pinyin-sound.git pinyin-dav
#   git clone --depth 1 --filter=blob:none --sparse https://github.com/hugolpz/audio-cmn.git pinyin-src
#   cd pinyin-src && git sparse-checkout set 64k/syllabs
#   cd ../.. && node scripts/build-pinyin-audio.mjs   # 先生成音节表；没有整理好的录音时会在这里停住
#   python3 -m venv .cache/pinyin-venv && .cache/pinyin-venv/bin/pip install numpy miniaudio praat-parselmouth lameenc
#   .cache/pinyin-venv/bin/python scripts/prepare-pinyin-audio.py
#   node scripts/build-pinyin-audio.mjs
import json, os, re, sys

import lameenc
import miniaudio
import numpy as np
import parselmouth

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
DAV = os.path.join(ROOT, '.cache/pinyin-dav/mp3')
CMN = os.path.join(ROOT, '.cache/pinyin-src/64k/syllabs')
OUT = os.path.join(ROOT, '.cache/pinyin-clean')
TABLE = os.path.join(ROOT, 'src/subpinyin/syllables.ts')
RATE = 22050

# davinfifield 把 ü 写成 uu
DAV_ALIAS = {'lv': 'luu', 'lve': 'luue', 'nv': 'nuu', 'nve': 'nuue'}
# 原录音声调是错的：整段几乎平着读，文件名却是四声
BAD = {'shen4', 'sheng4'}
# 拼读要用、但不是音节的韵母：从哪个音节上切下来
CUT = {'ong': 'dong'}
# 换了声音也必须四个声调方向对，用来卡住打包
CHECK_BASES = ['a', 'ma', 'zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si']
# 叹词，两套录音都没有，不制作
SKIP = {'yo'}


def decode(path):
    data = miniaudio.decode_file(path, output_format=miniaudio.SampleFormat.FLOAT32, nchannels=1, sample_rate=RATE)
    return np.asarray(data.samples, dtype=np.float64)


def frame_rms(x, hop=int(RATE * 0.01)):
    n = len(x) // hop
    if n == 0:
        return np.zeros(1), hop
    frames = x[: n * hop].reshape(n, hop)
    return np.sqrt((frames ** 2).mean(axis=1) + 1e-12), hop


def voiced_span(x):
    snd = parselmouth.Sound(x, sampling_frequency=RATE)
    pitch = snd.to_pitch_ac(time_step=0.01, pitch_floor=70, pitch_ceiling=500)
    times, freq = pitch.xs(), pitch.selected_array['frequency']
    idx = np.where(freq > 0)[0]
    if len(idx) < 3:
        return None
    return float(times[idx[0]]), float(times[idx[-1]])


def trim(x):
    rms, hop = frame_rms(x)
    gate = max(float(rms.max()) * 10 ** (-34 / 20), 1e-4)
    on = np.where(rms > gate)[0]
    if not len(on):
        return x
    start = max(0, on[0] * hop - int(0.02 * RATE))
    end = min(len(x), (on[-1] + 1) * hop + int(0.05 * RATE))
    return x[start:end].copy()


def cut_initial(x):
    """从浊音（韵母）开始留，声母在这之前。"""
    span = voiced_span(x)
    if not span:
        return x
    at = max(0, int(span[0] * RATE))
    return x[at:].copy()


def fade(x, inn=0.008, out=0.025):
    y = x.copy()
    a, b = min(len(y), int(inn * RATE)), min(len(y), int(out * RATE))
    if a:
        y[:a] *= np.linspace(0, 1, a)
    if b:
        y[-b:] *= np.linspace(1, 0, b)
    return y


def loud(x, target_db=-16.0):
    rms, _ = frame_rms(x)
    level = float(np.percentile(rms, 90))
    if level <= 0:
        return x
    y = x * (10 ** (target_db / 20) / level)
    peak = float(np.abs(y).max())
    return y * (0.95 / peak) if peak > 0.95 else y


def encode(x, path):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(64)
    enc.set_in_sample_rate(RATE)
    enc.set_channels(1)
    enc.set_quality(2)
    with open(path, 'wb') as fh:
        fh.write(enc.encode(pcm) + enc.flush())


def hz_shape(x):
    """五个点的音高（Hz）。用来看同一音节四个声调的方向，不跟别人比绝对音高。"""
    snd = parselmouth.Sound(x, sampling_frequency=RATE)
    freq = snd.to_pitch_ac(time_step=0.01, pitch_floor=70, pitch_ceiling=500).selected_array['frequency']
    voiced = freq[freq > 0]
    if len(voiced) < 6:
        return None
    edge = max(1, len(voiced) // 10)
    voiced = voiced[edge:len(voiced) - edge] if len(voiced) - 2 * edge >= 5 else voiced
    return np.array([float(np.median(part)) for part in np.array_split(voiced, 5)])


def without_onset_spike(shape):
    """声母爆破会在最前面冒出一个假的高音，不拿它判断声调。"""
    while len(shape) > 3 and abs(12 * np.log2(shape[0] / shape[1])) > 4:
        shape = shape[1:]
    return shape


def semitone_span(shape):
    return 12 * np.log2(shape[-1] / shape[0])


def shape_span(shape):
    return 12 * np.log2(shape.max() / shape.min())


def main():
    if not os.path.isdir(DAV) or not os.path.isdir(CMN):
        sys.exit(f'缺少录音。dav：{DAV}，audio-cmn：{CMN}。按文件开头的说明克隆。')
    table = re.search(r'new Set\("([^"]+)"', open(TABLE, encoding='utf-8').read()).group(1).split(' ')
    bases = [base for base in table if base not in CUT and base not in SKIP]
    dav = {name[:-4]: os.path.join(DAV, name) for name in os.listdir(DAV) if name.endswith('.mp3')}
    cmn = {}
    for name in os.listdir(CMN):
        match = re.match(r'^cmn-([a-z]+[1-5])\.mp3$', name)
        if match:
            cmn[match.group(1)] = os.path.join(CMN, name)

    def dav_path(base, tone):
        return dav.get(f'{DAV_ALIAS.get(base, base)}{tone}')

    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.endswith('.mp3') or old == 'report.json':
            os.remove(os.path.join(OUT, old))

    report = {'dav': [], 'cmn': [], 'cut': {}, 'missing': []}
    samples = {}

    def store(key, audio, source):
        y = fade(loud(trim(audio)))
        if len(y) < int(0.12 * RATE):
            report['missing'].append(key)
            return
        samples[key] = y
        report[source].append(key) if source != 'cut' else None

    for base in bases:
        for tone in (1, 2, 3, 4):
            key = f'{base}{tone}'
            path = None if key in BAD else dav_path(base, tone)
            if path:
                store(key, decode(path), 'dav')
                continue
            fallback = cmn.get(key)
            if fallback:
                store(key, decode(fallback), 'cmn')
                continue
            report['missing'].append(key)

    for base, donor in CUT.items():
        for tone in (1, 2, 3, 4):
            key, src = f'{base}{tone}', f'{donor}{tone}'
            path = dav.get(src)
            if not path:
                report['missing'].append(key)
                continue
            store(key, cut_initial(decode(path)), 'dav')
            report['cut'][key] = src

    if report['missing']:
        print('缺录音：', ' '.join(report['missing']))

    bad_check = []
    for base in CHECK_BASES:
        shapes = {tone: hz_shape(samples[f'{base}{tone}']) for tone in (1, 2, 3, 4) if f'{base}{tone}' in samples}
        if len(shapes) < 4:
            bad_check.append((base, '缺声调', sorted(shapes)))
            continue
        shapes = {tone: without_onset_spike(shapes[tone]) for tone in shapes}
        tone3 = shapes[3]
        dip = int(np.argmin(tone3))
        tone3_dips = 0 < dip < 4 and tone3[dip] < tone3[0] * 0.94 and tone3[dip] <= tone3[-1]
        ok = shape_span(shapes[1]) < 4 and semitone_span(shapes[2]) > 1.2 and semitone_span(shapes[4]) < -1.5 and tone3_dips
        if not ok:
            shown = {tone: [round(float(v), 1) for v in shapes[tone]] for tone in shapes}
            bad_check.append((base, shown, {
                'flat': round(shape_span(shapes[1]), 1),
                'rise': round(semitone_span(shapes[2]), 1),
                'fall': round(semitone_span(shapes[4]), 1),
                'dip': tone3_dips,
            }))
    if bad_check:
        for item in bad_check:
            print('声调没对上', item)
        sys.exit('zhi / chi / shi / ri 或 a、ma 的四个声调方向不对，没有写文件')

    for key, audio in samples.items():
        encode(audio, os.path.join(OUT, f'{key}.mp3'))
    summary = {
        'count': len(samples),
        'cmn': sorted(report['cmn']),
        'cut': report['cut'],
        'missing': report['missing'],
    }
    with open(os.path.join(OUT, 'report.json'), 'w', encoding='utf-8') as fh:
        json.dump(summary, fh, ensure_ascii=False, indent=1)
    print(f'写好 {len(samples)} 个读音到 {OUT}')
    print(f'用 audio-cmn 补的 {len(report["cmn"])} 个：{" ".join(sorted(report["cmn"]))}')
    print(f'从音节里切出来的韵母：{" ".join(f"{k}←{v}" for k, v in sorted(report["cut"].items()))}')


main()
