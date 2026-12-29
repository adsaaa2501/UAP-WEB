<?php

namespace FlipPlay;

abstract class Media
{
    protected string $title;
    protected int $year;
    protected string $genre;

    public function __construct(string $title, int $year, string $genre)
    {
        $this->title = $title;
        $this->year = $year;
        $this->genre = $genre;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getYear(): int
    {
        return $this->year;
    }

    public function getGenre(): string
    {
        return $this->genre;
    }

    abstract public function getType(): string;

    abstract public function getUnitLabel(): string;

    abstract public function getUnitCount(): int;

    public function displayInfo(): string
    {
        return sprintf(
            '%s | %s | %d | %s',
            $this->title,
            $this->getType(),
            $this->year,
            $this->genre
        );
    }

    public function getDetails(): string
    {
        return sprintf(
            "Judul    : %s\nTipe     : %s\nTahun    : %d\nGenre    : %s\n%-8s : %d",
            $this->title,
            $this->getType(),
            $this->year,
            $this->genre,
            $this->getUnitLabel(),
            $this->getUnitCount()
        );
    }
}
