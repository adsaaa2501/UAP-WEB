<?php

declare(strict_types=1);

require_once __DIR__ . '/src/Media.php';
require_once __DIR__ . '/src/Anime.php';
require_once __DIR__ . '/src/Manga.php';
require_once __DIR__ . '/src/Library.php';
require_once __DIR__ . '/src/Viewer.php';

use FlipPlay\Anime;
use FlipPlay\Library;
use FlipPlay\Manga;
use FlipPlay\Media;
use FlipPlay\Viewer;

function line(string $character = '='): void
{
    echo str_repeat($character, 40) . PHP_EOL;
}

function subheading(string $title): void
{
    echo PHP_EOL . '--- ' . $title . ' ---' . PHP_EOL;
}

/**
 * Membaca satu baris input dari terminal.
 */
function input(string $prompt): string
{
    echo $prompt;
    $value = fgets(STDIN);

    if ($value === false) {
        echo PHP_EOL . 'Tidak ada input lagi. Program berhenti.' . PHP_EOL;
        exit(0);
    }

    return trim($value);
}

/**
 * Menunggu pengguna menekan Enter sebelum kembali ke menu.
 */
function pause(): void
{
    input(PHP_EOL . 'Tekan Enter untuk kembali ke menu...');
}

function showMenu(Viewer $viewer): void
{
    echo PHP_EOL;
    line();
    echo 'FLIPPLAY ANIME' . PHP_EOL;
    line();
    echo 'Pengguna: ' . $viewer->getName() . PHP_EOL;
    echo '1. Tambahkan anime ke library' . PHP_EOL;
    echo '2. Tampilkan semua anime' . PHP_EOL;
    echo '3. Cari media berdasarkan judul' . PHP_EOL;
    echo '4. Tampilkan detail anime' . PHP_EOL;
    echo '5. Tambahkan anime ke koleksi saya' . PHP_EOL;
    echo '6. Tampilkan koleksi saya' . PHP_EOL;
    echo '0. Keluar' . PHP_EOL;
    line('-');
}

/**
 * @param Media[] $mediaList
 */
function showMediaList(array $mediaList): void
{
    if ($mediaList === []) {
        echo 'Belum ada media.' . PHP_EOL;
        return;
    }

    foreach ($mediaList as $index => $media) {
        printf("%d. %s%s", $index + 1, $media->displayInfo(), PHP_EOL);
    }
}

/**
 * Meminta pengguna memilih media dari library berdasarkan nomor.
 */
function pickFromLibrary(Library $library, string $prompt): ?Media
{
    if ($library->count() === 0) {
        echo 'Library masih kosong. Tambahkan media terlebih dahulu.' . PHP_EOL;
        return null;
    }

    showMediaList($library->all());

    $raw = input($prompt);

    if (!ctype_digit($raw)) {
        echo 'Nomor media tidak valid.' . PHP_EOL;
        return null;
    }

    $index = (int) $raw - 1;
    $media = $library->all()[$index] ?? null;

    if ($media === null) {
        echo 'Nomor media tidak ditemukan.' . PHP_EOL;
    }

    return $media;
}

/**
 * Meminta angka positif. Mengembalikan null jika pengguna membatalkan.
 */
function askPositiveInt(string $prompt): ?int
{
    while (true) {
        $raw = input($prompt);

        if ($raw === '0') {
            return null;
        }

        if (!ctype_digit($raw) || (int) $raw <= 0) {
            echo 'Masukkan angka lebih dari 0 (atau 0 untuk batal).' . PHP_EOL;
            continue;
        }

        return (int) $raw;
    }
}

/**
 * Meminta tahun rilis 4 digit.
 */
function askYear(): ?int
{
    while (true) {
        $raw = input('Tahun rilis: ');

        if ($raw === '0') {
            return null;
        }

        if (!ctype_digit($raw) || strlen($raw) !== 4) {
            echo 'Tahun harus berupa 4 digit angka, misalnya 2019.' . PHP_EOL;
            continue;
        }

        $year = (int) $raw;

        if ($year < 1900 || $year > (int) date('Y') + 1) {
            echo 'Tahun tidak masuk akal. Coba lagi.' . PHP_EOL;
            continue;
        }

        return $year;
    }
}

/**
 * Menu 1: menambahkan anime atau manga ke library.
 */
function addMediaFlow(Library $library): void
{
    subheading('Tambah Media ke Library');

    $type = input('Jenis media (1=Anime, 2=Manga, 0=Batal): ');

    if ($type === '0') {
        echo 'Penambahan media dibatalkan.' . PHP_EOL;
        return;
    }

    if ($type !== '1' && $type !== '2') {
        echo 'Pilihan jenis media tidak valid.' . PHP_EOL;
        return;
    }

    $title = input('Judul media: ');

    if ($title === '') {
        echo 'Judul tidak boleh kosong.' . PHP_EOL;
        return;
    }

    if ($library->findByTitle($title) !== null) {
        echo 'Media dengan judul tersebut sudah ada di library.' . PHP_EOL;
        return;
    }

    $year = askYear();

    if ($year === null) {
        echo 'Penambahan media dibatalkan.' . PHP_EOL;
        return;
    }

    $genre = input('Genre: ');

    if ($genre === '') {
        echo 'Genre tidak boleh kosong.' . PHP_EOL;
        return;
    }

    if ($type === '1') {
        $episodes = askPositiveInt('Jumlah episode: ');

        if ($episodes === null) {
            echo 'Penambahan media dibatalkan.' . PHP_EOL;
            return;
        }

        $media = new Anime($title, $year, $genre, $episodes);
    } else {
        $chapters = askPositiveInt('Jumlah chapter: ');

        if ($chapters === null) {
            echo 'Penambahan media dibatalkan.' . PHP_EOL;
            return;
        }

        $media = new Manga($title, $year, $genre, $chapters);
    }

    $library->add($media);

    echo "Media \"{$media->getTitle()}\" berhasil ditambahkan ke library." . PHP_EOL;
}

/**
 * Menu 3: mencari media berdasarkan kata kunci judul.
 */
function searchFlow(Library $library): void
{
    subheading('Cari Media Berdasarkan Judul');

    $keyword = input('Masukkan kata kunci judul: ');

    if ($keyword === '') {
        echo 'Kata kunci tidak boleh kosong.' . PHP_EOL;
        return;
    }

    $results = $library->searchByTitle($keyword);

    if ($results === []) {
        echo "Tidak ada media yang cocok dengan \"{$keyword}\"." . PHP_EOL;
        return;
    }

    echo 'Ditemukan ' . count($results) . ' media:' . PHP_EOL;
    showMediaList($results);
}

/**
 * Menu 4: menampilkan detail satu media.
 */
function detailFlow(Library $library): void
{
    subheading('Tampilkan Detail Media');

    $media = pickFromLibrary($library, 'Pilih nomor media: ');

    if ($media === null) {
        return;
    }

    echo PHP_EOL . $media->getDetails() . PHP_EOL;
}

/**
 * Menu 5: menambahkan media dari library ke koleksi pengguna.
 */
function addToCollectionFlow(Viewer $viewer, Library $library): void
{
    subheading('Tambah Media ke Koleksi Saya');

    $media = pickFromLibrary($library, 'Pilih nomor media yang ingin disimpan: ');

    if ($media === null) {
        return;
    }

    if ($viewer->hasMedia($media)) {
        echo "Media \"{$media->getTitle()}\" sudah ada di koleksi Anda." . PHP_EOL;
        return;
    }

    $viewer->save($media);

    echo "Media \"{$media->getTitle()}\" berhasil ditambahkan ke koleksi." . PHP_EOL;
}

/**
 * Menu 6: menampilkan koleksi media milik pengguna.
 */
function showCollection(Viewer $viewer): void
{
    subheading('Koleksi Media Saya');

    $collection = $viewer->getCollection();

    if ($collection === []) {
        echo 'Koleksi Anda masih kosong.' . PHP_EOL;
        return;
    }

    showMediaList($collection);
    echo PHP_EOL . 'Total: ' . $viewer->getCollectionCount() . ' media' . PHP_EOL;
}

/* ==================================================================
 * PROGRAM UTAMA
 * ================================================================== */

$name = input('Masukkan nama pengguna [Mahasiswa FlipPlay]: ');

if ($name === '') {
    $name = 'Mahasiswa FlipPlay';
}

$viewer = new Viewer($name);

$library = new Library();
$library->add(new Anime('Demon Slayer', 2019, 'Action', 26));
$library->add(new Manga('One Piece', 1997, 'Adventure', 1100));
$library->add(new Anime('Jujutsu Kaisen', 2020, 'Action', 24));
$library->add(new Manga('Naruto', 1999, 'Adventure', 700));
$library->add(new Anime('Bakugan', 2003, 'Action', 52));

while (true) {
    showMenu($viewer);

    $choice = input('Pilih menu: ');

    switch ($choice) {
        case '1':
            addMediaFlow($library);
            pause();
            break;

        case '2':
            subheading('Daftar Semua Media');
            showMediaList($library->all());
            pause();
            break;

        case '3':
            searchFlow($library);
            pause();
            break;

        case '4':
            detailFlow($library);
            pause();
            break;

        case '5':
            addToCollectionFlow($viewer, $library);
            pause();
            break;

        case '6':
            showCollection($viewer);
            pause();
            break;

        case '0':
            echo PHP_EOL . 'Terima kasih telah menggunakan FlipPlay!' . PHP_EOL;
            exit(0);

        default:
            echo 'Pilihan menu tidak valid. Silakan pilih angka 0-6.' . PHP_EOL;
    }
}
