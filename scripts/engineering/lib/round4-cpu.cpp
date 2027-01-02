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
#include <atomic>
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

#include "water_waves.gen.h"
#include "worldgen_tuning.gen.h"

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
constexpr uint32_t FLAG_INTERIOR_ARRAY_V1        = 1u << 5;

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

    inline const uint8_t* texelPtrAt(int layer, int channel, int mip, int ix, int iy) const {
        int l = clamp(layer, 0, int(layer_count) - 1);
        int m = clamp(mip, 0, int(mip_count) - 1);
        uint32_t w = mip_w[m], h = mip_h[m];
        int wx = ix % int(w); if (wx < 0) wx += int(w);
        int wy = iy % int(h); if (wy < 0) wy += int(h);
        size_t off = size_t(l) * layer_stride + size_t(channel) * channel_stride + mip_rel_off[m]
                     + (size_t(wy) * size_t(w) + size_t(wx)) * 4;
        return pixels.data() + off;
    }

    inline V sampleAlbedoMipBilinear(int layer, int mip, float u, float v) const {
        int m = clamp(mip, 0, int(mip_count) - 1);
        uint32_t w = mip_w[m], h = mip_h[m];
        float fu = u - floorf(u);
        float fv = v - floorf(v);
        float gx = fu * float(w) - 0.5f;
        float gy = fv * float(h) - 0.5f;
        int x0 = int(floorf(gx)), y0 = int(floorf(gy));
        float tx = gx - float(x0), ty = gy - float(y0);
        const uint8_t* p00 = texelPtrAt(layer, 0, m, x0, y0);
        const uint8_t* p10 = texelPtrAt(layer, 0, m, x0 + 1, y0);
        const uint8_t* p01 = texelPtrAt(layer, 0, m, x0, y0 + 1);
        const uint8_t* p11 = texelPtrAt(layer, 0, m, x0 + 1, y0 + 1);
        V c00{srgb_lut[p00[0]], srgb_lut[p00[1]], srgb_lut[p00[2]]};
        V c10{srgb_lut[p10[0]], srgb_lut[p10[1]], srgb_lut[p10[2]]};
        V c01{srgb_lut[p01[0]], srgb_lut[p01[1]], srgb_lut[p01[2]]};
        V c11{srgb_lut[p11[0]], srgb_lut[p11[1]], srgb_lut[p11[2]]};
        return mixV(mixV(c00, c10, tx), mixV(c01, c11, tx), ty);
    }

    inline V sampleNormalMipBilinear(int layer, int mip, float u, float v) const {
        int m = clamp(mip, 0, int(mip_count) - 1);
        uint32_t w = mip_w[m], h = mip_h[m];
        float fu = u - floorf(u);
        float fv = v - floorf(v);
        float gx = fu * float(w) - 0.5f;
        float gy = fv * float(h) - 0.5f;
        int x0 = int(floorf(gx)), y0 = int(floorf(gy));
        float tx = gx - float(x0), ty = gy - float(y0);
        auto decN = [](const uint8_t* p) -> V {
            return {p[0] * (2.0f / 255.0f) - 1.0f, p[1] * (2.0f / 255.0f) - 1.0f, p[2] * (2.0f / 255.0f) - 1.0f};
        };
        V n00 = decN(texelPtrAt(layer, 1, m, x0, y0));
        V n10 = decN(texelPtrAt(layer, 1, m, x0 + 1, y0));
        V n01 = decN(texelPtrAt(layer, 1, m, x0, y0 + 1));
        V n11 = decN(texelPtrAt(layer, 1, m, x0 + 1, y0 + 1));
        V ts = mixV(mixV(n00, n10, tx), mixV(n01, n11, tx), ty);
        float l2 = ts.len2();
        if (l2 < 1e-5f) return {0.0f, 0.0f, 1.0f};
        return ts * (1.0f / sqrtf(l2));
    }

    inline V4 sampleOrmhMipBilinear(int layer, int mip, float u, float v) const {
        int m = clamp(mip, 0, int(mip_count) - 1);
        uint32_t w = mip_w[m], h = mip_h[m];
        float fu = u - floorf(u);
        float fv = v - floorf(v);
        float gx = fu * float(w) - 0.5f;
        float gy = fv * float(h) - 0.5f;
        int x0 = int(floorf(gx)), y0 = int(floorf(gy));
        float tx = gx - float(x0), ty = gy - float(y0);
        constexpr float inv = 1.0f / 255.0f;
        auto decO = [](const uint8_t* p) -> V4 {
            return {p[0] * inv, p[1] * inv, p[2] * inv, p[3] * inv};
        };
        V4 o00 = decO(texelPtrAt(layer, 2, m, x0, y0));
        V4 o10 = decO(texelPtrAt(layer, 2, m, x0 + 1, y0));
        V4 o01 = decO(texelPtrAt(layer, 2, m, x0, y0 + 1));
        V4 o11 = decO(texelPtrAt(layer, 2, m, x0 + 1, y0 + 1));
        return mixV4(mixV4(o00, o10, tx), mixV4(o01, o11, tx), ty);
    }

    inline void sampleLodBilinear(int layer, float u, float v, float lod, V& alb, V& tn, V4& ormh) const {
        float clod = clamp(lod, 0.0f, float(mip_count - 1));
        int m0 = int(floorf(clod));
        int m1 = min(m0 + 1, int(mip_count) - 1);
        float frac = clod - float(m0);
        if (frac < 1e-4f || m0 == m1) {
            alb = sampleAlbedoMipBilinear(layer, m0, u, v);
            tn = sampleNormalMipBilinear(layer, m0, u, v);
            ormh = sampleOrmhMipBilinear(layer, m0, u, v);
            return;
        }
        alb = mixV(sampleAlbedoMipBilinear(layer, m0, u, v), sampleAlbedoMipBilinear(layer, m1, u, v), frac);
        tn = mixV(sampleNormalMipBilinear(layer, m0, u, v), sampleNormalMipBilinear(layer, m1, u, v), frac).unit();
        ormh = mixV4(sampleOrmhMipBilinear(layer, m0, u, v), sampleOrmhMipBilinear(layer, m1, u, v), frac);
    }

    void sampleGradBilinear(int layer, V2 uv, V2 ddx, V2 ddy, V& alb, V& tn, V4& ormh) const {
        float bw = float(base_res);
        float rx = hypotf(ddx.x * bw, ddx.y * bw);
        float ry = hypotf(ddy.x * bw, ddy.y * bw);
        float rmax = max(rx, ry);
        float rmin = min(rx, ry);
        if (rmax <= 0.75f || (rmax <= rmin * 1.5f)) {
            float lod = (rmax <= 1e-8f) ? 0.0f : max(0.0f, log2f(rmax));
            sampleLodBilinear(layer, uv.x, uv.y, lod, alb, tn, ormh);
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
            sampleLodBilinear(layer, uv.x + major.x * s, uv.y + major.y * s, lod, a_t, n_t, o_t);
            alb_acc = alb_acc + a_t;
            tn_acc = tn_acc + n_t;
            ormh_acc = ormh_acc + o_t;
        }
        alb = alb_acc * inv_taps;
        tn = (tn_acc.len2() > 1e-6f) ? tn_acc.unit() : V{0, 0, 1};
        ormh = ormh_acc * inv_taps;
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
    // Living Sky & Clouds (W2-01 / W2-02 parity)
    bool has_sky_clouds = false;
    float cloud_cover = 0.38f, cirrus_cover = 0.30f, cloud_density = 1.0f, cloud_height_m = 1250.0f;
    V cloud_tint_lin{1.0f, 1.0f, 1.0f};
    V2 wind_offset{0.0f, 0.0f};
    V wind_direction{0.92f, 0.0f, -0.39f};
    V moon_dir{0.54f, 0.56f, 0.63f};
    V secondary_moon_dir{0.32f, 0.44f, 0.84f};
    float moon_phase = 0.68f, moon_strength = 0.0f, star_strength = 0.0f;
    float aurora_intensity = 0.0f, volcanic_ash_density = 0.0f;
    V ash_plume_dir{0.38f, 0.16f, -0.91f};
    float rain_darkening = 0.0f, horizon_haze = 0.32f, sky_energy = 1.0f, time_sec = 0.0f;
    float solar_elevation_deg = 45.0f;
    // Horizon residency
    float tile_size = 0.0f, ox = 0.0f, oz = 0.0f;
    unordered_set<uint64_t> resident;
    // Local fixtures
    vector<LocalLight> lights;
};

struct ShadowCascade {
    static constexpr int size = 2048;
    vector<float> depth;
    vector<uint8_t> is_terrain;
    V u, v, o, dir;
    float step = 1.0f;

    ShadowCascade(float radius, V eye, V fwd, V sun_dir) : dir(sun_dir) {
        step = radius * 2.0f / float(size);
        V ref_up = (fabsf(sun_dir.y) > 0.98f) ? V{0, 0, 1} : V{0, 1, 0};
        u = sun_dir.cross(ref_up).unit() * (1.0f / step);
        v = sun_dir.cross(u).unit() * (1.0f / step);
        o = eye + fwd * (radius * 0.36f);
        depth.assign(size_t(size) * size_t(size), -1e8f);
        is_terrain.assign(size_t(size) * size_t(size), 0u);
    }

    inline V project(V p) const {
        V q = p - o;
        return {q.dot(u) + size * 0.5f, q.dot(v) + size * 0.5f, q.dot(dir)};
    }

    float visibility(V p, V geom_n, float ndotl, bool filter_terrain_micro_steps = false) const {
        V p_off = p + geom_n * (step * 0.75f);
        V q = project(p_off);
        if (q.x < 3.0f || q.x >= size - 3.0f || q.y < 3.0f || q.y >= size - 3.0f) return -1.0f;
        float c_nl = sat(ndotl);
        float slope_tan = min(4.0f, sqrtf(max(0.0f, 1.0f - c_nl * c_nl)) / max(c_nl, 0.15f));
        float bias = step * (1.25f + slope_tan * 1.65f);
        float z = q.z + bias;
        int cx = int(q.x), cy = int(q.y);
        // 3x3 weighted PCF soft shadow filter. When filter_terrain_micro_steps is active on
        // natural terrain receivers, attenuate only sub-meter quantized terrain-on-terrain
        // step-lip self-occlusion (< 0.95m); buildings, trees, props, rocks, and cliffs/ridges
        // >= 0.95m cast 100% crisp unattenuated shadows.
        float acc = 0.0f;
        static constexpr float kW[3] = {1.0f, 2.0f, 1.0f};
        for (int dy = -1; dy <= 1; dy++) {
            int row = (cy + dy) * size;
            float wy = kW[dy + 1];
            for (int dx = -1; dx <= 1; dx++) {
                float w = wy * kW[dx + 1];
                int idx = row + cx + dx;
                float d = depth[idx];
                if (d <= z) {
                    acc += w;
                } else if (filter_terrain_micro_steps && is_terrain[idx] != 0u) {
                    float occl_dz = d - z;
                    if (occl_dz < 0.95f) {
                        acc += w * (1.0f - smoothstepF(0.15f, 0.95f, occl_dz));
                    }
                }
            }
        }
        return acc * (1.0f / 16.0f);
    }
};

struct SpotShadowMap {
    static constexpr int size = 512;
    vector<float> depth;
    V pos, dir, rightV, upV;
    float focal = 256.0f;
    float nearZ = 0.20f;
    float maxRange = 12.0f;
    int light_index = -1;

    SpotShadowMap(const LocalLight& l, int idx) : pos(l.pos), dir(l.dir.unit()), maxRange(l.range), light_index(idx) {
        V ref_up = (fabsf(dir.y) > 0.94f) ? V{0, 0, 1} : V{0, 1, 0};
        rightV = dir.cross(ref_up).unit();
        upV = rightV.cross(dir).unit();
        float cos_a = clamp(l.spot_cos_outer, 0.08f, 0.995f);
        float tan_a = sqrtf(max(1e-4f, 1.0f - cos_a * cos_a)) / cos_a;
        focal = (size * 0.5f) / max(tan_a, 0.12f);
        depth.assign(size_t(size) * size_t(size), maxRange + 2.0f);
    }

    void rasterTri(const V5Triangle& tri) {
        V p[3] = {
            {tri.v[0].p[0], tri.v[0].p[1], tri.v[0].p[2]},
            {tri.v[1].p[0], tri.v[1].p[1], tri.v[1].p[2]},
            {tri.v[2].p[0], tri.v[2].p[1], tri.v[2].p[2]},
        };
        V clipped[5];
        int count = 0;
        for (int i = 0; i < 3; i++) {
            V a = p[i], b = p[(i + 1) % 3];
            float da = (a - pos).dot(dir) - nearZ;
            float db = (b - pos).dot(dir) - nearZ;
            if (da >= 0.0f) clipped[count++] = a;
            if ((da >= 0.0f) != (db >= 0.0f)) {
                float r = da / (da - db);
                clipped[count++] = mixV(a, b, r);
            }
        }
        for (int ci = 2; ci < count; ci++) {
            V pts[3] = {clipped[0], clipped[ci - 1], clipped[ci]};
            V a[3];
            for (int k = 0; k < 3; k++) {
                V q = pts[k] - pos;
                float z = max(nearZ, q.dot(dir));
                float invz = 1.0f / z;
                a[k] = {size * 0.5f + focal * invz * q.dot(rightV), size * 0.5f - focal * invz * q.dot(upV), invz};
            }
            V l = a[1] - a[0], m = a[2] - a[0];
            float det = l.x * m.y - l.y * m.x;
            if (fabsf(det) < 1e-6f) continue;
            float inv_det = 1.0f / det;
            int x0 = max(0, int(ceilf(min({a[0].x, a[1].x, a[2].x}) - 0.5f)));
            int x1 = min(size - 1, int(floorf(max({a[0].x, a[1].x, a[2].x}) - 0.5f)));
            if (x1 < x0) continue;
            int y0 = max(0, int(ceilf(min({a[0].y, a[1].y, a[2].y}) - 0.5f)));
            int y1 = min(size - 1, int(floorf(max({a[0].y, a[1].y, a[2].y}) - 0.5f)));
            for (int y = y0; y <= y1; y++) {
                int row = y * size;
                float dy = float(y) + 0.5f - a[0].y;
                for (int x = x0; x <= x1; x++) {
                    float dx = float(x) + 0.5f - a[0].x;
                    float b = (dx * m.y - dy * m.x) * inv_det;
                    float c = (dy * l.x - dx * l.y) * inv_det;
                    float t = 1.0f - b - c;
                    if (b < -1e-5f || c < -1e-5f || t < -1e-5f) continue;
                    float invz = t * a[0].z + b * a[1].z + c * a[2].z;
                    float z = 1.0f / max(invz, 1e-6f);
                    if (z < depth[row + x]) depth[row + x] = z;
                }
            }
        }
    }

    float visibility(V p, V geom_n, float bias_m = 0.08f) const {
        V q = (p + geom_n * 0.045f) - pos;
        float z = q.dot(dir);
        if (z <= nearZ || z >= maxRange) return 1.0f;
        float invz = 1.0f / z;
        float sx = size * 0.5f + focal * invz * q.dot(rightV);
        float sy = size * 0.5f - focal * invz * q.dot(upV);
        if (sx < 1.5f || sx >= float(size - 2) || sy < 1.5f || sy >= float(size - 2)) return 1.0f;
        int cx = int(sx), cy = int(sy);
        float acc = 0.0f;
        for (int dy = -1; dy <= 1; dy++) {
            int row = (cy + dy) * size;
            for (int dx = -1; dx <= 1; dx++) {
                acc += (z - bias_m <= depth[row + cx + dx]) ? 1.0f : 0.0f;
            }
        }
        return acc * (1.0f / 9.0f);
    }

    float visibilityPoint(V p) const {
        V q = p - pos;
        float z = q.dot(dir);
        if (z <= nearZ || z >= maxRange) return 0.0f;
        float invz = 1.0f / z;
        float sx = size * 0.5f + focal * invz * q.dot(rightV);
        float sy = size * 0.5f - focal * invz * q.dot(upV);
        if (sx < 1.0f || sx >= float(size - 1) || sy < 1.0f || sy >= float(size - 1)) return 0.0f;
        return (z - 0.10f <= depth[int(sy) * size + int(sx)]) ? 1.0f : 0.0f;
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

// ============================================================================
// WP-A8 SINGLE-SPINE WATER PARITY: Unbounded WaterTriGrid CSR Spatial Grid,
// Nyquist Pixel-Footprint Wave Attenuation + Roughness Conversion, and Ground Noise
// ============================================================================
struct WaterSample {
    float shore_u = 0.0f;
    float depth_v = 0.0f;
    float water_y = 0.0f;
    uint32_t body = 0;
    bool has_shore = false;
};

struct WaterTri {
    float x0 = 0.0f, y0 = 0.0f, z0 = 0.0f, u0 = 0.0f, v0 = 0.0f;
    float x1 = 0.0f, y1 = 0.0f, z1 = 0.0f, u1 = 0.0f, v1 = 0.0f;
    float x2 = 0.0f, y2 = 0.0f, z2 = 0.0f, u2 = 0.0f, v2 = 0.0f;
    float min_x = 0.0f, max_x = 0.0f, min_z = 0.0f, max_z = 0.0f;
    float avg_y = 0.0f;
    uint32_t body = 0;
    bool has_shore = false;
};

inline float distSqPointSegment2D(float px, float pz, float ax, float az, float bx, float bz) {
    float abx = bx - ax;
    float abz = bz - az;
    float len2 = abx * abx + abz * abz;
    if (len2 <= 1e-12f) {
        float dx = px - ax, dz = pz - az;
        return dx * dx + dz * dz;
    }
    float t = sat(((px - ax) * abx + (pz - az) * abz) / len2);
    float cx = ax + abx * t;
    float cz = az + abz * t;
    float dx = px - cx, dz = pz - cz;
    return dx * dx + dz * dz;
}

inline bool evalWaterTriBaryXZ(float x, float z, const WaterTri& t, float& out_b0, float& out_b1, float& out_b2) {
    constexpr float kAabbEps = 1e-4f;
    if (x < t.min_x - kAabbEps || x > t.max_x + kAabbEps ||
        z < t.min_z - kAabbEps || z > t.max_z + kAabbEps) {
        return false;
    }
    float v0x = t.x1 - t.x0, v0z = t.z1 - t.z0;
    float v1x = t.x2 - t.x0, v1z = t.z2 - t.z0;
    float det = v0x * v1z - v1x * v0z;
    if (fabsf(det) < 1e-8f) return false;
    float inv_det = 1.0f / det;
    float px = x - t.x0, pz = z - t.z0;
    float b1 = (px * v1z - v1x * pz) * inv_det;
    float b2 = (v0x * pz - px * v0z) * inv_det;
    float b0 = 1.0f - b1 - b2;
    constexpr float kBaryEps = -1e-5f;
    if (b0 < kBaryEps || b1 < kBaryEps || b2 < kBaryEps) return false;
    float cb0 = sat(b0), cb1 = sat(b1), cb2 = sat(b2);
    float bsum = cb0 + cb1 + cb2;
    if (bsum > 1e-8f) {
        float inv_s = 1.0f / bsum;
        cb0 *= inv_s;
        cb1 *= inv_s;
        cb2 *= inv_s;
    }
    out_b0 = cb0;
    out_b1 = cb1;
    out_b2 = cb2;
    return true;
}

inline float distPointToWaterTriXZ(float px, float pz, const WaterTri& t) {
    float b0 = 0.0f, b1 = 0.0f, b2 = 0.0f;
    if (evalWaterTriBaryXZ(px, pz, t, b0, b1, b2)) return 0.0f;
    float d0 = distSqPointSegment2D(px, pz, t.x0, t.z0, t.x1, t.z1);
    float d1 = distSqPointSegment2D(px, pz, t.x1, t.z1, t.x2, t.z2);
    float d2 = distSqPointSegment2D(px, pz, t.x2, t.z2, t.x0, t.z0);
    return sqrtf(min({d0, d1, d2}));
}

// Replaces legacy WaterRegionIndex (no 128 cap, no 48m cap, no region merging).
// Two-pass CSR spatial grid over all water triangles with exact barycentric UV2 sampling.
class WaterTriGrid {
public:
    static constexpr float kCell = seed_worldgen_tuning::kWaterTriGridCellM;
    static constexpr uint32_t kLargeTriCellThreshold = 256u;
    static constexpr uint64_t kMaxGridCells = 4000000ULL;
    static constexpr float kGridPad = 1e-3f;

    vector<WaterTri> tris;
    vector<uint32_t> cell_start;
    vector<uint32_t> tri_ids;
    vector<uint32_t> large_tri_ids;
    float all_min_x = 1e9f, all_max_x = -1e9f;
    float all_min_z = 1e9f, all_max_z = -1e9f;
    float origin_x = 0.0f, origin_z = 0.0f;
    float cell_size = kCell;
    int nx = 0, nz = 0;
    bool built = false;

    void clear() {
        tris.clear();
        cell_start.clear();
        tri_ids.clear();
        large_tri_ids.clear();
        all_min_x = 1e9f; all_max_x = -1e9f;
        all_min_z = 1e9f; all_max_z = -1e9f;
        origin_x = 0.0f; origin_z = 0.0f;
        cell_size = kCell;
        nx = 0; nz = 0;
        built = false;
    }

    void addWaterTri(const WaterTri& wt) {
        all_min_x = min(all_min_x, wt.min_x);
        all_max_x = max(all_max_x, wt.max_x);
        all_min_z = min(all_min_z, wt.min_z);
        all_max_z = max(all_max_z, wt.max_z);
        tris.push_back(wt);
        built = false;
    }

    void addTriangle(const V5Triangle& t) {
        WaterTri wt;
        wt.x0 = t.v[0].p[0]; wt.y0 = t.v[0].p[1]; wt.z0 = t.v[0].p[2];
        wt.u0 = t.v[0].uv2[0]; wt.v0 = t.v[0].uv2[1];
        wt.x1 = t.v[1].p[0]; wt.y1 = t.v[1].p[1]; wt.z1 = t.v[1].p[2];
        wt.u1 = t.v[1].uv2[0]; wt.v1 = t.v[1].uv2[1];
        wt.x2 = t.v[2].p[0]; wt.y2 = t.v[2].p[1]; wt.z2 = t.v[2].p[2];
        wt.u2 = t.v[2].uv2[0]; wt.v2 = t.v[2].uv2[1];
        wt.min_x = min({wt.x0, wt.x1, wt.x2});
        wt.max_x = max({wt.x0, wt.x1, wt.x2});
        wt.min_z = min({wt.z0, wt.z1, wt.z2});
        wt.max_z = max({wt.z0, wt.z1, wt.z2});
        wt.avg_y = (wt.y0 + wt.y1 + wt.y2) * (1.0f / 3.0f);
        wt.body = t.owner_num_id;
        wt.has_shore = (fabsf(wt.u0) > 1e-4f || fabsf(wt.v0) > 1e-4f ||
                        fabsf(wt.u1) > 1e-4f || fabsf(wt.v1) > 1e-4f ||
                        fabsf(wt.u2) > 1e-4f || fabsf(wt.v2) > 1e-4f);
        addWaterTri(wt);
    }

    void build() {
        cell_start.clear();
        tri_ids.clear();
        large_tri_ids.clear();
        nx = 0;
        nz = 0;
        cell_size = kCell;
        built = true;
        if (tris.empty()) return;

        float span_x = max(1.0f, all_max_x - all_min_x);
        float span_z = max(1.0f, all_max_z - all_min_z);
        double est_nx = floor(double(span_x) / double(cell_size)) + 2.0;
        double est_nz = floor(double(span_z) / double(cell_size)) + 2.0;
        if (est_nx * est_nz > double(kMaxGridCells)) {
            cell_size = max(kCell, float(ceil(sqrt((double(span_x) * double(span_z)) / double(kMaxGridCells / 2ULL)))));
        }

        origin_x = floorf((all_min_x - kGridPad) / cell_size) * cell_size;
        origin_z = floorf((all_min_z - kGridPad) / cell_size) * cell_size;
        nx = max(1, int(floorf(((all_max_x + kGridPad) - origin_x) / cell_size)) + 1);
        nz = max(1, int(floorf(((all_max_z + kGridPad) - origin_z) / cell_size)) + 1);

        const size_t cell_count = size_t(nx) * size_t(nz);
        const float inv_cell = 1.0f / cell_size;

        // Pass 1: count triangle references per cell; route giant horizon tris to large_tri_ids.
        vector<uint32_t> counts(cell_count, 0u);
        vector<uint8_t> is_large(tris.size(), 0u);
        for (size_t i = 0; i < tris.size(); i++) {
            const WaterTri& wt = tris[i];
            int cx0 = clamp(int(floorf(((wt.min_x - kGridPad) - origin_x) * inv_cell)), 0, nx - 1);
            int cx1 = clamp(int(floorf(((wt.max_x + kGridPad) - origin_x) * inv_cell)), 0, nx - 1);
            int cz0 = clamp(int(floorf(((wt.min_z - kGridPad) - origin_z) * inv_cell)), 0, nz - 1);
            int cz1 = clamp(int(floorf(((wt.max_z + kGridPad) - origin_z) * inv_cell)), 0, nz - 1);
            uint64_t footprint = uint64_t(cx1 - cx0 + 1) * uint64_t(cz1 - cz0 + 1);
            if (footprint > uint64_t(kLargeTriCellThreshold)) {
                is_large[i] = 1u;
                large_tri_ids.push_back(uint32_t(i));
                continue;
            }
            for (int cz = cz0; cz <= cz1; cz++) {
                size_t row = size_t(cz) * size_t(nx);
                for (int cx = cx0; cx <= cx1; cx++) {
                    counts[row + size_t(cx)]++;
                }
            }
        }

        // Prefix sum into CSR cell_start
        cell_start.resize(cell_count + 1u, 0u);
        uint32_t total = 0u;
        for (size_t c = 0; c < cell_count; c++) {
            cell_start[c] = total;
            total += counts[c];
        }
        cell_start[cell_count] = total;

        // Pass 2: scatter triangle indices into packed CSR tri_ids
        tri_ids.resize(total);
        vector<uint32_t> cursor(cell_start.begin(), cell_start.begin() + cell_count);
        for (size_t i = 0; i < tris.size(); i++) {
            if (is_large[i]) continue;
            const WaterTri& wt = tris[i];
            int cx0 = clamp(int(floorf(((wt.min_x - kGridPad) - origin_x) * inv_cell)), 0, nx - 1);
            int cx1 = clamp(int(floorf(((wt.max_x + kGridPad) - origin_x) * inv_cell)), 0, nx - 1);
            int cz0 = clamp(int(floorf(((wt.min_z - kGridPad) - origin_z) * inv_cell)), 0, nz - 1);
            int cz1 = clamp(int(floorf(((wt.max_z + kGridPad) - origin_z) * inv_cell)), 0, nz - 1);
            for (int cz = cz0; cz <= cz1; cz++) {
                size_t row = size_t(cz) * size_t(nx);
                for (int cx = cx0; cx <= cx1; cx++) {
                    tri_ids[cursor[row + size_t(cx)]++] = uint32_t(i);
                }
            }
        }
    }

    inline bool empty() const { return tris.empty(); }
    inline size_t triCount() const { return tris.size(); }
    inline size_t cellCount() const { return size_t(nx) * size_t(nz); }
    inline float cellSize() const { return cell_size; }

    inline bool sample(float x, float z, WaterSample& out) const {
        if (tris.empty()) return false;
        if (x < all_min_x - kGridPad || x > all_max_x + kGridPad ||
            z < all_min_z - kGridPad || z > all_max_z + kGridPad) {
            return false;
        }
        bool hit = false;
        uint32_t best_ti = 0xFFFFFFFFu;
        bool best_has_shore = false;
        float best_y = -1e9f;

        auto testTri = [&](uint32_t ti) {
            const WaterTri& wt = tris[ti];
            float b0 = 0.0f, b1 = 0.0f, b2 = 0.0f;
            if (!evalWaterTriBaryXZ(x, z, wt, b0, b1, b2)) return;
            float wy = b0 * wt.y0 + b1 * wt.y1 + b2 * wt.y2;
            bool better = false;
            if (!hit) {
                better = true;
            } else if (wt.has_shore != best_has_shore) {
                better = wt.has_shore;
            } else if (wy > best_y + 1e-4f) {
                better = true;
            } else if (fabsf(wy - best_y) <= 1e-4f && ti < best_ti) {
                better = true;
            }
            if (better) {
                hit = true;
                best_ti = ti;
                best_has_shore = wt.has_shore;
                best_y = wy;
                out.shore_u = b0 * wt.u0 + b1 * wt.u1 + b2 * wt.u2;
                out.depth_v = b0 * wt.v0 + b1 * wt.v1 + b2 * wt.v2;
                out.water_y = wy;
                out.body = wt.body;
                out.has_shore = wt.has_shore;
            }
        };

        if (nx > 0 && nz > 0) {
            float inv_cell = 1.0f / cell_size;
            int cx = int(floorf((x - origin_x) * inv_cell));
            int cz = int(floorf((z - origin_z) * inv_cell));
            if (cx >= 0 && cx < nx && cz >= 0 && cz < nz) {
                size_t c = size_t(cz) * size_t(nx) + size_t(cx);
                uint32_t begin = cell_start[c];
                uint32_t end = cell_start[c + 1u];
                for (uint32_t k = begin; k < end; k++) {
                    testTri(tri_ids[k]);
                }
            }
        }
        for (uint32_t ti : large_tri_ids) {
            testTri(ti);
        }
        return hit;
    }

    inline bool sampleBruteForce(float x, float z, WaterSample& out) const {
        if (tris.empty()) return false;
        bool hit = false;
        uint32_t best_ti = 0xFFFFFFFFu;
        bool best_has_shore = false;
        float best_y = -1e9f;
        for (uint32_t ti = 0; ti < uint32_t(tris.size()); ti++) {
            const WaterTri& wt = tris[ti];
            float b0 = 0.0f, b1 = 0.0f, b2 = 0.0f;
            if (!evalWaterTriBaryXZ(x, z, wt, b0, b1, b2)) continue;
            float wy = b0 * wt.y0 + b1 * wt.y1 + b2 * wt.y2;
            bool better = false;
            if (!hit) {
                better = true;
            } else if (wt.has_shore != best_has_shore) {
                better = wt.has_shore;
            } else if (wy > best_y + 1e-4f) {
                better = true;
            } else if (fabsf(wy - best_y) <= 1e-4f && ti < best_ti) {
                better = true;
            }
            if (better) {
                hit = true;
                best_ti = ti;
                best_has_shore = wt.has_shore;
                best_y = wy;
                out.shore_u = b0 * wt.u0 + b1 * wt.u1 + b2 * wt.u2;
                out.depth_v = b0 * wt.v0 + b1 * wt.v1 + b2 * wt.v2;
                out.water_y = wy;
                out.body = wt.body;
                out.has_shore = wt.has_shore;
            }
        }
        return hit;
    }

    inline bool queryLocalWaterY(V wp, float margin_m, float& out_water_y, float& out_horiz_dist) const {
        if (tris.empty()) return false;
        if (wp.x < all_min_x - margin_m || wp.x > all_max_x + margin_m ||
            wp.z < all_min_z - margin_m || wp.z > all_max_z + margin_m) {
            return false;
        }
        WaterSample direct;
        if (sample(wp.x, wp.z, direct)) {
            out_water_y = direct.water_y;
            out_horiz_dist = 0.0f;
            return true;
        }

        float best_score = 1e9f;
        float best_d = margin_m + 1.0f;
        float best_y = 0.0f;
        bool found = false;

        auto testNear = [&](uint32_t ti) {
            const WaterTri& wt = tris[ti];
            float adx = max(0.0f, max(wt.min_x - wp.x, wp.x - wt.max_x));
            float adz = max(0.0f, max(wt.min_z - wp.z, wp.z - wt.max_z));
            float aabb_d = hypotf(adx, adz);
            if (aabb_d > margin_m) return;
            float dy = fabsf(wp.y - wt.avg_y);
            if (found && aabb_d + 0.15f * dy >= best_score) return;
            float d = distPointToWaterTriXZ(wp.x, wp.z, wt);
            if (d > margin_m) return;
            float score = d + 0.15f * dy;
            if (!found || score < best_score) {
                best_score = score;
                best_d = d;
                best_y = wt.avg_y;
                found = true;
            }
        };

        if (nx > 0 && nz > 0) {
            float inv_cell = 1.0f / cell_size;
            int cx0 = clamp(int(floorf((wp.x - margin_m - origin_x) * inv_cell)), 0, nx - 1);
            int cx1 = clamp(int(floorf((wp.x + margin_m - origin_x) * inv_cell)), 0, nx - 1);
            int cz0 = clamp(int(floorf((wp.z - margin_m - origin_z) * inv_cell)), 0, nz - 1);
            int cz1 = clamp(int(floorf((wp.z + margin_m - origin_z) * inv_cell)), 0, nz - 1);
            for (int cz = cz0; cz <= cz1; cz++) {
                size_t row = size_t(cz) * size_t(nx);
                for (int cx = cx0; cx <= cx1; cx++) {
                    size_t c = row + size_t(cx);
                    uint32_t begin = cell_start[c];
                    uint32_t end = cell_start[c + 1u];
                    for (uint32_t k = begin; k < end; k++) {
                        testNear(tri_ids[k]);
                    }
                }
            }
        }
        for (uint32_t ti : large_tri_ids) {
            testNear(ti);
        }
        if (!found) return false;
        out_water_y = best_y;
        out_horiz_dist = best_d;
        return true;
    }
};

inline float groundHash21(float px, float py) {
    float hx = floorf(px) * 0.1031f;
    float hy = floorf(py) * 0.1030f;
    float hz = floorf(px) * 0.0973f;
    hx -= floorf(hx);
    hy -= floorf(hy);
    hz -= floorf(hz);
    float d = hx * (hy + 33.33f) + hy * (hz + 33.33f) + hz * (hx + 33.33f);
    hx += d; hy += d; hz += d;
    float v = (hx + hy) * hz;
    return v - floorf(v);
}

inline float groundNoise(float px, float py) {
    float ix = floorf(px), iy = floorf(py);
    float fx = px - ix, fy = py - iy;
    float ux = fx * fx * (3.0f - 2.0f * fx);
    float uy = fy * fy * (3.0f - 2.0f * fy);
    float a = groundHash21(ix, iy);
    float b = groundHash21(ix + 1.0f, iy);
    float c = groundHash21(ix, iy + 1.0f);
    float d = groundHash21(ix + 1.0f, iy + 1.0f);
    return mixF(mixF(a, b, ux), mixF(c, d, ux), uy);
}

inline float groundFbm2(float px, float py) {
    float n0 = groundNoise(px, py);
    float rx = px * 1.68f - py * 1.18f + 13.7f;
    float ry = px * 1.18f + py * 1.68f - 9.3f;
    float n1 = groundNoise(rx, ry);
    return n0 * 0.65f + n1 * 0.35f;
}

inline float groundFbm3(float px, float py) {
    float n0 = groundNoise(px, py);
    float rx1 = px * 1.72f - py * 1.14f + 7.1f;
    float ry1 = px * 1.14f + py * 1.72f - 4.9f;
    float n1 = groundNoise(rx1, ry1);
    float rx2 = rx1 * 1.75f - ry1 * 1.12f - 11.3f;
    float ry2 = rx1 * 1.12f + ry1 * 1.75f + 8.6f;
    float n2 = groundNoise(rx2, ry2);
    return n0 * 0.56f + n1 * 0.29f + n2 * 0.15f;
}

// Fast 3x3 jittered Voronoi river-pebble & cobble relief field
inline void pebbleVoronoi(float px, float py, float& out_dome, float& out_id, V2& out_grad) {
    float ix = floorf(px), iy = floorf(py);
    float fx = px - ix, fy = py - iy;
    float d1 = 9.0f, d2 = 9.0f;
    float best_dx = 0.0f, best_dy = 0.0f;
    float best_id = 0.5f;
    for (int oy = -1; oy <= 1; oy++) {
        for (int ox = -1; ox <= 1; ox++) {
            float cx = ix + float(ox);
            float cy = iy + float(oy);
            float rx = 0.16f + 0.68f * groundHash21(cx + 1.3f, cy + 7.9f);
            float ry = 0.16f + 0.68f * groundHash21(cx + 19.7f, cy + 3.1f);
            float dx = (float(ox) + rx) - fx;
            float dy = (float(oy) + ry) - fy;
            float dist2 = dx * dx + dy * dy;
            if (dist2 < d1) {
                d2 = d1;
                d1 = dist2;
                best_dx = dx;
                best_dy = dy;
                best_id = groundHash21(cx + 31.1f, cy + 11.7f);
            } else if (dist2 < d2) {
                d2 = dist2;
            }
        }
    }
    float r1 = sqrtf(max(d1, 1e-6f));
    float r2 = sqrtf(max(d2, 1e-6f));
    float edge = sat((r2 - r1) * 2.8f);
    out_dome = sat((1.0f - smoothstepF(0.06f, 0.56f, r1)) * (0.35f + 0.65f * edge));
    out_id = best_id;
    // Outward slope away from pebble crown (normal tilts opposite to vector toward center)
    float inv_r = 1.0f / max(r1, 0.08f);
    float rim_slope = smoothstepF(0.06f, 0.42f, r1) * (1.0f - smoothstepF(0.45f, 0.64f, r1));
    out_grad = V2{best_dx * inv_r * rim_slope, best_dy * inv_r * rim_slope};
}

// Pixel-footprint Nyquist wave normal & sub-pixel slope variance -> GGX roughness conversion.
// Shares exact wave octave table and Nyquist constants with GPU (`seed_water_waves.gdshaderinc`)
// via auto-generated `water_waves.gen.h` and `worldgen_tuning.gen.h`.
struct WaterWaveEval {
    V normal{0.0f, 1.0f, 0.0f};
    float alpha = seed_worldgen_tuning::kWaterBaseRoughnessAlpha0;
};

inline WaterWaveEval evalCpuWaterWaves(
    const Config& cfg,
    V wp,
    V base_wn,
    V view_dir,
    float cam_dist
) {
    V up_n = (base_wn.y > 0.2f) ? base_wn : V{0.0f, 1.0f, 0.0f};
    float pixelAngle = 1.0f / max(cfg.focal, 1.0f);
    float fpPerp = max(cam_dist * pixelAngle, 0.002f);
    float cosView = max(fabsf(up_n.dot(view_dir)), seed_water_waves::kWaterMinCosView);
    float fpLong = fpPerp / cosView;

    float vh_len = hypotf(view_dir.x, view_dir.z);
    V2 viewHoriz = (vh_len > 1e-4f) ? V2{view_dir.x / vh_len, view_dir.z / vh_len} : V2{0.0f, 1.0f};

    V2 slope{0.0f, 0.0f};
    float lost = 0.0f;
    for (int i = 0; i < seed_water_waves::kWaterWaveCount; i++) {
        const seed_water_waves::WaveOctave& o = seed_water_waves::kWaterWaves[i];
        V2 d{o.dx, o.dz};
        float fp = mixF(fpPerp, fpLong, fabsf(d.dot(viewHoriz)));
        float w = 1.0f - smoothstepF(
            seed_water_waves::kWaterNyquistStart,
            seed_water_waves::kWaterNyquistEnd,
            fp / o.lambda
        );
        float theta = o.k * (d.x * wp.x + d.y * wp.z) - o.speed * cfg.time_sec + o.phase;
        float dhdtheta = o.k * o.amp * cosf(theta);
        slope.x += (w * dhdtheta) * d.x;
        slope.y += (w * dhdtheta) * d.y;
        float ka = o.k * o.amp;
        lost += (1.0f - w * w) * 0.5f * ka * ka;
    }

    float alpha0 = seed_worldgen_tuning::kWaterBaseRoughnessAlpha0;
    float alpha = clamp(sqrtf(alpha0 * alpha0 + 2.0f * lost), alpha0, 0.92f);
    V normal = (up_n + V{-slope.x, 0.0f, -slope.y}).unit();
    return {normal, alpha};
}

// Dual-layer sunlit shallow riverbed caustic ridge web
inline float evalCpuWaterCaustics(V wp, V ripple_n, float time_sec) {
    float wx = wp.x + ripple_n.x * 0.65f;
    float wz = wp.z + ripple_n.z * 0.65f;
    float n1 = groundNoise(wx * 1.95f + time_sec * 0.45f + 3.1f, wz * 1.95f - time_sec * 0.30f - 2.4f);
    float n2 = groundNoise(wx * 2.45f - wz * 1.35f - time_sec * 0.35f + 8.7f, wx * 1.35f + wz * 2.45f + time_sec * 0.40f);
    float r1 = 1.0f - fabsf(n1 * 2.0f - 1.0f);
    float r2 = 1.0f - fabsf(n2 * 2.0f - 1.0f);
    float web = powf(sat(min(r1, r2) * 0.72f + (r1 * r2) * 0.45f), 3.6f);
    return sat(web * 1.65f);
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
    pack.sampleLodBilinear(layer, uv.x, uv.y, 4.0f, alb_macro, tn_macro, ormh_macro);
    out_alb = mixV(alb_macro, alb_fine, lod_fade);
    out_tn = mixV(V{0.0f, 0.0f, 1.0f}, tn_fine, lod_fade).unit();
    out_ormh = mixV4(ormh_macro, ormh_fine, lod_fade);
}

inline void sampleNaturalPlanarBilinear(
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
    pack.sampleGradBilinear(layer, uv, ddx, ddy, alb_fine, tn_fine, ormh_fine);
    if (lod_fade >= 0.9999f) {
        out_alb = alb_fine;
        out_tn = tn_fine;
        out_ormh = ormh_fine;
        return;
    }
    V alb_macro, tn_macro;
    V4 ormh_macro;
    pack.sampleLodBilinear(layer, uv.x, uv.y, 3.6f, alb_macro, tn_macro, ormh_macro);
    out_alb = mixV(alb_macro, alb_fine, lod_fade);
    out_tn = mixV(V{0.0f, 0.0f, 1.0f}, tn_fine, lod_fade).unit();
    out_ormh = mixV4(ormh_macro, ormh_fine, lod_fade);
}

inline void sampleNaturalHexStochastic(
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
    // 3-vertex simplex-triangle stochastic hex tiling (zero periodic striping on any natural kit)
    float sx = uv.x * 0.52f * 1.15470054f;
    float sy = uv.y * 0.52f - uv.x * 0.52f * 0.57735027f;
    float fx = floorf(sx), fy = floorf(sy);
    float rx = sx - fx, ry = sy - fy;
    float vx[3], vy[3], w[3];
    if (rx + ry <= 1.0f) {
        vx[0] = fx;        vy[0] = fy;        w[0] = 1.0f - rx - ry;
        vx[1] = fx + 1.0f; vy[1] = fy;        w[1] = rx;
        vx[2] = fx;        vy[2] = fy + 1.0f; w[2] = ry;
    } else {
        vx[0] = fx + 1.0f; vy[0] = fy + 1.0f; w[0] = rx + ry - 1.0f;
        vx[1] = fx + 1.0f; vy[1] = fy;        w[1] = 1.0f - ry;
        vx[2] = fx;        vy[2] = fy + 1.0f; w[2] = 1.0f - rx;
    }
    V alb_t[3], tn_t[3];
    V4 ormh_t[3];
    float bw[3];
    float wsum = 0.0f;
    for (int k = 0; k < 3; k++) {
        float h1 = groundHash21(vx[k] * 1.37f + 11.3f, vy[k] * 1.37f + 27.9f);
        float h2 = groundHash21(vx[k] * 2.13f - 19.7f, vy[k] * 2.13f + 5.1f);
        float ang = floorf(groundHash21(vx[k] * 3.41f + 7.3f, vy[k] * 3.41f - 13.1f) * 6.0f) * 1.04719755f;
        float ca = cosf(ang), sa = sinf(ang);
        V2 uvk{ca * uv.x - sa * uv.y + h1 * 3.17f, sa * uv.x + ca * uv.y + h2 * 3.17f};
        V2 ddxk{ca * ddx.x - sa * ddx.y, sa * ddx.x + ca * ddx.y};
        V2 ddyk{ca * ddy.x - sa * ddy.y, sa * ddy.x + ca * ddy.y};
        V raw_tn;
        sampleNaturalPlanarBilinear(pack, layer, uvk, ddxk, ddyk, lod_fade, alb_t[k], raw_tn, ormh_t[k]);
        tn_t[k] = V{ca * raw_tn.x + sa * raw_tn.y, -sa * raw_tn.x + ca * raw_tn.y, raw_tn.z}.unit();
        float wk = max(w[k], 1e-4f);
        bw[k] = (wk * wk * wk) * (0.45f + ormh_t[k].w * 0.55f);
        wsum += bw[k];
    }
    float inv_w = 1.0f / max(wsum, 1e-4f);
    out_alb = (alb_t[0] * bw[0] + alb_t[1] * bw[1] + alb_t[2] * bw[2]) * inv_w;
    out_ormh = {
        (ormh_t[0].x * bw[0] + ormh_t[1].x * bw[1] + ormh_t[2].x * bw[2]) * inv_w,
        (ormh_t[0].y * bw[0] + ormh_t[1].y * bw[1] + ormh_t[2].y * bw[2]) * inv_w,
        (ormh_t[0].z * bw[0] + ormh_t[1].z * bw[1] + ormh_t[2].z * bw[2]) * inv_w,
        (ormh_t[0].w * bw[0] + ormh_t[1].w * bw[1] + ormh_t[2].w * bw[2]) * inv_w,
    };
    out_tn = (tn_t[0] * bw[0] + tn_t[1] * bw[1] + tn_t[2] * bw[2]).unit();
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
    V ty = V{1.0f, 0.0f, 0.0f} - wn * wn.x;
    ty = (ty.len2() > 1e-6f) ? ty.unit() : V{1.0f, 0.0f, 0.0f};
    V by = V{0.0f, 0.0f, 1.0f} - wn * wn.z;
    by = (by.len2() > 1e-6f) ? by.unit() : V{0.0f, 0.0f, 1.0f};

    V alb_y{0.25f, 0.35f, 0.16f};
    V wn_y = wn;
    V4 ormh_y{0.94f, 0.82f, 0.16f, 0.52f};

    // Kit 0 (natural_meadow): Teardown crisp micro-voxel turf (6.25cm close / 12.5cm mid / 25cm far-mid)
    // matching our 0.0625m asset voxel pitch over non-periodic 18-48m landscape swells —
    // ZERO wallpaper stripes, ZERO cow-pie blobs, ZERO blurry smooth airbrush!
    if (layer == 0) {
        // World-space pixel footprint (meters) for moire-free crisp Teardown 6.25cm -> 12.5cm -> 25cm cascade
        float tile_m = 1.0f / max(inv_tile, 1e-4f);
        float px_m = max(ddx_xz.len(), ddy_xz.len()) * tile_m;
        float aa062 = 1.0f - smoothstepF(0.032f, 0.105f, px_m);
        float aa125 = 1.0f - smoothstepF(0.075f, 0.24f, px_m);
        float aa250 = 1.0f - smoothstepF(0.18f, 0.56f, px_m);

        // Quantized 6.25cm (16/m), 12.5cm (8/m), and 25cm (4/m) micro-voxel coordinates
        float gx062 = world_pos.x * 16.0f, gz062 = world_pos.z * 16.0f;
        float cx062 = floorf(gx062), cz062 = floorf(gz062);
        float fx062 = gx062 - cx062, fz062 = gz062 - cz062;
        float vx062 = (cx062 + 0.5f) * 0.0625f, vz062 = (cz062 + 0.5f) * 0.0625f;

        float gx125 = world_pos.x * 8.0f, gz125 = world_pos.z * 8.0f;
        float cx125 = floorf(gx125), cz125 = floorf(gz125);
        float fx125 = gx125 - cx125, fz125 = gz125 - cz125;
        float vx125 = (cx125 + 0.5f) * 0.125f, vz125 = (cz125 + 0.5f) * 0.125f;

        float gx250 = world_pos.x * 4.0f, gz250 = world_pos.z * 4.0f;
        float cx250 = floorf(gx250), cz250 = floorf(gz250);
        float vx250 = (cx250 + 0.5f) * 0.25f, vz250 = (cz250 + 0.5f) * 0.25f;

        // Quantize botanical patch coordinates so clover/dry-grass/loam edges step cleanly along micro-voxels!
        float q_fine = max(aa062, aa125);
        float sx_q = mixF(vx250, mixF(vx125, vx062, aa062), q_fine);
        float sz_q = mixF(vz250, mixF(vz125, vz062, aa062), q_fine);
        float sx = mixF(world_pos.x, sx_q, max(q_fine, aa250 * 0.78f));
        float sz = mixF(world_pos.z, sz_q, max(q_fine, aa250 * 0.78f));

        // Domain-warped non-periodic macro swells (18-48m) & mid botanical patches (3-10m)
        float mw_x = (groundNoise(sx * 0.042f + 13.7f, sz * 0.042f - 9.2f) - 0.5f) * 5.8f;
        float mw_z = (groundNoise(sx * 0.042f - 8.4f, sz * 0.042f + 17.3f) - 0.5f) * 5.8f;
        float mx = sx + mw_x;
        float mz = sz + mw_z;
        float rx = mx * 0.819f - mz * 0.574f;
        float rz = mx * 0.574f + mz * 0.819f;

        float glade_macro = groundFbm3(mx * 0.036f + 5.1f, mz * 0.036f - 8.3f);
        float glade_mid = groundFbm2(rx * 0.125f - 11.4f, rz * 0.125f + 6.8f);
        float clover_patch = groundNoise(mx * 0.34f + 1.9f, mz * 0.34f - 4.7f);
        float ragged_field = groundNoise(rx * 0.78f + 21.4f, rz * 0.78f - 33.7f);

        // Aperiodic integer-cell hashes for crisp Teardown 6.25cm/12.5cm/25cm micro-voxel turf tiles
        float h062_v = groundHash21(cx062 + 31.1f, cz062 - 17.9f);
        float h062_c = groundHash21(cx062 * 1.19f - 23.7f, cz062 * 1.19f + 47.3f);
        float h062_f = groundHash21(cx062 * 1.67f + 19.3f, cz062 * 1.67f + 61.1f);
        float h125_v = groundHash21(cx125 + 13.7f, cz125 - 29.3f);
        float h125_c = groundHash21(cx125 * 1.13f - 41.9f, cz125 * 1.13f + 17.3f);
        float h250_v = groundHash21(cx250 - 19.1f, cz250 + 37.7f);
        float h250_c = groundHash21(cx250 * 1.29f + 29.3f, cz250 * 1.29f - 11.7f);

        // Discrete 4-tier stepped micro-voxel value & hue quantization
        float q062 = floorf(h062_v * 4.0f) * 0.333333f;
        float q125 = floorf(h125_v * 4.0f) * 0.333333f;
        float q250 = floorf(h250_v * 4.0f) * 0.333333f;

        float vox_val = mixF(0.5f, q250, aa250 * 0.62f);
        vox_val = mixF(vox_val, q125 * 0.74f + q250 * 0.26f, aa125 * 0.88f);
        vox_val = mixF(vox_val, q062 * 0.66f + q125 * 0.34f, aa062);

        float vox_hue = mixF(0.5f, h250_c, aa250 * 0.64f);
        vox_hue = mixF(vox_hue, h125_c * 0.70f + h250_c * 0.30f, aa125 * 0.85f);
        vox_hue = mixF(vox_hue, h062_c * 0.62f + h125_c * 0.38f, aa062);

        V olive_emerald = srgbToLinearV({0.258f, 0.422f, 0.160f});
        V lush_clover   = srgbToLinearV({0.185f, 0.378f, 0.165f});
        V sunlit_dry    = srgbToLinearV({0.460f, 0.480f, 0.200f});
        V mossy_trough  = srgbToLinearV({0.152f, 0.284f, 0.122f});
        V loam_hint     = srgbToLinearV({0.312f, 0.248f, 0.162f});

        // Ragged voxel-stepped botanical biome weights (zero blurry gradients, zero circular blobs)
        float dry_sig = glade_mid * 0.52f + glade_macro * 0.48f + (1.0f - wn.y) * 0.90f + (vox_hue - 0.5f) * 0.16f * aa250;
        float dry_w = smoothstepF(0.45f, 0.73f, dry_sig);
        float clover_sig = clover_patch * 0.64f + (1.0f - glade_mid) * 0.36f + (vox_val - 0.5f) * 0.18f * aa250;
        float clover_w = smoothstepF(0.42f, 0.68f, clover_sig) * (1.0f - dry_w * 0.52f);
        float trough_w = 1.0f - smoothstepF(0.20f, 0.54f, glade_macro * 0.56f + glade_mid * 0.44f);

        V organic_turf = mixV(olive_emerald, mossy_trough, trough_w * 0.66f);
        organic_turf = mixV(organic_turf, lush_clover, clover_w * 0.60f);
        organic_turf = mixV(organic_turf, sunlit_dry, dry_w * 0.64f);

        // Crisp Teardown per-voxel hue & value stepping (fine 6.25cm-12.5cm tactile grass grain)
        V warm_vox{1.10f, 1.05f, 0.90f};
        V cool_vox{0.90f, 1.02f, 0.97f};
        organic_turf = organic_turf * mixV(cool_vox, warm_vox, vox_hue);
        organic_turf = organic_turf * mixF(0.83f, 1.17f, vox_val);

        // Occasional subtle ragged-edge micro-voxel worn-loam / thatch flecks (irregular voxel edges, NEVER round!)
        float loam_sig = ragged_field * 0.58f + (1.0f - wn.y) * 1.25f + (1.0f - clover_patch) * 0.28f + (h125_v - 0.5f) * 0.22f;
        float loam_vox = smoothstepF(0.83f, 0.90f, loam_sig) * max(aa062, aa125 * 0.80f);
        if (loam_vox > 0.01f) {
            V loam_cell = loam_hint * mixF(0.85f, 1.15f, q062 * 0.6f + q125 * 0.4f);
            organic_turf = mixV(organic_turf, loam_cell, loam_vox * 0.68f);
        }

        // Delicate 6.25cm 1-voxel meadow wildflowers (warm buttercup/daisy) & tiny scattered field pebbles
        if (aa062 > 0.02f) {
            if (h062_f > 0.986f && clover_w > 0.38f) {
                V fl_col = (h062_c > 0.48f)
                    ? srgbToLinearV({0.80f, 0.78f, 0.60f})
                    : srgbToLinearV({0.76f, 0.70f, 0.28f});
                organic_turf = mixV(organic_turf, fl_col, aa062 * smoothstepF(0.38f, 0.68f, clover_w) * 0.62f);
            }
            float peb_h = h062_f * 7.31f + h062_v * 3.17f;
            peb_h -= floorf(peb_h);
            float peb_gate = smoothstepF(0.24f, 0.78f, dry_w + (1.0f - wn.y) * 1.4f);
            if (peb_h > 0.988f && peb_gate > 0.05f) {
                V peb_col = mixV(srgbToLinearV({0.38f, 0.40f, 0.41f}), srgbToLinearV({0.52f, 0.50f, 0.45f}), h062_c);
                organic_turf = mixV(organic_turf, peb_col, aa062 * peb_gate * 0.72f);
            }
        }

        // Crisp stepped 6.25cm / 12.5cm micro-voxel height-bevel normals & recessed voxel crease AO
        float bx_tot = 0.0f, bz_tot = 0.0f;
        float crease_ao = 0.0f;
        if (aa062 > 0.02f) {
            float h_px = floorf(groundHash21(cx062 + 32.1f, cz062 - 17.9f) * 4.0f) * 0.333333f;
            float h_nx = floorf(groundHash21(cx062 + 30.1f, cz062 - 17.9f) * 4.0f) * 0.333333f;
            float h_pz = floorf(groundHash21(cx062 + 31.1f, cz062 - 16.9f) * 4.0f) * 0.333333f;
            float h_nz = floorf(groundHash21(cx062 + 31.1f, cz062 - 18.9f) * 4.0f) * 0.333333f;
            float bx = (1.0f - smoothstepF(0.0f, 0.25f, fx062)) * (h_nx - q062)
                     + smoothstepF(0.75f, 1.0f, fx062) * (q062 - h_px);
            float bz = (1.0f - smoothstepF(0.0f, 0.25f, fz062)) * (h_nz - q062)
                     + smoothstepF(0.75f, 1.0f, fz062) * (q062 - h_pz);
            bx_tot += bx * (0.38f * aa062);
            bz_tot += bz * (0.38f * aa062);
            float rim = min(min(fx062, 1.0f - fx062), min(fz062, 1.0f - fz062));
            float step_drop = max(max(h_px, h_nx), max(h_pz, h_nz)) - q062;
            crease_ao = max(crease_ao, (1.0f - smoothstepF(0.0f, 0.20f, rim)) * smoothstepF(0.05f, 0.55f, step_drop) * aa062 * 0.16f);
        }
        if (aa125 > 0.02f) {
            float h2_px = floorf(groundHash21(cx125 + 14.7f, cz125 - 29.3f) * 4.0f) * 0.333333f;
            float h2_nx = floorf(groundHash21(cx125 + 12.7f, cz125 - 29.3f) * 4.0f) * 0.333333f;
            float h2_pz = floorf(groundHash21(cx125 + 13.7f, cz125 - 28.3f) * 4.0f) * 0.333333f;
            float h2_nz = floorf(groundHash21(cx125 + 13.7f, cz125 - 30.3f) * 4.0f) * 0.333333f;
            float b2x = (1.0f - smoothstepF(0.0f, 0.26f, fx125)) * (h2_nx - q125)
                      + smoothstepF(0.74f, 1.0f, fx125) * (q125 - h2_px);
            float b2z = (1.0f - smoothstepF(0.0f, 0.26f, fz125)) * (h2_nz - q125)
                      + smoothstepF(0.74f, 1.0f, fz125) * (q125 - h2_pz);
            bx_tot += b2x * (0.30f * aa125);
            bz_tot += b2z * (0.30f * aa125);
            float rim2 = min(min(fx125, 1.0f - fx125), min(fz125, 1.0f - fz125));
            float step_drop2 = max(max(h2_px, h2_nx), max(h2_pz, h2_nz)) - q125;
            crease_ao = max(crease_ao, (1.0f - smoothstepF(0.0f, 0.22f, rim2)) * smoothstepF(0.05f, 0.55f, step_drop2) * aa125 * 0.12f);
        }

        alb_y = organic_turf * (1.0f - crease_ao * 0.65f);
        wn_y = (wn + ty * bx_tot + by * bz_tot).unit();
        float turf_h = sat(vox_val);
        ormh_y = {clamp(mixF(0.82f, 1.0f, turf_h) - crease_ao, 0.68f, 1.0f), mixF(0.75f, 0.90f, 1.0f - turf_h), 0.16f, turf_h};
    } else if (layer <= 5) {
        // True 3-vertex stochastic hex-tiling for natural kits 1..5 (soil, scree, cobble, moss, sand)
        V2 uv_y{world_pos.x * inv_tile, world_pos.z * inv_tile};
        V tn_hex;
        sampleNaturalHexStochastic(pack, layer, uv_y, ddx_xz, ddy_xz, lod_fade, alb_y, tn_hex, ormh_y);
        wn_y = applyTangentNormal(wn, ty, by, tn_hex, cfg.normal_strength);
    } else {
        // Match GLSL seed_surface_array.gdshaderinc (is_natural_kit = layer_idx <= 5.5): direct planar sampling for kit 23
        V2 uv_y{world_pos.x * inv_tile, world_pos.z * inv_tile};
        V tn_y;
        sampleNaturalPlanarBilinear(pack, layer, uv_y, ddx_xz, ddy_xz, lod_fade, alb_y, tn_y, ormh_y);
        wn_y = applyTangentNormal(wn, ty, by, tn_y, cfg.normal_strength);
    }

    float ny_thresh = clamp(cfg.triplanar_ny_threshold, 0.35f, 0.90f);
    if (wn.y >= ny_thresh || layer == 0) {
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
        if (layer <= 5) {
            sampleNaturalHexStochastic(pack, layer, uv_x, ddx_zy, ddy_zy, lod_fade, alb_x, tn_x, ormh_x);
        } else {
            sampleNaturalPlanarBilinear(pack, layer, uv_x, ddx_zy, ddy_zy, lod_fade, alb_x, tn_x, ormh_x);
        }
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
        if (layer <= 5) {
            sampleNaturalHexStochastic(pack, layer, uv_z, ddx_xy, ddy_xy, lod_fade, alb_z, tn_z, ormh_z);
        } else {
            sampleNaturalPlanarBilinear(pack, layer, uv_z, ddx_xy, ddy_xy, lod_fade, alb_z, tn_z, ormh_z);
        }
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
    float step_smooth_w = 0.0f;
    float steep_hill_riser_w = 0.0f;
    float steep_rock_w = 0.0f;
};

// Evaluates dedicated isolated 24-layer micro-voxel interior PBR surface matching `seed_interior_surface.gdshader`.
void evaluateInteriorArrayV1(
    const TexPack& interior_pack,
    const Config& cfg,
    V dp_dx, V dp_dy,
    V wn,
    V2 uv_metric,
    V2 duv_dx, V2 duv_dy,
    int layer_idx_in,
    int role_id,
    float tile_m_in,
    V4 col4_lin,
    float glass_emission_in,
    SurfaceEval& out
) {
    float tile_m = (tile_m_in >= 0.5f && tile_m_in <= 16.0f) ? tile_m_in : 4.0f;
    float inv_tile = 1.0f / tile_m;
    int max_layer = max(0, int(interior_pack.layer_count) - 1);
    int layer = clamp(layer_idx_in, 0, max_layer);

    V2 uv_scaled = uv_metric * inv_tile;
    V2 ddx = duv_dx * inv_tile;
    V2 ddy = duv_dy * inv_tile;

    V alb{0.55f, 0.55f, 0.55f};
    V tn{0.0f, 0.0f, 1.0f};
    V4 ormh{1.0f, 0.70f, 0.25f, 0.50f};
    interior_pack.sampleGrad(layer, uv_scaled, ddx, ddy, alb, tn, ormh);

    V T, B;
    V fallback_t = (fabsf(wn.y) > 0.72f) ? V{1.0f, 0.0f, 0.0f} : ((fabsf(wn.x) >= fabsf(wn.z)) ? V{0.0f, 0.0f, 1.0f} : V{1.0f, 0.0f, 0.0f});
    computeTangentBasis(dp_dx, dp_dy, ddx, ddy, wn, fallback_t, T, B);
    V world_n = applyTangentNormal(wn, T, B, tn, max(cfg.normal_strength, 1.15f));

    // Authored linear vertex tint (RGB) + baked architectural corner/floor/beam contact AO (A)
    float tsum = col4_lin.x + col4_lin.y + col4_lin.z;
    V lin_tint = (tsum > 0.01f)
        ? V{clamp(col4_lin.x, 0.15f, 1.85f), clamp(col4_lin.y, 0.15f, 1.85f), clamp(col4_lin.z, 0.15f, 1.85f)}
        : V{1.0f, 1.0f, 1.0f};
    alb = alb * lin_tint;

    float corner_ao = mixF(1.0f, clamp(col4_lin.w, 0.28f, 1.0f), 0.90f);
    float crevice_ao = mixF(1.0f, clamp(ormh.x, 0.28f, 1.0f), 0.76f);
    float mortar_ground = mixF(1.0f, 0.80f, (1.0f - sat(ormh.x)) * 0.62f);
    alb = alb * mortar_ground;

    float rough = clamp(ormh.y, 0.12f, 0.95f);
    float metal = 0.0f;
    float spec = clamp(0.38f + ormh.z * 0.36f, 0.30f, 0.88f);
    float emission = 0.0f;

    // Layer 20 = forged riveted cast iron
    if (layer == 20) {
        metal = clamp(0.45f + ormh.z * 0.42f, 0.35f, 0.85f);
        spec = 0.74f;
    }
    // Role 8 or Layer 23 = leaded diamond quarry glass with translucent bright skylight panes
    if (role_id == 8 || layer == 23) {
        float pane_mask = 1.0f - smoothstepF(0.16f, 0.38f, ormh.w);
        V sky_tint = srgbToLinearV({0.78f, 0.90f, 1.0f});
        alb = mixV(alb, sky_tint, pane_mask * 0.55f);
        emission = max(glass_emission_in, 1.35f) * pane_mask;
        rough = mixF(rough, 0.16f, pane_mask);
        spec = mixF(spec, 0.88f, pane_mask);
        metal = mixF(0.35f, 0.0f, pane_mask);
    }

    out.albedo = {clamp(alb.x, 0.004f, 0.96f), clamp(alb.y, 0.004f, 0.96f), clamp(alb.z, 0.004f, 0.96f)};
    out.world_normal = world_n;
    out.roughness = rough;
    out.metallic = metal;
    out.specular = spec;
    out.ao = clamp(corner_ao * crevice_ao, 0.22f, 1.0f);
    out.ao_light_affect = 0.34f;
    out.clearcoat = (layer == 2 || layer == 4 || layer == 21) ? 0.18f : 0.0f;
    out.clearcoat_rough = 0.20f;
    out.emission = emission;
    out.kit_id = layer;
}

// =============================================================================
// ORCH-ALPHA-1 CPU Replay Parity:
//   - Stochastic hash-rotated multi-scale macro/micro terrain patch breakup
//   - 12.5cm-25cm micro-voxel ground grit & wide PBR roughness (0.58..0.96)
//   - Gentle grassy hillside contour-dash suppression (preserving steep cliffs)
//   - Rural dirt/gravel track wheel ruts, grassy crown, embedded pebbles & verges
// =============================================================================
inline float alpha1RotGradNoiseCpu(float x, float z, float ox, float oz) {
    float ix = floorf(x), iz = floorf(z);
    float fx = x - ix, fz = z - iz;
    float ux = fx * fx * (3.0f - 2.0f * fx);
    float uz = fz * fz * (3.0f - 2.0f * fz);
    auto dotCorner = [&](float cx, float cz, float dx, float dz) -> float {
        float ang = groundHash21(cx + ox, cz + oz) * 6.2831853f;
        return cosf(ang) * dx + sinf(ang) * dz;
    };
    float d0 = dotCorner(ix, iz, fx, fz);
    float d1 = dotCorner(ix + 1.0f, iz, fx - 1.0f, fz);
    float d2 = dotCorner(ix, iz + 1.0f, fx, fz - 1.0f);
    float d3 = dotCorner(ix + 1.0f, iz + 1.0f, fx - 1.0f, fz - 1.0f);
    return sat(mixF(mixF(d0, d1, ux), mixF(d2, d3, ux), uz) * 0.72f + 0.5f);
}

inline bool epsilon1IsMarshGroundCpu(int lith_id, float wetness_in, float world_y) {
    // Unified Mistfen marsh predicate matching GLSL `epsilon1_is_marsh_ground` 1:1:
    // Restrict glossy wet marsh mire strictly to genuine low marsh basins (y <= 18m, wet >= 0.72)
    // so upland birch forests (y >= 24m, wet <= 0.62) NEVER marshify into glossy grey mire.
    return (lith_id == 5) && (wetness_in >= 0.72f) && (world_y <= 18.0f);
}

inline bool epsilon1IsMarshSurfaceCpu(int pri_layer, int lith_id, float wetness_in, float world_y) {
    // Live V1 Mistfen Marsh (y <= 18m, wet >= 0.72, LithologyId::Alluvium) emits dominant w_moss (pri_layer == 4),
    // whereas wet coastal/river sandy beaches emit pri_layer == 5 (natural_sand) — exclude natural sand
    // so wet sandy beaches NEVER turn into dark peat mud!
    return (pri_layer != 5) && epsilon1IsMarshGroundCpu(lith_id, wetness_in, world_y);
}

inline void alpha1ApplyStochasticGroundCraftCpu(
    V world_pos,
    V wn,
    int pri_layer,
    int sec_layer,
    float sec_blend,
    int lith_id,
    float terrain_wetness,
    float global_wetness,
    float cam_dist,
    V& io_albedo,
    V& io_wn,
    float& io_rough,
    float& io_spec,
    float& io_clearcoat,
    float& io_ao
) {
    float micro_lod = 1.0f - smoothstepF(42.0f, 65.0f, cam_dist);
    float macro_patch = alpha1RotGradNoiseCpu(world_pos.x * 0.043f, world_pos.z * 0.043f, 11.3f, -17.9f);
    float meso_patch = alpha1RotGradNoiseCpu(
        world_pos.x * 0.145f + macro_patch * 1.35f,
        world_pos.z * 0.145f - macro_patch * 1.15f,
        -29.1f, 7.4f
    );
    float moisture_band = sat(
        alpha1RotGradNoiseCpu(world_pos.x * 0.027f + 3.7f, world_pos.z * 0.027f + 19.2f, 47.2f, -13.1f) * 0.72f
        + terrain_wetness * 0.42f
    );

    bool is_meadow = (pri_layer == 0);
    bool is_duff = (pri_layer == 4);
    bool is_soil = (pri_layer == 1);
    bool is_rock_scree = (pri_layer == 2 || pri_layer == 3);
    // Canonical LithologyId codes (rust/seed_core/src/relief/types.rs): 1=Basalt, 4=Sandstone, 5=Alluvium
    bool is_volcanic = (lith_id == 1);
    bool is_terracotta = (lith_id == 4);
    bool is_marsh = epsilon1IsMarshSurfaceCpu(pri_layer, lith_id, terrain_wetness, world_pos.y);
    bool is_alpine_snow_zone = (!is_volcanic) && (world_pos.y >= 164.0f);
    bool suppress_temperate_grass = (is_volcanic || is_terracotta || is_marsh || is_alpine_snow_zone);
    float up_w = smoothstepF(0.50f, 0.86f, wn.y);
    float tundra_elev = smoothstepF(120.0f, 166.0f, world_pos.y);
    float steppe_dry = smoothstepF(0.52f, 0.86f, 1.0f - moisture_band) * (1.0f - tundra_elev * 0.70f);
    float patch_mix = sat(macro_patch * 0.58f + meso_patch * 0.42f);

    if (!suppress_temperate_grass && (is_meadow || (sec_layer == 0 && sec_blend > 0.35f))) {
        float m_w = is_meadow ? 1.0f : sec_blend;
        V clover_hollow = io_albedo * V{0.76f, 1.06f, 0.70f};
        V sunlit_swell = io_albedo * V{1.14f, 1.07f, 0.77f};
        V meadow_broken = mixV(clover_hollow, sunlit_swell, smoothstepF(0.22f, 0.78f, patch_mix));
        V steppe_ochre = srgbToLinearV({0.49f, 0.45f, 0.23f}) * mixF(0.86f, 1.14f, meso_patch);
        float steppe_w = steppe_dry * smoothstepF(0.44f, 0.82f, meso_patch) * 0.44f;
        meadow_broken = mixV(meadow_broken, steppe_ochre, steppe_w);
        V damp_moss = srgbToLinearV({0.16f, 0.29f, 0.13f}) * mixF(0.88f, 1.12f, macro_patch);
        float moss_w = smoothstepF(0.58f, 0.88f, moisture_band) * smoothstepF(0.32f, 0.74f, 1.0f - meso_patch) * 0.36f;
        meadow_broken = mixV(meadow_broken, damp_moss, moss_w);
        if (tundra_elev > 0.01f) {
            V tundra_sedge = srgbToLinearV({0.43f, 0.46f, 0.36f}) * mixF(0.88f, 1.12f, meso_patch);
            meadow_broken = mixV(meadow_broken, tundra_sedge, tundra_elev * 0.56f);
        }
        float rock_edge_w = (sec_layer == 2 || sec_layer == 3) ? sat(sec_blend * 1.4f) : 0.0f;
        float dry_upland_w = (1.0f - smoothstepF(0.28f, 0.62f, terrain_wetness)) * tundra_elev;
        float badlands_mute_w = clamp(max(dry_upland_w * 0.78f, rock_edge_w * 0.82f * (1.0f - smoothstepF(0.35f, 0.72f, terrain_wetness))), 0.0f, 0.85f);
        if (badlands_mute_w > 0.01f) {
            V ash_sedge = srgbToLinearV({0.36f, 0.34f, 0.28f}) * mixF(0.86f, 1.14f, meso_patch);
            meadow_broken = mixV(meadow_broken, ash_sedge, badlands_mute_w);
        }
        io_albedo = mixV(io_albedo, meadow_broken, m_w * 0.82f * up_w);
    } else if (is_duff) {
        V birch_litter = srgbToLinearV({0.52f, 0.39f, 0.23f}) * mixF(0.88f, 1.12f, meso_patch);
        V warm_humus = srgbToLinearV({0.41f, 0.31f, 0.19f}) * mixF(0.88f, 1.12f, macro_patch);
        V woodland_moss = srgbToLinearV({0.28f, 0.42f, 0.19f}) * mixF(0.88f, 1.12f, macro_patch);
        V litter_base = mixV(warm_humus, birch_litter, smoothstepF(0.25f, 0.76f, patch_mix));
        V duff_broken = mixV(litter_base, woodland_moss, smoothstepF(0.42f, 0.82f, moisture_band * 0.55f + (1.0f - meso_patch) * 0.45f) * 0.62f);
        io_albedo = mixV(io_albedo, mixV(io_albedo * 0.82f, duff_broken, 0.74f), 0.78f * up_w);
    } else if (is_soil) {
        V clay_loam = io_albedo * V{1.10f, 0.99f, 0.86f};
        V peat_earth = io_albedo * V{0.76f, 0.74f, 0.70f};
        io_albedo = mixV(io_albedo, mixV(peat_earth, clay_loam, smoothstepF(0.24f, 0.78f, patch_mix)), 0.72f);
    } else if (is_rock_scree) {
        V cool_alpine = io_albedo * V{0.88f, 0.91f, 0.97f};
        V warm_mineral = io_albedo * V{1.12f, 1.06f, 0.96f};
        V rock_broken = mixV(cool_alpine, warm_mineral, smoothstepF(0.25f, 0.78f, patch_mix));
        if (is_volcanic) {
            V ash_cinder = srgbToLinearV({0.22f, 0.21f, 0.22f}) * mixF(0.78f, 1.24f, meso_patch);
            rock_broken = mixV(rock_broken, ash_cinder, smoothstepF(0.38f, 0.82f, 1.0f - macro_patch) * 0.52f);
        } else if (up_w > 0.15f) {
            V alpine_lichen = srgbToLinearV({0.42f, 0.47f, 0.34f}) * mixF(0.88f, 1.12f, meso_patch);
            rock_broken = mixV(rock_broken, alpine_lichen, smoothstepF(0.56f, 0.88f, meso_patch) * up_w * 0.34f);
        }
        io_albedo = mixV(io_albedo, rock_broken, 0.78f);
    }

    float dry_gate = 1.0f - smoothstepF(0.28f, 0.75f, max(terrain_wetness, global_wetness));
    if (cam_dist < 65.0f && micro_lod > 0.001f && up_w > 0.05f) {
        float c25x = floorf(world_pos.x * 4.0f), c25z = floorf(world_pos.z * 4.0f);
        float c12x = floorf(world_pos.x * 8.0f), c12z = floorf(world_pos.z * 8.0f);
        float f12x = (world_pos.x * 8.0f - c12x) - 0.5f;
        float f12z = (world_pos.z * 8.0f - c12z) - 0.5f;
        float h25 = groundHash21(c25x + 5.3f, c25z + 17.7f);
        float h12 = groundHash21(c12x + 37.1f, c12z - 11.9f);
        float h12_x = groundHash21(c12x + 38.1f, c12z - 11.9f);
        float h12_z = groundHash21(c12x + 37.1f, c12z - 10.9f);
        float cell_r = sqrtf(f12x * f12x + f12z * f12z);
        float vox_bevel = sat(1.0f - smoothstepF(0.30f, 0.50f, max(fabsf(f12x), fabsf(f12z))));
        float grit_w = micro_lod * up_w;

        if (is_meadow || is_duff || is_soil) {
            float pebble_hit = smoothstepF(0.85f, 0.96f, h12) * (1.0f - smoothstepF(0.10f, 0.34f, cell_r)) * (is_meadow ? 0.55f : 0.92f);
            float clover_tuft = smoothstepF(0.58f, 0.88f, h25 * 0.55f + h12 * 0.45f) * vox_bevel;
            float tuft_tone = mixF(0.87f, 1.13f, h25 * 0.52f + h12 * 0.48f);
            io_albedo = io_albedo * mixF(1.0f, tuft_tone, 0.52f * grit_w);
            if (is_meadow && !suppress_temperate_grass) {
                V clover_col = srgbToLinearV({0.18f, 0.34f, 0.14f});
                io_albedo = mixV(io_albedo, clover_col, clover_tuft * 0.22f * grit_w * (1.0f - steppe_dry * 0.70f));
            }
            if (pebble_hit > 0.01f) {
                V pebble_col = mixV(
                    srgbToLinearV({0.56f, 0.53f, 0.47f}),
                    srgbToLinearV({0.42f, 0.44f, 0.46f}),
                    groundHash21(c12x + 91.2f, c12z + 14.3f)
                );
                io_albedo = mixV(io_albedo, pebble_col, pebble_hit * 0.72f * grit_w);
            }
            float gx = (h12_x - h12) * 0.65f + f12x * (h12 - 0.5f) * 1.15f;
            float gz = (h12_z - h12) * 0.65f + f12z * (h12 - 0.5f) * 1.15f;
            float bump_s = 0.22f * grit_w;
            io_wn = (io_wn + V{-gx * bump_s, 0.0f, -gz * bump_s}).unit();
            float turf_rough = mixF(0.78f, 0.96f, sat(h25 * 0.45f + h12 * 0.38f + (1.0f - moisture_band) * 0.24f));
            float pebble_rough = mixF(0.58f, 0.72f, h25);
            io_rough = mixF(io_rough, mixF(turf_rough, pebble_rough, pebble_hit), 0.78f * dry_gate * grit_w);
            io_spec = mixF(io_spec, min(io_spec, mixF(0.26f, 0.36f, pebble_hit)), dry_gate * grit_w);
            io_clearcoat *= (1.0f - dry_gate * 0.95f);
            if (is_duff) {
                io_rough = max(io_rough, mixF(0.76f, 0.92f, sat(h25 * 0.55f + (1.0f - moisture_band) * 0.45f)));
                io_spec = min(io_spec, 0.28f);
                io_clearcoat = 0.0f;
            }
            io_ao = clamp(io_ao * mixF(0.92f, 1.02f, vox_bevel * 0.5f + h12 * 0.5f), 0.24f, 1.0f);
        } else if (is_rock_scree) {
            float facet_tone = mixF(0.84f, 1.16f, h25 * 0.55f + h12 * 0.45f);
            io_albedo = io_albedo * mixF(1.0f, facet_tone, 0.48f * grit_w);
            float gx = (h12_x - h12) * 0.78f + f12x * (h25 - 0.5f) * 0.95f;
            float gz = (h12_z - h12) * 0.78f + f12z * (h25 - 0.5f) * 0.95f;
            float bump_r = 0.26f * grit_w;
            io_wn = (io_wn + V{-gx * bump_r, 0.0f, -gz * bump_r}).unit();
            float rock_rough = mixF(0.58f, 0.94f, sat(h25 * 0.55f + (1.0f - h12) * 0.45f));
            io_rough = mixF(io_rough, rock_rough, 0.68f * dry_gate * grit_w);
        }
    } else if (is_meadow || is_duff || is_soil) {
        float far_rough = mixF(0.80f, 0.95f, sat(macro_patch * 0.62f + (1.0f - moisture_band) * 0.38f));
        io_rough = mixF(io_rough, far_rough, 0.58f * dry_gate * up_w);
        io_spec = mixF(io_spec, min(io_spec, 0.28f), dry_gate * up_w);
        io_clearcoat *= (1.0f - dry_gate * 0.95f);
        if (is_duff) {
            io_rough = max(io_rough, 0.76f);
            io_spec = min(io_spec, 0.28f);
            io_clearcoat = 0.0f;
        }
    }
}

// =============================================================================
// ORCH-EPSILON-1 CPU Replay Parity (1:1 with `seed_terrain_triplanar_pbr.gdshader`):
//   - Terracotta Canyon / Red Mesa / Desert Oasis (lith_id == 4)
//   - Volcanic Basalt Gorge / Ash Badlands (lith_id == 1)
//   - Mistfen Marsh / Wetland Fen (wetness >= 0.56, y < 65m, dry peat 0.88 vs wet mire 0.28)
//   - Sculpted Alpine Snow Sastrugi Relief (y > 178m, cool shadow bounce, slate ridges, < 65m LOD)
// =============================================================================
inline void epsilon1ApplyMultibiomeGroundAndSnowCpu(
    V world_pos,
    V wn,
    int pri_layer,
    int sec_layer,
    float sec_blend,
    int lith_id,
    float macro_slope,
    float soil_depth,
    float w_special_sem,
    float terrain_wetness,
    float global_wetness,
    bool is_natural_zone,
    float cam_dist,
    float shared_fold_3d,
    V& io_albedo,
    V& io_wn,
    float& io_rough,
    float& io_spec,
    float& io_clearcoat,
    float& io_clearcoat_rough,
    float& io_ao
) {
    constexpr float kAlpineSnowlineM = 178.0f;
    float micro_lod = 1.0f - smoothstepF(42.0f, 65.0f, cam_dist);
    bool is_volcanic = (lith_id == 1);
    bool is_terracotta = (lith_id == 4);
    bool is_marsh = epsilon1IsMarshSurfaceCpu(pri_layer, lith_id, terrain_wetness, world_pos.y);
    bool is_riser_face_snow = (wn.y >= -0.001f && wn.y < seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold);
    bool is_soft_natural_snow = (pri_layer == 0 || pri_layer == 1 || pri_layer == 4 || pri_layer == 5);
    float rock_frac_snow = 0.0f;
    if (pri_layer == 2 || pri_layer == 3) {
        rock_frac_snow = (sec_layer == 2 || sec_layer == 3) ? 1.0f : sat(1.0f - sec_blend);
    } else if (sec_layer == 2 || sec_layer == 3) {
        rock_frac_snow = sat(sec_blend);
    }
    bool is_v1_alpine_snow_e = (!is_volcanic)
        && (world_pos.y >= kAlpineSnowlineM - 26.0f)
        && (w_special_sem > 0.18f)
        && (soil_depth > 0.08f);
    // 1:1 with GLSL: separate gentle soft/snow 1m step risers from sheer rocky cliffs
    bool is_soft_riser_drape = is_riser_face_snow && ((is_soft_natural_snow && rock_frac_snow < 0.50f) || is_v1_alpine_snow_e);
    bool is_gentle_snow_riser = (!is_volcanic) && is_soft_riser_drape;
    bool is_sheer_cliff_riser = is_riser_face_snow && !is_gentle_snow_riser;
    float eff_slope = (is_soft_riser_drape && macro_slope >= 0.875f) ? 0.0f : sat(macro_slope);
    float north_aspect = sat(-wn.z);
    float eff_snowline = kAlpineSnowlineM - north_aspect * 24.0f + eff_slope * 34.0f + (shared_fold_3d - 0.5f) * 14.0f;
    float alt_snow = smoothstepF(eff_snowline - 18.0f, eff_snowline + 24.0f, world_pos.y);
    float sem_snow = smoothstepF(0.18f, 0.62f, w_special_sem)
        * smoothstepF(0.08f, 0.24f, soil_depth)
        * smoothstepF(kAlpineSnowlineM - 26.0f, kAlpineSnowlineM + 6.0f, world_pos.y);
    float eff_up_y = is_soft_riser_drape ? max(wn.y, io_wn.y) : wn.y;
    float macro_snow_hold = 1.0f - smoothstepF(0.42f, 0.72f, eff_slope);
    float tread_snow_hold = smoothstepF(0.55f, 0.76f, eff_up_y);
    float cliff_frost_cap = (!is_volcanic && is_sheer_cliff_riser)
        ? smoothstepF(kAlpineSnowlineM - 3.0f, kAlpineSnowlineM + 28.0f, world_pos.y)
            * (0.45f + 0.55f * smoothstepF(0.30f, 0.78f, shared_fold_3d))
            * 0.16f
        : 0.0f;
    float slope_snow_hold = (wn.y < -0.001f)
        ? 0.0f
        : (is_sheer_cliff_riser ? cliff_frost_cap : (macro_snow_hold * tread_snow_hold));
    float alpine_snow_w = sat(max(alt_snow, sem_snow) * slope_snow_hold * (is_volcanic ? 0.0f : 1.0f));
    bool in_alpine_zone = (!is_volcanic) && (world_pos.y >= kAlpineSnowlineM - 12.0f);
    bool is_natural_surface = is_natural_zone && (pri_layer <= 5 || sem_snow > 0.15f);

    if (!is_natural_surface && in_alpine_zone && pri_layer >= 6 && pri_layer <= 19) {
        float snow_zone_w = smoothstepF(kAlpineSnowlineM - 12.0f, kAlpineSnowlineM + 18.0f, world_pos.y) * smoothstepF(0.45f, 0.80f, wn.y);
        bool has_veg_verge = (sec_layer == 0 || sec_layer == 4);
        float verge_snow = has_veg_verge ? sat(sec_blend) : 0.0f;
        float frost_dust = clamp(max(verge_snow * 0.92f, smoothstepF(0.46f, 0.84f, shared_fold_3d) * 0.24f) * snow_zone_w, 0.0f, 0.92f);
        if (frost_dust > 0.01f) {
            V snowbank_col = mixV(srgbToLinearV({0.76f, 0.83f, 0.93f}), srgbToLinearV({0.92f, 0.94f, 0.97f}), shared_fold_3d);
            io_albedo = mixV(io_albedo, snowbank_col, frost_dust);
            io_rough = mixF(io_rough, mixF(0.64f, 0.42f, shared_fold_3d), frost_dust * 0.78f);
            io_spec = mixF(io_spec, 0.56f, frost_dust * 0.65f);
        }
        return;
    }

    if (!is_natural_surface) return;
    if (!is_terracotta && !is_volcanic && !is_marsh && !in_alpine_zone && alpine_snow_w <= 0.01f) return;

    float meso_n = shared_fold_3d;
    float h25 = 0.5f, h12 = 0.5f;
    float mgx = 0.0f, mgz = 0.0f;
    if (cam_dist < 65.0f && micro_lod > 0.001f) {
        meso_n = mixF(shared_fold_3d,
            alpha1RotGradNoiseCpu(world_pos.x * 0.145f + shared_fold_3d * 1.4f,
                                  world_pos.z * 0.145f - shared_fold_3d * 1.1f, -23.7f, 11.4f),
            micro_lod);
        float c25x = floorf(world_pos.x * 4.0f), c25z = floorf(world_pos.z * 4.0f);
        float c12x = floorf(world_pos.x * 8.0f), c12z = floorf(world_pos.z * 8.0f);
        float f12x = (world_pos.x * 8.0f - c12x) - 0.5f;
        float f12z = (world_pos.z * 8.0f - c12z) - 0.5f;
        h25 = groundHash21(c25x + 19.3f, c25z - 31.7f);
        h12 = groundHash21(c12x - 43.1f, c12z + 17.9f);
        float h12_x = groundHash21(c12x - 42.1f, c12z + 17.9f);
        float h12_z = groundHash21(c12x - 43.1f, c12z + 18.9f);
        mgx = (h12_x - h12) * 0.72f + f12x * (h12 - 0.5f) * 0.85f;
        mgz = (h12_z - h12) * 0.72f + f12z * (h12 - 0.5f) * 0.85f;
    }
    float up_w = smoothstepF(0.45f, 0.85f, eff_up_y);

    if (is_terracotta) {
        float dip_y = world_pos.y - 0.022f * world_pos.x - 0.015f * world_pos.z + (shared_fold_3d - 0.5f) * 3.2f;
        float strata_w = sinf(dip_y * 0.78f + meso_n * 2.4f) * 0.5f + 0.5f;
        V sandstone_dust = srgbToLinearV({0.69f, 0.44f, 0.27f});
        V red_ochre_ledge = srgbToLinearV({0.56f, 0.29f, 0.18f});
        V sunbaked_clay = srgbToLinearV({0.76f, 0.58f, 0.39f});
        V desert_scrub = srgbToLinearV({0.45f, 0.41f, 0.26f});

        V terra_col = mixV(red_ochre_ledge, sandstone_dust, smoothstepF(0.18f, 0.78f, strata_w * 0.62f + shared_fold_3d * 0.38f));
        float clay_flat = smoothstepF(0.44f, 0.82f, meso_n) * up_w * (1.0f - smoothstepF(0.24f, 0.52f, eff_slope));
        terra_col = mixV(terra_col, sunbaked_clay, clay_flat * 0.62f);
        float scrub_w = smoothstepF(0.74f, 0.92f, shared_fold_3d * 0.55f + (1.0f - meso_n) * 0.45f)
            * up_w * (1.0f - smoothstepF(0.18f, 0.42f, eff_slope)) * 0.24f;
        terra_col = mixV(terra_col, desert_scrub, scrub_w);
        if (cam_dist < 65.0f && micro_lod > 0.001f) {
            float vox_tone = mixF(0.86f, 1.14f, h25 * 0.55f + h12 * 0.45f);
            terra_col = terra_col * mixF(1.0f, vox_tone, 0.56f * micro_lod);
            float bump_t = 0.24f * micro_lod * up_w;
            io_wn = (io_wn + V{-mgx * bump_t, 0.0f, -mgz * bump_t}).unit();
        }
        io_albedo = {clamp(terra_col.x, 0.004f, 0.95f), clamp(terra_col.y, 0.004f, 0.95f), clamp(terra_col.z, 0.004f, 0.95f)};
        float dry_g = 1.0f - smoothstepF(0.32f, 0.78f, max(terrain_wetness, global_wetness));
        float ledge_rough = mixF(0.68f, 0.80f, strata_w);
        float dust_rough = mixF(0.84f, 0.95f, h25 * 0.5f + meso_n * 0.5f);
        io_rough = mixF(io_rough, mixF(ledge_rough, dust_rough, clay_flat * 0.7f + 0.3f), 0.86f * dry_g);
        io_spec = mixF(io_spec, min(io_spec, 0.30f), dry_g);
        io_clearcoat *= (1.0f - dry_g * 0.92f);
    } else if (is_volcanic) {
        V basalt_plate = srgbToLinearV({0.20f, 0.20f, 0.22f});
        V cinder_ash = srgbToLinearV({0.31f, 0.29f, 0.28f});
        V iron_scoria = srgbToLinearV({0.43f, 0.24f, 0.16f});
        V sulfur_vein = srgbToLinearV({0.56f, 0.48f, 0.24f});

        float ash_cover = smoothstepF(0.32f, 0.76f, meso_n * 0.62f + shared_fold_3d * 0.38f) * (0.45f + 0.55f * up_w);
        float rust_vein = smoothstepF(0.56f, 0.86f, fabsf(shared_fold_3d - 0.5f) * 2.0f + meso_n * 0.35f);
        float sulfur_accent = smoothstepF(0.82f, 0.95f, shared_fold_3d * 0.52f + (1.0f - meso_n) * 0.48f) * 0.36f;
        V volc_col = mixV(basalt_plate, cinder_ash, ash_cover * 0.76f);
        volc_col = mixV(volc_col, iron_scoria, rust_vein * 0.42f);
        volc_col = mixV(volc_col, sulfur_vein, sulfur_accent);
        float plate_mask = sat(1.0f - ash_cover);
        if (cam_dist < 65.0f && micro_lod > 0.001f) {
            float plate_step = floorf(h25 * 4.0f + 0.5f) * 0.25f;
            volc_col = volc_col * mixF(1.0f, mixF(0.88f, 1.12f, plate_step * 0.62f + h12 * 0.38f), 0.48f * micro_lod);
            float bump_v = mixF(0.14f, 0.20f, plate_mask) * micro_lod * up_w;
            io_wn = (io_wn + V{-mgx * bump_v, 0.0f, -mgz * bump_v}).unit();
        }
        io_albedo = {clamp(volc_col.x, 0.004f, 0.95f), clamp(volc_col.y, 0.004f, 0.95f), clamp(volc_col.z, 0.004f, 0.95f)};
        float dry_g = 1.0f - smoothstepF(0.32f, 0.78f, max(terrain_wetness, global_wetness));
        float plate_rough = mixF(0.68f, 0.78f, h12);
        float ash_rough = mixF(0.88f, 0.96f, h25);
        io_rough = mixF(io_rough, mixF(plate_rough, ash_rough, ash_cover), 0.88f * dry_g);
        io_spec = mixF(io_spec, mixF(0.32f, 0.22f, ash_cover), dry_g);
        io_clearcoat = mixF(io_clearcoat, plate_mask * 0.02f, dry_g);
    } else if (is_marsh) {
        V bog_peat = srgbToLinearV({0.16f, 0.14f, 0.10f});
        V sedge_olive = srgbToLinearV({0.26f, 0.30f, 0.16f});
        V sedge_brown = srgbToLinearV({0.34f, 0.31f, 0.17f});
        V wet_mire = srgbToLinearV({0.10f, 0.11f, 0.095f});

        float hummock = sat(shared_fold_3d * 0.56f + meso_n * 0.44f);
        float mire_mask = (1.0f - smoothstepF(0.28f, 0.58f, hummock)) * smoothstepF(0.54f, 0.82f, terrain_wetness) * up_w;
        float tussock_mask = smoothstepF(0.48f, 0.82f, hummock) * up_w;
        V tussock_col = mixV(sedge_olive, sedge_brown, smoothstepF(0.30f, 0.78f, meso_n));
        V marsh_col = mixV(bog_peat, tussock_col, tussock_mask * 0.78f);
        marsh_col = mixV(marsh_col, wet_mire, mire_mask * 0.82f);
        if (cam_dist < 65.0f && micro_lod > 0.001f) {
            marsh_col = marsh_col * mixF(1.0f, mixF(0.84f, 1.16f, h25 * 0.50f + h12 * 0.50f), 0.52f * micro_lod);
            float tussock_bump = 0.24f * micro_lod * up_w * (1.0f - mire_mask * 0.88f);
            io_wn = (io_wn + V{-mgx * tussock_bump, 0.0f, -mgz * tussock_bump}).unit();
            io_wn = mixV(io_wn, wn, mire_mask * 0.82f).unit();
        }
        io_albedo = {clamp(marsh_col.x, 0.004f, 0.95f), clamp(marsh_col.y, 0.004f, 0.95f), clamp(marsh_col.z, 0.004f, 0.95f)};
        float dry_peat_rough = mixF(0.84f, 0.92f, h25 * 0.5f + tussock_mask * 0.5f);
        float wet_mire_rough = mixF(0.24f, 0.30f, h12);
        io_rough = mixF(dry_peat_rough, wet_mire_rough, mire_mask);
        io_spec = mixF(0.24f, 0.74f, mire_mask);
        io_clearcoat = max(io_clearcoat * (1.0f - tussock_mask), mire_mask * 0.42f);
        io_clearcoat_rough = mixF(io_clearcoat_rough, 0.11f, mire_mask);
        io_ao = clamp(io_ao * mixF(1.0f, 0.86f, mire_mask * 0.45f), 0.26f, 1.0f);
    }

    if (!is_volcanic && (in_alpine_zone || alpine_snow_w > 0.01f)) {
        float alpine_zone_blend = smoothstepF(kAlpineSnowlineM - 12.0f, kAlpineSnowlineM + 14.0f, world_pos.y);
        if (alpine_zone_blend > 0.01f && alpine_snow_w < 0.98f) {
            V slate_dark = srgbToLinearV({0.22f, 0.25f, 0.30f});
            V slate_mid = srgbToLinearV({0.37f, 0.40f, 0.45f});
            V alpine_slate = mixV(slate_dark, slate_mid, sat(shared_fold_3d * 0.58f + meso_n * 0.42f));
            io_albedo = mixV(io_albedo, alpine_slate, alpine_zone_blend * (1.0f - alpine_snow_w) * 0.92f);
            io_rough = mixF(io_rough, mixF(0.68f, 0.88f, 1.0f - shared_fold_3d), alpine_zone_blend * (1.0f - alpine_snow_w) * 0.72f);
        }
        if (alpine_snow_w > 0.01f) {
            float wind_u = world_pos.x * 0.84f - world_pos.z * 0.54f;
            float wind_v = world_pos.x * 0.54f + world_pos.z * 0.84f;
            float drift_phase = wind_v * 0.52f + shared_fold_3d * 3.8f;
            float sast_macro = sinf(drift_phase) * 0.5f + 0.5f;
            float sast_ridge = sast_macro;
            float sast_slope_v = cosf(drift_phase) * 0.22f;
            float sast_slope_u = 0.0f;
            float snow_glint = 0.0f;

            if (cam_dist < 65.0f && micro_lod > 0.001f) {
                float warp_n = alpha1RotGradNoiseCpu(wind_u * 0.095f, wind_v * 0.16f, 17.3f, -41.2f);
                float dune_v = wind_v * 0.68f + (warp_n - 0.5f) * 2.8f + (meso_n - 0.5f) * 1.1f;
                float dune_raw = sinf(dune_v) * 0.5f + 0.5f;
                float dune_sculpt = sat(dune_raw * dune_raw * (1.45f - 0.45f * dune_raw));
                float ripple_v = wind_v * 2.45f + wind_u * 0.35f + warp_n * 3.4f;
                float fine_ripple = sinf(ripple_v) * 0.5f + 0.5f;
                float vox_crust = h25 * 0.58f + h12 * 0.42f;
                float near_sast = sat(dune_sculpt * 0.58f + fine_ripple * 0.24f + vox_crust * 0.18f);
                sast_ridge = mixF(sast_macro, near_sast, micro_lod);
                sast_slope_v = mixF(sast_slope_v, cosf(dune_v) * 0.46f + cosf(ripple_v) * 0.24f + mgz * 0.28f, micro_lod);
                sast_slope_u = mgx * 0.22f * micro_lod;
                if (cam_dist < 45.0f) {
                    float gl_lod = 1.0f - smoothstepF(30.0f, 45.0f, cam_dist);
                    float gl_rnd = groundHash21(floorf(world_pos.x * 8.0f) + 61.7f, floorf(world_pos.z * 8.0f) + 29.3f);
                    snow_glint = smoothstepF(0.90f, 0.99f, gl_rnd) * 0.88f * gl_lod;
                }
            }

            V snow_trough = srgbToLinearV({0.73f, 0.81f, 0.92f});
            V snow_mid = srgbToLinearV({0.87f, 0.91f, 0.96f});
            V snow_crest = srgbToLinearV({0.95f, 0.96f, 0.98f});
            V snow_col = mixV(snow_trough, snow_mid, smoothstepF(0.16f, 0.56f, sast_ridge));
            snow_col = mixV(snow_col, snow_crest, smoothstepF(0.54f, 0.90f, sast_ridge));
            snow_col = snow_col * mixV(V{0.96f, 0.98f, 1.02f}, V{1.02f, 1.01f, 0.99f}, shared_fold_3d);

            io_albedo = mixV(io_albedo, {clamp(snow_col.x, 0.01f, 0.96f), clamp(snow_col.y, 0.01f, 0.96f), clamp(snow_col.z, 0.01f, 0.96f)}, alpine_snow_w);
            V base_snow_n = io_wn;
            V wind_v_dir{0.54f, 0.0f, 0.84f};
            V wind_u_dir{0.84f, 0.0f, -0.54f};
            float sast_bump = 0.36f * alpine_snow_w * (is_sheer_cliff_riser ? 0.25f : 1.0f);
            V snow_n = (base_snow_n - (wind_v_dir * sast_slope_v + wind_u_dir * sast_slope_u) * sast_bump).unit();
            io_wn = mixV(io_wn, snow_n, alpine_snow_w).unit();
            float snow_rough = mixF(0.74f, 0.38f, smoothstepF(0.32f, 0.86f, sast_ridge));
            io_rough = mixF(io_rough, snow_rough, alpine_snow_w * 0.92f);
            io_spec = mixF(io_spec, clamp(mixF(0.48f, 0.66f, sast_ridge) + snow_glint * 0.32f, 0.44f, 0.94f), alpine_snow_w);
            io_clearcoat = mixF(io_clearcoat, smoothstepF(0.52f, 0.92f, sast_ridge) * 0.24f, alpine_snow_w);
            io_clearcoat_rough = mixF(io_clearcoat_rough, 0.18f, alpine_snow_w);
            io_ao = mixF(io_ao, mixF(0.84f, 1.0f, sast_ridge), alpine_snow_w * 0.72f);
        }
    }
}

inline void alpha1ApplyRuralTrackMicrovoxelCpu(
    V world_pos,
    int lith_id,
    float lat_01,
    float town_cobble_mix,
    float terrain_wetness,
    float global_wetness,
    float cam_dist,
    V& io_albedo,
    V& io_wn,
    float& io_rough,
    float& io_spec,
    float& io_clearcoat,
    float& io_ao
) {
    float micro_lod = 1.0f - smoothstepF(42.0f, 65.0f, cam_dist);
    float meander = (alpha1RotGradNoiseCpu(world_pos.x * 0.095f, world_pos.z * 0.095f, 4.2f, -9.1f) - 0.5f) * 0.16f
        + (alpha1RotGradNoiseCpu(world_pos.x * 0.28f, world_pos.z * 0.28f, -11.3f, 3.7f) - 0.5f) * 0.07f;
    float lat_w = clamp(lat_01 + meander * smoothstepF(0.06f, 0.32f, lat_01), 0.0f, 1.35f);

    float macro_soil = alpha1RotGradNoiseCpu(world_pos.x * 0.085f, world_pos.z * 0.085f, 17.1f, 29.4f);
    float wear_along = alpha1RotGradNoiseCpu(world_pos.x * 0.18f, world_pos.z * 0.18f, -6.1f, 13.4f);
    float damp_pocket = smoothstepF(0.44f, 0.82f, alpha1RotGradNoiseCpu(world_pos.x * 0.14f, world_pos.z * 0.14f, -14.2f, 7.8f));

    // Twin compacted wheel ruts symmetrically placed at lat_w ~ 0.38
    float rut_profile = (1.0f - smoothstepF(0.05f, 0.20f, fabsf(lat_w - 0.38f)))
        * (1.0f - smoothstepF(0.56f, 0.80f, lat_w));
    float rut_mask = sat(rut_profile * mixF(0.58f, 1.0f, wear_along));

    // Discontinuous central grassy/weedy crown strip
    float crown_patch = alpha1RotGradNoiseCpu(world_pos.x * 0.26f, world_pos.z * 0.26f, 19.7f, -8.3f) * 0.65f
        + alpha1RotGradNoiseCpu(world_pos.x * 0.78f, world_pos.z * 0.78f, -3.4f, 5.1f) * 0.35f;
    float crown_vox = groundHash21(floorf(world_pos.x * 8.0f) + 41.3f, floorf(world_pos.z * 8.0f) + 9.7f);
    float crown_grass = (1.0f - smoothstepF(0.06f, 0.24f, lat_w))
        * smoothstepF(0.36f, 0.74f, crown_patch + (crown_vox - 0.5f) * 0.20f)
        * (1.0f - town_cobble_mix);

    // Noisy feathered organic grass-soil verges replacing razor-straight road edges
    float verge_macro = alpha1RotGradNoiseCpu(world_pos.x * 0.17f, world_pos.z * 0.17f, 7.3f, 15.1f);
    float verge_meso = alpha1RotGradNoiseCpu(world_pos.x * 0.58f, world_pos.z * 0.58f, -9.4f, -4.6f);
    float verge_vox = groundHash21(floorf(world_pos.x * 8.0f) + 29.1f, floorf(world_pos.z * 8.0f) + 13.7f);
    float verge_coord = lat_01 + (verge_macro - 0.5f) * 0.32f + (verge_meso - 0.5f) * 0.18f + (verge_vox - 0.5f) * 0.12f;
    float verge_grass = smoothstepF(0.54f, 0.84f, verge_coord) * (1.0f - town_cobble_mix);
    float grass_intrude = sat(max(crown_grass * 0.82f, verge_grass));

    bool is_volc_track = (lith_id == 1);
    bool is_terra_track = (lith_id == 4);
    bool is_marsh_track = epsilon1IsMarshGroundCpu(lith_id, terrain_wetness, world_pos.y);
    float alpine_frost_w = smoothstepF(160.0f, 188.0f, world_pos.y) * (is_volc_track ? 0.0f : 1.0f);

    V dusty_gravel = srgbToLinearV({0.52f, 0.45f, 0.35f}) * mixF(0.86f, 1.14f, macro_soil);
    V packed_loam = srgbToLinearV({0.29f, 0.22f, 0.15f}) * mixF(0.88f, 1.12f, wear_along);
    V damp_earth = srgbToLinearV({0.21f, 0.16f, 0.11f});
    if (is_terra_track) {
        dusty_gravel = srgbToLinearV({0.64f, 0.41f, 0.25f}) * mixF(0.88f, 1.12f, macro_soil);
        packed_loam = srgbToLinearV({0.49f, 0.28f, 0.17f}) * mixF(0.88f, 1.12f, wear_along);
        damp_earth = srgbToLinearV({0.38f, 0.21f, 0.13f});
    } else if (is_volc_track) {
        dusty_gravel = srgbToLinearV({0.24f, 0.24f, 0.25f}) * mixF(0.86f, 1.14f, macro_soil);
        packed_loam = srgbToLinearV({0.15f, 0.15f, 0.17f}) * mixF(0.88f, 1.12f, wear_along);
        damp_earth = srgbToLinearV({0.11f, 0.11f, 0.13f});
    } else if (is_marsh_track) {
        dusty_gravel = srgbToLinearV({0.24f, 0.22f, 0.16f}) * mixF(0.86f, 1.14f, macro_soil);
        packed_loam = srgbToLinearV({0.15f, 0.13f, 0.095f}) * mixF(0.88f, 1.12f, wear_along);
        damp_earth = srgbToLinearV({0.10f, 0.10f, 0.085f});
    }
    if (alpine_frost_w > 0.01f) {
        V frost_slate_gravel = srgbToLinearV({0.36f, 0.39f, 0.44f}) * mixF(0.88f, 1.12f, macro_soil);
        V icy_rut_dirt = srgbToLinearV({0.24f, 0.27f, 0.32f}) * mixF(0.88f, 1.12f, wear_along);
        V frozen_slush = srgbToLinearV({0.42f, 0.47f, 0.54f});
        dusty_gravel = mixV(dusty_gravel, frost_slate_gravel, alpine_frost_w);
        packed_loam = mixV(packed_loam, icy_rut_dirt, alpine_frost_w);
        damp_earth = mixV(damp_earth, frozen_slush, alpine_frost_w);
    }

    V road_col = mixV(io_albedo, dusty_gravel, 0.54f + 0.30f * alpine_frost_w);
    road_col = mixV(road_col, packed_loam, rut_mask * 0.70f);
    float damp_eff = damp_pocket * (0.34f + 0.54f * rut_mask);
    road_col = mixV(road_col, damp_earth, damp_eff * 0.48f);

    float road_rough = mixF(0.93f, 0.83f, macro_soil);
    road_rough = mixF(road_rough, mixF(0.68f, 0.36f, max(alpine_frost_w, is_marsh_track ? 0.85f : 0.0f)), rut_mask * 0.78f);
    road_rough = mixF(road_rough, mixF(0.64f, 0.32f, max(alpine_frost_w, is_marsh_track ? 0.85f : 0.0f)), damp_eff * 0.58f);
    float road_spec = mixF(0.24f, mixF(0.32f, 0.58f, max(alpine_frost_w, is_marsh_track ? 0.85f : 0.0f)), sat(rut_mask * 0.65f + damp_eff * 0.45f));
    float road_ao = io_ao * mixF(1.0f, 0.83f, rut_mask * 0.78f);

    // Scattered embedded 12.5cm-25cm cobbles & pebbles with crisp micro-bump normals
    if (cam_dist < 65.0f && micro_lod > 0.001f) {
        float c25x = floorf(world_pos.x * 4.0f), c25z = floorf(world_pos.z * 4.0f);
        float f25x = (world_pos.x * 4.0f - c25x) - 0.5f;
        float f25z = (world_pos.z * 4.0f - c25z) - 0.5f;
        float j25x = groundHash21(c25x + 3.1f, c25z + 11.7f) - 0.5f;
        float j25z = groundHash21(c25x + 27.3f, c25z + 5.9f) - 0.5f;
        float dx25 = f25x - j25x * 0.42f, dz25 = f25z - j25z * 0.42f;
        float d25 = sqrtf(dx25 * dx25 + dz25 * dz25);
        float cobble_hit = (groundHash21(c25x + 61.4f, c25z - 19.2f) >= 0.66f ? 1.0f : 0.0f)
            * (1.0f - smoothstepF(0.16f, 0.36f, d25))
            * (1.0f - grass_intrude * 0.85f);

        float c12x = floorf(world_pos.x * 8.0f), c12z = floorf(world_pos.z * 8.0f);
        float f12x = (world_pos.x * 8.0f - c12x) - 0.5f;
        float f12z = (world_pos.z * 8.0f - c12z) - 0.5f;
        float j12x = groundHash21(c12x + 17.9f, c12z + 43.1f) - 0.5f;
        float j12z = groundHash21(c12x - 23.4f, c12z + 15.8f) - 0.5f;
        float dx12 = f12x - j12x * 0.45f, dz12 = f12z - j12z * 0.45f;
        float d12 = sqrtf(dx12 * dx12 + dz12 * dz12);
        float pebble_hit = (groundHash21(c12x + 83.2f, c12z + 31.7f) >= 0.54f ? 1.0f : 0.0f)
            * (1.0f - smoothstepF(0.14f, 0.34f, d12))
            * (1.0f - grass_intrude * 0.78f);

        float stone_mask = sat(max(cobble_hit, pebble_hit * 0.86f)) * micro_lod;
        if (stone_mask > 0.01f) {
            float st_hue = groundHash21(c12x + 12.7f, c12z + 73.1f);
            V st_col = (st_hue < 0.38f)
                ? srgbToLinearV({0.58f, 0.54f, 0.47f})
                : ((st_hue < 0.74f) ? srgbToLinearV({0.45f, 0.47f, 0.49f}) : srgbToLinearV({0.62f, 0.56f, 0.44f}));
            road_col = mixV(road_col, st_col, stone_mask * 0.80f);
            road_rough = mixF(road_rough, mixF(0.62f, 0.74f, st_hue), stone_mask * 0.80f);
            road_spec = mixF(road_spec, 0.35f, stone_mask * 0.65f);
            float sgx = (cobble_hit >= pebble_hit) ? dx25 : dx12;
            float sgz = (cobble_hit >= pebble_hit) ? dz25 : dz12;
            io_wn = (io_wn + V{sgx * 0.44f * stone_mask, 0.0f, sgz * 0.44f * stone_mask}).unit();
        }
        float grit_n = groundHash21(c12x + 5.1f, c12z - 37.2f);
        road_col = road_col * mixF(0.92f, 1.08f, grit_n * micro_lod);
        float rgx = groundHash21(c12x + 6.1f, c12z - 37.2f) - grit_n;
        float rgz = groundHash21(c12x + 5.1f, c12z - 36.2f) - grit_n;
        io_wn = (io_wn + V{-rgx * 0.17f * micro_lod, 0.0f, -rgz * 0.17f * micro_lod}).unit();
    }

    if (grass_intrude > 0.01f) {
        V verge_col{0.0f, 0.0f, 0.0f};
        float verge_r = mixF(0.84f, 0.95f, verge_vox);
        float verge_s = 0.24f;
        if (alpine_frost_w >= 0.95f) {
            verge_col = mixV(srgbToLinearV({0.75f, 0.82f, 0.92f}), srgbToLinearV({0.92f, 0.94f, 0.97f}), sat(verge_macro * 0.65f + verge_vox * 0.35f));
            verge_r = mixF(0.70f, 0.44f, verge_macro);
            verge_s = 0.56f;
        } else if (is_terra_track) {
            verge_col = mixV(srgbToLinearV({0.60f, 0.37f, 0.23f}), srgbToLinearV({0.72f, 0.53f, 0.35f}), verge_macro);
            verge_r = mixF(0.84f, 0.94f, verge_vox);
        } else if (is_volc_track) {
            verge_col = mixV(srgbToLinearV({0.18f, 0.18f, 0.20f}), srgbToLinearV({0.30f, 0.24f, 0.20f}), verge_macro);
            verge_r = mixF(0.78f, 0.94f, verge_vox);
        } else if (is_marsh_track) {
            verge_col = mixV(srgbToLinearV({0.16f, 0.15f, 0.11f}), srgbToLinearV({0.26f, 0.29f, 0.16f}), verge_macro);
            verge_r = mixF(0.34f, 0.88f, verge_macro);
            verge_s = mixF(0.62f, 0.26f, verge_macro);
        } else {
            V verge_turf = mixV(srgbToLinearV({0.20f, 0.36f, 0.14f}), srgbToLinearV({0.36f, 0.44f, 0.18f}), verge_macro);
            verge_turf = verge_turf * mixF(0.88f, 1.14f, verge_vox);
            if (alpine_frost_w > 0.01f) {
                V snow_verge = mixV(srgbToLinearV({0.76f, 0.83f, 0.92f}), srgbToLinearV({0.92f, 0.94f, 0.97f}), verge_macro);
                verge_col = mixV(verge_turf, snow_verge, alpine_frost_w);
                verge_r = mixF(verge_r, mixF(0.70f, 0.44f, verge_macro), alpine_frost_w);
                verge_s = mixF(verge_s, 0.56f, alpine_frost_w);
            } else {
                verge_col = verge_turf;
            }
        }
        road_col = mixV(road_col, verge_col, grass_intrude);
        road_rough = mixF(road_rough, verge_r, grass_intrude);
        road_spec = mixF(road_spec, verge_s, grass_intrude);
        road_ao = mixF(road_ao, max(io_ao, 0.90f), grass_intrude * 0.65f);
    }

    io_albedo = road_col;
    float dry_gate = 1.0f - smoothstepF(0.28f, 0.75f, max(terrain_wetness, global_wetness));
    io_rough = mixF(io_rough, road_rough, dry_gate * 0.88f + 0.12f);
    io_spec = mixF(io_spec, min(road_spec, 0.36f), dry_gate);
    io_clearcoat = mixF(io_clearcoat, min(io_clearcoat, 0.08f), dry_gate);
    io_ao = clamp(road_ao, 0.24f, 1.0f);
}

inline void alpha1UnifySteepHillsideStrataCpu(
    V world_pos,
    V wn,
    int pri_layer,
    int sec_layer,
    float sec_blend,
    int lith_id,
    float macro_slope,
    float terrain_wetness,
    float global_wetness,
    bool is_v2_attribs,
    float cam_dist,
    float shared_fold_3d,
    bool is_v1_alpine_snow_s,
    float gentle_riser_w,
    float& out_steep_w,
    float& out_steep_riser_w,
    V& io_albedo,
    V& io_wn,
    float& io_rough,
    float& io_spec,
    float& io_clearcoat,
    float& io_ao
) {
    out_steep_w = 0.0f;
    out_steep_riser_w = 0.0f;
    if (wn.y < -0.001f) return;
    bool is_nat_kit = (pri_layer <= 5 || pri_layer == seed_worldgen_tuning::kGroundRiserKitRootLoam);
    if (!is_nat_kit) return;

    bool is_riser_face_early = (wn.y < seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold);
    bool is_soft_nat_kit = (pri_layer == 0 || pri_layer == 1 || pri_layer == 4 || pri_layer == 5);
    // Continuous rock fraction across V1/V2 pri/sec triangle boundaries (unified < 0.50 cutoff, zero 0.45..0.55 seam)
    float rock_frac = 0.0f;
    if (pri_layer == 2 || pri_layer == 3) {
        rock_frac = (sec_layer == 2 || sec_layer == 3) ? 1.0f : sat(1.0f - sec_blend);
    } else if (sec_layer == 2 || sec_layer == 3) {
        rock_frac = sat(sec_blend);
    }
    (void)is_v2_attribs;
    // Strip mesher's >= 0.88 (V1) / 1.0 (V2) vertical-step slope sentinel ONLY on gentle soft/snow risers
    // (rock_frac < 0.50 on soft-soil kits or V1 alpine snowpack); sheer rock/scree cliffs retain full strata!
    bool ignore_slope_sentinel = is_riser_face_early && ((is_soft_nat_kit && rock_frac < 0.50f) || is_v1_alpine_snow_s);
    float eff_slope = (ignore_slope_sentinel && macro_slope >= 0.875f) ? 0.0f : sat(macro_slope);
    // Preserve gentle-slope contour-dash suppression & wet coastal mudflat silt on micro-step risers
    if (is_riser_face_early && (gentle_riser_w >= 0.99f || (lith_id != 1 && world_pos.y <= 5.5f && terrain_wetness >= 0.55f))) return;
    if (rock_frac <= 0.06f && eff_slope <= 0.24f) return;

    // 1:1 with GLSL < 65m shader ALU LOD gate: reuse shared_fold_3d beyond 65m; refine strictly inside < 65m
    float micro_lod = 1.0f - smoothstepF(42.0f, 65.0f, cam_dist);
    float fold_3d = shared_fold_3d;
    float fine_3d = fold_3d;
    float ridge_3d = fold_3d;
    if (cam_dist < 65.0f && micro_lod > 0.001f) {
        fine_3d = mixF(fold_3d, groundNoise(world_pos.x * 0.115f - world_pos.y * 0.042f - 7.3f,
                                            world_pos.z * 0.115f + world_pos.y * 0.037f + 18.9f), micro_lod);
        ridge_3d = mixF(fold_3d, groundNoise(world_pos.x * 0.055f - world_pos.y * 0.032f + 31.2f,
                                             world_pos.z * 0.055f + world_pos.y * 0.029f - 14.8f), micro_lod);
    }
    float n3 = fold_3d * 0.65f + fine_3d * 0.35f;

    float rock_kit_w = smoothstepF(0.18f, 0.58f, rock_frac + (n3 - 0.5f) * 0.22f);
    float slope_rock_w = smoothstepF(0.36f, 0.56f, eff_slope + (n3 - 0.5f) * 0.22f);
    float riser_strata_damp = is_riser_face_early ? (1.0f - gentle_riser_w) : 1.0f;
    float steep_w = sat(max(rock_kit_w, slope_rock_w) * riser_strata_damp);
    if (steep_w <= 0.01f) return;
    out_steep_w = steep_w;

    float strata_dip = 0.024f * world_pos.x + 0.016f * world_pos.z + (fold_3d - 0.5f) * 4.8f + (fine_3d - 0.5f) * 1.35f;
    float strata_coord = (world_pos.y - strata_dip) * 0.36f;
    float bed_idx = floorf(strata_coord);
    float bed_phase = strata_coord - bed_idx;
    float band_mix = sat(0.28f + 0.44f * fold_3d + 0.24f * sinf(strata_coord * 1.15f + fold_3d * 2.4f));
    if (cam_dist < 65.0f && micro_lod > 0.001f) {
        float bed_tone = groundHash21(bed_idx * 1.37f, floorf(fold_3d * 6.0f) + float(lith_id) * 5.3f);
        float macro_bed = groundNoise(strata_coord * 0.35f + 3.1f, fold_3d * 4.2f - 9.4f);
        band_mix = mixF(band_mix, sat(bed_tone * 0.42f + macro_bed * 0.58f), micro_lod);
    }

    V rock_dark = srgbToLinearV({0.34f, 0.36f, 0.39f});
    V rock_mid  = srgbToLinearV({0.47f, 0.48f, 0.48f});
    V rock_warm = srgbToLinearV({0.51f, 0.48f, 0.42f});
    if (lith_id == 1) {
        rock_dark = srgbToLinearV({0.22f, 0.22f, 0.24f});
        rock_mid  = srgbToLinearV({0.32f, 0.31f, 0.32f});
        rock_warm = srgbToLinearV({0.41f, 0.34f, 0.27f});
    } else if (lith_id == 4) {
        rock_dark = srgbToLinearV({0.48f, 0.32f, 0.22f});
        rock_mid  = srgbToLinearV({0.62f, 0.46f, 0.32f});
        rock_warm = srgbToLinearV({0.68f, 0.56f, 0.40f});
    } else if (lith_id == 2 || lith_id == 3) {
        rock_dark = srgbToLinearV({0.30f, 0.33f, 0.38f});
        rock_mid  = srgbToLinearV({0.44f, 0.47f, 0.51f});
        rock_warm = srgbToLinearV({0.49f, 0.50f, 0.48f});
    } else if (lith_id == 6) {
        rock_dark = srgbToLinearV({0.42f, 0.42f, 0.39f});
        rock_mid  = srgbToLinearV({0.56f, 0.55f, 0.50f});
        rock_warm = srgbToLinearV({0.60f, 0.56f, 0.46f});
    }

    V strata_col = mixV(rock_dark, rock_mid, smoothstepF(0.18f, 0.72f, band_mix));
    strata_col = mixV(strata_col, rock_warm, smoothstepF(0.52f, 0.88f, fine_3d * 0.65f + (1.0f - band_mix) * 0.35f) * 0.48f);
    float cliff_strata_gate = (lith_id == 1) ? smoothstepF(0.52f, 0.72f, eff_slope) : smoothstepF(0.28f, 0.46f, eff_slope);
    float bed_crease = smoothstepF(0.84f, 0.96f, bed_phase) * (1.0f - smoothstepF(0.96f, 1.0f, bed_phase)) * cliff_strata_gate;
    strata_col = strata_col * mixF(1.0f, 0.86f, bed_crease * 0.65f);

    // 1:1 with GLSL alpine_snowline_m = 178.0 (zero spotted golf-ball snow blotches or 0.25m dimples!)
    constexpr float kAlpineSnowlineM = 178.0f;
    float snow_band = (lith_id == 1) ? 0.0f : smoothstepF(kAlpineSnowlineM - 3.0f, kAlpineSnowlineM + 24.0f, world_pos.y + (fold_3d - 0.5f) * 8.0f);
    float lichen_mask = smoothstepF(0.62f, 0.86f, fold_3d * 0.58f + fine_3d * 0.42f) * (1.0f - snow_band) * (1.0f - smoothstepF(0.62f, 0.86f, eff_slope));
    if (lichen_mask > 0.01f && lith_id != 1 && lith_id != 4) {
        V rock_moss = srgbToLinearV({0.32f, 0.39f, 0.25f});
        strata_col = mixV(strata_col, rock_moss, lichen_mask * 0.28f);
    }
    if (snow_band > 0.01f) {
        V snow_dust = srgbToLinearV({0.84f, 0.87f, 0.92f});
        float shelf_frost = (1.0f - smoothstepF(0.18f, 0.58f, bed_phase)) * (0.45f + 0.55f * smoothstepF(0.30f, 0.80f, fold_3d));
        float frost_cap = is_riser_face_early ? 0.14f : 0.28f;
        strata_col = mixV(strata_col, snow_dust, snow_band * shelf_frost * frost_cap);
    }

    // Smooth continuous horizontal strata + triplanar crag micro-relief (ZERO 0.25m discrete block-hash dimples!)
    float bed_slope_n = (bed_phase - 0.5f) * 0.14f * cliff_strata_gate;
    V crag_n{
        (fine_3d - 0.5f) * 0.20f + (ridge_3d - 0.5f) * 0.12f + bed_slope_n * 0.55f,
        (bed_phase - 0.5f) * 0.12f * cliff_strata_gate,
        (fold_3d - 0.5f) * 0.20f - (ridge_3d - 0.5f) * 0.10f + bed_slope_n * 0.45f
    };
    if (cam_dist < 65.0f && micro_lod > 0.001f) {
        float horiz_u = (fabsf(wn.x) >= fabsf(wn.z)) ? world_pos.z : world_pos.x;
        float crag_m = groundNoise(horiz_u * 0.42f + world_pos.y * 0.18f + 19.4f,
                                   world_pos.y * 0.85f - horiz_u * 0.12f - 11.7f);
        float crag_f = groundNoise(world_pos.x * 0.58f + world_pos.y * 0.46f - 13.1f,
                                   world_pos.z * 0.58f - world_pos.y * 0.39f + 27.3f);
        strata_col = strata_col * mixF(1.0f, mixF(0.92f, 1.08f, crag_m * 0.62f + crag_f * 0.38f), 0.70f * micro_lod);
        crag_n = crag_n + V{
            (crag_f - 0.5f) * 0.14f * micro_lod,
            (crag_m - 0.5f) * 0.16f * micro_lod,
            (crag_m - crag_f) * 0.12f * micro_lod
        };
    }

    bool is_riser_face = (wn.y < seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold);
    float blend_str = steep_w * 0.98f;
    io_albedo = mixV(io_albedo, strata_col, blend_str);

    // Preserve grounded vertical/steep rock face normals with subtle geological strata relief
    // (NEVER flatten sheer rock cliffs straight up to y=0.990!)
    if (is_riser_face) {
        V slope_facet_n = (V{wn.x * 0.88f, max(wn.y, 0.0f) * 0.50f + 0.32f, wn.z * 0.88f} + crag_n * 0.85f).unit();
        io_wn = mixV(io_wn, slope_facet_n, steep_w * 0.88f).unit();
        io_ao = mixF(io_ao, clamp(io_ao * mixF(0.86f, 1.0f, band_mix), 0.58f, 1.0f), steep_w * 0.45f);
        out_steep_riser_w = steep_w;
    } else {
        V ledge_n = (wn + crag_n * 0.72f).unit();
        io_wn = mixV(io_wn, ledge_n, steep_w * 0.82f).unit();
        io_ao = mixF(io_ao, clamp(io_ao * mixF(0.88f, 1.0f, band_mix), 0.62f, 1.0f), steep_w * 0.40f);
    }
    float dry_gate = 1.0f - smoothstepF(0.28f, 0.75f, max(terrain_wetness, global_wetness));
    io_rough = mixF(io_rough, mixF(0.74f, 0.93f, 1.0f - band_mix), steep_w * dry_gate * 0.82f);
    io_spec = mixF(io_spec, min(io_spec, 0.34f), steep_w * dry_gate);
    io_clearcoat *= (1.0f - steep_w * dry_gate * 0.92f);
}

// Evaluates unified V2 24-layer surface material matching `seed_surface_array.gdshaderinc`
void evaluateSurfaceArrayV2(
    const TexPack& pack,
    const Config& cfg,
    const WaterTriGrid& water_grid,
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
    SurfaceEval& out,
    V2 tag_uv = V2{0.0f, 0.0f},
    float macro_slope = 0.0f,
    int lith_id = 0,
    bool is_capital_tag_uv = false,
    bool is_v2_attribs = false,
    float soil_depth = 0.5f,
    float w_special_sem = 0.0f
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

    // Guard against degenerate road_sd == (0,0) (e.g. terrain CUSTOM2 wetness misdecoded as ZONE_CARRIAGEWAY)
    bool road_uv_valid = (road_sd.dot(road_sd) > 1e-6f) || (drsd_dx.len() + drsd_dy.len() > 1e-6f);

    bool use_world_plaza = cfg.plaza_use_world_center || (road_sd.dot(road_sd) <= 1e-6f);
    V2 plaza_rel = use_world_plaza ? V2{world_pos.x - cfg.plaza_center_xz.x, world_pos.z - cfg.plaza_center_xz.y} : road_sd;
    V2 plaza_dp_dx = use_world_plaza ? V2{dp_dx.x, dp_dx.z} : drsd_dx;
    V2 plaza_dp_dy = use_world_plaza ? V2{dp_dy.x, dp_dy.z} : drsd_dy;

    V road_t, road_b;
    computeTangentBasis(dp_dx, dp_dy, ddx_road, ddy_road, wn, V{1.0f, 0.0f, 0.0f}, road_t, road_b);

    int max_layer = max(0, int(pack.layer_count) - 1);
    int pri_layer = clamp(pri_layer_in, 0, max_layer);
    int sec_layer = clamp(sec_layer_in, 0, max_layer);
    if (pri_layer <= 5 && !road_uv_valid && isRoadAlignedZone(zone_id)) {
        zone_id = ZONE_NATURAL;
    }
    bool use_road_aligned = isRoadAlignedZone(zone_id) && road_uv_valid && !(pri_layer <= 5 && !road_uv_valid);
    float raw_blend = sat(col4_lin.w * cfg.blend_strength);
    bool do_secondary = (raw_blend > 0.005f) && (sec_layer != pri_layer);

    V pri_alb{0.5f, 0.5f, 0.5f}, pri_wn = wn;
    V4 pri_ormh{1.0f, 0.68f, 0.5f, 0.5f};

    if (zone_id == ZONE_PLAZA) {
        samplePlazaLayer(pack, cfg, plaza_rel, plaza_dp_dx, plaza_dp_dy, wn, pri_layer, lod_fade, pri_alb, pri_wn, pri_ormh);
    } else if (use_road_aligned) {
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
        } else if (use_road_aligned) {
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
    float out_step_smooth_w = 0.0f;
    float out_steep_hill_riser_w = 0.0f;
    float out_steep_rock_w = 0.0f;

    // Stepped micro-voxel vertical riser handling on natural terrain steps (`wn.y < kGroundVerticalRiserNormalYThreshold`):
    // Guard cave ceilings & downward overhangs (wn.y < -0.001f) while draping gentle & moderate soft natural slopes
    // (meadow, duff, soil, sand) seamlessly and unifying steep rocky hillsides across BOTH treads and risers!
    bool is_natural_riser_kit = (pri_layer <= 5 || pri_layer == seed_worldgen_tuning::kGroundRiserKitRootLoam);
    bool is_step_riser = (zone_id == ZONE_NATURAL && is_natural_riser_kit
        && wn.y >= -0.001f && wn.y < seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold);
    bool is_volc_r = (lith_id == 1);
    bool is_marsh_r = epsilon1IsMarshSurfaceCpu(pri_layer, lith_id, terrain_wetness, world_pos.y);
    bool is_v1_alpine_snow_r = (!is_volc_r && world_pos.y >= 152.0f && w_special_sem > 0.18f && soil_depth > 0.08f);
    bool is_alpine_r = (!is_volc_r && (world_pos.y >= 166.0f || is_v1_alpine_snow_r));
    bool is_soft_natural_riser = (pri_layer == 0 || pri_layer == 1 || pri_layer == 4 || pri_layer == 5);
    float riser_rock_frac = 0.0f;
    if (pri_layer == 2 || pri_layer == 3) {
        riser_rock_frac = (sec_layer == 2 || sec_layer == 3) ? 1.0f : sat(1.0f - eff_blend);
    } else if (sec_layer == 2 || sec_layer == 3) {
        riser_rock_frac = sat(eff_blend);
    }
    // Strip the mesher's >= 0.88 (V1) / 1.0 (V2) vertical step-riser slope sentinel on genuine soft/snow
    // 1m step risers (including gentle alpine snow meadows & gentle volcanic plains with rock_frac < 0.50
    // or V1 alpine snowpack) while strictly preserving sheer rock/scree cliffs (rock_frac >= 0.50 / rock kits)!
    bool ignore_riser_slope_sentinel = is_step_riser && ((is_soft_natural_riser && riser_rock_frac < 0.50f) || is_v1_alpine_snow_r);
    float eff_macro_slope = (ignore_riser_slope_sentinel && macro_slope >= 0.875f) ? 0.0f : sat(macro_slope);
    // Single shared macro fold tap matching GLSL 1:1 (fine detail strictly gated inside cam_dist < 65m)
    float shared_fold_3d = (zone_id == ZONE_NATURAL && is_natural_riser_kit)
        ? groundNoise(world_pos.x * 0.028f + world_pos.y * 0.019f + 13.7f,
                      world_pos.z * 0.028f - world_pos.y * 0.015f - 21.4f)
        : 0.5f;
    float riser_micro_lod = 1.0f - smoothstepF(42.0f, 65.0f, cam_dist);
    float riser_n3 = shared_fold_3d;
    float wet_bank_cut = (world_pos.y <= 5.5f) ? smoothstepF(0.55f, 0.85f, terrain_wetness) : 0.0f;
    float dry_hill_gate = 1.0f - wet_bank_cut;
    float slope_lo = is_volc_r ? 0.24f : (is_alpine_r ? 0.22f : 0.24f);
    float slope_hi = is_volc_r ? 0.36f : (is_alpine_r ? 0.34f : 0.38f);
    float max_eff_slope = is_volc_r ? 0.42f : (is_alpine_r ? 0.40f : 0.56f);
    bool can_gentle_riser = is_step_riser && is_natural_riser_kit
        && (eff_macro_slope < max_eff_slope) && (dry_hill_gate > 0.01f);
    if (can_gentle_riser && cam_dist < 65.0f && riser_micro_lod > 0.001f) {
        float riser_fine_3d = groundNoise(world_pos.x * 0.115f - world_pos.y * 0.042f - 7.3f,
                                          world_pos.z * 0.115f + world_pos.y * 0.037f + 18.9f);
        riser_n3 = mixF(shared_fold_3d, shared_fold_3d * 0.65f + riser_fine_3d * 0.35f, riser_micro_lod);
    }
    // 1:1 with GLSL alpha1_suppress_gentle_slope_contour_dashes:
    // Soft kits drape across gentle/moderate slopes; ALL natural non-masonry kits (including volcanic basalt/scoria/ash,
    // terracotta sandstone, snow/frost, scree, rock, steppe loam) suppress parallel micro-step slash-bars on gentle slopes
    // while strictly preserving sheer stratified rock cliffs!
    float gentle_all_nat_gate = 1.0f - smoothstepF(slope_lo, slope_hi, eff_macro_slope);
    float soft_gentle_gate = 0.0f;
    if (is_soft_natural_riser && riser_rock_frac < 0.50f) {
        float riser_rock_clear = 1.0f - smoothstepF(0.28f, 0.68f, riser_rock_frac + (riser_n3 - 0.5f) * 0.20f);
        float slope_gate = 1.0f - smoothstepF(0.38f, 0.60f, eff_macro_slope + (riser_n3 - 0.5f) * 0.22f);
        soft_gentle_gate = slope_gate * riser_rock_clear;
    }
    float gentle_w = can_gentle_riser ? sat(max(soft_gentle_gate, gentle_all_nat_gate) * dry_hill_gate) : 0.0f;
    if (gentle_w > 0.01f) {
        out_step_smooth_w = gentle_w;
        V up_n = (V{wn.x * 0.06f, 0.998f, wn.z * 0.06f}).unit();
        V draped_alb = albedo;
        V draped_wn = up_n;
        V4 draped_ormh = comb_ormh;
        float draped_rough = rough_out;
        float draped_spec = specular;
        float draped_cc = clearcoat;
        float draped_ao = comb_ormh.x;
        if (is_alpine_r) {
            draped_alb = mixV(srgbToLinearV({0.75f, 0.82f, 0.92f}), srgbToLinearV({0.92f, 0.94f, 0.97f}), shared_fold_3d);
        } else {
            sampleNaturalLayer(pack, cfg, world_pos, up_n, inv_tile, pri_layer, lod_fade,
                               ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, draped_alb, draped_wn, draped_ormh);
            draped_alb = draped_alb * lin_tint;
            if (pri_layer <= 5) {
                alpha1ApplyStochasticGroundCraftCpu(
                    world_pos, up_n, pri_layer, sec_layer, eff_blend, lith_id,
                    terrain_wetness, cfg.wetness_global, cam_dist,
                    draped_alb, draped_wn, draped_rough, draped_spec, draped_cc, draped_ao
                );
            }
        }
        albedo = mixV(albedo, draped_alb, gentle_w * 0.98f);
        V gentle_bevel_n = mixV(wn, up_n, 0.98f).unit();
        final_wn = mixV(final_wn, gentle_bevel_n, gentle_w * 0.98f).unit();
        if (is_volc_r) {
            rough_out = mixF(rough_out, mixF(0.76f, 0.94f, shared_fold_3d), gentle_w * 0.86f);
            specular = mixF(specular, min(draped_spec, 0.30f), gentle_w);
            clearcoat *= (1.0f - gentle_w * 0.92f);
        } else {
            rough_out = mixF(rough_out, mixF(draped_rough, 0.89f, 0.45f), gentle_w);
            specular = mixF(specular, min(draped_spec, 0.24f), gentle_w);
            clearcoat = mixF(clearcoat, draped_cc, gentle_w);
        }
        float target_ao = max(comb_ormh.x, max(draped_ao, mixF(0.86f, 0.98f, gentle_w)));
        comb_ormh.x = mixF(comb_ormh.x, target_ao, smoothstepF(0.0f, 0.25f, gentle_w));
    } else if (is_step_riser && !(!is_volc_r && wet_bank_cut > 0.01f)) {
        // Steep rocky face fallback: smooth continuous horizontal layered strata with grounded side-lit rock normal
        // (ZERO 0.25m discrete block-hash spots or upward-flattened treads!)
        float horiz_c = (fabsf(wn.x) >= fabsf(wn.z)) ? world_pos.z : world_pos.x;
        float rh_v = groundNoise(horiz_c * 0.42f + 17.3f, world_pos.y * 0.78f - 23.7f);
        float strata_band = sinf((world_pos.y - shared_fold_3d * 2.2f) * 1.15f) * 0.5f + 0.5f;

        V dark_rock    = srgbToLinearV({0.36f, 0.37f, 0.39f});
        V mid_rock     = srgbToLinearV({0.48f, 0.48f, 0.46f});
        V warm_strata  = srgbToLinearV({0.52f, 0.48f, 0.41f});
        V riser_col = mixV(dark_rock, mid_rock, smoothstepF(0.20f, 0.78f, strata_band * 0.62f + shared_fold_3d * 0.38f));
        riser_col = mixV(riser_col, warm_strata, smoothstepF(0.55f, 0.88f, shared_fold_3d) * 0.36f);
        riser_col = riser_col * mixF(0.94f, 1.06f, rh_v);

        float strata_mix = (pri_layer == seed_worldgen_tuning::kGroundRiserKitRootLoam || pri_layer == seed_worldgen_tuning::kGroundRiserKitBedrockStrata) ? 0.52f : 0.68f;
        albedo = mixV(albedo, riser_col, strata_mix);
        rough_out = mixF(rough_out, mixF(0.88f, 0.78f, strata_band), 0.72f);
        V horiz_t = (fabsf(wn.x) >= fabsf(wn.z)) ? V{0.0f, 0.0f, 1.0f} : V{1.0f, 0.0f, 0.0f};
        float clod_nx = (rh_v - 0.5f) * 0.14f;
        final_wn = (wn * 0.86f + V{0.0f, 0.34f, 0.0f} + horiz_t * clod_nx).unit();
        comb_ormh.x = max(comb_ormh.x, 0.72f);
    }

    // Wet intertidal coastal mudflats (world_pos.y <= 5.5, wetness >= 0.55): match GLSL 1:1 by
    // blending dark damp coastal silt / wet slate-sand with a gentle skyward-beveled riser normal.
    if (is_step_riser && !is_volc_r && wet_bank_cut > 0.01f) {
        V wet_silt_dark = is_marsh_r
            ? srgbToLinearV({0.11f, 0.11f, 0.095f})
            : srgbToLinearV({0.14f, 0.14f, 0.13f});
        V wet_silt_mid = is_marsh_r
            ? srgbToLinearV({0.18f, 0.17f, 0.12f})
            : srgbToLinearV({0.22f, 0.21f, 0.19f});
        V wet_slate_sand = srgbToLinearV({0.20f, 0.20f, 0.19f});
        V wet_silt_col = mixV(wet_silt_dark, wet_silt_mid, smoothstepF(0.22f, 0.78f, shared_fold_3d));
        wet_silt_col = mixV(wet_silt_col, wet_slate_sand, smoothstepF(0.55f, 0.88f, 1.0f - shared_fold_3d) * 0.35f);

        float wet_silt_blend = wet_bank_cut * 0.92f;
        albedo = mixV(albedo, wet_silt_col, wet_silt_blend);
        V wet_bevel_n = mixV(wn, (V{wn.x * 0.18f, 0.984f, wn.z * 0.18f}).unit(), 0.88f).unit();
        final_wn = mixV(final_wn, wet_bevel_n, wet_silt_blend).unit();
        rough_out = mixF(rough_out, mixF(0.32f, 0.54f, shared_fold_3d), wet_silt_blend);
        specular = mixF(specular, mixF(0.46f, 0.62f, wet_bank_cut), wet_silt_blend);
        clearcoat = max(clearcoat, wet_bank_cut * 0.22f);
        comb_ormh.x = mixF(comb_ormh.x, max(comb_ormh.x, 0.90f), smoothstepF(0.0f, 0.25f, wet_bank_cut));
        out_step_smooth_w = max(out_step_smooth_w, wet_silt_blend);
    }

    // ORCH-ALPHA-1: Rural dirt/gravel track micro-voxel craft OR stochastic natural biome breakup + steep rock strata unification
    // Only interpret tag_uv.x == 7 as rural mat_id when is_capital_tag_uv is explicitly true (V1 Capital meshes),
    // preventing false cart ruts on V2 natural terrain meshes whose planar uv.x happens to cross [6.5, 7.5].
    int tag_mat_id = is_capital_tag_uv ? int(floorf(tag_uv.x + 0.5f)) : 0;
    bool is_rural_track = (wn.y >= 0.45f) && (
        pri_layer == 20 || pri_layer == 21 || pri_layer == 22
        || sec_layer == 20 || sec_layer == 21 || sec_layer == 22
        || zone_id == ZONE_TRAIL || zone_id == ZONE_SHOULDER
        || (is_capital_tag_uv && tag_mat_id == 7 && (pri_layer <= 5 || sec_layer <= 5))
    );
    if (is_rural_track) {
        float half_w_cpu = (zone_id == ZONE_TRAIL) ? 1.45f : ((grade_id >= 3) ? 2.40f : 3.20f);
        bool has_graded_road_uv = (is_capital_tag_uv && tag_mat_id == 7)
            || (tag_uv.x >= 6.5f && tag_uv.x <= 7.5f && tag_uv.y >= 0.10f && tag_uv.y <= 0.42f);
        float rural_lat_01 = road_uv_valid
            ? clamp(fabsf(road_sd.y) / half_w_cpu, 0.0f, 1.25f)
            : (has_graded_road_uv
                ? clamp((0.38f - sat(tag_uv.y)) / 0.24f, 0.0f, 1.25f)
                : clamp(fabsf(tag_uv.x * 2.0f - 1.0f), 0.0f, 1.25f));
        float town_cob_mix = (sec_layer >= 6 && sec_layer <= 15) ? sat(col4_lin.w) : 0.0f;
        alpha1ApplyRuralTrackMicrovoxelCpu(
            world_pos, lith_id, rural_lat_01, town_cob_mix, terrain_wetness, cfg.wetness_global, cam_dist,
            albedo, final_wn, rough_out, specular, clearcoat, comb_ormh.x
        );
    } else {
        if (zone_id == ZONE_NATURAL && is_natural_riser_kit) {
            if (pri_layer <= 5 && !is_step_riser) {
                alpha1ApplyStochasticGroundCraftCpu(
                    world_pos, wn, pri_layer, sec_layer, eff_blend, lith_id,
                    terrain_wetness, cfg.wetness_global, cam_dist,
                    albedo, final_wn, rough_out, specular, clearcoat, comb_ormh.x
                );
            }
            alpha1UnifySteepHillsideStrataCpu(
                world_pos, wn, pri_layer, sec_layer, eff_blend, lith_id, macro_slope,
                terrain_wetness, cfg.wetness_global, is_v2_attribs, cam_dist, shared_fold_3d, is_v1_alpine_snow_r, out_step_smooth_w,
                out_steep_rock_w, out_steep_hill_riser_w,
                albedo, final_wn, rough_out, specular, clearcoat, comb_ormh.x
            );
        }
        float eps_fold = (zone_id == ZONE_NATURAL && is_natural_riser_kit)
            ? shared_fold_3d
            : groundNoise(world_pos.x * 0.028f + world_pos.y * 0.019f + 13.7f,
                          world_pos.z * 0.028f - world_pos.y * 0.015f - 21.4f);
        epsilon1ApplyMultibiomeGroundAndSnowCpu(
            world_pos, wn, pri_layer, sec_layer, eff_blend, lith_id,
            macro_slope, soil_depth, w_special_sem, terrain_wetness, cfg.wetness_global,
            (zone_id == ZONE_NATURAL), cam_dist, eps_fold,
            albedo, final_wn, rough_out, specular, clearcoat, clearcoat_rough, comb_ormh.x
        );
    }

    // Organic Multi-Zone Riverbank & Shoreline Stratification on Natural Terrain
    // Transitions seamlessly across gentle 8-18 deg terraced banks:
    //   0..0.68m above water: Wet & dry Voronoi river pebbles + warm sand pockets
    //   0.52..1.28m above water: Mossy stepped riverbank loam & root-earth transition
    //   > 1.15m above water: Lush crisp stepped micro-voxel green meadow terraces!
    if (zone_id == ZONE_NATURAL && is_natural_riser_kit && snow_w < 0.75f) {
        float local_water_y = 0.0f, water_hdist = 1e9f;
        bool near_water = water_grid.queryLocalWaterY(world_pos, 18.0f, local_water_y, water_hdist);
        // Only treat terrain_wetness as shoreline when actually near sea-level (y <= 3.2m);
        // upland biome moisture (c0.y in meadow/forest hills) MUST NOT stamp river pebbles onto dry hills.
        bool wet_hint = (!near_water && world_pos.y <= 3.2f && world_pos.y >= -6.5f && terrain_wetness > 0.35f);
        if (near_water || wet_hint) {
            float near_water_fade = near_water
                ? (1.0f - smoothstepF(7.5f, 18.0f, water_hdist))
                : smoothstepF(0.35f, 0.72f, terrain_wetness);
            float h_above = near_water ? (world_pos.y - local_water_y) : world_pos.y;
            if (near_water_fade > 0.005f && h_above <= 3.6f && h_above >= -6.5f) {
                // Quantize bank transition edge gently onto 25cm voxel clods so grass overhangs loam crisply
                float bx_q = (floorf(world_pos.x * 4.0f) + 0.5f) * 0.25f;
                float bz_q = (floorf(world_pos.z * 4.0f) + 0.5f) * 0.25f;
                float bank_n1 = groundFbm2(bx_q * 0.14f + 3.1f, bz_q * 0.14f - 5.7f);
                float bank_n2 = groundNoise(bx_q * 0.56f - 8.3f, bz_q * 0.56f + 2.4f);
                float bank_vox_jit = (groundHash21(floorf(world_pos.x * 4.0f), floorf(world_pos.z * 4.0f)) - 0.5f) * 0.22f;
                float bank_warp = (bank_n1 - 0.5f) * 0.42f + (bank_n2 - 0.5f) * 0.18f + bank_vox_jit;
                float h_org = h_above + bank_warp;

                // On vertical risers (`is_step_riser`), keep upper bank earth/strata visible rather than forcing dark cobbles up the entire hill
                float slope_steep = is_step_riser ? 0.0f : (1.0f - smoothstepF(0.62f, 0.93f, wn.y));
                float loam_band = max(
                    (1.0f - smoothstepF(0.55f, 1.32f, h_org)),
                    slope_steep * (1.0f - smoothstepF(0.90f, 1.85f, h_org)) * 0.85f
                ) * near_water_fade;

                float pebble_band = sat(max(
                    1.0f - smoothstepF(0.18f, 0.72f, h_org),
                    max(
                        slope_steep * (1.0f - smoothstepF(0.35f, 0.92f, h_org)) * 0.70f,
                        smoothstepF(0.58f, 0.92f, terrain_wetness) * 0.65f * (1.0f - smoothstepF(0.45f, 0.95f, h_org))
                    )
                )) * near_water_fade;
                if (is_step_riser) {
                    // Lower waterline step risers show damp river cobble strata; suppress warm orange loam on wet intertidal mudflats!
                    pebble_band *= (1.0f - smoothstepF(0.35f, 0.78f, h_above));
                    loam_band *= (1.0f - smoothstepF(0.75f, 1.35f, h_above)) * 0.45f;
                    if (!is_volc_r && wet_bank_cut > 0.01f) {
                        loam_band *= (1.0f - wet_bank_cut * 0.92f);
                    }
                }

                V ty_s = V{1.0f, 0.0f, 0.0f} - wn * wn.x;
                ty_s = (ty_s.len2() > 1e-6f) ? ty_s.unit() : V{1.0f, 0.0f, 0.0f};
                V by_s = V{0.0f, 0.0f, 1.0f} - wn * wn.z;
                by_s = (by_s.len2() > 1e-6f) ? by_s.unit() : V{0.0f, 0.0f, 1.0f};

                // Zone 2 & 3: On Mistfen Marsh ground (lith_id == 5, wet >= 0.72, y <= 18m), suppress warm bank loam
                // and grey Voronoi river cobblestones completely — blend dark glistening wet peat/silt/mud instead!
                float pebble_dome_out = 0.5f;
                if (is_marsh_r) {
                    float marsh_mud_w = sat(1.0f - smoothstepF(0.18f, 0.85f, h_org)) * near_water_fade;
                    if (marsh_mud_w > 0.008f) {
                        V marsh_mud_dark = srgbToLinearV({0.09f, 0.095f, 0.08f});
                        V marsh_mud_peat = srgbToLinearV({0.15f, 0.14f, 0.10f});
                        V marsh_mud_col = mixV(marsh_mud_dark, marsh_mud_peat, smoothstepF(0.20f, 0.80f, bank_n1))
                            * (0.90f + 0.20f * bank_n2);
                        albedo = mixV(albedo, marsh_mud_col, marsh_mud_w * 0.72f);
                        rough_out = mixF(rough_out, mixF(0.42f, 0.28f, bank_n2), marsh_mud_w * 0.82f);
                        specular = mixF(specular, max(specular, 0.56f), marsh_mud_w * 0.70f);
                        clearcoat = max(clearcoat, marsh_mud_w * 0.30f);
                        clearcoat_rough = mixF(clearcoat_rough, 0.12f, marsh_mud_w);
                    }
                } else {
                    // Zone 2: Upper Bank Lip & Mossy Loam Transition (Kit 1 soil + warm bank loam + mossy turf edge)
                    if (loam_band > 0.008f) {
                        V soil_alb, soil_wn;
                        V4 soil_ormh;
                        sampleNaturalLayer(pack, cfg, world_pos, wn, inv_tile, 1, lod_fade,
                                           ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, soil_alb, soil_wn, soil_ormh);
                        V warm_loam = srgbToLinearV({0.46f, 0.37f, 0.26f});
                        V moss_root = srgbToLinearV({0.25f, 0.40f, 0.16f});
                        float moss_lip = smoothstepF(0.45f, 1.15f, h_org) * smoothstepF(0.26f, 0.72f, bank_n1);
                        V bank_earth = mixV(mixV(soil_alb, warm_loam, 0.46f), moss_root, moss_lip * 0.56f);
                        bank_earth = bank_earth * (0.88f + 0.24f * bank_n2);
                        albedo = mixV(albedo, bank_earth, loam_band * 0.76f);
                        final_wn = mixV(final_wn, soil_wn, loam_band * 0.65f).unit();
                        rough_out = mixF(rough_out, clamp(soil_ormh.y, 0.74f, 0.92f), loam_band * 0.72f);
                        comb_ormh.x = mixF(comb_ormh.x, max(soil_ormh.x, 0.80f), loam_band * 0.55f);
                    }

                    // Zone 3: Lower Bank Pebble & Sand/Silt Apron + Submerged Riverbed (Kit 2 scree + Kit 5 sand + Kit 3 cobble + Voronoi pebbles)
                    if (pebble_band > 0.008f) {
                        V scree_alb, scree_wn;
                        V4 scree_ormh;
                        sampleNaturalLayer(pack, cfg, world_pos, wn, inv_tile, 2, lod_fade,
                                           ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, scree_alb, scree_wn, scree_ormh);
                        V sand_alb, sand_wn;
                        V4 sand_ormh;
                        sampleNaturalLayer(pack, cfg, world_pos, wn, inv_tile, 5, lod_fade,
                                           ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, sand_alb, sand_wn, sand_ormh);
                        V cob_alb, cob_wn;
                        V4 cob_ormh;
                        sampleNaturalLayer(pack, cfg, world_pos, wn, inv_tile, 3, lod_fade,
                                           ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy, cob_alb, cob_wn, cob_ormh);

                        // Procedural multi-scale Voronoi river pebbles & cobbles with crisp 3D relief even in full direct sunlight
                        float fine_p_dome = 0.5f, fine_p_id = 0.5f;
                        V2 fine_p_grad{0.0f, 0.0f};
                        pebbleVoronoi(world_pos.x * 2.85f + 1.7f, world_pos.z * 2.85f - 2.9f, fine_p_dome, fine_p_id, fine_p_grad);

                        float cob_p_dome = 0.5f, cob_p_id = 0.5f;
                        V2 cob_p_grad{0.0f, 0.0f};
                        pebbleVoronoi(world_pos.x * 1.18f - 4.3f, world_pos.z * 1.18f + 6.1f, cob_p_dome, cob_p_id, cob_p_grad);

                        float cobble_mix = smoothstepF(0.28f, 0.76f, bank_n1) * (0.45f + 0.55f * (1.0f - smoothstepF(-0.3f, 0.65f, h_org)));
                        float p_dome = mixF(fine_p_dome, cob_p_dome, cobble_mix * 0.58f);
                        float p_id = mixF(fine_p_id, cob_p_id, cobble_mix * 0.58f);
                        V2 p_grad = fine_p_grad * (1.0f - cobble_mix * 0.42f) + cob_p_grad * (cobble_mix * 0.68f);
                        pebble_dome_out = p_dome;

                        // Distinct natural river-stone mineral variety (warm sandstone, slate, granite, quartz)
                        // + damp sand/silt crevices so cobbles read crisp & warm without clipping dark!
                        V peb_dark  = srgbToLinearV({0.26f, 0.28f, 0.30f});
                        V peb_slate = srgbToLinearV({0.36f, 0.39f, 0.41f});
                        V peb_warm  = srgbToLinearV({0.52f, 0.46f, 0.36f});
                        V peb_pale  = srgbToLinearV({0.64f, 0.60f, 0.52f});
                        V peb_col = (p_id < 0.32f)
                            ? mixV(peb_dark, peb_slate, p_id / 0.32f)
                            : ((p_id < 0.70f)
                                ? mixV(peb_slate, peb_warm, (p_id - 0.32f) / 0.38f)
                                : mixV(peb_warm, peb_pale, (p_id - 0.70f) / 0.30f));

                        float shoal_sand = smoothstepF(0.84f, 0.98f, wn.y) * smoothstepF(0.28f, 0.74f, bank_n2);
                        V base_gravel = mixV(mixV(scree_alb, cob_alb, cobble_mix * 0.52f), sand_alb * V{0.84f, 0.80f, 0.74f}, shoal_sand * 0.52f);
                        V silt_crevice = srgbToLinearV({0.22f, 0.20f, 0.16f});
                        V stone_face = mixV(base_gravel, peb_col, 0.74f) * (0.86f + 0.28f * p_dome);
                        V pebble_albedo = mixV(silt_crevice, stone_face, smoothstepF(0.14f, 0.54f, p_dome));

                        albedo = mixV(albedo, pebble_albedo, pebble_band * 0.92f);
                        V base_peb_wn = mixV(scree_wn, sand_wn, shoal_sand * 0.40f).unit();
                        float peb_n_gain = (0.40f + 0.20f * cobble_mix) * (0.28f + 0.72f * lod_fade);
                        V peb_wn = (base_peb_wn + ty_s * (-p_grad.x * peb_n_gain) + by_s * (-p_grad.y * peb_n_gain)).unit();
                        final_wn = mixV(final_wn, peb_wn, pebble_band * 0.86f).unit();
                        rough_out = mixF(rough_out, mixF(0.86f, 0.58f, p_dome), pebble_band * 0.86f);
                        comb_ormh.x = mixF(comb_ormh.x, mixF(0.68f, 1.0f, p_dome), pebble_band * 0.70f);
                    }
                }

                // Zone 4: Capillary Wet-Bank Collar (-0.25m .. +0.38m above waterline, organically perturbed,
                // plus full wet darkening below waterline) — unmistakably crisp on BOTH sunlit & shadowed banks!
                float cap_h = 0.36f + (bank_n2 - 0.5f) * 0.16f + (bank_n1 - 0.5f) * 0.08f;
                float capillary_w = (h_above <= 0.04f)
                    ? near_water_fade
                    : (1.0f - smoothstepF(0.04f, max(0.14f, cap_h), h_above)) * near_water_fade;
                float shore_wet = sat(capillary_w * (1.0f - snow_w * 0.90f));
                if (shore_wet > 0.005f) {
                    if (is_marsh_r) {
                        // Dark glistening wet peat/mud rim (roughness ~0.28..0.38, never crushed pure black)
                        float wet_floor = is_step_riser ? 0.78f : 0.74f;
                        albedo = albedo * mixF(1.0f, wet_floor, shore_wet);
                        float wet_r = mixF(0.38f, 0.28f, bank_n2);
                        rough_out = mixF(rough_out, min(rough_out, wet_r), shore_wet * 0.85f);
                        specular = mixF(specular, max(specular, 0.62f), shore_wet * 0.80f);
                        clearcoat = max(clearcoat, shore_wet * 0.36f);
                        clearcoat_rough = mixF(clearcoat_rough, 0.12f, shore_wet);
                    } else {
                        // Rich porous wet river-stone darkening (gentler on vertical risers so shadowed banks never crush black!)
                        float wet_floor = is_step_riser ? 0.68f : mixF(0.56f, 0.48f, 1.0f - pebble_dome_out);
                        float wet_dark = mixF(1.0f, wet_floor, shore_wet);
                        albedo = albedo * wet_dark;
                        float wet_r = mixF(0.25f, 0.15f, pebble_dome_out);
                        rough_out = mixF(rough_out, wet_r, shore_wet * 0.94f);
                        specular = mixF(specular, 0.84f, shore_wet * 0.92f);
                        clearcoat = max(clearcoat, shore_wet * 0.48f);
                        clearcoat_rough = mixF(clearcoat_rough, 0.09f, shore_wet);
                    }
                }
            }
        }
    }

    if (eff_damp > 0.005f) {
        float crevice_w = sat(0.45f + (1.0f - comb_ormh.w) * 0.35f + (1.0f - comb_ormh.x) * 0.25f);
        float damp_darken = mixF(1.0f, 0.70f, eff_damp * crevice_w);
        albedo = albedo * mixF(damp_darken, 1.0f, metallic * 0.70f);
        float damp_rough = clamp(mixF(rough_out, min(wet_rough_target, 0.30f), eff_damp * 0.88f), 0.18f, 0.85f);
        rough_out = mixF(damp_rough, rough_out, metallic * 0.65f);
        specular = mixF(specular, max(specular, 0.78f), eff_damp * 0.72f * (1.0f - metallic * 0.5f));
        clearcoat = max(clearcoat, smoothstepF(0.45f, 0.92f, eff_damp) * 0.42f * (1.0f - metallic * 0.65f));
        clearcoat_rough = mixF(clearcoat_rough, 0.08f, eff_damp * 0.5f);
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
    out.roughness = clamp(rough_out, 0.05f, 0.96f);
    out.metallic = sat(metallic);
    out.specular = clamp(specular, 0.0f, 0.96f);
    out.ao = clamp(comb_ormh.x, 0.24f, 1.0f);
    out.ao_light_affect = 0.22f;
    out.clearcoat = sat(clearcoat);
    out.clearcoat_rough = clamp(clearcoat_rough, 0.04f, 1.0f);
    out.kit_id = dom_layer;
    out.step_smooth_w = out_step_smooth_w;
    out.steep_hill_riser_w = out_steep_hill_riser_w;
    out.steep_rock_w = out_steep_rock_w;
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

// ============================================================================
// Distant Horizon 7-Family Geological & Multi-Biome PBR Evaluator
// Locked 1:1 with `godot/shaders/seed_distant_relief.gdshader`
// ============================================================================
inline float distantHash21(float px, float py) {
    float hx = floorf(px) * 0.1031f;
    float hy = floorf(py) * 0.1030f;
    float hz = floorf(px) * 0.0973f;
    hx = hx - floorf(hx);
    hy = hy - floorf(hy);
    hz = hz - floorf(hz);
    float d = hx * (hy + 33.33f) + hy * (hz + 33.33f) + hz * (hx + 33.33f);
    hx += d;
    hy += d;
    hz += d;
    float v = (hx + hy) * hz;
    return v - floorf(v);
}

inline float distantField(float px, float py) {
    float ix = floorf(px), iy = floorf(py);
    float fx = px - ix, fy = py - iy;
    float ux = fx * fx * (3.0f - 2.0f * fx);
    float uy = fy * fy * (3.0f - 2.0f * fy);
    float a = distantHash21(ix, iy);
    float b = distantHash21(ix + 1.0f, iy);
    float c = distantHash21(ix, iy + 1.0f);
    float d = distantHash21(ix + 1.0f, iy + 1.0f);
    return mixF(mixF(a, b, ux), mixF(c, d, ux), uy);
}

inline float distantLithWeight(float lith_f, float target_id) {
    return 1.0f - smoothstepF(0.18f, 0.62f, fabsf(lith_f - target_id));
}

inline void evaluateDistantHorizonPbr(
    const Config& cfg,
    V world_pos,
    V dp_dx,
    V dp_dy,
    V geom_n,
    V4 col4_lin,
    V4 c0,
    V4 c1,
    SurfaceEval& out
) {
    V raw_srgb = linearToSrgbV({sat(col4_lin.x), sat(col4_lin.y), sat(col4_lin.z)});
    if (raw_srgb.x + raw_srgb.y + raw_srgb.z < 0.005f) {
        raw_srgb = {0.36f, 0.42f, 0.34f};
    }
    V soil_lin = srgbToLinearV(raw_srgb);

    float sem_sum = c1.x + c1.y + c1.z + c1.w + c0.x + c0.y + c0.z + c0.w;
    float has_sem = (sem_sum >= 0.01f) ? 1.0f : 0.0f;
    float lith_f = clamp(c0.x * 7.0f, 0.0f, 7.0f);
    float vert_wet = sat(c0.y);

    float w_limestone = distantLithWeight(lith_f, 0.0f) * has_sem;
    float w_basalt    = distantLithWeight(lith_f, 1.0f) * has_sem;
    float w_granite   = distantLithWeight(lith_f, 2.0f) * has_sem;
    float w_shale     = distantLithWeight(lith_f, 3.0f) * has_sem;
    float w_sandstone = distantLithWeight(lith_f, 4.0f) * has_sem;
    float w_alluvium  = distantLithWeight(lith_f, 5.0f) * has_sem;
    float w_scree     = distantLithWeight(lith_f, 6.0f) * has_sem;
    float w_coastal   = distantLithWeight(lith_f, 7.0f) * has_sem;

    // Guard against linear barycentric interpolation of discrete CUSTOM0.x lithology enum
    // sweeping through lith_id=1 (Basalt) or lith_id=4 (Sandstone) on flat vegetated plains
    // straddling Limestone (0) <-> Alluvium (5) Voronoi geology cell borders!
    if (has_sem >= 0.5f) {
        float sem_veg_raw = sat(c1.x + c1.z);
        float plain_veg_guard = smoothstepF(0.50f, 0.78f, sem_veg_raw)
            * smoothstepF(0.76f, 0.92f, geom_n.y)
            * (1.0f - smoothstepF(115.0f, 175.0f, world_pos.y));
        float green_plain = smoothstepF(0.035f, 0.11f, raw_srgb.y - raw_srgb.z)
            * (1.0f - smoothstepF(0.06f, 0.14f, raw_srgb.x - raw_srgb.y));
        float enum_interp_mask = plain_veg_guard * green_plain;
        w_alluvium += (w_basalt + w_sandstone * 0.85f) * enum_interp_mask;
        w_basalt *= (1.0f - enum_interp_mask);
        w_sandstone *= (1.0f - enum_interp_mask * 0.85f);
    }

    if (has_sem < 0.5f) {
        float luma = raw_srgb.x * 0.299f + raw_srgb.y * 0.587f + raw_srgb.z * 0.114f;
        float warm_rg = raw_srgb.x - raw_srgb.z;
        float cool_bg = raw_srgb.z - raw_srgb.x;
        float green_ex = raw_srgb.y - max(raw_srgb.x, raw_srgb.z);
        w_basalt = (1.0f - smoothstepF(0.24f, 0.38f, luma)) * (1.0f - smoothstepF(0.01f, 0.08f, green_ex));
        w_sandstone = smoothstepF(0.11f, 0.24f, warm_rg) * smoothstepF(0.32f, 0.55f, raw_srgb.x);
        w_limestone = smoothstepF(0.47f, 0.62f, luma) * (1.0f - smoothstepF(0.05f, 0.15f, fabsf(warm_rg))) * (1.0f - smoothstepF(0.01f, 0.07f, green_ex));
        w_coastal = (1.0f - smoothstepF(4.0f, 42.0f, world_pos.y)) * (1.0f - smoothstepF(0.45f, 0.78f, geom_n.y));
        w_granite = sat(smoothstepF(0.01f, 0.10f, cool_bg) + smoothstepF(160.0f, 320.0f, world_pos.y) * (1.0f - w_basalt));
        w_alluvium = smoothstepF(0.01f, 0.09f, green_ex);
    }
    float lith_sum = max(w_limestone + w_basalt + w_granite + w_shale + w_sandstone + w_alluvium + w_scree + w_coastal, 0.001f);
    w_limestone /= lith_sum; w_basalt /= lith_sum; w_granite /= lith_sum; w_shale /= lith_sum;
    w_sandstone /= lith_sum; w_alluvium /= lith_sum; w_scree /= lith_sum; w_coastal /= lith_sum;

    float px_foot = max(dp_dx.len(), dp_dy.len());
    float detail = 1.0f - smoothstepF(1.7f, 7.5f, px_foot);

    float green_ex_raw = raw_srgb.y - max(raw_srgb.x, raw_srgb.z);
    float green_cue = smoothstepF(0.002f, 0.095f, green_ex_raw);
    float warm_rb = raw_srgb.x - raw_srgb.z;
    float road_cue = smoothstepF(0.055f, 0.145f, raw_srgb.x - raw_srgb.y)
        * smoothstepF(0.065f, 0.18f, warm_rb)
        * smoothstepF(0.36f, 0.52f, raw_srgb.x)
        * smoothstepF(0.72f, 0.90f, geom_n.y)
        * (1.0f - smoothstepF(190.0f, 255.0f, world_pos.y))
        * (1.0f - w_sandstone * 0.75f)
        * (1.0f - w_basalt * 0.75f);
    float warm_steppe_cue = smoothstepF(0.03f, 0.14f, warm_rb)
        * smoothstepF(0.02f, 0.12f, raw_srgb.y - raw_srgb.z)
        * (1.0f - smoothstepF(0.035f, 0.11f, green_ex_raw));
    float deep_wood_cue = smoothstepF(0.02f, 0.11f, green_ex_raw)
        * (1.0f - smoothstepF(0.24f, 0.40f, raw_srgb.y));

    float steep_strata = (1.0f - smoothstepF(0.42f, 0.78f, geom_n.y)) * smoothstepF(2.0f, 18.0f, world_pos.y);
    float bed_thick_m = clamp(
        3.0f * (w_basalt * 1.12f + w_sandstone * 0.78f + w_limestone * 0.90f + w_shale * 0.72f
            + w_coastal * 0.86f + (w_granite + w_scree + w_alluvium) * 1.22f),
        2.0f, 4.0f
    );
    float tilt_strength = mixF(0.36f, 1.0f, w_basalt + w_shale + w_coastal * 0.8f + w_granite * 0.6f);
    float strata_aa = 1.0f - smoothstepF(0.24f, 0.82f, px_foot / bed_thick_m);
    float sem_veg = sat(c1.x + c1.z * 0.85f);
    float non_rock_veg_cue = smoothstepF(0.035f, 0.125f, raw_srgb.y - raw_srgb.z)
        * (1.0f - smoothstepF(0.055f, 0.135f, raw_srgb.x - raw_srgb.y));
    float veg_weight = mixF(green_cue, min(sem_veg, non_rock_veg_cue), has_sem);

    struct ReliefSample {
        float basin, spur, gully, fine, biome_tapestry, grove_macro, stand_mid, crown_dapple;
        float canopy_density, wood_mask, bed_phase, band_id_tone, strata_riser, strata_step_height, relief;
    };

    auto evalReliefAt = [&](V wp) -> ReliefSample {
        ReliefSample rs;
        float rx = 0.80f * wp.x - 0.60f * wp.z;
        float rz = 0.60f * wp.x + 0.80f * wp.z;
        float qx = rx + wp.y * 0.30f;
        float qz = rz - wp.y * 0.20f;
        rs.basin = distantField(qx / 178.0f, qz / 178.0f);
        float fold_x = qx + 42.0f * (rs.basin - 0.5f);
        float fold_z = qz - 28.0f * (rs.basin - 0.5f);
        rs.spur = 1.0f - fabsf(2.0f * distantField(fold_x / 37.0f, fold_z / 68.0f) - 1.0f);
        rs.gully = distantField(fold_x / 13.0f + 4.2f * rs.spur, fold_z / 24.0f + 4.2f * rs.spur);
        rs.fine = distantField((qx + rs.gully * 4.0f) / 5.0f, (qz + rs.spur * 4.0f) / 5.0f);

        rs.biome_tapestry = distantField(wp.x / 290.0f + 17.3f, wp.z / 290.0f - 23.1f);
        rs.grove_macro = distantField(fold_x / 74.0f + 3.7f, fold_z / 74.0f - 9.1f);
        rs.stand_mid = distantField(fold_x / 24.0f - 5.2f, fold_z / 24.0f + 11.4f);
        rs.crown_dapple = distantField((wp.x + rs.gully * 3.5f) / 8.5f, (wp.z + rs.spur * 3.5f) / 8.5f);
        float canopy_signal = rs.biome_tapestry * 0.36f + rs.grove_macro * 0.34f + rs.stand_mid * 0.20f + rs.crown_dapple * 0.10f
            + deep_wood_cue * 0.26f - warm_steppe_cue * 0.18f;
        rs.canopy_density = smoothstepF(0.24f, 0.60f, canopy_signal);

        float strata_suppress = (1.0f - w_basalt * 0.90f) * (0.35f + 0.65f * rs.spur);
        float fold_warp = (rs.basin - 0.5f) * 6.4f + (rs.spur - 0.5f) * 2.2f;
        float dip_y = (0.022f * wp.x + 0.015f * wp.z) * tilt_strength + fold_warp;
        float strata_coord = (wp.y - dip_y) / bed_thick_m;
        float bed_idx = floorf(strata_coord);
        rs.bed_phase = strata_coord - bed_idx;
        float bed_hash = distantHash21(bed_idx, floorf(rs.basin * 5.0f) + w_basalt * 11.0f + w_sandstone * 23.0f);
        float macro_bed_hash = distantHash21(floorf(strata_coord * 0.25f), floorf(rs.basin * 3.0f) + 7.0f);
        rs.band_id_tone = mixF(macro_bed_hash, bed_hash, 0.35f + 0.65f * strata_aa);
        float bed_riser = smoothstepF(0.62f, 0.86f, rs.bed_phase) * (1.0f - smoothstepF(0.94f, 1.0f, rs.bed_phase));
        rs.strata_riser = bed_riser * strata_aa * steep_strata * strata_suppress;
        rs.strata_step_height = (smoothstepF(0.58f, 0.88f, rs.bed_phase) * 0.85f + 0.15f * bed_hash) * strata_aa * strata_suppress;

        float treeline_m = 218.0f + 38.0f * (rs.basin - 0.5f) - w_basalt * 68.0f;
        float piedmont_band = smoothstepF(3.5f, 16.0f, wp.y)
            * (1.0f - smoothstepF(treeline_m - 52.0f, treeline_m + 14.0f, wp.y))
            * smoothstepF(0.46f, 0.78f, geom_n.y);
        rs.wood_mask = sat(veg_weight * piedmont_band * (1.0f - w_basalt * 0.78f) * (1.0f - road_cue * 0.95f));
        float canopy_relief = rs.wood_mask * rs.canopy_density * (2.85f * rs.crown_dapple + 1.55f * rs.stand_mid);
        rs.relief = 6.8f * rs.spur * rs.spur
            + 2.05f * rs.gully
            + 0.45f * detail * rs.fine
            + 0.10f * rs.strata_step_height * steep_strata * 0.94f
            + canopy_relief;
        return rs;
    };

    ReliefSample rs = evalReliefAt(world_pos);

    // Analytic tangent-plane gradient of relief field (clean, zero 2x2 quad artifacts)
    V t_ref = (fabsf(geom_n.y) < 0.95f) ? V{0.0f, 1.0f, 0.0f} : V{1.0f, 0.0f, 0.0f};
    V T = (t_ref - geom_n * t_ref.dot(geom_n)).unit();
    V B = geom_n.cross(T).unit();
    float eps = clamp(px_foot * 0.55f, 0.45f, 7.5f);
    float r_tp = evalReliefAt(world_pos + T * eps).relief;
    float r_tn = evalReliefAt(world_pos - T * eps).relief;
    float r_bp = evalReliefAt(world_pos + B * eps).relief;
    float r_bn = evalReliefAt(world_pos - B * eps).relief;
    float gr_t = (r_tp - r_tn) / (2.0f * eps);
    float gr_b = (r_bp - r_bn) / (2.0f * eps);
    V grad = T * gr_t + B * gr_b;
    float g_len = grad.len();
    if (g_len * 1.55f > 1.0f) grad = grad * (1.0f / (g_len * 1.55f));
    float normal_gain = max(0.20f + 0.80f * steep_strata, rs.wood_mask * rs.canopy_density * 0.72f);
    V n = (geom_n - grad * (0.68f * normal_gain)).unit();

    // 7-family geological rock palettes (linear space, 1:1 with seed_distant_relief.gdshader)
    V basalt_dark{0.022f, 0.024f, 0.030f};
    V basalt_mid{0.064f, 0.068f, 0.078f};
    V scoria_rust{0.195f, 0.056f, 0.024f};
    V ash_pale{0.195f, 0.152f, 0.114f};
    float scoria_chute = smoothstepF(0.42f, 0.78f, 0.48f * rs.grove_macro + 0.34f * rs.gully + 0.18f * rs.basin)
        * smoothstepF(55.0f, 210.0f, world_pos.y);
    float ash_apron = (1.0f - smoothstepF(115.0f, 235.0f, world_pos.y))
        * (0.42f + 0.58f * rs.gully)
        * (0.48f + 0.52f * (1.0f - steep_strata));
    V volcanic_rock = mixV(basalt_dark, basalt_mid, sat(rs.spur * 0.74f + rs.fine * 0.26f));
    volcanic_rock = mixV(volcanic_rock, scoria_rust, scoria_chute * 0.66f);
    volcanic_rock = mixV(volcanic_rock, ash_pale, ash_apron * 0.30f);

    V sandstone_rock = mixV(V{0.265f, 0.105f, 0.052f}, V{0.365f, 0.212f, 0.104f}, smoothstepF(0.18f, 0.62f, rs.band_id_tone));
    sandstone_rock = mixV(sandstone_rock, V{0.435f, 0.328f, 0.205f}, smoothstepF(0.64f, 0.90f, rs.band_id_tone));

    V karst_pale = mixV(V{0.295f, 0.285f, 0.252f}, V{0.455f, 0.438f, 0.392f}, sat(rs.band_id_tone * 0.45f + rs.spur * 0.55f));
    V limestone_rock = mixV(karst_pale, V{0.465f, 0.405f, 0.285f}, smoothstepF(0.32f, 0.78f, vert_wet) * 0.55f);

    V glacial_rock = mixV(V{0.088f, 0.110f, 0.152f}, V{0.225f, 0.258f, 0.312f}, sat(rs.spur * 0.68f + rs.band_id_tone * 0.32f));
    V shale_rock = mixV(V{0.088f, 0.098f, 0.118f}, V{0.185f, 0.198f, 0.222f}, sat(rs.spur * 0.55f + rs.band_id_tone * 0.45f));
    V scree_rock = mixV(V{0.145f, 0.132f, 0.118f}, V{0.258f, 0.238f, 0.208f}, sat(rs.gully * 0.6f + rs.fine * 0.4f));

    float splash_zone = 1.0f - smoothstepF(1.5f, 9.5f, world_pos.y);
    V coastal_rock = mixV(V{0.165f, 0.162f, 0.148f}, V{0.285f, 0.272f, 0.240f}, sat(rs.spur * 0.5f + rs.band_id_tone * 0.5f));
    coastal_rock = mixV(coastal_rock, V{0.068f, 0.072f, 0.078f}, splash_zone * 0.65f);

    V lith_rock = volcanic_rock * w_basalt
        + sandstone_rock * w_sandstone
        + limestone_rock * w_limestone
        + glacial_rock * w_granite
        + shale_rock * w_shale
        + scree_rock * (w_scree + w_alluvium * 0.5f)
        + coastal_rock * (w_coastal + w_alluvium * 0.5f);

    float strata_suppress_c = (1.0f - w_basalt * 0.90f) * (0.35f + 0.65f * rs.spur);
    float strata_shade = mixF(1.0f, 0.94f, rs.strata_riser * 0.94f);
    float strata_ledge_hi = smoothstepF(0.12f, 0.45f, rs.bed_phase) * (1.0f - smoothstepF(0.55f, 0.72f, rs.bed_phase))
        * strata_aa * steep_strata * strata_suppress_c;
    lith_rock = lith_rock * (strata_shade * (1.0f + 0.04f * strata_ledge_hi * 0.94f));

    // Rich multi-biome conifer/broadleaf woodland canopies + sunlit meadows + golden steppe glades
    float elev_conifer = smoothstepF(48.0f, 142.0f, world_pos.y + (rs.basin - 0.5f) * 42.0f);
    V conifer_deep{0.009f, 0.032f, 0.017f};
    V conifer_mid{0.016f, 0.058f, 0.022f};
    V broadleaf_emerald{0.024f, 0.082f, 0.018f};
    V broadleaf_sun{0.056f, 0.122f, 0.024f};
    V meadow_lush{0.092f, 0.148f, 0.034f};
    V meadow_golden{0.205f, 0.172f, 0.048f};

    V broadleaf_col = mixV(broadleaf_emerald, broadleaf_sun, smoothstepF(0.42f, 0.85f, rs.crown_dapple));
    V canopy_col = mixV(
        mixV(broadleaf_col, conifer_mid, elev_conifer),
        conifer_deep,
        sat(0.26f + 0.56f * (1.0f - rs.crown_dapple) + 0.22f * elev_conifer)
    );
    float steppe_mix = sat(warm_steppe_cue * 0.80f + smoothstepF(0.52f, 0.84f, 1.0f - rs.biome_tapestry) * 0.48f);
    V clearing_col = mixV(meadow_lush, meadow_golden, steppe_mix) * (0.82f + 0.30f * rs.stand_mid);
    V piedmont_col = mixV(clearing_col, canopy_col * (0.76f + 0.38f * rs.crown_dapple), rs.canopy_density);
    piedmont_col = mixV(piedmont_col, soil_lin * mixF(0.74f, 1.16f, rs.crown_dapple), 0.18f);

    float ridge_outcrop = smoothstepF(0.58f, 0.84f, rs.spur)
        * smoothstepF(0.08f, 0.30f, 1.0f - geom_n.y)
        * smoothstepF(24.0f, 82.0f, world_pos.y)
        * (1.0f - road_cue);

    float rock_blend = sat(
        steep_strata * 0.88f
        + ridge_outcrop * 0.62f
        + smoothstepF(145.0f, 245.0f, world_pos.y) * 0.52f
        + w_basalt * 0.56f
        + w_sandstone * 0.38f
    );
    V surface = mixV(soil_lin, lith_rock, rock_blend);
    surface = mixV(surface, piedmont_col, rs.wood_mask * (1.0f - ridge_outcrop * 0.68f) * 0.90f);

    if (road_cue > 0.01f) {
        V road_col = mixV(V{0.24f, 0.18f, 0.105f}, V{0.35f, 0.27f, 0.165f}, 0.45f + 0.55f * rs.fine);
        surface = mixV(surface, mixV(soil_lin, road_col, 0.55f), road_cue * 0.85f);
    }

    float beach_mask = (1.0f - smoothstepF(0.6f, 4.2f, world_pos.y)) * smoothstepF(0.62f, 0.88f, geom_n.y);
    V beach_col = mixV(V{0.22f, 0.19f, 0.13f}, V{0.36f, 0.31f, 0.22f}, rs.gully);
    surface = mixV(surface, beach_col, beach_mask * 0.65f);

    // Aspect- and lithology-aware snowdrifts (volcanic basalt peaks resist ALL snow whitewash!)
    float exposure = max(0.0f, n.dot(cfg.sun_dir)) * smoothstepF(0.0f, 0.42f, cfg.sun_dir.y);
    float volcanic_snow_resist = w_basalt * 650.0f + w_sandstone * 95.0f;
    float line = 260.0f + volcanic_snow_resist + 72.0f * steep_strata + 24.0f * exposure
        + 48.0f * (rs.basin - 0.5f) + 30.0f * (rs.gully - 0.5f) - 18.0f * rs.spur;
    float snow_from_alt = smoothstepF(line - 24.0f, line + 62.0f, world_pos.y);
    float vert_snow_in = max(col4_lin.w, (world_pos.y >= 230.0f) ? c1.w : 0.0f);
    float vert_snow = sat(vert_snow_in) * (1.0f - w_basalt * 0.99f) * (1.0f - w_sandstone * 0.75f);
    float snow = sat(max(vert_snow * 0.72f, snow_from_alt)
        * smoothstepF(0.36f, 0.78f, n.y + (rs.gully - 0.5f) * 0.20f)
        * (1.0f - w_basalt * 0.99f));

    float crag_tonal = 0.84f + 0.16f * rs.gully + 0.14f * rs.spur + 0.08f * (rs.fine - 0.5f) * detail;
    surface = surface * crag_tonal;

    V snow_albedo = mixV(V{0.62f, 0.71f, 0.82f}, V{0.76f, 0.81f, 0.86f}, sat(0.45f + 0.55f * exposure));
    V final_albedo = mixV(surface, snow_albedo, snow);

    float total_wet = sat(max(cfg.rain_intensity, max(vert_wet * 0.65f, splash_zone * 0.85f))) * (1.0f - snow);
    final_albedo = final_albedo * mixF(1.0f, 0.74f, total_wet);

    float crag_crevice = (1.0f - rs.spur) * (1.0f - rs.gully);
    float canopy_crevice = rs.wood_mask * rs.canopy_density * (1.0f - rs.crown_dapple) * 0.45f;
    float strata_crevice = rs.strata_riser * 0.42f;
    float final_ao = clamp(1.0f - (crag_crevice * (0.16f + 0.28f * steep_strata) + canopy_crevice + strata_crevice), 0.44f, 1.0f);
    float base_rough = mixF(0.88f, 0.94f, rs.wood_mask);
    base_rough = mixF(base_rough, 0.62f, snow);

    out.albedo = {clamp(final_albedo.x, 0.012f, 0.94f), clamp(final_albedo.y, 0.012f, 0.94f), clamp(final_albedo.z, 0.012f, 0.94f)};
    out.world_normal = n;
    out.roughness = clamp(mixF(base_rough, 0.36f, total_wet), 0.30f, 0.96f);
    out.metallic = 0.0f;
    out.specular = clamp(mixF(mixF(0.32f, 0.24f, rs.wood_mask), 0.54f, max(snow, total_wet)), 0.20f, 0.62f);
    out.ao = final_ao;
    out.ao_light_affect = 0.22f;
    out.clearcoat = 0.0f;
    out.clearcoat_rough = 0.16f;
    out.kit_id = -1;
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
    int x0 = max(0, int(ceilf(min({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    int x1 = min(ShadowCascade::size - 1, int(floorf(max({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    if (x1 < x0) return;
    int y0 = max(0, int(ceilf(min({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    int y1 = min(ShadowCascade::size - 1, int(floorf(max({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    if (y1 < y0) return;
    V l = a[1] - a[0], m = a[2] - a[0];
    float det = l.x * m.y - l.y * m.x;
    if (fabsf(det) < 1e-6f) return;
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
            int cell_idx = row + x;
            float& cell = shadow.depth[cell_idx];
            if (z > cell) {
                cell = z;
                shadow.is_terrain[cell_idx] = (tri.category == 2) ? 1u : 0u;
            }
        }
    }
}

struct ProjectedVisTri {
    DrawTri dt;
    int x0 = 0, x1 = -1, y0 = 0, y1 = -1;
};

inline void projectClippedVisTri(const Config& cfg, const V5Triangle& tri, vector<ProjectedVisTri>& out) {
    V a[3];
    for (int k = 0; k < 3; k++) {
        V p{tri.v[k].p[0], tri.v[k].p[1], tri.v[k].p[2]};
        V q = p - cfg.eye;
        float r = 1.0f / max(cfg.nearZ, q.dot(cfg.fwd));
        a[k] = {cfg.W * 0.5f + cfg.focal * r * q.dot(cfg.rightV), cfg.H * 0.5f - cfg.focal * r * q.dot(cfg.up), r};
    }
    int x0 = max(0, int(ceilf(min({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    int x1 = min(cfg.W - 1, int(floorf(max({a[0].x, a[1].x, a[2].x}) - 0.5f)));
    if (x1 < x0) return;
    int y0 = max(0, int(ceilf(min({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    int y1 = min(cfg.H - 1, int(floorf(max({a[0].y, a[1].y, a[2].y}) - 0.5f)));
    if (y1 < y0) return;
    V l = a[1] - a[0], m = a[2] - a[0];
    float det = l.x * m.y - l.y * m.x;
    if (fabsf(det) < 1e-6f) return;
    out.push_back({{tri, {a[0], a[1], a[2]}, l.x, l.y, m.x, m.y, 1.0f / det}, x0, x1, y0, y1});
}

void clipAndProjectV5Triangle(const Config& cfg, const V5Triangle& tri, vector<ProjectedVisTri>& out) {
    if (tri.category == 8) return;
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
        projectClippedVisTri(cfg, sub, out);
    }
}

void rasterProjectedBand(
    const Config& cfg,
    const vector<ProjectedVisTri>& chunk_tris,
    int band_y0,
    int band_y1,
    vector<VisPixel>& vis,
    vector<VisPixel>& water_vis,
    vector<uint8_t>& band_used
) {
    const uint32_t count = uint32_t(chunk_tris.size());
    for (uint32_t local_idx = 0; local_idx < count; local_idx++) {
        const ProjectedVisTri& pt = chunk_tris[local_idx];
        if (pt.y1 < band_y0 || pt.y0 >= band_y1) continue;
        int ys = max(pt.y0, band_y0);
        int ye = min(pt.y1, band_y1 - 1);
        const DrawTri& dt = pt.dt;
        const V* a = dt.a;
        float inv_det = dt.inv_det;
        bool is_horizon = (dt.tri.category == 3);
        bool is_water = (dt.tri.category == 1);
        vector<VisPixel>& target_vis = is_water ? water_vis : vis;
        V p0{dt.tri.v[0].p[0], dt.tri.v[0].p[1], dt.tri.v[0].p[2]};
        V p1{dt.tri.v[1].p[0], dt.tri.v[1].p[1], dt.tri.v[1].p[2]};
        V p2{dt.tri.v[2].p[0], dt.tri.v[2].p[1], dt.tri.v[2].p[2]};
        uint32_t tagged_idx = 0x80000000u | local_idx;
        bool wrote_any = false;

        for (int y = ys; y <= ye; y++) {
            float dy = y + 0.5f - a[0].y;
            int row = y * cfg.W;
            for (int x = pt.x0; x <= pt.x1; x++) {
                float dx = x + 0.5f - a[0].x;
                float b = (dx * dt.my - dy * dt.mx) * inv_det;
                float c = (dy * dt.lx - dx * dt.ly) * inv_det;
                float t = 1.0f - b - c;
                if (min({b, c, t}) < -1e-5f) continue;
                float inv_z = t * a[0].z + b * a[1].z + c * a[2].z;
                if (inv_z <= 1e-9f) continue;
                float depth = 1.0f / inv_z;
                VisPixel& vp = target_vis[row + x];
                if (depth >= min(cfg.farZ, vp.z)) continue;
                if (is_horizon) {
                    float wt = t * a[0].z * depth, wb = b * a[1].z * depth, wc = c * a[2].z * depth;
                    if (isRetreated(cfg, p0 * wt + p1 * wb + p2 * wc)) continue;
                }
                vp.z = depth;
                vp.draw_idx = tagged_idx;
                vp.b = b;
                vp.c = c;
                wrote_any = true;
            }
        }
        if (wrote_any) band_used[local_idx] = 1;
    }
}

int resolveThreadBudget() {
    unsigned hw = thread::hardware_concurrency();
    int def_threads = int(clamp(hw == 0 ? 4u : hw, 1u, 12u));
    const char* env = getenv("SEED_CPU_THREADS");
    if (env && env[0] != '\0') {
        int req = atoi(env);
        if (req >= 1 && req <= 16) return req;
    }
    return def_threads;
}

float computeScreenContactAo(const Config& cfg, const vector<VisPixel>& vis, int x, int y, float depth, V geom_n, V ray_dir) {
    // Deterministic per-pixel Interleaved Gradient Noise (IGN) rotation + radial jitter
    // eliminates axis-aligned 3x3 lattice golf-ball dimpling on oblique 1m voxel stair-step cliffs
    // while keeping crisp grounded contact occlusion in genuine crevices and under props.
    float ign = fmodf(52.9829189f * fmodf(0.06711056f * float(x) + 0.00583715f * float(y), 1.0f), 1.0f);
    float base_ang = ign * (2.0f * kPi);
    float rad_jit = 0.72f + 0.56f * fmodf(ign * 7.31f + 0.37f, 1.0f);

    float ndotv_g = sat(geom_n.dot(ray_dir * (-1.0f)));
    float grazing_atten = mixF(0.32f, 1.0f, smoothstepF(0.12f, 0.52f, ndotv_g));
    float slope_bias_scale = 0.65f + 1.35f * (1.0f - ndotv_g);

    float offset = clamp(0.24f * cfg.focal / max(depth, 0.1f), 2.0f, 14.0f);
    const float rings[3] = {2.0f, offset, offset * 2.0f};
    float occ = 0.0f;
    float valid_samples = 0.0f;
    constexpr int kDirs = 6;
    constexpr float kDirStep = (2.0f * kPi) / float(kDirs);

    for (int ri = 0; ri < 3; ri++) {
        float r_px = max(1.0f, rings[ri] * rad_jit);
        float ring_ang = base_ang + float(ri) * 0.5235987f;
        float gap = r_px * depth / cfg.focal;
        float min_d = gap * slope_bias_scale;
        float falloff_lo = max(0.22f, 2.2f * gap);
        float falloff_hi = max(0.38f, 4.4f * gap);
        for (int di = 0; di < kDirs; di++) {
            float ang = ring_ang + float(di) * kDirStep;
            int nx = x + int(roundf(cosf(ang) * r_px));
            int ny = y + int(roundf(sinf(ang) * r_px));
            if (nx < 0 || nx >= cfg.W || ny < 0 || ny >= cfg.H) continue;
            valid_samples += 1.0f;
            float d = depth - vis[ny * cfg.W + nx].z;
            if (d > min_d && d < falloff_hi) {
                float range_w = 1.0f - smoothstepF(falloff_lo, falloff_hi, d);
                occ += sat((d - min_d) / (gap + 1e-4f)) * range_w;
            }
        }
    }
    float avg_occ = (valid_samples > 0.5f) ? (occ / valid_samples) : 0.0f;
    return clamp(1.0f - 0.58f * avg_occ * grazing_atten, 0.38f, 1.0f);
}

V sampleSkyDomeLinear(const Config& cfg, V dir) {
    if (dir.y >= 0.0f) {
        return mixV(cfg.sky_horizon_lin, cfg.sky_top_lin, powf(sat(dir.y * 1.25f), 0.57f));
    }
    return mixV(cfg.sky_horizon_lin, cfg.ground_horizon_lin, powf(sat(-dir.y * 2.5f), 0.65f));
}

// ============================================================================
// W2-02 Living Sky, 2-Layer Analytical Cumulus + Cirrus Clouds, Twin Moons,
// Multi-Magnitude Starfield, Frostgate Aurora Curtain & Cinder Volcanic Ash
// ============================================================================
inline float skyHash21(float px, float py) {
    float x = px * 123.34f - floorf(px * 123.34f);
    float y = py * 456.21f - floorf(py * 456.21f);
    float d = x * (x + 45.32f) + y * (y + 45.32f);
    x += d;
    y += d;
    float prod = x * y;
    return prod - floorf(prod);
}

inline float skyValueNoise(float px, float py) {
    float ix = floorf(px), iy = floorf(py);
    float fx = px - ix, fy = py - iy;
    float ux = fx * fx * (3.0f - 2.0f * fx);
    float uy = fy * fy * (3.0f - 2.0f * fy);
    float a = skyHash21(ix, iy);
    float b = skyHash21(ix + 1.0f, iy);
    float c = skyHash21(ix, iy + 1.0f);
    float d = skyHash21(ix + 1.0f, iy + 1.0f);
    return mixF(mixF(a, b, ux), mixF(c, d, ux), uy);
}

struct CloudNoiseTable {
    static constexpr int kSize = 256;
    vector<float> fbm4;
    vector<float> fbm2;

    static inline float periodicNoise(float u, float v, int period, float seed_off) {
        float gx = u * float(period);
        float gy = v * float(period);
        int ix = int(floorf(gx));
        int iy = int(floorf(gy));
        float fx = gx - float(ix);
        float fy = gy - float(iy);
        float ux = fx * fx * (3.0f - 2.0f * fx);
        float uy = fy * fy * (3.0f - 2.0f * fy);
        auto wrap = [period](int k) -> int {
            int r = k % period;
            return (r < 0) ? (r + period) : r;
        };
        int x0 = wrap(ix), x1 = wrap(ix + 1);
        int y0 = wrap(iy), y1 = wrap(iy + 1);
        float a = skyHash21(float(x0) + seed_off, float(y0) + seed_off * 0.73f);
        float b = skyHash21(float(x1) + seed_off, float(y0) + seed_off * 0.73f);
        float c = skyHash21(float(x0) + seed_off, float(y1) + seed_off * 0.73f);
        float d = skyHash21(float(x1) + seed_off, float(y1) + seed_off * 0.73f);
        return mixF(mixF(a, b, ux), mixF(c, d, ux), uy);
    }

    void build() {
        fbm4.resize(size_t(kSize) * size_t(kSize));
        fbm2.resize(size_t(kSize) * size_t(kSize));
        constexpr float inv = 1.0f / float(kSize);
        constexpr float w0 = 0.55f;
        constexpr float w1 = 0.55f * 0.48f;
        constexpr float w2 = 0.55f * 0.48f * 0.48f;
        constexpr float w3 = 0.55f * 0.48f * 0.48f * 0.48f;
        constexpr float norm2 = 1.0f / (w0 + w1);
        constexpr float norm4 = 1.0f / (w0 + w1 + w2 + w3);
        float min2 = 1e9f, max2 = -1e9f;
        float min4 = 1e9f, max4 = -1e9f;
        for (int y = 0; y < kSize; y++) {
            float v = (float(y) + 0.5f) * inv;
            int row = y * kSize;
            for (int x = 0; x < kSize; x++) {
                float u = (float(x) + 0.5f) * inv;
                float n0 = periodicNoise(u, v, 8, 17.3f);
                float n1 = periodicNoise(u, v, 16, 43.1f);
                float n2 = periodicNoise(u, v, 32, 91.7f);
                float n3 = periodicNoise(u, v, 64, 157.9f);
                // Billow shaping on finer octaves creates rounded cauliflower cumulus silhouettes
                float b2 = 1.0f - fabsf(n2 * 2.0f - 1.0f);
                float b3 = 1.0f - fabsf(n3 * 2.0f - 1.0f);
                float v2 = (n0 * w0 + n1 * w1) * norm2;
                float v4 = (n0 * w0 + n1 * w1 + mixF(n2, b2, 0.45f) * w2 + mixF(n3, b3, 0.45f) * w3) * norm4;
                fbm2[row + x] = v2;
                fbm4[row + x] = v4;
                min2 = min(min2, v2); max2 = max(max2, v2);
                min4 = min(min4, v4); max4 = max(max4, v4);
            }
        }
        // Match Godot FastNoiseLite.get_seamless_image(..., normalize=true): full [0, 1] dynamic range
        float inv_span2 = 1.0f / max(1e-5f, max2 - min2);
        float inv_span4 = 1.0f / max(1e-5f, max4 - min4);
        for (size_t i = 0; i < fbm4.size(); i++) {
            fbm2[i] = sat((fbm2[i] - min2) * inv_span2);
            fbm4[i] = sat((fbm4[i] - min4) * inv_span4);
        }
    }

    inline float sampleTable(const vector<float>& tbl, float p_x, float p_y) const {
        float u = p_x * (1.0f / 16.0f);
        float v = p_y * (1.0f / 16.0f);
        u = u - floorf(u);
        v = v - floorf(v);
        float fx = u * float(kSize) - 0.5f;
        float fy = v * float(kSize) - 0.5f;
        int x0 = int(floorf(fx));
        int y0 = int(floorf(fy));
        float tx = fx - float(x0);
        float ty = fy - float(y0);
        int wx0 = x0 & (kSize - 1);
        int wx1 = (x0 + 1) & (kSize - 1);
        int wy0 = y0 & (kSize - 1);
        int wy1 = (y0 + 1) & (kSize - 1);
        float a = tbl[wy0 * kSize + wx0];
        float b = tbl[wy0 * kSize + wx1];
        float c = tbl[wy1 * kSize + wx0];
        float d = tbl[wy1 * kSize + wx1];
        return mixF(mixF(a, b, tx), mixF(c, d, tx), ty);
    }

    inline float sampleFbm4(float px, float py) const { return sampleTable(fbm4, px, py); }
    inline float sampleFbm2(float px, float py) const { return sampleTable(fbm2, px, py); }
};

inline float skyHgPhase(float cos_theta, float g) {
    float g2 = g * g;
    float denom = powf(max(1.0f + g2 - 2.0f * g * cos_theta, 0.001f), 1.5f);
    return (1.0f - g2) / (12.56637f * denom);
}

V evalMoonLinear(V ray, V raw_dir, float cos_radius, float phase, V tint_lin, float halo_scale) {
    if (raw_dir.len2() < 1e-6f) return {0.0f, 0.0f, 0.0f};
    V m_dir = raw_dir.unit();
    if (m_dir.y < -0.05f) return {0.0f, 0.0f, 0.0f};
    float cos_m = ray.dot(m_dir);
    float horizon_vis = smoothstepF(-0.02f, 0.08f, m_dir.y);
    float pos_cos = max(cos_m, 0.0f);
    float halo = (powf(pos_cos, 64.0f) * 0.42f + powf(pos_cos, 10.0f) * 0.095f) * halo_scale;
    V out_col = tint_lin * halo;

    if (cos_m > cos_radius - 0.0018f) {
        V ref_up = (fabsf(m_dir.y) < 0.96f) ? V{0.0f, 1.0f, 0.0f} : V{1.0f, 0.0f, 0.0f};
        V right_v = ref_up.cross(m_dir).unit();
        V up_v = m_dir.cross(right_v);
        float sin_r = sqrtf(max(1e-6f, 1.0f - cos_radius * cos_radius));
        float ux = ray.dot(right_v) / sin_r;
        float uy = ray.dot(up_v) / sin_r;
        float r = hypotf(ux, uy);
        if (r <= 1.08f) {
            float disc_mask = 1.0f - smoothstepF(0.90f, 1.02f, r);
            float inv_r = (r > 1.0f) ? (1.0f / r) : 1.0f;
            float cx = ux * inv_r;
            float cy = uy * inv_r;
            float nz = sqrtf(max(0.0f, 1.0f - cx * cx - cy * cy));
            float phase_angle = (1.0f - sat(phase)) * kPi;
            V l_dir = V{sinf(phase_angle), 0.16f, cosf(phase_angle)}.unit();
            float ndotl = smoothstepF(-0.06f, 0.22f, cx * l_dir.x + cy * l_dir.y + nz * l_dir.z);
            float maria = mixF(0.76f, 1.08f, skyValueNoise(cx * 3.4f + 2.3f, cy * 3.4f + 4.1f));
            float crater_fine = mixF(0.92f, 1.06f, skyValueNoise(cx * 9.2f + 7.1f, cy * 9.2f + 1.9f));
            float limb = mixF(0.72f, 1.0f, powf(max(nz, 1e-4f), 0.42f));
            float earthshine = 0.065f * (1.0f - ndotl);
            float lit = (ndotl * 2.15f + earthshine) * maria * crater_fine * limb;
            out_col = out_col + tint_lin * (lit * disc_mask);
        }
    }
    return out_col * horizon_vis;
}

V evalNightCosmosLinear(const Config& cfg, V ray, float eff_stars, float eff_moon, float eff_aurora) {
    float inv_pol = 1.0f / (1.0f + max(ray.y, 0.0f));
    float px = ray.x * inv_pol;
    float py = ray.z * inv_pol;
    V rad{0.0f, 0.0f, 0.0f};

    if (eff_stars > 0.001f) {
        // Primary bright stars with spectral warm/cool tint
        float ca_x = px * 175.0f, ca_y = py * 175.0f;
        float ida_x = floorf(ca_x), ida_y = floorf(ca_y);
        float seed_a = skyHash21(ida_x, ida_y);
        if (seed_a > 0.982f) {
            float mag_a = smoothstepF(0.982f, 1.0f, seed_a);
            float dx = (ca_x - ida_x) - 0.5f;
            float dy = (ca_y - ida_y) - 0.5f;
            float shape_a = 1.0f - smoothstepF(0.02f, 0.22f, hypotf(dx, dy));
            float twinkle_a = 0.82f + 0.18f * sinf(cfg.time_sec * (1.6f + seed_a * 2.8f) + seed_a * 41.0f);
            float tint_t = seed_a * 37.3f - floorf(seed_a * 37.3f);
            V star_col_a = mixV(srgbToLinearV({0.70f, 0.84f, 1.0f}), srgbToLinearV({1.0f, 0.91f, 0.75f}), tint_t);
            rad = rad + star_col_a * (mag_a * shape_a * twinkle_a * 1.45f * eff_stars);
        }
        // Secondary finer star layer
        float cb_x = (px + 0.37f) * 310.0f, cb_y = (py - 0.21f) * 310.0f;
        float idb_x = floorf(cb_x), idb_y = floorf(cb_y);
        float seed_b = skyHash21(idb_x + 17.3f, idb_y + 9.1f);
        if (seed_b > 0.986f) {
            float mag_b = smoothstepF(0.986f, 1.0f, seed_b);
            float dx = (cb_x - idb_x) - 0.5f;
            float dy = (cb_y - idb_y) - 0.5f;
            float shape_b = 1.0f - smoothstepF(0.02f, 0.24f, hypotf(dx, dy));
            rad = rad + srgbToLinearV({0.68f, 0.80f, 1.0f}) * (mag_b * shape_b * 0.72f * eff_stars);
        }
        // Faint dusty galactic band arching diagonally overhead
        V gal_axis = V{0.42f, 0.52f, -0.74f}.unit();
        float gd = ray.dot(gal_axis) * 4.2f;
        float band = expf(-(gd * gd));
        if (band > 0.01f) {
            float dust = skyValueNoise(px * 6.5f + 3.2f, py * 6.5f - 1.4f)
                       * skyValueNoise(px * 14.0f - 2.1f, py * 14.0f + 5.7f);
            rad = rad + srgbToLinearV({0.14f, 0.19f, 0.30f}) * (band * dust * 0.42f * eff_stars);
        }
    }

    if (eff_moon > 0.001f) {
        V primary_tint = srgbToLinearV({0.94f, 0.96f, 1.0f});
        V secondary_tint = srgbToLinearV({0.99f, 0.85f, 0.67f});
        rad = rad + evalMoonLinear(ray, cfg.moon_dir, 0.99935f, cfg.moon_phase, primary_tint, 1.0f) * eff_moon;
        float comp_phase = cfg.moon_phase + 0.22f;
        comp_phase = comp_phase - floorf(comp_phase);
        rad = rad + evalMoonLinear(ray, cfg.secondary_moon_dir, 0.99976f, comp_phase, secondary_tint, 0.52f) * (eff_moon * 0.85f);
    }

    // Frostgate alpine aurora ribbons (dual shimmering emerald-cyan to violet curtains)
    if (eff_aurora > 0.001f) {
        float u1 = px * 5.4f + cfg.time_sec * 0.016f;
        float fold1 = 0.17f * sinf(u1 * 1.6f) + 0.055f * sinf(u1 * 4.8f + cfg.time_sec * 0.042f);
        float h1 = py + 0.46f - fold1;
        float veil1 = smoothstepF(-0.036f, 0.010f, h1) * (1.0f - smoothstepF(0.0f, 0.23f, h1));
        if (veil1 > 0.001f) {
            float strands1 = skyValueNoise(u1 * 32.0f, h1 * 2.1f + cfg.time_sec * 0.19f);
            V col1 = mixV(srgbToLinearV({0.07f, 0.90f, 0.56f}), srgbToLinearV({0.42f, 0.14f, 0.72f}), smoothstepF(0.0f, 0.16f, h1));
            rad = rad + col1 * (veil1 * (0.34f + strands1 * 1.15f) * eff_aurora * 1.35f);
        }
        float u2 = px * 4.2f - cfg.time_sec * 0.011f + 1.9f;
        float fold2 = 0.14f * cosf(u2 * 1.9f) + 0.045f * sinf(u2 * 5.6f - cfg.time_sec * 0.036f);
        float h2 = py + 0.26f - fold2;
        float veil2 = smoothstepF(-0.030f, 0.012f, h2) * (1.0f - smoothstepF(0.0f, 0.19f, h2));
        if (veil2 > 0.001f) {
            float strands2 = skyValueNoise(u2 * 28.0f + 4.3f, h2 * 1.9f + cfg.time_sec * 0.15f);
            V col2 = mixV(srgbToLinearV({0.09f, 0.76f, 0.86f}), srgbToLinearV({0.52f, 0.18f, 0.76f}), smoothstepF(0.0f, 0.14f, h2));
            rad = rad + col2 * (veil2 * (0.26f + strands2 * 0.90f) * eff_aurora * 0.95f);
        }
    }
    return rad;
}

V4 evalAshPlumeLinear(const Config& cfg, const CloudNoiseTable& noise, V ray, float solar_height, float horizon_fade) {
    if (cfg.volcanic_ash_density <= 0.001f || ray.y <= 0.001f) return {0.0f, 0.0f, 0.0f, 0.0f};
    V p_dir = (cfg.ash_plume_dir.len2() > 1e-6f) ? cfg.ash_plume_dir.unit() : V{0.38f, 0.16f, -0.91f}.unit();
    float h_len = hypotf(p_dir.x, p_dir.z);
    V2 horiz_dir = (h_len > 1e-5f) ? V2{p_dir.x / h_len, p_dir.z / h_len} : V2{0.39f, -0.92f};
    V2 horiz_perp{-horiz_dir.y, horiz_dir.x};
    float r_len = hypotf(ray.x, ray.z);
    if (r_len < 1e-5f) return {0.0f, 0.0f, 0.0f, 0.0f};
    V2 ray_xz{ray.x / r_len, ray.z / r_len};
    float forward = ray_xz.dot(horiz_dir);
    if (forward <= 0.25f) return {0.0f, 0.0f, 0.0f, 0.0f};

    float lateral = ray_xz.dot(horiz_perp);
    float y = clamp(ray.y, 0.0f, 0.70f);
    V2 w_xz{cfg.wind_direction.x, cfg.wind_direction.z};
    float wind_shear = w_xz.dot(horiz_perp) * y * 0.34f;
    float half_width = mixF(0.11f, 0.44f, smoothstepF(0.0f, 0.46f, y));
    float lat_dist = fabsf(lateral - wind_shear) / max(half_width, 0.02f);
    float col_mask = (1.0f - smoothstepF(0.45f, 1.15f, lat_dist)) * (1.0f - smoothstepF(0.32f, 0.64f, y));
    if (col_mask <= 0.001f) return {0.0f, 0.0f, 0.0f, 0.0f};

    float bu = lateral * 4.8f - wind_shear * 2.0f;
    float bv = y * 5.2f - cfg.time_sec * 0.045f;
    float n1 = noise.sampleFbm4(bu + 7.3f, bv + 2.1f);
    float n_fine = noise.sampleFbm4(bu * 3.1f - 3.4f, bv * 3.1f + 5.7f);
    float n2 = skyValueNoise(bu * 2.6f - 1.8f, bv * 2.6f - cfg.time_sec * 0.07f);
    // Crisp pyroclastic billow edge erosion so the rising ash column has organic cauliflower plumes
    float edge_erode = (n_fine - 0.45f) * 0.32f;
    float col_mask_crisp = (1.0f - smoothstepF(0.38f, 1.08f, lat_dist - edge_erode)) * (1.0f - smoothstepF(0.30f, 0.64f, y));
    float density = smoothstepF(0.20f, 0.70f, n1 * 0.56f + n_fine * 0.24f + n2 * 0.20f) * col_mask_crisp;
    float alpha = clamp(density * cfg.volcanic_ash_density * 0.92f * smoothstepF(0.002f, 0.05f, ray.y), 0.0f, 0.94f);
    if (alpha <= 0.001f) return {0.0f, 0.0f, 0.0f, 0.0f};

    float base_glow = (1.0f - smoothstepF(0.01f, 0.30f, y)) * smoothstepF(0.16f, 0.74f, n2 * 0.65f + n_fine * 0.35f);
    float ridge_glow = (1.0f - smoothstepF(0.04f, 0.46f, y)) * powf(sat(1.0f - n1 * 0.72f - n_fine * 0.28f), 1.65f) * 0.68f;
    float day_t = smoothstepF(-0.08f, 0.28f, solar_height);
    V smoke_col = mixV(srgbToLinearV({0.09f, 0.08f, 0.085f}), srgbToLinearV({0.24f, 0.19f, 0.17f}), day_t)
                * (0.72f + 0.56f * n_fine);
    V ember_col = V{1.60f, 0.30f, 0.04f} * ((base_glow * 1.45f + ridge_glow) * (0.76f + 0.50f * (1.0f - smoothstepF(-0.06f, 0.22f, solar_height))));
    V plume_rgb = (smoke_col + ember_col) * horizon_fade;
    return {plume_rgb.x, plume_rgb.y, plume_rgb.z, alpha};
}

V sampleLivingSkyLinear(const Config& cfg, const CloudNoiseTable& noise, V ray_dir, bool include_sun_disk) {
    V base_sky = sampleSkyDomeLinear(cfg, ray_dir);
    if (ray_dir.y <= 0.001f) {
        return base_sky;
    }

    float solar_height = sinf(cfg.solar_elevation_deg * (kPi / 180.0f));
    float daylight = cfg.is_night ? 0.0f : smoothstepF(-0.07f, 0.16f, solar_height);
    float horizon_fade = smoothstepF(0.005f, 0.16f, ray_dir.y);

    // Atmospheric horizon haze band (coastal mist, golden-hour glow, or smoky volcanic ash haze)
    float haze_band = (1.0f - smoothstepF(0.0f, 0.26f, ray_dir.y)) * sat(cfg.horizon_haze);
    if (haze_band > 0.001f) {
        V haze_target = cfg.sky_horizon_lin * mixF(0.95f, 1.12f, daylight);
        if (cfg.volcanic_ash_density > 0.01f) {
            V ash_haze = mixV(srgbToLinearV({0.22f, 0.16f, 0.14f}), srgbToLinearV({0.42f, 0.32f, 0.27f}), daylight);
            haze_target = mixV(haze_target, ash_haze, sat(cfg.volcanic_ash_density * 0.85f));
        }
        base_sky = mixV(base_sky, haze_target, haze_band * 0.45f);
    }

    // 2-Layer Analytical Clouds: Layer 1 sculpted cumulus march + Layer 2 high-altitude wispy cirrus
    float height_scale = clamp(cfg.cloud_height_m / 1250.0f, 0.45f, 2.6f);
    float inv_proj = (1.65f * height_scale) / sqrtf(ray_dir.y * ray_dir.y + 0.014f);
    V2 projected_xz{ray_dir.x * inv_proj, ray_dir.z * inv_proj};
    V2 wind_drift{11.82f - cfg.wind_offset.x, -5.6f - cfg.wind_offset.y};
    float w_len = hypotf(cfg.wind_direction.x, cfg.wind_direction.z);
    V2 w_dir = (w_len > 1e-4f) ? V2{cfg.wind_direction.x / w_len, cfg.wind_direction.z / w_len} : V2{0.92f, -0.39f};
    V2 w_perp{-w_dir.y, w_dir.x};

    V light_dir = (cfg.is_night && cfg.moon_strength > 0.05f) ? cfg.moon_dir : cfg.sun_dir;
    float cos_sun = ray_dir.dot(light_dir);
    float dual_hg = mixF(skyHgPhase(cos_sun, 0.65f), skyHgPhase(cos_sun, -0.22f), 0.28f);
    float phase = mixF(0.32f, dual_hg * 4.8f, 0.68f);

    float transmittance = 1.0f;
    float scattered_light = 0.0f;
    float clamped_cover = sat(cfg.cloud_cover);
    float threshold = mixF(0.75f, 0.22f, clamped_cover);

    if (clamped_cover > 0.005f) {
        constexpr int kSteps = 8;
        constexpr float kInvSteps = 1.0f / float(kSteps);
        float dens_scale = clamp(cfg.cloud_density, 0.25f, 2.5f);
        float h_spread = 0.34f * smoothstepF(0.04f, 0.28f, ray_dir.y);
        for (int s = 0; s < kSteps; s++) {
            float h_frac = (float(s) + 0.5f) * kInvSteps;
            float scale_h = 0.90f + h_frac * h_spread;
            float su = projected_xz.x * scale_h + wind_drift.x + w_dir.x * (h_frac * 0.16f);
            float sv = projected_xz.y * scale_h + wind_drift.y + w_dir.y * (h_frac * 0.16f);
            float n_macro = noise.sampleFbm4(su, sv);
            // High-frequency rotated detail erosion gives crisp cauliflower cumulus tufts
            float du = (su * 0.80f - sv * 0.60f) * 3.65f + 5.2f;
            float dv = (su * 0.60f + sv * 0.80f) * 3.65f - 3.7f;
            float n_detail = noise.sampleFbm4(du, dv);
            float n = n_macro - (1.0f - n_detail) * (0.20f * (1.0f - 0.45f * clamped_cover));
            float height_profile = smoothstepF(0.0f, 0.20f, h_frac) * (1.0f - smoothstepF(0.58f, 1.0f, h_frac));
            float raw_puff = max(0.0f, (n - threshold) / max(0.16f, 1.0f - threshold));
            float puff = raw_puff * (0.58f + 0.72f * smoothstepF(0.05f, 0.55f, raw_puff));
            float density = puff * 3.45f * height_profile * dens_scale;
            if (density > 0.001f) {
                float sun_n = noise.sampleFbm2(su + light_dir.x * 0.32f, sv + light_dir.z * 0.32f);
                float sun_occ = max(0.0f, (sun_n - threshold) * 2.40f);
                float beer = expf(-sun_occ * 1.90f);
                float powder = mixF(1.0f, 1.0f - expf(-sun_occ * 2.4f), 0.40f);
                float sun_shadow = max(beer * (0.68f + 0.48f * powder), 0.08f);
                float step_ext = expf(-density * kInvSteps * 6.5f);
                float lit_contrib = (1.0f - step_ext) * (0.12f + 0.44f * h_frac + 0.78f * sun_shadow * phase);
                scattered_light += transmittance * lit_contrib;
                transmittance *= step_ext;
                if (transmittance < 0.02f) break;
            }
        }
    }

    float cloud_alpha = (1.0f - transmittance) * horizon_fade;
    if (cfg.is_night) {
        // Keep night clouds softly translucent so they drift like silver-indigo veils instead of ink blots
        cloud_alpha *= 0.62f;
    }
    V cloud_lit_lin = srgbToLinearV({0.98f, 0.98f, 1.0f});
    V cloud_shadow_lin = srgbToLinearV({0.26f, 0.33f, 0.46f});
    float sun_rad_scale = clamp(cfg.sun_energy * 1.20f, 0.0f, 3.2f) * mixF(0.14f, 1.0f, daylight);
    V lit_tint = mixV(cloud_lit_lin, cloud_lit_lin * 0.40f, cfg.rain_darkening) * cfg.sun_color_lin * sun_rad_scale * cfg.cloud_tint_lin;
    V sky_bounce = mixV(cfg.sky_horizon_lin, cfg.sky_top_lin, 0.62f) * (cfg.sky_energy * clamp(cfg.ambient_energy * 0.72f, 0.10f, 1.25f));
    V shadow_base = cloud_shadow_lin * (mixF(0.032f, 0.75f, daylight) * (1.0f - 0.58f * cfg.rain_darkening)) * cfg.cloud_tint_lin;
    V shadow_tint = mixV(shadow_base, sky_bounce, mixF(0.42f, 0.22f, cfg.rain_darkening));
    if (cfg.is_night) {
        // Moonlit indigo-silver night cloud palette: gently shaded against indigo night sky, never pitch-black
        V night_base = mixV(base_sky * 0.72f, srgbToLinearV({0.09f, 0.12f, 0.20f}), 0.45f);
        V moon_rim = srgbToLinearV({0.42f, 0.54f, 0.78f}) * (0.28f + 0.55f * cfg.moon_strength) * (1.0f - 0.55f * cfg.rain_darkening);
        shadow_tint = night_base;
        lit_tint = night_base + moon_rim;
    }

    V premul{0.0f, 0.0f, 0.0f};
    if (cloud_alpha > 0.0005f) {
        float lit_fraction = sat(scattered_light / max(0.001f, 1.0f - transmittance));
        V deck = mixV(shadow_tint, lit_tint, smoothstepF(0.08f, 0.88f, lit_fraction));
        deck = deck + lit_tint * (min(1.45f, phase) * transmittance * 0.56f * (1.0f - 0.58f * cfg.rain_darkening));
        float to_horizon = 1.0f - smoothstepF(0.02f, 0.30f, ray_dir.y);
        deck = mixV(deck, cfg.sky_horizon_lin * cfg.sky_energy, to_horizon * clamp(0.28f + 0.32f * cfg.horizon_haze, 0.22f, 0.72f));
        premul = deck * cloud_alpha;
    }

    // Layer 2: High-altitude wispy cirrus streaks (rotated sampling avoids axis-aligned grid artifacts)
    float eff_cirrus = sat(cfg.cirrus_cover);
    if (eff_cirrus > 0.01f) {
        float su = (projected_xz.x * w_dir.x + projected_xz.y * w_dir.y) * 0.42f - 0.34f * cfg.wind_offset.x;
        float sv = (projected_xz.x * w_perp.x + projected_xz.y * w_perp.y) * 2.15f - 0.34f * cfg.wind_offset.y;
        float r_u = su * 0.80f - sv * 0.60f;
        float r_v = su * 0.60f + sv * 0.80f;
        float c_base = noise.sampleFbm2(r_u + 4.1f, r_v + 3.9f);
        float c_wisp = noise.sampleFbm4(r_u * 2.15f - 2.3f, r_v * 2.15f + 6.4f);
        float c_thresh = mixF(0.66f, 0.38f, eff_cirrus);
        float cirrus = smoothstepF(c_thresh, c_thresh + 0.30f, c_base * 0.62f + c_wisp * 0.38f);
        float high_alpha = cirrus * mixF(0.18f, 0.42f, eff_cirrus) * (1.0f - cloud_alpha) * horizon_fade * (1.0f - 0.45f * cfg.rain_darkening);
        if (high_alpha > 0.0005f) {
            V cirrus_col = mixV(sky_bounce, lit_tint * 1.12f, 0.78f);
            premul = premul + cirrus_col * high_alpha;
            cloud_alpha = sat(cloud_alpha + high_alpha);
        }
    }

    // Sun disk & Mie solar halo behind cloud deck
    V sky_with_sun = base_sky;
    if (include_sun_disk && !cfg.is_night && solar_height > -0.04f) {
        float angle = sat(cos_sun);
        float disk = sat((angle - cosf(cfg.sun_angular_deg * (kPi / 360.0f))) * cfg.focal * 150.0f + 0.5f);
        float scatter = 0.045f * powf(angle, 30.0f) + 0.16f * powf(angle, 630.0f);
        float sun_atten = mixF(0.18f, 1.0f, transmittance);
        sky_with_sun = sky_with_sun + cfg.sun_color_lin * (cfg.sun_energy * (scatter * sun_atten + 2.2f * disk * transmittance));
    }

    // Night cosmos (starfield + twin moons + Frostgate aurora) visible through clear sky gaps
    float night_gate = cfg.is_night ? 1.0f : smoothstepF(0.04f, 0.22f, -solar_height);
    float eff_stars = cfg.has_sky_clouds ? cfg.star_strength : (night_gate * (1.0f - cfg.rain_darkening * 0.85f));
    float eff_moon = cfg.has_sky_clouds ? cfg.moon_strength : (night_gate * (1.0f - cfg.rain_darkening * 0.70f));
    float aurora_gate = cfg.is_night ? 1.0f : smoothstepF(0.08f, -0.06f, solar_height);
    float eff_aurora = cfg.aurora_intensity * aurora_gate;
    if (eff_stars > 0.001f || eff_moon > 0.001f || eff_aurora > 0.001f) {
        float sky_clear = sat(1.0f - cloud_alpha);
        V cosmos = evalNightCosmosLinear(cfg, ray_dir, eff_stars, eff_moon, eff_aurora) * (horizon_fade * sky_clear);
        sky_with_sun = sky_with_sun + cosmos;
    }

    // Composite premultiplied clouds over sky + sun + cosmos
    V out_hdr = sky_with_sun * sat(1.0f - cloud_alpha) + premul;

    // Cinder volcanic ash plume + warm volcanic ash haze veil
    if (cfg.volcanic_ash_density > 0.001f) {
        V4 plume = evalAshPlumeLinear(cfg, noise, ray_dir, solar_height, horizon_fade);
        if (plume.w > 0.001f) {
            out_hdr = mixV(out_hdr, V{plume.x, plume.y, plume.z}, plume.w);
        }
        float ash_veil = (1.0f - smoothstepF(0.02f, 0.44f, ray_dir.y)) * cfg.volcanic_ash_density * 0.40f;
        if (ash_veil > 0.001f) {
            V smoky_ash = mixV(srgbToLinearV({0.18f, 0.14f, 0.13f}), srgbToLinearV({0.36f, 0.28f, 0.24f}), daylight);
            out_hdr = mixV(out_hdr, smoky_ash, ash_veil);
        }
    }

    return out_hdr;
}

bool writeRawRgb(const string& path, const vector<uint8_t>& buf) {
    FILE* f = fopen(path.c_str(), "wb");
    if (!f) return false;
    bool ok = fwrite(buf.data(), 1, buf.size(), f) == buf.size();
    fclose(f);
    return ok;
}

int runV5(const char* triPath, const char* texPackPath, const char* outPrefix, const char* interiorTexPackPath = nullptr, bool strictWater = false) {
    TexPack pack;
    if (!pack.load(texPackPath)) {
        cerr << "V5-04: failed to load surface kit texture pack: " << texPackPath << "\n";
        return 10;
    }
    TexPack interior_pack;
    bool has_interior_pack = false;
    if (interiorTexPackPath && interiorTexPackPath[0] != '\0') {
        if (!interior_pack.load(interiorTexPackPath)) {
            cerr << "WP-INT-1: failed to load interior kit texture pack: " << interiorTexPackPath << "\n";
            return 17;
        }
        has_interior_pack = true;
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

    // Optional trailing W2-02 living sky & cloud block (backward-compatible with older stdin callers)
    string sky_tag;
    if (cin >> sky_tag) {
        if (sky_tag == "SKYCLOUDS2") {
            V cloud_tint_srgb{1.0f, 1.0f, 1.0f};
            cin >> cfg.cloud_cover >> cfg.cirrus_cover >> cfg.cloud_density >> cfg.cloud_height_m
                >> cloud_tint_srgb
                >> cfg.wind_offset.x >> cfg.wind_offset.y
                >> cfg.wind_direction
                >> cfg.moon_dir >> cfg.secondary_moon_dir
                >> cfg.moon_phase >> cfg.moon_strength >> cfg.star_strength
                >> cfg.aurora_intensity >> cfg.volcanic_ash_density
                >> cfg.ash_plume_dir
                >> cfg.rain_darkening >> cfg.horizon_haze >> cfg.sky_energy >> cfg.time_sec
                >> cfg.solar_elevation_deg;
            if (!cin) return 18;
            cfg.has_sky_clouds = true;
            cfg.cloud_cover = sat(cfg.cloud_cover);
            cfg.cirrus_cover = sat(cfg.cirrus_cover);
            cfg.cloud_density = clamp(cfg.cloud_density, 0.25f, 2.5f);
            cfg.cloud_height_m = clamp(cfg.cloud_height_m, 400.0f, 6000.0f);
            cfg.cloud_tint_lin = srgbToLinearV(cloud_tint_srgb);
            cfg.wind_direction = (cfg.wind_direction.len2() > 1e-6f) ? cfg.wind_direction.unit() : V{0.92f, 0.0f, -0.39f}.unit();
            cfg.moon_dir = (cfg.moon_dir.len2() > 1e-6f) ? cfg.moon_dir.unit() : V{0.54f, 0.56f, 0.63f}.unit();
            cfg.secondary_moon_dir = (cfg.secondary_moon_dir.len2() > 1e-6f) ? cfg.secondary_moon_dir.unit() : V{0.32f, 0.44f, 0.84f}.unit();
            cfg.ash_plume_dir = (cfg.ash_plume_dir.len2() > 1e-6f) ? cfg.ash_plume_dir.unit() : V{0.38f, 0.16f, -0.91f}.unit();
            cfg.moon_phase = sat(cfg.moon_phase);
            cfg.moon_strength = sat(cfg.moon_strength);
            cfg.star_strength = sat(cfg.star_strength);
            cfg.aurora_intensity = sat(cfg.aurora_intensity);
            cfg.volcanic_ash_density = sat(cfg.volcanic_ash_density);
            cfg.rain_darkening = sat(cfg.rain_darkening);
            cfg.horizon_haze = sat(cfg.horizon_haze);
            cfg.sky_energy = clamp(cfg.sky_energy, 0.05f, 4.0f);
        }
    }

    cfg.sun_shadow_enabled = (shadow_flag != 0) && (cfg.sun_energy > 1e-4f);
    cfg.is_night = (night_flag != 0);
    if (!cfg.has_sky_clouds) {
        cfg.solar_elevation_deg = cfg.is_night ? -28.0f : (asinf(clamp(cfg.sun_dir.unit().y, -1.0f, 1.0f)) * (180.0f / kPi));
    }
    CloudNoiseTable cloud_noise;
    cloud_noise.build();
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
    vector<SpotShadowMap> spot_maps;
    if (has_interior_pack && (cfg.aov_mask & AOV_BEAUTY)) {
        for (size_t li = 0; li < cfg.lights.size() && spot_maps.size() < 4; li++) {
            if (cfg.lights[li].type == 1 && cfg.lights[li].energy > 0.05f && !cfg.lights[li].negative) {
                spot_maps.emplace_back(cfg.lights[li], int(li));
            }
        }
    }

    size_t num_pix = size_t(cfg.W) * size_t(cfg.H);
    vector<VisPixel> vis(num_pix);
    vector<VisPixel> water_vis(num_pix);
    WaterTriGrid water_grid;
    bool any_water_in_scene = false;
    bool has_scene_opaque_floor = false;
    float scene_min_opaque_y = 1e9f;
    atomic<uint64_t> water_missing_shore{0};
    vector<DrawTri> draw_tris;
    draw_tris.reserve(65536);

    const int num_threads = resolveThreadBudget();

    FILE* file = fopen(triPath, "rb");
    if (!file) {
        cerr << "V5-04: failed to open V5 triangle stream: " << triPath << "\n";
        return 14;
    }
    vector<V5Triangle> io_buf(65536);
    vector<ProjectedVisTri> chunk_tris;
    chunk_tris.reserve(65536);
    vector<uint32_t> chunk_remap;
    const int vis_bands = (cfg.H >= 64 && num_threads > 1) ? num_threads : 1;
    vector<vector<uint8_t>> band_used(vis_bands);

    size_t nread = 0;
    while ((nread = fread(io_buf.data(), sizeof(V5Triangle), io_buf.size(), file)) != 0) {
        // 1. Run independent shadow cascades in parallel while clipping & projecting visibility tris.
        vector<thread> shadow_workers;
        if (!cascades.empty()) {
            shadow_workers.reserve(cascades.size());
            for (size_t ci = 0; ci < cascades.size(); ci++) {
                shadow_workers.emplace_back([&, ci]() {
                    ShadowCascade& map = cascades[ci];
                    for (size_t i = 0; i < nread; i++) {
                        const V5Triangle& t = io_buf[i];
                        if (t.category != 8 && t.category != 1 && (t.mat_flags & FLAG_CAST_SHADOW)) {
                            rasterShadowTri(t, map);
                        }
                    }
                });
            }
        }
        if (!spot_maps.empty()) {
            for (size_t si = 0; si < spot_maps.size(); si++) {
                shadow_workers.emplace_back([&, si]() {
                    SpotShadowMap& sm = spot_maps[si];
                    for (size_t i = 0; i < nread; i++) {
                        const V5Triangle& t = io_buf[i];
                        if (t.category != 8 && t.category != 1 && (t.mat_flags & FLAG_CAST_SHADOW)) {
                            sm.rasterTri(t);
                        }
                    }
                });
            }
        }
        chunk_tris.clear();
        bool chunk_has_water = false;
        for (size_t i = 0; i < nread; i++) {
            const V5Triangle& t = io_buf[i];
            if (t.category == 1) {
                water_grid.addTriangle(t);
                chunk_has_water = true;
                any_water_in_scene = true;
            } else if (t.category != 8) {
                float min_ty = min({t.v[0].p[1], t.v[1].p[1], t.v[2].p[1]});
                if (!has_scene_opaque_floor || min_ty < scene_min_opaque_y) {
                    scene_min_opaque_y = min_ty;
                    has_scene_opaque_floor = true;
                }
            }
            clipAndProjectV5Triangle(cfg, t, chunk_tris);
        }
        for (auto& th : shadow_workers) th.join();

        if (chunk_tris.empty()) continue;

        // 2. Deterministic parallel horizontal-band visibility rasterization (zero locks, bit-exact).
        const size_t ct_n = chunk_tris.size();
        for (int b = 0; b < vis_bands; b++) {
            band_used[b].assign(ct_n, 0);
        }
        if (vis_bands == 1) {
            rasterProjectedBand(cfg, chunk_tris, 0, cfg.H, vis, water_vis, band_used[0]);
        } else {
            vector<thread> vis_workers;
            vis_workers.reserve(vis_bands);
            for (int b = 0; b < vis_bands; b++) {
                int y0 = (cfg.H * b) / vis_bands;
                int y1 = (cfg.H * (b + 1)) / vis_bands;
                vis_workers.emplace_back([&, b, y0, y1]() {
                    rasterProjectedBand(cfg, chunk_tris, y0, y1, vis, water_vis, band_used[b]);
                });
            }
            for (auto& th : vis_workers) th.join();
        }

        // 3. Compact only visible triangles into draw_tris and remap tagged vis & water_vis pixels.
        chunk_remap.assign(ct_n, 0xFFFFFFFFu);
        bool any_visible = false;
        for (size_t i = 0; i < ct_n; i++) {
            bool used = false;
            for (int b = 0; b < vis_bands; b++) {
                if (band_used[b][i]) { used = true; break; }
            }
            if (used) {
                chunk_remap[i] = uint32_t(draw_tris.size());
                draw_tris.push_back(chunk_tris[i].dt);
                any_visible = true;
            }
        }
        if (any_visible) {
            auto remapRows = [&](int y0, int y1) {
                for (int y = y0; y < y1; y++) {
                    int row = y * cfg.W;
                    for (int x = 0; x < cfg.W; x++) {
                        uint32_t idx = vis[row + x].draw_idx;
                        if (idx != 0xFFFFFFFFu && (idx & 0x80000000u)) {
                            vis[row + x].draw_idx = chunk_remap[idx & 0x7FFFFFFFu];
                        }
                        if (chunk_has_water) {
                            uint32_t widx = water_vis[row + x].draw_idx;
                            if (widx != 0xFFFFFFFFu && (widx & 0x80000000u)) {
                                water_vis[row + x].draw_idx = chunk_remap[widx & 0x7FFFFFFFu];
                            }
                        }
                    }
                }
            };
            if (vis_bands == 1) {
                remapRows(0, cfg.H);
            } else {
                vector<thread> remap_workers;
                remap_workers.reserve(vis_bands);
                for (int b = 0; b < vis_bands; b++) {
                    int y0 = (cfg.H * b) / vis_bands;
                    int y1 = (cfg.H * (b + 1)) / vis_bands;
                    remap_workers.emplace_back(remapRows, y0, y1);
                }
                for (auto& th : remap_workers) th.join();
            }
        }
    }
    if (ferror(file)) { fclose(file); return 15; }
    fclose(file);
    water_grid.build();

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

    struct OpaqueHitResult {
        V hdr{0.0f, 0.0f, 0.0f};
        SurfaceEval surf;
        V world_pos{0.0f, 0.0f, 0.0f};
        V wn{0.0f, 1.0f, 0.0f};
        uint32_t category = 0;
        uint32_t owner_num_id = 0;
        float z = 1e9f;
    };

    auto shadeOpaqueHit = [&](int x, int y, const VisPixel& vp, V ray_dir, bool compute_beauty) -> OpaqueHitResult {
        OpaqueHitResult res;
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
        SurfaceEval& surf = res.surf;
        surf.emission = tri.emission;

        if ((tri.mat_flags & FLAG_INTERIOR_ARRAY_V1) && has_interior_pack) {
            V2 uv_m, duv_dx, duv_dy;
            interpDeriv1(v0.uv[0], v1.uv[0], v2.uv[0], uv_m.x, duv_dx.x, duv_dy.x);
            interpDeriv1(v0.uv[1], v1.uv[1], v2.uv[1], uv_m.y, duv_dx.y, duv_dy.y);
            int layer_i = (tri.flat_kit_pri >= 0) ? tri.flat_kit_pri : int(floorf(interp1(v0.uv2[0], v1.uv2[0], v2.uv2[0]) + 0.5f));
            int role_i = (tri.flat_zone_id >= 0) ? tri.flat_zone_id : int(floorf(interp1(v0.uv2[1], v1.uv2[1], v2.uv2[1]) + 0.5f));
            float tile_m_i = (tri.flat_grade_id >= 50 && tri.flat_grade_id <= 1600) ? (float(tri.flat_grade_id) * 0.01f) : 4.0f;
            evaluateInteriorArrayV1(
                interior_pack, cfg, dp_dx, dp_dy, wn,
                uv_m, duv_dx, duv_dy, layer_i, role_i, tile_m_i,
                col4, tri.emission, surf
            );
        } else if (tri.mat_flags & FLAG_SURFACE_ARRAY_V2) {
            V2 road_sd, drsd_dx, drsd_dy;
            interpDeriv1(v0.c2[0], v1.c2[0], v2.c2[0], road_sd.x, drsd_dx.x, drsd_dy.x);
            interpDeriv1(v0.c2[1], v1.c2[1], v2.c2[1], road_sd.y, drsd_dx.y, drsd_dy.y);
            float c2z = interp1(v0.c2[2], v1.c2[2], v2.c2[2]);
            int zone_id = (tri.flat_zone_id >= 0) ? tri.flat_zone_id : int(floorf(c2z + 0.5f));
            int grade_id = tri.flat_grade_id;
            int pri_k = (tri.flat_kit_pri >= 0) ? tri.flat_kit_pri : int(floorf(interp1(v0.uv2[0], v1.uv2[0], v2.uv2[0]) + 0.5f));
            int sec_k = (tri.flat_kit_sec >= 0) ? tri.flat_kit_sec : int(floorf(interp1(v0.uv2[1], v1.uv2[1], v2.uv2[1]) + 0.5f));
            bool road_uv_valid = (road_sd.dot(road_sd) > 1e-6f) || (drsd_dx.len() + drsd_dy.len() > 1e-6f);
            float terrain_wet = sat(c0.y);
            if (!road_uv_valid && tri.flat_zone_id <= 1 && pri_k <= 5) {
                zone_id = ZONE_NATURAL;
                if (c2z > 0.001f && c2z <= 1.0f) {
                    terrain_wet = max(terrain_wet, sat(c2z));
                }
            }
            V2 tag_uv_v2{interp1(v0.uv[0], v1.uv[0], v2.uv[0]), interp1(v0.uv[1], v1.uv[1], v2.uv[1])};
            int lith_id_v2 = clamp(int(floorf(c0.x * 7.0f + 0.5f)), 0, 7);
            evaluateSurfaceArrayV2(
                pack, cfg, water_grid, world_pos, dp_dx, dp_dy, wn, cam_dist,
                road_sd, drsd_dx, drsd_dy, zone_id, grade_id, pri_k, sec_k,
                col4, terrain_wet, surf, tag_uv_v2, sat(c0.z), lith_id_v2, false, true,
                sat(c0.w), sat(c1.w)
            );
        } else if (tri.mat_flags & FLAG_SURFACE_ARRAY_V1_TERRAIN) {
            int pri_k = 0, sec_k = 0;
            float blend_w = 0.0f;
            mapTerrainV1Kits(c0, c1, world_pos.y, pri_k, sec_k, blend_w);
            int lith_id = clamp(int(floorf(c0.x * 7.0f + 0.5f)), 0, 7);
            // Verified surface.rs retaining masonry predicate: preserves Greyharbor (incl. Acropolis y=136..152m
            // & WATER_CHANNEL_STONE Basalt canals), Frostgate (y=204..224m) & Copperanvil (y=124..144m Basalt)
            // while rejecting alpine snow, coastal sand (lith_id == 5), and natural wilderness cliffs.
            constexpr float kRiserThresh = seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold;
            bool is_v1_alpine_snow = (lith_id != 1) && (world_pos.y >= 152.0f) && (sat(c1.w) > 0.18f) && (sat(c0.w) > 0.08f);
            bool is_v1_retaining_masonry = (lith_id != 5)
                && (sat(c0.w) <= 0.06f)
                && (sat(c1.w) >= 0.52f)
                && (sat(c1.x) <= 0.06f)
                && !is_v1_alpine_snow;
            bool steep_retaining_wall = (wn.y < kRiserThresh) && is_v1_retaining_masonry
                && (pri_k == seed_worldgen_tuning::kGroundRetainingMasonryPriorityKit);
            if ((wn.y < kRiserThresh) && !is_v1_retaining_masonry) {
                int fallback_rock_k = (lith_id == 6) ? 2 : 3;
                if (pri_k == seed_worldgen_tuning::kGroundRetainingMasonryPriorityKit) {
                    pri_k = fallback_rock_k;
                }
                if (sec_k == seed_worldgen_tuning::kGroundRetainingMasonryPriorityKit) {
                    sec_k = fallback_rock_k;
                }
            }
            // Keep wet intertidal coastal mudflats and volcanic basalt inside natural kits (<= 5)
            // instead of swapping to warm orange-terracotta frontage/root-loam kit 14.
            bool is_vertical_step_riser = (!steep_retaining_wall) && (!is_v1_alpine_snow) && (lith_id != 1)
                && (wn.y >= -0.001f && wn.y < seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold)
                && (pri_k <= 5)
                && (world_pos.y <= 5.5f && sat(c0.y) >= 0.55f);
            if (steep_retaining_wall) {
                pri_k = seed_worldgen_tuning::kGroundRiserKitRetainingPrimary;
                sec_k = seed_worldgen_tuning::kGroundRiserKitRetainingSecondary;
                blend_w = 0.30f;
            } else if (is_vertical_step_riser) {
                float strata_mix = sat(c0.z * 0.65f + (1.0f - sat(c0.w)) * 0.35f);
                pri_k = (pri_k == 2 || pri_k == 3)
                    ? 3
                    : seed_worldgen_tuning::kGroundRiserKitBedrockStrata;
                sec_k = 2;
                blend_w = clamp(0.28f + strata_mix * 0.32f, 0.28f, 0.60f);
            }
            V4 v1_col{1.0f, 1.0f, 1.0f, blend_w};
            evaluateSurfaceArrayV2(
                pack, cfg, water_grid, world_pos, dp_dx, dp_dy, wn, cam_dist,
                V2{0.0f, 0.0f}, V2{0.0f, 0.0f}, V2{0.0f, 0.0f},
                ZONE_NATURAL, 3, pri_k, sec_k, v1_col, sat(c0.y), surf,
                V2{0.0f, 0.0f}, sat(c0.z), lith_id, false, false,
                sat(c0.w), sat(c1.w)
            );
            if (steep_retaining_wall) {
                surf.kit_id = seed_worldgen_tuning::kGroundRiserKitRetainingPrimary;
            } else if (is_vertical_step_riser) {
                float patch_r = distantField(world_pos.x / 18.0f + world_pos.y * 0.14f, world_pos.z / 18.0f - 4.2f);
                V riser_tint = mixV(V{0.88f, 0.88f, 0.88f}, V{1.00f, 0.99f, 0.97f}, patch_r);
                surf.albedo = satV(surf.albedo * riser_tint);
                surf.ao = max(surf.ao, 0.84f);
            } else {
                bool v1_non_temperate = (lith_id == 1) || (lith_id == 4)
                    || epsilon1IsMarshSurfaceCpu(pri_k, lith_id, sat(c0.y), world_pos.y)
                    || (world_pos.y >= 160.0f && lith_id != 1);
                float soft_tint_gate = 1.0f - surf.steep_rock_w;
                // Do not mix baked beige/brown riser vertex colors onto draped green turf risers or alpine snow!
                float col4_gate = soft_tint_gate * (1.0f - surf.step_smooth_w) * (v1_non_temperate ? 0.0f : 1.0f);
                if (col4.x + col4.y + col4.z > 0.01f && col4_gate > 0.01f) {
                    surf.albedo = mixV(surf.albedo, V{col4.x, col4.y, col4.z}, 0.20f * col4_gate);
                }
                // 1:1 with GLSL alpha1_apply_v1_lush_turf_parity (temperate non-snow biomes only!)
                if (!v1_non_temperate) {
                    float v1_fold = groundNoise(world_pos.x * 0.028f + world_pos.y * 0.019f + 13.7f,
                                                world_pos.z * 0.028f - world_pos.y * 0.015f - 21.4f);
                    float v1_micro = 1.0f - smoothstepF(42.0f, 65.0f, cam_dist);
                    float patch_b = (cam_dist < 65.0f && v1_micro > 0.001f)
                        ? mixF(v1_fold, groundNoise(world_pos.x * 0.087f - 13.7f, world_pos.z * 0.087f + 4.9f), v1_micro)
                        : v1_fold;
                    float patch_m = 0.62f * v1_fold + 0.38f * patch_b;
                    float is_veg_kit = (pri_k == 0 || pri_k == 4) ? 1.0f : ((sec_k == 0 || sec_k == 4) ? blend_w * 0.65f : 0.0f);
                    bool gentle_turf_surface = (is_veg_kit > 0.05f) && (soft_tint_gate > 0.02f)
                        && (wn.y >= seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold || surf.step_smooth_w > 0.05f);
                    if (gentle_turf_surface) {
                        V lush_em{0.78f, 1.18f, 0.72f};
                        V warm_sun{1.16f, 1.14f, 0.78f};
                        V moss_pine_duff{0.115f, 0.175f, 0.054f};
                        V humus_warm{0.215f, 0.138f, 0.056f};
                        V veg_mul = mixV(lush_em, warm_sun, smoothstepF(0.28f, 0.78f, patch_m));
                        float v1_tundra_elev = smoothstepF(120.0f, 166.0f, world_pos.y);
                        float v1_rock_edge_w = (sec_k == 2 || sec_k == 3) ? sat(blend_w * 1.3f) : 0.0f;
                        float v1_dry_hi_desat = clamp(max(v1_tundra_elev * 0.75f, v1_rock_edge_w * 0.80f) * (1.0f - smoothstepF(0.32f, 0.68f, sat(c0.y))), 0.0f, 0.85f);
                        veg_mul = mixV(veg_mul, V{0.92f, 0.90f, 0.84f}, v1_dry_hi_desat);
                        V base_veg = surf.albedo * veg_mul;
                        if (pri_k == 4) {
                            V duff_col = mixV(humus_warm, moss_pine_duff, smoothstepF(0.20f, 0.72f, patch_m));
                            base_veg = mixV(base_veg, duff_col * (0.86f + 0.28f * patch_b), 0.58f);
                        }
                        float surf_w = (wn.y >= seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold) ? 1.0f : surf.step_smooth_w;
                        surf.albedo = satV(mixV(surf.albedo, base_veg, is_veg_kit * 0.80f * soft_tint_gate * surf_w));
                    }
                }
            }
        } else if (tri.mat_flags & FLAG_SURFACE_ARRAY_V1_CAPITAL) {
            V2 tag_uv{interp1(v0.uv[0], v1.uv[0], v2.uv[0]), interp1(v0.uv[1], v1.uv[1], v2.uv[1])};
            int mat_id = int(floorf(tag_uv.x + 0.5f));
            float role = sat(tag_uv.y);
            int cap_kit = mapCapitalV1Kit(mat_id, role);
            bool is_vertical_masonry = (wn.y < 0.55f);
            if (is_vertical_masonry && mat_id != 10 && mat_id != 7) {
                cap_kit = (mat_id == 9 || role >= 0.45f) ? 12 : 6;
            }
            int cap_zone = (mat_id == 6 && wn.y >= 0.55f) ? ZONE_PLAZA : ZONE_NATURAL;
            V4 v1_col{1.0f, 1.0f, 1.0f, 0.0f};
            if (is_vertical_masonry || mat_id == 7 || mat_id == 4) {
                float vsum = col4.x + col4.y + col4.z;
                if (vsum > 0.01f) {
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
                pack, cfg, water_grid, world_pos, dp_dx, dp_dy, wn, cam_dist,
                V2{0.0f, 0.0f}, V2{0.0f, 0.0f}, V2{0.0f, 0.0f},
                cap_zone, 0, cap_kit, cap_kit, v1_col, sat(c0.y), surf, tag_uv, 0.0f, 0, true
            );
            if (is_vertical_masonry && mat_id != 10 && mat_id != 7) {
                V warm_mul = (mat_id == 9 || role >= 0.45f) ? V{1.24f, 1.20f, 1.12f} : V{1.18f, 1.14f, 1.06f};
                surf.albedo = {
                    clamp(surf.albedo.x * warm_mul.x, 0.0f, 0.96f),
                    clamp(surf.albedo.y * warm_mul.y, 0.0f, 0.96f),
                    clamp(surf.albedo.z * warm_mul.z, 0.0f, 0.96f),
                };
            }
        } else if (tri.category == 3) {
            float sem_sum = c0.x + c0.y + c0.z + c0.w + c1.x + c1.y + c1.z + c1.w;
            if (sem_sum < 0.005f) {
                float sunward = max(wn.dot(cfg.sun_dir), 0.0f);
                float crown = sat(0.26f + 0.74f * sat(wn.y));
                V needles{sat(col4.x), sat(col4.y), sat(col4.z)};
                if (needles.x + needles.y + needles.z < 0.005f) {
                    needles = srgbToLinearV({0.14f, 0.32f, 0.14f});
                }
                V warm_scale = mixV(V{0.64f, 0.76f, 0.71f}, V{1.24f, 1.12f, 0.93f}, crown * (0.79f + 0.21f * sunward));
                surf.albedo = satV(needles * warm_scale);
                surf.world_normal = wn;
                surf.roughness = 0.95f;
                surf.metallic = 0.0f;
                surf.specular = 0.24f;
                surf.ao = mixF(0.56f, 1.0f, crown);
                surf.ao_light_affect = 0.22f;
                surf.kit_id = -1;
            } else {
                evaluateDistantHorizonPbr(cfg, world_pos, dp_dx, dp_dy, wn, col4, c0, c1, surf);
            }
        } else {
            if ((tri.mat_flags & FLAG_DOUBLE_SIDED) || wn.dot(ray_dir) > 0.0f) {
                if (wn.dot(ray_dir) > 0.0f) wn = wn * (-1.0f);
            }
            surf.albedo = {sat(col4.x), sat(col4.y), sat(col4.z)};
            surf.world_normal = wn;
            surf.roughness = clamp(tri.base_roughness, 0.05f, 0.96f);
            surf.metallic = sat(tri.base_metallic);
            surf.specular = 0.48f;
            surf.ao = clamp(tri.base_ao, 0.2f, 1.0f);
            surf.ao_light_affect = 0.20f;
            surf.kit_id = -1;
            // Capillary waterline darkening on bridge piers / masonry footings touching water
            if ((tri.category == 0 || tri.category == 7) && !water_grid.empty()) {
                float p_wy = 0.0f, p_hd = 1e9f;
                if (water_grid.queryLocalWaterY(world_pos, 3.2f, p_wy, p_hd)) {
                    float h_pier = world_pos.y - p_wy;
                    if (h_pier <= 0.52f && h_pier >= -5.0f) {
                        float pn = groundNoise(world_pos.x * 1.8f + 2.1f, world_pos.z * 1.8f - 3.7f);
                        float cap_lim = 0.40f + (pn - 0.5f) * 0.14f;
                        float p_wet = (h_pier <= 0.02f) ? 1.0f : (1.0f - smoothstepF(0.02f, max(0.14f, cap_lim), h_pier));
                        p_wet *= (1.0f - smoothstepF(1.6f, 3.2f, p_hd));
                        if (p_wet > 0.005f) {
                            surf.albedo = surf.albedo * mixF(1.0f, 0.58f, p_wet * (1.0f - surf.metallic * 0.65f));
                            surf.roughness = mixF(surf.roughness, 0.26f, p_wet * 0.85f);
                            surf.specular = mixF(surf.specular, 0.76f, p_wet * 0.80f);
                            surf.clearcoat = max(surf.clearcoat, p_wet * 0.34f);
                            surf.clearcoat_rough = 0.14f;
                        }
                    }
                }
            }
        }

        res.world_pos = world_pos;
        res.wn = wn;
        res.category = tri.category;
        res.owner_num_id = tri.owner_num_id;
        res.z = z;

        if (!compute_beauty) return res;

        V N = surf.world_normal;
        V geom_n = wn;
        V Vdir = ray_dir * (-1.0f);
        if (geom_n.dot(Vdir) < 0.0f) {
            if (tri.mat_flags & FLAG_DOUBLE_SIDED) {
                geom_n = geom_n * (-1.0f);
                if (N.dot(Vdir) < 0.0f) N = N * (-1.0f);
            } else {
                // Single-sided grazing terrain/surface: keep front-facing hemisphere instead of flipping upside down into earth
                geom_n = (geom_n + Vdir * (0.04f - geom_n.dot(Vdir))).unit();
            }
        }
        if (N.dot(Vdir) < 0.02f) {
            N = (N + Vdir * (0.04f - N.dot(Vdir))).unit();
        }

        // Honest CPU<->GPU shadow & contact AO parity: use exact world_pos with standard
        // cascade texel normal bias (ShadowCascade::visibility applies step * 0.75f along geom_n)
        // — strictly ZERO multi-meter lifts and ZERO artificial ss_ao floors!
        float ndotl_sun = sat(N.dot(cfg.sun_dir));
        float shadow_n_blend = max(surf.step_smooth_w * 0.96f, surf.steep_hill_riser_w * 0.75f);
        V shadow_geom_n = (shadow_n_blend > 0.01f) ? mixV(geom_n, N, shadow_n_blend).unit() : geom_n;
        float geom_ndotl = sat(shadow_geom_n.dot(cfg.sun_dir));
        bool filter_terrain_micro_steps = ((tri.mat_flags & (FLAG_SURFACE_ARRAY_V2 | FLAG_SURFACE_ARRAY_V1_TERRAIN)) != 0u)
            && (surf.kit_id >= 0 && surf.kit_id <= 5);
        float shadow_vis = 1.0f;
        if (cfg.sun_shadow_enabled && tri.category != 6 && ndotl_sun > 0.001f) {
            for (const auto& map : cascades) {
                float f = map.visibility(world_pos, shadow_geom_n, geom_ndotl, filter_terrain_micro_steps);
                if (f >= 0.0f) { shadow_vis = f; break; }
            }
        }

        float ss_ao = computeScreenContactAo(cfg, vis, x, y, z, geom_n, ray_dir);
        float combined_ao = clamp(surf.ao * ss_ao, 0.22f, 1.0f);
        float direct_ao = mixF(1.0f, combined_ao, surf.ao_light_affect);

        V sun_rad = cfg.sun_color_lin * (cfg.sun_energy * kPi * 0.72f * shadow_vis * direct_ao);
        V direct_col = evalGgxDirect(
            N, Vdir, cfg.sun_dir, sun_rad,
            surf.albedo, surf.roughness, surf.metallic, surf.specular,
            surf.clearcoat, surf.clearcoat_rough
        );

        for (size_t li = 0; li < cfg.lights.size(); li++) {
            const auto& l = cfg.lights[li];
            V to_l = l.pos - world_pos;
            float d2 = to_l.len2();
            if (d2 >= l.range * l.range) continue;
            float d = sqrtf(max(1e-5f, d2));
            V Ldir = to_l * (1.0f / d);
            float dist_att = powf(sat(1.0f - d / max(l.range, 1e-4f)), max(0.25f, l.attenuation));
            float inv_sq = 1.0f / (1.0f + 0.11f * d2);
            float spot_att = 1.0f;
            float spot_vis = 1.0f;
            if (l.type == 1) {
                float cos_a = (Ldir * (-1.0f)).dot(l.dir);
                if (cos_a <= l.spot_cos_outer) continue;
                float cos_inner = mixF(1.0f, l.spot_cos_outer, 0.65f);
                spot_att = powf(sat((cos_a - l.spot_cos_outer) / max(1e-4f, cos_inner - l.spot_cos_outer)), max(0.25f, l.spot_attenuation));
                for (const auto& sm : spot_maps) {
                    if (sm.light_index == int(li)) {
                        spot_vis = sm.visibility(world_pos, geom_n, 0.09f);
                        break;
                    }
                }
                if (spot_vis <= 0.001f) continue;
            }
            float sign_e = l.negative ? -1.0f : 1.0f;
            V l_rad = l.color * (l.energy * sign_e * dist_att * inv_sq * spot_att * spot_vis * kPi * 1.15f * direct_ao);
            V contrib = evalGgxDirect(
                N, Vdir, Ldir, l_rad,
                surf.albedo, surf.roughness, surf.metallic, surf.specular,
                surf.clearcoat, surf.clearcoat_rough
            );
            direct_col = direct_col + contrib;
            if ((cfg.is_night || has_interior_pack) && sign_e > 0.0f) {
                float bounce_k = (l.type == 1) ? (0.045f * spot_vis) : 0.055f;
                V bounce = l_rad * surf.albedo * (bounce_k * kInvPi * combined_ao);
                direct_col = direct_col + bounce;
            }
        }

        float hemi_t = sat(N.y * 0.5f + 0.5f);
        V sky_irr = mixV(cfg.ground_horizon_lin, mixV(cfg.sky_horizon_lin, cfg.sky_top_lin, 0.55f), hemi_t) * cfg.sky_energy;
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
        // Physically grounded indirect sunlit terrace bounce onto vertical natural terrain step risers
        // (self-shadowed beveled steps retain indirect terrace bounce instead of crushing to pitch-navy barcodes;
        // sunlit beveled risers stay neutral with zero over-brightening).
        if ((tri.mat_flags & (FLAG_SURFACE_ARRAY_V2 | FLAG_SURFACE_ARRAY_V1_TERRAIN))
            && wn.y < seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold
            && cfg.daylight_factor > 0.05f && cfg.sun_energy > 0.1f) {
            float riser_bounce_gate = max(1.0f - surf.step_smooth_w, (1.0f - shadow_vis) * 0.85f);
            if (riser_bounce_gate > 0.005f) {
                int bounce_lith = clamp(int(floorf(c0.x * 7.0f + 0.5f)), 0, 7);
                bool neutral_bounce = (bounce_lith == 1 || bounce_lith == 4 || surf.kit_id == 2 || surf.kit_id == 3 || surf.kit_id == 5);
                V bounce_tint = neutral_bounce ? V{0.92f, 0.92f, 0.90f} : V{0.86f, 0.90f, 0.74f};
                float bounce_vis = clamp(0.50f + 0.50f * combined_ao, 0.40f, 1.0f);
                V meadow_bounce_irr = cfg.sun_color_lin * bounce_tint * (cfg.sun_energy * 0.19f * cfg.daylight_factor * bounce_vis * riser_bounce_gate);
                amb_diff = amb_diff + (V{1.0f, 1.0f, 1.0f} - F_env) * (1.0f - surf.metallic) * surf.albedo * meadow_bounce_irr;
            }
        }
        V amb_spec = F_env * refl_env * (0.45f + 0.55f * combined_ao) * (1.0f - 0.55f * surf.roughness);
        if (surf.clearcoat > 0.005f) {
            float f_cc = (0.04f + 0.96f * powf(1.0f - ndotv, 5.0f)) * surf.clearcoat;
            amb_spec = amb_spec + refl_sharp * (f_cc * (1.0f - surf.clearcoat_rough));
        }

        V hdr = direct_col + amb_diff + amb_spec + surf.albedo * surf.emission;

        if (!spot_maps.empty()) {
            float ray_len = min((world_pos - cfg.eye).len(), 14.0f);
            if (ray_len > 0.45f) {
                constexpr int kVolSteps = 14;
                float dt_step = ray_len / float(kVolSteps);
                float jitter = fmodf(float(x * 73 + y * 151), 19.0f) / 19.0f;
                V vol_acc{0.0f, 0.0f, 0.0f};
                for (int s = 0; s < kVolSteps; s++) {
                    float t_s = (float(s) + jitter) * dt_step;
                    V sp = cfg.eye + ray_dir * t_s;
                    for (const auto& sm : spot_maps) {
                        const auto& l = cfg.lights[sm.light_index];
                        V from_l = sp - l.pos;
                        float d2 = from_l.len2();
                        if (d2 < 0.16f || d2 >= l.range * l.range) continue;
                        float d = sqrtf(d2);
                        float cos_a = from_l.dot(l.dir) / d;
                        if (cos_a <= l.spot_cos_outer) continue;
                        float cone = sat((cos_a - l.spot_cos_outer) / max(1e-4f, 1.0f - l.spot_cos_outer));
                        if (sm.visibilityPoint(sp) <= 0.5f) continue;
                        float dist_f = sat(1.0f - d / max(l.range, 1.0f));
                        float phase = 0.30f + 0.70f * powf(sat(ray_dir.dot(l.dir) * 0.5f + 0.5f), 2.2f);
                        vol_acc = vol_acc + l.color * (l.energy * powf(cone, 1.85f) * dist_f * phase * dt_step * 0.0052f);
                    }
                }
                hdr = hdr + vol_acc;
            }
        }

        res.hdr = hdr;
        return res;
    };

    auto writePixelOutputs = [&](size_t p3, const SurfaceEval& surf, uint32_t owner_num_id, float z, V hdr_for_beauty, V world_pos, V ray_dir) {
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
            auto oc = ownerColor(owner_num_id);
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
        if (cfg.aov_mask & AOV_BEAUTY) {
            V air_lin;
            float fog_alpha = 0.0f;
            evalAerialPerspective(cfg, world_pos, ray_dir, air_lin, fog_alpha);
            if (fog_alpha > 0.0005f) {
                hdr_for_beauty = mixV(hdr_for_beauty, air_lin, fog_alpha);
            }
            V srgb = agxTonemap(hdr_for_beauty, cfg.tonemap_exposure, cfg.contrast, cfg.saturation);
            out_beauty[p3]     = floatToByte(srgb.x);
            out_beauty[p3 + 1] = floatToByte(srgb.y);
            out_beauty[p3 + 2] = floatToByte(srgb.z);
        }
    };

    auto shadeRows = [&](int y_begin, int y_end) {
        const bool want_beauty = (cfg.aov_mask & AOV_BEAUTY) != 0;
        for (int y = y_begin; y < y_end; y++) {
            int row_base = y * cfg.W;
            for (int x = 0; x < cfg.W; x++) {
                int idx = row_base + x;
                size_t p3 = size_t(idx) * 3;
                const VisPixel& vp = vis[idx];
                const VisPixel& wvp = water_vis[idx];
                V ray = cfg.fwd
                    + cfg.rightV * ((x + 0.5f - cfg.W * 0.5f) / cfg.focal)
                    + cfg.up * ((cfg.H * 0.5f - y - 0.5f) / cfg.focal);
                V ray_dir = ray.unit();

                bool has_opaque = (vp.draw_idx != 0xFFFFFFFFu && vp.z < 1e8f);
                bool has_water_front = any_water_in_scene && (wvp.draw_idx != 0xFFFFFFFFu && wvp.z < 1e8f) && (!has_opaque || wvp.z < vp.z);

                if (!has_opaque && !has_water_front) {
                    if (want_beauty) {
                        V hdr = sampleLivingSkyLinear(cfg, cloud_noise, ray_dir, true);
                        V srgb = agxTonemap(hdr, cfg.tonemap_exposure, cfg.contrast, cfg.saturation);
                        out_beauty[p3]     = floatToByte(srgb.x);
                        out_beauty[p3 + 1] = floatToByte(srgb.y);
                        out_beauty[p3 + 2] = floatToByte(srgb.z);
                    }
                    continue;
                }

                if (!has_water_front) {
                    OpaqueHitResult op = shadeOpaqueHit(x, y, vp, ray_dir, want_beauty);
                    writePixelOutputs(p3, op.surf, op.owner_num_id, op.z, op.hdr, op.world_pos, ray_dir);
                    continue;
                }

                // Two-layer physically grounded water shading over actual submerged riverbed & bridge piers
                const DrawTri& wdt = draw_tris[wvp.draw_idx];
                const V5Triangle& wtri = wdt.tri;
                const V5Vertex& wv0 = wtri.v[0];
                const V5Vertex& wv1 = wtri.v[1];
                const V5Vertex& wv2 = wtri.v[2];
                float wb = wvp.b, wc = wvp.c, wt = 1.0f - wb - wc;
                float ww0 = wdt.a[0].z, ww1 = wdt.a[1].z, ww2 = wdt.a[2].z;
                float wz = wvp.z;
                float wpt = wt * ww0 * wz, wpb = wb * ww1 * wz, wpc = wc * ww2 * wz;
                auto winterp = [&](float f0, float f1, float f2) -> float {
                    return f0 * wpt + f1 * wpb + f2 * wpc;
                };

                V water_pos{
                    winterp(wv0.p[0], wv1.p[0], wv2.p[0]),
                    winterp(wv0.p[1], wv1.p[1], wv2.p[1]),
                    winterp(wv0.p[2], wv1.p[2], wv2.p[2]),
                };
                V water_wn = V{
                    winterp(wv0.n[0], wv1.n[0], wv2.n[0]),
                    winterp(wv0.n[1], wv1.n[1], wv2.n[1]),
                    winterp(wv0.n[2], wv1.n[2], wv2.n[2]),
                }.unit();
                if (water_wn.y < 0.0f) water_wn = water_wn * (-1.0f);
                V4 w_col4{
                    winterp(wv0.col4[0], wv1.col4[0], wv2.col4[0]),
                    winterp(wv0.col4[1], wv1.col4[1], wv2.col4[1]),
                    winterp(wv0.col4[2], wv1.col4[2], wv2.col4[2]),
                    winterp(wv0.col4[3], wv1.col4[3], wv2.col4[3]),
                };
                V2 w_uv2{
                    winterp(wv0.uv2[0], wv1.uv2[0], wv2.uv2[0]),
                    winterp(wv0.uv2[1], wv1.uv2[1], wv2.uv2[1]),
                };

                OpaqueHitResult under;
                if (has_opaque) {
                    under = shadeOpaqueHit(x, y, vp, ray_dir, want_beauty);
                }

                // Exact UV2 shoreline presence check with CSR WaterTriGrid fallback (zero magic 5.5m depth!)
                bool tri_has_shore = (
                    fabsf(wv0.uv2[0]) > 1e-4f || fabsf(wv0.uv2[1]) > 1e-4f ||
                    fabsf(wv1.uv2[0]) > 1e-4f || fabsf(wv1.uv2[1]) > 1e-4f ||
                    fabsf(wv2.uv2[0]) > 1e-4f || fabsf(wv2.uv2[1]) > 1e-4f
                );
                V2 eff_uv2 = w_uv2;
                bool has_vertex_shore_attr = tri_has_shore;
                if (!has_vertex_shore_attr) {
                    WaterSample ws;
                    if (water_grid.sample(water_pos.x, water_pos.z, ws) && ws.has_shore) {
                        eff_uv2 = V2{ws.shore_u, ws.depth_v};
                        has_vertex_shore_attr = true;
                    }
                }
                if (!has_vertex_shore_attr) {
                    water_missing_shore.fetch_add(1, std::memory_order_relaxed);
                }

                float traced_bed_depth_m = has_opaque
                    ? max(0.0f, water_pos.y - under.world_pos.y)
                    : (has_scene_opaque_floor ? max(0.0f, water_pos.y - scene_min_opaque_y) : 0.0f);
                float raw_depth_m = has_opaque
                    ? traced_bed_depth_m
                    : ((has_vertex_shore_attr && eff_uv2.x > 0.02f) ? eff_uv2.x : traced_bed_depth_m);
                float ray_path = has_opaque
                    ? max(0.02f, (under.world_pos - water_pos).len())
                    : max(raw_depth_m * 1.45f, 0.02f);

                // Organic meandering waterline edge in the ultra-shallow feather zone (no razor-straight geometric seam).
                // Scale edge perturbation by raw_depth_m so gently sloping shallow marsh pond banks (0.04..0.16m)
                // feather smoothly into wet mud without punching jagged opaque holes, while keeping accidental
                // coplanar z-fighting puddles (raw_depth_m <= 0.02m) cleanly discarded.
                float edge_n = (groundFbm2(water_pos.x * 1.15f + 2.3f, water_pos.z * 1.15f - 4.1f) - 0.5f) * 0.16f
                             + (groundNoise(water_pos.x * 3.40f - 1.7f, water_pos.z * 3.40f + 5.9f) - 0.5f) * 0.06f;
                float edge_zone = 1.0f - smoothstepF(0.02f, 0.24f, raw_depth_m);
                float raw_pert = raw_depth_m + edge_n * edge_zone * smoothstepF(0.015f, 0.08f, raw_depth_m);
                float depth_m = (raw_depth_m > 0.035f) ? max(raw_depth_m * 0.30f, raw_pert) : max(0.0f, raw_pert);

                if (has_opaque && raw_depth_m <= 0.02f) {
                    writePixelOutputs(p3, under.surf, under.owner_num_id, under.z, under.hdr, under.world_pos, ray_dir);
                    continue;
                }

                float cam_dist = (water_pos - cfg.eye).len();
                V view_to_cam = ray_dir * (-1.0f);
                WaterWaveEval wave_eval = evalCpuWaterWaves(cfg, water_pos, water_wn, view_to_cam, cam_dist);
                V N_w = wave_eval.normal;
                float spec_rough = wave_eval.alpha;

                // 3-stop Beer-Lambert depth-graded water volume tint
                V col_shallow = srgbToLinearV({0.14f, 0.50f, 0.52f});
                V col_mid     = srgbToLinearV({0.055f, 0.26f, 0.33f});
                V col_deep    = srgbToLinearV({0.022f, 0.11f, 0.19f});
                float t_mid = smoothstepF(0.14f, 1.45f, depth_m);
                float t_deep = smoothstepF(1.15f, 4.20f, depth_m);
                V vol_albedo = mixV(mixV(col_shallow, col_mid, t_mid), col_deep, t_deep);

                // Organic lacy shoreline foam & bridge pier / obstacle contact wake foam
                float fn1 = groundFbm2(water_pos.x * 2.2f + 1.9f, water_pos.z * 2.2f - 3.3f);
                float fn2 = groundNoise(water_pos.x * 6.8f - 4.7f, water_pos.z * 6.8f + 2.1f);
                float froth = fn1 * 0.58f + fn2 * 0.42f;
                float lap_band = 0.5f + 0.5f * sinf(depth_m * 22.0f + fn1 * 5.2f);
                float shore_zone = 1.0f - smoothstepF(0.02f, 0.56f, depth_m);
                float edge_contact = (1.0f - smoothstepF(0.006f, 0.11f, depth_m)) * smoothstepF(0.26f, 0.58f, froth);
                float lacy_foam = smoothstepF(0.50f, 0.78f, froth * 0.72f + lap_band * 0.34f) * shore_zone;
                float shore_foam = sat(max(edge_contact * 0.78f, lacy_foam * 0.72f));

                // Include vertex shoreline attributes ONLY when mesh carries SeedShorelineMesh UV2 shoreline data
                if (has_vertex_shore_attr && w_col4.w > 0.001f) {
                    shore_foam = sat(max(shore_foam, w_col4.x * smoothstepF(0.28f, 0.76f, froth) * 0.85f));
                }

                // Bridge pier / quay piling contact bow-wave & trailing wake detection
                float pier_foam = 0.0f;
                if (has_opaque && (under.category == 0 || under.category == 7 || under.category == 5)
                    && fabsf(under.wn.y) < 0.45f && depth_m < 1.15f) {
                    float p_prox = 1.0f - smoothstepF(0.04f, 0.95f, depth_m);
                    pier_foam = max(pier_foam, p_prox * smoothstepF(0.36f, 0.76f, froth * 0.85f + 0.15f) * 0.76f);
                }
                {
                    float wl_f = hypotf(cfg.wind_direction.x, cfg.wind_direction.z);
                    V2 flow_xz = (wl_f > 1e-4f) ? V2{cfg.wind_direction.x / wl_f, cfg.wind_direction.z / wl_f} : V2{0.80f, 0.60f};
                    static constexpr int kPierOff[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {-1, 1}, {1, -1}, {-1, -1}};
                    static constexpr int kPierRadii[3] = {2, 4, 7};
                    for (int ri = 0; ri < 3; ri++) {
                        int rad = kPierRadii[ri];
                        for (int di = 0; di < 8; di++) {
                            int nx = x + kPierOff[di][0] * rad;
                            int ny = y + kPierOff[di][1] * rad;
                            if (nx < 0 || nx >= cfg.W || ny < 0 || ny >= cfg.H) continue;
                            const VisPixel& nvp = vis[ny * cfg.W + nx];
                            if (nvp.draw_idx == 0xFFFFFFFFu || nvp.z >= 1e8f) continue;
                            if (nvp.z > wz + 1.4f) continue;
                            const V5Triangle& ntri = draw_tris[nvp.draw_idx].tri;
                            if (ntri.category != 0 && ntri.category != 7 && ntri.category != 5) continue;
                            if (ntri.mat_flags & (FLAG_SURFACE_ARRAY_V1_TERRAIN)) continue;
                            float ny_avg = (ntri.v[0].n[1] + ntri.v[1].n[1] + ntri.v[2].n[1]) * (1.0f / 3.0f);
                            if (fabsf(ny_avg) > 0.45f) continue;
                            V nray = cfg.fwd
                                + cfg.rightV * ((nx + 0.5f - cfg.W * 0.5f) / cfg.focal)
                                + cfg.up * ((cfg.H * 0.5f - ny - 0.5f) / cfg.focal);
                            V np = cfg.eye + nray * nvp.z;
                            if (fabsf(np.y - water_pos.y) > 0.65f) continue;
                            V d_vec = water_pos - np;
                            float wdist = hypotf(d_vec.x, d_vec.z);
                            if (wdist < 1.45f) {
                                float collar = 1.0f - smoothstepF(0.06f, 0.72f, wdist);
                                float inv_wd = 1.0f / max(wdist, 0.05f);
                                float down_dot = (d_vec.x * flow_xz.x + d_vec.z * flow_xz.y) * inv_wd;
                                float wake_tail = smoothstepF(0.18f, 0.85f, down_dot) * (1.0f - smoothstepF(0.22f, 1.45f, wdist)) * 0.60f;
                                float pf = max(collar, wake_tail) * smoothstepF(0.36f, 0.78f, froth * 0.85f + 0.14f) * 0.78f;
                                pier_foam = max(pier_foam, pf);
                            }
                        }
                    }
                }
                if (has_vertex_shore_attr && w_col4.y > 0.01f) {
                    pier_foam = max(pier_foam, w_col4.y * smoothstepF(0.34f, 0.78f, froth) * 0.74f);
                }
                float total_foam = sat(max(shore_foam, pier_foam));
                V foam_albedo = srgbToLinearV({0.90f, 0.94f, 0.96f});

                SurfaceEval wsurf;
                wsurf.albedo = mixV(vol_albedo, foam_albedo, total_foam);
                wsurf.world_normal = N_w;
                wsurf.roughness = mixF(spec_rough, 0.74f, total_foam);
                wsurf.metallic = 0.0f;
                wsurf.specular = mixF(0.92f, 0.40f, total_foam);
                wsurf.ao = 1.0f;
                wsurf.kit_id = -1;

                V water_hdr{0.0f, 0.0f, 0.0f};
                if (want_beauty) {
                    V Vdir = ray_dir * (-1.0f);
                    if (N_w.dot(Vdir) < 0.0f) N_w = N_w * (-1.0f);

                    float water_shadow_vis = 1.0f;
                    if (cfg.sun_shadow_enabled && cfg.sun_dir.y > 0.005f) {
                        for (const auto& map : cascades) {
                            float f = map.visibility(water_pos, water_wn, sat(water_wn.dot(cfg.sun_dir)));
                            if (f >= 0.0f) { water_shadow_vis = f; break; }
                        }
                    }

                    // True 3-stop Beer-Lambert absorption + sunlit shallow riverbed caustics
                    float opt_path = min(ray_path, max(depth_m * 1.38f, 0.02f));
                    V sigma_a{0.42f, 0.15f, 0.09f};
                    V beer_tr{expf(-sigma_a.x * opt_path), expf(-sigma_a.y * opt_path), expf(-sigma_a.z * opt_path)};

                    V sky_irr_w = mixV(cfg.sky_horizon_lin, cfg.sky_top_lin, 0.55f);
                    V water_env_light = mixV(cfg.ambient_color_lin, sky_irr_w, cfg.ambient_sky_contrib) * (cfg.ambient_energy * 0.95f);
                    V water_sun_light = cfg.sun_color_lin * (cfg.sun_energy * 0.72f * sat(N_w.dot(cfg.sun_dir)) * water_shadow_vis);
                    V volume_lit = vol_albedo * (water_env_light + water_sun_light * 0.88f);

                    V under_lit = under.hdr;
                    if (has_opaque && depth_m < 1.95f && !cfg.is_night && cfg.daylight_factor > 0.05f && water_shadow_vis > 0.05f) {
                        float caustic = evalCpuWaterCaustics(under.world_pos, N_w, cfg.time_sec);
                        float c_gate = smoothstepF(0.04f, 0.22f, depth_m)
                            * (1.0f - smoothstepF(0.90f, 1.95f, depth_m))
                            * water_shadow_vis * sat(cfg.daylight_factor) * sat(under.wn.y);
                        under_lit = under_lit + cfg.sun_color_lin * (caustic * c_gate * 0.52f * cfg.sun_energy) * under.surf.albedo;
                    }

                    V transmitted = has_opaque ? (under_lit * beer_tr) : V{0.0f, 0.0f, 0.0f};
                    V inscatter = volume_lit * (V{1.0f, 1.0f, 1.0f} - beer_tr * (has_opaque ? 0.88f : 0.0f));
                    V water_body = transmitted + inscatter;

                    // Grounded Schlick Fresnel reflection using Nyquist-filtered wave normal & alpha-driven sky lookup
                    float ndotv = clamp(N_w.dot(Vdir), seed_water_waves::kWaterMinCosView, 1.0f);
                    float f0 = seed_worldgen_tuning::kWaterFresnelF0;
                    float fresnel_cap = cfg.is_night ? seed_worldgen_tuning::kWaterNightFresnelCap : 0.72f;
                    float fresnel = clamp(f0 + (1.0f - f0) * powf(1.0f - ndotv, 5.0f), f0, fresnel_cap);
                    float shore_alpha = has_opaque ? smoothstepF(0.006f, 0.105f, depth_m) : 1.0f;
                    fresnel *= mixF(0.24f, 1.0f, shore_alpha);

                    V Rdir = Vdir * (-1.0f) + N_w * (2.0f * N_w.dot(Vdir));
                    V R_sky = (Rdir.y < 0.015f) ? V{Rdir.x, 0.018f, Rdir.z}.unit() : Rdir;
                    V sky_refl_sharp = sampleLivingSkyLinear(cfg, cloud_noise, R_sky, false);
                    V sky_refl_soft = sampleSkyDomeLinear(cfg, R_sky);
                    // Roughness-driven sky prefilter lookup (replaces legacy fixed 50% flat sky mix)
                    float refl_soft_w = smoothstepF(seed_worldgen_tuning::kWaterBaseRoughnessAlpha0, 0.36f, spec_rough);
                    float refl_irr_w = smoothstepF(0.28f, 0.82f, spec_rough);
                    V sky_refl = mixV(sky_refl_sharp, sky_refl_soft, refl_soft_w);
                    sky_refl = mixV(sky_refl, sky_irr_w, refl_irr_w * 0.55f);

                    float bank_angle = 1.0f - smoothstepF(0.01f, 0.24f, max(0.0f, Rdir.y));
                    float bank_prox = has_opaque ? (1.0f - smoothstepF(0.45f, 3.40f, depth_m)) : 0.22f;
                    V bank_env_col = mixV(srgbToLinearV({0.10f, 0.18f, 0.085f}), cfg.ground_horizon_lin * 0.72f, 0.42f)
                                   * (cfg.ambient_energy * 0.82f + cfg.sun_energy * 0.28f * water_shadow_vis);
                    V water_refl = mixV(sky_refl, bank_env_col, bank_angle * (0.36f + 0.50f * bank_prox));
                    // Shade reflection gently under bridge arches / bank overhang shadows
                    water_refl = water_refl * mixF(0.56f, 1.0f, water_shadow_vis);

                    // Bounded GGX sun specular sparkle across silky wavelets
                    V sun_glint{0.0f, 0.0f, 0.0f};
                    if (!cfg.is_night && water_shadow_vis > 0.01f && cfg.sun_dir.y > 0.01f) {
                        sun_glint = evalGgxDirect(
                            N_w, Vdir, cfg.sun_dir,
                            cfg.sun_color_lin * (cfg.sun_energy * 1.10f * water_shadow_vis),
                            V{0.0f, 0.0f, 0.0f}, spec_rough, 0.0f, 0.90f, 0.0f, 0.1f
                        );
                        sun_glint = {min(sun_glint.x, 2.0f), min(sun_glint.y, 2.0f), min(sun_glint.z, 2.0f)};
                    }

                    water_hdr = mixV(water_body, water_refl, fresnel) + sun_glint;

                    if (total_foam > 0.005f) {
                        V foam_lit = foam_albedo * (water_env_light * 1.05f + cfg.sun_color_lin * (cfg.sun_energy * 0.78f * sat(N_w.dot(cfg.sun_dir)) * water_shadow_vis));
                        water_hdr = mixV(water_hdr, foam_lit, total_foam * 0.78f);
                    }

                    if (has_opaque && shore_alpha < 0.999f) {
                        water_hdr = mixV(under.hdr, water_hdr, shore_alpha);
                    }
                }

                writePixelOutputs(p3, wsurf, wtri.owner_num_id, wz, water_hdr, water_pos, ray_dir);
            }
        }
    };

    // Deterministic parallel shading: every pixel writes to its own unique index.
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

    uint64_t missing_shore_count = water_missing_shore.load(std::memory_order_relaxed);
    if (missing_shore_count > 0) {
        cerr << "V5-04: water_missing_shore=" << missing_shore_count << "\n";
        if (strictWater) {
            cerr << "V5-04: --strict-water failed (water_missing_shore > 0)\n";
            return 19;
        }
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

int runSelfTest() {
    // 1. Validate generated SSOT headers match expected tuning invariants
    if (seed_water_waves::kWaterWaveCount != 8 ||
        fabsf(seed_worldgen_tuning::kWaterTriGridCellM - 32.0f) > 1e-4f ||
        fabsf(seed_worldgen_tuning::kGroundVerticalRiserNormalYThreshold - 0.55f) > 1e-4f ||
        seed_worldgen_tuning::kGroundRiserKitRootLoam != 14 ||
        seed_worldgen_tuning::kGroundRiserKitBedrockStrata != 1 ||
        seed_worldgen_tuning::kGroundRetainingMasonryPriorityKit != 7) {
        cerr << "SELF_TEST_FAIL: generated tuning header mismatch\n";
        return 31;
    }

    // 2. Build multi-body unbounded WaterTriGrid spanning > 2720m x 900m with > 200 distinct bodies
    //    (proves no 128-region cap, no 48m bbox cap, shoreline-over-sheet priority, and giant-tri overflow).
    WaterTriGrid grid;
    auto pushQuad = [&](float x0, float z0, float x1, float z1, float y,
                        float u00, float v00, float u10, float v10,
                        float u11, float v11, float u01, float v01,
                        uint32_t body_id) {
        V5Triangle t1{};
        t1.category = 1;
        t1.owner_num_id = body_id;
        t1.v[0].p[0] = x0; t1.v[0].p[1] = y; t1.v[0].p[2] = z0; t1.v[0].uv2[0] = u00; t1.v[0].uv2[1] = v00;
        t1.v[1].p[0] = x1; t1.v[1].p[1] = y; t1.v[1].p[2] = z0; t1.v[1].uv2[0] = u10; t1.v[1].uv2[1] = v10;
        t1.v[2].p[0] = x1; t1.v[2].p[1] = y; t1.v[2].p[2] = z1; t1.v[2].uv2[0] = u11; t1.v[2].uv2[1] = v11;
        grid.addTriangle(t1);

        V5Triangle t2{};
        t2.category = 1;
        t2.owner_num_id = body_id;
        t2.v[0].p[0] = x0; t2.v[0].p[1] = y; t2.v[0].p[2] = z0; t2.v[0].uv2[0] = u00; t2.v[0].uv2[1] = v00;
        t2.v[1].p[0] = x1; t2.v[1].p[1] = y; t2.v[1].p[2] = z1; t2.v[1].uv2[0] = u11; t2.v[1].uv2[1] = v11;
        t2.v[2].p[0] = x0; t2.v[2].p[1] = y; t2.v[2].p[2] = z1; t2.v[2].uv2[0] = u01; t2.v[2].uv2[1] = v01;
        grid.addTriangle(t2);
    };

    // Harbor open sheet (600m x 360m, no UV2) + overlapping shoreline band (with UV2)
    for (int iz = 0; iz < 12; iz++) {
        for (int ix = 0; ix < 20; ix++) {
            float x0 = -300.0f + ix * 30.0f;
            float z0 = -180.0f + iz * 30.0f;
            pushQuad(x0, z0, x0 + 30.0f, z0 + 30.0f, 0.0f, 0, 0, 0, 0, 0, 0, 0, 0, 1001u);
        }
    }
    for (int ix = 0; ix < 40; ix++) {
        float x0 = -280.0f + ix * 14.0f;
        float z0 = -180.0f;
        pushQuad(x0, z0, x0 + 14.0f, z0 + 16.0f, 0.0f,
                 0.2f, 0.0f, 0.4f, 0.1f, 3.8f, 16.0f, 3.6f, 15.9f, 1002u);
    }
    // Winding river corridor across 2720m span at varied elevation
    for (int seg = 0; seg < 68; seg++) {
        float x0 = -1360.0f + seg * 40.0f;
        float x1 = x0 + 40.0f;
        float zc0 = 180.0f + sinf(float(seg) * 0.18f) * 90.0f;
        float zc1 = 180.0f + sinf(float(seg + 1) * 0.18f) * 90.0f;
        float y = 12.0f + float(seg) * 0.12f;
        V5Triangle a{}, b{};
        a.category = 1; a.owner_num_id = 2000u + uint32_t(seg);
        b.category = 1; b.owner_num_id = 2000u + uint32_t(seg);
        a.v[0].p[0] = x0; a.v[0].p[1] = y; a.v[0].p[2] = zc0 - 18.0f; a.v[0].uv2[0] = 0.4f; a.v[0].uv2[1] = 0.2f;
        a.v[1].p[0] = x1; a.v[1].p[1] = y; a.v[1].p[2] = zc1 - 18.0f; a.v[1].uv2[0] = 0.5f; a.v[1].uv2[1] = 0.3f;
        a.v[2].p[0] = x1; a.v[2].p[1] = y; a.v[2].p[2] = zc1 + 18.0f; a.v[2].uv2[0] = 3.2f; a.v[2].uv2[1] = 17.5f;
        b.v[0] = a.v[0];
        b.v[1] = a.v[2];
        b.v[2].p[0] = x0; b.v[2].p[1] = y; b.v[2].p[2] = zc0 + 18.0f; b.v[2].uv2[0] = 3.1f; b.v[2].uv2[1] = 17.2f;
        grid.addTriangle(a);
        grid.addTriangle(b);
    }
    // 220 distinct small ponds across the map (proves zero 128-region cap)
    for (int p = 0; p < 220; p++) {
        float px = -1300.0f + float(p % 22) * 118.0f;
        float pz = -420.0f + float(p / 22) * 85.0f;
        float py = 2.0f + float(p % 13) * 1.15f;
        pushQuad(px, pz, px + 14.0f, pz + 11.0f, py,
                 0.3f, 0.1f, 0.8f, 0.5f, 1.9f, 5.4f, 1.2f, 4.9f, 3000u + uint32_t(p));
    }
    // Large outer-sea triangle exercising large_tri_ids overflow path
    pushQuad(-1360.0f, -450.0f, -660.0f, -150.0f, -0.5f,
             12.0f, 120.0f, 8.0f, 80.0f, 9.0f, 90.0f, 13.0f, 130.0f, 9001u);

    grid.build();

    // 10,000-point deterministic CSR vs brute-force parity test
    uint32_t rng = 0x5EED2026u;
    auto nextF = [&]() -> float {
        rng ^= rng << 13;
        rng ^= rng >> 17;
        rng ^= rng << 5;
        return float(rng & 0x00FFFFFFu) / 16777216.0f;
    };

    constexpr int kTestPoints = 10000;
    int hits = 0;
    int misses = 0;
    int mismatches = 0;
    for (int i = 0; i < kTestPoints; i++) {
        float px = 0.0f, pz = 0.0f;
        if (i < 500) {
            // Exact grid cell boundaries
            int cx = int(nextF() * float(grid.nx + 2)) - 1;
            int cz = int(nextF() * float(grid.nz + 2)) - 1;
            px = grid.origin_x + float(cx) * grid.cellSize();
            pz = grid.origin_z + float(cz) * grid.cellSize();
        } else {
            px = -1420.0f + nextF() * 2840.0f;
            pz = -490.0f + nextF() * 980.0f;
        }
        WaterSample s_csr{}, s_bf{};
        bool h_csr = grid.sample(px, pz, s_csr);
        bool h_bf = grid.sampleBruteForce(px, pz, s_bf);
        if (h_csr != h_bf) {
            mismatches++;
            continue;
        }
        if (h_csr) {
            hits++;
            if (s_csr.body != s_bf.body ||
                s_csr.has_shore != s_bf.has_shore ||
                fabsf(s_csr.shore_u - s_bf.shore_u) > 1e-6f ||
                fabsf(s_csr.depth_v - s_bf.depth_v) > 1e-6f ||
                fabsf(s_csr.water_y - s_bf.water_y) > 1e-6f) {
                mismatches++;
            }
        } else {
            misses++;
        }
    }

    if (mismatches > 0 || hits < 1500 || misses < 1000) {
        cerr << "SELF_TEST_FAIL: WaterTriGrid parity mismatches=" << mismatches
             << " hits=" << hits << " misses=" << misses << "\n";
        return 32;
    }

    // 3. Nyquist pixel-footprint wave attenuation & variance-to-roughness monotonicity check
    Config cfg;
    cfg.W = 1920;
    cfg.H = 1080;
    cfg.fov = 60.0f;
    cfg.focal = cfg.H * 0.5f / tanf(cfg.fov * kPi / 360.0f);
    cfg.time_sec = 2.75f;
    V grazing_view = V{0.0f, sinf(5.0f * kPi / 180.0f), cosf(5.0f * kPi / 180.0f)}.unit();
    V wp_probe{17.3f, 0.0f, -42.1f};
    WaterWaveEval w15  = evalCpuWaterWaves(cfg, wp_probe, V{0, 1, 0}, grazing_view, 15.0f);
    WaterWaveEval w115 = evalCpuWaterWaves(cfg, wp_probe, V{0, 1, 0}, grazing_view, 115.0f);
    WaterWaveEval w260 = evalCpuWaterWaves(cfg, wp_probe, V{0, 1, 0}, grazing_view, 260.0f);
    WaterWaveEval w800 = evalCpuWaterWaves(cfg, wp_probe, V{0, 1, 0}, grazing_view, 800.0f);
    float slope_260 = hypotf(w260.normal.x, w260.normal.z);
    if (w15.alpha < seed_worldgen_tuning::kWaterBaseRoughnessAlpha0 - 1e-5f ||
        w15.alpha > w115.alpha + 1e-5f ||
        w115.alpha > w260.alpha + 1e-5f ||
        w260.alpha > w800.alpha + 1e-5f ||
        w800.alpha <= w15.alpha + 0.01f ||
        slope_260 < 1e-3f) {
        cerr << "SELF_TEST_FAIL: Nyquist wave roughness/swell check failed"
             << " a15=" << w15.alpha << " a115=" << w115.alpha
             << " a260=" << w260.alpha << " a800=" << w800.alpha
             << " slope260=" << slope_260 << "\n";
        return 33;
    }

    cout << "WATER_TRI_GRID_PARITY_OK points=" << kTestPoints
         << " hits=" << hits << " misses=" << misses
         << " tris=" << grid.triCount() << " cells=" << grid.cellCount()
         << " mismatches=" << mismatches << "\n";
    cout << "NYQUIST_WAVES_OK alpha_15m=" << w15.alpha
         << " alpha_115m=" << w115.alpha
         << " alpha_260m=" << w260.alpha
         << " alpha_800m=" << w800.alpha
         << " swell_260m_slope=" << slope_260 << "\n";
    cout << "ROUND4_CPU_SELF_TEST_PASS\n";
    return 0;
}

} // namespace v5_pbr

} // namespace

int main(int argc, char** argv) {
    if (argc == 2 && (string(argv[1]) == "--self-test" || string(argv[1]) == "--self-test-water-grid")) {
        return v5_pbr::runSelfTest();
    }
    if (argc == 2 && argv[1][0] != '-') {
        return legacy_v1::runLegacy(argv[1]);
    }
    if (argc >= 5 && string(argv[1]) == "--v5") {
        const char* triPath = argv[2];
        const char* texPackPath = argv[3];
        const char* outPrefix = argv[4];
        const char* interiorTexPackPath = nullptr;
        bool strictWater = false;
        for (int i = 5; i < argc; i++) {
            string tok(argv[i]);
            if (tok == "--interior-texpack" && i + 1 < argc) {
                interiorTexPackPath = argv[++i];
            } else if (tok == "--strict-water") {
                strictWater = true;
            } else {
                cerr << "Unknown argument: " << tok << "\n";
                return 2;
            }
        }
        return v5_pbr::runV5(triPath, texPackPath, outPrefix, interiorTexPackPath, strictWater);
    }
    cerr << "Usage:\n"
         << "  Self-test: " << argv[0] << " --self-test\n"
         << "  Legacy v1: " << argv[0] << " <v1_triangles.tri>\n"
         << "  V5-04 PBR: " << argv[0] << " --v5 <v5_triangles.tri> <surface_kits.bin> <out_prefix> [--interior-texpack <interior_kits.bin>] [--strict-water]\n";
    return 2;
}
