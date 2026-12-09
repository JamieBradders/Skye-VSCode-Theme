<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use InvalidArgumentException;

interface Greeter
{
    public function greet(string $greeting): string;
}

final class Person extends Model implements Greeter
{
    protected $table = 'people';
    private const MAX = 100;

    public function __construct(
        private string $name,
        private ?string $email = null,
    ) {}

    public function greet(string $greeting = 'Hello'): string
    {
        // Return a greeting
        return "{$greeting}, {$this->name}!";
    }

    public static function fromArray(array $data): static
    {
        if (!isset($data['name'])) {
            throw new InvalidArgumentException('Name is required');
        }

        return new static($data['name'], $data['email'] ?? null);
    }
}

$people = array_map(fn ($row) => Person::fromArray($row), [['name' => 'Skye']]);
echo count($people) . PHP_EOL;
?>

<ul>
  <?php foreach ($people as $person): ?>
    <li class="py-4"><?= htmlspecialchars($person->greet()) ?></li>
  <?php endforeach; ?>
</ul>
