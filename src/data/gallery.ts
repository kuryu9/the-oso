import type { ImageMetadata } from 'astro';

import imgGerbangUtama from '../assets/img/galeri/the-oso-gerbang.webp';
import imgJalanKaes from '../assets/img/galeri/the-oso-jalan-the-kaes.webp';
import imgInterior1 from '../assets/img/galeri/gallery (2).webp';
import imgInterior2 from '../assets/img/galeri/gallery (3).webp';
import imgTamanBermain from '../assets/img/galeri/the-oso-taman-bermain-1.webp';
import imgClubhouse from '../assets/img/fitur/fitur (5).webp';
import imgKolamRenang from '../assets/img/fitur/fitur (1).webp';
import imgJalanWise from '../assets/img/galeri/the-oso-jalan-the-wise.webp';

export type GalleryCategory = 'semua' | 'lingkungan' | 'interior' | 'fasilitas';

export interface GalleryItem {
  id: string;
  src: ImageMetadata;
  alt: string;
  caption: string;
  kategori: Exclude<GalleryCategory, 'semua'>;
  featured?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'boulevard-hijau',
    src: imgJalanKaes,
    alt: 'Boulevard hijau dan jalan kawasan lebar di The OSO Group',
    caption: 'Boulevard Hijau & Jogging Track',
    kategori: 'lingkungan',
    featured: true,
  },
  {
    id: 'ruang-keluarga',
    src: imgInterior1,
    alt: 'Interior ruang keluarga plafon tinggi 4 meter The OSO',
    caption: 'Ruang Keluarga Plafon 4 Meter',
    kategori: 'interior',
  },
  {
    id: 'smart-gate-clubhouse',
    src: imgClubhouse,
    alt: 'Clubhouse dan fasilitas Smart Gate The OSO Group',
    caption: 'Smart Gate & Clubhouse',
    kategori: 'fasilitas',
  },
  {
    id: 'gerbang-utama',
    src: imgGerbangUtama,
    alt: 'Gerbang utama kawasan perumahan The OSO Group Waru Sidoarjo',
    caption: 'Gerbang Utama Kawasan',
    kategori: 'lingkungan',
  },
  {
    id: 'show-unit-dapur',
    src: imgInterior2,
    alt: 'Interior ruang makan dan dapur show unit The OSO',
    caption: 'Tata Ruang Terbuka & Pencahayaan Alami',
    kategori: 'interior',
  },
  {
    id: 'taman-bermain',
    src: imgTamanBermain,
    alt: 'Area taman bermain anak di dalam kawasan The OSO',
    caption: 'Taman Bermain Keluarga',
    kategori: 'fasilitas',
  },
  {
    id: 'kolam-renang',
    src: imgKolamRenang,
    alt: 'Fasilitas kolam renang penghuni The OSO Group',
    caption: 'Kolam Renang Penghuni',
    kategori: 'fasilitas',
  },
  {
    id: 'akses-cluster',
    src: imgJalanWise,
    alt: 'Jalan lingkungan paving rapi di cluster The OSO',
    caption: 'Jalan Lingkungan Bebas Banjir',
    kategori: 'lingkungan',
  },
];
