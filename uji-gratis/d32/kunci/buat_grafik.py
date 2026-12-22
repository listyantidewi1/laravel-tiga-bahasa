# RAHASIA (jangan di-push sebelum semua peserta selesai): membuat 4 gambar tugas G uji D32
# dan kunci jawabannya. Pakai: python3 buat_grafik.py <folder gambar keluaran>
import json, sys, heapq
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager

keluar = Path(sys.argv[1]); keluar.mkdir(parents=True, exist_ok=True)
for f in font_manager.findSystemFonts():
    if 'Inter' in f: font_manager.fontManager.addfont(f)
plt.rcParams.update({'font.family': 'Inter', 'font.size': 11})
rng = np.random.default_rng(3206)
kunci = {}

# ---------- Gambar 1: penjualan mingguan 8 menu, 24 minggu ----------
M = 24
w = np.arange(1, M + 1)
libur = (w == 12) | (w == 13)
def seri(dasar, tren, amp, fase, nois):
    y = dasar + tren * (w - 1) + amp * np.sin(w / 3.1 + fase) + rng.normal(0, nois, M)
    return y
menu = {
    'Es teh':      seri(118, 0.9, 10, 0.3, 3),
    'Nasi pecel':  seri(92, -1.1, 6, 1.2, 3),
    'Mi goreng':   seri(70, 1.4, 7, 2.0, 3),
    'Bakso':       seri(84, 0.2, 14, 0.0, 3),
    'Soto ayam':   seri(80, 0.3, 12, 2.6, 3),
    'Gorengan':    seri(105, -0.6, 9, 4.0, 3),
    'Es jeruk':    seri(46, 1.2, 8, 3.3, 3),
    'Roti bakar':  seri(38, 0.5, 5, 5.0, 2.5),
}
for k in menu:
    y = menu[k]
    y[libur] *= {'Es teh': 0.5, 'Gorengan': 0.25, 'Nasi pecel': 0.55, 'Mi goreng': 0.5,
                 'Bakso': 0.45, 'Soto ayam': 0.5, 'Es jeruk': 0.6, 'Roti bakar': 0.7}[k]
    menu[k] = np.round(y).astype(int)
# soal
nilai7 = {k: v[6] for k, v in menu.items()}
urut7 = sorted(nilai7.items(), key=lambda x: -x[1])
assert urut7[0][1] - urut7[1][1] >= 6, urut7
kunci['1'] = {'jawab': urut7[0][0], 'jenis': 'kategori', 'catatan': f'minggu 7: {urut7[:3]}'}
kunci['2'] = {'jawab': int(menu['Es teh'][17]), 'toleransi': 5, 'jenis': 'angka'}
d = menu['Mi goreng'] - menu['Nasi pecel']
silang = [i + 1 for i in range(1, M) if d[i - 1] <= 0 and d[i] > 0]
assert silang, d
kunci['3'] = {'jawab': silang[0], 'toleransi': 0, 'jenis': 'angka', 'catatan': f'selisih mi-pecel {d.tolist()}'}
bs = int((menu['Bakso'] > menu['Soto ayam']).sum())
assert not np.any(menu['Bakso'] == menu['Soto ayam'])
kunci['4'] = {'jawab': bs, 'toleransi': 1, 'jenis': 'angka', 'catatan': f'bakso-soto {(menu["Bakso"]-menu["Soto ayam"]).tolist()}'}
turun = {k: int(v[10] - v[11]) for k, v in menu.items()}
ut = sorted(turun.items(), key=lambda x: -x[1])
assert ut[0][1] - ut[1][1] >= 8, ut
kunci['5'] = {'jawab': ut[0][0], 'jenis': 'kategori', 'catatan': f'penurunan 11->12: {ut[:3]}'}

fig, ax = plt.subplots(figsize=(12.8, 7.2), dpi=100)
warna = ['#1f77b4', '#d62728', '#2ca02c', '#9467bd', '#ff7f0e', '#8c564b', '#e377c2', '#17becf']
gaya = ['-', '-', '--', '-', '--', '-.', ':', '-']
pen = ['o', 's', '^', 'D', 'v', 'x', 'P', '*']
for (k, v), c, g, p in zip(menu.items(), warna, gaya, pen):
    ax.plot(w, v, g, color=c, marker=p, markersize=4, linewidth=1.6, label=k)
ax.axvspan(11.5, 13.5, color='#999', alpha=0.15)
ax.text(12.5, 172, 'libur\nUTS', ha='center', va='top', fontsize=9, color='#555')
ax.set_xticks(w); ax.set_yticks(range(0, 181, 10))
ax.set_xlim(0.5, 24.5); ax.set_ylim(0, 180)
ax.grid(True, which='major', alpha=0.35)
ax.set_xlabel('Minggu ke-'); ax.set_ylabel('Porsi terjual per minggu')
ax.set_title('Kantin SMK Harapan: penjualan mingguan 8 menu, semester ganjil')
ax.legend(ncol=4, fontsize=9, loc='lower left', framealpha=0.9)
fig.tight_layout(); fig.savefig(keluar / '1_penjualan_mingguan.png'); plt.close(fig)

# ---------- Gambar 2: heatmap pembeli per jam ----------
hari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
jam = list(range(6, 18))  # 06.00 .. 17.00
pola = np.array([16, 25, 30, 55, 95, 40, 70, 85, 35, 20, 15, 8], float)
H = np.zeros((6, 12))
for i in range(6):
    H[i] = pola * [1.0, 0.92, 1.05, 0.97, 0.9, 0.55][i] + rng.normal(0, 4, 12)
H[4, 6:8] += [-40, -45]           # Jumat jam 12-13 sepi (salat Jumat)
H[4, 10:] = 0                     # Jumat tutup mulai 16.00
H[5, 8:] = 0                      # Sabtu tutup mulai 14.00
H[2, 4] = 112                     # Rabu 10.00 paling ramai
H = np.clip(np.round(H), 0, 120).astype(int)
mx = np.unravel_index(H.argmax(), H.shape)
kedua = np.sort(H.ravel())[-2]
assert H.max() - kedua >= 6
kunci['6'] = {'jawab': f'{hari[mx[0]]} jam {jam[mx[1]]:02d}.00', 'jenis': 'kategori'}
kunci['7'] = {'jawab': int(H[1, 7]), 'toleransi': 10, 'jenis': 'angka', 'catatan': 'Selasa jam 13.00'}
nol = [jam[j] for j in range(12) if H[4, j] == 0]
assert all(H[4, j] > 0 for j in range(12) if jam[j] < nol[0])
kunci['8'] = {'jawab': f'{nol[0]:02d}.00', 'jenis': 'kategori', 'catatan': 'Jumat nol pertama'}
fig, ax = plt.subplots(figsize=(12.8, 6.0), dpi=100)
im = ax.imshow(H, cmap='viridis', vmin=0, vmax=120, aspect='auto')
ax.set_xticks(range(12), [f'{j:02d}.00' for j in jam]); ax.set_yticks(range(6), hari)
cb = fig.colorbar(im, ax=ax); cb.set_label('Jumlah pembeli'); cb.set_ticks(range(0, 121, 20))
ax.set_title('Jumlah pembeli per jam (rata-rata satu semester, tiap kotak = 1 jam mulai pukul tersebut)')
fig.tight_layout(); fig.savefig(keluar / '2_pembeli_per_jam.png'); plt.close(fig)

# ---------- Gambar 3: komposisi pembayaran per kelas (batang bertumpuk %) ----------
kelas = ['X RPL 1', 'X RPL 2', 'XI RPL 1', 'XI RPL 2', 'XII RPL 1', 'XII RPL 2', 'X TKJ 1', 'XI TKJ 1']
tunai = np.array([52, 47, 41, 36, 30, 33, 49, 38])
qris = np.array([30, 35, 38, 45, 42, 51, 31, 40])
kartu = 100 - tunai - qris
assert (kartu > 0).all()
iq = int(qris.argmax()); assert np.sort(qris)[-1] - np.sort(qris)[-2] >= 4
kunci['9'] = {'jawab': kelas[iq], 'jenis': 'kategori'}
kunci['10'] = {'jawab': int(tunai[3]), 'toleransi': 3, 'jenis': 'angka', 'catatan': 'tunai XI RPL 2'}
fig, ax = plt.subplots(figsize=(12.8, 6.0), dpi=100)
ax.barh(kelas, tunai, color='#e0a33a', label='Tunai')
ax.barh(kelas, qris, left=tunai, color='#3a7ee0', label='QRIS')
ax.barh(kelas, kartu, left=tunai + qris, color='#7a7a7a', label='Kartu pelajar')
ax.set_xlim(0, 100); ax.set_xticks(range(0, 101, 10)); ax.grid(axis='x', alpha=0.3)
ax.invert_yaxis(); ax.set_xlabel('Persen transaksi')
ax.set_title('Cara bayar di kantin per kelas (persen transaksi, satu semester)')
ax.legend(ncol=3, loc='upper center', bbox_to_anchor=(0.5, -0.12))
fig.tight_layout(); fig.savefig(keluar / '3_cara_bayar.png'); plt.close(fig)

# ---------- Gambar 4: denah kantin petak ----------
# 0 lantai, 1 meja/dinding/etalase. P pintu, K kasir, W wastafel, meja bernomor
G = 14
peta = np.zeros((G, G), int)
peta[0, :] = peta[-1, :] = peta[:, 0] = peta[:, -1] = 1
pintu = (13, 2); kasir = (1, 11); wastafel = (11, 13)
peta[pintu] = 0; peta[kasir] = 0; peta[wastafel] = 0
meja = {}
no = 1
for r0 in (3, 7, 10):
    for c0 in (2, 5, 8):
        if (r0, c0) == (7, 8):
            continue
        peta[r0:r0 + 2, c0:c0 + 2] = 1
        meja[no] = (r0, c0); no += 1
peta[2, 9:12] = 1    # etalase gorengan memanjang
peta[1, 10] = 1      # galon air
peta[4:7, 12] = 1    # rak minuman
def bfs(a, b):
    dist = {a: 0}; q = [(0, a)]
    while q:
        d0, (r, c) = heapq.heappop(q)
        if (r, c) == b: return d0
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (r + dr, c + dc)
            if 0 <= n[0] < G and 0 <= n[1] < G and peta[n] == 0 and n not in dist:
                dist[n] = d0 + 1; heapq.heappush(q, (d0 + 1, n))
    return None
langkah = bfs(pintu, kasir)
assert langkah
kunci['11'] = {'jawab': langkah, 'toleransi': 0, 'jenis': 'angka', 'catatan': 'langkah petak pintu->kasir (4 arah)'}
# meja terdekat ke wastafel: jarak langkah dari wastafel ke petak lantai di samping meja
def dekat(m):
    r0, c0 = meja[m]; best = 999
    for r in range(r0 - 1, r0 + 3):
        for c in range(c0 - 1, c0 + 3):
            if 0 <= r < G and 0 <= c < G and peta[r, c] == 0:
                d0 = bfs(wastafel, (r, c))
                if d0 is not None: best = min(best, d0)
    return best
jd = sorted(((dekat(m), m) for m in meja))
assert jd[0][0] < jd[1][0], jd
kunci['12'] = {'jawab': jd[0][1], 'toleransi': 0, 'jenis': 'angka', 'catatan': f'jarak ke wastafel {jd}'}

fig, ax = plt.subplots(figsize=(9, 9), dpi=100)
warna_petak = np.where(peta == 1, 0.25, 0.95)
ax.imshow(warna_petak, cmap='gray', vmin=0, vmax=1)
for r0c0, m in ((v, k) for k, v in meja.items()):
    ax.add_patch(plt.Rectangle((r0c0[1] - 0.5, r0c0[0] - 0.5), 2, 2, color='#b5793a'))
    ax.text(r0c0[1] + 0.5, r0c0[0] + 0.5, str(m), ha='center', va='center', color='white', fontsize=14, weight='bold')
ax.add_patch(plt.Rectangle((8.5, 1.5), 3, 1, color='#c94f4f')); ax.text(10, 2, 'etalase', ha='center', va='center', color='white', fontsize=9)
ax.add_patch(plt.Rectangle((9.5, 0.5), 1, 1, color='#3fa7a0')); ax.text(10, 1, 'galon', ha='center', va='center', color='white', fontsize=8)
ax.add_patch(plt.Rectangle((11.5, 3.5), 1, 3, color='#4f7bc9')); ax.text(12, 5, 'rak', ha='center', va='center', color='white', fontsize=8, rotation=90)
for (r, c), t, cl in ((pintu, 'P', '#2ca02c'), (kasir, 'K', '#d62728'), (wastafel, 'W', '#1f77b4')):
    ax.add_patch(plt.Rectangle((c - 0.5, r - 0.5), 1, 1, color=cl)); ax.text(c, r, t, ha='center', va='center', color='white', fontsize=12, weight='bold')
ax.set_xticks(np.arange(-0.5, G, 1), minor=True); ax.set_yticks(np.arange(-0.5, G, 1), minor=True)
ax.grid(which='minor', color='#bbb', linewidth=0.6); ax.tick_params(which='both', length=0)
ax.set_xticks([]); ax.set_yticks([])
ax.set_title('Denah kantin (tiap kotak = 1 petak). Gelap = dinding, coklat = meja bernomor\nP = pintu, K = kasir, W = wastafel')
fig.tight_layout(); fig.savefig(keluar / '4_denah_kantin.png'); plt.close(fig)

Path(__file__).with_name('kunci_grafik.json').write_text(json.dumps(kunci, indent=1, ensure_ascii=False))
print(json.dumps(kunci, indent=1, ensure_ascii=False))
