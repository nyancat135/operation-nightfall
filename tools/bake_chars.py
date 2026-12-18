#!/usr/bin/env python3
"""Bake compact character GLBs for Operation Nightfall.

Sources (tools/quaternius_chars/, all CC0 by Quaternius):
  men_swat.gltf       Ultimate Modular Men - Swat (male soldier)
  women_soldier.gltf  Ultimate Modular Women - Soldier (female soldier)
  zombie_basic.gltf / zombie_chubby.gltf / zombie_arm.gltf  Zombie Apocalypse Kit

Animation source: tools/operator_source.glb (the old operator GLB, 36 clips on a
Mixamo-style rig).  The clips are retargeted onto the Quaternius soldier rig with
world-space rotation deltas and world-space position deltas, so every clip the
game already uses (Idle, Walk, Run, Jump, Death, Pick Up, Punch, Fight Idle and
all emotes) keeps working on the new models.

Zombie GLBs are converted from the Quaternius glTF files as-is; their own clip
names are kept and the game's clip names (Fight Idle, Pick Up) are added as
aliases.

Outputs (public/assets/chars/):
  soldier_m.glb, soldier_f.glb, zombie_a.glb, zombie_b.glb, zombie_c.glb
"""
import base64
import json
import math
import os
import struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'quaternius_chars')
OUT = os.path.join(ROOT, 'public', 'assets', 'chars')
OLD = os.path.join(ROOT, 'tools', 'operator_source.glb')

ROT_TOL = math.radians(0.8)     # max rotation error of a dropped key
TRANS_TOL = 0.0012               # max translation error (m) of a dropped key
POS_SCALE = 1.0                  # old clip motion scale for the new models


# ----------------------------------------------------------------------------
# Quaternion helpers (x, y, z, w)
# ----------------------------------------------------------------------------
def qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw,
            aw * bw - ax * bx - ay * by - az * bz)


def qconj(q):
    return (-q[0], -q[1], -q[2], q[3])


def qnorm(q):
    l = math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) or 1.0
    return (q[0] / l, q[1] / l, q[2] / l, q[3] / l)


def qrot(q, v):
    x, y, z, w = q
    vx, vy, vz = v
    tx = 2 * (y * vz - z * vy)
    ty = 2 * (z * vx - x * vz)
    tz = 2 * (x * vy - y * vx)
    return (vx + w * tx + (y * tz - z * ty),
            vy + w * ty + (z * tx - x * tz),
            vz + w * tz + (x * ty - y * tx))


def qslerp(a, b, t):
    d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    if d < 0:
        b = (-b[0], -b[1], -b[2], -b[3])
        d = -d
    if d > 0.9995:
        return qnorm((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
                      a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t))
    th = math.acos(max(-1.0, min(1.0, d)))
    s = math.sin(th)
    wa = math.sin((1 - t) * th) / s
    wb = math.sin(t * th) / s
    return qnorm((a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb,
                  a[2] * wa + b[2] * wb, a[3] * wa + b[3] * wb))


def q_from_mat(m):
    """3x3 rotation matrix (rows) -> quaternion."""
    tr = m[0][0] + m[1][1] + m[2][2]
    if tr > 0:
        s = math.sqrt(tr + 1.0) * 2
        w = 0.25 * s
        x = (m[2][1] - m[1][2]) / s
        y = (m[0][2] - m[2][0]) / s
        z = (m[1][0] - m[0][1]) / s
    elif m[0][0] > m[1][1] and m[0][0] > m[2][2]:
        s = math.sqrt(1.0 + m[0][0] - m[1][1] - m[2][2]) * 2
        w = (m[2][1] - m[1][2]) / s
        x = 0.25 * s
        y = (m[0][1] + m[1][0]) / s
        z = (m[0][2] + m[2][0]) / s
    elif m[1][1] > m[2][2]:
        s = math.sqrt(1.0 + m[1][1] - m[0][0] - m[2][2]) * 2
        w = (m[0][2] - m[2][0]) / s
        x = (m[0][1] + m[1][0]) / s
        y = 0.25 * s
        z = (m[1][2] + m[2][1]) / s
    else:
        s = math.sqrt(1.0 + m[2][2] - m[0][0] - m[1][1]) * 2
        w = (m[1][0] - m[0][1]) / s
        x = (m[0][2] + m[2][0]) / s
        y = (m[1][2] + m[2][1]) / s
        z = 0.25 * s
    return qnorm((x, y, z, w))


def mat_mul(a, b):
    return [[sum(a[r][k] * b[k][c] for k in range(4)) for c in range(4)] for r in range(4)]


def mat_inv(m):
    R = [[m[r][c] for c in range(3)] for r in range(3)]
    t = [m[r][3] for r in range(3)]
    Rt = [[R[c][r] for c in range(3)] for r in range(3)]
    nt = [-sum(Rt[r][c] * t[c] for c in range(3)) for r in range(3)]
    return [Rt[r] + [nt[r]] for r in range(3)] + [[0, 0, 0, 1]]


# ----------------------------------------------------------------------------
# File helpers
# ----------------------------------------------------------------------------
def load_gltf(path):
    j = json.load(open(path))
    uri = j['buffers'][0]['uri']
    b = base64.b64decode(uri.split(',', 1)[1])
    return j, b


def load_glb(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'glTF'
    off = 12
    j = None
    b = b''
    while off < len(d):
        clen, ct = struct.unpack_from('<II', d, off)
        chunk = d[off + 8: off + 8 + clen]
        if ct == 0x4E4F534A:
            j = json.loads(chunk)
        elif ct == 0x004E4942:
            b = chunk
        off += 8 + clen + ((4 - clen % 4) % 4 if False else 0)
        # chunks are already 4-byte aligned in valid GLBs
        if clen % 4:
            off += 4 - clen % 4
    return j, b


COMP = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def accessor_rows(j, b, idx):
    a = j['accessors'][idx]
    bv = j['bufferViews'][a['bufferView']]
    fmt, sz = COMP[a['componentType']]
    n = NCOMP[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', sz * n)
    rows = []
    for i in range(a['count']):
        rows.append(struct.unpack_from('<' + fmt * n, b, off + i * stride))
    return rows


def accessor_floats(j, b, idx):
    return [r[0] for r in accessor_rows(j, b, idx)]


class Packer:
    """Builds a fresh compact buffer + accessor list for the output GLB."""

    def __init__(self, j, b):
        self.old_j = j
        self.old_b = b
        self.buf = bytearray()
        self.views = []
        self.accessors = []

    def add_raw(self, data, target=None):
        while len(self.buf) % 4:
            self.buf.append(0)
        off = len(self.buf)
        self.buf.extend(data)
        bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
        if target is not None:
            bv['target'] = target
        self.views.append(bv)
        return len(self.views) - 1

    def copy_accessor(self, idx):
        """Copy one of the source accessors (mesh data, skin) into the new buffer."""
        a = self.old_j['accessors'][idx]
        bv = self.old_j['bufferViews'][a['bufferView']]
        fmt, sz = COMP[a['componentType']]
        n = NCOMP[a['type']]
        stride = bv.get('byteStride', sz * n)
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        if stride == sz * n:
            data = bytes(self.old_b[off:off + a['count'] * sz * n])
        else:
            data = bytearray()
            for i in range(a['count']):
                data.extend(self.old_b[off + i * stride: off + i * stride + sz * n])
        view = self.add_raw(data, bv.get('target'))
        na = {k: v for k, v in a.items() if k not in ('bufferView', 'byteOffset', 'byteStride')}
        na['bufferView'] = view
        self.accessors.append(na)
        return len(self.accessors) - 1

    def add_vec3(self, rows, target=None):
        flat = [float(x) for r in rows for x in r]
        data = struct.pack('<' + 'f' * len(flat), *flat)
        view = self.add_raw(data, target)
        mins = [min(r[k] for r in rows) for k in range(3)]
        maxs = [max(r[k] for r in rows) for k in range(3)]
        self.accessors.append({'bufferView': view, 'componentType': 5126, 'count': len(rows), 'type': 'VEC3', 'min': mins, 'max': maxs})
        return len(self.accessors) - 1

    def begin_shared(self):
        """All following add_floats data goes into one shared bufferView."""
        while len(self.buf) % 4:
            self.buf.append(0)
        self.shared_start = len(self.buf)
        self.views.append({'buffer': 0, 'byteOffset': self.shared_start, 'byteLength': 0})
        self.shared_idx = len(self.views) - 1

    def add_floats(self, rows, typ):
        flat = []
        for r in rows:
            if isinstance(r, (int, float)):
                flat.append(float(r))
            else:
                flat.extend(float(x) for x in r)
        data = struct.pack('<' + 'f' * len(flat), *flat)
        while len(self.buf) % 4:
            self.buf.append(0)
        off = len(self.buf) - self.shared_start
        self.buf.extend(data)
        self.views[self.shared_idx]['byteLength'] = len(self.buf) - self.shared_start
        acc = {'bufferView': self.shared_idx, 'byteOffset': off, 'componentType': 5126, 'count': len(rows), 'type': typ}
        self.accessors.append(acc)
        return len(self.accessors) - 1


def repack_mesh(j, b, packer, drop_attrs=('TEXCOORD_0',), xform=None):
    """Copy the meshes / materials / skin actually used into a compact layout.
    xform(pos, normal) can reshape the bind-pose vertices (used to widen the soldiers)."""
    nodes = j['nodes']
    old_meshes = j['meshes']
    old_mats = j.get('materials', [])
    mat_remap = {}
    new_mats = []
    mesh_remap = {}
    new_meshes = []
    for ni, n in enumerate(nodes):
        if 'mesh' not in n:
            continue
        mi = n['mesh']
        if mi in mesh_remap:
            n['mesh'] = mesh_remap[mi]
            continue
        m = old_meshes[mi]
        prims = []
        for prim in m['primitives']:
            attrs = {}
            for k, ai in prim['attributes'].items():
                if k in drop_attrs:
                    continue
                if k == 'POSITION' and xform is not None:
                    pos = accessor_rows(j, b, ai)
                    nrm = accessor_rows(j, b, prim['attributes']['NORMAL']) if 'NORMAL' in prim['attributes'] else None
                    newp = [xform(p, nrm[i] if nrm else (0.0, 1.0, 0.0)) for i, p in enumerate(pos)]
                    attrs[k] = packer.add_vec3(newp)
                else:
                    attrs[k] = packer.copy_accessor(ai)
            np = {'attributes': attrs}
            if 'indices' in prim:
                np['indices'] = packer.copy_accessor(prim['indices'])
            if 'material' in prim:
                omi = prim['material']
                if omi not in mat_remap:
                    mat_remap[omi] = len(new_mats)
                    new_mats.append(old_mats[omi])
                np['material'] = mat_remap[omi]
            if 'mode' in prim:
                np['mode'] = prim['mode']
            prims.append(np)
        new_meshes.append({'name': m.get('name', f'mesh{mi}'), 'primitives': prims})
        mesh_remap[mi] = len(new_meshes) - 1
        n['mesh'] = mesh_remap[mi]
    j['meshes'] = new_meshes
    j['materials'] = new_mats
    j.pop('textures', None)
    j.pop('images', None)
    j.pop('samplers', None)
    for sk in j.get('skins', []):
        if 'inverseBindMatrices' in sk:
            sk['inverseBindMatrices'] = packer.copy_accessor(sk['inverseBindMatrices'])
    j.pop('animations', None)


def write_glb(path, j, b):
    while len(b) % 4:
        b.append(0)
    j['buffers'] = [{'byteLength': len(b)}]
    js = json.dumps(j, separators=(',', ':')).encode('utf-8')
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(b)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A))
        f.write(js)
        f.write(struct.pack('<II', len(b), 0x004E4942))
        f.write(bytes(b))


# ----------------------------------------------------------------------------
# Old animation source
# ----------------------------------------------------------------------------
class OldRig:
    def __init__(self):
        self.j, self.b = load_glb(OLD)
        nodes = self.j['nodes']
        self.names = [n.get('name', '') for n in nodes]
        self.parent = {}
        for i, n in enumerate(nodes):
            for c in n.get('children', []):
                self.parent[c] = i
        self.joints = self.j['skins'][0]['joints']
        self.order = []
        seen = set()

        def walk(i):
            if i in seen:
                return
            seen.add(i)
            if i in self.parent:
                walk(self.parent[i])
            self.order.append(i)

        for ji in self.joints:
            walk(ji)
        self.idx_by_name = {self.names[i].split(':')[-1]: i for i in self.joints}
        # rest local transforms (all identity rotations in this file)
        self.rest_t = {}
        self.rest_r = {}
        for i in self.order:
            n = nodes[i]
            self.rest_t[i] = tuple(n.get('translation', (0, 0, 0)))
            self.rest_r[i] = qnorm(tuple(n.get('rotation', (0, 0, 0, 1))))
        # rest world
        self.rest_wp = {}
        self.rest_wr = {}
        for i in self.order:
            p = self.parent.get(i)
            if p is None:
                self.rest_wp[i] = self.rest_t[i]
                self.rest_wr[i] = self.rest_r[i]
            else:
                wp = self.rest_wp[p]
                wr = self.rest_wr[p]
                t = qrot(wr, self.rest_t[i])
                self.rest_wp[i] = (wp[0] + t[0], wp[1] + t[1], wp[2] + t[2])
                self.rest_wr[i] = qmul(wr, self.rest_r[i])
        self.clips = {}
        for a in self.j['animations']:
            tracks = {}
            times = set()
            for ch in a['channels']:
                s = a['samplers'][ch['sampler']]
                node = ch['target']['node']
                path = ch['target']['path']
                if path == 'scale':
                    continue
                t = accessor_floats(self.j, self.b, s['input'])
                vals = accessor_rows(self.j, self.b, s['output'])
                tracks.setdefault(node, {})[path] = (t, vals, s.get('interpolation', 'LINEAR'))
                for x in t:
                    times.add(round(x, 4))
            grid = sorted(times)
            self.clips[a['name']] = (tracks, grid)

    def sample(self, track, t, is_rot):
        times, vals, interp = track
        if t <= times[0]:
            return vals[0]
        if t >= times[-1]:
            return vals[-1]
        lo, hi = 0, len(times) - 1
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if times[mid] <= t:
                lo = mid
            else:
                hi = mid
        if interp == 'STEP':
            return vals[lo]
        u = (t - times[lo]) / (times[hi] - times[lo])
        a, b = vals[lo], vals[hi]
        if is_rot:
            return qslerp(a, b, u)
        return tuple(a[k] + (b[k] - a[k]) * u for k in range(len(a)))


# ----------------------------------------------------------------------------
# New skeleton (Quaternius Modular soldiers)
# ----------------------------------------------------------------------------
# old mixamo bone name -> new Quaternius bone name
def bone_map():
    m = {
        'Hips': 'Body',
        'Spine': 'Hips',
        'Spine1': 'Torso',
        'Spine2': 'Chest',
        'Neck': 'Neck',
        'Head': 'Head',
        'LeftShoulder': 'Shoulder.L', 'LeftArm': 'UpperArm.L', 'LeftForeArm': 'LowerArm.L', 'LeftHand': 'Wrist.L',
        'RightShoulder': 'Shoulder.R', 'RightArm': 'UpperArm.R', 'RightForeArm': 'LowerArm.R', 'RightHand': 'Wrist.R',
        'LeftUpLeg': 'UpperLeg.L', 'LeftLeg': 'LowerLeg.L', 'LeftFoot': 'Foot.L',
        'RightUpLeg': 'UpperLeg.R', 'RightLeg': 'LowerLeg.R', 'RightFoot': 'Foot.R',
    }
    for side, s in (('Left', 'L'), ('Right', 'R')):
        for finger in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
            for k in range(1, 5):
                m[f'{side}Hand{finger}{k}'] = f'{finger}{k}.{s}'
    return m


class NewRig:
    def __init__(self, j, b, drop_nodes=()):
        self.j = j
        nodes = j['nodes']
        self.nodes = nodes
        if drop_nodes:
            # detach dropped nodes (e.g. the built-in Pistol mesh of the Swat model)
            drop = set()
            for i, n in enumerate(nodes):
                if n.get('name') in drop_nodes:
                    drop.add(i)
                    for c in n.get('children', []):
                        self._detach(nodes, c, drop)
            for i, n in enumerate(nodes):
                if 'children' in n:
                    n['children'] = [c for c in n['children'] if c not in drop]
            j['scenes'] = [{'nodes': [c for c in s['nodes'] if c not in drop]} for s in j['scenes']]
        self.parent = {}
        for i, n in enumerate(nodes):
            for c in n.get('children', []):
                self.parent[c] = i
        self.names = [n.get('name', '') for n in nodes]
        self.by_name = {n: i for i, n in enumerate(self.names)}
        skin = j['skins'][0]
        self.joints = skin['joints']
        self.joint_set = set(self.joints)
        # bind pose from inverse bind matrices
        ibm_idx = skin['inverseBindMatrices']
        rows = accessor_rows(j, b, ibm_idx)
        self.bind_world = {}
        for k, ji in enumerate(self.joints):
            vals = rows[k]
            m = [[vals[c * 4 + r] for c in range(4)] for r in range(4)]
            self.bind_world[ji] = mat_inv(m)
        # include non-joint path nodes (CharacterArmature) with identity bind
        self.order = []
        seen = set()

        def walk(i):
            if i in seen:
                return
            seen.add(i)
            if i in self.parent:
                walk(self.parent[i])
            self.order.append(i)

        for i in range(len(nodes)):
            walk(i)
        self.bind_local_p = {}
        self.bind_local_r = {}
        self.bind_wp = {}
        self.bind_wr = {}
        for i in self.order:
            p = self.parent.get(i)
            if i in self.joint_set:
                bw = self.bind_world[i]
                wr = q_from_mat([[bw[r][c] for c in range(3)] for r in range(3)])
                wp = (bw[0][3], bw[1][3], bw[2][3])
            else:
                wr = (0.0, 0.0, 0.0, 1.0)
                wp = (0.0, 0.0, 0.0)
            self.bind_wp[i] = wp
            self.bind_wr[i] = wr
            if p is None or p not in self.joint_set:
                self.bind_local_p[i] = wp
                self.bind_local_r[i] = wr
            else:
                pr = self.bind_wr[p]
                pp = self.bind_wp[p]
                d = (wp[0] - pp[0], wp[1] - pp[1], wp[2] - pp[2])
                self.bind_local_p[i] = qrot(qconj(pr), d)
                self.bind_local_r[i] = qmul(qconj(pr), wr)
        # write bind pose into the nodes: the static model pose is now the T-pose
        for i in self.joints:
            n = nodes[i]
            n['translation'] = [round(x, 6) for x in self.bind_local_p[i]]
            n['rotation'] = [round(x, 6) for x in self.bind_local_r[i]]
            n.pop('scale', None)
            n.pop('matrix', None)

    def _detach(self, nodes, i, drop):
        drop.add(i)
        for c in nodes[i].get('children', []):
            self._detach(nodes, c, drop)


def decimate_rot(times, quats, tol):
    n = len(times)
    if n <= 2:
        return list(range(n))
    cos_half = math.cos(tol / 2)
    keep = [0]
    i = 0
    while i < n - 1:
        best = i + 1
        e = i + 2
        while e < n:
            ok = True
            span = times[e] - times[i]
            for k in range(i + 1, e):
                u = (times[k] - times[i]) / span
                qs = qslerp(quats[i], quats[e], u)
                qk = quats[k]
                d = abs(qs[0] * qk[0] + qs[1] * qk[1] + qs[2] * qk[2] + qs[3] * qk[3])
                if d < cos_half:
                    ok = False
                    break
            if not ok:
                break
            best = e
            e += 1
        keep.append(best)
        i = best
    return keep


def decimate_lin(times, vals, tol):
    n = len(times)
    if n <= 2:
        return list(range(n))
    keep = [0]
    i = 0
    while i < n - 1:
        best = i + 1
        e = i + 2
        while e < n:
            ok = True
            span = times[e] - times[i]
            va, vb = vals[i], vals[e]
            for k in range(i + 1, e):
                u = (times[k] - times[i]) / span
                for c in range(len(va)):
                    if abs(va[c] + (vb[c] - va[c]) * u - vals[k][c]) > tol:
                        ok = False
                        break
                if not ok:
                    break
            if not ok:
                break
            best = e
            e += 1
        keep.append(best)
        i = best
    return keep


# ----------------------------------------------------------------------------
# Soldier build: wider torso and legs, thicker arms, so they look solid
# like real soldiers instead of thin mannequins. Works on the T-pose bind
# mesh: arms run along X, so only the torso / legs are scaled in X and the
# arms are thickened around their own axis (their length stays the same).
# ----------------------------------------------------------------------------
def soldier_xform(arm_f=1.30, torso_w=1.22, torso_d=1.12):
    def xf(p, n):
        x, y, z = p
        ax = abs(x)
        if ax <= 0.20:
            wx = torso_w
        elif ax >= 0.34:
            wx = 1.0
        else:
            wx = torso_w + (1.0 - torso_w) * (ax - 0.20) / 0.14
        if y > 1.50 and ax < 0.20:
            # Head and neck: a small width change only.
            x *= 1.06
            z = 0.08 + (z - 0.08) * 1.04
            k = 0.004
        else:
            x *= wx
            if ax > 0.26:
                # Arm or hand: thicken the cross-section around the arm axis.
                f = arm_f if ax <= 0.70 else 1.0 + (arm_f - 1.0) * 0.45
                y = 1.465 + (y - 1.465) * f
                z = 0.10 + (z - 0.10) * f
                k = 0.004
            else:
                # Torso, legs and boots.
                z = 0.06 + (z - 0.06) * torso_d
                k = 0.008
        return (x + n[0] * k, y + n[1] * k, z + n[2] * k)
    return xf


def bake_soldier(old, src_name, out_name, drop_nodes=(), widen=None, skin=None):
    j, b = load_gltf(os.path.join(SRC, src_name))
    if skin is not None:
        for mat in j.get('materials', []):
            if mat.get('name') == 'Skin':
                mat['pbrMetallicRoughness']['baseColorFactor'] = list(skin)
    rig = NewRig(j, b, drop_nodes=drop_nodes)
    # mapping: new node index -> old joint index
    name_map = bone_map()
    mapping = {}
    for old_name, new_name in name_map.items():
        if new_name in rig.by_name and old_name in old.idx_by_name:
            mapping[rig.by_name[new_name]] = old.idx_by_name[old_name]
    print(f'    mapped bones: {len(mapping)}')
    # old joints needed: mapped ones + their ancestors (for world transforms)
    order_old = old.order
    # new joints in hierarchy order
    order_new = [i for i in rig.order if i in rig.joint_set]
    # which new joints need a translation track
    need_trans = set()
    for nname in ('Body', 'Foot.L', 'Foot.R'):
        if nname in rig.by_name:
            need_trans.add(rig.by_name[nname])

    # sample everything
    tracks_out = []  # (name, [(node, path, times, values)])
    total_keys = 0
    grid_cache = {}
    for clip_name, (tracks, grid) in old.clips.items():
        # collect sample data per old joint
        loc_t = {}
        loc_r = {}
        for ji in order_old:
            tr = tracks.get(ji, {})
            loc_t[ji] = []
            loc_r[ji] = []
            for t in grid:
                if 'translation' in tr:
                    loc_t[ji].append(tr['translation'][1] if False else old.sample(tr['translation'], t, False))
                else:
                    loc_t[ji].append(old.rest_t[ji])
                if 'rotation' in tr:
                    loc_r[ji].append(old.sample(tr['rotation'], t, True))
                else:
                    loc_r[ji].append(old.rest_r[ji])
        # world transforms per frame
        wp = {ji: [] for ji in order_old}
        wr = {ji: [] for ji in order_old}
        for fi, t in enumerate(grid):
            for ji in order_old:
                p = old.parent.get(ji)
                if p is None:
                    wp[ji].append(loc_t[ji][fi])
                    wr[ji].append(loc_r[ji][fi])
                else:
                    pwr = wr[p][fi]
                    pwp = wp[p][fi]
                    d = qrot(pwr, loc_t[ji][fi])
                    wp[ji].append((pwp[0] + d[0], pwp[1] + d[1], pwp[2] + d[2]))
                    wr[ji].append(qmul(pwr, loc_r[ji][fi]))
        # new local transforms per frame
        n_local_r = {}
        n_local_t = {}
        for fi in range(len(grid)):
            frame_r = {}
            frame_p = {}
            for ni in rig.order:
                p = rig.parent.get(ni)
                pr = frame_r[p] if p is not None and p in frame_r else (0.0, 0.0, 0.0, 1.0)
                pp = frame_p[p] if p is not None and p in frame_p else (0.0, 0.0, 0.0)
                if ni in mapping:
                    oj = mapping[ni]
                    # world rotation = (old rest world rot)^-1 * old world rot * bind rot
                    # (world-space delta pre-multiplies the bind orientation)
                    delta = qmul(qconj(old.rest_wr[oj]), wr[oj][fi])
                    w_rot = qmul(delta, rig.bind_wr[ni])
                    dw = wp[oj][fi]
                    rw = old.rest_wp[oj]
                    w_pos = (rig.bind_wp[ni][0] + POS_SCALE * (dw[0] - rw[0]),
                             rig.bind_wp[ni][1] + POS_SCALE * (dw[1] - rw[1]),
                             rig.bind_wp[ni][2] + POS_SCALE * (dw[2] - rw[2]))
                else:
                    w_rot = qmul(pr, rig.bind_local_r[ni])
                    d = qrot(pr, rig.bind_local_p[ni])
                    w_pos = (pp[0] + d[0], pp[1] + d[1], pp[2] + d[2])
                l_rot = qmul(qconj(pr), w_rot)
                delta = (w_pos[0] - pp[0], w_pos[1] - pp[1], w_pos[2] - pp[2])
                l_t = qrot(qconj(pr), delta)
                frame_r[ni] = w_rot
                frame_p[ni] = w_pos
                if ni in mapping:
                    n_local_r.setdefault(ni, []).append(l_rot)
                    n_local_t.setdefault(ni, []).append(l_t)
        # decimate + build tracks
        anim_tracks = []
        for ni in order_new:
            if ni not in n_local_r:
                continue
            node_name = rig.names[ni]
            qs = n_local_r[ni]
            keep = decimate_rot(grid, qs, ROT_TOL)
            times = [grid[k] for k in keep]
            vals = [qs[k] for k in keep]
            anim_tracks.append(('rotation', ni, times, vals))
            total_keys += len(keep)
            ts = n_local_t[ni]
            base = rig.bind_local_p[ni]
            if ni in need_trans:
                keep = decimate_lin(grid, ts, TRANS_TOL)
                times = [grid[k] for k in keep]
                vals = [ts[k] for k in keep]
                anim_tracks.append(('translation', ni, times, vals))
                total_keys += len(keep)
        tracks_out.append((clip_name, anim_tracks))
    # write accessors + animations
    packer = Packer(j, b)
    j['skins'], old_ibm = j['skins'], j['skins'][0]['inverseBindMatrices']
    repack_mesh(j, b, packer, xform=widen)
    packer.begin_shared()
    animations = []
    for clip_name, anim_tracks in tracks_out:
        samplers = []
        channels = []
        for path, ni, times, vals in anim_tracks:
            acc_in = packer.add_floats(times, 'SCALAR')
            acc_out = packer.add_floats(vals, 'VEC4' if path == 'rotation' else 'VEC3')
            samplers.append({'input': acc_in, 'output': acc_out, 'interpolation': 'LINEAR'})
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': ni, 'path': path}})
        animations.append({'name': clip_name, 'channels': channels, 'samplers': samplers})
    j['animations'] = animations
    j['accessors'] = packer.accessors
    j['bufferViews'] = packer.views
    j['asset'] = {'version': '2.0', 'generator': 'Operation Nightfall bake_chars.py (Quaternius CC0 characters, retargeted clips)'}
    out_path = os.path.join(OUT, out_name)
    write_glb(out_path, j, packer.buf)
    print(f'  {out_name}: {os.path.getsize(out_path) / 1024:.0f} KB, clips {len(animations)}, keys {total_keys}')


# ----------------------------------------------------------------------------
# Zombies: glTF -> GLB with game clip aliases
# ----------------------------------------------------------------------------
ZOMBIE_ALIASES = {
    # game clip name -> (preferred native clip, fallback)
    'Fight Idle': ('Idle_Attack', 'Run_Arms'),
    'Pick Up': ('Idle', None),
}


def bake_zombie(src_name, out_name):
    j, b = load_gltf(os.path.join(SRC, src_name))
    j['asset'] = {'version': '2.0', 'generator': 'Operation Nightfall bake_chars.py (Quaternius CC0 zombies)'}
    anims = list(j.get('animations', []))
    by_name = {a['name']: a for a in anims}
    extra = []
    for game_name, (primary, fallback) in ZOMBIE_ALIASES.items():
        src = by_name.get(primary) or (by_name.get(fallback) if fallback else None)
        if src is None:
            print(f'  WARN: {out_name}: no clip for alias {game_name}')
            continue
        alias = json.loads(json.dumps(src))
        alias['name'] = game_name
        extra.append(alias)
    # replace an existing clip with the same name if present (none expected)
    names = {a['name'] for a in anims}
    for a in extra:
        if a['name'] not in names:
            anims.append(a)
    j['animations'] = anims
    out_path = os.path.join(OUT, out_name)
    write_glb(out_path, j, bytearray(b))
    print(f'  {out_name}: {os.path.getsize(out_path) / 1024:.0f} KB, clips {len(anims)}')


def main():
    os.makedirs(OUT, exist_ok=True)
    old = OldRig()
    print(f'old clips: {len(old.clips)}')
    print('soldiers:')
    bake_soldier(old, 'men_swat.gltf', 'soldier_m.glb', drop_nodes=('Pistol',), widen=soldier_xform(arm_f=1.30))
    bake_soldier(old, 'women_soldier.gltf', 'soldier_f.glb', widen=soldier_xform(arm_f=1.36), skin=(0.70, 0.50, 0.34, 1.0))
    print('zombies:')
    bake_zombie('zombie_basic.gltf', 'zombie_a.glb')
    bake_zombie('zombie_chubby.gltf', 'zombie_b.glb')
    bake_zombie('zombie_arm.gltf', 'zombie_c.glb')


if __name__ == '__main__':
    main()
