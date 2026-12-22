/*
 Copyright (C) 2026 The ein-module-duke3d authors

 This program is free software; you can redistribute it and/or
 modify it under the terms of the GNU General Public License
 as published by the Free Software Foundation; either version 2
 of the License, or (at your option) any later version.

 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.

 See the GNU General Public License for more details.
*/

// texcompress_ein.cpp -- S3TC by stb_dxt, ETC2 by etcpak (texcompress_ein.h).

#ifdef EDUKE32_EIN

#include "texcompress_ein.h"

#include <cstring>
#include <vector>

#define STB_DXT_STATIC
#define STB_DXT_IMPLEMENTATION
#include "stb_dxt.h"

// etcpak's SSE 4.1 is Emscripten's, on WebAssembly SIMD, which has no x86intrin.h.
#ifdef __SSE4_1__
# include <smmintrin.h>
# define __X86INTRIN_H
#endif
#include "etcpak/Tables.cpp"
#include "etcpak/ProcessRGB.cpp"

void texcompress_encode(texcompress_t const kind, uint8_t const *const rgba, int const width, int const height, bool const alpha, uint8_t *out)
{
    int const across = (width + 3) >> 2, padded = across << 2;
    size_t const rowBytes = (size_t)across * (alpha ? 16 : 8);

    // Four rows of the picture, as wide as its blocks: R, G, B, A, or B, G, R, A for etcpak.
    static std::vector<uint32_t> rows;
    rows.resize((size_t)padded * 4);

    for (int y = 0; y < height; y += 4, out += rowBytes)
    {
        for (int row = 0; row < 4; row++)
        {
            uint32_t *const to = &rows[(size_t)row * padded];
            int const from = y + row < height ? y + row : height - 1;
            memcpy(to, &rgba[(size_t)from * width * 4], (size_t)width * 4);
            for (int x = width; x < padded; x++)
                to[x] = to[width - 1];

            if (kind == TEXCOMPRESS_ETC2)
                for (int x = 0; x < padded; x++)
                    to[x] = (to[x] & 0xff00ff00) | ((to[x] & 0xff) << 16) | ((to[x] >> 16) & 0xff);
        }

        if (kind == TEXCOMPRESS_ETC2)
        {
            if (alpha)
                CompressEtc2Rgba(rows.data(), (uint64_t *)out, across, padded, true);
            else
                CompressEtc2Rgb(rows.data(), (uint64_t *)out, across, padded, true);
            continue;
        }

        for (int block = 0; block < across; block++)
        {
            uint32_t pixels[16];
            for (int row = 0; row < 4; row++)
                memcpy(&pixels[row * 4], &rows[(size_t)row * padded + block * 4], 16);
            stb_compress_dxt_block(&out[block * (alpha ? 16 : 8)], (uint8_t const *)pixels, alpha, STB_DXT_NORMAL);
        }
    }
}

#endif
