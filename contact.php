<?php

/**
 * Receives the contact form and sends it through Resend.
 *
 * The email key is NOT in this file or in the repository. It lives in
 * axiim-config.php, one level above public_html, where the web server never
 * serves it. See server/axiim-config.example.php and the README.
 */

declare(strict_types=1);

ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

const NOT_SURE = 'not-sure';
/** Kept in step with content/services.ts. A test compares the two. */
const SERVICES = [
    'product-engineering' => 'Product engineering',
    'cloud-devops' => 'Cloud & DevOps',
    'design-systems' => 'UI/UX & design systems',
    'data-ai' => 'Data & AI',
    'staff-augmentation' => 'Staff augmentation',
    'support-maintenance' => 'Support & maintenance',
    NOT_SURE => 'Not sure yet',
];
const SITE_EMAIL = 'contact@axiimtechnologies.com';
const SITE_PHONE = '+1 (480) 769-2644';
const WINDOW = 600; // seconds
const PER_VISITOR = 5; // messages in WINDOW
const PER_HOUR = 60; // messages from everyone together

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /contact/', true, 303);
    exit;
}
// Browsers state where a request comes from. Another website may not use this form.
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    respond(403, 'failed');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 65536) {
    respond(413, 'failed');
}

// Honeypot: people never see this field. Report success so bots learn nothing.
if (field('website') !== '') {
    respond(200, 'sent');
}

$name = field('name');
$email = field('email');
$company = field('company');
$service = field('service');
$message = str_replace(["\r\n", "\r"], "\n", field('message'));

$errors = validate($name, $email, $company, $service, $message);
if ($errors !== []) {
    respond(422, 'invalid', $errors);
}

$config = load_config();
if ($config === null) {
    error_log('[contact] axiim-config.php is missing or has no resend_api_key, so no email was sent.');
    respond(503, 'failed');
}

$allowed = allow_message($config);
if ($allowed === null) {
    error_log('[contact] The rate limit file cannot be written, so no email was sent.');
    respond(503, 'failed');
}
if (!$allowed) {
    respond(429, 'limited');
}

$from = $config['from'] ?? 'Axiim Technologies <website@axiimtechnologies.com>';
$to = $config['to'] ?? SITE_EMAIL;

$delivered = send_email($config, [
    'from' => $from,
    'to' => [$to],
    'reply_to' => $email,
    'subject' => one_line('Website enquiry from ' . $name . ($company !== '' ? ', ' . $company : '')),
    'text' => "Name: $name\nEmail: $email\nCompany: " . ($company !== '' ? $company : 'Not given')
        . "\nService: " . SERVICES[$service] . "\n\n$message\n",
]);
if (!$delivered) {
    respond(502, 'failed');
}

// The confirmation repeats nothing the visitor typed, so the form cannot be used to send
// someone else's words to a stranger. If it fails, the enquiry has still arrived.
send_email($config, [
    'from' => $from,
    'to' => [$email],
    'reply_to' => SITE_EMAIL,
    'subject' => 'We have your message',
    'text' => "Thanks for writing to Axiim Technologies.\n\nWe reply within 1 business day "
        . '(Monday to Friday, 9:00 to 18:00 local time).' . "\n\nIf it is urgent, call us on " . SITE_PHONE
        . ".\n\nAxiim Technologies\nhttps://axiimtechnologies.com\n\nIf you did not contact us, you can ignore this email.\n",
]);
respond(200, 'sent');

/* ------------------------------------------------------------------------ */

function field(string $key): string
{
    $v = $_POST[$key] ?? '';
    return is_string($v) ? trim($v) : '';
}

function length(string $v): int
{
    return function_exists('mb_strlen') ? mb_strlen($v, 'UTF-8') : strlen($v);
}

/** The same rules and wording as src/lib/contact-schema.ts. */
function validate(string $name, string $email, string $company, string $service, string $message): array
{
    $errors = [];
    // Line breaks and other control characters have no place in a one-line field. Refusing
    // them here is what stops anyone from adding their own email headers.
    $unsafe = static fn (string $v): bool => preg_match('/[\x00-\x1F\x7F]|\xC2[\x80-\x9F]|\xE2\x80[\xA8\xA9]/', $v) === 1;
    $utf8 = static fn (string $v): bool => preg_match('//u', $v) === 1;

    if ($name === '') {
        $errors['name'] = 'Enter your name.';
    } elseif (length($name) > 100) {
        $errors['name'] = 'Keep your name under 100 characters.';
    } elseif ($unsafe($name) || !$utf8($name) || strpbrk($name, '<>') !== false) {
        $errors['name'] = 'Remove the < and > characters from your name.';
    }

    if ($email === '') {
        $errors['email'] = 'Enter your work email so we can reply.';
    } elseif (length($email) > 200) {
        $errors['email'] = 'Keep your email under 200 characters.';
    } elseif ($unsafe($email) || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        $errors['email'] = 'Enter an email address like name@company.com.';
    }

    if (length($company) > 150) {
        $errors['company'] = 'Keep the company name under 150 characters.';
    } elseif ($unsafe($company) || !$utf8($company)) {
        $errors['company'] = 'Keep the company name on one line.';
    }

    if (!array_key_exists($service, SERVICES)) {
        $errors['service'] = 'Choose a service, or “Not sure yet”.';
    }

    if ($message === '') {
        $errors['message'] = 'Tell us a little about what you need.';
    } elseif (length($message) < 20) {
        $errors['message'] = 'Add a little more detail, at least 20 characters.';
    } elseif (length($message) > 5000) {
        $errors['message'] = 'Keep your message under 5,000 characters.';
    } elseif (!$utf8($message) || strpos($message, "\0") !== false) {
        $errors['message'] = 'Remove the unusual characters from your message.';
    }
    return $errors;
}

/** Second line of defense: whatever happens above, a subject is always one line. */
function one_line(string $v): string
{
    return trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $v));
}

function load_config(): ?array
{
    $file = dirname(__DIR__) . '/axiim-config.php';
    $config = is_file($file) ? require $file : null;
    return is_array($config) && !empty($config['resend_api_key']) ? $config : null;
}

/**
 * Counts recent messages in one locked file outside public_html. Addresses are stored only
 * as a keyed hash and dropped after an hour. Returns null when the file cannot be used.
 */
function allow_message(array $config): ?bool
{
    $dir = dirname(__DIR__) . '/axiim-data';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        return null;
    }
    $handle = @fopen($dir . '/contact-limit.json', 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        return null;
    }
    // Only the connection itself is trusted. A header can be set by anyone, so one is used
    // only if the config says the site sits behind a proxy that controls it.
    $address = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $header = $config['client_ip_header'] ?? '';
    if ($header !== '' && !empty($_SERVER[$header])) {
        $address = trim(explode(',', (string) $_SERVER[$header])[0]);
    }
    $id = substr(hash_hmac('sha256', $address, $config['resend_api_key']), 0, 24);
    $now = time();

    $log = json_decode((string) stream_get_contents($handle), true);
    $log = array_values(array_filter(
        is_array($log) ? $log : [],
        static fn ($e): bool => is_array($e) && isset($e[0], $e[1]) && $now - (int) $e[0] < 3600,
    ));
    $mine = array_filter($log, static fn (array $e): bool => $e[1] === $id && $now - (int) $e[0] < WINDOW);
    $ok = count($mine) < PER_VISITOR && count($log) < (int) ($config['per_hour'] ?? PER_HOUR);
    if ($ok) {
        $log[] = [$now, $id];
    }
    rewind($handle);
    ftruncate($handle, 0);
    $written = fwrite($handle, (string) json_encode($log));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    return $written === false ? null : $ok;
}

function send_email(array $config, array $mail): bool
{
    $curl = curl_init($config['resend_url'] ?? 'https://api.resend.com/emails');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($mail, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $config['resend_api_key'], 'Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
        CURLOPT_FOLLOWLOCATION => false,
    ]);
    $body = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    if ($body === false || $status < 200 || $status >= 300) {
        // The status is enough to diagnose a problem. Nothing the visitor typed is logged.
        error_log("[contact] Resend answered with status $status " . curl_error($curl));
        return false;
    }
    return true;
}

/** JSON for the form's script. A small page for visitors without JavaScript. */
function respond(int $code, string $status, array $errors = []): never
{
    http_response_code($code);
    if (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['status' => $status] + ($errors ? ['errors' => $errors] : []), JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    [$title, $text] = [
        'sent' => ['Thanks. Your message is on its way.', 'We reply within 1 business day. We have also sent a short confirmation to your email.'],
        'invalid' => ['A few things need fixing.', 'Go back to the form. What you typed is still there.'],
        'limited' => ['That is a lot of messages in a short time.', 'Wait a few minutes and try again, or contact us directly.'],
        'failed' => ['Your message did not send.', 'Go back and try again, or contact us directly.'],
    ][$status];
    $list = implode('', array_map(static fn (string $e): string => '<li>' . htmlspecialchars($e, ENT_QUOTES, 'UTF-8') . '</li>', $errors));
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
        . "<title>$title | Axiim Technologies</title>"
        . '<style>body{margin:0;min-height:100vh;display:grid;align-content:center;background:#0a0e14;color:#f3f5f6;'
        . 'font:1.125rem/1.6 system-ui,sans-serif}main{max-width:44rem;padding:2rem}h1{font-size:clamp(2.25rem,7vw,4rem);'
        . 'line-height:1;letter-spacing:-.03em}a{color:#ff8a3d}</style></head><body><main>'
        . "<h1>$title</h1><p>$text</p>" . ($list ? "<ul>$list</ul>" : '')
        . '<p><a href="mailto:' . SITE_EMAIL . '">' . SITE_EMAIL . '</a><br><a href="tel:+14807692644">' . SITE_PHONE . '</a></p>'
        . '<p><a href="/">Go to the home page</a></p></main></body></html>';
    exit;
}
