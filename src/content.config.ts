import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cluster = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/cluster' }),
  schema: ({ image }) =>
    z.object({
      nama: z.string(),
      badge: z.string().optional(),
      tipe: z.string(),
      ringkasan: z.string(),
      urutan: z.number().default(99),
      unggulan: z.boolean().default(false),
      luas_tanah: z.number(),
      luas_bangunan: z.number(),
      lebar_tanah: z.number().optional(),
      panjang_tanah: z.number().optional(),
      kamar_tidur: z.number(),
      kamar_tidur_plus: z.number().optional(),
      kamar_mandi: z.number(),
      lantai: z.number(),
      plafon_m: z.number().optional(),
      pondasi: z.string(),
      harga_mulai_juta: z.number(),
      harga_kpr_juta: z.number(),
      status: z.enum(['tersedia', 'terbaru', 'soldout']),
      soldout_unit: z.number().optional(),
      soldout_catatan: z.string().optional(),
      deskripsi: z.string(),
      bonus: z.array(z.string()),
      spesifikasi: z.array(
        z.object({
          label: z.string(),
          nilai: z.string(),
        })
      ),
      gambar_utama: image(),
      gambar_interior: image().optional(),
      denah: image().optional(),
      tur3d: z.boolean().default(false),
      galeri: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            kategori: z.enum(['lingkungan', 'interior', 'fasilitas']),
          })
        )
        .default([]),
    }),
});

export const collections = { cluster };
