# ยิงรังสีจากกริดทั่วย่าน เก็บ: ช่องที่เห็นฟ้า (ทิศทาง) + แสงแดดที่สะท้อนต่อจากผิวต่างๆ + แสงจากโคมในอาคาร   เรียกผ่าน tools/bake.mjs
import sys, json, struct, zlib, numpy as np
from multiprocessing import Pool
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
D = sys.argv[1]; J = json.load(open(D + '/job.json')); STEP_A = STEP_B = J.get('step', 2.0); RAYS = 192
tri = np.fromfile(D + '/tri.f32', np.float32).reshape(-1, 3, 3); K = np.fromfile(D + '/col.f32', np.float32).reshape(-1, 4)
NRM = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); NRM /= np.linalg.norm(NRM, axis=1, keepdims=True) + 1e-12
SUN = np.array(J['sun'], np.float32); SE = J['sunE'] * np.array([1., .93, .80]); SKY = np.array([.80, .95, 1.22]) * 1.0
LAMPS = J['lamps']; LO, HI = np.array(J['box'][0]), np.array(J['box'][1])
grid = lambda st: [np.arange(int(round((HI[i] - LO[i]) / st))) * st + LO[i] + (st / 2 if i != 1 else 0) for i in range(3)]
GA, GB = grid(STEP_A), grid(STEP_B); scene = None
def fib(n, seed): i = np.arange(n) + .5; y = 1 - 2 * i / n; a = i * 2.399963 + seed; r = np.sqrt(1 - y * y); return np.stack([r * np.cos(a), y, r * np.sin(a)], 1).astype(np.float32)
def init():
    global scene; scene = rtcs.EmbreeScene(); TriangleMesh(scene, tri)
def pts(G, k): y, x = np.meshgrid(G[1], G[0], indexing='ij'); return np.stack([x.ravel(), y.ravel(), np.full(x.size, G[2][k])], 1).astype(np.float32)
def samp(V, G, st, p):  # อ่านค่ากริดแบบเฉลี่ย 8 จุด
    q = [(p[:, a] - G[a][0]) / st for a in range(3)]; out = 0
    i = [np.clip(np.floor(v), 0, len(G[a]) - 2).astype(int) for a, v in enumerate(q)]; f = [np.clip(v - i[a], 0, 1) for a, v in enumerate(q)]
    for dz in (0, 1):
        for dy in (0, 1):
            for dx in (0, 1): out = out + V[i[2] + dz, i[1] + dy, i[0] + dx] * ((f[0] if dx else 1 - f[0]) * (f[1] if dy else 1 - f[1]) * (f[2] if dz else 1 - f[2]))[:, None]
    return out
def sky(k):
    P = pts(GA, k); d = fib(RAYS, k * 1.7); O = np.repeat(P, RAYS, 0); T = np.tile(d, (len(P), 1)); h = scene.run(O, T).reshape(len(P), RAYS); up = d[:, 1] > 0
    em = np.where(h >= 0, K[np.maximum(h, 0), 3] == 1, False) * .75; vis = np.where(h < 0, 1., em) * up  # แผ่นโปร่งแสงนับเป็นฟ้า 75%
    a0 = 2 * vis.mean(1) * 1.0; dv = 4 * (vis[:, :, None] * d[None]).mean(1)  # ฟ้าเปิดเต็ม: a0 = 1, dv = (0,1,0)
    return np.concatenate([a0[:, None] * .5, dv * .5], 1).astype(np.float32).reshape(len(GA[1]), len(GA[0]), 4)
def shade(hit, pos, d, A, Bp):  # แสงที่ออกจากผิวซึ่งรังสีไปชน (หน่วยเดียวกับ E)
    n = NRM[hit] * np.where((NRM[hit] * d).sum(1, keepdims=True) > 0, -1, 1); q = pos + n * .06; c = np.maximum(n @ SUN, 0); lit = np.zeros(len(hit)); m = c > .01
    if m.any(): lit[m] = scene.run(q[m].astype(np.float32), np.tile(SUN, (m.sum(), 1))) < 0
    a = samp(A, GA, STEP_A, pos + n * 1.1); v = np.clip(a[:, 0] + (a[:, 1:] * n).sum(1), 0, 1); E = lit[:, None] * c[:, None] * SE + v[:, None] * SKY
    if Bp is not None: E = E + samp(Bp, GB, STEP_B, pos + n * 1.1)[:, :3] * 1.2
    return E * K[hit, :3], n
def bounce(a):
    k, A, Bp = a[0], np.load(D + '/A.npy', mmap_mode='r'), (np.load(D + '/B.npy', mmap_mode='r') if a[1] else None); R = 96; P = pts(GB, k); d = fib(R, k * 2.3 + 1); O = np.repeat(P, R, 0); T = np.tile(d, (len(P), 1)); r = scene.run(O, T, output=True)
    ray, hit, t = r['rayIDs'] if 'rayIDs' in r else np.arange(len(O)), r['primID'], r['tfar']; ok = hit >= 0; out = np.zeros((len(P) * R, 3)); idx = np.nonzero(ok)[0]
    if len(idx): M, _ = shade(hit[idx], O[idx] + T[idx] * t[idx, None], T[idx], A, Bp); out[idx] = M
    B = out.reshape(len(P), R, 3).mean(1); L = np.zeros((len(P), 1))
    for box in LAMPS:  # โคมไฟในอาคาร: เห็นโคมกี่ดวง ไกลแค่ไหน
        c = np.array(box['c']); m = np.abs(P - c); m = (m[:, 0] < box['r']) & (m[:, 2] < box['r']) & (P[:, 1] < c[1] + 11); I = np.nonzero(m)[0]
        if not len(I): continue
        s = 0
        for q in box['at']:
            e = np.array(q) - P[I]; l = np.linalg.norm(e, axis=1); e /= l[:, None]; o = scene.run((P[I] + e * .02).astype(np.float32), e.astype(np.float32), dists=None, query='DISTANCE') ; s = s + (o > l - .8) * np.maximum(e[:, 1], .05) ** .6 / np.maximum(l, 3) ** 2
        s = s * box['power']; Q = P[I]; near = np.hypot(Q[:, 0] - c[0], Q[:, 2] - c[2]) < box['r'] - 3
        L[I, 0] += s + box.get('fill', 0) * near  # แสงที่สะท้อนพื้นและผนังกลับขึ้นไปหาเพดาน
    return np.concatenate([B, L], 1).astype(np.float32).reshape(len(GB[1]), len(GB[0]), 4)
if __name__ == '__main__':
    with Pool(4, init) as p:
        A = np.stack(p.map(sky, range(len(GA[2])), 4)); np.save(D + '/A.npy', A); print('ฟ้า', A.shape, 'เฉลี่ย', A[..., 0].mean(), flush=True)
        for i in range(2): B = np.stack(p.map(bounce, [(k, i) for k in range(len(GB[2]))], 4)); np.save(D + '/B.npy', B); print('สะท้อน', i + 1, B[..., :3].mean((0, 1, 2)), B[..., 3].max(), flush=True)
    if J.get('fill'):  # ช่องที่อยู่ในเนื้ออาคารมืดสนิท ยืมค่าจากช่องข้างๆ ผนังบางจะไม่เป็นปื้นดำ
        ok = (A[..., 0] > .02) | (B.sum(-1) > .05)
        Z, Y, X = np.meshgrid(GA[2], GA[1], GA[0], indexing='ij')
        for v in J.get('voids', []):
            t = np.radians(v['tilt']); dx, dy = X - v['c'][0], -Z - v['c'][1]; u, w = dx * np.cos(t) + dy * np.sin(t), dy * np.cos(t) - dx * np.sin(t); b = v['box']; ok &= ~((u > b[0]) & (u < b[1]) & (w > b[2]) & (w < b[3]) & (Y > b[4]) & (Y < b[5]))
        for _ in range(3):
            n = np.zeros(ok.shape, np.float32); sa, sb = np.zeros_like(A), np.zeros_like(B)
            for ax in range(3):
                for s in (1, -1): m = np.roll(ok, s, ax); n += m; sa += np.roll(A, s, ax) * m[..., None]; sb += np.roll(B, s, ax) * m[..., None]
            f = ~ok & (n > 0); A[f] = sa[f] / n[f][:, None]; B[f] = sb[f] / n[f][:, None]; ok = ok | f
    a = np.concatenate([A[..., :1], A[..., 1:] * .5 + .5], -1); b = np.sqrt(np.clip(B / np.array([2, 2, 2, 4]), 0, 1)); q = lambda v: np.clip(np.round(v * 255), 0, 255).astype(np.uint8)
    enc = lambda V: b''.join(np.diff(V[..., c].ravel().astype(np.int16), prepend=0).astype(np.uint8).tobytes() for c in range(4)); qa, qb = q(a) & 0xFE, q(b) & 0xFE
    H = json.dumps({'a': [len(GA[0]), len(GA[1]), len(GA[2])], 'b': [len(GB[0]), len(GB[1]), len(GB[2])], 'min': [float(LO[0]), float(LO[1] - STEP_A / 2), float(LO[2])], 'size': [float(len(g) * STEP_A) for g in GA]}).encode(); H += b' ' * (-len(H) % 4)
    z = zlib.compress(struct.pack('<I', len(H)) + H + enc(qa) + enc(qb), 9); open(J['out'], 'wb').write(z); print(J['out'], round(len(z) / 1e6, 2), 'MB')
