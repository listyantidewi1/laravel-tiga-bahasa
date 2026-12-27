<?php

namespace App\Providers;

use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Tampilan paginasi markup Bootstrap 4, diberi gaya di public/css/app.css.
        Paginator::defaultView('pagination::bootstrap-4');
        Paginator::defaultSimpleView('pagination::simple-bootstrap-4');

        // @rupiah($angka) => "Rp 150.000"
        Blade::directive('rupiah', fn (string $expression) => "<?php echo e('Rp '.number_format((int) ($expression), 0, ',', '.')); ?>");
    }
}
