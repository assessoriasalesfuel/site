<?php
/* =========================================================
   API de Conversões do Meta — recebe eventos do rastreamento.js
   e repassa ao Meta pelo servidor, com o token guardado em
   config.php (esse arquivo NÃO vai para o GitHub).
   ========================================================= */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function sair(int $codigo, string $msg = ''): void {
    http_response_code($codigo);
    if ($msg !== '') echo json_encode(['erro' => $msg]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') sair(405);

/* Configuração: 1) variáveis de ambiente (Easypanel/Docker) ou 2) api/config.php (hospedagem comum) */
$config = __DIR__ . '/config.php';
if (is_file($config)) require $config;
foreach (['META_PIXEL_ID' => '1334903205155707', 'META_TOKEN' => '', 'META_API_VERSION' => 'v24.0', 'META_TEST_CODE' => ''] as $nome => $padrao) {
    if (!defined($nome)) {
        $valor = getenv($nome);
        define($nome, ($valor === false || $valor === '') ? $padrao : $valor);
    }
}
if (META_TOKEN === '') sair(500, 'META_TOKEN não configurado');

$entrada = json_decode((string) file_get_contents('php://input', false, null, 0, 8192), true);
if (!is_array($entrada)) sair(400);

/* Só os eventos que o site usa */
$evento = (string) ($entrada['evento'] ?? '');
if (!in_array($evento, ['PageView', 'ViewContent', 'Contact'], true)) sair(400);

/* Só aceita eventos de páginas deste próprio site */
$url = substr((string) ($entrada['url'] ?? ''), 0, 1000);
$hostUrl = strtolower((string) parse_url($url, PHP_URL_HOST));
$hostSite = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
if ($hostUrl === '' || $hostUrl !== $hostSite) sair(403);

$id = substr(preg_replace('/[^A-Za-z0-9\-]/', '', (string) ($entrada['id'] ?? '')), 0, 64);
if ($id === '') sair(400);

/* Dados técnicos do visitante (sem nome, e-mail ou telefone) */
$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
    $primeiro = trim(explode(',', (string) $_SERVER['HTTP_X_FORWARDED_FOR'])[0]);
    if (filter_var($primeiro, FILTER_VALIDATE_IP)) $ip = $primeiro;
}
$usuario = array_filter([
    'client_ip_address' => $ip,
    'client_user_agent' => substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 500),
    'fbp' => (string) ($_COOKIE['_fbp'] ?? ''),
    'fbc' => (string) ($_COOKIE['_fbc'] ?? ''),
]);

/* Sem cookie _fbc, mas veio de anúncio (fbclid na URL): monta o fbc */
if (empty($usuario['fbc'])) {
    parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
    if (!empty($query['fbclid'])) {
        $usuario['fbc'] = 'fb.1.' . round(microtime(true) * 1000) . '.' . substr((string) $query['fbclid'], 0, 500);
    }
}

$dadosExtras = [];
if (isset($entrada['dados']['content_name']) && is_string($entrada['dados']['content_name'])) {
    $dadosExtras['content_name'] = substr(strip_tags($entrada['dados']['content_name']), 0, 100);
}

$item = [
    'event_name'       => $evento,
    'event_time'       => time(),
    'event_id'         => $id,
    'event_source_url' => $url,
    'action_source'    => 'website',
    'user_data'        => $usuario,
];
if ($dadosExtras) $item['custom_data'] = $dadosExtras;

$corpo = ['data' => [$item], 'access_token' => META_TOKEN];
if (defined('META_TEST_CODE') && META_TEST_CODE !== '') $corpo['test_event_code'] = META_TEST_CODE;

$versao = defined('META_API_VERSION') ? META_API_VERSION : 'v24.0';
$ch = curl_init('https://graph.facebook.com/' . $versao . '/' . rawurlencode(META_PIXEL_ID) . '/events');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => json_encode($corpo),
    CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 3,
    CURLOPT_TIMEOUT        => 5,
]);
$resposta = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($status !== 200) {
    error_log('Meta CAPI ' . $status . ': ' . substr((string) $resposta, 0, 500));
    sair(502, 'falha ao enviar ao Meta');
}
http_response_code(204);
