// Offline CPU diagnostic rasterizer for environments without a display server or GPU.
// Supports BOTH:
//   1. Legacy Round 4/6 mode (`exe <tri_file>`): 116-byte Triangle ABI, raw RGB stdout.
//   2. V5-04 Offline CPU PBR Material & Lighting Diagnostic Replay mode:
//      `exe --v5 <v5_tri_file> <texpack_file> <out_prefix>`
//      - True perspective-correct attribute interpolation (pos, nrm, uv, uv2, custom0..2, col4)
//      - Exact analytic screen-space derivatives (dUV/dx, dUV/dy) & mip selection
//      - Real 24-layer PBR Texture2DArray sampling (road_sd, world_xz+triplanar, polar_plaza)
//      - sRGB->linear albedo, tangent-space normal mapping, ORMH decoding, primary/secondary blend
//      - Approximate GGX PBR, 3-cascade directional soft shadows, contact AO, bounded local
//        omni/spot fixtures, linear HDR aerial perspective, AgX-like tonemap/exposure
//      - Multi-AOV output: beauty, albedo, normal, roughness, kit_id, owner_id, depth
// NOT native Godot Forward+ GPU. Never simulates SSR or real GPU frame timings.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <limits>
#include <string>
#include <thread>
#include <unordered_set>
#include <vector>

using namespace std;

namespace {

constexpr float kPi = 3.14159265358979323846f;
constexpr float kTwoPi = 6.28318530717958647692f;
constexpr float kInvPi = 0.31830988618379067154f;

struct V {
    float x = 0, y = 0, z = 0;
    V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
    V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
    V operator*(float b) const { return {x * b, y * b, z * b}; }
    V operator*(V b) const { return {x * b.x, y * b.y, z * b.z}; }
    float dot(V b) const { return x * b.x + y * b.y + z * b.z; }
    V cross(V b) const { return {y * b.z - z * b.y, z * b.x - x * b.z, x * b.y - y * b.x}; }
    float len2() const { return dot(*this); }
    float len() const { return sqrtf(max(0.0f, len2())); }
    V unit() const { return *this * (1.0f / sqrtf(max(1e-18f, dot(*this)))); }
};

struct V2 {
    float x = 0, y = 0;
    V2 operator+(V2 b) const { return {x + b.x, y + b.y}; }
    V2 operator-(V2 b) const { return {x - b.x, y - b.y}; }
    V2 operator*(float s) const { return {x * s, y * s}; }
    float dot(V2 b) const { return x * b.x + y * b.y; }
    float len() const { return sqrtf(max(0.0f, x * x + y * y)); }
};

struct V4 {
    float x = 0, y = 0, z = 0, w = 0;
    V4 operator+(V4 b) const { return {x + b.x, y + b.y, z + b.z, w + b.w}; }
    V4 operator*(float s) const { return {x * s, y * s, z * s, w * s}; }
};

istream& operator>>(istream& s, V& v) { return s >> v.x >> v.y >> v.z; }

inline float sat(float a) { return clamp(a, 0.0f, 1.0f); }
inline V satV(V a) { return {sat(a.x), sat(a.y), sat(a.z)}; }
inline V mixV(V a, V b, float t) { return a * (1.0f - t) + b * t; }
inline V4 mixV4(V4 a, V4 b, float t) { return a * (1.0f - t) + b * t; }
inline float mixF(float a, float b, float t) { return a + (b - a) * t; }
inline float smoothstepF(float e0, float e1, float x) {
    float t = sat((x - e0) / max(1e-6f, e1 - e0));
    return t * t * (3.0f - 2.0f * t);
}

inline float srgbToLinearF(float c) {
    c = sat(c);
    return (c <= 0.04045f) ? (c / 12.92f) : powf((c + 0.055f) / 1.055f, 2.4f);
}

inline V srgbToLinearV(V c) {
    return {srgbToLinearF(c.x), srgbToLinearF(c.y), srgbToLinearF(c.z)};
}

inline float linearToSrgbF(float c) {
    c = sat(c);
    return (c <= 0.0031308f) ? (c * 12.92f) : (1.055f * powf(c, 1.0f / 2.4f) - 0.055f);
}

inline V linearToSrgbV(V c) {
    return {linearToSrgbF(c.x), linearToSrgbF(c.y), linearToSrgbF(c.z)};
}

inline uint8_t floatToByte(float v) {
    return uint8_t(clamp(int(sat(v) * 255.0f + 0.5f), 0, 255));
}

inline uint64_t tileKey(int x, int z) {
    return (uint64_t(uint32_t(x)) << 32) | uint32_t(z);
}

// ============================================================================
// LEGACY ROUND 4 / ROUND 6 MODE (100% backward-compatible with 116-byte ABI)
// ============================================================================
namespace legacy_v1 {

struct Vertex { V p, n, c; };
struct Triangle { Vertex v[3]; float emission; uint32_t kind; };
static_assert(sizeof(Triangle) == 116);
struct Light { V p, c; float energy, reach; };
struct Hit { float z = 1e9f; V n, c; float glow = 0; uint32_t kind = 0; };

int W, H;
float focal, nearZ, farZ, energy, ambient, exposure, density, tile, ox, oz;
float solarDiameter;
bool night;
V eye, fwd, rightV, up, sun, radiance, sky, skyline, ambientTint, haze;
vector<Light> lights;
vector<Hit> pix;
unordered_set<uint64_t> resident;

bool retreat(V p) {
    return tile > 0 && resident.count(tileKey(int(floorf((p.x - ox) / tile)), int(floorf((p.z - oz) / tile))));
}

struct Cascade {
    static constexpr int size = 3072;
    vector<float> depth;
    V u, v, o;
    float step;
    explicit Cascade(float radius) {
        step = radius * 2 / size;
        u = sun.cross({0, 1, 0}).unit() * (1 / step);
        v = sun.cross(u).unit() * (1 / step);
        o = eye + fwd * (radius * 0.36f);
        depth.assign(size * size, -1e8f);
    }
    V project(V p) const {
        V q = p - o;
        return {q.dot(u) + size * 0.5f, q.dot(v) + size * 0.5f, q.dot(sun)};
    }
    float visibility(V p, float slope) const {
        V q = project(p);
        if (q.x < 2 || q.x >= size - 2 || q.y < 2 || q.y >= size - 2) return -1;
        float z = q.z + step * (0.85f + 1.75f * (1 - slope));
        int idx = int(q.x) + int(q.y) * size, c = 0;
        for (int j = -size; j <= size; j += size)
            for (int i = -1; i <= 1; i++) c += depth[idx + j + i] <= z;
        return c / 9.0f;
    }
};

vector<Cascade> maps;

void raster(const Triangle& tri, Cascade* shadow) {
    V a[3];
    auto* v = tri.v;
    int w = shadow ? Cascade::size : W, h = shadow ? Cascade::size : H;
    for (int k = 0; k < 3; k++) {
        if (shadow) a[k] = shadow->project(v[k].p);
        else {
            V q = v[k].p - eye;
            float r = 1 / max(nearZ, q.dot(fwd));
            a[k] = {W * 0.5f + focal * r * q.dot(rightV), H * 0.5f - focal * r * q.dot(up), r};
        }
    }
    V l = a[1] - a[0], m = a[2] - a[0];
    float det = l.x * m.y - l.y * m.x;
    if (abs(det) < 1e-6f) return;
    int x0 = max(0, int(ceilf(min({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    int x1 = min(w - 1, int(floorf(max({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    if (x1 < x0) return;
    int y0 = max(0, int(ceilf(min({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    int y1 = min(h - 1, int(floorf(max({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
        float dx = x + 0.5f - a[0].x, dy = y + 0.5f - a[0].y;
        float b = (dx * m.y - dy * m.x) / det, c = (dy * l.x - dx * l.y) / det, t = 1 - b - c;
        if (min({b, c, t}) < -1e-5f) continue;
        int idx = y * w + x;
        float z = t * a[0].z + b * a[1].z + c * a[2].z;
        if (shadow) {
            shadow->depth[idx] = max(shadow->depth[idx], z);
            continue;
        }
        float depth = 1 / z;
        Hit& hit = pix[idx];
        if (depth >= min(farZ, hit.z)) continue;
        t *= a[0].z * depth; b *= a[1].z * depth; c *= a[2].z * depth;
        if (tri.kind == 3 && retreat(v[0].p * t + v[1].p * b + v[2].p * c)) continue;
        hit = {depth, (v[0].n * t + v[1].n * b + v[2].n * c).unit(),
               v[0].c * t + v[1].c * b + v[2].c * c, tri.emission, tri.kind};
    }
}

void draw(const Triangle& t) {
    if (t.kind == 8) return;
    if (t.kind != 1 && t.kind != 3 && t.kind != 6) for (auto& map : maps) raster(t, &map);
    Vertex clipped[5];
    int count = 0;
    for (int i = 0; i < 3; i++) {
        auto a = t.v[i], b = t.v[(i + 1) % 3];
        float x = (a.p - eye).dot(fwd) - nearZ, y = (b.p - eye).dot(fwd) - nearZ;
        if (x >= 0) clipped[count++] = a;
        if ((x >= 0) != (y >= 0)) {
            float r = x / (x - y);
            clipped[count++] = {mixV(a.p, b.p, r), mixV(a.n, b.n, r), mixV(a.c, b.c, r)};
        }
    }
    for (int i = 2; i < count; i++)
        raster({{clipped[0], clipped[i - 1], clipped[i]}, t.emission, t.kind}, nullptr);
}

float ao(int x, int y, float depth) {
    float f = 0;
    int offset = clamp(int(0.25f * focal / depth), 2, 16);
    for (int k : {2, offset, offset * 2}) for (int j : {-k, 0, k}) for (int i : {-k, 0, k}) {
        if ((i == 0 && j == 0) || x + i < 0 || x + i >= W || y + j < 0 || y + j >= H) continue;
        float d = depth - pix[(y + j) * W + x + i].z;
        float gap = k * depth / focal;
        if (d > gap * 0.55f && d < max(0.28f, 5 * gap)) f += sat(d / (gap + 0.0001f));
    }
    return 1 - 0.042f * f;
}

float display(float x) {
    x = max(0.0f, x * exposure);
    return sqrtf(sat((x * (1.5f * x + 0.47f)) / (x * (1.5f * x + 0.77f) + 0.55f)));
}

V shade(int x, int y) {
    const Hit& a = pix[y * W + x];
    V ray = fwd + rightV * ((x + 0.5f - W * 0.5f) / focal) + up * ((H * 0.5f - y - 0.5f) / focal);
    V dir = ray.unit();
    float angle = sat(dir.dot(sun));
    V air = mixV(skyline, sky, powf(sat(dir.y * 1.25f), 0.57f));
    if (a.z >= 1e8f) {
        float disk = sat((angle - cosf(solarDiameter * 0.008726646f)) * focal * 150 + 0.5f);
        float scatter = 0.045f * powf(angle, 30) + 0.16f * powf(angle, 630);
        return air + radiance * (energy * (scatter + (night ? 0.9f : 2.0f) * disk));
    }
    V p = eye + ray * a.z, n = a.n;
    if (n.dot(dir) > 0) n = n * (-1);
    V c = a.c;
    float face = sat(n.dot(sun));
    float lit = 1;
    if (a.kind != 6 && face > 0) for (auto const& map : maps) {
        float f = map.visibility(p, face);
        if (f >= 0) { lit = f; break; }
    }
    float edge = ao(x, y, a.z);
    V base = c * c;
    V lamp{};
    for (const auto& l : lights) {
        V d = l.p - p;
        float r2 = d.dot(d);
        if (r2 >= l.reach * l.reach) continue;
        float r = sqrtf(max(0.00001f, r2)), att = sat(1 - r / l.reach);
        lamp = lamp + l.c * (l.energy * att * att * (0.15f + 0.85f * sat(n.dot(d) * (1 / r))) / (1 + 0.19f * r2));
    }
    V env = mixV(ambientTint, V{1, 1, 1}, 0.23f) * (ambient * (0.94f + 0.33f * n.y));
    V col = base * (env * edge + radiance * (lit * face * energy * 0.64f) + lamp) * edge + base * a.glow;
    if (a.kind == 1) {
        V refl = dir - n * (2 * dir.dot(n));
        float f = 0.06f + 0.56f * powf(1 - abs(dir.dot(n)), 3.0f);
        col = mixV(col, air * air, f) + radiance * (lit * energy * powf(sat(sun.dot(refl)), 128));
    }
    float dist = sqrtf((p - eye).dot(p - eye));
    float fog = 1 - expf(-dist * density);
    V graded = {display(col.x), display(col.y), display(col.z)};
    return mixV(graded, mixV(haze, air, 0.4f), fog);
}

int runLegacy(const char* triPath) {
    int count;
    float fov;
    cin >> W >> H >> eye >> fwd >> up >> fov >> nearZ >> farZ >> sun >> radiance >> energy >> ambientTint >> ambient
        >> sky >> skyline >> exposure >> solarDiameter >> night >> haze >> density >> tile >> ox >> oz >> count;
    if (!cin || count < 0 || count > 100000) return 3;
    for (int i = 0; i < count; i++) { int x, z; cin >> x >> z; resident.insert(tileKey(x, z)); }
    cin >> count;
    if (!cin || W <= 0 || H <= 0 || W > 7680 || H > 4320 || count < 0 || count > 4096) return 3;
    lights.resize(count);
    for (auto& l : lights) cin >> l.p >> l.c >> l.energy >> l.reach;
    if (!cin || nearZ <= 0 || farZ <= nearZ || fov < 1 || fov >= 180) return 4;
    fwd = fwd.unit(); rightV = fwd.cross(up).unit(); up = rightV.cross(fwd).unit(); sun = sun.unit();
    focal = H * 0.5f / tanf(fov * 3.14159265f / 360);
    pix.resize(size_t(W) * size_t(H));
    for (float r : {32.0f, 160.0f, 640.0f}) maps.emplace_back(r);
    FILE* file = fopen(triPath, "rb");
    if (!file) return 5;
    vector<Triangle> buffer(8192);
    size_t n;
    while ((n = fread(buffer.data(), sizeof(Triangle), buffer.size(), file)) != 0)
        for (size_t i = 0; i < n; i++) draw(buffer[i]);
    if (ferror(file)) return 6;
    fclose(file);
    vector<uint8_t> rgb;
    rgb.reserve(size_t(W) * size_t(H) * 3);
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
        V q = shade(x, y);
        for (float s : {q.x, q.y, q.z}) rgb.push_back(uint8_t(sat(s) * 255 + 0.5f));
    }
    return fwrite(rgb.data(), 1, rgb.size(), stdout) == rgb.size() ? 0 : 7;
}

} // namespace legacy_v1

// ============================================================================
// V5-04 OFFLINE CPU PBR MATERIAL & LIGHTING DIAGNOSTIC REPLAY
// ============================================================================
namespace v5_pbr {

constexpr uint32_t FLAG_SURFACE_ARRAY_V2         = 1u << 0;
constexpr uint32_t FLAG_SURFACE_ARRAY_V1_TERRAIN = 1u << 1;
constexpr uint32_t FLAG_CAST_SHADOW              = 1u << 2;
constexpr uint32_t FLAG_DOUBLE_SIDED             = 1u << 3;
constexpr uint32_t FLAG_SURFACE_ARRAY_V1_CAPITAL = 1u << 4;

constexpr uint32_t AOV_BEAUTY    = 1u << 0;
constexpr uint32_t AOV_ALBEDO    = 1u << 1;
constexpr uint32_t AOV_NORMAL    = 1u << 2;
constexpr uint32_t AOV_ROUGHNESS = 1u << 3;
constexpr uint32_t AOV_KIT_ID    = 1u << 4;
constexpr uint32_t AOV_OWNER_ID  = 1u << 5;
constexpr uint32_t AOV_DEPTH     = 1u << 6;

constexpr int ZONE_NATURAL     = 0;
constexpr int ZONE_CARRIAGEWAY = 1;
constexpr int ZONE_GUTTER      = 2;
constexpr int ZONE_CURB        = 3;
constexpr int ZONE_SIDEWALK    = 4;
constexpr int ZONE_GREENBELT   = 5;
[[maybe_unused]] constexpr int ZONE_TREE_PIT    = 6;
constexpr int ZONE_FRONTAGE    = 7;
constexpr int ZONE_PLAZA       = 8;
constexpr int ZONE_QUAY        = 9;
constexpr int ZONE_TRAIL       = 10;
constexpr int ZONE_SHOULDER    = 11;
constexpr int ZONE_CROSSING    = 12;
constexpr int ZONE_STAIRS      = 13;
constexpr int ZONE_BRIDGE      = 14;

struct V5Vertex {
    float p[3];
    float n[3];
    float uv[2];
    float uv2[2];
    float c0[4];
    float c1[4];
    float c2[4];
    float col4[4];
};
static_assert(sizeof(V5Vertex) == 104);

struct V5Triangle {
    V5Vertex v[3];
    float emission;
    float base_roughness;
    float base_metallic;
    float base_ao;
    uint32_t category;
    uint32_t mat_flags;
    uint32_t binding_idx;
    uint32_t owner_num_id;
    int32_t flat_zone_id;
    int32_t flat_grade_id;
    int32_t flat_kit_pri;
    int32_t flat_kit_sec;
    uint32_t surface_src;
    uint32_t reserved;
};
static_assert(sizeof(V5Triangle) == 368);

struct DrawTri {
    V5Triangle tri;
    V a[3]; // screen (x, y, 1/z)
    float lx = 0, ly = 0, mx = 0, my = 0, inv_det = 0;
};

struct VisPixel {
    float z = 1e9f;
    uint32_t draw_idx = 0xFFFFFFFFu;
    float b = 0.0f;
    float c = 0.0f;
};

struct LocalLight {
    int type = 0; // 0 = omni, 1 = spot
    V pos;
    V dir;
    V color; // linear RGB
    float energy = 0.0f;
    float range = 1.0f;
    float attenuation = 1.0f;
    float spot_cos_outer = 0.707f;
    float spot_attenuation = 1.0f;
    bool negative = false;
};

// Locked 1:1 with scripts/engineering/lib/v5-preview/palette.mjs
constexpr uint8_t kKitPalette[24][3] = {
    {76, 175, 80},    // 0  natural_meadow
    {141, 110, 99},   // 1  natural_soil
    {158, 158, 158},  // 2  natural_scree
    {96, 125, 139},   // 3  natural_rock
    {56, 118, 29},    // 4  natural_forest_duff
    {244, 211, 94},   // 5  natural_sand
    {236, 226, 198},  // 6  ashlar_ceremonial
    {230, 126, 34},   // 7  cobble_commercial
    {192, 132, 87},   // 8  cobble_residential
    {184, 150, 96},   // 9  cobble_post_road
    {41, 128, 185},   // 10 gutter_channel_stone
    {231, 76, 60},    // 11 gutter_iron_grate
    {241, 196, 15},   // 12 curb_dressed_stone
    {155, 89, 182},   // 13 sidewalk_flagstone
    {211, 84, 0},     // 14 frontage_apron_tile
    {26, 188, 156},   // 15 plaza_mosaic_ashlar
    {52, 73, 94},     // 16 quay_harbor_slab
    {232, 67, 147},   // 17 crossing_sett
    {108, 92, 231},   // 18 stair_tread_stone
    {0, 184, 148},    // 19 bridge_deck_masonry
    {121, 85, 72},    // 20 rutted_earth_track
    {189, 195, 199},  // 21 gravel_shoulder
    {106, 137, 62},   // 22 trail_compacted_duff
    {160, 82, 45},    // 23 tree_pit_mulch_soil
};

// Locked 1:1 with scripts/engineering/lib/v5-preview/palette.mjs::ownerNumericIdToRgb
inline array<uint8_t, 3> ownerColor(uint32_t id) {
    if (id == 0) return {56, 60, 68};
    uint32_t x = id;
    x = (x ^ (x >> 16)) * 0x85ebca6bu;
    x = (x ^ (x >> 13)) * 0xc2b2ae35u;
    x = x ^ (x >> 16);
    float hue = float(x & 0xffffu) / 65536.0f;
    float satv = 0.62f + (float((x >> 16) & 0xffu) / 255.0f) * 0.28f;
    float val = 0.68f + (float((x >> 24) & 0xffu) / 255.0f) * 0.28f;
    float h6 = hue * 6.0f;
    int sector = int(floorf(h6)) % 6;
    float f = h6 - floorf(h6);
    float p = val * (1.0f - satv);
    float q = val * (1.0f - f * satv);
    float t = val * (1.0f - (1.0f - f) * satv);
    float r = 0, g = 0, b = 0;
    if (sector == 0) { r = val; g = t; b = p; }
    else if (sector == 1) { r = q; g = val; b = p; }
    else if (sector == 2) { r = p; g = val; b = t; }
    else if (sector == 3) { r = p; g = q; b = val; }
    else if (sector == 4) { r = t; g = p; b = val; }
    else { r = val; g = p; b = q; }
    return {
        uint8_t(clamp(int(roundf(r * 255.0f)), 0, 255)),
        uint8_t(clamp(int(roundf(g * 255.0f)), 0, 255)),
        uint8_t(clamp(int(roundf(b * 255.0f)), 0, 255)),
    };
}

struct TexPack {
    uint32_t layer_count = 0;
    uint32_t mip_count = 0;
    uint32_t base_res = 0;
    vector<uint32_t> mip_w;
    vector<uint32_t> mip_h;
    vector<size_t> mip_rel_off;
    size_t channel_stride = 0;
    size_t layer_stride = 0;
    vector<uint8_t> pixels;
    float srgb_lut[256];

    bool load(const char* path) {
        for (int i = 0; i < 256; i++) srgb_lut[i] = srgbToLinearF(i / 255.0f);
        FILE* f = fopen(path, "rb");
        if (!f) return false;
        char magic[8];
        uint32_t hdr[6];
        if (fread(magic, 1, 8, f) != 8 || memcmp(magic, "V5TXPK01", 8) != 0) {
            fclose(f);
            return false;
        }
        if (fread(hdr, sizeof(uint32_t), 6, f) != 6) { fclose(f); return false; }
        layer_count = hdr[0];
        mip_count = hdr[1];
        base_res = hdr[2];
        uint32_t channels = hdr[3];
        if (layer_count == 0 || layer_count > 256 || mip_count == 0 || mip_count > 16 || channels != 3) {
            fclose(f);
            return false;
        }
        mip_w.resize(mip_count);
        mip_h.resize(mip_count);
        mip_rel_off.resize(mip_count);
        size_t off = 0;
        for (uint32_t m = 0; m < mip_count; m++) {
            uint32_t dims[2];
            if (fread(dims, sizeof(uint32_t), 2, f) != 2) { fclose(f); return false; }
            mip_w[m] = dims[0];
            mip_h[m] = dims[1];
            mip_rel_off[m] = off;
            off += size_t(dims[0]) * size_t(dims[1]) * 4;
        }
        channel_stride = off;
        layer_stride = channel_stride * 3;
        size_t total = layer_stride * layer_count;
        pixels.resize(total);
        bool ok = fread(pixels.data(), 1, total, f) == total;
        fclose(f);
        return ok;
    }

    inline const uint8_t* texelPtr(int layer, int channel, int mip, float u, float v) const {
        int l = clamp(layer, 0, int(layer_count) - 1);
        int m = clamp(mip, 0, int(mip_count) - 1);
        uint32_t w = mip_w[m], h = mip_h[m];
        float fu = u - floorf(u);
        float fv = v - floorf(v);
        int ix = clamp(int(floorf(fu * float(w))), 0, int(w) - 1);
        int iy = clamp(int(floorf(fv * float(h))), 0, int(h) - 1);
        size_t off = size_t(l) * layer_stride + size_t(channel) * channel_stride + mip_rel_off[m]
                     + (size_t(iy) * size_t(w) + size_t(ix)) * 4;
        return pixels.data() + off;
    }

    inline V sampleAlbedoMip(int layer, int mip, float u, float v) const {
        const uint8_t* p = texelPtr(layer, 0, mip, u, v);
        return {srgb_lut[p[0]], srgb_lut[p[1]], srgb_lut[p[2]]};
    }

    inline V sampleNormalMip(int layer, int mip, float u, float v) const {
        const uint8_t* p = texelPtr(layer, 1, mip, u, v);
        V ts = {p[0] * (2.0f / 255.0f) - 1.0f, p[1] * (2.0f / 255.0f) - 1.0f, p[2] * (2.0f / 255.0f) - 1.0f};
        float l2 = ts.len2();
        if (l2 < 1e-5f) return {0.0f, 0.0f, 1.0f};
        return ts * (1.0f / sqrtf(l2));
    }

    inline V4 sampleOrmhMip(int layer, int mip, float u, float v) const {
        const uint8_t* p = texelPtr(layer, 2, mip, u, v);
        constexpr float inv = 1.0f / 255.0f;
        return {p[0] * inv, p[1] * inv, p[2] * inv, p[3] * inv};
    }

    inline void sampleLod(int layer, float u, float v, float lod, V& alb, V& tn, V4& ormh) const {
        float clod = clamp(lod, 0.0f, float(mip_count - 1));
        int m0 = int(floorf(clod));
        int m1 = min(m0 + 1, int(mip_count) - 1);
        float frac = clod - float(m0);
        if (frac < 1e-4f || m0 == m1) {
            alb = sampleAlbedoMip(layer, m0, u, v);
            tn = sampleNormalMip(layer, m0, u, v);
            ormh = sampleOrmhMip(layer, m0, u, v);
            return;
        }
        alb = mixV(sampleAlbedoMip(layer, m0, u, v), sampleAlbedoMip(layer, m1, u, v), frac);
        tn = mixV(sampleNormalMip(layer, m0, u, v), sampleNormalMip(layer, m1, u, v), frac).unit();
        ormh = mixV4(sampleOrmhMip(layer, m0, u, v), sampleOrmhMip(layer, m1, u, v), frac);
    }

    // Matches Godot `filter_nearest_mipmap_anisotropic` + `repeat_enable`
    // Exact 1-tap nearest at mip 0 for magnification/1:1, with up to 4-tap anisotropy at grazing angles.
    void sampleGrad(int layer, V2 uv, V2 ddx, V2 ddy, V& alb, V& tn, V4& ormh) const {
        float bw = float(base_res);
        float rx = hypotf(ddx.x * bw, ddx.y * bw);
        float ry = hypotf(ddy.x * bw, ddy.y * bw);
        float rmax = max(rx, ry);
        float rmin = min(rx, ry);
        if (rmax <= 0.75f || (rmax <= rmin * 1.5f)) {
            float lod = (rmax <= 1e-8f) ? 0.0f : max(0.0f, log2f(rmax));
            sampleLod(layer, uv.x, uv.y, lod, alb, tn, ormh);
            return;
        }
        float ratio = clamp(rmax / max(rmin, 1e-4f), 1.0f, 4.0f);
        int taps = clamp(int(ceilf(ratio)), 1, 4);
        float lod = max(0.0f, log2f(max(rmax / float(taps), 1e-8f)));
        V2 major = (rx >= ry) ? ddx : ddy;
        V alb_acc{0, 0, 0};
        V tn_acc{0, 0, 0};
        V4 ormh_acc{0, 0, 0, 0};
        float inv_taps = 1.0f / float(taps);
        for (int i = 0; i < taps; i++) {
            float s = (float(i) + 0.5f) * inv_taps - 0.5f;
            V a_t, n_t;
            V4 o_t;
            sampleLod(layer, uv.x + major.x * s, uv.y + major.y * s, lod, a_t, n_t, o_t);
            alb_acc = alb_acc + a_t;
            tn_acc = tn_acc + n_t;
            ormh_acc = ormh_acc + o_t;
        }
        alb = alb_acc * inv_taps;
        tn = (tn_acc.len2() > 1e-6f) ? tn_acc.unit() : V{0, 0, 1};
        ormh = ormh_acc * inv_taps;
    }
};

struct Config {
    int W = 1920, H = 1080;
    uint32_t aov_mask = 0x7Fu;
    V eye, fwd, rightV, up;
    float fov = 60.0f, nearZ = 0.05f, farZ = 4500.0f, focal = 1000.0f;
    // Sun
    V sun_dir, sun_color_lin;
    float sun_energy = 1.35f, sun_angular_deg = 0.53f, sun_shadow_max_dist = 600.0f;
    bool sun_shadow_enabled = true;
    // Sky / ambient
    V sky_top_lin, sky_horizon_lin, ground_horizon_lin, ambient_color_lin;
    float ambient_energy = 0.65f, ambient_sky_contrib = 0.72f, daylight_factor = 1.0f;
    bool is_night = false;
    // Wetness / weather
    float wetness_global = 0.0f, rain_intensity = 0.0f, snow_intensity = 0.0f, puddle_fill_01 = 0.0f;
    // Surface array parameters
    float tile_m = 4.0f, blend_strength = 1.0f, normal_strength = 1.0f;
    float lod_start_m = 36.0f, lod_end_m = 48.0f, triplanar_ny_threshold = 0.70f;
    V2 plaza_center_xz{0.0f, 0.0f};
    bool plaza_use_world_center = false;
    float plaza_radial_scale = 1.0f, plaza_apron_radius_m = 18.0f, plaza_polar_blend = 0.88f;
    // Aerial fog
    bool aerial_enabled = false;
    float aerial_beta0 = 0.0f, aerial_scale_height = 320.0f, aerial_near_start = 180.0f;
    V aerial_air_lin, aerial_inscatter_lin;
    // Exposure / Tonemap
    float tonemap_exposure = 1.0f, tonemap_white = 6.0f, contrast = 1.0f, saturation = 1.0f;
    // Horizon residency
    float tile_size = 0.0f, ox = 0.0f, oz = 0.0f;
    unordered_set<uint64_t> resident;
    // Local fixtures
    vector<LocalLight> lights;
};

struct ShadowCascade {
    static constexpr int size = 2048;
    vector<float> depth;
    V u, v, o, dir;
    float step = 1.0f;

    ShadowCascade(float radius, V eye, V fwd, V sun_dir) : dir(sun_dir) {
        step = radius * 2.0f / float(size);
        V ref_up = (fabsf(sun_dir.y) > 0.98f) ? V{0, 0, 1} : V{0, 1, 0};
        u = sun_dir.cross(ref_up).unit() * (1.0f / step);
        v = sun_dir.cross(u).unit() * (1.0f / step);
        o = eye + fwd * (radius * 0.36f);
        depth.assign(size_t(size) * size_t(size), -1e8f);
    }

    inline V project(V p) const {
        V q = p - o;
        return {q.dot(u) + size * 0.5f, q.dot(v) + size * 0.5f, q.dot(dir)};
    }

    float visibility(V p, V geom_n, float ndotl) const {
        V p_off = p + geom_n * (step * 0.75f);
        V q = project(p_off);
        if (q.x < 3.0f || q.x >= size - 3.0f || q.y < 3.0f || q.y >= size - 3.0f) return -1.0f;
        float c_nl = sat(ndotl);
        float slope_tan = min(4.0f, sqrtf(max(0.0f, 1.0f - c_nl * c_nl)) / max(c_nl, 0.15f));
        float bias = step * (1.25f + slope_tan * 1.65f);
        float z = q.z + bias;
        int cx = int(q.x), cy = int(q.y);
        // 3x3 weighted PCF soft shadow filter
        float acc = 0.0f;
        static constexpr float kW[3] = {1.0f, 2.0f, 1.0f};
        for (int dy = -1; dy <= 1; dy++) {
            int row = (cy + dy) * size;
            float wy = kW[dy + 1];
            for (int dx = -1; dx <= 1; dx++) {
                float w = wy * kW[dx + 1];
                acc += (depth[row + cx + dx] <= z) ? w : 0.0f;
            }
        }
        return acc * (1.0f / 16.0f);
    }
};

inline bool isRoadAlignedZone(int z) {
    return z == ZONE_CARRIAGEWAY || z == ZONE_GUTTER || z == ZONE_CURB || z == ZONE_SIDEWALK
        || z == ZONE_FRONTAGE || z == ZONE_QUAY || z == ZONE_TRAIL || z == ZONE_SHOULDER
        || z == ZONE_CROSSING || z == ZONE_STAIRS || z == ZONE_BRIDGE;
}

// Locked 1:1 with godot/shaders/seed_surface_array.gdshaderinc::seed_sa_kit_to_semantic_id
inline int kitToSemanticId(int kit_id, int zone_id) {
    if (kit_id == 11) return 11; // gutter_iron_grate -> iron
    if (kit_id == 0) return 22;  // natural_meadow -> foliage
    if (kit_id == 1 || kit_id == 4 || kit_id == 20 || kit_id == 22 || kit_id == 23) return 23; // soil
    if (kit_id == 5) return 24;  // natural_sand -> sand
    if (kit_id == 14) return 6;  // frontage_apron_tile -> tile
    if (kit_id == 6 || kit_id == 12 || kit_id == 13 || kit_id == 15 || kit_id == 16) return 3; // ashlar
    if (zone_id == ZONE_GREENBELT) return 22;
    return 2; // stone
}

inline void semanticPbrProfile(int sem_id, float& base_metal, float& base_spec, float& wet_rough_target) {
    if (sem_id == 11 || sem_id == 8 || sem_id == 9) {
        base_metal = 0.84f; base_spec = 0.68f; wet_rough_target = 0.18f;
    } else if (sem_id == 10) {
        base_metal = 0.90f; base_spec = 0.72f; wet_rough_target = 0.16f;
    } else if (sem_id == 6) {
        base_metal = 0.0f; base_spec = 0.56f; wet_rough_target = 0.20f;
    } else if (sem_id == 22 || sem_id == 23 || sem_id == 24) {
        base_metal = 0.0f; base_spec = 0.36f; wet_rough_target = 0.30f;
    } else {
        base_metal = 0.0f; base_spec = 0.48f; wet_rough_target = 0.22f;
    }
}

// Exact orientation-invariant Jacobian tangent basis (dp/du, dp/dv projected orthogonal to world_n).
// Guarantees +T aligns with +u and +B aligns with +v regardless of screen Y-axis direction.
inline void computeTangentBasis(V dp_dx, V dp_dy, V2 duv_dx, V2 duv_dy, V wn, V fallback_t, V& out_t, V& out_b) {
    float det = duv_dx.x * duv_dy.y - duv_dy.x * duv_dx.y;
    if (fabsf(det) > 1e-10f) {
        float inv_det = 1.0f / det;
        V dp_du = (dp_dx * duv_dy.y - dp_dy * duv_dx.y) * inv_det;
        V dp_dv = (dp_dy * duv_dx.x - dp_dx * duv_dy.x) * inv_det;
        V t = dp_du - wn * dp_du.dot(wn);
        V b = dp_dv - wn * dp_dv.dot(wn);
        if (t.len2() > 1e-10f && b.len2() > 1e-10f) {
            out_t = t.unit();
            out_b = b.unit();
            return;
        }
    }
    V ft = fallback_t - wn * fallback_t.dot(wn);
    if (ft.len2() < 1e-5f) ft = V{0, 0, 1} - wn * wn.z;
    out_t = ft.unit();
    out_b = wn.cross(out_t).unit();
}

inline V applyTangentNormal(V wn, V T, V B, V tn, float strength) {
    float s = max(0.0f, strength);
    float sc = min(s, 1.0f);
    float nz = mixF(1.0f, max(tn.z, 1e-4f), sc);
    V w = T * (tn.x * s) + B * (tn.y * s) + wn * nz;
    return (w.len2() > 1e-8f) ? w.unit() : wn;
}

inline void samplePlanarLayer(
    const TexPack& pack,
    int layer,
    V2 uv,
    V2 ddx,
    V2 ddy,
    float lod_fade,
    V& out_alb,
    V& out_tn,
    V4& out_ormh
) {
    V alb_fine, tn_fine;
    V4 ormh_fine;
    pack.sampleGrad(layer, uv, ddx, ddy, alb_fine, tn_fine, ormh_fine);
    if (lod_fade >= 0.9999f) {
        out_alb = alb_fine;
        out_tn = tn_fine;
        out_ormh = ormh_fine;
        return;
    }
    V alb_macro, tn_macro;
    V4 ormh_macro;
    pack.sampleLod(layer, uv.x, uv.y, 4.5f, alb_macro, tn_macro, ormh_macro);
    out_alb = mixV(alb_macro, alb_fine, lod_fade);
    out_tn = mixV(V{0.0f, 0.0f, 1.0f}, tn_fine, lod_fade).unit();
    out_ormh = mixV4(ormh_macro, ormh_fine, lod_fade);
}

inline void sampleNaturalLayer(
    const TexPack& pack,
    const Config& cfg,
    V world_pos,
    V wn,
    float inv_tile,
    int layer,
    float lod_fade,
    V2 ddx_xz, V2 ddy_xz,
    V2 ddx_zy, V2 ddy_zy,
    V2 ddx_xy, V2 ddy_xy,
    V& out_alb,
    V& out_wn,
    V4& out_ormh
) {
    V2 uv_y{world_pos.x * inv_tile, world_pos.z * inv_tile};
    V alb_y, tn_y;
    V4 ormh_y;
    samplePlanarLayer(pack, layer, uv_y, ddx_xz, ddy_xz, lod_fade, alb_y, tn_y, ormh_y);

    V ty = V{1.0f, 0.0f, 0.0f} - wn * wn.x;
    ty = (ty.len2() > 1e-6f) ? ty.unit() : V{1.0f, 0.0f, 0.0f};
    V by = V{0.0f, 0.0f, 1.0f} - wn * wn.z;
    by = (by.len2() > 1e-6f) ? by.unit() : V{0.0f, 0.0f, 1.0f};
    V wn_y = applyTangentNormal(wn, ty, by, tn_y, cfg.normal_strength);

    float ny_thresh = clamp(cfg.triplanar_ny_threshold, 0.35f, 0.90f);
    if (wn.y >= ny_thresh) {
        out_alb = alb_y;
        out_wn = wn_y;
        out_ormh = ormh_y;
        return;
    }

    float tri_blend = 1.0f - smoothstepF(ny_thresh - 0.12f, ny_thresh, wn.y);
    float wx4 = powf(fabsf(wn.x), 4.0f);
    float wy4 = powf(fabsf(wn.y), 4.0f);
    float wz4 = powf(fabsf(wn.z), 4.0f);
    float wsum = max(wx4 + wy4 + wz4, 1e-4f);
    float twx = wx4 / wsum, twy = wy4 / wsum, twz = wz4 / wsum;

    V alb_acc = alb_y * twy;
    V4 ormh_acc = ormh_y * twy;
    V wn_acc = wn_y * twy;

    if (twx > 0.02f) {
        float sx = (wn.x >= 0.0f) ? 1.0f : -1.0f;
        V2 uv_x{world_pos.z * sx * inv_tile, world_pos.y * inv_tile};
        V alb_x, tn_x;
        V4 ormh_x;
        samplePlanarLayer(pack, layer, uv_x, ddx_zy, ddy_zy, lod_fade, alb_x, tn_x, ormh_x);
        V tx = (V{0.0f, 0.0f, sx} - wn * (wn.z * sx)).unit();
        V bx = (V{0.0f, 1.0f, 0.0f} - wn * wn.y).unit();
        V wn_x = applyTangentNormal(wn, tx, bx, tn_x, cfg.normal_strength);
        alb_acc = alb_acc + alb_x * twx;
        ormh_acc = ormh_acc + ormh_x * twx;
        wn_acc = wn_acc + wn_x * twx;
    }

    if (twz > 0.02f) {
        float sz = (wn.z >= 0.0f) ? 1.0f : -1.0f;
        V2 uv_z{world_pos.x * (-sz) * inv_tile, world_pos.y * inv_tile};
        V alb_z, tn_z;
        V4 ormh_z;
        samplePlanarLayer(pack, layer, uv_z, ddx_xy, ddy_xy, lod_fade, alb_z, tn_z, ormh_z);
        V tz = (V{-sz, 0.0f, 0.0f} - wn * (-wn.x * sz)).unit();
        V bz = (V{0.0f, 1.0f, 0.0f} - wn * wn.y).unit();
        V wn_z = applyTangentNormal(wn, tz, bz, tn_z, cfg.normal_strength);
        alb_acc = alb_acc + alb_z * twz;
        ormh_acc = ormh_acc + ormh_z * twz;
        wn_acc = wn_acc + wn_z * twz;
    }

    out_alb = mixV(alb_y, alb_acc, tri_blend);
    out_ormh = mixV4(ormh_y, ormh_acc, tri_blend);
    out_wn = mixV(wn_y, (wn_acc.len2() > 1e-6f) ? wn_acc.unit() : wn_y, tri_blend).unit();
}

inline void samplePlazaLayer(
    const TexPack& pack,
    const Config& cfg,
    V2 p_rel,
    V2 dp_dx,
    V2 dp_dy,
    V wn,
    int layer,
    float lod_fade,
    V& out_alb,
    V& out_wn,
    V4& out_ormh
) {
    float r = p_rel.len();
    float inv_tile = 1.0f / max(cfg.tile_m, 1.0f);
    float rad_scale = clamp(cfg.plaza_radial_scale, 0.1f, 4.0f);
    float apron_r = max(cfg.plaza_apron_radius_m, 2.0f);
    float apron_t = smoothstepF(apron_r * 0.72f, apron_r, r);
    float polar_w = sat(cfg.plaza_polar_blend * (1.0f - apron_t));

    V2 uv_cart = p_rel * inv_tile;
    V2 cart_ddx = dp_dx * inv_tile;
    V2 cart_ddy = dp_dy * inv_tile;

    V alb_cart{0.5f, 0.5f, 0.5f}, tn_cart{0.0f, 0.0f, 1.0f};
    V4 ormh_cart{1.0f, 0.65f, 0.5f, 0.5f};
    if (polar_w < 0.995f) {
        samplePlanarLayer(pack, layer, uv_cart, cart_ddx, cart_ddy, lod_fade, alb_cart, tn_cart, ormh_cart);
    }
    V ty = (V{1.0f, 0.0f, 0.0f} - wn * wn.x).unit();
    V by = (V{0.0f, 0.0f, 1.0f} - wn * wn.z).unit();
    V wn_cart = applyTangentNormal(wn, ty, by, tn_cart, cfg.normal_strength);

    if (polar_w <= 0.005f) {
        out_alb = alb_cart;
        out_wn = wn_cart;
        out_ormh = ormh_cart;
        return;
    }

    float theta = atan2f(p_rel.y, p_rel.x);
    float scale_r = inv_tile * rad_scale;
    float radial_u = r * scale_r;
    float course_step = 0.5f;
    float band_idx = floorf(radial_u / course_step);
    float band_mid_r = max((band_idx + 0.5f) * course_step / max(scale_r, 1e-4f), 1.25f);
    float ang_repeats = max(4.0f, floorf((kTwoPi * band_mid_r * scale_r) + 0.5f));
    float angular_v = (theta * 0.15915494309f + 0.5f) * ang_repeats;
    V2 uv_polar{radial_u, angular_v};

    float safe_r = max(r, 0.25f);
    V2 e_r = (r > 1e-4f) ? V2{p_rel.x / r, p_rel.y / r} : V2{1.0f, 0.0f};
    V2 e_t{-e_r.y, e_r.x};
    float scale_t = (ang_repeats / kTwoPi) / safe_r;
    V2 polar_ddx{dp_dx.dot(e_r) * scale_r, dp_dx.dot(e_t) * scale_t};
    V2 polar_ddy{dp_dy.dot(e_r) * scale_r, dp_dy.dot(e_t) * scale_t};

    V alb_pol, tn_pol;
    V4 ormh_pol;
    samplePlanarLayer(pack, layer, uv_polar, polar_ddx, polar_ddy, lod_fade, alb_pol, tn_pol, ormh_pol);

    // Crisp carved masonry ring border mortar joint along concentric 0.5-tile course boundaries
    float frac_phase = (radial_u / course_step + 0.5f) - floorf(radial_u / course_step + 0.5f);
    float course_dist_m = fabsf(frac_phase - 0.5f) * (course_step / max(scale_r, 1e-4f));
    float ring_joint = (1.0f - smoothstepF(0.015f, 0.055f, course_dist_m)) * smoothstepF(0.25f, 0.65f, r) * lod_fade;
    alb_pol = alb_pol * mixF(1.0f, 0.78f, ring_joint);
    ormh_pol.x = min(ormh_pol.x, mixF(1.0f, 0.62f, ring_joint));
    ormh_pol.w = mixF(ormh_pol.w, 0.18f, ring_joint);

    V t_rad = (V{e_r.x, 0.0f, e_r.y} - wn * (wn.x * e_r.x + wn.z * e_r.y)).unit();
    V b_tan = (V{e_t.x, 0.0f, e_t.y} - wn * (wn.x * e_t.x + wn.z * e_t.y)).unit();
    V wn_pol = applyTangentNormal(wn, t_rad, b_tan, tn_pol, cfg.normal_strength);

    out_alb = mixV(alb_cart, alb_pol, polar_w);
    out_ormh = mixV4(ormh_cart, ormh_pol, polar_w);
    out_wn = mixV(wn_cart, wn_pol, polar_w).unit();
}

struct SurfaceEval {
    V albedo;
    V world_normal;
    float roughness = 0.68f;
    float metallic = 0.0f;
    float specular = 0.48f;
    float ao = 1.0f;
    float ao_light_affect = 0.22f;
    float clearcoat = 0.0f;
    float clearcoat_rough = 0.16f;
    float emission = 0.0f;
    int kit_id = -1;
};

// Evaluates unified V2 24-layer surface material matching `seed_surface_array.gdshaderinc`
void evaluateSurfaceArrayV2(
    const TexPack& pack,
    const Config& cfg,
    V world_pos,
    V dp_dx, V dp_dy,
    V wn,
    float cam_dist,
    V2 road_sd,
    V2 drsd_dx, V2 drsd_dy,
    int zone_id,
    int grade_id,
    int pri_layer_in,
    int sec_layer_in,
    V4 col4_lin,
    float terrain_wetness,
    SurfaceEval& out
) {
    float tile_m = max(cfg.tile_m, 1.0f);
    float inv_tile = 1.0f / tile_m;
    float lod_start = max(cfg.lod_start_m, 8.0f);
    float lod_end = max(cfg.lod_end_m, lod_start + 2.0f);
    float lod_fade = 1.0f - smoothstepF(lod_start, lod_end, cam_dist);

    V2 ddx_xz{dp_dx.x * inv_tile, dp_dx.z * inv_tile};
    V2 ddy_xz{dp_dy.x * inv_tile, dp_dy.z * inv_tile};
    V2 ddx_zy{dp_dx.z * inv_tile, dp_dx.y * inv_tile};
    V2 ddy_zy{dp_dy.z * inv_tile, dp_dy.y * inv_tile};
    V2 ddx_xy{dp_dx.x * inv_tile, dp_dx.y * inv_tile};
    V2 ddy_xy{dp_dy.x * inv_tile, dp_dy.y * inv_tile};

    V2 uv_road = road_sd * inv_tile;
    V2 ddx_road = drsd_dx * inv_tile;
    V2 ddy_road = drsd_dy * inv_tile;

    bool use_world_plaza = cfg.plaza_use_world_center || (road_sd.dot(road_sd) <= 1e-6f);
    V2 plaza_rel = use_world_plaza ? V2{world_pos.x - cfg.plaza_center_xz.x, world_pos.z - cfg.plaza_center_xz.y} : road_sd;
    V2 plaza_dp_dx = use_world_plaza ? V2{dp_dx.x, dp_dx.z} : drsd_dx;
    V2 plaza_dp_dy = use_world_plaza ? V2{dp_dy.x, dp_dy.z} : drsd_dy;

    V road_t, road_b;
    computeTangentBasis(dp_dx, dp_dy, ddx_road, ddy_road, wn, V{1.0f, 0.0f, 0.0f}, road_t, road_b);

    int max_layer = max(0, int(pack.layer_count) - 1);
    int pri_layer = clamp(pri_layer_in, 0, max_layer);
    int sec_layer = clamp(sec_layer_in, 0, max_layer);
    float raw_blend = sat(col4_lin.w * cfg.blend_strength);
    bool do_secondary = (raw_blend > 0.005f) && (sec_layer != pri_layer);

    V pri_alb{0.5f, 0.5f, 0.5f}, pri_wn = wn;
    V4 pri_ormh{1.0f, 0.68f, 0.5f, 0.5f};

    if (zone_id == ZONE_PLAZA) {
        samplePlazaLayer(pack, cfg, plaza_rel, plaza_dp_dx, plaza_dp_dy, wn, pri_layer, lod_fade, pri_alb, pri_wn, pri_ormh);
    } else if (isRoadAlignedZone(zone_id)) {
        V pri_tn;
        samplePlanarLayer(pack, pri_layer, uv_road, ddx_road, ddy_road, lod_fade, pri_alb, pri_tn, pri_ormh);
        pri_wn = applyTangentNormal(wn, road_t, road_b, pri_tn, cfg.normal_strength);
    } else {
        sampleNaturalLayer(pack, cfg, world_pos, wn, inv_tile, pri_layer, lod_fade,
                           ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, pri_alb, pri_wn, pri_ormh);
    }

    V comb_alb = pri_alb;
    V comb_wn = pri_wn;
    V4 comb_ormh = pri_ormh;
    float eff_blend = 0.0f;

    if (do_secondary) {
        V sec_alb = pri_alb, sec_wn = pri_wn;
        V4 sec_ormh = pri_ormh;
        if (zone_id == ZONE_PLAZA) {
            samplePlazaLayer(pack, cfg, plaza_rel, plaza_dp_dx, plaza_dp_dy, wn, sec_layer, lod_fade, sec_alb, sec_wn, sec_ormh);
        } else if (isRoadAlignedZone(zone_id)) {
            V sec_tn;
            samplePlanarLayer(pack, sec_layer, uv_road, ddx_road, ddy_road, lod_fade, sec_alb, sec_tn, sec_ormh);
            sec_wn = applyTangentNormal(wn, road_t, road_b, sec_tn, cfg.normal_strength);
        } else {
            sampleNaturalLayer(pack, cfg, world_pos, wn, inv_tile, sec_layer, lod_fade,
                               ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, sec_alb, sec_wn, sec_ormh);
        }
        float h_bias = (sec_ormh.w - pri_ormh.w) * 0.28f;
        float h_blend = smoothstepF(-0.20f, 0.20f, (raw_blend - 0.5f) + h_bias);
        float edge_w = 0.62f * smoothstepF(0.0f, 0.12f, raw_blend) * (1.0f - smoothstepF(0.88f, 1.0f, raw_blend));
        eff_blend = sat(mixF(raw_blend, h_blend, edge_w));
        comb_alb = mixV(pri_alb, sec_alb, eff_blend);
        comb_ormh = mixV4(pri_ormh, sec_ormh, eff_blend);
        comb_wn = mixV(pri_wn, sec_wn, eff_blend).unit();
    }

    // Apply authored linear vertex base tint (neutral white when unset/zero or (1,1,1))
    float tint_sum = col4_lin.x + col4_lin.y + col4_lin.z;
    V lin_tint = (tint_sum > 0.005f)
        ? V{clamp(col4_lin.x, 0.25f, 1.65f), clamp(col4_lin.y, 0.25f, 1.65f), clamp(col4_lin.z, 0.25f, 1.65f)}
        : V{1.0f, 1.0f, 1.0f};
    V albedo = comb_alb * lin_tint;
    if (grade_id == 0 && zone_id != ZONE_NATURAL) {
        albedo = albedo * V{1.04f, 1.03f, 1.01f};
    }

    int dom_layer = (eff_blend > 0.5f) ? sec_layer : pri_layer;
    int sem_id = kitToSemanticId(dom_layer, zone_id);
    float metallic = 0.0f, specular = 0.48f, wet_rough_target = 0.22f;
    semanticPbrProfile(sem_id, metallic, specular, wet_rough_target);

    float dry_rough = clamp(comb_ormh.y, 0.14f, 0.94f);
    if (sem_id == 11) dry_rough = clamp(min(dry_rough, 0.42f), 0.22f, 0.42f);

    float snow_w = sat(cfg.snow_intensity) * smoothstepF(0.62f, 0.90f, wn.y) * sat(0.45f + comb_ormh.w * 0.55f);
    if (snow_w > 0.005f) {
        V snow_lin = srgbToLinearV({0.86f, 0.89f, 0.93f});
        albedo = mixV(albedo, snow_lin, snow_w * 0.82f);
        dry_rough = mixF(dry_rough, 0.56f, snow_w * 0.82f);
        specular = mixF(specular, 0.58f, snow_w * 0.82f);
    }

    // Bright dry sun stays dry & textured; terrain_wetness only triggers heavy sheen/puddles during active rain/puddle weather
    float active_weather_wet = max(sat(cfg.puddle_fill_01), sat(cfg.rain_intensity));
    float local_wet_contrib = (active_weather_wet > 0.02f) ? sat(terrain_wetness) : (sat(terrain_wetness) * 0.22f);
    float dampness = sat(max(local_wet_contrib, max(sat(cfg.wetness_global) * 0.55f, sat(cfg.puddle_fill_01) * 0.85f)));
    float eff_damp = dampness * (1.0f - snow_w * 0.85f);
    float flat_up = smoothstepF(0.78f, 0.94f, wn.y);
    float puddle_cap = sat(comb_ormh.z) * flat_up;
    float puddle_supply = sat(cfg.puddle_fill_01 * 1.15f + active_weather_wet * local_wet_contrib * 0.45f + cfg.rain_intensity * 0.25f);
    float puddle_gate = smoothstepF(0.05f, 0.24f, max(cfg.puddle_fill_01, active_weather_wet * 0.65f));
    float puddle_mask = smoothstepF(0.26f, 0.66f, puddle_cap * puddle_supply) * puddle_gate * (1.0f - snow_w * 0.90f);

    float rough_out = dry_rough;
    float clearcoat = 0.0f;
    float clearcoat_rough = 0.16f;
    V final_wn = comb_wn;

    if (eff_damp > 0.005f) {
        float crevice_w = sat(0.45f + (1.0f - comb_ormh.w) * 0.35f + (1.0f - comb_ormh.x) * 0.25f);
        float damp_darken = mixF(1.0f, 0.70f, eff_damp * crevice_w);
        albedo = albedo * mixF(damp_darken, 1.0f, metallic * 0.70f);
        float damp_rough = clamp(mixF(dry_rough, min(wet_rough_target, 0.30f), eff_damp * 0.88f), 0.18f, 0.85f);
        rough_out = mixF(damp_rough, dry_rough, metallic * 0.65f);
        specular = mixF(specular, max(specular, 0.78f), eff_damp * 0.72f * (1.0f - metallic * 0.5f));
        clearcoat = smoothstepF(0.45f, 0.92f, eff_damp) * 0.42f * (1.0f - metallic * 0.65f);
        clearcoat_rough = mixF(0.22f, 0.08f, eff_damp);
    }

    if (puddle_mask > 0.005f) {
        final_wn = mixV(final_wn, wn, puddle_mask * 0.92f).unit();
        float puddle_rough = mixF(0.15f, 0.05f, puddle_mask);
        rough_out = mixF(rough_out, puddle_rough, puddle_mask);
        specular = mixF(specular, 0.94f, puddle_mask);
        clearcoat = max(clearcoat, puddle_mask * 0.88f);
        clearcoat_rough = mixF(clearcoat_rough, 0.05f, puddle_mask);
        albedo = albedo * mixF(1.0f, 0.86f, puddle_mask * 0.65f);
    }

    out.albedo = {clamp(albedo.x, 0.0f, 1.0f), clamp(albedo.y, 0.0f, 1.0f), clamp(albedo.z, 0.0f, 1.0f)};
    out.world_normal = final_wn;
    out.roughness = clamp(rough_out, 0.05f, 0.94f);
    out.metallic = sat(metallic);
    out.specular = clamp(specular, 0.0f, 0.96f);
    out.ao = clamp(comb_ormh.x, 0.24f, 1.0f);
    out.ao_light_affect = 0.22f;
    out.clearcoat = sat(clearcoat);
    out.clearcoat_rough = clamp(clearcoat_rough, 0.04f, 1.0f);
    out.kit_id = dom_layer;
}

// Legacy Layout v1 -> 24-kit mapper (matches seed_surface_array.gdshaderinc::seed_sa_map_terrain_v1_kits)
inline void mapTerrainV1Kits(V4 c0, V4 c1, float world_y, int& pri_k, int& sec_k, float& blend_w) {
    int lith_id = clamp(int(floorf(c0.x * 7.0f + 0.5f)), 0, 7);
    float soil_depth = sat(c0.w);
    float w_grass = max(0.0f, c1.x), w_rock = max(0.0f, c1.y), w_moss = max(0.0f, c1.z), w_spec = max(0.0f, c1.w);
    int rock_kit = (lith_id == 6) ? 2 : 3;
    int spec_kit = (world_y < 5.5f && soil_depth > 0.14f) ? 5 : 7;

    float best_w = w_grass; int best_k = 0;
    float sec_w = w_rock;   int sk = rock_kit;
    if (w_rock > best_w) { sec_w = best_w; sk = best_k; best_w = w_rock; best_k = rock_kit; }
    if (w_moss > best_w) { sec_w = best_w; sk = best_k; best_w = w_moss; best_k = 4; }
    else if (w_moss > sec_w) { sec_w = w_moss; sk = 4; }
    if (w_spec > best_w) { sec_w = best_w; sk = best_k; best_w = w_spec; best_k = spec_kit; }
    else if (w_spec > sec_w) { sec_w = w_spec; sk = spec_kit; }
    float sum_top = max(best_w + sec_w, 1e-4f);
    pri_k = best_k;
    sec_k = sk;
    blend_w = sat(sec_w / sum_top);
}

// Legacy capital_cobble v1 -> 24-kit mapper (matches seed_surface_array.gdshaderinc::seed_sa_map_capital_v1_kit)
inline int mapCapitalV1Kit(int mat_id, float role) {
    if (mat_id == 10 || role > 0.90f) return 11;
    if (mat_id == 9 || (role >= 0.45f && role < 0.68f)) return 12;
    if (role >= 0.68f && role <= 0.85f) return 18;
    if (mat_id == 1 || mat_id == 8) return 16;
    if (mat_id == 6) return 15;
    if (mat_id == 2 || mat_id == 5) return 7;
    if (mat_id == 3 || mat_id == 4) return 8;
    if (mat_id == 7) return 20;
    if (mat_id == 11) return 6;
    return 7;
}

// Cook-Torrance GGX Microfacet Direct Light Evaluation
inline V evalGgxDirect(
    V N, V Vdir, V Ldir, V light_radiance,
    V albedo, float roughness, float metallic, float specular,
    float clearcoat, float clearcoat_rough
) {
    float ndotl = sat(N.dot(Ldir));
    if (ndotl <= 1e-5f) return {0, 0, 0};
    float ndotv = max(N.dot(Vdir), 1e-4f);
    V H = (Ldir + Vdir).unit();
    float ndoth = sat(N.dot(H));
    float vdoth = sat(Vdir.dot(H));

    float dielec_f0 = 0.08f * specular;
    V F0 = mixV(V{dielec_f0, dielec_f0, dielec_f0}, albedo, metallic);
    float f_pow = powf(1.0f - vdoth, 5.0f);
    V F = F0 + (V{1.0f, 1.0f, 1.0f} - F0) * f_pow;

    float r = clamp(roughness, 0.08f, 0.98f);
    float a = r * r;
    float a2 = a * a;
    float denom = ndoth * ndoth * (a2 - 1.0f) + 1.0f;
    float D = a2 / max(kPi * denom * denom, 1e-6f);

    float k = (r + 1.0f) * (r + 1.0f) * 0.125f;
    float g1l = ndotl / (ndotl * (1.0f - k) + k);
    float g1v = ndotv / (ndotv * (1.0f - k) + k);
    float G = g1l * g1v;

    float spec_scale = min(D * G / max(4.0f * ndotl * ndotv, 1e-4f), 8.0f);
    V spec = F * spec_scale;
    V kD = (V{1.0f, 1.0f, 1.0f} - F) * (1.0f - metallic);
    V diff = kD * albedo * kInvPi;

    V total = (diff + spec);
    if (clearcoat > 0.005f) {
        float cr = clamp(clearcoat_rough, 0.08f, 1.0f);
        float ca = cr * cr;
        float ca2 = ca * ca;
        float cd = ndoth * ndoth * (ca2 - 1.0f) + 1.0f;
        float Dc = min(ca2 / max(kPi * cd * cd, 1e-6f), 8.0f);
        float Fc = 0.04f + 0.96f * f_pow;
        float sc = (Dc * Fc * 0.25f) * clearcoat;
        total = total + V{sc, sc, sc};
    }
    return total * light_radiance * ndotl;
}

// Godot-aligned post-lighting linear HDR aerial perspective
inline void evalAerialPerspective(const Config& cfg, V frag_pos, V view_dir, V& out_air_lin, float& out_alpha) {
    out_air_lin = {0, 0, 0};
    out_alpha = 0.0f;
    if (!cfg.aerial_enabled || cfg.aerial_beta0 <= 1e-7f) return;
    V delta = frag_pos - cfg.eye;
    float dist = delta.len();
    float d0 = max(cfg.aerial_near_start, 0.0f);
    float d_eff = max(dist - d0, 0.0f);
    if (d_eff <= 0.01f) return;
    float h_scale = max(cfg.aerial_scale_height, 10.0f);
    float start_t = sat(d0 / max(dist, 0.001f));
    float h0 = max(mixF(cfg.eye.y, frag_pos.y, start_t), -24.0f);
    float h1 = max(frag_pos.y, -24.0f);
    float u = (h1 - h0) / h_scale;
    float avg_exp = (fabsf(u) > 0.001f)
        ? ((1.0f - expf(-u)) / u)
        : (1.0f - 0.5f * u + u * u * 0.16666667f - u * u * u * 0.04166667f);
    float opt_depth = max(cfg.aerial_beta0 * d_eff * expf(-h0 / h_scale) * avg_exp, 0.0f);
    float T = sat(expf(-opt_depth));
    out_alpha = sat(1.0f - T);
    if (out_alpha <= 0.0005f) return;
    float cos_theta = view_dir.dot(cfg.sun_dir);
    float fwd_cos = max(cos_theta, 0.0f);
    float back_cos = max(-cos_theta, 0.0f);
    float day = sat(cfg.daylight_factor);
    float mie = sat((powf(fwd_cos, 5.0f) * 0.42f + powf(fwd_cos, 1.8f) * 0.10f) * day);
    V rayleigh_cool = cfg.aerial_air_lin * V{0.88f, 0.96f, 1.12f};
    V base_air = mixV(cfg.aerial_air_lin, rayleigh_cool, clamp(back_cos * 0.30f, 0.0f, 0.38f));
    V air_day = mixV(base_air, cfg.aerial_inscatter_lin, mie);
    V night_sky = srgbToLinearV({0.045f, 0.068f, 0.125f});
    out_air_lin = mixV(night_sky, air_day, day);
}

// Unified AgX-like filmic tonemapper (Troy Sobotka AgX inset/sigmoid/outset approximation)
inline V agxTonemap(V hdr_lin, float exposure, float contrast, float saturation) {
    V x = {max(0.0f, hdr_lin.x * exposure), max(0.0f, hdr_lin.y * exposure), max(0.0f, hdr_lin.z * exposure)};
    // AgX inset matrix (gentle highlight crosstalk for natural desaturation)
    V m{
        0.84247906f * x.x + 0.07843360f * x.y + 0.07922375f * x.z,
        0.04232824f * x.x + 0.87846864f * x.y + 0.07916613f * x.z,
        0.04237565f * x.x + 0.07843360f * x.y + 0.87914297f * x.z,
    };
    auto curve = [](float v) -> float {
        // Log2 encoding [-12.47393 .. +4.026069] -> [0..1] + 6th-order AgX sigmoid
        float lv = log2f(max(v, 1e-6f));
        float t = sat((lv - (-12.47393f)) / (4.026069f - (-12.47393f)));
        float t2 = t * t;
        float t4 = t2 * t2;
        float y = 15.5f * t4 * t2 - 40.14f * t4 * t + 31.96f * t4 - 6.868f * t2 * t + 0.4298f * t2 + 0.1191f * t - 0.00232f;
        return sat(y);
    };
    V c{curve(m.x), curve(m.y), curve(m.z)};
    // AgX outset matrix back to linear sRGB-like display space
    V out_srgb{
        sat( 1.19687900f * c.x - 0.09802088f * c.y - 0.09902974f * c.z),
        sat(-0.05289685f * c.x + 1.15190313f * c.y - 0.09896118f * c.z),
        sat(-0.05297163f * c.x - 0.09804345f * c.y + 1.15107368f * c.z),
    };
    // AgX output is already gamma-encoded (~2.2); convert to linear if applying contrast/saturation
    V lin = {powf(out_srgb.x, 2.2f), powf(out_srgb.y, 2.2f), powf(out_srgb.z, 2.2f)};
    if (fabsf(contrast - 1.0f) > 1e-4f) {
        lin = {powf(sat(lin.x), contrast), powf(sat(lin.y), contrast), powf(sat(lin.z), contrast)};
    }
    if (fabsf(saturation - 1.0f) > 1e-4f) {
        float luma = lin.x * 0.2126f + lin.y * 0.7152f + lin.z * 0.0722f;
        lin = satV(mixV(V{luma, luma, luma}, lin, saturation));
    }
    return linearToSrgbV(lin);
}

inline V5Vertex lerpV5Vertex(const V5Vertex& a, const V5Vertex& b, float r) {
    V5Vertex out;
    auto lf = [r](const float* x, const float* y, float* d, int n) {
        for (int i = 0; i < n; i++) d[i] = x[i] + (y[i] - x[i]) * r;
    };
    lf(a.p, b.p, out.p, 3);
    lf(a.n, b.n, out.n, 3);
    lf(a.uv, b.uv, out.uv, 2);
    lf(a.uv2, b.uv2, out.uv2, 2);
    lf(a.c0, b.c0, out.c0, 4);
    lf(a.c1, b.c1, out.c1, 4);
    lf(a.c2, b.c2, out.c2, 4);
    lf(a.col4, b.col4, out.col4, 4);
    return out;
}

inline bool isRetreated(const Config& cfg, V p) {
    return cfg.tile_size > 0.0f
        && cfg.resident.count(tileKey(int(floorf((p.x - cfg.ox) / cfg.tile_size)), int(floorf((p.z - cfg.oz) / cfg.tile_size))));
}

void rasterShadowTri(const V5Triangle& tri, ShadowCascade& shadow) {
    V a[3];
    for (int k = 0; k < 3; k++) {
        a[k] = shadow.project({tri.v[k].p[0], tri.v[k].p[1], tri.v[k].p[2]});
    }
    V l = a[1] - a[0], m = a[2] - a[0];
    float det = l.x * m.y - l.y * m.x;
    if (fabsf(det) < 1e-6f) return;
    int x0 = max(0, int(ceilf(min({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    int x1 = min(ShadowCascade::size - 1, int(floorf(max({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    if (x1 < x0) return;
    int y0 = max(0, int(ceilf(min({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    int y1 = min(ShadowCascade::size - 1, int(floorf(max({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    if (y1 < y0) return;
    float inv_det = 1.0f / det;
    for (int y = y0; y <= y1; y++) {
        float dy = y + 0.5f - a[0].y;
        int row = y * ShadowCascade::size;
        for (int x = x0; x <= x1; x++) {
            float dx = x + 0.5f - a[0].x;
            float b = (dx * m.y - dy * m.x) * inv_det;
            float c = (dy * l.x - dx * l.y) * inv_det;
            float t = 1.0f - b - c;
            if (min({b, c, t}) < -1e-5f) continue;
            float z = t * a[0].z + b * a[1].z + c * a[2].z;
            float& cell = shadow.depth[row + x];
            if (z > cell) cell = z;
        }
    }
}

void rasterVisTri(const Config& cfg, const V5Triangle& tri, vector<DrawTri>& draw_tris, vector<VisPixel>& vis) {
    V a[3];
    for (int k = 0; k < 3; k++) {
        V p{tri.v[k].p[0], tri.v[k].p[1], tri.v[k].p[2]};
        V q = p - cfg.eye;
        float r = 1.0f / max(cfg.nearZ, q.dot(cfg.fwd));
        a[k] = {cfg.W * 0.5f + cfg.focal * r * q.dot(cfg.rightV), cfg.H * 0.5f - cfg.focal * r * q.dot(cfg.up), r};
    }
    V l = a[1] - a[0], m = a[2] - a[0];
    float det = l.x * m.y - l.y * m.x;
    if (fabsf(det) < 1e-6f) return;
    int x0 = max(0, int(ceilf(min({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    int x1 = min(cfg.W - 1, int(floorf(max({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    if (x1 < x0) return;
    int y0 = max(0, int(ceilf(min({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    int y1 = min(cfg.H - 1, int(floorf(max({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    if (y1 < y0) return;

    float inv_det = 1.0f / det;
    uint32_t draw_idx = 0xFFFFFFFFu;
    bool is_horizon = (tri.category == 3);
    V p0{tri.v[0].p[0], tri.v[0].p[1], tri.v[0].p[2]};
    V p1{tri.v[1].p[0], tri.v[1].p[1], tri.v[1].p[2]};
    V p2{tri.v[2].p[0], tri.v[2].p[1], tri.v[2].p[2]};

    for (int y = y0; y <= y1; y++) {
        float dy = y + 0.5f - a[0].y;
        int row = y * cfg.W;
        for (int x = x0; x <= x1; x++) {
            float dx = x + 0.5f - a[0].x;
            float b = (dx * m.y - dy * m.x) * inv_det;
            float c = (dy * l.x - dx * l.y) * inv_det;
            float t = 1.0f - b - c;
            if (min({b, c, t}) < -1e-5f) continue;
            float inv_z = t * a[0].z + b * a[1].z + c * a[2].z;
            if (inv_z <= 1e-9f) continue;
            float depth = 1.0f / inv_z;
            VisPixel& vp = vis[row + x];
            if (depth >= min(cfg.farZ, vp.z)) continue;
            if (is_horizon) {
                float pt = t * a[0].z * depth, pb = b * a[1].z * depth, pc = c * a[2].z * depth;
                if (isRetreated(cfg, p0 * pt + p1 * pb + p2 * pc)) continue;
            }
            if (draw_idx == 0xFFFFFFFFu) {
                draw_idx = uint32_t(draw_tris.size());
                draw_tris.push_back({tri, {a[0], a[1], a[2]}, l.x, l.y, m.x, m.y, inv_det});
            }
            vp.z = depth;
            vp.draw_idx = draw_idx;
            vp.b = b;
            vp.c = c;
        }
    }
}

void drawV5Triangle(
    const Config& cfg,
    const V5Triangle& tri,
    vector<ShadowCascade>& cascades,
    vector<DrawTri>& draw_tris,
    vector<VisPixel>& vis
) {
    if (tri.category == 8) return;
    if (cfg.sun_shadow_enabled && (tri.mat_flags & FLAG_CAST_SHADOW)) {
        for (auto& map : cascades) rasterShadowTri(tri, map);
    }
    V5Vertex clipped[5];
    int count = 0;
    for (int i = 0; i < 3; i++) {
        const auto& va = tri.v[i];
        const auto& vb = tri.v[(i + 1) % 3];
        V pa{va.p[0], va.p[1], va.p[2]};
        V pb{vb.p[0], vb.p[1], vb.p[2]};
        float da = (pa - cfg.eye).dot(cfg.fwd) - cfg.nearZ;
        float db = (pb - cfg.eye).dot(cfg.fwd) - cfg.nearZ;
        if (da >= 0.0f) clipped[count++] = va;
        if ((da >= 0.0f) != (db >= 0.0f)) {
            float r = da / (da - db);
            clipped[count++] = lerpV5Vertex(va, vb, r);
        }
    }
    for (int i = 2; i < count; i++) {
        V5Triangle sub = tri;
        sub.v[0] = clipped[0];
        sub.v[1] = clipped[i - 1];
        sub.v[2] = clipped[i];
        rasterVisTri(cfg, sub, draw_tris, vis);
    }
}

float computeScreenContactAo(const Config& cfg, const vector<VisPixel>& vis, int x, int y, float depth) {
    float occ = 0.0f;
    int offset = clamp(int(0.24f * cfg.focal / max(depth, 0.1f)), 2, 14);
    for (int k : {2, offset, offset * 2}) {
        for (int j : {-k, 0, k}) {
            int ny = y + j;
            if (ny < 0 || ny >= cfg.H) continue;
            int row = ny * cfg.W;
            for (int i : {-k, 0, k}) {
                if (i == 0 && j == 0) continue;
                int nx = x + i;
                if (nx < 0 || nx >= cfg.W) continue;
                float d = depth - vis[row + nx].z;
                float gap = float(k) * depth / cfg.focal;
                if (d > gap * 0.55f && d < max(0.26f, 4.8f * gap)) {
                    occ += sat(d / (gap + 1e-4f));
                }
            }
        }
    }
    return clamp(1.0f - 0.038f * occ, 0.35f, 1.0f);
}

V sampleSkyDomeLinear(const Config& cfg, V dir) {
    if (dir.y >= 0.0f) {
        return mixV(cfg.sky_horizon_lin, cfg.sky_top_lin, powf(sat(dir.y * 1.25f), 0.57f));
    }
    return mixV(cfg.sky_horizon_lin, cfg.ground_horizon_lin, powf(sat(-dir.y * 2.5f), 0.65f));
}

bool writeRawRgb(const string& path, const vector<uint8_t>& buf) {
    FILE* f = fopen(path.c_str(), "wb");
    if (!f) return false;
    bool ok = fwrite(buf.data(), 1, buf.size(), f) == buf.size();
    fclose(f);
    return ok;
}

int runV5(const char* triPath, const char* texPackPath, const char* outPrefix) {
    TexPack pack;
    if (!pack.load(texPackPath)) {
        cerr << "V5-04: failed to load surface kit texture pack: " << texPackPath << "\n";
        return 10;
    }

    Config cfg;
    V sun_col_srgb, sky_top_srgb, sky_hor_srgb, gnd_hor_srgb, amb_srgb, air_srgb, insc_srgb;
    int shadow_flag = 1, night_flag = 0, plaza_world_flag = 0, aerial_flag = 0;
    cin >> cfg.W >> cfg.H >> cfg.aov_mask
        >> cfg.eye >> cfg.fwd >> cfg.up >> cfg.fov >> cfg.nearZ >> cfg.farZ
        >> cfg.sun_dir >> sun_col_srgb >> cfg.sun_energy >> cfg.sun_angular_deg >> shadow_flag >> cfg.sun_shadow_max_dist
        >> sky_top_srgb >> sky_hor_srgb >> gnd_hor_srgb >> amb_srgb
        >> cfg.ambient_energy >> cfg.ambient_sky_contrib >> cfg.daylight_factor >> night_flag
        >> cfg.wetness_global >> cfg.rain_intensity >> cfg.snow_intensity >> cfg.puddle_fill_01
        >> cfg.tile_m >> cfg.blend_strength >> cfg.normal_strength
        >> cfg.lod_start_m >> cfg.lod_end_m >> cfg.triplanar_ny_threshold
        >> cfg.plaza_center_xz.x >> cfg.plaza_center_xz.y >> plaza_world_flag
        >> cfg.plaza_radial_scale >> cfg.plaza_apron_radius_m >> cfg.plaza_polar_blend
        >> aerial_flag >> cfg.aerial_beta0 >> cfg.aerial_scale_height >> cfg.aerial_near_start
        >> air_srgb >> insc_srgb
        >> cfg.tonemap_exposure >> cfg.tonemap_white >> cfg.contrast >> cfg.saturation
        >> cfg.tile_size >> cfg.ox >> cfg.oz;

    int res_count = 0;
    cin >> res_count;
    if (!cin || res_count < 0 || res_count > 100000) return 11;
    for (int i = 0; i < res_count; i++) {
        int tx, tz;
        cin >> tx >> tz;
        cfg.resident.insert(tileKey(tx, tz));
    }
    int light_count = 0;
    cin >> light_count;
    if (!cin || cfg.W <= 0 || cfg.H <= 0 || cfg.W > 7680 || cfg.H > 4320 || light_count < 0 || light_count > 1024) return 12;
    cfg.lights.resize(light_count);
    for (auto& l : cfg.lights) {
        V col_srgb;
        float spot_angle_deg = 45.0f;
        int neg_flag = 0;
        cin >> l.type >> l.pos >> l.dir >> col_srgb >> l.energy >> l.range >> l.attenuation
            >> spot_angle_deg >> l.spot_attenuation >> neg_flag;
        l.dir = l.dir.unit();
        l.color = srgbToLinearV(col_srgb);
        l.spot_cos_outer = cosf(clamp(spot_angle_deg, 1.0f, 179.0f) * (kPi / 180.0f));
        l.negative = (neg_flag != 0);
    }
    if (!cin || cfg.nearZ <= 0.0f || cfg.farZ <= cfg.nearZ || cfg.fov < 1.0f || cfg.fov >= 180.0f) return 13;

    cfg.sun_shadow_enabled = (shadow_flag != 0) && (cfg.sun_energy > 1e-4f);
    cfg.is_night = (night_flag != 0);
    cfg.plaza_use_world_center = (plaza_world_flag != 0);
    cfg.aerial_enabled = (aerial_flag != 0);

    cfg.fwd = cfg.fwd.unit();
    cfg.rightV = cfg.fwd.cross(cfg.up).unit();
    cfg.up = cfg.rightV.cross(cfg.fwd).unit();
    cfg.sun_dir = cfg.sun_dir.unit();
    cfg.focal = cfg.H * 0.5f / tanf(cfg.fov * kPi / 360.0f);

    cfg.sun_color_lin = srgbToLinearV(sun_col_srgb);
    cfg.sky_top_lin = srgbToLinearV(sky_top_srgb);
    cfg.sky_horizon_lin = srgbToLinearV(sky_hor_srgb);
    cfg.ground_horizon_lin = srgbToLinearV(gnd_hor_srgb);
    cfg.ambient_color_lin = srgbToLinearV(amb_srgb);
    cfg.aerial_air_lin = srgbToLinearV(air_srgb);
    cfg.aerial_inscatter_lin = srgbToLinearV(insc_srgb);

    vector<ShadowCascade> cascades;
    if (cfg.sun_shadow_enabled && (cfg.aov_mask & AOV_BEAUTY)) {
        for (float r : {32.0f, 160.0f, 640.0f}) {
            if (r <= cfg.sun_shadow_max_dist * 1.5f) {
                cascades.emplace_back(r, cfg.eye, cfg.fwd, cfg.sun_dir);
            }
        }
    }

    size_t num_pix = size_t(cfg.W) * size_t(cfg.H);
    vector<VisPixel> vis(num_pix);
    vector<DrawTri> draw_tris;
    draw_tris.reserve(65536);

    FILE* file = fopen(triPath, "rb");
    if (!file) {
        cerr << "V5-04: failed to open V5 triangle stream: " << triPath << "\n";
        return 14;
    }
    vector<V5Triangle> io_buf(4096);
    size_t nread = 0;
    while ((nread = fread(io_buf.data(), sizeof(V5Triangle), io_buf.size(), file)) != 0) {
        for (size_t i = 0; i < nread; i++) {
            drawV5Triangle(cfg, io_buf[i], cascades, draw_tris, vis);
        }
    }
    if (ferror(file)) { fclose(file); return 15; }
    fclose(file);

    // Allocate requested AOV output buffers
    vector<uint8_t> out_beauty, out_albedo, out_normal, out_rough, out_kit, out_owner, out_depth;
    if (cfg.aov_mask & AOV_BEAUTY)    out_beauty.resize(num_pix * 3, 0);
    if (cfg.aov_mask & AOV_ALBEDO)    out_albedo.resize(num_pix * 3, 0);
    if (cfg.aov_mask & AOV_NORMAL)    out_normal.resize(num_pix * 3, 0);
    if (cfg.aov_mask & AOV_ROUGHNESS) out_rough.resize(num_pix * 3, 0);
    if (cfg.aov_mask & AOV_KIT_ID)    out_kit.resize(num_pix * 3, 0);
    if (cfg.aov_mask & AOV_OWNER_ID)  out_owner.resize(num_pix * 3, 0);
    if (cfg.aov_mask & AOV_DEPTH)     out_depth.resize(num_pix * 3, 0);

    const float depth_ref_near = max(cfg.nearZ, 0.05f);
    const float inv_log_far = 1.0f / logf(1.0f + cfg.farZ / depth_ref_near);

    auto shadeRows = [&](int y_begin, int y_end) {
        for (int y = y_begin; y < y_end; y++) {
            int row_base = y * cfg.W;
            for (int x = 0; x < cfg.W; x++) {
                int idx = row_base + x;
                size_t p3 = size_t(idx) * 3;
                const VisPixel& vp = vis[idx];
                V ray = cfg.fwd
                    + cfg.rightV * ((x + 0.5f - cfg.W * 0.5f) / cfg.focal)
                    + cfg.up * ((cfg.H * 0.5f - y - 0.5f) / cfg.focal);
                V ray_dir = ray.unit();

                if (vp.draw_idx == 0xFFFFFFFFu || vp.z >= 1e8f) {
                    if (cfg.aov_mask & AOV_BEAUTY) {
                        V sky_lin = sampleSkyDomeLinear(cfg, ray_dir);
                        float angle = sat(ray_dir.dot(cfg.sun_dir));
                        float disk = sat((angle - cosf(cfg.sun_angular_deg * (kPi / 360.0f))) * cfg.focal * 150.0f + 0.5f);
                        float scatter = 0.045f * powf(angle, 30.0f) + 0.16f * powf(angle, 630.0f);
                        V hdr = sky_lin + cfg.sun_color_lin * (cfg.sun_energy * (scatter + (cfg.is_night ? 0.9f : 2.2f) * disk));
                        V srgb = agxTonemap(hdr, cfg.tonemap_exposure, cfg.contrast, cfg.saturation);
                        out_beauty[p3]     = floatToByte(srgb.x);
                        out_beauty[p3 + 1] = floatToByte(srgb.y);
                        out_beauty[p3 + 2] = floatToByte(srgb.z);
                    }
                    // Other AOVs stay (0,0,0) on sky background
                    continue;
                }

                const DrawTri& dt = draw_tris[vp.draw_idx];
                const V5Triangle& tri = dt.tri;
                const V5Vertex& v0 = tri.v[0];
                const V5Vertex& v1 = tri.v[1];
                const V5Vertex& v2 = tri.v[2];

                // Perspective-correct interpolation weights & exact analytic screen-space derivatives
                float b = vp.b, c = vp.c, t = 1.0f - b - c;
                float w0 = dt.a[0].z, w1 = dt.a[1].z, w2 = dt.a[2].z;
                float z = vp.z;
                float pt = t * w0 * z, pb = b * w1 * z, pc = c * w2 * z;

                float db_dx = dt.my * dt.inv_det, db_dy = -dt.mx * dt.inv_det;
                float dc_dx = -dt.ly * dt.inv_det, dc_dy = dt.lx * dt.inv_det;
                float dt_dx = -db_dx - dc_dx, dt_dy = -db_dy - dc_dy;
                float dD_dx = dt_dx * w0 + db_dx * w1 + dc_dx * w2;
                float dD_dy = dt_dy * w0 + db_dy * w1 + dc_dy * w2;

                auto interp1 = [&](float f0, float f1, float f2) -> float {
                    return f0 * pt + f1 * pb + f2 * pc;
                };
                auto interpDeriv1 = [&](float f0, float f1, float f2, float& val, float& dx_out, float& dy_out) {
                    val = f0 * pt + f1 * pb + f2 * pc;
                    float dNx = dt_dx * (f0 * w0) + db_dx * (f1 * w1) + dc_dx * (f2 * w2);
                    float dNy = dt_dy * (f0 * w0) + db_dy * (f1 * w1) + dc_dy * (f2 * w2);
                    dx_out = z * (dNx - val * dD_dx);
                    dy_out = z * (dNy - val * dD_dy);
                };

                V world_pos, dp_dx, dp_dy;
                interpDeriv1(v0.p[0], v1.p[0], v2.p[0], world_pos.x, dp_dx.x, dp_dy.x);
                interpDeriv1(v0.p[1], v1.p[1], v2.p[1], world_pos.y, dp_dx.y, dp_dy.y);
                interpDeriv1(v0.p[2], v1.p[2], v2.p[2], world_pos.z, dp_dx.z, dp_dy.z);

                V wn = V{
                    interp1(v0.n[0], v1.n[0], v2.n[0]),
                    interp1(v0.n[1], v1.n[1], v2.n[1]),
                    interp1(v0.n[2], v1.n[2], v2.n[2]),
                }.unit();

                V4 col4{
                    interp1(v0.col4[0], v1.col4[0], v2.col4[0]),
                    interp1(v0.col4[1], v1.col4[1], v2.col4[1]),
                    interp1(v0.col4[2], v1.col4[2], v2.col4[2]),
                    interp1(v0.col4[3], v1.col4[3], v2.col4[3]),
                };
                V4 c0{
                    interp1(v0.c0[0], v1.c0[0], v2.c0[0]),
                    interp1(v0.c0[1], v1.c0[1], v2.c0[1]),
                    interp1(v0.c0[2], v1.c0[2], v2.c0[2]),
                    interp1(v0.c0[3], v1.c0[3], v2.c0[3]),
                };
                V4 c1{
                    interp1(v0.c1[0], v1.c1[0], v2.c1[0]),
                    interp1(v0.c1[1], v1.c1[1], v2.c1[1]),
                    interp1(v0.c1[2], v1.c1[2], v2.c1[2]),
                    interp1(v0.c1[3], v1.c1[3], v2.c1[3]),
                };

                float cam_dist = (world_pos - cfg.eye).len();
                SurfaceEval surf;
                surf.emission = tri.emission;

                if (tri.mat_flags & FLAG_SURFACE_ARRAY_V2) {
                    V2 road_sd, drsd_dx, drsd_dy;
                    interpDeriv1(v0.c2[0], v1.c2[0], v2.c2[0], road_sd.x, drsd_dx.x, drsd_dy.x);
                    interpDeriv1(v0.c2[1], v1.c2[1], v2.c2[1], road_sd.y, drsd_dx.y, drsd_dy.y);
                    int zone_id = (tri.flat_zone_id >= 0) ? tri.flat_zone_id : int(floorf(interp1(v0.c2[2], v1.c2[2], v2.c2[2]) + 0.5f));
                    int grade_id = tri.flat_grade_id;
                    int pri_k = (tri.flat_kit_pri >= 0) ? tri.flat_kit_pri : int(floorf(interp1(v0.uv2[0], v1.uv2[0], v2.uv2[0]) + 0.5f));
                    int sec_k = (tri.flat_kit_sec >= 0) ? tri.flat_kit_sec : int(floorf(interp1(v0.uv2[1], v1.uv2[1], v2.uv2[1]) + 0.5f));
                    evaluateSurfaceArrayV2(
                        pack, cfg, world_pos, dp_dx, dp_dy, wn, cam_dist,
                        road_sd, drsd_dx, drsd_dy, zone_id, grade_id, pri_k, sec_k,
                        col4, sat(c0.y), surf
                    );
                } else if (tri.mat_flags & FLAG_SURFACE_ARRAY_V1_TERRAIN) {
                    int pri_k = 0, sec_k = 0;
                    float blend_w = 0.0f;
                    mapTerrainV1Kits(c0, c1, world_pos.y, pri_k, sec_k, blend_w);
                    int lith_id = clamp(int(floorf(c0.x * 7.0f + 0.5f)), 0, 7);
                    bool steep_retaining_wall = (wn.y < 0.56f) && (pri_k == 7 || (pri_k == 3 && (lith_id == 0 || lith_id == 7)));
                    if (steep_retaining_wall) {
                        // Capital terraced retaining walls & steep limestone cuts render as warm dressed
                        // limestone ashlar (Kit 6) + cornice stone (Kit 12) with rhythmic architectural
                        // pilasters, cornice stringcourses, and warm blind-arch bays rather than flat dark slabs.
                        pri_k = 6;
                        sec_k = 12;
                        blend_w = 0.30f;
                    }
                    V4 v1_col{1.0f, 1.0f, 1.0f, blend_w};
                    evaluateSurfaceArrayV2(
                        pack, cfg, world_pos, dp_dx, dp_dy, wn, cam_dist,
                        V2{0.0f, 0.0f}, V2{0.0f, 0.0f}, V2{0.0f, 0.0f},
                        ZONE_NATURAL, 3, pri_k, sec_k, v1_col, sat(c0.y), surf
                    );
                    if (steep_retaining_wall) {
                        // Rhythmic dressed stone architectural relief (6.0m pilasters, 5.2m cornice bands,
                        // recessed warm-shadow blind-arch panels) breaking up tall terraced cliff faces.
                        float h_coord = (fabsf(wn.z) >= fabsf(wn.x)) ? world_pos.x : world_pos.z;
                        float bay_u = (h_coord / 6.0f) - floorf(h_coord / 6.0f);
                        float tier_v = (world_pos.y / 5.2f) - floorf(world_pos.y / 5.2f);
                        float pilaster = 1.0f - smoothstepF(0.08f, 0.14f, min(bay_u, 1.0f - bay_u));
                        float cornice = 1.0f - smoothstepF(0.07f, 0.13f, min(tier_v, 1.0f - tier_v));
                        float bay_dx = (bay_u - 0.5f) * 2.0f; // [-1..1]
                        float in_arch_rec = (1.0f - smoothstepF(0.58f, 0.68f, fabsf(bay_dx)))
                            * smoothstepF(0.14f, 0.22f, tier_v)
                            * (1.0f - smoothstepF(0.76f, 0.84f, tier_v + 0.18f * bay_dx * bay_dx));
                        float trim_mask = max(pilaster, cornice);
                        V dressed_limestone = srgbToLinearV({0.79f, 0.74f, 0.64f});
                        V warm_trim = srgbToLinearV({0.88f, 0.83f, 0.73f});
                        V arch_recess = srgbToLinearV({0.58f, 0.54f, 0.47f});
                        V base_stone = mixV(surf.albedo * V{1.32f, 1.25f, 1.12f}, dressed_limestone, 0.48f);
                        base_stone = mixV(base_stone, arch_recess, in_arch_rec * 0.42f * (1.0f - trim_mask));
                        base_stone = mixV(base_stone, warm_trim, trim_mask * 0.52f);
                        surf.albedo = {clamp(base_stone.x, 0.0f, 0.96f), clamp(base_stone.y, 0.0f, 0.96f), clamp(base_stone.z, 0.0f, 0.96f)};
                        surf.ao = clamp(surf.ao * mixF(1.0f, 0.80f, in_arch_rec * (1.0f - trim_mask)), 0.35f, 1.0f);
                        // Subtle normal bevel on pilasters & cornice ledges for crisp architectural shadow catch
                        V tang_h = (fabsf(wn.z) >= fabsf(wn.x)) ? V{1.0f, 0.0f, 0.0f} : V{0.0f, 0.0f, 1.0f};
                        float pil_slope = (bay_u < 0.14f ? 1.0f : (bay_u > 0.86f ? -1.0f : 0.0f)) * pilaster * 0.22f;
                        float cor_slope = (tier_v < 0.13f ? -1.0f : (tier_v > 0.87f ? 1.0f : 0.0f)) * cornice * 0.28f;
                        surf.world_normal = (surf.world_normal + tang_h * pil_slope + V{0.0f, cor_slope, 0.0f}).unit();
                        surf.kit_id = 6;
                    } else if (col4.x + col4.y + col4.z > 0.01f) {
                        surf.albedo = mixV(surf.albedo, V{col4.x, col4.y, col4.z}, 0.25f);
                    }
                } else if (tri.mat_flags & FLAG_SURFACE_ARRAY_V1_CAPITAL) {
                    V2 tag_uv{interp1(v0.uv[0], v1.uv[0], v2.uv[0]), interp1(v0.uv[1], v1.uv[1], v2.uv[1])};
                    int mat_id = int(floorf(tag_uv.x + 0.5f));
                    float role = sat(tag_uv.y);
                    int cap_kit = mapCapitalV1Kit(mat_id, role);
                    bool is_vertical_masonry = (wn.y < 0.55f);
                    if (is_vertical_masonry && mat_id != 10 && mat_id != 7) {
                        // Vertical retaining walls, pilasters, cornices & blind-arch frames render
                        // as warm dressed limestone ashlar (Kit 6) / dressed cornice stone (Kit 12)
                        // rather than dark road cobbles or wet harbor quay slabs.
                        cap_kit = (mat_id == 9 || role >= 0.45f) ? 12 : 6;
                    }
                    int cap_zone = (mat_id == 6 && wn.y >= 0.55f) ? ZONE_PLAZA : ZONE_NATURAL;
                    // Preserve authored vertex color contrast on vertical retaining walls & planters
                    // (pilasters vs cornices vs recessed blind-arch panels vs timber/soil/herbs).
                    V4 v1_col{1.0f, 1.0f, 1.0f, 0.0f};
                    if (is_vertical_masonry || mat_id == 7 || mat_id == 4) {
                        float vsum = col4.x + col4.y + col4.z;
                        if (vsum > 0.01f) {
                            // Lift warm limestone retaining walls cleanly out of shadow crush
                            // while preserving pilaster/cornice vs recessed bay contrast.
                            float inv_ref = (mat_id == 7 || mat_id == 4) ? 2.5f : 3.25f;
                            v1_col = V4{
                                clamp(col4.x * inv_ref, 0.62f, 1.65f),
                                clamp(col4.y * inv_ref, 0.60f, 1.62f),
                                clamp(col4.z * inv_ref, 0.55f, 1.56f),
                                0.0f,
                            };
                        }
                    }
                    evaluateSurfaceArrayV2(
                        pack, cfg, world_pos, dp_dx, dp_dy, wn, cam_dist,
                        V2{0.0f, 0.0f}, V2{0.0f, 0.0f}, V2{0.0f, 0.0f},
                        cap_zone, 0, cap_kit, cap_kit, v1_col, sat(c0.y), surf
                    );
                    if (is_vertical_masonry && mat_id != 10 && mat_id != 7) {
                        // Subtle warm limestone lift for shaded south-facing retaining masonry
                        V warm_mul = (mat_id == 9 || role >= 0.45f) ? V{1.24f, 1.20f, 1.12f} : V{1.18f, 1.14f, 1.06f};
                        surf.albedo = {
                            clamp(surf.albedo.x * warm_mul.x, 0.0f, 0.96f),
                            clamp(surf.albedo.y * warm_mul.y, 0.0f, 0.96f),
                            clamp(surf.albedo.z * warm_mul.z, 0.0f, 0.96f),
                        };
                    }
                } else {
                    if ((tri.mat_flags & FLAG_DOUBLE_SIDED) || wn.dot(ray_dir) > 0.0f) {
                        if (wn.dot(ray_dir) > 0.0f) wn = wn * (-1.0f);
                    }
                    surf.albedo = {sat(col4.x), sat(col4.y), sat(col4.z)};
                    surf.world_normal = wn;
                    surf.roughness = clamp(tri.base_roughness, 0.05f, 0.96f);
                    surf.metallic = sat(tri.base_metallic);
                    surf.specular = (tri.category == 1) ? 0.90f : 0.48f;
                    surf.ao = clamp(tri.base_ao, 0.2f, 1.0f);
                    surf.ao_light_affect = 0.20f;
                    surf.kit_id = -1;
                }

                // Write diagnostic AOVs
                if (cfg.aov_mask & AOV_ALBEDO) {
                    V srgb_a = linearToSrgbV(surf.albedo);
                    out_albedo[p3]     = floatToByte(srgb_a.x);
                    out_albedo[p3 + 1] = floatToByte(srgb_a.y);
                    out_albedo[p3 + 2] = floatToByte(srgb_a.z);
                }
                if (cfg.aov_mask & AOV_NORMAL) {
                    V n_enc = surf.world_normal * 0.5f + V{0.5f, 0.5f, 0.5f};
                    out_normal[p3]     = floatToByte(n_enc.x);
                    out_normal[p3 + 1] = floatToByte(n_enc.y);
                    out_normal[p3 + 2] = floatToByte(n_enc.z);
                }
                if (cfg.aov_mask & AOV_ROUGHNESS) {
                    uint8_t rb = floatToByte(surf.roughness);
                    out_rough[p3] = rb;
                    out_rough[p3 + 1] = rb;
                    out_rough[p3 + 2] = rb;
                }
                if (cfg.aov_mask & AOV_KIT_ID) {
                    if (surf.kit_id >= 0 && surf.kit_id < 24) {
                        out_kit[p3]     = kKitPalette[surf.kit_id][0];
                        out_kit[p3 + 1] = kKitPalette[surf.kit_id][1];
                        out_kit[p3 + 2] = kKitPalette[surf.kit_id][2];
                    } else {
                        out_kit[p3]     = 44;
                        out_kit[p3 + 1] = 48;
                        out_kit[p3 + 2] = 56;
                    }
                }
                if (cfg.aov_mask & AOV_OWNER_ID) {
                    auto oc = ownerColor(tri.owner_num_id);
                    out_owner[p3]     = oc[0];
                    out_owner[p3 + 1] = oc[1];
                    out_owner[p3 + 2] = oc[2];
                }
                if (cfg.aov_mask & AOV_DEPTH) {
                    float d_vis = sat(1.0f - logf(1.0f + max(0.0f, z) / depth_ref_near) * inv_log_far);
                    uint8_t db = floatToByte(d_vis);
                    out_depth[p3] = db;
                    out_depth[p3 + 1] = db;
                    out_depth[p3 + 2] = db;
                }

                // Shade beauty pass (approximate GGX PBR + soft shadows + local lights + contact AO + aerial fog + AgX)
                if (cfg.aov_mask & AOV_BEAUTY) {
                    V N = surf.world_normal;
                    V geom_n = wn;
                    V Vdir = ray_dir * (-1.0f);
                    if (N.dot(Vdir) < 0.0f) N = N * (-1.0f);
                    if (geom_n.dot(Vdir) < 0.0f) geom_n = geom_n * (-1.0f);

                    float ndotl_sun = sat(N.dot(cfg.sun_dir));
                    float geom_ndotl = sat(geom_n.dot(cfg.sun_dir));
                    float shadow_vis = 1.0f;
                    if (cfg.sun_shadow_enabled && tri.category != 6 && ndotl_sun > 0.001f) {
                        for (const auto& map : cascades) {
                            float f = map.visibility(world_pos, geom_n, geom_ndotl);
                            if (f >= 0.0f) { shadow_vis = f; break; }
                        }
                    }

                    float ss_ao = computeScreenContactAo(cfg, vis, x, y, z);
                    float combined_ao = clamp(surf.ao * ss_ao, 0.22f, 1.0f);
                    float direct_ao = mixF(1.0f, combined_ao, surf.ao_light_affect);

                    // Sun direct radiance (calibrated to Godot Forward+ PI-normalized light energy)
                    V sun_rad = cfg.sun_color_lin * (cfg.sun_energy * kPi * 0.72f * shadow_vis * direct_ao);
                    V direct_col = evalGgxDirect(
                        N, Vdir, cfg.sun_dir, sun_rad,
                        surf.albedo, surf.roughness, surf.metallic, surf.specular,
                        surf.clearcoat, surf.clearcoat_rough
                    );

                    // Bounded local fixture lights (omni + spot) calibrated to Godot 4 OmniLight3D falloff
                    for (const auto& l : cfg.lights) {
                        V to_l = l.pos - world_pos;
                        float d2 = to_l.len2();
                        if (d2 >= l.range * l.range) continue;
                        float d = sqrtf(max(1e-5f, d2));
                        V Ldir = to_l * (1.0f / d);
                        float dist_att = powf(sat(1.0f - d / max(l.range, 1e-4f)), max(0.25f, l.attenuation));
                        float inv_sq = 1.0f / (1.0f + 0.11f * d2);
                        float spot_att = 1.0f;
                        if (l.type == 1) {
                            float cos_a = (Ldir * (-1.0f)).dot(l.dir);
                            if (cos_a <= l.spot_cos_outer) continue;
                            float cos_inner = mixF(1.0f, l.spot_cos_outer, 0.65f);
                            spot_att = powf(sat((cos_a - l.spot_cos_outer) / max(1e-4f, cos_inner - l.spot_cos_outer)), max(0.25f, l.spot_attenuation));
                        }
                        float sign_e = l.negative ? -1.0f : 1.0f;
                        V l_rad = l.color * (l.energy * sign_e * dist_att * inv_sq * spot_att * kPi * 1.15f * direct_ao);
                        V contrib = evalGgxDirect(
                            N, Vdir, Ldir, l_rad,
                            surf.albedo, surf.roughness, surf.metallic, surf.specular,
                            surf.clearcoat, surf.clearcoat_rough
                        );
                        direct_col = direct_col + contrib;
                        if (cfg.is_night && sign_e > 0.0f) {
                            // Subtle localized indirect warm amber bounce around active night lanterns
                            V bounce = l_rad * surf.albedo * (0.06f * kInvPi * combined_ao);
                            direct_col = direct_col + bounce;
                        }
                    }

                    // Hemisphere diffuse + roughness-filtered sky specular IBL approximation
                    float hemi_t = sat(N.y * 0.5f + 0.5f);
                    V sky_irr = mixV(cfg.ground_horizon_lin, mixV(cfg.sky_horizon_lin, cfg.sky_top_lin, 0.55f), hemi_t);
                    V env_diff_light = mixV(cfg.ambient_color_lin, sky_irr, cfg.ambient_sky_contrib) * (cfg.ambient_energy * 0.95f);
                    V Rdir = Vdir * (-1.0f) + N * (2.0f * N.dot(Vdir));
                    V refl_sharp = sampleSkyDomeLinear(cfg, Rdir);
                    V refl_env = mixV(refl_sharp, env_diff_light, surf.roughness * surf.roughness);

                    float ndotv = sat(N.dot(Vdir));
                    float dielec_f0 = 0.08f * surf.specular;
                    V F0 = mixV(V{dielec_f0, dielec_f0, dielec_f0}, surf.albedo, surf.metallic);
                    V F_max{max(1.0f - surf.roughness, F0.x), max(1.0f - surf.roughness, F0.y), max(1.0f - surf.roughness, F0.z)};
                    V F_env = F0 + (F_max - F0) * powf(1.0f - ndotv, 5.0f);

                    V amb_diff = (V{1.0f, 1.0f, 1.0f} - F_env) * (1.0f - surf.metallic) * surf.albedo * env_diff_light * combined_ao;
                    V amb_spec = F_env * refl_env * (0.45f + 0.55f * combined_ao) * (1.0f - 0.55f * surf.roughness);
                    if (surf.clearcoat > 0.005f) {
                        float f_cc = (0.04f + 0.96f * powf(1.0f - ndotv, 5.0f)) * surf.clearcoat;
                        amb_spec = amb_spec + refl_sharp * (f_cc * (1.0f - surf.clearcoat_rough));
                    }

                    V hdr = direct_col + amb_diff + amb_spec + surf.albedo * surf.emission;

                    // Water stylized reflection boost matching category 1
                    if (tri.category == 1) {
                        float f_w = 0.06f + 0.58f * powf(1.0f - ndotv, 4.0f);
                        hdr = mixV(hdr, refl_sharp, f_w);
                    }

                    // Post-lighting linear HDR aerial perspective
                    V air_lin;
                    float fog_alpha = 0.0f;
                    evalAerialPerspective(cfg, world_pos, ray_dir, air_lin, fog_alpha);
                    if (fog_alpha > 0.0005f) {
                        hdr = mixV(hdr, air_lin, fog_alpha);
                    }

                    V srgb = agxTonemap(hdr, cfg.tonemap_exposure, cfg.contrast, cfg.saturation);
                    out_beauty[p3]     = floatToByte(srgb.x);
                    out_beauty[p3 + 1] = floatToByte(srgb.y);
                    out_beauty[p3 + 2] = floatToByte(srgb.z);
                }
            }
        }
    };

    // Deterministic parallel shading: every pixel writes to its own unique index.
    unsigned hw = thread::hardware_concurrency();
    int num_threads = int(clamp(hw == 0 ? 4u : hw, 1u, 8u));
    if (cfg.H < 64 || num_threads <= 1) {
        shadeRows(0, cfg.H);
    } else {
        vector<thread> workers;
        workers.reserve(num_threads);
        for (int t = 0; t < num_threads; t++) {
            int y0 = (cfg.H * t) / num_threads;
            int y1 = (cfg.H * (t + 1)) / num_threads;
            workers.emplace_back(shadeRows, y0, y1);
        }
        for (auto& th : workers) th.join();
    }

    string prefix(outPrefix);
    bool ok = true;
    if (cfg.aov_mask & AOV_BEAUTY)    ok = ok && writeRawRgb(prefix + ".beauty.rgb", out_beauty);
    if (cfg.aov_mask & AOV_ALBEDO)    ok = ok && writeRawRgb(prefix + ".albedo.rgb", out_albedo);
    if (cfg.aov_mask & AOV_NORMAL)    ok = ok && writeRawRgb(prefix + ".normal.rgb", out_normal);
    if (cfg.aov_mask & AOV_ROUGHNESS) ok = ok && writeRawRgb(prefix + ".roughness.rgb", out_rough);
    if (cfg.aov_mask & AOV_KIT_ID)    ok = ok && writeRawRgb(prefix + ".kit_id.rgb", out_kit);
    if (cfg.aov_mask & AOV_OWNER_ID)  ok = ok && writeRawRgb(prefix + ".owner_id.rgb", out_owner);
    if (cfg.aov_mask & AOV_DEPTH)     ok = ok && writeRawRgb(prefix + ".depth.rgb", out_depth);
    return ok ? 0 : 16;
}

} // namespace v5_pbr

} // namespace

int main(int argc, char** argv) {
    if (argc == 2) {
        return legacy_v1::runLegacy(argv[1]);
    }
    if (argc == 5 && string(argv[1]) == "--v5") {
        return v5_pbr::runV5(argv[2], argv[3], argv[4]);
    }
    cerr << "Usage:\n"
         << "  Legacy v1: " << argv[0] << " <v1_triangles.tri>\n"
         << "  V5-04 PBR: " << argv[0] << " --v5 <v5_triangles.tri> <surface_kits.bin> <out_prefix>\n";
    return 2;
}
