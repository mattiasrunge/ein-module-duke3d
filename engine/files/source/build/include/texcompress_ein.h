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

// texcompress_ein.h -- pictures compressed for the graphics card as they are uploaded, in blocks of
// 4 by 4 pixels: S3TC, by stb_dxt, or ETC2, by etcpak.

#pragma once

#include <cstddef>
#include <cstdint>

enum texcompress_t : uint8_t
{
    TEXCOMPRESS_NONE,
    TEXCOMPRESS_S3TC,  // desktop graphics cards
    TEXCOMPRESS_ETC2,  // phones and tablets
};

// The bytes a picture of `width` by `height` takes: 8 a block, 16 with its alpha.
static inline size_t texcompress_size(int width, int height, bool alpha)
{
    return (size_t)((width + 3) >> 2) * ((height + 3) >> 2) * (alpha ? 16 : 8);
}

// The picture `rgba`, `width` by `height` pixels of R, G, B, A bytes, compressed into the
// texcompress_size bytes at `out`: DXT1 or DXT5, or ETC2 without or with EAC alpha. A block over the
// picture's edge repeats its last column and row.
void texcompress_encode(texcompress_t kind, uint8_t const *rgba, int width, int height, bool alpha, uint8_t *out);
