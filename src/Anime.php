<?php

namespace FlipPlay;

class Anime extends Media
{
    private int $episodes;

    public function __construct(
        string $title,
        int $year,
        string $genre,
        int $episodes
    ) {
        parent::__construct($title, $year, $genre);
        $this->episodes = $episodes;
    }

    public function getEpisodes(): int
    {
        return $this->episodes;
    }

    public function getType(): string
    {
        return 'Anime';
    }

    public function getUnitLabel(): string
    {
        return 'Episode';
    }

    public function getUnitCount(): int
    {
        return $this->episodes;
    }
}
