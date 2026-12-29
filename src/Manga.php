<?php

namespace FlipPlay;

class Manga extends Media
{
    private int $chapters;

    public function __construct(
        string $title,
        int $year,
        string $genre,
        int $chapters
    ) {
        parent::__construct($title, $year, $genre);
        $this->chapters = $chapters;
    }

    public function getChapters(): int
    {
        return $this->chapters;
    }

    public function getType(): string
    {
        return 'Manga';
    }

    public function getUnitLabel(): string
    {
        return 'Chapter';
    }

    public function getUnitCount(): int
    {
        return $this->chapters;
    }
}
