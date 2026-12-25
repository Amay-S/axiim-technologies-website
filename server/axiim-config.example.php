<?php

// Copy this to the server as axiim-config.php, ONE LEVEL ABOVE public_html:
//   domains/axiimtechnologies.com/axiim-config.php   <- here
//   domains/axiimtechnologies.com/public_html/       <- not in here
// Never commit the real file. Set its permissions to 600.

return [
    // From resend.com, API keys. "Sending access" is enough.
    'resend_api_key' => '',

    // The domain must be verified in Resend.
    'from' => 'Axiim Technologies <website@axiimtechnologies.com>',
    'to' => 'contact@axiimtechnologies.com',

    // Leave empty unless the site sits behind a proxy or CDN that sets this header itself.
    // For example 'HTTP_CF_CONNECTING_IP' behind Cloudflare.
    'client_ip_header' => '',
];
