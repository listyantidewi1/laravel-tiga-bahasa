<?php

if (! function_exists('rupiah')) {
    /**
     * Format a whole-rupiah amount, e.g. 150000 => "Rp 150.000".
     */
    function rupiah(int|float|null $amount): string
    {
        return 'Rp '.number_format((float) $amount, 0, ',', '.');
    }
}
