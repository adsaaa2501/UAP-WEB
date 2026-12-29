<?php

namespace FlipPlay;

class Viewer
{
    private string $name;

    /**
     * @var Media[]
     */
    private array $collection = [];

    public function __construct(string $name)
    {
        $this->name = $name;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function save(Media $media): void
    {
        $this->collection[] = $media;
    }

    public function hasMedia(Media $media): bool
    {
        return in_array($media, $this->collection, true);
    }

    /**
     * @return Media[]
     */
    public function getCollection(): array
    {
        return $this->collection;
    }

    public function getCollectionCount(): int
    {
        return count($this->collection);
    }
}
