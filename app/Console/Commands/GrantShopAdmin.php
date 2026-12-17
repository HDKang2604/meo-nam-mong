<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('shop:grant-admin {email : Email address of an existing account}')]
#[Description('Grant shop administration to an existing account')]
class GrantShopAdmin extends Command
{
    public function handle(): int
    {
        $user = User::query()->where('email', $this->argument('email'))->first();

        if ($user === null) {
            $this->error('No account matches that email address.');

            return self::FAILURE;
        }

        $user->is_admin = true;
        $user->save();
        $this->info('Shop administration granted.');

        return self::SUCCESS;
    }
}
