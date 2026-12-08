<?php
// HerTech booking endpoint: validates a booking and emails it to the business.
// PHP 7.4+, no dependencies. See config.php for settings.

function respond($status, array $body, array $headers = [])
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    foreach ($headers as $h) {
        header($h);
    }
    echo json_encode($body);
    exit;
}

function str_len($s)
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($s, 'UTF-8');
    }
    return (int) preg_match_all('/./us', $s);
}

// Remove control characters. Newlines survive only when $multiline is true.
function clean($s, $multiline)
{
    $s = str_replace("\t", ' ', $s);
    if ($multiline) {
        $s = str_replace(["\r\n", "\r"], "\n", $s);
        return preg_replace('/[\x00-\x09\x0B-\x1F\x7F]/', '', $s);
    }
    return preg_replace('/[\x00-\x1F\x7F]/', '', $s);
}

function host_of_site()
{
    $h = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
    $h = strtolower(preg_replace('/:\d+$/', '', $h));
    if (!preg_match('/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/', $h)) {
        $h = isset($_SERVER['SERVER_NAME']) ? strtolower($_SERVER['SERVER_NAME']) : '';
        if (!preg_match('/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/', $h)) {
            $h = 'localhost';
        }
    }
    return preg_replace('/^www\./', '', $h);
}

function origin_ok()
{
    if (!isset($_SERVER['HTTP_ORIGIN'])) {
        return true;
    }
    $o = parse_url($_SERVER['HTTP_ORIGIN']);
    if (!$o || empty($o['host'])) {
        return false;
    }
    $norm = function ($host, $port) {
        $host = preg_replace('/^www\./', '', strtolower($host));
        return $port ? $host . ':' . $port : $host;
    };
    $theirs = $norm($o['host'], isset($o['port']) ? $o['port'] : '');
    $mine = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
    $parts = parse_url('//' . $mine);
    if (!$parts || empty($parts['host'])) {
        return false;
    }
    return $theirs === $norm($parts['host'], isset($parts['port']) ? $parts['port'] : '');
}

function protect_dir($dir)
{
    @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder deny,allow\nDeny from all\n</IfModule>\n");
    @file_put_contents($dir . '/index.html', '');
}

function pick_log_dir(array $config)
{
    $env = getenv('HERTECH_LOG_DIR');
    $want = $env ? $env : (isset($config['log_dir']) ? $config['log_dir'] : '');
    $candidates = [];
    if ($want !== '') {
        $candidates[] = $want;
    } else {
        $root = isset($_SERVER['DOCUMENT_ROOT']) ? $_SERVER['DOCUMENT_ROOT'] : '';
        if ($root !== '') {
            $candidates[] = dirname($root) . '/hertech-bookings';
        }
        $candidates[] = __DIR__ . '/data';
    }
    foreach ($candidates as $dir) {
        if (!is_dir($dir)) {
            if (!@mkdir($dir, 0750, true)) {
                continue;
            }
            if ($dir !== __DIR__ . '/data') {
                protect_dir($dir);
            }
        }
        if (is_writable($dir)) {
            return $dir;
        }
    }
    return null;
}

// Max 5 accepted bookings per IP in 10 minutes. Counts and records in one locked step.
function rate_limited($dir, $ip)
{
    if ($dir === null) {
        return false;
    }
    $fh = @fopen($dir . '/ratelimit.json', 'c+');
    if (!$fh) {
        return false;
    }
    flock($fh, LOCK_EX);
    $data = json_decode((string) stream_get_contents($fh), true);
    if (!is_array($data)) {
        $data = [];
    }
    $now = time();
    foreach ($data as $k => $times) {
        $data[$k] = array_values(array_filter((array) $times, function ($t) use ($now) {
            return is_int($t) && $t > $now - 600;
        }));
        if (!$data[$k]) {
            unset($data[$k]);
        }
    }
    $limited = isset($data[$ip]) && count($data[$ip]) >= 5;
    if (!$limited) {
        $data[$ip][] = $now;
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($data));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $limited;
}

function log_booking($dir, array $row)
{
    if ($dir === null) {
        return;
    }
    $file = $dir . '/bookings.csv';
    $out = '';
    if (!file_exists($file)) {
        $out .= "received,id,name,phone,device,issue,date,time,notes,ip\r\n";
    }
    $cells = [];
    foreach ($row as $v) {
        $v = (string) $v;
        if ($v !== '' && strpos("=+-@", $v[0]) !== false) {
            $v = "'" . $v; // stop spreadsheet formula injection
        }
        $cells[] = '"' . str_replace('"', '""', $v) . '"';
    }
    $out .= implode(',', $cells) . "\r\n";
    @file_put_contents($file, $out, FILE_APPEND | LOCK_EX);
}

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'method_not_allowed'], ['Allow: POST']);
}
if (!origin_ok()) {
    respond(403, ['ok' => false, 'error' => 'forbidden_origin']);
}

$config = require __DIR__ . '/config.php';

$raw = file_get_contents('php://input', false, null, 0, 20001);
if ($raw === false || strlen($raw) > 20000) {
    respond(413, ['ok' => false, 'error' => 'too_large']);
}
$in = json_decode($raw, true);
if (!is_array($in)) {
    respond(400, ['ok' => false, 'error' => 'bad_request']);
}

// Honeypot: bots fill the hidden field. Pretend success, do nothing.
if (isset($in['company']) && $in['company'] !== '' && $in['company'] !== null) {
    respond(200, ['ok' => true]);
}

$get = function ($k) use ($in) {
    return isset($in[$k]) && is_string($in[$k]) ? $in[$k] : null;
};

$bad = [];
$v = [];

// Single-line fields: CR/LF is rejected outright, other control chars stripped.
foreach (['name', 'phone', 'device', 'issue', 'date', 'time', 'id'] as $f) {
    $s = $get($f);
    if ($s === null || preg_match('/[\r\n]/', $s)) {
        $bad[$f] = true;
        $v[$f] = '';
        continue;
    }
    $v[$f] = trim(clean($s, false));
}
$notes = $get('notes');
if ($notes === null && !isset($in['notes'])) {
    $notes = '';
}
if ($notes === null) {
    $bad['notes'] = true;
    $v['notes'] = '';
} else {
    $v['notes'] = trim(clean($notes, true));
}

$nameLen = str_len($v['name']);
if (!isset($bad['name']) && ($nameLen < 2 || $nameLen > 80)) {
    $bad['name'] = true;
}
$digits = preg_replace('/[\s+\-()]/', '', $v['phone']);
if (!isset($bad['phone']) && !preg_match('/^\d{9,13}$/', $digits)) {
    $bad['phone'] = true;
}
$devLen = str_len($v['device']);
if (!isset($bad['device']) && ($devLen < 1 || $devLen > 80)) {
    $bad['device'] = true;
}
if (!isset($bad['issue']) && !array_key_exists($v['issue'], $config['allowed_issues'])) {
    $bad['issue'] = true;
}
if (!isset($bad['time']) && !array_key_exists($v['time'], $config['allowed_times'])) {
    $bad['time'] = true;
}
if (!isset($bad['date'])) {
    $d = DateTime::createFromFormat('!Y-m-d', $v['date'], new DateTimeZone('UTC'));
    $errs = DateTime::getLastErrors();
    $today = (new DateTime('now', new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d');
    if (!$d || ($errs && ($errs['warning_count'] || $errs['error_count'])) || $d->format('Y-m-d') !== $v['date'] || $v['date'] < $today) {
        $bad['date'] = true;
    }
}
if (!isset($bad['notes']) && str_len($v['notes']) > 500) {
    $bad['notes'] = true;
}
if (!isset($bad['id']) && !preg_match('/^HT-\d{6}$/', $v['id'])) {
    $bad['id'] = true;
}
if ($bad) {
    respond(422, ['ok' => false, 'error' => 'invalid', 'fields' => array_keys($bad)]);
}

$logDir = pick_log_dir($config);
$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
if (rate_limited($logDir, $ip)) {
    respond(429, ['ok' => false, 'error' => 'rate_limited'], ['Retry-After: 600']);
}

$tz = new DateTimeZone('Africa/Johannesburg');
$received = (new DateTime('now', $tz))->format('Y-m-d H:i:s P');
$issueLabel = $config['allowed_issues'][$v['issue']];
$timeLabel = $config['allowed_times'][$v['time']];
$intl = $digits;
if ($intl[0] === '0') {
    $intl = '27' . substr($intl, 1);
}

$body = implode("\n", [
    'New HerTech booking ' . $v['id'],
    '',
    'Name:           ' . $v['name'],
    'Phone:          ' . $v['phone'],
    'Device:         ' . $v['device'],
    'Issue:          ' . $issueLabel,
    'Preferred date: ' . $v['date'],
    'Preferred time: ' . $timeLabel,
    'Notes:          ' . ($v['notes'] === '' ? '(none)' : $v['notes']),
    'Ticket:         ' . $v['id'],
    'Received:       ' . $received,
    '',
    'Reply on WhatsApp: https://wa.me/' . $intl,
    'Call: tel:+' . $intl,
    '',
]);

// Nothing from the customer ever goes into a header; only config values and the
// validated site host.
$fromAddr = $config['from_local'] . '@' . host_of_site();
$subject = '=?UTF-8?B?' . base64_encode($config['subject_prefix'] . ' ' . $v['id'] . ' — ' . $issueLabel) . '?=';
$headers = implode("\r\n", [
    'From: ' . $fromAddr,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);
$body = str_replace("\n", "\r\n", $body);

$sent = false;
if (preg_match('/^[A-Za-z0-9._-]+@[a-z0-9.-]+$/', $fromAddr)) {
    $sent = @mail($config['to'], $subject, $body, $headers, '-f' . $fromAddr);
}
if (!$sent) {
    $sent = @mail($config['to'], $subject, $body, $headers);
}

log_booking($logDir, [$received, $v['id'], $v['name'], $v['phone'], $v['device'], $issueLabel, $v['date'], $timeLabel, $v['notes'], $ip]);

if (!$sent) {
    respond(502, ['ok' => false, 'error' => 'mail_failed']);
}
respond(200, ['ok' => true, 'id' => $v['id']]);
