<?php

namespace FlipPlay;

class Library
{
    /**
     * @var Media[]
     */
    private array $media = [];

    public function add(Media $media): void
    {
        $this->media[] = $media;
    }

    public function count(): int
    {
        return count($this->media);
    }

    /**
     * @return Media[]
     */
    public function all(): array
    {
        return $this->media;
    }

    /**
     * @return Media[]
     */
    public function searchByTitle(string $keyword): array
    {
        $results = [];

        foreach ($this->media as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                $results[] = $media;
            }
        }

        return $results;
    }

    public function findByTitle(string $title): ?Media
    {
        foreach ($this->media as $media) {
            if (strcasecmp($media->getTitle(), $title) === 0) {
                return $media;
            }
        }

        return null;
    }
}
